# Browser checks

End-to-end checks against the production build, served the way Vercel
serves it (clean URLs, rewrites, real 404s). They use Playwright, which is
not a dependency of the site; install it wherever you run these.

```sh
npm run build
node e2e/serve.mjs &          # http://localhost:4173, mimics vercel.json
node e2e/seo.cjs              # prerendered HTML, takeover, sitemap, no-JS
node e2e/app.cjs              # workspace, transitions, logo position
node e2e/stories.cjs          # the ai and game design pages and demos
node e2e/blog.cjs             # the blog: posts, widgets, the 30-day plan
node e2e/security.cjs         # the web security track, typed into the editor
node e2e/audit.cjs            # security headers, the CSP, a hostile share link, bad saved data (docs/SECURITY-AUDIT.md)
npx tsx e2e/security-data.ts  # every security step, puzzle and project, no browser
```

Set `CHROMIUM_PATH` to use a Chromium that Playwright did not install.
Build with `VERCEL_ENV=preview` to see a staging build: every page is then
`noindex, nofollow` and robots.txt disallows everything.

## Review mode (preview links only)

On any preview link (not tagsmiths.com) a "review" button sits bottom
left. Turn it on, tap anything, write what should change; notes pin to
the element and are kept in that browser. "notes" > "copy all notes"
gives one message with the page, element and note for each. `review.cjs`
checks it, including that tagsmiths.com never shows or downloads it.
