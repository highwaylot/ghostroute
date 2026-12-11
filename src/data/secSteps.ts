import type { Step } from './steps';
import { attr, cspPolicy, hasAttr, inlineScripts, inputNamed, isIntegrity, stripComments, tags } from '../lib/secCheck';

export type { Step };

// The page every security step hardens. It is a fake shop sign-up page
// with one common weak spot in each part: a visible password box, a form
// that sends over plain http, a link with no protection, an iframe and a
// script with no limits, text turned into code, a secret key in the open.
// The whole route fixes them in turn. Nothing here talks to a real site:
// the preview runs in a sandbox and every address ends in .example.
export const SEC_STARTER = `<!DOCTYPE html>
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

const password = (c: string) => inputNamed(c, 'password');
const email = (c: string) => inputNamed(c, 'email');
const form = (c: string) => tags(c, 'form')[0] ?? '';

export const SEC_STEPS: Step[] = [
  // --- start: one fix, one visible win ---
  {
    tag: 'type="password"',
    chapter: 'start',
    why:
      "The password box shows what you type, so anyone nearby can read it. Change type=\"text\" to type=\"password\" on the password box.",
    hints: [
      "Find the box named password. It has a type, and the type is wrong.",
      "Change the word inside the quotes after type=. Dots will hide the letters.",
      "Make it: <input type=\"password\" name=\"password\">",
    ],
    check: (code) => attr(password(code) ?? '', 'type')?.toLowerCase() === 'password',
  },

  // --- forms ---
  {
    tag: 'type="email"',
    chapter: 'forms',
    why:
      "Tell the browser the first box wants an email address. It checks the shape for you, and phones show the right keyboard.",
    hints: [
      "Change the type on the box named email.",
      "The word to use for the type is email.",
      "Make it: <input type=\"email\" name=\"email\">",
    ],
    check: (code) => attr(email(code) ?? '', 'type')?.toLowerCase() === 'email',
  },
  {
    tag: 'autocomplete="new-password"',
    chapter: 'forms',
    why:
      "Add autocomplete=\"new-password\" to the password box. A password manager will then offer a long random password, which is far harder to guess.",
    hints: [
      "Add one more attribute to the password box.",
      "The attribute is autocomplete. Its value says what the box is for.",
      "Make it: <input type=\"password\" name=\"password\" autocomplete=\"new-password\">",
    ],
    check: (code) => attr(password(code) ?? '', 'autocomplete')?.toLowerCase() === 'new-password',
  },
  {
    tag: 'required minlength="12"',
    chapter: 'forms',
    why:
      "Make the password box required, and at least 12 characters long. Longer passwords are much harder to guess. Add required and minlength=\"12\".",
    hints: [
      "Two small additions to the password box: one makes it required, one sets the shortest length.",
      "required stands alone. minlength needs a number.",
      "Add: required minlength=\"12\"",
    ],
    check: (code) => {
      const t = password(code) ?? '';
      return hasAttr(t, 'required') && Number(attr(t, 'minlength')) >= 12;
    },
  },
  {
    tag: 'method="post"',
    chapter: 'forms',
    why:
      "A form sends with GET unless told otherwise. GET puts what you typed in the web address, where it is saved in history. Add method=\"post\" to the form.",
    hints: [
      "The change goes on the <form> tag, not on a box.",
      "Add the attribute method with the value post.",
      "Make it: <form method=\"post\" action=\"...\">",
    ],
    check: (code) => attr(form(code), 'method')?.toLowerCase() === 'post',
  },
  {
    tag: 'action="https://…"',
    chapter: 'forms',
    why:
      "The form sends to an http:// address. That is like a postcard: anyone on the same Wi-Fi can read it. Change the address to https://.",
    hints: [
      "Look at the action on the <form> tag.",
      "Only the start of the address needs to change: add an s to http.",
      "Make it: action=\"https://acme.example/join\"",
    ],
    check: (code) => /^https:\/\//i.test(attr(form(code), 'action') ?? ''),
  },

  // --- links ---
  {
    tag: 'rel="noopener noreferrer"',
    chapter: 'links',
    why:
      "A link that opens a new tab can sometimes reach back into your page. Add rel=\"noopener noreferrer\" to the link that has target=\"_blank\".",
    hints: [
      "The change goes on the help link, the one that opens a new tab.",
      "Add an attribute called rel. Its value is two words.",
      "Make it: <a href=\"...\" target=\"_blank\" rel=\"noopener noreferrer\">",
    ],
    check: (code) => {
      const blank = tags(code, 'a').filter((t) => (attr(t, 'target') ?? '').toLowerCase() === '_blank');
      return blank.length > 0 && blank.every((t) => /\bnoopener\b/i.test(attr(t, 'rel') ?? ''));
    },
  },
  {
    tag: 'https links',
    chapter: 'links',
    why:
      "Change the help link to https://. A plain http:// link can be changed on its way, so a visitor could land on a fake page.",
    hints: [
      "Look at the address inside the help link's href.",
      "It starts with http. It should start with https.",
      "Make it: href=\"https://acme.example/help\"",
    ],
    check: (code) => !/\b(href|src|action)\s*=\s*["']http:\/\//i.test(stripComments(code)) && tags(code, 'a').length > 0,
  },

  // --- other people's code ---
  {
    tag: '<iframe sandbox>',
    chapter: 'embeds',
    why:
      "An iframe shows another site's page inside yours. Add the sandbox attribute so that page gets almost no powers, like running scripts or opening pop-ups.",
    hints: [
      "The change goes on the <iframe> tag.",
      "sandbox stands alone, with no value needed.",
      "Make it: <iframe sandbox src=\"https://videos.example/welcome\">",
    ],
    check: (code) => tags(code, 'iframe').length > 0 && tags(code, 'iframe').every((t) => hasAttr(t, 'sandbox')),
  },
  {
    tag: 'integrity="sha384-…"',
    chapter: 'embeds',
    why:
      "Code from another site can be swapped by an attacker. Add integrity and crossorigin=\"anonymous\" to the script tag, so the browser rejects a changed copy.",
    hints: [
      "The change goes on the <script> tag that has a src.",
      "integrity holds a fingerprint of the file. crossorigin=\"anonymous\" goes with it. Real fingerprints come from a tool, so any sha384- value works here.",
      "Make it: <script src=\"https://cdn.example/charts.js\" integrity=\"sha384-AbCdEfGh0123456789AbCdEfGh0123456789AbCdEfGh0123456789AbCdEfGh01\" crossorigin=\"anonymous\"></script>",
    ],
    check: (code) => {
      const ext = tags(code, 'script').filter((t) => attr(t, 'src'));
      return ext.length > 0 && ext.every((t) => isIntegrity(attr(t, 'integrity')) && hasAttr(t, 'crossorigin'));
    },
  },

  // --- what people type ---
  {
    tag: 'textContent',
    chapter: 'input',
    why:
      "innerHTML turns text into live tags. If a visitor types a tag with code in it, your page runs that code. Use textContent instead, which keeps everything as plain text.",
    hints: [
      "Find the line in the script that sets innerHTML.",
      "Swap the word innerHTML for textContent. Nothing else needs to change.",
      "Make it: document.getElementById(\"welcome\").textContent = \"Welcome, \" + name;",
    ],
    check: (code) => {
      const js = inlineScripts(code);
      return /\.(textContent|innerText)\s*=/.test(js) && !/\.(innerHTML|outerHTML)\s*=/.test(js) && !/document\.write/.test(js);
    },
  },
  {
    tag: 'no secrets in code',
    chapter: 'input',
    why:
      "Anyone can read your page's code, so a secret key in it is public. Delete the apiKey line. Secret keys belong on a server, never in a page.",
    hints: [
      "Look at the first line inside the last <script>.",
      "It sets something called apiKey. Delete that whole line.",
      "Remove: const apiKey = \"sk_live_51FAKEKEY\";",
    ],
    check: (code) => !/sk_live|apiKey/i.test(stripComments(code)) && /id\s*=\s*["']welcome["']/.test(code),
  },

  // --- a safety net ---
  {
    tag: 'Content-Security-Policy',
    chapter: 'policy',
    why:
      "Add a meta tag in <head> that tells the browser to load things only from your own site. It will also block your inline script. That is the point.",
    hints: [
      "Add one <meta> tag inside <head>. Its http-equiv is Content-Security-Policy.",
      "The rule goes in content. default-src 'self' means: only my own site.",
      "Add: <meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'\">",
    ],
    check: (code) => {
      const p = cspPolicy(code);
      return p !== null && /(default-src|script-src)\s+[^;]*'(self|none)'/i.test(p) && !/'unsafe-inline'/i.test(p);
    },
  },
];
