import { initial } from "./initial.js";
export const roman = (n) => {
  let s = "";
  for (let [i, v] of [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ])
    while (n >= i) {
      s += v;
      n -= i;
    }
  return s;
};
export const euro = (n) =>
  n.toLocaleString("de-DE", { maximumFractionDigits: 2 }) + " Euro";
export const total = (m) =>
  Math.round((m.first + m.second + m.third) * 100) / 100;
export const warnings = (m) =>
  [
    Math.round(m.managers * m.fee * 100) !== Math.round(total(m) * 100) &&
      "Saisoneinsätze und Prämien weichen ab.",
    Math.round(m.managers * m.day * 100) !== Math.round(m.win * 100) &&
      "Spieltagseinsätze und Prämie weichen ab.",
  ].filter(Boolean);
export const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const visible = (d, previous) => ({
  ...d,
  rules: d.rules.flatMap((r) =>
    r.status === "public"
      ? [r]
      : r.status === "draft"
        ? (previous?.rules.filter((x) => x.id === r.id) ?? [])
        : [],
  ),
});
export function validate(d, pub = false) {
  const check = (ok, msg) => {
    if (!ok) throw Error(msg);
  };
  const string = (s, max = 200) =>
    typeof s === "string" && s.trim() && s.length <= max;
  const keys = (o, shape) =>
    o && equal(Object.keys(o).sort(), Object.keys(shape).sort());
  check(
    keys(d, initial) &&
      keys(d.settings, initial.settings) &&
      Object.values(d.settings).every((x) => string(x, 500)),
    "Einstellungen fehlen oder sind zu lang.",
  );
  check(
    keys(d.money, initial.money) &&
      Object.values(d.money).every(
        (n) =>
          Number.isFinite(n) &&
          n >= 0 &&
          n <= 1e7 &&
          Math.abs(Math.round(n * 100) - n * 100) < 1e-5,
      ) &&
      Number.isInteger(d.money.managers) &&
      d.money.managers >= 1,
    "Bitte gültige Beträge und eine ganze Managerzahl eingeben.",
  );
  check(
    Array.isArray(d.categories) &&
      d.categories.length &&
      d.categories.length <= 500 &&
      d.categories.every((c) => string(c)) &&
      new Set(d.categories).size === d.categories.length,
    "Tafeln brauchen eindeutige Namen.",
  );
  check(
    d.settings.annual.includes("{beitrag}") &&
      d.settings.daily.includes("{beitrag}") &&
      d.settings.daily.includes("{preis}"),
    "Platzhalter für Einsätze und Preis fehlen.",
  );
  check(
    Array.isArray(d.rules) &&
      d.rules.length <= 500 &&
      new Set(d.rules.map((x) => x.id)).size === d.rules.length,
    "Ungültige oder doppelte IDs.",
  );
  let numbers = new Set();
  for (let r of d.rules) {
    check(typeof r.id === "string", "Ungültige Gebots-ID.");
    check(
      keys(r, initial.rules[0]) &&
        /^gebot-[a-z0-9-]{1,60}$/.test(r.id) &&
        string(r.title) &&
        string(r.body, 30000) &&
        Number.isInteger(r.category) &&
        !!d.categories[r.category] &&
        typeof r.penalty === "boolean" &&
        Number.isInteger(r.number) &&
        r.number > 0 &&
        r.number <= 3999 &&
        (pub ? ["public"] : ["public", "draft", "archive"]).includes(r.status),
      "Ungültiges Gebot. Titel, Text, Nummer und Tafel prüfen.",
    );
    if (r.status === "public") {
      check(!numbers.has(r.number), "Doppelte Gebotsnummer " + r.number);
      numbers.add(r.number);
    }
  }
  check(JSON.stringify(d).length < 750000, "Datei zu groß.");
  return d;
}
export const date = (t) =>
  t
    ? new Intl.DateTimeFormat("de-DE", {
        timeZone: "Europe/Berlin",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(t)) + " Uhr"
    : "Lokale Vorlage";
export const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export function format(body) {
  let list = "",
    html = "";
  const end = () => {
    if (list) html += "</" + list + ">";
    list = "";
  };
  for (let line of body.split("\n")) {
    let type = /^- /.test(line) ? "ul" : /^\d+\. /.test(line) ? "ol" : "";
    if (type !== list) {
      end();
      list = type;
      if (type) html += "<" + type + ">";
    }
    let s = esc(line.replace(/^(-|\d+\.) /, ""))
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/22:04 Uhr/gi, "<mark>$&</mark>")
      .replace(/(−\d+ Punkte)/g, "<b>$1</b>");
    if (s) html += type ? "<li>" + s + "</li>" : "<p>" + s + "</p>";
  }
  end();
  return html;
}
export function diff(old, next) {
  let changes = [];
  const add = (label, a, b) => {
    if (!equal(a, b)) changes.push([label, a ?? "–", b ?? "–"]);
  };
  if (!old) return changes;
  for (let key of ["settings", "money"])
    for (let k in next[key]) add(labels[k], old[key][k], next[key][k]);
  add("Tafeln", old.categories.join("\n"), next.categories.join("\n"));
  add(
    "Reihenfolge",
    old.rules.map((r) => roman(r.number)).join(" · "),
    next.rules.map((r) => roman(r.number)).join(" · "),
  );
  for (let id of new Set([...old.rules, ...next.rules].map((r) => r.id))) {
    let a = old.rules.find((r) => r.id === id),
      b = next.rules.find((r) => r.id === id);
    let show = (r, d) =>
      r &&
      roman(r.number) +
        " · " +
        r.title +
        " · " +
        d.categories[r.category] +
        (r.penalty ? " · Strafenkatalog" : "") +
        "\n" +
        r.body;
    add(
      "Gebot " +
        roman((b || a).number) +
        " · " +
        (!a ? "Hinzugefügt" : !b ? "Entfernt" : "Geändert"),
      show(a, old),
      show(b, next),
    );
  }
  return changes;
}
export const labels = {
  league: "Liganame",
  title: "Titel",
  subtitle: "Zweite Titelzeile",
  season: "Saison",
  version: "Version",
  motto: "Leitspruch",
  law: "Gebote",
  court: "Gericht",
  judgment: "Spruch zum Gericht",
  treasury: "Schatzkammer",
  victory: "Siegesspruch",
  history: "Chroniken",
  chronicle: "Spruch zur Chronik",
  footer: "Abschluss",
  ending: "Schlusssatz",
  annual: "Saisonsatz mit {beitrag}",
  daily: "Spieltag mit {beitrag} und {preis}",
  managers: "Manager",
  fee: "Saisonbeitrag",
  first: "1. Platz",
  second: "2. Platz",
  third: "3. Platz",
  day: "Spieltagseinsatz",
  win: "Spieltagssieg",
};
