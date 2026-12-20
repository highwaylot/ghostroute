# Security self-audit, December 2026

A self-audit of tagsmiths.com, by the person who built most of it. Treat it
as a careful first pass, not an independent review. Re-run the checks with
`node e2e/audit.cjs` (see `e2e/README.md`).

## What the site is, and why that matters

A static site: no accounts, no database, no server code, no cookies. Visitors'
work lives in their own browser (`localStorage`). So there is nothing to steal
from a server and no one to impersonate. The real risks are narrower:

1. **Visitors' code running next to the site's own** (the editor preview,
   share links).
2. **What the pages load and leak** (third-party requests, missing headers).
3. **Supply chain** (npm packages).
4. **Robustness** (saved data that a page cannot cope with).

## Findings

| # | Finding | Severity | Status |
|---|---------|----------|--------|
| 1 | No Content-Security-Policy or other security headers (only HSTS) | Medium | Fixed on staging |
| 2 | Google Fonts sent every visitor's IP address to Google | Medium (privacy) | Fixed on staging |
| 3 | Saved data of the wrong shape crashed pages until storage was cleared | Low | Fixed on staging |
| 4 | 4 known vulnerabilities in dependencies | Low here, High on paper | Fixed on staging |
| 5 | Editor pages cannot have a script policy | Low | Open, by design (see below) |
| 6 | No security.txt | Low | Fixed |
| 7 | No known SPF/DMARC records for tagsmiths.com | Low | Open, needs a DNS change |

### 1. Security headers (fixed)

The live site sent `strict-transport-security` and nothing else. Now:

- Every page: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`, and a `Permissions-Policy`
  that turns off camera, microphone, location, payment and USB (the site uses
  none).
- Reading pages (home, stories, reference, blog, 404): a strict
  Content-Security-Policy. Scripts and fonts only from the site itself, no
  inline script, no eval, no plugins, no framing, forms only to the site.
- Editor pages: `frame-ancestors 'none'` only. See finding 5.
- The theme script moved from inline code into `/theme-init.js`, so inline
  scripts can be forbidden outright. Checked: none of the 160 sitemap pages has
  inline script code or an `onclick`-style handler.

### 2. Google Fonts (fixed)

`index.html` loaded Manrope and IBM Plex Mono from `fonts.googleapis.com`. Every
visit told Google the visitor's IP and which page they were on, which does not
sit well with the footer's "no cookies, no analytics". The same font files are
now served from the site (`src/fonts`, about 160 KB, loaded per character range).
Checked: visiting every page makes no request to any other host.

### 3. Saved data (fixed)

`My projects` and the key index panel trusted whatever JSON they found in
`localStorage`. A value of the wrong shape (`null`, `7`, `{}`) threw an error
and left the page broken until the visitor cleared their storage. They now check
the shape and fall back to defaults. The puzzle list, the 30-day plan and the
review notes got the same treatment. Checked with 8 kinds of bad data in 13
keys across 9 pages. Visitors cannot reach each other's storage, so this was a
robustness bug, not an attack.

### 4. Dependencies (fixed)

`npm audit` reported 4 advisories (1 critical, 3 high):

- `react-router` (shipped to visitors): denial of service and prototype
  pollution in its server-side rendering and data features. Not reachable here:
  the site uses only client-side routing, and server rendering happens at build
  time on our own pages.
- `vite`, `source-map-js` (build tools): affect the local development server and
  the build, not the deployed site.

All four were patch-level updates. `npm audit` now reports 0.

### 5. Editor pages have no script policy (open, by design)

The editor preview is an `<iframe srcdoc>`. A `srcdoc` frame inherits its parent
page's Content-Security-Policy, so a strict script rule on the editor pages
would stop every learner's own scripts from running. Those pages are protected
by the sandbox instead (next section). To get a strict policy there too, the
preview would have to move to its own origin, such as `sandbox.tagsmiths.com`,
which receives code by `postMessage`. It is a real project, worth doing only if
the editor ever gains accounts or stored data worth protecting.

### 6. security.txt (fixed)

`/.well-known/security.txt` (RFC 9116) tells researchers where to report a
problem. It points at the contact form on fenwickvale.com, so no email address
is published. It expires on 2027-12-01 and must be renewed before then; the
audit check fails when fewer than 30 days remain. The form is a general business
enquiry form; a dedicated security page would be tidier if reports ever arrive.

### 7. Email spoofing (open)

If tagsmiths.com does not send email, two DNS records stop anyone sending mail
that looks like it comes from you. That matters more now that the site teaches
about phishing. DNS lookups were not possible from the audit environment, so I
do not know whether they exist. Check at your DNS provider, and add them as
TXT records if they are missing:

| Name | Type | Value |
|------|------|-------|
| `tagsmiths.com` (or `@`) | TXT | `v=spf1 -all` |
| `_dmarc.tagsmiths.com` (or `_dmarc`) | TXT | `v=DMARC1; p=reject; adkim=s; aspf=s` |

If the domain does send email (a mailbox, a newsletter), do not add these as
written: SPF must then list the services that send it.

## Verified safe

- **Share links and the preview.** A hostile page was loaded through a share
  link, with code that tried to read the site's storage and page, read cookies,
  navigate the visitor away, submit a form and open windows. All blocked: the
  preview runs in a `sandbox` frame without `allow-same-origin`,
  `allow-top-navigation` or `allow-forms`. The visitor is told it is an unsaved
  copy and their own sandbox is not overwritten. The pop-out window sets the
  sandbox before loading the code.
- **Secrets.** None in the working tree or in the whole git history; no `.env`,
  key or certificate files tracked. The only key-shaped string is the fake one
  used in the security lesson.
- **Cookies and tracking.** None set. The footer's claims hold.
- **HTTPS.** HTTP redirects to HTTPS (308), the bare domain redirects to `www`,
  HSTS is on for two years.
- **Injection into pages.** No `dangerouslySetInnerHTML`, `eval` or
  `document.write` outside the learner-facing preview. Structured data escapes
  `<`. Meta tags are escaped when pages are built.
- **Review mode** is a separate chunk that is never requested on tagsmiths.com.
- **Blog live editor** runs in a frame with an empty `sandbox` (no scripts).

## Not covered

- Penetration testing by someone else. A self-audit is blind to its author's
  assumptions.
- Anything on Vercel's side (account security, access settings). Turn on
  two-factor sign-in for the Vercel and GitHub accounts.
- The deployed headers: they were tested on a local server that applies the same
  rules from `vercel.json`. Confirm on the live site after the next deploy with
  `curl -sI https://www.tagsmiths.com/ | grep -i content-security`.

## Optional hardening later

- **HSTS** `includeSubDomains` and `preload`: worth it once every subdomain is
  https-only. Preload is hard to undo, so decide deliberately.
- **Cross-Origin-Opener-Policy:** skipped because the editor's pop-out window
  needs to keep a link to the page that opened it.
- **A CSP `report-to` endpoint** would show violations from real visitors. It
  needs a place to receive them, which this site does not have.
