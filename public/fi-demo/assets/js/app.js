// Workspace shell: hash router, role, session audit trail and shared helpers.
import { load } from "./lib/data.js";
import { date } from "./lib/format.js";
import { safeDecode } from "./lib/presentation.js";

const view = document.getElementById("view");
const announcer = Object.assign(document.createElement("div"), { className: "sr-only" });
announcer.setAttribute("aria-live", "polite");
document.body.appendChild(announcer);

const ANALYSTS = { "AN-01": "Analyst N. Velisho", "AN-02": "Analyst R. Kordela", "AN-03": "Analyst T. Ostombe", "SV-01": "Supervisor M. Selanga" };
export const ctx = {
  load,
  role: sessionStorage.getItem("mkfi.role") || "AN-03",
  analysts: ANALYSTS,
  audit: JSON.parse(sessionStorage.getItem("mkfi.audit") || "[]"),
  overrides: JSON.parse(sessionStorage.getItem("mkfi.overrides") || "{}"),
  announce(msg) { announcer.textContent = ""; setTimeout(() => { announcer.textContent = msg; }, 30); },
  toast(msg) {
    const t = Object.assign(document.createElement("div"), { className: "toast", textContent: msg });
    t.setAttribute("role", "status");
    document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
  },
  record(entry) {
    const e = { at: new Date().toISOString(), by: ctx.role, ...entry };
    ctx.audit.push(e);
    sessionStorage.setItem("mkfi.audit", JSON.stringify(ctx.audit));
    return e;
  },
  setOverride(kind, id, patch) {
    ctx.overrides[`${kind}:${id}`] = { ...(ctx.overrides[`${kind}:${id}`] || {}), ...patch };
    sessionStorage.setItem("mkfi.overrides", JSON.stringify(ctx.overrides));
  },
  override(kind, id) { return ctx.overrides[`${kind}:${id}`] || {}; },
  isSupervisor() { return ctx.role.startsWith("SV"); },
  go(hash) { location.hash = hash; },
};

const roleSel = document.getElementById("roleSel");
roleSel.value = ctx.role;
roleSel.addEventListener("change", () => {
  ctx.role = roleSel.value; sessionStorage.setItem("mkfi.role", ctx.role);
  ctx.announce(`Now acting as ${ANALYSTS[ctx.role]}`); route();
});
const toggle = document.getElementById("railToggle");
toggle.addEventListener("click", () => {
  const nav = document.getElementById("railNav"), open = !nav.classList.contains("open");
  nav.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open));
});
load("org/alerts.json").then((g) => { document.getElementById("asOf").textContent = `Decision time ${date(g.as_of)}, 10:00 SAST`; }).catch(() => {});

const VIEWS = {
  overview: () => import("./views/overview.js"), alerts: () => import("./views/alerts.js"), investigate: () => import("./views/investigate.js"),
  industry: () => import("./views/industry.js"), cases: () => import("./views/cases.js"), strategy: () => import("./views/strategy.js"), library: () => import("./views/library.js"),
};
const TITLES = { industry: "Industry investigations", overview: "Executive view", alerts: "Alert queue", investigate: "Investigate", cases: "Cases", strategy: "Strategy and policy", library: "Scenario library" };

function parse() {
  const raw = location.hash.replace(/^#\/?/, "") || "overview";
  const [path, query] = raw.split("?");
  const [name, ...rest] = path.split("/");
  return { name: Object.hasOwn(VIEWS,name) ? name : "overview", arg: rest.map(safeDecode).join("/") || null, query: new URLSearchParams(query || "") };
}

let current = null, routing = false, requested = false;
async function route() {
  requested = true;
  if (routing) return;
  routing = true;
  try { while (requested) { requested = false; await renderRoute(); } } finally { routing = false; }
}
async function renderRoute() {
  const r = parse();
  document.querySelectorAll("#railNav a").forEach((a) => {
    if (a.dataset.route === r.name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.querySelector(".tenant b").textContent = r.name === "industry" ? "Industry investigation lab" : "Northvale Industrial Group";
  document.title = `${TITLES[r.name]} | MK Fraud Intelligence`;
  document.getElementById("railNav").classList.remove("open");
  toggle.setAttribute("aria-expanded","false");
  view.setAttribute("aria-busy", "true");
  const key = `${r.name}/${r.arg || ""}?${r.query.toString()}`;
  try {
    if (current && current.cleanup) current.cleanup();
    current = null;
    const mod = await VIEWS[r.name]();
    current = (await mod.render(view, r, ctx)) || null;
  } catch (err) {
    console.error(err);
    view.innerHTML = '<div class="panel"><h1>Unable to open this view</h1><p class="muted">The demonstration could not load this section. Return to the executive view or reload the page.</p><p><a class="btn secondary small" href="#/overview">Return to executive view</a></p></div>';
  }
  view.setAttribute("aria-busy", "false");
  if (route.last !== key) { view.focus({ preventScroll: true }); window.scrollTo(0, 0); ctx.announce(`${TITLES[r.name]} loaded`); }
  route.last = key;
}
document.querySelector(".skip")?.addEventListener("click", e=>{e.preventDefault();view.focus();});
window.addEventListener("hashchange", route);
route();
