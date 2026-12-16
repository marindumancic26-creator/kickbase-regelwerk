import { test } from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/initial.js";
import {
  validate,
  visible,
  format,
  warnings,
  total,
  roman,
} from "../src/model.js";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
test("Originaldaten und Formatierung", () => {
  validate(initial, true);
  assert.equal(initial.rules.length, 15);
  assert.deepEqual(
    initial.rules.map((r) => roman(r.number)),
    "I II III IV V VI VII VIII IX X XI XII XIII XIV XV".split(" "),
  );
  assert.match(
    initial.rules[1].body,
    /maximal ein Bayern-Spieler.*\n.*mehr als zwei Bayern-Spieler/,
  );
  assert.equal(initial.rules.filter((x) => x.body.includes("22:04")).length, 2);
  assert.deepEqual(initial.rules[5].body.match(/−\d+/g), [
    "−100",
    "−200",
    "−400",
    "−800",
  ]);
  assert.equal(total(initial.money), 450);
  assert.deepEqual(warnings(initial.money), []);
  assert.equal(warnings({ ...initial.money, managers: 8 }).length, 2);
  assert.ok(!format("**<img src=x>**").includes("<img"));
  assert.match(format("22:04 UHR"), /<mark>/);
});
test("PostgreSQL · Migration, Seed, Rollen, Entwurf, Veröffentlichung, Konflikt, Historie", async () => {
  let pg = new PGlite();
  try {
    await pg.exec(`create role anon;create role authenticated;create schema auth; create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
insert into auth.users values('00000000-0000-0000-0000-000000000001');`);
    for (let file of [
      "migrations/202612160001_book.sql",
      "seed.sql",
      "seed.sql",
    ])
      await pg.exec(readFileSync("supabase/" + file, "utf8"));
    await pg.exec(
      "insert into private.admin_users select id from auth.users;set role anon",
    );
    const rows = async (table) =>
      (
        await pg.query(
          "select * from public." + table + " order by revision desc",
        )
      ).rows;
    assert.deepEqual((await rows("editions"))[0].data, initial);
    await assert.rejects(rows("workspace"));
    let d = structuredClone(initial);
    const save = (n, pub) =>
      pg.query("select public.save_book($1,$2,$3,'Test')", [
        n,
        JSON.stringify(d),
        pub,
      ]);
    await assert.rejects(save(1, true));
    await pg.exec(
      "set role authenticated; set test.uid='00000000-0000-0000-0000-000000000002'",
    );
    assert.equal((await rows("workspace")).length, 0);
    await assert.rejects(save(1, true), /Kein Ratsmitglied/);
    await pg.exec("set test.uid='00000000-0000-0000-0000-000000000001'");
    assert.equal((await rows("workspace")).length, 1);
    await assert.rejects(pg.exec("delete from public.editions"));
    await assert.rejects(pg.exec("select * from private.admin_users"));
    d.rules[0].body = "SECRET";
    d.rules[0].status = "draft";
    d.settings.version = "1.1";
    await save(1, false);
    await assert.rejects(save(1, true), /Zwischenzeitlich/);
    await save(2, true);
    assert.deepEqual((await rows("editions"))[0].data, visible(d, initial));
    d.rules[1].number = 3;
    await assert.rejects(save(3, true));
    assert.equal((await rows("workspace"))[0].revision, 3);
    assert.equal((await rows("editions")).length, 2);
  } finally {
    await pg.close();
  }
});
