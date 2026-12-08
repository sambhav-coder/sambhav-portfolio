// Run against next start with Microsoft Edge installed, or set BROWSER_CHANNEL.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const data = require('../src/constants/journey.json');
const profile = require('../src/constants/portfolio.json');
const base = process.argv[2] || 'http://localhost:3000';
async function test(width, height, quiet = false, fallback = false) {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'msedge',
    args: fallback ? ['--disable-webgl'] : ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: quiet ? 'reduce' : 'no-preference',
      hasTouch: width < 600,
    });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    // Record speech requests deterministically even on machines without installed voices.
    await page.addInitScript(() => {
      window.lines = [];
      const NativeAudio = window.Audio;
      window.Audio = class extends NativeAudio {
        constructor(src) {
          super(src);
          window.introClip = this;
        }
      };
      speechSynthesis.speak = (line) => window.lines.push(line.text);
      speechSynthesis.cancel = () => window.lines.push('stop');
    });
    await page.goto(base);
    const loc = (s) => page.locator(s),
      button = (name) => page.getByRole('button', { name, exact: true });
    const shot = async (name) => {
      if (process.env.SCREEN_DIR)
        await page.screenshot({
          path: process.env.SCREEN_DIR + '/' + width + name + '.png',
        });
    };
    const center = async (s) =>
      loc(s).evaluate((el) =>
        el.scrollIntoView({ behavior: 'instant', block: 'center' }),
      );
    if (!quiet && !fallback)
      await loc('.model.ready').waitFor({ timeout: 30000 });
    else await loc('.poster').waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await shot('hero');
    assert.deepEqual(await page.evaluate(() => window.lines), []);
    await loc('.botBody').click();
    assert.equal(await loc('dialog[open]').count(), 0);
    if (data.recording) {
      await page.waitForFunction(() => window.introClip?.currentTime > 0);
      assert.equal(
        await page.evaluate(() => window.introClip.currentSrc),
        new URL(data.recording, base).href,
      );
    }
    await button('■ Stop voice').click();
    if (data.recording)
      assert(await page.evaluate(() => window.introClip.paused));
    await loc('.botHints button').first().click();
    if (data.recording)
      await page.waitForFunction(() => window.introClip?.currentTime > 0);
    await button('Stop introduction').click();
    assert.deepEqual(
      await page.evaluate(() => window.lines),
      data.recording
        ? []
        : [data.introduction, 'stop', data.introduction, 'stop'],
    );
    await loc('.intro [aria-haspopup]').click();
    await button('Zoom in').click();
    await button('Zoom out').click();
    await button('Fullscreen').click();
    await button('Exit fullscreen').click();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      loc('dialog[open] a[download]').click(),
    ]);
    assert.equal(download.suggestedFilename(), 'Sambhav_Yadav_Resume.pdf');
    await button('Close resume').click();
    await button('Resume').click();
    await page.keyboard.press('Escape');
    await loc('.botEyes').click();
    assert.equal(await loc('.beams').count(), quiet ? 0 : 1);
    await page.waitForFunction(
      () =>
        document.activeElement.id === 'work' &&
        Math.abs(document.activeElement.getBoundingClientRect().top) < 160,
    );
    console.log(
      width,
      'robot, speech requests, laser navigation and PDF passed',
    );
    await center('.sky');
    if (!fallback) await loc('.systemView.live').waitFor({ timeout: 30000 });
    if (!quiet && !fallback) await button('Pause orbits').click();
    for (const [i, s] of data.stages.entries()) {
      await loc('.sky [aria-controls]').nth(i).click();
      assert.equal(await loc('#stage-detail h3').innerText(), s.title);
      if (s.project) {
        const item = profile.projects.find((x) => x.id === s.project);
        assert.equal(
          await loc('#stage-detail .textLink').getAttribute('href'),
          item.url,
        );
        if (item.repo)
          assert.equal(
            await loc('#stage-detail a').first().getAttribute('href'),
            item.repo + '/commit/' + data.projects[s.project].sha,
          );
      }
      if (i === 3) {
        await center('.atlas');
        await page.waitForTimeout(350);
        await shot('map');
      }
    }
    await center('.project-card:first-of-type');
    await shot('work');
    for (const [i, item] of profile.projects.entries()) {
      const card = loc('.project-card').nth(i);
      for (const caption of data.projects[item.id].slides) {
        await button('Show ' + caption).click();
        assert.equal(await card.locator('.reel span').innerText(), caption);
        await card.locator('.show').evaluate((img) => img.decode());
      }
      if (!quiet) {
        await button('Pause ' + item.title + ' slideshow').click();
        await button('Play ' + item.title + ' slideshow').click();
      }
      await card.locator('button[aria-expanded]').click();
      await card.locator('summary').click();
      assert(await card.getByText(item.contribution).isVisible());
    }
    console.log(width, 'eight stages, milestone links and nine slides passed');
    if (width === 1440) {
      await center('.project-card:first-of-type');
      const card = loc('.project-card').first();
      await card.locator('.preview').hover();
      const label = card.locator('.reel span'),
        before = await label.innerText();
      await page.waitForTimeout(5400);
      assert.equal(await label.innerText(), before);
      await page.mouse.move(0, 0);
      await page.waitForFunction(
        (prev) => document.querySelector('.reel span').innerText !== prev,
        before,
      );
    }
    if (quiet) {
      assert.equal(
        await loc('.model,.freeze,.reel button[aria-label^=Pause]').count(),
        0,
      );
      assert.equal(
        await loc('.sky button')
          .first()
          .evaluate((el) => getComputedStyle(el).animationName),
        'none',
      );
    }
    for (const name of [
      'Home',
      'About',
      'Universe',
      'Work',
      'Journey',
      'Contact',
    ]) {
      if (await button('Open menu').isVisible())
        await button('Open menu').click();
      const link = page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name, exact: true });
      const hash = await link.getAttribute('href');
      await link.click();
      assert.equal(new URL(page.url()).hash, hash);
    }
    assert.deepEqual(errors, []);
    console.log(width, 'navigation and console passed');
  } finally {
    await browser.close();
  }
}
(async () => {
  await test(1440, 900);
  await test(390, 844, true);
  await test(820, 1000, false, true);
  await test(375, 812);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
