// Workspace and motion regressions, on the prerendered build.
const { chromium } = require('playwright');
const B = 'http://localhost:4173';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  let failures = 0; const errors = [];
  const ok = (l, c, d = '') => { console.log(`${c ? 'ok  ' : 'FAIL'} ${l}${d ? ' -> ' + d : ''}`); if (!c) failures++; };
  const ctx = await b.newContext({ viewport: { width: 1366, height: 860 }, colorScheme: 'light' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()));
  const logoAt = (pg) => pg.$eval('.logo', (e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.x)},${Math.round(r.y)}`; });

  // The logo is on the same pixel on every kind of page, at three widths.
  for (const [w, h] of [[1366, 820], [700, 900], [390, 844]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } });
    const at = [];
    for (const path of ['/html/website', '/ai', '/game-design', '/reference', '/reference/html/main', '/blog', '/blog/how-to-read-error-messages']) {
      await pg.goto(B + path, { waitUntil: 'networkidle' });
      at.push(await logoAt(pg));
    }
    ok(`${w}px: logo on the same pixel on every page`, new Set(at).size === 1, at.join(' '));
    ok(`${w}px: no sideways scroll on a reference page`, (await pg.evaluate(() => document.documentElement.scrollWidth)) <= w);
    await pg.close();
  }

  // The home page's example is live: the preview follows what is typed, as
  // plain text, and typing "pong" in it does not start the game.
  await p.goto(B + '/', { waitUntil: 'networkidle' });
  await p.fill('.hx-input', '');
  await p.type('.hx-input', 'pong <b>hi</b>');
  ok('home example: preview shows exactly what was typed, as text', (await p.textContent('.home-example-out p')) === 'pong <b>hi</b>');
  ok('home example: typing there does not start pong', !(await p.$('.landing--pong')));
  await p.click('.home-tagline');
  await p.keyboard.type('pong');
  ok('home: typing pong on the page still starts it', !!(await p.waitForSelector('.landing--pong', { timeout: 2000 }).catch(() => null)));
  await p.keyboard.press('Escape');

  // Pong fits the screen on a computer and a phone, and a phone can start
  // it: the letters to tap are on the page. Quit brings the page back.
  for (const [w, h, touch] of [[1366, 768, false], [390, 844, true]]) {
    const c4 = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch });
    const q = await c4.newPage();
    await q.goto(B + '/', { waitUntil: 'networkidle' });
    const letters = await q.$eval('.code-flow', (c) => c.__codeflow.letters().every((l) => l.y > 0 && l.y < c.clientHeight && l.x > 0 && l.x < c.clientWidth));
    ok(`${w}px: pong's letters are on the page`, letters);
    if (touch) {
      await q.evaluate(() => scrollTo(0, 1e5));
      for (let i = 0; i < 4; i++) {
        const at = await q.$eval('.code-flow', (c, n) => { const l = c.__codeflow.letters()[n]; const r = c.getBoundingClientRect(); return [l.x + r.x, l.y + r.y]; }, i);
        await q.touchscreen.tap(...at);
      }
    } else await q.keyboard.type('pong');
    const box = await q.waitForSelector('.landing--pong .code-flow', { timeout: 2000 }).then((c) => c.boundingBox(), () => null);
    ok(`${w}px: the game fills the screen exactly`, !!box && box.x === 0 && box.y === 0 && box.width === w && box.height === h, JSON.stringify(box));
    if (touch) await q.touchscreen.tap(200, 600);
    else await q.keyboard.press(' ');
    ok(`${w}px: the ball is served`, await q.$eval('.code-flow', (c) => c.dataset.serving === 'false'));
    await q.click('.pong-quit');
    ok(`${w}px: quit brings the page back`, !(await q.$('.landing--pong')) && (await q.isVisible('.home-start')));
    await c4.close();
  }

  // The focus layout: chosen in settings, kept after a reload, reversible,
  // and never touches the code being written.
  await p.goto(B + '/html/website', { waitUntil: 'networkidle' });
  await p.click('.cm-content');
  await p.keyboard.type('<h1>mine</h1>');
  const pick = async (name) => { await p.click('button[aria-label="Settings"]'); await p.click(`[aria-label="Layout"] >> text=${name}`); await p.keyboard.press('Escape'); };
  await pick('focus');
  ok('focus layout: on, with the code kept', !!(await p.$('.fx-route')) && (await p.textContent('.cm-content')).includes('mine'));
  const tops = await p.$$eval('.fx-route .rail-column, .fx-route .lower, .fx-route .output-panel', (e) => e.map((x) => Math.round(x.getBoundingClientRect().top)));
  ok('focus layout: step, editor and output side by side', tops.length === 3 && new Set(tops).size === 1, tops.join());
  await p.click('button:text-is("Check my work")');
  await p.waitForFunction(() => /Step 2 of/.test(document.querySelector('.fx-progress').textContent), null, { timeout: 3000 });
  await p.click('.fx-step >> nth=0');
  ok('focus layout: checking moves on, and a finished step can be reopened', /Step 1 of/.test(await p.textContent('.fx-progress')));
  await p.reload({ waitUntil: 'networkidle' });
  ok('focus layout: kept after a reload', !!(await p.waitForSelector('.fx-route', { timeout: 3000 }).catch(() => null)));
  await pick('classic');
  ok('classic layout: one click back', !(await p.$('.app-focus')) && !!(await p.$('.track')) && (await p.textContent('.cm-content')).includes('mine'));

  // The output runs a learner's script however they reached the course: the
  // strict policy of the page they came from must not follow them.
  for (const [from, link] of [['/', '.home-start'], ['/html', 'a[href="/html/website"]']]) {
    const c2 = await b.newContext();
    const q = await c2.newPage();
    await q.addInitScript(() => { try { localStorage.setItem('tagsmiths-code', '<p>hi</p><script>document.body.dataset.ran = 1</' + 'script>'); } catch { /* the preview has no storage */ } });
    await q.goto(B + from, { waitUntil: 'networkidle' });
    await q.click(link);
    await q.waitForSelector('.output-panel iframe', { timeout: 8000 });
    let ran = false;
    for (let i = 0; i < 20 && !ran; i++) {
      await q.waitForTimeout(200);
      ran = await q.frames().at(-1).evaluate(() => document.body?.dataset.ran === '1').catch(() => false);
    }
    ok(`from ${from}: a script in the output runs`, ran);
    await c2.close();
  }

  // Someone with the focus layout or saved progress never sees the prebuilt
  // classic step 1 first: watch every frame while the page loads slowly.
  for (const [name, saved] of [['focus layout', { 'tagsmiths-layout': 'focus' }], ['saved step', { 'tagsmiths-step-v3': '3' }], ['new visitor', {}]]) {
    const c3 = await b.newContext();
    await c3.route('**/assets/*.js', async (r) => { await new Promise((f) => setTimeout(f, 250)); await r.continue(); });
    const q = await c3.newPage();
    await q.addInitScript((s) => {
      try { for (const k in s) localStorage.setItem(k, s[k]); } catch { return; }
      window.seen = [];
      const look = () => {
        const m = document.querySelector('#workspace-main');
        if (m && getComputedStyle(m).visibility === 'visible') {
          const at = document.querySelector('.fx-progress') ? 'focus' : `classic ${/(\d+)\s*\/\s*15/.exec(document.querySelector('.stats')?.textContent || '')?.[1]}`;
          if (window.seen.at(-1) !== at) window.seen.push(at);
        }
        requestAnimationFrame(look);
      };
      look();
    }, saved);
    await q.goto(B + '/html/website', { waitUntil: 'networkidle' });
    await q.waitForSelector('.cm-content');
    await q.waitForTimeout(300);
    const seen = await q.evaluate(() => window.seen.join(' > '));
    ok(`course page, ${name}: nothing else shows first`, seen === { 'focus layout': 'focus', 'saved step': 'classic 4', 'new visitor': 'classic 1' }[name], seen);
    await c3.close();
  }

  // Dark is the default whatever the system prefers; light is remembered.
  await p.goto(B + '/reference', { waitUntil: 'networkidle' });
  const theme = () => p.evaluate(() => document.documentElement.dataset.theme);
  ok('theme: dark by default, on a light system too', (await theme()) === 'dark');
  await p.click('.story-theme');
  await p.reload({ waitUntil: 'networkidle' });
  ok('theme: light is kept after a reload', (await theme()) === 'light');
  await p.click('.story-theme');

  // Page transitions still run, fading through navy, with the logo pinned.
  await p.goto(B + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.05 });
  await p.click('a.home-link[href="/reference"]');
  await p.waitForFunction(() => document.getAnimations().some((a) => /view-transition/.test(a.effect.pseudoElement || '')));
  const anims = await p.evaluate(() => document.getAnimations().map((a) => `${a.effect.pseudoElement}:${a.animationName}`).join(' '));
  ok('home → reference: view transition fades through, logo not animated', /vt-fade-out/.test(anims) && /vt-settle-in/.test(anims) && !/site-logo/.test(anims), anims);
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 }); await cdp.detach();
  await p.waitForSelector('.ref-list');

  // Workspace: hydrated, and the route works end to end.
  await p.goto(B + '/html/website', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  await p.click('.cm-content');
  await p.keyboard.type('<h1>hello</h1>');
  await p.getByRole('button', { name: 'Check my work' }).click();
  await p.waitForTimeout(2600);
  ok('route step 1 passes and moves to step 2', /2\s*\/\s*15/.test(await p.textContent('body')));
  for (const tab of ['solve', 'sandbox', 'nest']) {
    await p.locator(`.tabs .tab:has-text("${tab}")`).first().click();
    await p.waitForTimeout(300);
    ok(`tab "${tab}" opens and updates the address`, p.url().endsWith(`/html/website/${tab}`));
  }
  const perma = await p.getAttribute('.nest-page-permalink', 'href');
  const nestTag = (await p.textContent('.nest-page-title')).trim();
  ok('Nest page links to its own reference page', perma === '/reference/html/doctype-html' && nestTag === '<!DOCTYPE html>', `${nestTag} -> ${perma}`);
  ok('canonical stays the track on a pane', (await p.$eval('link[rel=canonical]', (l) => l.href)) === 'https://www.tagsmiths.com/html/website');
  await p.getByRole('button', { name: 'Settings' }).click();
  ok('settings menu opens', !!(await p.$('.settings-menu')));
  await p.keyboard.press('Escape');
  ok('Escape closes it and returns focus to the gear', !(await p.$('.settings-menu')) && (await p.evaluate(() => document.activeElement?.getAttribute('aria-label'))) === 'Settings');
  ok('quickfire tab shown on a preview build (local)', (await p.$$eval('.tabs .tab', (t) => t.some((x) => /quickfire/.test(x.textContent)))));
  await p.locator('button:has-text("key index")').first().click();
  ok('key index opens', !!(await p.$('.sidebar.open')));
  await p.keyboard.press('Escape');

  // A share link must open the shared code every time. It used to lose to
  // the default page about one load in three, when React redid the first
  // render and the link had already been erased.
  const shareCode = '<main><h1>shared-' + 'ok</h1></main>';
  const shareUrl = `${B}/html/website/sandbox#share=${Buffer.from(shareCode).toString('base64url')}`;
  let shareHits = 0;
  for (let i = 0; i < 8; i++) {
    const sp = await ctx.newPage();
    await sp.goto(shareUrl, { waitUntil: 'domcontentloaded' });
    await sp.waitForSelector('.cm-content');
    await sp.waitForTimeout(500);
    if ((await sp.textContent('.cm-content')).includes('shared-ok')) shareHits++;
    await sp.close();
  }
  ok('a share link opens the shared code on 8 of 8 loads', shareHits === 8, `${shareHits}/8`);
  await p.goto(shareUrl, { waitUntil: 'networkidle' });
  // The network can go quiet just before the app draws, so these two wait.
  const cleared = await p.waitForFunction(() => !location.hash.includes('share='), null, { timeout: 5000 }).then(() => true, () => false);
  ok('the share payload is taken out of the address after it loads', cleared);

  // Reloading a deep address straight from the server works (app shell).
  await p.goto(B + '/css/website/nest', { waitUntil: 'networkidle' });
  ok('/css/website/nest loads directly into the CSS Nest', !!(await p.waitForSelector('.nest-page-title', { timeout: 5000 }).catch(() => null)) && /CSS/.test(await p.title()));
  await p.goto(B + '/css', { waitUntil: 'networkidle' });
  ok('/css redirects to /css/website', p.url() === B + '/css/website');

  ok('no page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  console.log(failures ? `\n${failures} FAILURES` : '\nALL APP CHECKS PASSED');
  await b.close();
  process.exit(failures ? 1 : 0);
})();
