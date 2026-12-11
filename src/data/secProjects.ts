import type { Project } from './projects';
import { attr, cspPolicy, hasAttr, inlineScripts, inputNamed, stripComments, tags } from '../lib/secCheck';

export type { Project };

const form = (c: string) => tags(c, 'form')[0] ?? '';

export const SEC_PROJECTS: Project[] = [
  {
    id: 'sec-sign-in',
    title: 'a locked-down sign-in page',
    difficulty: 'medium',
    brief:
      "Build a sign-in page for a pretend site, with every safe habit you learned. No route this time. The checklist shows what you have. Nothing checks in a fixed order.",
    starter: `<!DOCTYPE html>
<html>
  <head>
    <title>Sign in</title>
  </head>
  <body>

  </body>
</html>
`,
    requirements: [
      {
        id: 'form-post-https',
        desc: 'A form that posts to an https:// address',
        hint: '<form method="post" action="https://shop.example/signin">',
        check: (c) => (attr(form(c), 'method') ?? '').toLowerCase() === 'post' && /^https:\/\//i.test(attr(form(c), 'action') ?? ''),
      },
      {
        id: 'email-box',
        desc: 'An email box with type="email" and a label',
        hint: '<label>Email <input type="email" name="email"></label>',
        check: (c) => attr(inputNamed(c, 'email') ?? '', 'type')?.toLowerCase() === 'email' && /<label\b/i.test(c),
      },
      {
        id: 'password-box',
        desc: 'A password box that hides what you type',
        hint: '<input type="password" name="password">',
        check: (c) => attr(inputNamed(c, 'password') ?? '', 'type')?.toLowerCase() === 'password',
      },
      {
        id: 'password-manager',
        desc: 'autocomplete="current-password" on the password box',
        hint: 'autocomplete="current-password"',
        check: (c) => attr(inputNamed(c, 'password') ?? '', 'autocomplete')?.toLowerCase() === 'current-password',
      },
      {
        id: 'safe-link',
        desc: 'A link to "Forgot password" over https that opens a new tab safely',
        hint: '<a href="https://shop.example/reset" target="_blank" rel="noopener noreferrer">',
        check: (c) =>
          tags(c, 'a').some(
            (t) => /^https:\/\//i.test(attr(t, 'href') ?? '') && (attr(t, 'target') ?? '') === '_blank' && /\bnoopener\b/i.test(attr(t, 'rel') ?? ''),
          ),
      },
      {
        id: 'policy',
        desc: 'A Content-Security-Policy meta tag',
        hint: '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'">',
        check: (c) => /default-src\s+[^;]*'(self|none)'/i.test(cspPolicy(c) ?? '') && !/'unsafe-inline'/i.test(cspPolicy(c) ?? ''),
      },
      {
        id: 'no-secrets',
        desc: 'No secret keys or passwords written in the code',
        hint: 'Search your page for "key", "secret" and "password =".',
        check: (c) => !/sk_live|secret\s*[:=]|apiKey|password\s*=\s*["']/i.test(stripComments(c)) && /<form\b/i.test(c),
      },
    ],
  },
  {
    id: 'sec-comment-wall',
    title: 'a comment wall that cannot be hijacked',
    difficulty: 'hard',
    brief:
      "This page lets visitors post comments. As written, a comment holding a tag with code would run on everyone's screen. Fix it and add protections. You decide how.",
    starter: `<!DOCTYPE html>
<html>
  <head>
    <title>Comment wall</title>
  </head>
  <body>
    <h1>Comment wall</h1>
    <form id="add">
      <textarea id="text"></textarea>
      <button>Post</button>
    </form>
    <ul id="wall"></ul>
    <script>
      const wall = document.getElementById("wall");
      document.getElementById("add").addEventListener("submit", (e) => {
        e.preventDefault();
        const text = document.getElementById("text").value;
        wall.innerHTML += "<li>" + text + "</li>";
      });
    </script>
  </body>
</html>
`,
    requirements: [
      {
        id: 'no-inner-html',
        desc: 'Comments are never put on the page with innerHTML',
        hint: 'Remove innerHTML from the script.',
        check: (c) => !/\.(innerHTML|outerHTML)\s*(\+?=)/.test(inlineScripts(c)) && !/insertAdjacentHTML|document\.write/.test(inlineScripts(c)),
      },
      {
        id: 'text-only',
        desc: 'Each comment is added as plain text',
        hint: 'const li = document.createElement("li"); li.textContent = text; wall.append(li);',
        check: (c) => /createElement\(\s*["']li["']\s*\)/.test(inlineScripts(c)) && /\.textContent\s*=/.test(inlineScripts(c)),
      },
      {
        id: 'limit',
        desc: 'The comment box has a maximum length',
        hint: '<textarea id="text" maxlength="280">',
        check: (c) => {
          const t = tags(c, 'textarea')[0] ?? '';
          const n = Number(attr(t, 'maxlength'));
          return n > 0 && n <= 1000;
        },
      },
      {
        id: 'required',
        desc: 'An empty comment is not allowed',
        hint: '<textarea id="text" required>',
        check: (c) => hasAttr(tags(c, 'textarea')[0] ?? '', 'required'),
      },
      {
        id: 'label',
        desc: 'The comment box has a label, so everyone knows what it is for',
        hint: '<label for="text">Your comment</label>',
        check: (c) => /<label\b[^>]*\bfor\s*=\s*["']text["']/i.test(c) || /<label\b[^>]*>[\s\S]*?<textarea/i.test(c),
      },
      {
        id: 'policy',
        desc: 'A Content-Security-Policy that only allows your own site',
        hint: "A policy with default-src 'self' passes. It also stops this inline script, which is why real sites keep scripts in files.",
        check: (c) => {
          const p = cspPolicy(c) ?? '';
          return /(default-src|script-src)\s+[^;]*'(self|none|nonce-[^']+|sha(256|384|512)-[^']+)'/i.test(p) && !/'unsafe-inline'/i.test(p);
        },
      },
    ],
  },
];
