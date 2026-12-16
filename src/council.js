import { db, demo, recovery, workspace, save } from "./store.js";
import {
  esc as e,
  labels,
  warnings,
  validate,
  visible,
  roman,
  date,
  total,
  euro,
} from "./model.js";
import { rule, finances, boards } from "./view.js";
import { credentials } from "./access.js";
import "./admin.css";
const el = document.querySelector("#admin"),
  $ = (s) => el.querySelector(s);
let dirty = false,
  state,
  tab = 0,
  id,
  note = "",
  refresh,
  notify,
  busy = false;
const actions = ["Gebote", "Finanzen", "Liga", "Tafeln", "Archiv", "Vorschau"];
const button = (action, label, extra = "") =>
  `<button type="button" data-do="${action}" ${extra}>${e(label)}</button>`;
const field = (label, k, v, type = "text") =>
  `<label>${e(label)}<input data-key="${k}" type="${type}" value="${e(v)}" ${type === "number" ? 'min="0" step="0.01"' : ""}></label>`;
const error = (msg) => {
  $("#message").textContent = msg;
};
const leave = () => !dirty || confirm("Ungespeicherte Änderungen verwerfen?");
window.addEventListener("beforeunload", (ev) => {
  if (dirty) {
    ev.preventDefault();
    ev.returnValue = true;
  }
});
el.oncancel = (ev) => {
  if (busy || !leave()) ev.preventDefault();
  else dirty = false;
};
function shell(html) {
  el.innerHTML = `<div class="bar"><h2>Der Hohe Rat</h2>${button("close", "Schließen")}</div><div role="status" id="message"></div>${html}`;
  el.scrollTop = 0;
}
export async function start(reload, toast) {
  refresh = reload;
  notify = toast;
  dirty = false;
  note = "";
  tab = 0;
  id = null;
  if (!el.open) el.showModal();
  shell("Laden …");
  try {
    if (!demo) {
      let api = await db();
      if (recovery()) return login(true);
      if (!(await api.auth.getSession()).data.session) return codeLogin();
    }
    state = await workspace();
    draw();
  } catch (err) {
    login(false);
    error(err.message);
  }
}
function codeLogin() {
  shell(`<form id="code-login">
    <label>Persönlicher Zugangscode
      <input id="access-code" type="password" autocomplete="current-password"
       placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" spellcheck="false" maxlength="64" required>
    </label>
    <button type="submit">Regelwerk bearbeiten</button>
    ${button("email-login", "Mit E-Mail anmelden")}
  </form>`);
  $("#code-login").onsubmit = async (ev) => {
    ev.preventDefault();
    if (busy) return;
    const form = ev.target,
      input = $("#access-code");
    const submit = form.querySelector("[type=submit]");
    busy = true;
    submit.disabled = true;
    submit.textContent = "Code wird geprüft …";
    error("");
    try {
      const authData = await credentials(input.value);
      const { error: fail } = await (
        await db()
      ).auth.signInWithPassword(authData);
      if (fail) {
        input.value = "";
        error(
          fail.status === 429
            ? "Zu viele Versuche. Bitte später erneut versuchen."
            : fail.status === 400
              ? "Code ungültig. Bitte prüfe deine E-Mail."
              : "Anmeldung nicht möglich. Bitte Verbindung prüfen.",
        );
        return;
      }
      input.value = "";
      await start(refresh, notify);
    } catch (err) {
      error(
        err.message.startsWith("Bitte den")
          ? err.message
          : "Anmeldung nicht möglich. Bitte erneut versuchen.",
      );
    } finally {
      busy = false;
      submit.disabled = false;
      submit.textContent = "Regelwerk bearbeiten";
    }
  };
}
function login(reset) {
  shell(
    `<form id="login">${reset ? "Neues Passwort festlegen" : '<label>E-Mail<input type="email" required autocomplete="username"></label>'}<label>Passwort<input type="password" required autocomplete="${reset ? "new-password" : "current-password"}"></label><button>${reset ? "Passwort speichern" : "Anmelden"}</button> ${reset ? "" : button("reset", "Passwort zurücksetzen")} ${button("logout", "Abmelden")}</form>`,
  );
  if (!reset)
    $("#login").insertAdjacentHTML(
      "beforeend",
      button("code-login", "Mit Code anmelden"),
    );
  $("#login").onsubmit = async (ev) => {
    ev.preventDefault();
    try {
      const password = $("[type=password]").value,
        auth = (await db()).auth;
      const result = reset
        ? await auth.updateUser({ password })
        : await auth.signInWithPassword({
            email: $("[type=email]").value,
            password,
          });
      if (result.error)
        throw Error(
          reset
            ? "Passwort abgelehnt. Vorgaben oder Gültigkeit des Links prüfen."
            : "Anmeldung fehlgeschlagen. Zugangsdaten prüfen.",
        );
      recovery(true);
      await start(refresh, notify);
    } catch (err) {
      error(err.message);
    }
  };
}
function current() {
  return state.data.rules.find((r) => r.id === id);
}
function preview() {
  const r = current();
  if ($("#sample") && r)
    $("#sample").innerHTML = rule(
      {
        ...r,
        number: Number.isInteger(r.number) && r.number < 4000 ? r.number : 0,
      },
      true,
    );
  if ($("#calc")) {
    let m = state.data.money;
    $("#calc").textContent =
      `${m.managers} × ${euro(m.fee)} = ${euro(m.managers * m.fee)} · Prämien ${euro(total(m))} | ${m.managers} × ${euro(m.day)} = ${euro(m.managers * m.day)} · Preis ${euro(m.win)}. ${warnings(m).join(" ")}`;
    $("#moneyPreview").innerHTML = finances(state.data);
  }
}
function content() {
  const { rules, categories, money, settings } = state.data;
  if (tab === 0) {
    if (!current()) id = rules[0]?.id;
    const r = current();
    return `${button("new", "+ Neues Gebot")}${
      r
        ? `<label>Gebot wählen<select id="pick">${rules.map((x) => `<option value="${x.id}" ${x === r ? "selected" : ""}>${roman(x.number)} · ${e(x.title)} ${x.status === "draft" ? "(Entwurf)" : x.status === "archive" ? "(Archiv)" : ""}</option>`).join("")}</select></label>
${field("Überschrift", "title", r.title)}
<div class="pair">${field("Nummer", "number", r.number, "number")}<label>Status<select data-key="status">${[
            ["draft", "Entwurf"],
            ["public", "Freigeben"],
            ["archive", "Archivieren"],
          ]
            .map(
              ([v, l]) =>
                `<option value="${v}" ${v === r.status ? "selected" : ""}>${l}</option>`,
            )
            .join("")}</select></label></div>
<label>Tafel<select data-key="category">${categories.map((c, i) => `<option value="${i}" ${i === r.category ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label>
<label><input type="checkbox" data-key="penalty" ${r.penalty ? "checked" : ""}> Im Strafenkatalog zeigen</label>
${button("bold", "Fett")} ${button("bullet", "Liste")} ${button("ordered", "Nummeriert")}
<label>Text<textarea data-key="body" rows="8">${e(r.body)}</textarea></label>
${button("earlier", "Nach vorn")} ${button("later", "Nach hinten")} ${button("remove", "Löschen")}
<h3>Live-Vorschau</h3><div id="sample"></div>`
        : ""
    }`;
  }
  if (tab === 1)
    return `<div class="pair">${Object.entries(money)
      .map(([k, v]) => field(labels[k], k, v, "number"))
      .join("")}</div><p id="calc"></p><div id="moneyPreview"></div>`;
  if (tab === 2)
    return (
      button("season", "Neue Saison anlegen") +
      Object.entries(settings)
        .map(([k, v]) => field(labels[k], k, v))
        .join("")
    );
  if (tab === 3)
    return (
      categories
        .map(
          (c, i) =>
            field("Tafel " + roman(i + 1), i, c) +
            button("delcat", "Tafel entfernen", 'data-i="' + i + '"'),
        )
        .join(" ") + button("category", "+ Tafel")
    );
  if (tab === 4)
    return `${button("export", "JSON exportieren")}<label>Regelwerk importieren<input type="file" accept=".json" id="file"></label><h3>Saisons und Veröffentlichungen</h3>${state.rows.map((r, i) => `<article>${e(r.data.settings.season)} · V${e(r.data.settings.version)} · ${date(r.created_at)}<p>${e(r.note)}</p>${button("restore", "Stand übernehmen", 'data-i="' + i + '"')} ${current() && r.data.rules.some((x) => x.id === id) ? button("one", "Gebot " + roman(current().number) + " übernehmen", 'data-i="' + i + '"') : ""}</article>`).join("")}`;
  try {
    const data = validate(
      visible(validate(state.data), state.rows[0].data),
      true,
    );
    return `<p>Öffentlicher Stand nach Freigabe</p><h2>${e(data.settings.league)} · ${e(data.settings.season)}</h2>${boards(data)}${finances(data)}`;
  } catch (err) {
    return e(err.message);
  }
}
function draw(msg = "") {
  shell(
    `<p>${demo ? "Lokaler Editor · Keine Administratorrechte. Änderungen bleiben in diesem Browser." : button("logout", "Abmelden")}</p><div class="tabs">${actions.map((x, i) => button("tab", x, 'data-i="' + i + '" aria-pressed="' + (i === tab) + '"')).join("")}</div><div id="editor">${content()}</div><label>Öffentliche Änderungsbeschreibung<input id="note" maxlength="300" value="${e(note)}"></label><div class="bar bottom">${button("save", "Entwurf speichern")}${button("publish", demo ? "Lokal übernehmen" : "Veröffentlichen")}</div>`,
  );
  preview();
  error(msg);
}
el.oninput = (ev) => {
  let x = ev.target,
    k = x.dataset.key;
  if (x.id === "note") {
    note = x.value;
    dirty = true;
    return;
  }
  if (k === undefined) return;
  const target = [
    current(),
    state.data.money,
    state.data.settings,
    state.data.categories,
  ][tab];
  if (x.type === "number" && (!x.value || x.validity.badInput)) {
    target[k] = NaN;
    dirty = true;
    return;
  }
  target[k] =
    x.type === "checkbox"
      ? x.checked
      : x.type === "number" || k === "category"
        ? Number(x.value)
        : x.value;
  dirty = true;
  preview();
};
el.onchange = async (ev) => {
  if (ev.target.id === "pick") {
    id = ev.target.value;
    draw();
  }
  if (ev.target.id === "file") {
    try {
      let file = ev.target.files[0];
      if (!file || file.size > 3000000)
        throw Error("Datei fehlt oder zu groß.");
      let d = validate(JSON.parse(await file.text()));
      if (confirm("Bearbeitungsstand durch Import ersetzen?")) {
        state.data = d;
        dirty = true;
        tab = 5;
        draw();
      }
    } catch {
      error("Import fehlgeschlagen. JSON und Daten prüfen.");
    }
  }
};
el.onclick = async (ev) => {
  let btn = ev.target.closest("[data-do]");
  if (!btn || busy) return;
  let action = btn.dataset.do,
    i = Number(btn.dataset.i);
  try {
    if (action === "email-login") return login(false);
    if (action === "code-login") return codeLogin();
    if (action === "close") {
      if (leave()) {
        dirty = false;
        el.close();
      }
      return;
    }
    if (action === "logout") {
      if (leave()) {
        const result = await (await db()).auth.signOut({ scope: "local" });
        if (result.error)
          throw Error("Abmeldung fehlgeschlagen. Verbindung prüfen.");
        dirty = false;
        state = null;
        el.replaceChildren();
        el.close();
      }
      return;
    }
    if (action === "reset") {
      let email = $("[type=email]");
      if (!email.reportValidity()) return;
      let { error: fail } = await (
        await db()
      ).auth.resetPasswordForEmail(email.value, {
        redirectTo: location.origin + location.pathname,
      });
      return error(
        fail
          ? "Versand fehlgeschlagen. SMTP und Rate Limit prüfen."
          : "Falls ein Konto existiert, öffne den Link im selben Browser.",
      );
    }
    const d = state.data,
      r = current(),
      index = d.rules.indexOf(r);
    if (action === "tab") {
      tab = i;
      return draw();
    }
    if (action === "export") {
      let a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }),
      );
      a.download = "regelwerk.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      return;
    }
    if (action === "save" || action === "publish") {
      const pub = action === "publish";
      if (
        pub &&
        !confirm(
          (demo
            ? "Lokale Vorschau aktualisieren?"
            : "Alle freigegebenen Änderungen veröffentlichen?") +
            " " +
            warnings(d.money).join(" "),
        )
      )
        return;
      busy = true;
      el.inert = true;
      await save(state, pub, note);
      dirty = false;
      state = await workspace();
      if (pub) {
        note = "";
        await refresh();
      }
      draw(
        pub
          ? demo
            ? "Lokal übernommen."
            : "Veröffentlicht."
          : "Entwurf gespeichert. Die Lesefassung bleibt unverändert.",
      );
      return;
    }
    if (["bold", "bullet", "ordered"].includes(action)) {
      let area = $("textarea"),
        s = area.value.slice(area.selectionStart, area.selectionEnd);
      area.setRangeText(
        action === "bold"
          ? "**" + (s || "Text") + "**"
          : (s || "Eintrag")
              .split("\n")
              .map((v, j) => (action === "bullet" ? "- " : j + 1 + ". ") + v)
              .join("\n"),
        area.selectionStart,
        area.selectionEnd,
        "end",
      );
      area.dispatchEvent(new Event("input", { bubbles: true }));
      area.focus();
      return;
    }
    switch (action) {
      case "new":
        id = "gebot-" + crypto.randomUUID();
        d.rules.push({
          id,
          number: Math.max(0, ...d.rules.map((x) => x.number)) + 1,
          title: "",
          body: "",
          category: 0,
          status: "draft",
          penalty: false,
        });
        break;
      case "remove":
        if (!confirm("Gebot aus dem Arbeitsstand löschen?")) return;
        d.rules.splice(index, 1);
        id = null;
        break;
      case "earlier":
      case "later": {
        let j = index + (action === "earlier" ? -1 : 1);
        if (!d.rules[j]) return;
        [d.rules[index], d.rules[j]] = [d.rules[j], r];
        break;
      }
      case "category":
        d.categories.push("Neue Tafel");
        break;
      case "delcat":
        if (d.categories.length === 1 || d.rules.some((x) => x.category === i))
          throw Error("Erst alle Gebote verschieben. Eine Tafel muss bleiben.");
        if (!confirm("Tafel entfernen?")) return;
        d.categories.splice(i, 1);
        d.rules.forEach((x) => {
          if (x.category > i) x.category--;
        });
        break;
      case "season": {
        let s = prompt(
          "Neue Saison eingeben. Die bisherige Veröffentlichung bleibt im Archiv.",
        );
        if (!s) return;
        d.settings.season = s;
        break;
      }
      case "restore":
        if (!confirm("Gesamten Arbeitsstand ersetzen?")) return;
        state.data = structuredClone(state.rows[i].data);
        tab = 5;
        break;
      case "one":
        if (!confirm("Gewähltes Gebot ersetzen?")) return;
        d.rules[index] = {
          ...state.rows[i].data.rules.find((x) => x.id === id),
          category: r.category,
        };
        tab = 0;
        break;
      default:
        return;
    }
    dirty = true;
    draw();
  } catch (err) {
    error(err.message);
  } finally {
    busy = false;
    el.inert = false;
  }
};
