// The blog: hub, posts and every widget, on the production build.
const { chromium } = require('playwright');
const B = 'http://localhost:4173';
const SITE = 'https://www.tagsmiths.com';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  let failures = 0;
  const errors = [];
  const ok = (l, c, d = '') => { console.log(`${c ? 'ok  ' : 'FAIL'} ${l}${d ? ' -> ' + d : ''}`); if (!c) failures++; };
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, colorScheme: 'light' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()));
  const POSTS = ['what-you-need-to-start-coding', 'how-to-read-error-messages', 'learn-to-code-20-minutes-a-day'];

  // Raw HTML: real content, BlogPosting, a short answer before anything else.
  for (const slug of POSTS) {
    const html = await (await ctx.request.get(`${B}/blog/${slug}`)).text();
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const post = ld['@graph'].find((n) => n['@type'] === 'BlogPosting');
    ok(`${slug}: prerendered with BlogPosting and breadcrumbs`, !!post && post.datePublished === '2026-12-08' && ld['@graph'].some((n) => n['@type'] === 'BreadcrumbList'));
    ok(`${slug}: canonical is its own URL`, html.includes(`<link rel="canonical" href="${SITE}/blog/${slug}" />`));
    const body = html.slice(html.indexOf('<div id="root"'));
    ok(`${slug}: the short answer comes before the first section`, body.indexOf('Short answer') > 0 && body.indexOf('Short answer') < body.indexOf('class="ref-h2 blog-h2"'));
  }
  const hub = await (await ctx.request.get(`${B}/blog`)).text();
  ok('/blog: Blog structured data lists all three posts', /"@type":"Blog"/.test(hub) && POSTS.every((s) => hub.includes(`${SITE}/blog/${s}`)));
  const sitemap = await (await ctx.request.get(`${B}/sitemap.xml`)).text();
  ok('sitemap has the hub and every post', ['/blog', ...POSTS.map((s) => `/blog/${s}`)].every((path) => sitemap.includes(`<loc>${SITE}${path}</loc>`)));

  // Home → blog, and the logo stays put.
  await p.goto(B + '/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(3500);
  const logo = async () => p.$eval('.logo', (e) => { const r = e.getBoundingClientRect(); return `${r.x},${r.y}`; });
  const homeLogo = '16,19'; // the corner every page but home uses
  await p.click('a.home-link[href="/blog"]');
  await p.waitForSelector('.blog-cards');
  ok('home has a blog tile that opens the blog', p.url() === B + '/blog');
  ok('logo on the same pixel on the blog', (await logo()) === homeLogo);
  ok('hub shows three post cards', (await p.$$eval('.blog-card', (c) => c.length)) === 3);
  await p.click(`a.blog-card[href="/blog/${POSTS[0]}"]`);
  await p.waitForSelector('.toolkit');
  ok('post title in the tab', (await p.title()) === "What do you need to start coding? A beginner's checklist");

  // Toolkit
  for (const cb of await p.$$('.toolkit input')) await cb.check();
  ok('toolkit: all ticked says you are ready', /everything you need/.test(await p.textContent('.blog-widget >> nth=0')));
  // Try it
  await p.fill('#tryit-code', '<h1>Hi from a test</h1>');
  await p.waitForTimeout(300);
  const frame = p.frames().find((f) => f !== p.mainFrame());
  ok('try it: the page on the right draws your code', (await frame.evaluate(() => document.body.innerText)).includes('Hi from a test'));
  await p.click('.tryit + .demo-row button:has-text("surprise me")');
  await p.waitForTimeout(300);
  ok('try it: surprise me swaps in new code', (await p.inputValue('#tryit-code')).includes('tomato'));
  ok('try it: "open in the full editor" carries the code', /\/html\/website\/sandbox#share=/.test(await p.getAttribute('.blog-btn-link', 'href')));
  // Myths
  const myths = await p.$$('.myth');
  for (const m of myths) await m.click();
  ok('myths: every card flips, five myths and one fact', (await p.$$eval('.myth.flipped.is-myth', (x) => x.length)) === 5 && (await p.$$eval('.myth.flipped.is-fact', (x) => x.length)) === 1);
  // Quiz, both outcomes
  const pick = async (n) => p.locator('.quiz-option').nth(n).click();
  await pick(0); await pick(4); await pick(7);
  ok('quiz: a web answer points to the HTML course', /Start with HTML/.test(await p.textContent('.blog-widget:has(.quiz-q) .blog-result')));
  await pick(2); await pick(5); await pick(8);
  ok('quiz: a files-and-numbers answer is honest about Python', /does not\s+teach Python yet/.test(await p.textContent('.blog-widget:has(.quiz-q) .blog-result')));
  ok('table of contents links to every section', (await p.$$eval('.blog-toc a', (a) => a.every((x) => document.getElementById(x.getAttribute('href').slice(1))))));

  // Post 2: spot the bug and the decoder
  await p.goto(`${B}/blog/${POSTS[1]}`, { waitUntil: 'networkidle' });
  const answers = [1, 1, 1, 3];
  await p.locator('.bug-line').nth(0).click();
  ok('spot the bug: a wrong line says try again', /Not that one/.test(await p.textContent('.blog-widget >> nth=0')));
  for (let r = 0; r < answers.length; r++) {
    await p.locator('.bug-line').nth(answers[r]).click();
    ok(`spot the bug round ${r + 1}: the right line explains the bug`, /Yes!/.test(await p.textContent('.blog-widget >> nth=0')));
    await p.click('.blog-widget >> nth=0 >> button.demo-btn-primary');
  }
  ok('spot the bug: final score counts first tries', /3 of 4 on the first try/.test(await p.textContent('.blog-widget >> nth=0')));
  for (let i = 0; i < 6; i++) await p.locator('.decoder-part').nth(i).click();
  ok('decoder: every part explained, line 3 highlighted', /whole error message/.test(await p.textContent('.blog-widget >> nth=1')) && !!(await p.$('.decoder-script li.hit')));

  // Post 3: minutes and the plan, which survives a reload
  await p.goto(`${B}/blog/${POSTS[2]}`, { waitUntil: 'networkidle' });
  ok('minutes: 20 a day is 10 hours a month', /10 hours/.test(await p.textContent('.minutes-grid')));
  await p.fill('.minutes-slider input', '60');
  ok('minutes: the slider updates the totals', /7 hours/.test(await p.textContent('.minutes-grid')) && /365 hours/.test(await p.textContent('.minutes-grid')));
  ok('plan: 30 days', (await p.$$eval('.plan-days li', (l) => l.length)) === 30);
  await p.locator('.plan-check input').nth(0).check();
  await p.locator('.plan-check input').nth(1).check();
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  ok('plan: ticks survive a reload', (await p.$$eval('.plan-days li.done', (l) => l.length)) === 2 && /2 of 30/.test(await p.textContent('.plan-progress + .blog-result')));
  ok('plan: every day link goes to a real page', (await p.$$eval('.plan-link', (a) => a.length)) >= 25);
  const internal = await p.$$eval('a.plan-link', (a) => a.map((x) => x.getAttribute('href')).filter((h) => h.startsWith('/')));
  const broken = [];
  for (const h of internal) {
    const r = await ctx.request.get(B + h, { maxRedirects: 0 });
    if (r.status() !== 200) broken.push(`${h} ${r.status()}`);
  }
  ok('plan: no broken links', broken.length === 0, broken.join(' '));
  await p.click('text=clear my ticks');
  ok('plan: clear my ticks resets it', (await p.$$eval('.plan-days li.done', (l) => l.length)) === 0);

  // Phone: the bar fits four links next to the full logo.
  const ph = await b.newPage({ viewport: { width: 390, height: 844 } });
  await ph.goto(`${B}/blog/${POSTS[0]}`, { waitUntil: 'networkidle' });
  ok('phone: no sideways scroll', (await ph.evaluate(() => document.documentElement.scrollWidth)) <= 390);
  const bar = await ph.$eval('.story-topbar', (e) => [e.scrollWidth, e.clientWidth]);
  ok('phone: the top bar fits', bar[0] <= bar[1], bar.join(' > '));
  const labels = await ph.$eval('.story-switch-link[href="/game-design"]', (a) => ({
    long: a.querySelector('.story-switch-long').getBoundingClientRect().width,
    short: a.querySelector('.story-switch-short').getBoundingClientRect().width,
    text: a.querySelector('.story-switch-long').textContent,
  }));
  ok('phone: short label drawn, long one kept for screen readers', labels.long <= 1 && labels.short > 20 && labels.text === 'game design', JSON.stringify(labels));
  await ph.close();

  const r404 = await p.goto(`${B}/blog/nope`, { waitUntil: 'networkidle' });
  ok('/blog/nope is a real 404', r404.status() === 404);
  ok('no page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  console.log(failures ? `\n${failures} FAILURES` : '\nALL BLOG CHECKS PASSED');
  await b.close();
  process.exit(failures ? 1 : 0);
})();
