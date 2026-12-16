import "@fontsource/cinzel-decorative/latin-700.css";
import "@fontsource/cinzel/latin-600.css";
import "@fontsource/source-serif-4/latin-400.css";
import "./style.css";
import { page, boards, nav } from "./view.js";
import { read, authReady, firstEdition } from "./store.js";
const $ = (s) => document.querySelector(s);
let timer;
export function toast(msg) {
  $("#toast").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3700);
}
const reduced =
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  navigator.connection?.saveData ||
  navigator.hardwareConcurrency < 4;
if (!reduced) {
  for (let i = 0; i < 35; i++) {
    let el = document.createElement("i");
    el.style.cssText =
      "left:" +
      Math.random() * 100 +
      "%;top:" +
      Math.random() * 100 +
      "%;animation-delay:-" +
      Math.random() * 14 +
      "s";
    $("#dust").append(el);
  }
  let slow = false;
  document.onvisibilitychange = () =>
    document.body.classList.toggle("paused", document.hidden || slow);
  let start = 0,
    frames = 0;
  function measure(t) {
    if (document.hidden) return;
    if (!start) start = t;
    if (t - start < 2200) {
      frames++;
      requestAnimationFrame(measure);
    } else if (frames < 60) {
      slow = true;
      document.body.classList.add("paused");
    }
  }
  requestAnimationFrame(measure);
} else document.body.classList.add("paused");
async function admin() {
  try {
    await (await import("./council.js")).start(refresh, toast);
  } catch (err) {
    toast(err.message);
  }
}
async function refresh() {
  let rows, status;
  try {
    ({ rows, status } = await read());
  } catch {
    $("#app").innerHTML =
      '<div class="panel">Das aktuelle Regelwerk ist nicht erreichbar. Es liegt keine geprüfte Kopie vor.<br><button>Erneut versuchen</button></div>';
    $("#app button").onclick = refresh;
    return;
  }
  const data = rows[0].data;
  document.title =
    data.settings.league +
    " · " +
    data.settings.title +
    " " +
    data.settings.subtitle;
  $("#app").innerHTML = page(rows, status);
  let sorted = false,
    search = $("[type=search]"),
    box = $("#boards");
  function sync() {
    let n = box.querySelectorAll("details").length;
    $("#expand span").textContent =
      n && n === box.querySelectorAll("[open]").length
        ? "Alle schließen"
        : "Alle öffnen";
  }
  function rebuild(keep = false) {
    box.innerHTML = boards(
      data,
      search.value,
      sorted,
      new Set(keep ? [...box.querySelectorAll("[open]")].map((x) => x.id) : []),
    );
    sync();
  }
  search.oninput = () => rebuild();
  $("#sort").onclick = () => {
    sorted = !sorted;
    $("#sort span").textContent = sorted ? "Nach Tafeln" : "Nach Nummer";
    rebuild(true);
  };
  $("#expand").onclick = () => {
    let v = $("#expand span").textContent === "Alle öffnen";
    box.querySelectorAll("details").forEach((x) => (x.open = v));
    sync();
  };
  box.addEventListener("toggle", sync, true);
  box.onclick = async (ev) => {
    let btn = ev.target.closest("[data-copy]");
    if (btn) {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        toast("Link kopiert");
      } catch {
        prompt("Link kopieren", btn.dataset.copy);
      }
    }
    let summary = ev.target.closest("summary");
    if (summary && !reduced) {
      ev.preventDefault();
      let det = summary.parentElement,
        body = det.querySelector(".body"),
        closing = det.open;
      det.open = true;
      let anim = body.animate(
        [
          { height: "0px", opacity: 0 },
          { height: body.offsetHeight + "px", opacity: 1 },
        ],
        {
          duration: 210,
          easing: "ease-out",
          direction: closing ? "reverse" : "normal",
        },
      );
      if (closing) anim.onfinish = () => (det.open = false);
    }
  };
  function jump() {
    let id = location.hash.slice(1);
    if (!id) return;
    if (id.startsWith("gebot-") && search.value) {
      search.value = "";
      rebuild();
    }
    let el = document.getElementById(id);
    if (!el) {
      if (id.startsWith("gebot-"))
        toast("Dieses Gebot ist nicht veröffentlicht.");
      return;
    }
    if (el.tagName === "DETAILS") {
      el.open = true;
      if (!reduced)
        el.animate(
          [{ background: "#c6954599" }, { background: "transparent" }],
          1800,
        );
    }
    el.scrollIntoView({
      block:
        el.tagName === "DETAILS" && el.offsetHeight < innerHeight * 0.8
          ? "center"
          : "start",
    });
  }
  window.onhashchange = jump;
  $("#app").onclick = (ev) => {
    let a = ev.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) {
      ev.preventDefault();
      jump();
    }
  };
  if (firstEdition) $("#council").remove();
  else $("#council").onclick = admin;
  function update() {
    let current =
      nav
        .filter(
          ([id]) => $("#" + id).getBoundingClientRect().top < innerHeight * 0.4,
        )
        .pop() || nav[0];
    document
      .querySelectorAll("nav a")
      .forEach((a) =>
        a.classList.toggle("active", a.hash === "#" + current[0]),
      );
    $("#up").hidden = scrollY < 600;
    if (!reduced)
      $("#sky").style.setProperty(
        "--shift",
        -Math.min(16, scrollY * 0.024) + "px",
      );
  }
  window.onscroll = update;
  update();
  await document.fonts.ready;
  jump();
}
authReady(admin);
refresh();
