import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
mkdirSync("reports", { recursive: true });
const base = process.env.TEST_URL || "http://127.0.0.1:5173/";
for (const engine of process.argv.includes("--all")
  ? [chromium, webkit, firefox]
  : [chromium]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(4500);
    if (base.startsWith("https://")) page.setDefaultNavigationTimeout(30000);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    async function shot(name) {
      let png = await page.screenshot({
        path: "reports/" + name + ".png",
        animations: "disabled",
      });
      await sharp(png)
        .resize({ width: 680, withoutEnlargement: true })
        .png()
        .toFile("reports/" + name + "-small.png");
    }
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [320, 568],
      [360, 800],
      [375, 667],
      [393, 852],
      [430, 932],
      [768, 1024],
      [1024, 1366],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(base, { waitUntil: "networkidle" });
      assert.equal(
        await page.locator("#boards details").count(),
        15,
        errors.join(),
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        String(width),
      );
      if (engine === chromium) await shot(String(width));
      console.log(
        engine.name(),
        width,
        await page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .reduce((sum, r) => sum + r.transferSize, 0),
        ),
      );
      await page.click("#expand");
      await page.waitForTimeout(250);
      assert.equal(await page.locator("#boards [open]").count(), 15);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "open " + width,
      );
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("about:blank");
    await page.goto(base + "#gebot-8", { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    assert.equal(await page.locator("#gebot-8[open] mark").count(), 1);
    assert.equal(await page.locator("#boards [open]").count(), 1);
    assert.match(
      await page.locator("#gebot-8 a").getAttribute("href"),
      /wa.me.*gebot-8/,
    );
    await page.waitForTimeout(1400);
    if (engine === chromium) await shot("deal");
    await page.click("#gebot-8 summary");
    await page.waitForTimeout(350);
    assert.equal(await page.locator("#gebot-8[open]").count(), 0);
    await page.fill("input[type=search]", "Bayern");
    assert.equal(await page.locator("#boards details").count(), 2);
    await page.fill("input[type=search]", "");
    await page.click("#sort");
    assert.deepEqual(
      await page
        .locator("#boards details")
        .evaluateAll((xs) => xs.map((x) => x.id)),
      Array.from({ length: 15 }, (_, i) => "gebot-" + (i + 1)),
    );
    for (const id of ["gericht", "schatzkammer", "chroniken"]) {
      await page.click('nav a[href="#' + id + '"]');
      await page.waitForTimeout(400);
      if (engine === chromium) await shot(id);
    }
    assert.deepEqual(errors, []);
    if (process.argv.includes("--admin"))
      await (await import("./editor.js")).testEditor(page, shot);
  } finally {
    await browser.close();
  }
}
