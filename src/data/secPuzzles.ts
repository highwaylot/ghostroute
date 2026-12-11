import type { Puzzle } from './puzzles';
import { attr, cspPolicy, hasAttr, inlineScripts, inputNamed, stripComments, tags } from '../lib/secCheck';

export type { Puzzle };

// Each puzzle is one real weak spot in a few lines. The learner fixes it;
// nothing here attacks anything. Fake addresses all end in .example.
export const SEC_PUZZLES: Puzzle[] = [
  {
    id: 'sec-visible-password',
    title: 'The password anyone can read',
    difficulty: 'basic',
    prompt: 'This sign-in box shows the password as you type. Anyone behind you can read it. Fix it.',
    broken: '<form>\n  <label>Password <input type="text" name="password"></label>\n  <button>Sign in</button>\n</form>',
    hints: [
      'Look at the type on the password box.',
      'type="text" shows letters. Another type shows dots.',
      'Change it to type="password".',
    ],
    check: (code) => attr(inputNamed(code, 'password') ?? '', 'type')?.toLowerCase() === 'password',
  },
  {
    id: 'sec-get-password',
    title: 'Passwords in the address bar',
    difficulty: 'basic',
    prompt: 'This form sends the password with GET. It lands in the web address, the history and server logs. Make the form safer.',
    broken: '<form action="https://acme.example/login" method="get">\n  <input type="password" name="password">\n  <button>Sign in</button>\n</form>',
    hints: [
      'Look at the method on the <form> tag.',
      'get puts the data in the address. Another method keeps it in the body of the request.',
      'Change method="get" to method="post".',
    ],
    check: (code) => (attr(tags(code, 'form')[0] ?? '', 'method') ?? '').toLowerCase() === 'post',
  },
  {
    id: 'sec-open-tab',
    title: 'The link that leaves a door open',
    difficulty: 'basic',
    prompt: 'This link opens a new tab. The new page can sometimes reach back into yours. Close that door.',
    broken: '<a href="https://partner.example" target="_blank">Visit our partner</a>',
    hints: [
      'The link already has target="_blank". It is missing a partner attribute.',
      'The attribute is rel. It takes the words noopener and noreferrer.',
      'Add rel="noopener noreferrer" to the link.',
    ],
    check: (code) => {
      const blank = tags(code, 'a').filter((t) => (attr(t, 'target') ?? '').toLowerCase() === '_blank');
      return blank.length > 0 && blank.every((t) => /\bnoopener\b/i.test(attr(t, 'rel') ?? ''));
    },
  },
  {
    id: 'sec-lying-link',
    title: 'The link that lies',
    difficulty: 'basic',
    prompt: 'This link says it goes to bank.example, but it really goes somewhere else. That is how phishing works. Make the link honest.',
    broken: '<a href="https://bank-secure-login.example.net/signin">https://bank.example/login</a>',
    hints: [
      'Compare the words you see with the address in href.',
      'The href should lead to the same place the words say.',
      'Set href to https://bank.example/login.',
    ],
    check: (code) => tags(code, 'a').some((t) => /^https:\/\/bank\.example\/login\/?$/i.test(attr(t, 'href') ?? '')) && !/bank-secure|\.net/i.test(stripComments(code)),
  },
  {
    id: 'sec-mixed-content',
    title: 'A secure page with an open window',
    difficulty: 'medium',
    prompt: 'This page loads over https, but one script and one picture come over plain http. An attacker on the network can swap them. Fix both.',
    broken: '<script src="http://cdn.example/app.js"></script>\n<img src="http://cdn.example/logo.png" alt="Logo">',
    hints: [
      'Look at the start of each address.',
      'Both begin with http://. A secure page needs the secure form.',
      'Change both to https://cdn.example/...',
    ],
    check: (code) => !/\b(src|href)\s*=\s*["']http:\/\//i.test(stripComments(code)) && tags(code, 'script').length > 0 && tags(code, 'img').length > 0,
  },
  {
    id: 'sec-loose-iframe',
    title: 'The iframe with no leash',
    difficulty: 'medium',
    prompt: 'This page embeds a widget from another site. Right now it can run scripts, open pop-ups and more. Give it as few powers as possible.',
    broken: '<iframe src="https://widgets.example/weather" width="300" height="200"></iframe>',
    hints: [
      'There is one attribute that takes powers away from an iframe.',
      'It is called sandbox, and it needs no value.',
      'Add sandbox to the <iframe> tag.',
    ],
    check: (code) => tags(code, 'iframe').length > 0 && tags(code, 'iframe').every((t) => hasAttr(t, 'sandbox')) && !/allow-scripts[^"']*allow-same-origin|allow-same-origin[^"']*allow-scripts/i.test(code),
  },
  {
    id: 'sec-inner-html',
    title: 'Text that turns into code',
    difficulty: 'medium',
    prompt: 'This page shows a comment a visitor typed. If the comment holds a tag with code in it, the page will run it. Show it as plain text instead.',
    broken: '<div id="comment"></div>\n<script>\n  const text = new URLSearchParams(location.search).get("c") || "hi";\n  document.getElementById("comment").innerHTML = text;\n</script>',
    hints: [
      'Look at how the script puts the text on the page.',
      'innerHTML reads tags. Another property reads only plain text.',
      'Change innerHTML to textContent.',
    ],
    check: (code) => {
      const js = inlineScripts(code);
      return /\.(textContent|innerText)\s*=\s*text/.test(js) && !/\.(innerHTML|outerHTML)\s*=/.test(js);
    },
  },
  {
    id: 'sec-key-in-page',
    title: 'The key under the doormat',
    difficulty: 'medium',
    prompt: 'This page holds a secret key for a payment service. Anyone can open the page source and copy it. Take the key out and ask your own server instead.',
    broken: '<button id="pay">Pay</button>\n<script>\n  const secretKey = "sk_live_51FAKEKEY";\n  document.getElementById("pay").onclick = () => {\n    fetch("https://pay.example/charge", { headers: { Authorization: "Bearer " + secretKey } });\n  };\n</script>',
    hints: [
      'Find the line that holds the key.',
      'Remove it, and call your own server, which keeps the key.',
      'Use fetch("/api/charge") with no key in the page.',
    ],
    check: (code) => {
      const c = stripComments(code);
      return !/sk_live|secretKey|Authorization|Bearer/i.test(c) && /fetch\(\s*["'`]\/api\//.test(c);
    },
  },
  {
    id: 'sec-sql-glue',
    title: 'Gluing a question together',
    difficulty: 'hard',
    prompt: 'This code builds a database question by gluing in what the visitor typed. A clever visitor can change the question itself. Pass the value separately instead.',
    broken: 'const email = req.body.email;\nconst rows = await db.query("SELECT * FROM users WHERE email = \'" + email + "\'");',
    hints: [
      'The visitor\'s text is glued into the question with +.',
      'Put a ? where the value goes, and pass the value in a list after the question.',
      'Use: db.query("SELECT * FROM users WHERE email = ?", [email])',
    ],
    check: (code) => /db\.query\(\s*["'`][^"'`]*=\s*\?\s*["'`]\s*,\s*\[\s*email\s*\]\s*\)/.test(code) && !/["'`]\s*\+\s*email/.test(code),
  },
  {
    id: 'sec-no-net',
    title: 'A page with no safety net',
    difficulty: 'hard',
    prompt: 'This page runs code from a handler inside the button, and nothing limits what it can load. Add a policy. Then move the click code into the script.',
    broken: '<head>\n  <title>Shop</title>\n</head>\n<body>\n  <button onclick="buy()">Buy now</button>\n  <script>\n    function buy() { alert("Bought!"); }\n  </script>\n</body>',
    hints: [
      'You need two changes: a Content-Security-Policy meta tag, and no more onclick in the HTML.',
      'In the script, find the button and use addEventListener("click", ...).',
      'Add the meta tag with default-src \'self\' and remove onclick="buy()".',
    ],
    check: (code) => {
      const p = cspPolicy(code);
      return p !== null && /default-src\s+[^;]*'(self|none)'/i.test(p) && !/'unsafe-inline'/i.test(p) && !/\son\w+\s*=/i.test(stripComments(code)) && /addEventListener\(\s*["']click["']/.test(inlineScripts(code));
    },
  },
];
