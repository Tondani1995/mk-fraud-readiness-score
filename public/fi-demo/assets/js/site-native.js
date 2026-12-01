import { esc, label, PROFILE } from "./lib/format.js";
import { load } from "./lib/data.js";
import { mountHero, heroList } from "./hero-native.js";
import { cataloguePage } from "./lib/catalogue.js";


export function mountProduct(root) {
const controller = new AbortController();
let disposed = false, heroCleanup = null;
const $ = (id) => root.querySelector(`#${id}`);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TYPE = { organisation: "Organisation", bank_account: "Bank account", phone: "Contact number", person: "Person", address: "Address", tender: "Tender" };
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

// Hero exhibit: progressive intelligence discovery from the computed path and the engine's alerts.
load("hero.json").then((h) => {
  if (disposed) return;
  root.querySelector('[data-hero="hops"]').textContent = WORDS[h.hops] || h.hops;
  root.querySelector('[data-hero="systems"]').textContent = `${h.systems.length} source systems · every step traceable to a record`;
  $("heroPath").innerHTML = heroList(h);
  heroCleanup = mountHero($("discovery"), h);
}).catch(() => { if (disposed) return; $("heroPath").innerHTML = '<li>The example network could not be loaded.</li>'; });

load("manifest.json").then((m) => {
  if (disposed) return;
  root.querySelectorAll("[data-manifest]").forEach((el) => { el.textContent = m[el.dataset.manifest]; });
}).catch(() => {});

// Operating-model patterns (MK corporate profile framing) mapped to scenarios in the library.
const PATTERNS = [
  ["Where value moves at volume", "Payments, refunds, claims, credits and settlements, where small losses accumulate and large ones hide in ordinary channels.", ["FIN-001", "RTL-001", "INS-002", "UTL-002", "HOS-001"]],
  ["Where authority is distributed", "Multi-site and field operations where local discretion over approvals, stock and pricing sits far from central oversight.", ["PRC-007", "LOG-003", "AGR-002", "MFG-003", "RTL-004"]],
  ["Where third parties sit inside the process", "Suppliers, contractors and intermediaries operating inside your processes while outside your direct control.", ["PRC-001", "PRC-002", "PRC-006", "MFG-001", "CON-001"]],
  ["Where identity and entitlement are digital", "Onboarding, account access and self-service journeys where who someone is, and what they are entitled to, is decided at speed.", ["FS-003", "TEL-001", "DIG-001", "FIN-005", "HR-001"]],
  ["Where discretion and override exist", "Manual journals, exceptions, credits and overrides that exist for good reasons and are hard to govern for the same reasons.", ["FIN-003", "FS-002", "FIN-008", "TEL-003", "FIN-006"]],
];
// Example chips name the scenario in words; they fill in once the library index has loaded.
const drawPatterns = (names = {}) => {
  $("patternList").innerHTML = PATTERNS.map(([t, d, ids]) => `<div class="pattern"><h3>${esc(t)}</h3><p class="small muted">${esc(d)}</p><div class="ex">${ids.filter((i) => names[i]).map((i) => `<a class="chip" href="/fi-demo/workspace.html#/library/${i}">${esc(names[i])}</a>`).join("")}</div></div>`).join("");
};
drawPatterns();

// Scenario library: loaded when it approaches the viewport.
let lib = null, page = 0;
function renderLibrary() {
  const env = $("envFilter").value, q = $("libSearch").value.trim().toLowerCase();
  const rows = lib.scenarios.filter((s) => (!env || s.sector === env) && (!q || `${s.id} ${s.name} ${s.process} ${s.hypothesis} ${s.sector}`.toLowerCase().includes(q)));
  $("libCount").textContent = `${rows.length} of ${lib.scenarios.length} scenarios`;
  const paged = cataloguePage(rows, page);
  page = paged.page;
  $("libPages").hidden = paged.pages <= 1;
  $("libPrev").disabled = page === 0;
  $("libNext").disabled = page === paged.pages - 1;
  $("libPageStatus").textContent = `Page ${page + 1} of ${paged.pages}`;
  $("libraryGrid").innerHTML = paged.rows.map((s) => `<a class="scn" href="/fi-demo/workspace.html#/library/${esc(s.id)}">
      <span class="id">${esc(s.sector)}</span><span class="name">${esc(s.name)}</span>
      <span class="small muted">${esc(s.hypothesis || s.metric || "")}</span>
      <span class="meta"><span class="chip sage">${esc(label(PROFILE, s.policy.profile))}</span>${s.source_table ? '<span class="chip">Worked from source records</span>' : ""}${/^Specified/.test(s.maturity || "") ? '<span class="chip">Specification, not yet tested</span>' : s.origin && s.origin.includes("v0.3") ? '<span class="chip">Recently added</span>' : ""}</span></a>`).join("") || '<p class="muted">No scenarios match.</p>';
}
const libObs = new IntersectionObserver(async (entries) => {
  if (disposed || !entries.some((e) => e.isIntersecting) || lib) return;
  libObs.disconnect();
  try {
    lib = await load("library/index.json");
    if (disposed) return;
    drawPatterns(Object.fromEntries(lib.scenarios.map((s) => [s.id, s.name])));
    const envs = [...new Set(lib.scenarios.map((s) => s.sector))];
    $("envFilter").innerHTML = `<option value="">All environments</option>` + envs.map((e) => `<option>${esc(e)}</option>`).join("");
    const resetPage = () => { page = 0; renderLibrary(); };
    $("envFilter").addEventListener("change", resetPage, {signal: controller.signal});
    $("libSearch").addEventListener("input", resetPage, {signal: controller.signal});
    $("libPrev").addEventListener("click", () => { page--; renderLibrary(); }, {signal: controller.signal});
    $("libNext").addEventListener("click", () => { page++; renderLibrary(); }, {signal: controller.signal});
    renderLibrary();
  } catch { if (disposed) return; $("libraryGrid").innerHTML = '<p class="muted">The scenario library could not be loaded.</p>'; }
}, { rootMargin: "400px" });
libObs.observe($("libraryDisclosure"));
libObs.observe($("patternList"));


return () => { disposed = true; controller.abort(); libObs.disconnect(); heroCleanup?.(); };
}
window.mkFiMountProduct = mountProduct;
