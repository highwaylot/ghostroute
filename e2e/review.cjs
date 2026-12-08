// Review mode: only on preview hosts, never on tagsmiths.com.
const { chromium } = require('playwright');
const B = 'http://localhost:4173';
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    // Makes the browser believe it is on the real domain.
    args: ['--host-resolver-rules=MAP www.tagsmiths.com 127.0.0.1'],
  });
  let failures = 0;
  const errors = [];
  const ok = (l, c, d = '') => { console.log(`${c ? 'ok  ' : 'FAIL'} ${l}${d ? ' -> ' + d : ''}`); if (!c) failures++; };

  // Production: no review controls, and the chunk is never requested.
  const prod = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const prodReqs = [];
  prod.on('request', (r) => prodReqs.push(r.url()));
  await prod.goto('http://www.tagsmiths.com:4173/', { waitUntil: 'networkidle' });
  await prod.waitForTimeout(3500);
  ok('tagsmiths.com: no review controls', !(await prod.$('.review-ui')));
  ok('tagsmiths.com: the review code is never downloaded', !prodReqs.some((u) => /ReviewMode/.test(u)), prodReqs.filter((u) => /Review/.test(u)).join(' '));
  await prod.close();

  // Preview host.
  const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: B });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(B + '/', { waitUntil: 'networkidle' });
  await p.waitForSelector('.review-bar');
  ok('preview: a review button and a notes button show', (await p.$$('.review-bar .review-btn')).length === 2);

  // Without review on, the site works normally.
  await p.click('a.landing-tile[href="/html"]');
  await p.waitForSelector('.landing-eyebrow');
  ok('preview: links still work with review off', p.url() === B + '/html');
  await p.goBack();
  await p.waitForSelector('.landing-hero');

  // Review on: a click picks, it does not navigate.
  await p.click('.review-bar .review-btn >> nth=0');
  ok('review on: the button says so', /reviewing/.test(await p.textContent('.review-bar .review-btn >> nth=0')));
  await p.hover('.landing-hero');
  ok('review on: the hovered element is outlined', await p.$eval('.landing-hero', (e) => e.classList.contains('review-hover')));
  await p.hover('a.landing-tile[href="/html"] .landing-tile-label');
  ok('review on: hovering the word in a link outlines the whole link', await p.$eval('a.landing-tile[href="/html"]', (e) => e.classList.contains('review-hover')));
  await p.click('a.landing-tile[href="/html"]');
  ok('review on: tapping a link does not follow it', p.url() === B + '/');
  ok('review on: a note box opens naming the element', /<a>/.test(await p.textContent('.review-draft .review-target')));
  await p.fill('.review-draft textarea', 'Make this tile bigger');
  await p.click('.review-draft .review-primary');
  ok('a numbered pin appears on the element', (await p.textContent('.review-pin')) === '1');

  // A second note on the headline, then the pin follows a scroll/resize.
  await p.click('.landing-hero');
  await p.fill('.review-draft textarea', 'Headline too shouty');
  await p.keyboard.press('Control+Enter');
  ok('keyboard shortcut adds a note too', (await p.$$('.review-pin')).length === 2);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(1200);
  ok('pins follow the page when the window changes size', (await p.$$('.review-pin')).length === 2);
  await p.setViewportSize({ width: 1366, height: 860 });

  // Notes on another page, and Escape leaves review mode.
  await p.keyboard.press('Escape');
  ok('Escape turns review off', !(await p.evaluate(() => document.documentElement.classList.contains('review-on'))));
  await p.goto(B + '/reference/css/margin', { waitUntil: 'networkidle' });
  await p.waitForSelector('.review-bar');
  ok('notes from another page do not pin here', (await p.$$('.review-pin')).length === 0);
  await p.click('.review-bar .review-btn >> nth=0');
  await p.click('.ref-h1');
  await p.fill('.review-draft textarea', 'Add a picture');
  await p.click('.review-draft .review-primary');

  // Notes survive a reload, and the panel lists and exports them.
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForSelector('.review-pin');
  ok('notes survive a reload', (await p.$$('.review-pin')).length === 1);
  await p.click('.review-bar .review-btn >> nth=1');
  ok('panel lists all three notes', (await p.$$('.review-list li')).length === 3);
  await p.click('text=copy all notes');
  const text = await p.evaluate(() => navigator.clipboard.readText());
  ok('copied message names each page, element and note', /Review notes for tagsmiths \(3\)/.test(text) && /1\. \/ — <a>/.test(text) && /note: Headline too shouty/.test(text) && /3\. \/reference\/css\/margin — <h1>/.test(text) && /screen: 1366px wide/.test(text), JSON.stringify(text.slice(0, 120)));
  await p.click('.review-go >> nth=0');
  await p.waitForSelector('.landing-hero');
  ok('tapping a note in the list jumps to its page', p.url() === B + '/');
  await p.click('.review-bar .review-btn >> nth=1');
  await p.click('.review-del >> nth=0');
  ok('delete removes one note', (await p.$$('.review-list li')).length === 2);
  p.once('dialog', (d) => d.accept());
  await p.click('text=clear all');
  ok('clear all empties the list', /No notes yet/.test(await p.textContent('.review-panel')));

  // The saved page: review code does not alter prerendered HTML.
  const html = await (await ctx.request.get(B + '/')).text();
  ok('prerendered HTML has no review markup', !/review-/.test(html.slice(html.indexOf('<div id="root"'))));

  // Phone: the bar fits and the draft stays on screen.
  const phCtx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const ph = await phCtx.newPage();
  await ph.goto(B + '/', { waitUntil: 'networkidle' });
  await ph.waitForSelector('.review-bar');
  await ph.click('.review-bar .review-btn >> nth=0');
  await ph.tap('.landing-hero');
  const box = await ph.$eval('.review-draft', (e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; });
  ok('phone: the note box fits on screen', box[0] >= 0 && box[1] <= 390 && box[2] >= 0 && box[3] <= 844, box.map(Math.round).join(','));
  await phCtx.close();

  ok('no page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  console.log(failures ? `\n${failures} FAILURES` : '\nALL REVIEW CHECKS PASSED');
  await b.close();
  process.exit(failures ? 1 : 0);
})();
