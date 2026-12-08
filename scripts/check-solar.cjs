// Run against a production server with the same browser setup as check-interactions.cjs.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://localhost:3000';
const stages = require('../src/constants/journey.json').stages;
async function check(width, height, quiet = false, fallback = false) {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'msedge',
    args: fallback ? ['--disable-webgl'] : ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 600,
      reducedMotion: quiet ? 'reduce' : 'no-preference',
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(base);
    const loc = (s) => page.locator(s).first();
    const center = async (s) =>
      loc(s).evaluate((el) =>
        el.scrollIntoView({ behavior: 'instant', block: 'center' }),
      );
    const shot = async (s) => {
      if (process.env.SCREEN_DIR)
        await page.screenshot({
          path: process.env.SCREEN_DIR + '/' + width + s + '.png',
        });
    };
    await center('.float-field');
    await page.waitForTimeout(400);
    const tags = await page
      .locator('.float-field > div')
      .evaluateAll((els) =>
        els.map((e) => ({
          text: e.textContent,
          box: e.getBoundingClientRect().toJSON(),
          running: e.getAnimations().some((a) => a.playState === 'running'),
        })),
      );
    assert.equal(tags.length, 4);
    for (const [i, t] of tags.entries()) {
      assert(!/2028|GGSIPU/.test(t.text));
      assert.equal(t.running, !quiet);
      const a = t.box;
      assert(a.left >= 0 && a.right <= width && a.height > 0);
      for (const other of tags.slice(i + 1)) {
        const b = other.box;
        assert(
          a.right <= b.left ||
            b.right <= a.left ||
            a.bottom <= b.top ||
            b.bottom <= a.top,
        );
      }
    }
    await shot('academic');
    await center('.skills figure');
    const img = loc('.skills figure img'),
      canvas = loc('.skills figure canvas');
    await img.evaluate((el) => el.decode());
    await page.waitForTimeout(1250);
    const box = await img.boundingBox();
    assert(Math.abs(box.width / box.height - 570 / 1050) < 0.01);
    const sample = () => canvas.evaluate((el) => el.toDataURL().slice(-12000));
    const before = await sample();
    if (width < 600) await img.tap();
    else await img.hover();
    await page.waitForTimeout(400);
    assert.equal(before === (await sample()), quiet);
    assert.deepEqual(await img.boundingBox(), box);
    await shot('standing');
    await center('.sky');
    await page.waitForTimeout(500);
    if (!fallback) await loc('.systemView.live').waitFor({ timeout: 30000 });
    else assert.equal(await page.locator('.systemView.live').count(), 0);
    await shot('orbits');
    if (!quiet && !fallback) await loc('.freeze').click();
    for (const [i, stage] of stages.entries()) {
      const key = page.locator('.planetKeys button').nth(i);
      if (width < 600) await key.tap();
      else await key.click();
      assert.equal(await key.getAttribute('aria-pressed'), 'true');
      assert(
        (await loc('#stage-detail h3').textContent()).includes(stage.title),
      );
    }
    if (!fallback) {
      await page.getByText('← All orbits').click();
      await page.waitForTimeout(1500);
      // Jupiter starts near the left end of its orbit.
      const view = loc('.systemView canvas');
      await center('.systemView');
      const r = await view.boundingBox();
      const pos = { x: r.width * 0.24, y: r.height * 0.52 };
      if (width < 600) await view.tap({ position: pos });
      else await view.click({ position: pos });
      assert.equal(
        await page
          .locator('.planetKeys button')
          .nth(4)
          .getAttribute('aria-pressed'),
        'true',
      );
    }
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      width,
      'tags, portrait, eight stages, layout and resources passed',
      quiet ? 'reduced motion' : '',
      fallback ? 'WebGL fallback' : '3D picking',
    );
  } finally {
    await browser.close();
  }
}
(async () => {
  await check(1440, 960);
  await check(390, 844);
  await check(820, 1000, true);
  await check(320, 740, false, true);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
