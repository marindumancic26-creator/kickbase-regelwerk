import { initial, firstNote } from "./initial.js";
import { validate, visible, equal } from "./model.js";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const firstEdition = import.meta.env.VITE_FIRST_EDITION_AT;
export const demo = !url && !key && !firstEdition;
const cache = "public-v1-" + url,
  local = "liga-demo-v1";
let client,
  recover = false;
// Supabase dashboard invitations return a session fragment. Resets requested
// in this application still use PKCE.
const callback = new URLSearchParams(location.hash.slice(1));
const invited =
  callback.has("access_token") &&
  ["invite", "recovery"].includes(callback.get("type"));
export async function db() {
  if (
    !url?.match(/^https:\/\/[a-z0-9-]+\.supabase\.co$/) ||
    !key?.startsWith("sb_publishable_")
  )
    throw Error("Supabase-Konfiguration prüfen.");
  return (client ??= (await import("@supabase/supabase-js")).createClient(
    url,
    key,
    {
      auth: {
        storage: sessionStorage,
        flowType: invited ? "implicit" : "pkce",
      },
    },
  ));
}
export async function authReady(open) {
  if (demo || firstEdition) return;
  try {
    let handled = false;
    (await db()).auth.onAuthStateChange((event, session) => {
      if (
        !handled &&
        session &&
        (event === "PASSWORD_RECOVERY" ||
          (invited && ["SIGNED_IN", "INITIAL_SESSION"].includes(event)))
      ) {
        handled = true;
        recover = true;
        setTimeout(open, 0);
      }
    });
  } catch {}
}
export function recovery(done = false) {
  if (done) recover = false;
  return recover;
}
const localRead = () =>
  JSON.parse(localStorage.getItem(local)) || {
    revision: 0,
    data: structuredClone(initial),
    rows: [{ data: initial, note: firstNote, created_at: null }],
  };
function checked(rows) {
  if (!rows?.length) throw Error("Keine Veröffentlichung");
  rows.forEach((r) => validate(r.data, true));
  return rows;
}
export async function read() {
  if (firstEdition)
    return {
      rows: checked([
        { data: initial, note: firstNote, created_at: firstEdition },
      ]),
      status:
        "Veröffentlichte Lesefassung · Version " + initial.settings.version,
    };
  if (demo)
    return {
      rows: checked(localRead().rows),
      status: "Lokale Vorschau · Änderungen nur in diesem Browser",
    };
  try {
    let supa = await db(),
      rows = [];
    for (let i = 0; ; i += 50) {
      let { data, error } = await supa
        .from("editions")
        .select("*")
        .order("revision", { ascending: false })
        .range(i, i + 49)
        .abortSignal(AbortSignal.timeout(8000));
      if (error) throw error;
      rows.push(...data);
      if (data.length < 50) break;
    }
    checked(rows);
    try {
      localStorage.setItem(cache, JSON.stringify(rows.slice(0, 10)));
    } catch {
      try {
        localStorage.setItem(cache, JSON.stringify(rows.slice(0, 1)));
      } catch {}
    }
    return { rows, status: "" };
  } catch {
    const rows = checked(JSON.parse(localStorage.getItem(cache)));
    return {
      rows,
      status:
        "Offline-Kopie · Version " +
        rows[0].data.settings.version +
        " · Aktualität und Chronik unbestätigt. Zum Prüfen neu laden.",
    };
  }
}
export async function workspace() {
  if (demo) return localRead();
  const supa = await db();
  let { data, error } = await supa
    .from("workspace")
    .select("data,revision")
    .single();
  if (error || !data)
    throw Error("Kein Zugriff. Anmeldung und Ratsmitgliedschaft prüfen.");
  const { rows, status } = await read();
  if (status) throw Error("Keine Verbindung. Bearbeitung gesperrt.");
  return { ...data, rows };
}
export async function save(state, publish, note) {
  validate(state.data);
  const fresh = validate(visible(state.data, state.rows[0].data), true);
  if (publish && !note.trim()) throw Error("Bitte Änderung beschreiben.");
  if (publish && equal(fresh, state.rows[0].data))
    throw Error("Keine freigegebene Änderung. Status der Gebote prüfen.");
  if (demo) {
    let write = () => {
      const now = localRead();
      if (now.revision !== state.revision)
        throw Error(
          "Zwischenzeitlich geändert. Bitte exportieren und neu laden.",
        );
      if (publish)
        now.rows.unshift({
          data: fresh,
          created_at: new Date().toISOString(),
          note,
        });
      localStorage.setItem(
        local,
        JSON.stringify({
          revision: now.revision + 1,
          data: state.data,
          rows: now.rows,
        }),
      );
    };
    if (navigator.locks) await navigator.locks.request(local, write);
    else write();
  } else {
    const { error } = await (
      await db()
    ).rpc("save_book", {
      expected: state.revision,
      book: state.data,
      release_now: publish,
      description: note,
    });
    if (error) throw Error(error.message || "Speichern fehlgeschlagen.");
  }
}
