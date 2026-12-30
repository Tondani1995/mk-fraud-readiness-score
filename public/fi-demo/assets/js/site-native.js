import {bindDialog} from "./lib/dialog.js";
import { esc, label, PROFILE } from "./lib/format.js";
import { load } from "./lib/data.js";
import { mountHero, heroList } from "./hero-native.js";
import { cataloguePage } from "./lib/catalogue.js";
import {DISCIPLINES,VALIDATION_TIERS,disciplineFor,validationTier,filterScenarios} from "./lib/risk-catalogue.js";


export function mountProduct(root) {
const controller = new AbortController();
const disposeChooser=bindDialog(root.querySelector("#demoChooser"),root.querySelectorAll("[data-open-demo]"));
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

// Scenario library: loaded once the page has settled, or sooner if the reader is already near it. It adds height above the
// enquiry form, so it has to be in place before a link to that form is followed.
let lib = null, page = 0;
function renderLibrary() {
  const rows=filterScenarios(lib.scenarios,{sector:$("envFilter").value,discipline:$("disciplineFilter").value,maturity:$("maturityFilter").value,query:$("libSearch").value});
  $("libCount").textContent = `${rows.length} of ${lib.scenarios.length} scenarios`;
  const paged = cataloguePage(rows, page);
  page = paged.page;
  $("libPages").hidden = paged.pages <= 1;
  $("libPrev").disabled = page === 0;
  $("libNext").disabled = page === paged.pages - 1;
  $("libPageStatus").textContent = `Page ${page + 1} of ${paged.pages}`;
  $("libraryGrid").innerHTML = paged.rows.map((s) => `<a class="scn" href="/fi-demo/workspace.html#/library/${esc(s.id)}">
      <span class="id">${esc(disciplineFor(s.id)?.name||"")} · ${esc(s.sector)}</span><span class="name">${esc(s.name)}</span>
      <span class="small muted">${esc(s.hypothesis || s.metric || "")}</span>
      <span class="meta"><span class="chip sage">${esc(label(PROFILE, s.policy.profile))}</span>${s.source_table ? '<span class="chip">Worked from source records</span>' : ""}<span class="chip">${esc(VALIDATION_TIERS.find(t=>t.id===validationTier(s)).name)}</span></span></a>`).join("") || '<p class="muted">No scenarios match.</p>';
}
// Until they move, a reader who followed a link to a section is kept at it, and one who reloaded returns to where they were.
// The position is a number kept for this tab only.
const PLACE = "mk-risk-intelligence-place";
let moved = false, place = 0;
try {
  const [visit] = performance.getEntriesByType("navigation");
  if (!window.mkFiSeen && ["reload", "back_forward"].includes(visit?.type) && new URL(visit.name).pathname === location.pathname) place = Number(sessionStorage.getItem(PLACE)) || 0;
  addEventListener("pagehide", () => { try { sessionStorage.setItem(PLACE, String(Math.round(scrollY))); } catch {} }, {signal: controller.signal});
} catch {}
window.mkFiSeen = true;
// The saved position is one in the finished page, so the browser does not adjust it while the page is still growing.
const anchoring = (value) => { document.documentElement.style.overflowAnchor = value; };
if (place) anchoring("none");
for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(type, () => { moved = true; }, {signal: controller.signal, passive: true});
function holdPlace() {
  if (moved) return;
  const linked = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (place) scrollTo({ top: place, behavior: "instant" });
  else if (linked) linked.scrollIntoView({ behavior: "instant" });
}
let libAsked = false;
async function loadLibrary() {
  if (disposed || libAsked) return;
  libAsked = true;
  libObs.disconnect();
  try {
    lib = await load("library/index.json");
    if (disposed) return;
    drawPatterns(Object.fromEntries(lib.scenarios.map((s) => [s.id, s.name])));
    const envs = [...new Set(lib.scenarios.map((s) => s.sector))];
    $("envFilter").innerHTML = `<option value="">All environments</option>` + envs.map((e) => `<option>${esc(e)}</option>`).join("");
    $("disciplineFilter").innerHTML='<option value="">All disciplines</option>'+DISCIPLINES.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join("");
    $("maturityFilter").innerHTML='<option value="">All maturity levels</option>'+VALIDATION_TIERS.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join("");
    $("disciplineCards").innerHTML=DISCIPLINES.map(d=>`<button type="button" class="risk-discipline-card" data-id="${d.id}" aria-pressed="false"><span>${esc(d.name)}</span><strong>${filterScenarios(lib.scenarios,{discipline:d.id}).length}</strong></button>`).join("");
    const resetPage = () => { page = 0; renderLibrary(); $("disciplineCards").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.id===$("disciplineFilter").value))); };
    for(const id of ["disciplineFilter","maturityFilter"])$(id).addEventListener("change",resetPage,{signal:controller.signal});
    $("disciplineCards").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{$("libraryDisclosure").open=true;$("disciplineFilter").value=$("disciplineFilter").value===b.dataset.id?"":b.dataset.id;resetPage();},{signal:controller.signal}));
    $("envFilter").addEventListener("change", resetPage, {signal: controller.signal});
    $("libSearch").addEventListener("input", resetPage, {signal: controller.signal});
    $("libPrev").addEventListener("click", () => { page--; renderLibrary(); }, {signal: controller.signal});
    $("libNext").addEventListener("click", () => { page++; renderLibrary(); }, {signal: controller.signal});
    renderLibrary();
    holdPlace();
    // Browsers settle the page in their own time, so the place is confirmed twice more.
    for (const wait of [60, 400]) setTimeout(() => { if (!disposed) holdPlace(); }, wait);
    setTimeout(anchoring, 600, "");
  } catch { anchoring(""); if (disposed) return; $("libraryGrid").innerHTML = '<p class="muted">The scenario library could not be loaded.</p>'; }
}
const libObs = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) loadLibrary(); }, { rootMargin: "400px" });
libObs.observe($("libraryDisclosure"));
libObs.observe($("patternList"));
const settled = window.requestIdleCallback ? requestIdleCallback(loadLibrary, { timeout: 1500 }) : setTimeout(loadLibrary, 800);


return () => { disposed = true; anchoring(""); controller.abort(); disposeChooser(); libObs.disconnect(); (window.cancelIdleCallback ?? clearTimeout)(settled); heroCleanup?.(); };
}
window.mkFiMountProduct = mountProduct;
