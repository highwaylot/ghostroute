// Helpers for the web security track's checks. They read the learner's
// HTML the way a quick audit would: find a tag, look at one attribute.
// Comments are cut out first, so a fix hidden in a comment does not count.

export const stripComments = (code: string) => code.replace(/<!--[\s\S]*?-->/g, '');

// Every opening tag with this name: '<input type="text" name="email">'.
export function tags(code: string, name: string): string[] {
  return stripComments(code).match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? [];
}

// The value of one attribute on one tag, or null when it is not there.
export function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[2] ?? m[3] ?? m[4] ?? '') : null;
}

// True for attributes that stand alone, like `required` or `sandbox`.
export const hasAttr = (tag: string, name: string) => new RegExp(`\\s${name}(\\s|=|>|/)`, 'i').test(tag);

export const inputNamed = (code: string, name: string) => tags(code, 'input').find((t) => attr(t, 'name') === name);

// The text inside every script that has no src: the page's own code.
export function inlineScripts(code: string): string {
  const src = stripComments(code);
  const out: string[] = [];
  for (const m of src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\ssrc\s*=/.test(m[1])) out.push(m[2]);
  }
  return out.join('\n');
}

// A Content-Security-Policy meta tag: its policy text, or null.
export function cspPolicy(code: string): string | null {
  for (const t of tags(code, 'meta')) {
    if ((attr(t, 'http-equiv') ?? '').toLowerCase() === 'content-security-policy') return attr(t, 'content') ?? '';
  }
  return null;
}

// The shape of a Subresource Integrity value: a hash name, a dash, base64.
export const isIntegrity = (v: string | null) => !!v && /^sha(256|384|512)-[A-Za-z0-9+/]{20,}={0,2}$/.test(v.trim());
