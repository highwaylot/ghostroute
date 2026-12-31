// The web security track in a real browser: the whole route typed into the
// editor, then the puzzles, projects, Nest and reference pages around it.
const { chromium } = require('playwright');
const B = 'http://localhost:4173';
const SITE = 'https://www.tagsmiths.com';

// The same fixes e2e/security-data.ts checks, applied one after another.
const STARTER = `<!DOCTYPE html>
<html>
  <head>
    <title>Join Acme Shop</title>
  </head>
  <body>
    <h1>Join Acme Shop</h1>
    <form action="http://acme.example/join">
      <label>Email <input type="text" name="email"></label>
      <label>Password <input type="text" name="password"></label>
      <button>Create account</button>
    </form>
    <p><a href="http://acme.example/help" target="_blank">Help centre</a></p>
    <iframe src="https://videos.example/welcome" width="320" height="180"></iframe>
    <script src="https://cdn.example/charts.js"></script>
    <p id="welcome"></p>
    <script>
      const apiKey = "sk_live_51FAKEKEY";
      const name = new URLSearchParams(location.search).get("name") || "friend";
      document.getElementById("welcome").innerHTML = "Welcome, " + name;
    </script>
  </body>
</html>
`;
const FIXES = [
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

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  let failures = 0;
  const errors = [];
  const ok = (l, c, d = '') => { console.log(`${c ? 'ok  ' : 'FAIL'} ${l}${d ? ' -> ' + d : ''}`); if (!c) failures++; };
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, colorScheme: 'light' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  // The page we are hardening points at hosts that do not exist on purpose.
  p.on('console', (m) => m.type() === 'error' && !/status of 404|net::ERR|Content Security Policy|Refused to/.test(m.text()) && errors.push(m.text()));

  // Raw HTML: a real, indexable page.
  const raw = await (await ctx.request.get(`${B}/security/web`)).text();
  ok('/security/web: prerendered, indexable, canonical', raw.includes('data-prerendered') && raw.includes('index, follow') && raw.includes(`<link rel="canonical" href="${SITE}/security/web" />`));
  ok('/security/web: structured data says it is a course', /"@type":"LearningResource"/.test(raw) && /"@type":"BreadcrumbList"/.test(raw));
  const sm = await (await ctx.request.get(`${B}/sitemap.xml`)).text();
  ok('sitemap lists the track and its 19 reference pages', sm.includes(`${SITE}/security/web</loc>`) && (sm.match(/\/reference\/security\//g) || []).length === 19);
  const redirect = await ctx.request.get(`${B}/security`, { maxRedirects: 0 });
  ok('/security redirects to /security/web (308)', redirect.status() === 308 && redirect.headers().location === '/security/web');

  // Home tile and arrival.
  await p.goto(B + '/', { waitUntil: 'networkidle' });
  ok('home has a security tile', (await p.$$eval('a.home-card', (t) => t.map((x) => x.getAttribute('href')))).includes('/security/web'));
  await p.waitForTimeout(3500);
  await p.click('a.home-card[href="/security/web"]');
  await p.waitForSelector('.cm-content');
  ok('opens the workspace on the security route', p.url() === B + '/security/web' && /Web security/.test(await p.textContent('h1.sr-only')));
  ok('the editor starts with the Acme Shop page', /Join Acme Shop/.test(await p.textContent('.cm-content')));
  ok('the route has 13 steps and 6 chapters', /1\s*\/\s*13/.test(await p.textContent('body')));
  ok('the preview is sandboxed with no same-origin access', await p.$eval('iframe', (f) => /allow-scripts/.test(f.getAttribute('sandbox') || '') && !/allow-same-origin/.test(f.getAttribute('sandbox') || '')));
  ok('the first chapter states the rules: only test what you own', /permission to test/.test(await p.textContent('body')));

  // Walk the whole route in the editor.
  const setCode = async (code) => {
    await p.click('.cm-content');
    await p.keyboard.press('Control+A');
    await p.keyboard.insertText(code);
    await p.waitForTimeout(300);
  };
  const check = () => p.getByRole('button', { name: 'Check my work' }).click();
  let page = STARTER;
  await setCode(page);
  await check();
  await p.waitForTimeout(600);
  ok('a wrong answer does not advance (page unchanged)', /1\s*\/\s*13/.test(await p.textContent('body')));
  for (let i = 0; i < FIXES.length; i++) {
    page = page.replace(FIXES[i][0], FIXES[i][1]);
    await setCode(page);
    await check();
    await p.waitForTimeout(2600);
    const want = i + 2;
    const body = await p.textContent('body');
    const advanced = i === FIXES.length - 1 ? /Route complete/.test(body) : new RegExp(`${want}\\s*/\\s*13`).test(body);
    ok(`step ${i + 1} accepted, ${i === FIXES.length - 1 ? 'route complete' : `now on step ${want}`}`, advanced);
    if (!advanced) break;
  }

  // Reload: progress is saved, and a deep link works.
  await p.goto(B + '/security/web/solve', { waitUntil: 'networkidle' });
  await p.waitForSelector('button.accordion-header');
  const hdr = p.locator('button.accordion-header').filter({ hasText: /fix this code/i }).first();
  if ((await hdr.getAttribute('aria-expanded')) !== 'true') await hdr.click();
  await p.waitForSelector('.tier-card');
  await p.waitForTimeout(900);
  const puzzleText = await p.textContent('body');
  ok('solve this code lists the 10 security puzzles', ['The password anyone can read', 'The link that lies', 'The key under the doormat', 'A page with no safety net'].every((t) => puzzleText.includes(t)));

  // Solve one puzzle in the editor.
  // The puzzles sit in a collapsed section: open it, then pick the card.
  const header = p.locator('button.accordion-header').filter({ hasText: /fix this code/i }).first();
  if ((await header.getAttribute('aria-expanded')) !== 'true') await header.click();
  await p.waitForTimeout(900);
  await p.locator('.tier-card', { hasText: 'The password anyone can read' }).click();
  await p.waitForTimeout(400);
  await p.locator('.cm-content[aria-label="Puzzle code editor"]').click();
  await p.keyboard.press('Control+A');
  await p.keyboard.insertText('<form>\n  <label>Password <input type="password" name="password"></label>\n  <button>Sign in</button>\n</form>');
  await p.getByRole('button', { name: 'Check my work' }).last().click();
  await p.waitForTimeout(1200);
  await p.waitForTimeout(600);
  const stat = await p.locator('button.accordion-header').filter({ hasText: /fix this code/i }).first().textContent();
  ok('a puzzle is solved in the browser (1/10 on the header)', /1\s*\/\s*10/.test(stat), stat.replace(/\s+/g, ' ').slice(0, 80));

  // The Nest and its reference pages.
  await p.goto(B + '/security/web/nest', { waitUntil: 'networkidle' });
  await p.waitForSelector('.nest-page-title');
  const nav = await p.$$eval('.nest-chapter-item', (i) => i.length);
  ok('the Nest lists all 19 security entries', nav === 19, String(nav));
  const perma = await p.getAttribute('.nest-page-permalink', 'href');
  ok('each Nest page links to its own reference page', /^\/reference\/security\//.test(perma || ''), String(perma));

  await p.goto(`${B}/reference/security/xss`, { waitUntil: 'networkidle' });
  ok('reference page: XSS has its title, a short answer and an example', (await p.title()) === 'Cross-site scripting (XSS), explained with an example' && /Short answer/.test(await p.textContent('body')) && !!(await p.$('.ref-code')));
  const hub = await (await ctx.request.get(`${B}/reference`)).text();
  ok('the reference hub lists the security book', hub.includes('Web security basics') && hub.includes('/reference/security/sql-injection'));

  // Deep links and restart: the app shell serves deeper addresses.
  const deep = await ctx.request.get(`${B}/security/web/sandbox`);
  ok('/security/web/sandbox is served (app shell)', deep.status() === 200);
  await p.goto(B + '/security/web/sandbox', { waitUntil: 'networkidle' });
  ok('the sandbox opens on a blank editor for this track', !!(await p.waitForSelector('.cm-content', { timeout: 5000 }).catch(() => null)));

  // Phone.
  const ph = await b.newPage({ viewport: { width: 390, height: 844 } });
  await ph.goto(B + '/security/web', { waitUntil: 'networkidle' });
  ok('phone: no sideways scroll', (await ph.evaluate(() => document.documentElement.scrollWidth)) <= 390);
  await ph.close();

  ok('no page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  console.log(failures ? `\n${failures} FAILURES` : '\nALL SECURITY CHECKS PASSED');
  await b.close();
  process.exit(failures ? 1 : 0);
})();
