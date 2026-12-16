import { roman, esc as e, format, euro, total, date, diff } from "./model.js";
export const art = (name, size, lazy = true) =>
  `<img alt="" width="${size}" height="${size}" ${lazy ? 'loading="lazy"' : ""} src="./art/${name}.webp">`;
export const icon = (name) =>
  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const paths = {
  rules:
    "M2 20V7a5 5 0 0 1 10 0v13H2m10 0V7a5 5 0 0 1 10 0v13H12M5 10h4m6 0h4M5 14h4m6 0h4",
  court:
    "M12 2v19m-5 0h10M3 6l9-2 9 2M5 6l-4 9h8L5 6m14 0-4 9h8l-4-9M1 15q4 6 8 0m6 0q4 6 8 0",
  cup: "M6 3h12v4q0 8-6 9-6-1-6-9zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 4v5m-5 0h10",
  book: "M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15",
  search: "M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  down: "M5 9l7 7 7-7",
  sort: "M4 6h16M4 12h12M4 18h8",
  open: "M6 8l6-5 6 5M6 16l6 5 6-5",
  up: "M5 12l7-7 7 7M12 5v16",
  link: "M9 15l6-6M7 11l-3 3a5 5 0 0 0 7 7l3-3M10 6l3-3a5 5 0 0 1 7 7l-3 3",
};
export const nav = [
  ["gebote", "rules", "Gebote"],
  ["gericht", "court", "Gericht"],
  ["schatzkammer", "cup", "Schatzkammer"],
  ["chroniken", "book", "Chroniken"],
];
export function tablet(title, label, body) {
  return `<div class="tablet"><div class="rock"><div class="cap"></div><div class="mid"></div><div class="base"></div></div><div class="face"><small class="line">${e(label)}</small><h2>${e(title)}</h2><div class="flourish"></div>${body}</div></div>`;
}
export function rule(r, opened = false) {
  let url = location.href.split(/[?#]/)[0] + "#" + r.id;
  return `<details id="${r.id}" ${opened ? "open" : ""}><summary><span class="num">${roman(r.number)}</span><span>${e(r.title)}</span>${icon("down")}</summary><div class="body">${format(r.body)}<div class="share"><button data-copy="${url}">${icon("link")}Link kopieren</button><a target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(r.title + " " + url)}">WhatsApp teilen</a></div></div></details>`;
}
export function boards(d, q = "", sorted = false, open = new Set()) {
  let rules = d.rules.filter((r) =>
    (
      roman(r.number) +
      " " +
      r.title +
      " " +
      r.body +
      " " +
      d.categories[r.category]
    )
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  if (!rules.length)
    return '<p class="empty">Keine passenden Gebote gefunden.</p>';
  const list = (rs) => rs.map((r) => rule(r, !!q || open.has(r.id))).join("");
  return sorted
    ? tablet(
        d.settings.law,
        "I – " + roman(Math.max(...rules.map((r) => r.number))),
        list(rules.sort((a, b) => a.number - b.number)),
      )
    : d.categories
        .map((c, i) => {
          let rs = rules.filter((r) => r.category === i);
          return rs.length ? tablet(c, "Tafel " + roman(i + 1), list(rs)) : "";
        })
        .join("");
}
export function finances({ money: m, settings: s }) {
  return `<h3>Saisoneinsatz</h3>${format(s.annual.replaceAll("{beitrag}", euro(m.fee)))}<h3>Saisonpreise</h3><div class="podium">${["first", "second", "third"].map((k, i) => `<div>${art(["gold", "silver", "bronze"][i], 100)}<div class="step"><small>${i + 1}. Platz</small><b>${euro(m[k])}</b>${total(m) ? (m[k] / total(m)).toLocaleString("de", { style: "percent", maximumFractionDigits: 1 }) : "–"}</div></div>`).join("")}</div><p>Gesamtes Saisonpreisgeld <strong>${euro(total(m))}</strong></p>${art("coins", 72)}<h3>Spieltagssieg</h3><strong class="big">${euro(m.win)}</strong>${format(s.daily.replaceAll("{beitrag}", euro(m.day)).replaceAll("{preis}", euro(m.win)))}`;
}
export function chronicle(rows) {
  return rows
    .map((r, i) => {
      const delta = diff(rows[i + 1]?.data, r.data);
      return `<article><small>${date(r.created_at)}</small><h3>Version ${e(r.data.settings.version)} · ${e(r.data.settings.season)}</h3><p>${e(r.note)}</p>${delta.length ? `<details><summary>Änderungen vergleichen ${icon("down")}</summary>${delta.map(([key, a, b]) => `<h4>${e(key)}</h4><div class="compare"><div>Vorher<br>${e(a)}</div><div>Danach<br>${e(b)}</div></div>`).join("")}</details>` : ""}</article>`;
    })
    .join("");
}
export function page(rows, status) {
  const { data: d, created_at: time } = rows[0],
    s = d.settings;
  const intro = (asset, title, quote) =>
    `${art(asset, 100)}<h2>${e(title)}</h2><em>„${e(quote)}“</em><div class="flourish"></div>`;
  return `<header id="top">${art("crest-sm", 112, false)}<div class="line brand">${e(s.league)}</div><h1>${e(s.title)}<br><span>${e(s.subtitle)}</span></h1><div class="line season">Saison ${e(s.season)}</div><em>„${e(s.motto)}“</em></header>
<nav>${nav.map(([id, k, label], i) => `<a href="#${id}" class="${i ? "" : "active"}">${icon(k)}${label}</a>`).join("")}</nav>
${status ? `<aside role="status">${e(status)}</aside>` : ""}
<section id="gebote" aria-label="${e(s.law)}"><div class="tools"><label>${icon("search")}<input aria-label="Gebote durchsuchen" type="search" placeholder="Gebote durchsuchen"></label><button id="sort">${icon("sort")}<span>Nach Nummer</span></button><button id="expand">${icon("open")}<span>Alle öffnen</span></button></div><div id="boards">${boards(d)}</div></section>
<section id="gericht" class="panel">${intro("scale", s.court, s.judgment)}${d.rules
    .filter((r) => r.penalty)
    .map(
      (r) =>
        `<article><h3><a href="#${r.id}">${roman(r.number)} · ${e(r.title)}</a></h3>${format(r.body)}</article>`,
    )
    .join("")}</section>
<section id="schatzkammer" class="panel">${intro("laurel", s.treasury, s.victory)}${finances(d)}</section>
<section id="chroniken" class="panel">${intro("laws", s.history, s.chronicle)}${chronicle(rows)}</section>
<footer><div class="flourish"></div><em>„${e(s.footer)}“<br>„${e(s.ending)}“</em><p>Saison ${e(s.season)} · Version ${e(s.version)}<br>Stand · ${date(time)}</p><button id="council">${art("seal", 50)}Der Hohe Rat</button><p>Private, unabhängige Fantasy-Liga</p></footer><a href="#top" aria-label="Nach oben" id="up" hidden>${icon("up")}</a>`;
}
