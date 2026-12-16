import { build, preview } from "vite";
import { chromium } from "playwright";
import { initial, firstNote } from "../src/initial.js";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { newAccessCode, credentials } from "../src/access.js";
process.env.VITE_SUPABASE_URL = "https://testbook.supabase.co";
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_" + randomUUID();
process.env.REQUIRE_LIVE = "true";
process.env.SITE_URL = "https://example.org/kickbase-regelwerk/";
const opts = {
  build: { outDir: "reports/mock" },
  logLevel: "error",
  preview: { port: 4217, strictPort: true, host: "127.0.0.1" },
};
await build(opts);
const server = await preview(opts),
  browser = await chromium.launch();
try {
  const base = "http://127.0.0.1:4217/";
  let online = true;
  let allowed = false;
  const token = randomUUID();
  const payload = [
    {
      data: structuredClone(initial),
      created_at: new Date().toISOString(),
      note: firstNote,
      revision: 1,
    },
  ];
  async function session() {
    const p = await browser.newPage();
    p.setDefaultTimeout(16000);
    await p.route("https://testbook.supabase.co/**", (route) => {
      if (!online) return route.abort();
      if (route.request().url().includes("/editions"))
        return route.fulfill({ json: payload });
      const path = new URL(route.request().url()).pathname;
      if (allowed && path.endsWith("/user"))
        return route.fulfill({
          json: {
            id: randomUUID(),
            aud: "authenticated",
            role: "authenticated",
          },
        });
      if (allowed && path.endsWith("/token"))
        return route.fulfill({
          json: {
            access_token: token,
            refresh_token: randomUUID(),
            expires_in: 3600,
            token_type: "bearer",
            user: {
              id: randomUUID(),
              aud: "authenticated",
              role: "authenticated",
            },
          },
        });
      if (
        allowed &&
        route.request().headers().authorization === "Bearer " + token
      ) {
        if (path.endsWith("/workspace"))
          return route.fulfill({
            json: { data: payload[0].data, revision: payload[0].revision },
          });
        if (path.endsWith("/save_book")) {
          const req = route.request().postDataJSON();
          assert.equal(req.expected, payload[0].revision);
          assert.ok(req.release_now);
          payload.unshift({
            data: req.book,
            revision: req.expected + 1,
            created_at: new Date().toISOString(),
            note: req.description,
          });
          return route.fulfill({ status: 204 });
        }
        if (path.endsWith("/logout")) return route.fulfill({ status: 204 });
      }
      return route.fulfill({
        status: 400,
        json: { message: "Invalid credentials" },
      });
    });
    await p.goto(base);
    return p;
  }
  const page = await session();
  await page.waitForSelector("#gebot-15");
  await page.click("#council");
  const code = newAccessCode();
  await page.fill("#access-code", code);
  await page.click("#code-login button[type=submit]");
  await page.waitForSelector("#message:not(:empty)");
  assert.match(await page.innerText("#message"), /Code ungültig/);
  await page.click("[data-do=email-login]");
  await page.fill("[type=email]", "test@example.org");
  await page.fill("[type=password]", randomUUID());
  await page.click("#login button");
  await page.waitForSelector("#message:not(:empty)");
  assert.match(await page.innerText("#message"), /fehlgeschlagen/);
  assert.equal(await page.locator("#editor").count(), 0);
  online = false;
  await page.reload();
  assert.match(await page.innerText("aside"), /Offline-Kopie/);
  const other = await session();
  await other.waitForSelector("text=Erneut versuchen");
  assert.equal(await other.locator("#boards").count(), 0);
  online = true;
  payload[0].data.settings.version = "2.0";
  await other.click("text=Erneut versuchen");
  await page.reload();
  for (const p of [page, other])
    assert.match(await p.innerText("footer"), /Version 2.0/);
  allowed = true;
  await page.click("#council");
  const tokenCall = page.waitForRequest((r) => r.url().includes("/token?"));
  await page.fill("#access-code", code.toLowerCase().replaceAll("-", " "));
  await page.click("#code-login button[type=submit]");
  const request = (await tokenCall).postDataJSON();
  const login = await credentials(code);
  assert.equal(request.email, login.email);
  assert.equal(request.password, login.password);
  await page.waitForSelector("#editor");
  await page.click("[data-do=logout]");
  await page.click("#council");
  await page.click("[data-do=email-login]");
  await page.fill("[type=email]", "test@example.org");
  await page.fill("[type=password]", randomUUID());
  await page.click("#login button");
  await page.fill("[data-key=title]", "Geändertes Gebot");
  await page.fill("#note", "Testpublikation");
  page.on("dialog", (d) => d.accept());
  await page.click("[data-do=publish]");
  await page.waitForSelector("text=Veröffentlicht.");
  await page.click("[data-do=logout]");
  await other.reload();
  assert.match(await other.innerText("#gebot-1 summary"), /Geändertes Gebot/);
  assert.match(await other.innerText("#chroniken"), /Testpublikation/);
  await page.click("#council");
  await page.click("[data-do=email-login]");
  await page.waitForSelector("#login");
  const invite = await session();
  await invite.goto("about:blank");
  await invite.goto(
    base +
      "#access_token=" +
      token +
      "&refresh_token=" +
      randomUUID() +
      "&expires_in=3600&token_type=bearer&type=invite",
  );
  await invite.waitForSelector('input[autocomplete="new-password"]');
  assert.ok(!invite.url().includes("access_token"));
  await invite.fill("[type=password]", randomUUID());
  await invite.click("#login button");
  await invite.waitForSelector("#editor");
  console.log("Einladung und Passwortvergabe mit Testantworten OK");
  console.log(
    "Login, Freigabe, unabhängiger Gastzugriff und Logout gegen Testantworten OK",
  );
  console.log(
    "Produktionsmodus mit simuliertem Dienst: Login-Ablehnung, Offline, Erstbesuch und Wiederverbindung in zwei Sitzungen OK",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
