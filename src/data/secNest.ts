import type { KeyEntry } from './keyIndex';
import type { NestEntry } from './nest';

// The web security book. One list holds each concept once: the quick
// description for the key index and the deep page for the Nest are both
// cut from it. Everything here is defence: what an attack is, why it
// works, and the habit that stops it.
type Entry = NestEntry & { desc: string };

const ENTRIES: Entry[] = [
  // --- forms ---
  {
    tag: 'type="email"',
    category: 'forms',
    desc: 'Makes a box expect an email address. The browser checks the shape and phones show the right keyboard.',
    stats: { type: 'attribute, on <input>', appliesTo: 'one text box', checkedBy: 'the browser only', commonValues: 'email' },
    whatItDoes:
      'type="email" tells the browser a box should hold an email address. The browser checks that it looks like one, and phones show a keyboard with the @ sign close by.',
    whereItGoes: 'On the <input> where someone types their email, in sign-up and sign-in forms.',
    mistakes: [
      'Trusting this check. A person can skip it by sending the form another way, so your server must check again.',
      'Making your own strict rules for what an address can look like. Real addresses are odd, and strict rules turn real customers away.',
    ],
    example: '<label>Email\n  <input type="email" name="email" autocomplete="email" required>\n</label>',
    related: ['required + minlength', 'autocomplete=""', 'type="password"'],
  },
  {
    tag: 'type="password"',
    category: 'forms',
    desc: 'Shows dots instead of letters, and tells password managers this box holds a password.',
    stats: { type: 'attribute, on <input>', appliesTo: 'one text box', protectsAgainst: 'people reading the screen', commonValues: 'password' },
    whatItDoes:
      'type="password" makes a box show dots instead of letters. It also tells the browser and any password manager that this box holds a password, so they can offer to save or fill it.',
    whereItGoes: 'On every <input> that holds a password: sign in, sign up and change password forms.',
    mistakes: [
      'Using type="text" for a password. Everything typed shows on the screen.',
      'Thinking the dots make the password safe on its way to your server. They only hide it on the screen. The connection needs https too.',
      'Building your own box that looks like a password box. Browsers and password managers will not treat it as one.',
    ],
    example: '<label>Password\n  <input type="password" name="password" autocomplete="current-password">\n</label>',
    related: ['autocomplete=""', 'HTTPS', 'password hashing', 'required + minlength'],
  },
  {
    tag: 'autocomplete=""',
    category: 'forms',
    desc: 'Says what a box is for, so password managers can fill it or suggest a strong password.',
    stats: { type: 'attribute, on <input> and <form>', appliesTo: 'form boxes', commonValues: 'current-password, new-password, username, email, one-time-code' },
    whatItDoes:
      'autocomplete tells the browser what a box is for. With new-password, a password manager offers a long random password. With current-password, it fills in the one you saved. With one-time-code, a phone can fill a code sent by text.',
    whereItGoes: 'On the boxes of sign-in and sign-up forms. Use current-password on a sign-in form and new-password on a sign-up or change-password form.',
    mistakes: [
      'Using autocomplete="off" on login boxes. Browsers often ignore it, and it makes password managers harder to use. People then pick weaker passwords they can remember.',
      'Using current-password on a sign-up form. The manager fills in an old password instead of offering a new one.',
    ],
    example: '<input type="email" name="email" autocomplete="email">\n<input type="password" name="password" autocomplete="new-password">',
    related: ['type="password"', 'required + minlength', 'password hashing'],
  },
  {
    tag: 'required + minlength',
    category: 'forms',
    desc: 'Stops empty or too-short entries before the form is sent. A convenience, not protection.',
    stats: { type: 'attributes, on <input> and <textarea>', checkedBy: 'the browser only', commonValues: 'required, minlength="12", maxlength="280", pattern=""' },
    whatItDoes:
      'required stops a form being sent with an empty box. minlength sets the fewest characters allowed, and maxlength the most. They help visitors fix mistakes before they send anything.',
    whereItGoes: 'On the boxes that need them. For a new password, a minimum of 12 characters is a good start, because length is what makes a password hard to guess.',
    mistakes: [
      'Relying on them for safety. They run in the visitor\'s browser, and anyone can skip them by sending the request another way. Your server must check everything again.',
      'Capping passwords at a short maximum. Let people use long passphrases.',
    ],
    example: '<input type="password" name="password"\n  autocomplete="new-password" required minlength="12">',
    related: ['type="password"', 'type="email"', 'SQL injection'],
  },
  {
    tag: 'method="post"',
    category: 'forms',
    desc: 'Sends form data inside the request, not in the web address.',
    stats: { type: 'attribute, on <form>', appliesTo: 'the whole form', commonValues: 'post, get' },
    whatItDoes:
      'A form sends with GET unless you say otherwise. GET puts what was typed into the web address, where it is saved in browser history, server logs and shared links. POST sends it inside the request instead.',
    whereItGoes: 'On the <form> tag. Use POST for anything that holds a secret or changes something, like sign-ins, sign-ups and orders.',
    mistakes: [
      'Leaving method out. The default is GET, so a password can end up in the address bar.',
      'Thinking POST encrypts anything. Without https, a POST can still be read on its way. Use both.',
    ],
    example: '<form method="post" action="https://shop.example/join">\n  <!-- boxes here -->\n</form>',
    related: ['HTTPS', 'CSRF tokens', 'type="password"'],
  },

  // --- the connection ---
  {
    tag: 'HTTPS',
    category: 'the connection',
    desc: 'A private, tamper-proof connection. The address starts with https://.',
    stats: { type: 'protocol', appliesTo: 'the whole site', protectsAgainst: 'people on the network reading or changing traffic', commonValues: 'https://' },
    whatItDoes:
      'HTTPS is the web with a lock on it. What passes between your visitor and your site is scrambled, so someone on the same Wi-Fi cannot read it or change it. It also proves the visitor reached the real site.',
    whereItGoes: 'On the whole site: every page, picture, script and form address should start with https://. Hosts like Vercel and GitHub Pages turn it on for free.',
    mistakes: [
      'Mixed content: a page on https that loads one script or picture over http. Browsers block or warn about it, and an attacker can swap what loads.',
      'Using https only on the sign-in page. A visitor can be tricked on the pages before it.',
      'Thinking https means a site is honest. It only means the connection is private. Scam sites have it too.',
    ],
    example: '<form method="post" action="https://shop.example/join">\n  ...\n</form>\n<img src="https://shop.example/logo.png" alt="Shop logo">',
    related: ['method="post"', 'cookie flags', 'phishing'],
  },

  // --- links ---
  {
    tag: 'rel="noopener noreferrer"',
    category: 'links',
    desc: 'On links that open a new tab: stops the new page reaching back into yours.',
    stats: { type: 'attribute, on <a>', appliesTo: 'links with target="_blank"', commonValues: 'noopener noreferrer' },
    whatItDoes:
      'A link with target="_blank" opens a new tab. In older browsers the new page got a handle on yours, and could redirect it to a fake page. noopener cuts that handle. noreferrer also hides which page the visitor came from.',
    whereItGoes: 'On every <a> that has target="_blank", especially links to other people\'s sites.',
    mistakes: [
      'Leaving rel off. Current browsers already protect target="_blank" links, but older ones do not, and the habit costs nothing.',
      'Thinking this makes the other site safe. It only protects your page from it.',
    ],
    example: '<a href="https://partner.example" target="_blank" rel="noopener noreferrer">Our partner</a>',
    related: ['HTTPS', 'phishing', '<iframe sandbox>'],
  },

  // --- outside code ---
  {
    tag: '<iframe sandbox>',
    category: 'outside code',
    desc: 'Shows another page inside yours with almost no powers.',
    stats: { type: 'attribute, on <iframe>', appliesTo: 'the page inside the frame', commonValues: 'sandbox, allow-scripts, allow-forms' },
    whatItDoes:
      'An iframe shows another page inside yours. A bare sandbox attribute takes nearly every power away from that page. It cannot run scripts, send forms or open pop-ups, and it is treated as coming from nowhere. You then add back only what it truly needs.',
    whereItGoes: 'On every <iframe>, most of all one that shows content from another site or content a visitor wrote.',
    mistakes: [
      'Adding both allow-scripts and allow-same-origin to a page from another site. Together they let it remove its own sandbox.',
      'Leaving sandbox off a video or map "because it is from a big company". Sites get hacked. Give it the least it needs.',
    ],
    example: '<iframe sandbox src="https://videos.example/welcome"\n  width="320" height="180"></iframe>\n<!-- allow only what is needed: sandbox="allow-scripts" -->',
    related: ['Content-Security-Policy', 'integrity=""', 'rel="noopener noreferrer"'],
  },
  {
    tag: 'integrity=""',
    category: 'outside code',
    desc: 'A fingerprint for a script or stylesheet from another site. The browser refuses a changed copy.',
    stats: { type: 'attribute, on <script> and <link>', appliesTo: 'files from other sites', alsoNeeds: 'crossorigin="anonymous"', commonValues: 'sha384-…' },
    whatItDoes:
      'integrity holds a fingerprint of a file, called a hash. The browser fetches the file, works out its fingerprint and runs it only if the two match. If an attacker swaps the file on the other site, yours simply stops using it. This is called Subresource Integrity.',
    whereItGoes: 'On any <script src> or <link rel="stylesheet"> that loads from another site, together with crossorigin="anonymous".',
    mistakes: [
      'Leaving out crossorigin="anonymous". The check fails for files from another site.',
      'Using it on a file that changes in place. Each change breaks the fingerprint, so pin a fixed version.',
      'Writing the hash by hand. Use a tool such as openssl or the srihash.org site to make it.',
    ],
    example: '<script src="https://cdn.example/lib-1.2.0.min.js"\n  integrity="sha384-AbCdEf0123456789AbCdEf0123456789AbCdEf0123456789AbCdEf01"\n  crossorigin="anonymous"></script>',
    related: ['Content-Security-Policy', '<iframe sandbox>', 'secrets in code'],
  },

  // --- untrusted input ---
  {
    tag: 'textContent vs innerHTML',
    category: 'untrusted input',
    desc: 'textContent shows text as text. innerHTML turns it into live tags, which can run code.',
    stats: { type: 'JavaScript properties', appliesTo: 'any page element', protectsAgainst: 'cross-site scripting (XSS)', safeChoice: 'textContent' },
    whatItDoes:
      'Both put text on the page. innerHTML reads the text as HTML, so a tag inside it becomes a real tag, and a tag with code in it runs that code. textContent shows exactly what it was given, every angle bracket included.',
    whereItGoes: 'In your own scripts, anywhere you show something a visitor wrote, a web address held or a server sent back.',
    mistakes: [
      'Using innerHTML "just for a quick message" with a visitor\'s text in it. That is cross-site scripting.',
      'Cleaning the text with your own find-and-replace. It is easy to miss a case. Use textContent, or a trusted cleaning library when you must allow some tags.',
    ],
    example: '// Unsafe: text becomes tags\nbox.innerHTML = "Welcome, " + name;\n\n// Safe: text stays text\nbox.textContent = "Welcome, " + name;',
    related: ['XSS (cross-site scripting)', 'Content-Security-Policy', 'cookie flags'],
  },
  {
    tag: 'parameterized queries',
    category: 'untrusted input',
    desc: 'Pass a visitor\'s value to the database separately from the question, so it can never change the question.',
    stats: { type: 'server-side habit', appliesTo: 'every database question', protectsAgainst: 'SQL injection', alsoCalled: 'prepared statements' },
    whatItDoes:
      'A database question is a sentence of code. If you glue a visitor\'s text into it, the text can change what the question means. A parameterized query sends the question with a ? placeholder, and the value separately, so the value is only ever data.',
    whereItGoes: 'On the server, wherever your code talks to a database. Never in the browser.',
    mistakes: [
      'Building the question with + or template strings and calling it safe because you "checked the input".',
      'Using placeholders for the values but gluing in table or column names. Those need a fixed list of allowed names.',
    ],
    example: '// Unsafe: the value is glued into the question\ndb.query("SELECT * FROM users WHERE email = \'" + email + "\'");\n\n// Safe: the value travels separately\ndb.query("SELECT * FROM users WHERE email = ?", [email]);',
    related: ['SQL injection', 'required + minlength', 'password hashing'],
  },
  {
    tag: 'secrets in code',
    category: 'untrusted input',
    desc: 'Anything in a web page can be read by anyone. Keep keys and passwords on a server.',
    stats: { type: 'habit', appliesTo: 'HTML, CSS and JavaScript sent to browsers', protectsAgainst: 'stolen keys and bills', rule: 'if the browser gets it, so does everyone' },
    whatItDoes:
      'Everything your page sends to a browser can be read: view source, the network tab, the saved files. A secret key in that code is public the moment the page loads. Bots scan the web for keys left like this, and use them within minutes.',
    whereItGoes: 'Secrets live on a server, in environment variables. The page asks your server to do the job, and the server uses the key.',
    mistakes: [
      'Hiding a key in a minified or "obfuscated" file. Making it hard to read does not make it private.',
      'Committing a key to a public code repository. Removing it later does not help, because it stays in the history. Replace the key.',
      'Mixing up public keys, which are meant to be in pages, with secret keys. Read what the service says about each one.',
    ],
    example: '// Unsafe: the key ships to every visitor\nconst key = "sk_live_...";\n\n// Safe: ask your own server, which holds the key\nfetch("/api/charge", { method: "POST", body: order });',
    related: ['integrity=""', 'password hashing', 'cookie flags'],
  },

  // --- safety nets ---
  {
    tag: 'Content-Security-Policy',
    category: 'safety nets',
    desc: 'Tells the browser where code and files may load from. A last line of defence against injected code.',
    stats: { type: 'meta tag or HTTP header', appliesTo: 'the whole page', commonValues: "default-src 'self'", protectsAgainst: 'injected scripts' },
    whatItDoes:
      "A Content-Security-Policy is a list of rules for the browser. default-src 'self' means: load scripts, styles and pictures only from my own site. If an attacker slips code onto your page, the browser refuses to run it.",
    whereItGoes: 'Best sent by the server as an HTTP header. For a simple page, a <meta http-equiv="Content-Security-Policy"> tag in <head> works for most rules.',
    mistakes: [
      "Adding 'unsafe-inline' to make a warning go away. It allows exactly the kind of code an attacker injects.",
      'Expecting the meta tag to do everything. Some rules, like frame-ancestors, only work as a header.',
      'Turning it on without testing. A strict policy blocks inline scripts, which is the point, so move scripts into files first.',
    ],
    example: "<head>\n  <meta http-equiv=\"Content-Security-Policy\"\n        content=\"default-src 'self'; img-src 'self' https:\">\n</head>",
    related: ['textContent vs innerHTML', 'XSS (cross-site scripting)', '<iframe sandbox>', 'integrity=""'],
  },
  {
    tag: 'cookie flags',
    category: 'safety nets',
    desc: 'HttpOnly, Secure and SameSite protect the cookie that keeps you signed in.',
    stats: { type: 'settings on a Set-Cookie header', setBy: 'the server', commonValues: 'HttpOnly; Secure; SameSite=Lax' },
    whatItDoes:
      'A cookie is a small note a site asks your browser to keep. The one that keeps you signed in is valuable. HttpOnly hides it from scripts, so a stolen script cannot read it. Secure sends it only over https. SameSite=Lax stops other sites triggering requests with it.',
    whereItGoes: 'The server sets them in the Set-Cookie header. They are not written in HTML.',
    mistakes: [
      'Leaving HttpOnly off a sign-in cookie, so any script on the page can read it.',
      'Storing a sign-in token in localStorage. Every script on the page can read that, too.',
    ],
    example: 'Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax; Path=/',
    related: ['XSS (cross-site scripting)', 'CSRF tokens', 'HTTPS'],
  },
  {
    tag: 'CSRF tokens',
    category: 'safety nets',
    desc: 'A secret value in each form, so another site cannot send forms for you.',
    stats: { type: 'hidden form value', setBy: 'the server', protectsAgainst: 'cross-site request forgery', alsoHelps: 'SameSite cookies' },
    whatItDoes:
      'Browsers send your cookies with any request to a site, even one started by another site. Without a check, a bad page could make your browser submit a form to your bank. A CSRF token is a random value the server puts in its own forms and checks on the way back. Another site cannot guess it.',
    whereItGoes: 'In a hidden <input> inside every form that changes something. The server makes it and checks it.',
    mistakes: [
      'Using the same token for everyone, or one that never changes.',
      'Skipping the check on "small" actions like changing an email address.',
    ],
    example: '<form method="post" action="/settings">\n  <input type="hidden" name="csrf_token" value="b7f3e9a1c4">\n  <button>Save</button>\n</form>',
    related: ['cookie flags', 'method="post"', 'HTTPS'],
  },
  {
    tag: 'password hashing',
    category: 'safety nets',
    desc: 'Store a slow one-way scramble of each password, never the password itself.',
    stats: { type: 'server-side habit', appliesTo: 'stored passwords', goodChoices: 'Argon2, scrypt, bcrypt', rule: 'never store the password itself' },
    whatItDoes:
      'A site should never keep your password, only a hash: a one-way scramble that cannot be turned back. When you sign in, it scrambles what you typed and compares. If the site is hacked, the thief gets scrambles, not passwords. A slow hash with a random salt makes each guess expensive.',
    whereItGoes: 'On the server, when someone signs up or changes a password, and again when they sign in.',
    mistakes: [
      'Storing passwords as plain text. One break-in then exposes every account, and every other site where people reused that password.',
      'Using a fast hash like MD5 or plain SHA-256. Fast is bad here: an attacker can try billions of guesses a second.',
      'Inventing your own scheme. Use a trusted library with Argon2, scrypt or bcrypt.',
    ],
    example: '// On sign-up: store only the hash\nconst hash = await argon2.hash(password);\n\n// On sign-in: compare\nconst ok = await argon2.verify(hash, typedPassword);',
    related: ['type="password"', 'autocomplete=""', 'secrets in code'],
  },

  // --- attacks to know ---
  {
    tag: 'phishing',
    category: 'attacks to know',
    desc: 'A fake message or page that tricks you into handing over a password or money.',
    stats: { type: 'attack on people, not code', usuallyArrivesBy: 'email, text, chat, ads', protectsAgainst: 'habits and password managers' },
    whatItDoes:
      'Phishing tricks a person into giving something away. A message says your account is locked or a parcel is stuck and asks you to sign in. The link goes to a copy of the real site. What you type goes to the attacker.',
    whereItGoes: 'Anywhere a message can reach you: email, text, chat, even search ads.',
    mistakes: [
      'Trusting the words of a link. The text can say one site while the address goes to another. Check where it really goes.',
      'Acting fast because a message says it is urgent. Urgency is the main trick.',
      'Signing in on a page you reached from a message. Type the address yourself, or use your saved bookmark.',
    ],
    example: '<!-- The words say one place. The address goes to another. -->\n<a href="https://bank-secure-login.example.net/signin">https://bank.example/login</a>',
    related: ['HTTPS', 'password hashing', 'rel="noopener noreferrer"'],
  },
  {
    tag: 'XSS (cross-site scripting)',
    category: 'attacks to know',
    desc: 'An attacker gets their code to run on your page, because the page treated their text as code.',
    stats: { type: 'attack on a web page', cause: 'text shown as HTML', fixedBy: 'textContent, output escaping, a strong policy', alsoCalled: 'XSS' },
    whatItDoes:
      'In cross-site scripting, an attacker gets a script to run inside your page for your visitors. It happens when a page shows someone\'s text as HTML: a comment, a name, a search word. The script can then read what the page can read or act as the visitor.',
    whereItGoes: 'The defence goes everywhere your page shows text it did not write. Show it as text, never as HTML.',
    mistakes: [
      'Using innerHTML with a visitor\'s text. Use textContent.',
      'Trusting that text is safe because it came from your own database. If a visitor put it there, it is a visitor\'s text.',
      'Fixing only one input. An attacker tries all of them, so protect every place text is shown.',
    ],
    example: '// The weak spot\ncommentBox.innerHTML = comment;\n\n// The fix\ncommentBox.textContent = comment;',
    related: ['textContent vs innerHTML', 'Content-Security-Policy', 'cookie flags', 'SQL injection'],
  },
  {
    tag: 'SQL injection',
    category: 'attacks to know',
    desc: 'A visitor\'s text changes the meaning of a database question, because code and data were mixed.',
    stats: { type: 'attack on a server', cause: 'gluing text into a database question', fixedBy: 'parameterized queries', alsoCalled: 'SQLi' },
    whatItDoes:
      'A database question is written in a language called SQL. If your code glues a visitor\'s text into the question, the text can become part of the code. The visitor then changes what the question asks, and may read or change data they should never touch.',
    whereItGoes: 'The defence is on the server, in every place your code talks to a database.',
    mistakes: [
      'Building a question with + or a template string. Use a placeholder and pass the value separately.',
      'Checking input in the browser only. A browser check is skipped by anyone who sends the request themselves.',
      'Giving the web app a database account that can do everything. Give it only the rights it needs.',
    ],
    example: '// Weak spot: text glued into the question\ndb.query("SELECT * FROM users WHERE email = \'" + email + "\'");\n\n// Fix: placeholder and a separate value\ndb.query("SELECT * FROM users WHERE email = ?", [email]);',
    related: ['parameterized queries', 'required + minlength', 'XSS (cross-site scripting)'],
  },
];

export const SEC_KEY_INDEX: KeyEntry[] = ENTRIES.map(({ tag, category, desc, example }) => ({ tag, category, desc, example }));
export const SEC_KEY_CATEGORIES = Array.from(new Set(SEC_KEY_INDEX.map((e) => e.category)));
export const SEC_NEST: NestEntry[] = ENTRIES.map(({ desc: _desc, ...rest }) => rest);

export function getSecNestEntry(tag: string): NestEntry | undefined {
  return SEC_NEST.find((e) => e.tag === tag);
}
