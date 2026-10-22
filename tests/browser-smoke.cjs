// Run with Playwright available: node tests/browser-smoke.cjs
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  fs.mkdirSync("artifacts", { recursive: true });
  const base = process.env.TEST_URL || "http://127.0.0.1:5173";
  const designs = [
    "ribbon",
    "editorial",
    "streaming",
    "scrapbook",
    "moonlight",
  ];
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const results = [];
  for (const design of designs) {
    await page.locator(`button[data-design="${design}"]`).click();
    await page.waitForFunction(
      (d) => document.body.dataset.design === d,
      design,
    );
    await page.waitForTimeout(700);
    assert.equal(
      await page
        .locator(`button[data-design="${design}"]`)
        .getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(await page.locator("h1").count(), 1);
    for (const id of ["stream", "sing", "voice", "profile", "work", "videos"])
      assert.equal(await page.locator(`#${id}`).count(), 1);
    const width = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      view: innerWidth,
    }));
    assert.ok(
      width.scroll <= width.view + 1,
      `${design} desktop overflows: ${JSON.stringify(width)}`,
    );
    await page.screenshot({
      path: `artifacts/${design}-desktop.png`,
      fullPage: false,
    });
    await page.locator("[data-video]").first().click();
    assert.ok(await page.locator("#video-dialog").evaluate((d) => d.open));
    assert.equal(
      await page.locator("#player iframe").count(),
      0,
      "No external video before consent",
    );
    await page.keyboard.press("Escape");
    assert.ok(!(await page.locator("#video-dialog").evaluate((d) => d.open)));
    await page.locator("[data-voice]").click();
    assert.ok(await page.locator(".voice-description").isVisible());
    await page.locator("[data-contact]").click();
    await page.locator("textarea").fill("デザイン確認用の架空メッセージ");
    await page.locator(".contact-form button[type=submit]").click();
    assert.match(
      await page.locator(".form-result").innerText(),
      /送信・保存されていません/,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}/#${design}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    const mobileWidth = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      view: innerWidth,
    }));
    assert.ok(
      mobileWidth.scroll <= mobileWidth.view + 1,
      `${design} mobile overflows: ${JSON.stringify(mobileWidth)}`,
    );
    await page.locator(".menu-toggle").click();
    assert.equal(
      await page.locator(".menu-toggle").getAttribute("aria-expanded"),
      "true",
    );
    await page
      .locator("#mobile-nav a")
      .filter({ hasText: "プロフィール" })
      .click();
    await page.waitForFunction(() => document.querySelector('.menu-toggle').getAttribute('aria-expanded') === 'false');
    assert.equal(
      await page.locator(".menu-toggle").getAttribute("aria-expanded"),
      "false",
    );
    assert.ok(page.url().endsWith(`${design}/profile`));
    await page.waitForFunction(() => document.activeElement?.id === 'profile');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.menu-toggle').click();
    await page.locator('#mobile-nav a').filter({hasText:'プロフィール'}).click();
    await page.waitForFunction(() => document.querySelector('#mobile-nav').hidden && document.activeElement?.id === 'profile');
    await page.goto(`${base}/#${design}`, { waitUntil: "networkidle" });
    await page.screenshot({
      path: `artifacts/${design}-mobile.png`,
      fullPage: false,
    });
    results.push({
      design,
      desktop: "pass",
      mobile: "pass",
      dialog: "pass",
      voice: "pass",
      contact: "pass",
    });
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
  await page.goto(`${base}/#moonlight`, {waitUntil:'networkidle'});
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement?.id === 'main');
  assert.equal(await page.locator('body').getAttribute('data-design'),'moonlight');
  await page.locator('button[data-design="ribbon"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement?.dataset.design === 'ribbon');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement?.dataset.design === 'editorial');
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${base}/#ribbon`, { waitUntil: "networkidle" });
  const broken = await page
    .locator(".art img")
    .evaluateAll(
      (imgs) => imgs.filter((img) => img.complete && !img.naturalWidth).length,
    );
  assert.equal(broken, 0, "No broken local art");
  assert.deepEqual(errors, [], "No browser runtime errors");
  const output = {
    results,
    brokenImages: broken,
    browserErrors: errors,
    reducedMotion: "checked",
  };
  fs.writeFileSync(
    path.join("artifacts", "smoke-results.json"),
    JSON.stringify(output, null, 2),
  );
  console.log(JSON.stringify(output, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
