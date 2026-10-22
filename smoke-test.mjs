import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath:
    process.env.BROWSER_PATH ||
    (process.platform === "win32"
      ? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
      : undefined),
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://localhost:4173/");
const designs = ["ribbon", "editorial", "streaming", "scrapbook", "moonlight"];
for (const design of designs) {
  await page.locator(`button[data-design="${design}"]`).click();
  await page.waitForFunction((d) => document.body.dataset.design === d, design);
  if ((await page.locator("main h1").count()) !== 1)
    throw Error(`${design}: h1`);
  for (const id of ["stream", "sing", "voice", "profile", "work", "videos"])
    if ((await page.locator(`#${id}`).count()) !== 1)
      throw Error(`${design}: ${id}`);
  await page.locator(`.desktop-nav a[href="#${design}/profile"]`).click();
  await page.waitForFunction(() => location.hash.endsWith("/profile"));
  await page.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#profile").getBoundingClientRect().top - 30,
      ) < 5,
  );
  await page.locator("[data-video]").first().click();
  if (!(await page.locator("dialog").isVisible()))
    throw Error(`${design}: dialog`);
  await page.keyboard.press("Escape");
  if (await page.locator("dialog").isVisible())
    throw Error(`${design}: Escape`);
  await page.locator("[data-contact]").click();
  await page.locator("textarea").fill("架空の企画です。");
  await page.locator(".contact-form button").click();
  if (!(await page.locator(".form-result").textContent()))
    throw Error(`${design}: form`);
  await page.locator("[data-voice]").click();
  if (!(await page.locator(".voice-description").isVisible()))
    throw Error(`${design}: voice`);
  console.log(`PASS desktop: ${design}`);
}
await page.setViewportSize({ width: 390, height: 844 });
for (const design of designs) {
  await page.locator(`button[data-design="${design}"]`).click();
  await page.waitForFunction((d) => document.body.dataset.design === d, design);
  await page.locator(".menu-toggle").click();
  await page.locator("#mobile-nav a").first().click();
  if (await page.locator("#mobile-nav").isVisible())
    throw Error(`${design}: mobile menu not closed`);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  if (overflow) throw Error(`${design}: horizontal overflow`);
  console.log(`PASS mobile: ${design}`);
}
await page.goto("http://localhost:4173/#moonlight/voice");
await page.waitForFunction(() => document.body.dataset.design === "moonlight");
console.log("PASS deep link");
await page.route("**/assets/kotetsu-concept.webp", (route) => route.abort());
await page.goto("http://localhost:4173/#ribbon");
await page.waitForFunction(
  () => document.querySelectorAll(".art.missing").length > 0,
);
console.log("PASS missing-art CSS fallback");
await page.locator("[data-video]").first().click();
await page.locator(".dialog-play").click();
if (!(await page.locator("#player iframe").count()))
  throw Error("iframe missing");
await page.keyboard.press("Escape");
if (await page.locator("#player iframe").count())
  throw Error("iframe not cleaned up");
console.log("PASS sample iframe consent and cleanup");
await page.locator('button[data-design="ribbon"]').focus();
await page.keyboard.press("ArrowRight");
await page.keyboard.press("Enter");
await page.waitForFunction(() => document.body.dataset.design === "editorial");
console.log("PASS keyboard design switching");
if (errors.length) throw Error(errors.join("\n"));
console.log("PASS: no page runtime errors");
await browser.close();
