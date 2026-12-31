import {bindDialog} from "./lib/dialog.js";
import {mergeCaseDefinitions,canReceiveReferral} from "./lib/review-workflow.js";
// Workspace shell: hash router, role, session audit trail and shared helpers.
import { load } from "./lib/data.js";
import { viewingDecisionTime } from "./lib/decision-time.js";
import { safeDecode } from "./lib/presentation.js";
import { ORGANISATIONS,resolveOrganisation,workspaceHref,availableRoute,datasetAllowed,sessionKey,validLab,labOrganisation } from "./lib/organisations.js";

const view = document.getElementById("view");
const announcer = Object.assign(document.createElement("div"), { className: "sr-only" });
announcer.setAttribute("aria-live", "polite");
document.body.appendChild(announcer);

const NORTHVALE_ANALYSTS = { "AN-01": "Analyst N. Velisho", "AN-02": "Analyst R. Kordela", "AN-03": "Analyst T. Ostombe", "SV-01": "Supervisor M. Selanga" };
const initialPath=location.hash.replace(/^#\/?/,"")||"overview";
const initialRoute=initialPath.split("?")[0].split("/")[0];
const initialLab=new URLSearchParams(initialPath.split("?")[1]||"").get("lab");
const explicit=new URLSearchParams(location.search).get("org");
// Only the generic overview entry resumes the last demo organisation. Explicit links retain their own context.
const preferenceKey="mkri.lastOrganisation";
let remembered=null;
try { remembered=localStorage.getItem(preferenceKey); } catch {}
const genericEntry=!explicit&&initialPath==="overview";
const preferred=genericEntry&&Object.hasOwn(ORGANISATIONS,remembered)?remembered:null;
const org=resolveOrganisation(explicit||preferred,initialRoute,initialLab);
try { localStorage.setItem(preferenceKey,org.id); } catch {}
const ANALYSTS=org.id==="meridian"?{"AN-01":"Retail analyst L. Mokoena","AN-03":"Senior investigator A. Daniels","SV-01":"Retail risk supervisor S. Pillay"}:org.id==="asterline"?{"AN-01":"Claims analyst N. Jacobs","AN-03":"Special investigations lead K. Khumalo","SV-01":"Insurance risk supervisor M. Davids"}:NORTHVALE_ANALYSTS;
function readSession(kind,fallback){try{const v=sessionStorage.getItem(sessionKey(org,kind));return v===null?fallback:JSON.parse(v);}catch{return fallback;}}
function writeSession(kind,value){try{sessionStorage.setItem(sessionKey(org,kind),JSON.stringify(value));}catch{/* storage unavailable: session remains in memory */}}
let role;try{role=sessionStorage.getItem(sessionKey(org,"role"))||"AN-03";}catch{role="AN-03";}
if(!Object.hasOwn(ANALYSTS,role))role="AN-03";
const audit=readSession("audit",[]),overrides=readSession("overrides",{});
export const ctx = {
  organisation:org,
  load(path){if(!datasetAllowed(org,path))return Promise.reject(Error("Dataset outside this demonstration organisation"));return load(path).then(data=>path==="org/cases.json"?{...data,cases:mergeCaseDefinitions(data.cases,ctx)}:data);},
  role,analysts:ANALYSTS,audit:Array.isArray(audit)?audit:[],overrides:overrides&&typeof overrides==="object"&&!Array.isArray(overrides)?overrides:{},
  announce(msg){announcer.textContent="";setTimeout(()=>{announcer.textContent=msg;},30);},
  toast(msg){const t=Object.assign(document.createElement("div"),{className:"toast",textContent:msg});t.setAttribute("role","status");document.body.appendChild(t);setTimeout(()=>t.remove(),3200);},
  record(entry){const e={at:new Date().toISOString(),by:ctx.role,...entry};ctx.audit.push(e);writeSession("audit",ctx.audit);return e;},
  setOverride(kind,id,patch){const key=`${kind}:${id}`;ctx.overrides[key]={...(ctx.overrides[key]||{}),...patch};writeSession("overrides",ctx.overrides);},
  override(kind,id){return ctx.overrides[`${kind}:${id}`]||{};},
  referAlert(alertId,{caseId,title,owner,due,rationale}){
    const id=caseId||"MKRI-"+org.id.toUpperCase()+"-"+alertId.replace(/[^A-Za-z0-9-]/g,"-");
    const previous=ctx.override("case",id);if(!canReceiveReferral(previous))return null;
    if(!caseId&&!previous.definition){ctx.setOverride("case",id,{status:"New",owner,due,definition:{id,title:"Review: "+(title||alertId),owner,supervisor:"SV-01",opened:new Date().toISOString().slice(0,10),alerts:[alertId],hypothesis:rationale,history:[],proposed_action:{text:"Review the linked evidence and establish next steps.",status:"No proposal",proposed_by:owner,requires:"Independent review for consequential decisions"}}});}
    else ctx.setOverride("case",id,{owner,due});
    ctx.record({object:id,action:"Alert referred to case",rationale,alertId,owner,due});return id;
  },
  isSupervisor(){return ctx.role.startsWith("SV");},
  go(hash){location.hash=hash;},
};
const orgSel=document.getElementById("orgSel");
orgSel.value=org.id;
orgSel.addEventListener("change",()=>{location.assign(workspaceHref(orgSel.value));});
document.getElementById("orgMode").textContent=org.mode;
document.getElementById("workspaceGuideIntro").textContent="Explore "+org.name+". Open an exception or relationship to inspect its evidence.";
bindDialog(document.getElementById("workspaceGuide"),[document.getElementById("openWorkspaceGuide")]);
document.getElementById("orgSector").textContent=org.sector;
document.getElementById("roleControls").hidden=false;
if(!explicit||explicit!==org.id){const url=new URL(location.href);url.searchParams.set("org",org.id);history.replaceState(null,"",url);}
document.querySelectorAll("#railNav a").forEach(a=>{const route=a.dataset.route;if(route==="industry"&&org.id==="northvale"){a.href=workspaceHref("meridian","industry","refunds");}else a.hidden=!availableRoute(org,route);});
const roleSel = document.getElementById("roleSel");
roleSel.replaceChildren(...Object.entries(ANALYSTS).map(([id,name])=>new Option(name,id)));
roleSel.value = ctx.role;
roleSel.addEventListener("change", () => {
  ctx.role = roleSel.value; try{sessionStorage.setItem(sessionKey(org,"role"),ctx.role);}catch{}
  ctx.announce(`Now acting as ${ANALYSTS[ctx.role]}`); route();
});
const toggle = document.getElementById("railToggle");
const rail = document.querySelector(".rail"), railNav = document.getElementById("railNav");
const menuOpen = () => railNav.classList.contains("open");
// On a narrow screen the sections sit behind one button. Escape, a press outside, or moving focus past the last item
// closes them; focus returns to the button unless it has already gone somewhere the reader can see.
function setMenu(open, returnFocus = false) {
  railNav.classList.toggle("open", open); rail.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", String(open)); toggle.textContent = open ? "Close menu" : "Menu";
  if (returnFocus) toggle.focus();
}
const insideMenu = (node) => rail.contains(node) || !!node?.closest?.("dialog");
toggle.addEventListener("click", () => setMenu(!menuOpen()));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuOpen() && !document.querySelector("dialog[open]")) { event.preventDefault(); setMenu(false, true); }
});
document.addEventListener("pointerdown", (event) => { if (menuOpen() && !insideMenu(event.target)) setMenu(false); });
rail.addEventListener("focusout", (event) => { if (menuOpen() && event.relatedTarget && !insideMenu(event.relatedTarget)) setMenu(false); });
// Choosing the section already open changes no address, so the menu closes here rather than on the route.
railNav.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (menuOpen() && link && !event.metaKey && !event.ctrlKey && !event.shiftKey && link.getAttribute("aria-current") === "page") setMenu(false, true);
});
// Viewing clock only. Evidence, scenarios and review deadlines are read at the date the evidence was assessed.
const decisionTime=document.getElementById("asOf");
function updateDecisionTime(){decisionTime.textContent=viewingDecisionTime();decisionTime.title="Current South African viewing time. Evidence assessed as at 01 Dec 2026 for Northvale; sector views identify their reporting cohorts. The clock does not change the evidence or the review deadlines.";}
updateDecisionTime();
setInterval(updateDecisionTime,1000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)updateDecisionTime();});

document.getElementById("evidenceAsOf").textContent=org.id==="northvale"?"Evidence assessed as at 01 Dec 2026, 10:00 SAST":"Evidence scope: supplied 2026 reporting cohorts; no live refresh";
document.getElementById("resetConfirm").onchange=e=>document.getElementById("resetDemo").disabled=!e.target.checked;
document.getElementById("resetDemo").onclick=()=>{if(!document.getElementById("resetConfirm").checked)return;try{for(const organisation of Object.values(ORGANISATIONS))for(const kind of ["role","audit","overrides"])sessionStorage.removeItem(sessionKey(organisation,kind));localStorage.removeItem(preferenceKey);}catch{}location.assign(workspaceHref("northvale","overview"));};

const VIEWS = {
  overview: () => org.id==="northvale"?import("./views/overview.js"):org.id==="meridian"?import("./views/retail-enterprise.js"):import("./views/insurance-enterprise.js"), alerts: () => org.id==="meridian"?import("./views/retail-enterprise.js"):org.id==="asterline"?import("./views/insurance-enterprise.js"):import("./views/alerts.js"), investigate: () => org.id==="meridian"?import("./views/retail-enterprise.js"):org.id==="asterline"?import("./views/insurance-enterprise.js"):import("./views/investigate.js"),
  industry: () => import("./views/industry.js"), cases: () => org.id==="meridian"?import("./views/retail-enterprise.js"):org.id==="asterline"?import("./views/insurance-enterprise.js"):import("./views/cases.js"), strategy: () => org.id==="meridian"?import("./views/retail-enterprise.js"):org.id==="asterline"?import("./views/insurance-enterprise.js"):import("./views/strategy.js"), library: () => import("./views/library.js"),
};
const TITLES = { industry: "Industry investigations", overview: "Executive view", alerts: "Alert queue", investigate: "Investigate", cases: "Cases", strategy: "Strategy and policy", library: "Scenario library" };

function parse() {
  const raw = location.hash.replace(/^#\/?/, "") || "overview";
  const [path, query] = raw.split("?");
  const [name, ...rest] = path.split("/");
  if(name==="walkthrough"){history.replaceState(null,"",location.pathname+location.search+"#/overview");return {name:"overview",arg:null,query:new URLSearchParams()};}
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
  if(r.name==="industry"&&org.id==="northvale"){location.replace(workspaceHref(labOrganisation(r.query.get("lab"))||"meridian","industry",r.query.get("lab")));return;}
  if(!availableRoute(org,r.name)){location.replace("#/overview");return;}
  if(r.name==="industry")r.query.set("lab",validLab(org,r.query.get("lab")));
  document.querySelectorAll("#railNav a").forEach((a) => {
    if (a.dataset.route === r.name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.title = `${TITLES[r.name]} · ${org.name} | MK Risk Intelligence`;

  setMenu(false);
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
  // Focus follows a change of section. On arrival it stays at the top of the page, where a reader expects to start.
  if (route.last && route.last !== key) view.focus({ preventScroll: true });
  if (route.last !== key) { window.scrollTo(0, 0); ctx.announce(`${TITLES[r.name]} loaded`); }
  route.last = key;
}
document.querySelector(".skip")?.addEventListener("click", e=>{e.preventDefault();view.focus();});
window.addEventListener("hashchange", route);
route();
