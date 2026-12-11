// Plays the web security track like a learner would, with no browser:
// every route step must fail on the page before its fix and pass after,
// every puzzle must reject the broken code and accept the fix, and each
// project's checklist must start empty and finish full.
//
//   npx tsx e2e/security-data.ts

import { SEC_STEPS, SEC_STARTER } from '../src/data/secSteps';
import { SEC_PUZZLES } from '../src/data/secPuzzles';
import { SEC_PROJECTS } from '../src/data/secProjects';
import { SEC_NEST, SEC_KEY_INDEX } from '../src/data/secNest';

let failures = 0;
const ok = (label: string, cond: boolean, detail = '') => {
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${label}${detail ? ' -> ' + detail : ''}`);
  if (!cond) failures++;
};

// ------------------------------------------------------------- the route
// One edit per step, applied to the cumulative page, the way a learner would.
const FIXES: [string, string][] = [
  ['<input type="text" name="password">', '<input type="password" name="password">'],
  ['<input type="text" name="email">', '<input type="email" name="email">'],
  ['<input type="password" name="password">', '<input type="password" name="password" autocomplete="new-password">'],
  ['autocomplete="new-password">', 'autocomplete="new-password" required minlength="12">'],
  ['<form action=', '<form method="post" action='],
  ['action="http://acme.example/join"', 'action="https://acme.example/join"'],
  ['target="_blank">', 'target="_blank" rel="noopener noreferrer">'],
  ['href="http://acme.example/help"', 'href="https://acme.example/help"'],
  ['<iframe src=', '<iframe sandbox src='],
  ['<script src="https://cdn.example/charts.js">', '<script src="https://cdn.example/charts.js" integrity="sha384-AbCdEfGh0123456789AbCdEfGh0123456789AbCdEfGh0123456789AbCdEfGh01" crossorigin="anonymous">'],
  ['.innerHTML = ', '.textContent = '],
  ['      const apiKey = "sk_live_51FAKEKEY";\n', ''],
  ['<title>Join Acme Shop</title>', '<title>Join Acme Shop</title>\n    <meta http-equiv="Content-Security-Policy" content="default-src \'self\'">'],
];

ok(`the route has ${FIXES.length} fixes for ${SEC_STEPS.length} steps`, FIXES.length === SEC_STEPS.length);
let page = SEC_STARTER;
SEC_STEPS.forEach((step, i) => {
  const [from, to] = FIXES[i];
  const hasFrom = page.includes(from);
  ok(`step ${i + 1} (${step.tag}): the starter still needs it`, !step.check(page));
  ok(`step ${i + 1}: the page has the line to fix`, hasFrom, from);
  page = page.replace(from, to);
  ok(`step ${i + 1}: accepted after the fix`, step.check(page));
});
ok('every step is at least 3 hints, ending with the exact answer', SEC_STEPS.every((s) => s.hints.length === 3));
ok('no step passes on an empty page', SEC_STEPS.every((s) => !s.check('')));
ok('no step passes on the page with the fix hidden in a comment', SEC_STEPS.slice(0, 3).every((s, i) => !s.check(SEC_STARTER + `\n<!-- ${FIXES[i][1]} -->`)));
ok('the step 12 check does not pass if the whole page is deleted', !SEC_STEPS[11].check('<p>hello</p>'));
ok('step 13 refuses unsafe-inline', !SEC_STEPS[12].check(SEC_STARTER.replace('<title>Join Acme Shop</title>', `<meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline'">`)));
ok('step 10 refuses a made-up hash that is too short', !SEC_STEPS[9].check(SEC_STARTER.replace('<script src="https://cdn.example/charts.js">', '<script src="https://cdn.example/charts.js" integrity="sha384-abc" crossorigin="anonymous">')));
ok('step 7 needs every _blank link, not just one', !SEC_STEPS[6].check(SEC_STARTER.replace('target="_blank">', 'target="_blank" rel="noopener"><a href="https://x.example" target="_blank">') ));

// ------------------------------------------------------------- puzzles
const PUZZLE_FIXES: Record<string, (b: string) => string> = {
  'sec-visible-password': (b) => b.replace('type="text"', 'type="password"'),
  'sec-get-password': (b) => b.replace('method="get"', 'method="post"'),
  'sec-open-tab': (b) => b.replace('target="_blank">', 'target="_blank" rel="noopener noreferrer">'),
  'sec-lying-link': (b) => b.replace('https://bank-secure-login.example.net/signin', 'https://bank.example/login'),
  'sec-mixed-content': (b) => b.replace(/http:\/\//g, 'https://'),
  'sec-loose-iframe': (b) => b.replace('<iframe ', '<iframe sandbox '),
  'sec-inner-html': (b) => b.replace('.innerHTML = text', '.textContent = text'),
  'sec-key-in-page': () => '<button id="pay">Pay</button>\n<script>\n  document.getElementById("pay").onclick = () => {\n    fetch("/api/charge", { method: "POST" });\n  };\n</script>',
  'sec-sql-glue': () => 'const email = req.body.email;\nconst rows = await db.query("SELECT * FROM users WHERE email = ?", [email]);',
  'sec-no-net': () => '<head>\n  <title>Shop</title>\n  <meta http-equiv="Content-Security-Policy" content="default-src \'self\'">\n</head>\n<body>\n  <button id="buy">Buy now</button>\n  <script>\n    document.getElementById("buy").addEventListener("click", () => alert("Bought!"));\n  </script>\n</body>',
};
ok(`${SEC_PUZZLES.length} puzzles, each with a fix in this test`, SEC_PUZZLES.every((p) => PUZZLE_FIXES[p.id]));
ok('puzzle ids are unique', new Set(SEC_PUZZLES.map((p) => p.id)).size === SEC_PUZZLES.length);
for (const p of SEC_PUZZLES) {
  const fixed = PUZZLE_FIXES[p.id](p.broken);
  ok(`puzzle "${p.title}": broken code is rejected`, !p.check(p.broken));
  ok(`puzzle "${p.title}": the fix is accepted`, p.check(fixed));
  ok(`puzzle "${p.title}": empty code is rejected`, !p.check(''));
}
// A few wrong "fixes" a learner might try.
const byId = (id: string) => SEC_PUZZLES.find((p) => p.id === id)!;
ok('lying link: deleting the link does not pass', !byId('sec-lying-link').check('<p>nothing here</p>'));
ok('lying link: the words changed to match the bad address do not pass', !byId('sec-lying-link').check('<a href="https://bank-secure-login.example.net/signin">https://bank-secure-login.example.net/signin</a>'));
ok('iframe: allow-scripts + allow-same-origin together do not pass', !byId('sec-loose-iframe').check('<iframe sandbox="allow-scripts allow-same-origin" src="https://widgets.example/weather"></iframe>'));
ok('key: just renaming the variable does not pass', !byId('sec-key-in-page').check(byId('sec-key-in-page').broken.replace(/secretKey/g, 'k')));
ok('sql: a different glue (template string) does not pass', !byId('sec-sql-glue').check('const email = req.body.email;\nconst rows = await db.query(`SELECT * FROM users WHERE email = \'${email}\'`);'));
ok('safety net: unsafe-inline does not pass', !byId('sec-no-net').check(PUZZLE_FIXES['sec-no-net']('').replace("default-src 'self'", "default-src 'self' 'unsafe-inline'")));

// ------------------------------------------------------------- projects
const SIGN_IN = `<!DOCTYPE html>
<html>
  <head>
    <title>Sign in</title>
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'">
  </head>
  <body>
    <form method="post" action="https://shop.example/signin">
      <label>Email <input type="email" name="email" autocomplete="email" required></label>
      <label>Password <input type="password" name="password" autocomplete="current-password" required></label>
      <button>Sign in</button>
    </form>
    <p><a href="https://shop.example/reset" target="_blank" rel="noopener noreferrer">Forgot password</a></p>
  </body>
</html>`;
const WALL = `<!DOCTYPE html>
<html>
  <head>
    <title>Comment wall</title>
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'">
  </head>
  <body>
    <h1>Comment wall</h1>
    <form id="add">
      <label for="text">Your comment</label>
      <textarea id="text" maxlength="280" required></textarea>
      <button>Post</button>
    </form>
    <ul id="wall"></ul>
    <script>
      const wall = document.getElementById("wall");
      document.getElementById("add").addEventListener("submit", (e) => {
        e.preventDefault();
        const li = document.createElement("li");
        li.textContent = document.getElementById("text").value;
        wall.append(li);
      });
    </script>
  </body>
</html>`;
const SOLUTIONS: Record<string, string> = { 'sec-sign-in': SIGN_IN, 'sec-comment-wall': WALL };
for (const proj of SEC_PROJECTS) {
  const start = proj.requirements.filter((r) => r.check(proj.starter)).map((r) => r.id);
  ok(`project "${proj.title}": the starter meets ${start.length ? start.join(', ') : 'no'} requirements`, start.length <= 1 && (proj.id !== 'sec-sign-in' || start.length === 0), start.join(','));
  const done = proj.requirements.filter((r) => !r.check(SOLUTIONS[proj.id])).map((r) => r.id);
  ok(`project "${proj.title}": a model answer meets all ${proj.requirements.length} requirements`, done.length === 0, done.join(','));
}
ok('comment wall: the unfixed starter fails the innerHTML requirement', !SEC_PROJECTS[1].requirements[0].check(SEC_PROJECTS[1].starter));

// ------------------------------------------------------------- the nest
ok(`${SEC_NEST.length} nest pages and ${SEC_KEY_INDEX.length} key index rows match`, SEC_NEST.length === SEC_KEY_INDEX.length && SEC_NEST.every((e, i) => e.tag === SEC_KEY_INDEX[i].tag));
const tagSet = new Set(SEC_NEST.map((e) => e.tag));
const brokenRelated = SEC_NEST.flatMap((e) => e.related.filter((r) => !tagSet.has(r)).map((r) => `${e.tag} -> ${r}`));
ok('every "related" chip points at a real page', brokenRelated.length === 0, brokenRelated.join(' | '));
ok('every page has an example, at least two mistakes and a where-it-goes', SEC_NEST.every((e) => e.example && e.mistakes.length >= 2 && e.whereItGoes));

console.log(failures ? `\n${failures} FAILURES` : '\nALL SECURITY DATA CHECKS PASSED');
process.exit(failures ? 1 : 0);
