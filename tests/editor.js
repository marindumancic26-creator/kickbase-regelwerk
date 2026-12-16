import assert from "node:assert/strict";
export async function testEditor(p, shot) {
  const click = (a) => p.click('[data-do="' + a + '"]');
  const fill = (k, v) => p.fill('[data-key="' + k + '"]', v);
  const tab = (i) => p.click('[data-do="tab"][data-i="' + i + '"]');
  const open = () => p.click("#council");
  p.on("dialog", (d) =>
    d.type() === "prompt" ? d.accept("Testsaison") : d.accept(),
  );
  await open();
  await shot("editor");
  await tab(1);
  await fill("managers", "8");
  assert.match(await p.innerText("#calc"), /weichen ab/);
  await fill("managers", "9");
  await tab(0);
  await click("new");
  await fill("title", "Testtext");
  await fill("body", "<img src=x> " + "lang".repeat(1200));
  await click("save");
  await p.waitForSelector("#message:not(:empty)");
  assert.match(await p.innerText("#message"), /Entwurf gespeichert/);
  await click("close");
  await p.reload();
  assert.equal(await p.locator("#boards details").count(), 15);
  await open();
  await p.selectOption("#pick", { index: 15 });
  await p.selectOption("[data-key=status]", "public");
  const publish = async (note) => {
    await p.fill("#note", note);
    await click("publish");
    await p.waitForSelector("#message:not(:empty)");
    assert.match(await p.innerText("#message"), /Lokal übernommen/);
  };
  await publish("Test");
  await click("close");
  await p.reload();
  await p.waitForSelector("#boards");
  assert.equal(await p.locator("#boards details").count(), 16);
  await p.click("#boards details:last-of-type >> text=Testtext");
  assert.equal(await p.locator(".body img").count(), 0);
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await open();
  await p.selectOption("#pick", { index: 15 });
  await click("remove");
  await publish("Löschen");
  await tab(4);
  await p.click('[data-do=restore][data-i="1"]');
  await publish("Wiederherstellen");
  await click("close");
  assert.equal(await p.locator("#boards details").count(), 16);
  await open();
  await tab(4);
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    click("export"),
  ]);
  const file = await download.path();
  await tab(2);
  await click("season");
  await publish("Neue Saison");
  assert.match(await p.innerText("header"), /Testsaison/);
  await tab(4);
  await p.setInputFiles("#file", file);
  await p.waitForSelector("#editor .tablet");
  await publish("Import");
  assert.match(await p.innerText("header"), /2026\/27/);
  await tab(0);
  await p.selectOption("#pick", { index: 0 });
  const previous = await p.inputValue("[data-key=title]");
  await fill("title", "Anderer Titel");
  await publish("Titel");
  await tab(4);
  await p.click('[data-do=one][data-i="1"]');
  assert.equal(await p.inputValue("[data-key=title]"), previous);
  await publish("Einzelwiederherstellung");
  await click("close");
  console.log("Editor OK");
}
