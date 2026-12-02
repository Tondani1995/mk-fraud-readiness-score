import { esc, date, money, prioWord, sentence, sourceRecords } from "../lib/format.js";
import { indexGraph, neighbours, other, shortestPath, layout, renderSVG, fit, CATEGORY_LABEL, TYPE_LABEL, investigationSeed } from "../lib/graph.js";
import { syncRange } from "../lib/controls.js";
import { zoomViewport } from "../lib/graph-presentation.js";
import { evidenceNeighbourhood,evidenceSummary,leadSummary,canvasAdmission } from "../lib/network-intelligence.js";

function relationshipProvenance(e){return `<details class="relationship-provenance"><summary>Inspect source references and timing</summary><dl class="kv"><dt>Relationship identifier</dt><dd>${esc(e.id)}</dd><dt>Source references</dt><dd>${esc((e.records||[]).join(', '))}</dd><dt>Valid from / recorded event</dt><dd>${esc(e.event_at||e.valid_from||'Not supplied')}</dd><dt>Available time</dt><dd>${esc(e.available_at||'Not supplied')}</dd><dt>Ingested time</dt><dd>${esc(e.ingested_at||'Not supplied')}</dd></dl><p class="small muted">A relationship reference is not a source connector. Missing timestamps remain unspecified. Compact transaction rows, where supplied, are included in the record below.</p><pre>${esc(JSON.stringify(e,null,2))}</pre></details>`;}
let IX = null;
const EXPAND_LIMIT = 24;

export async function render(el, r, ctx) {
  const g = await ctx.load("org/graph.json");
  if (!IX) IX = indexGraph(g);
  const { alerts } = await ctx.load("org/alerts.json");
  const alertById = Object.fromEntries(alerts.map((a) => [a.id, a]));
  const requestedAlert=r.query.get("alert");
  const fromAlert = Object.hasOwn(alertById,requestedAlert)?alertById[requestedAlert]:null;
  if(requestedAlert&&!fromAlert){el.innerHTML='<div class="panel empty">Alert not found in this organisation. <a href="#/alerts">Return to the alert queue</a></div>';return;}
  const caseId=r.query.get("case");
  const reviewCase=caseId?(await ctx.load("org/cases.json")).cases.find(c=>c.id===caseId):null;
  if(caseId&&(!reviewCase||fromAlert&&!reviewCase.alerts.includes(fromAlert.id))){el.innerHTML='<div class="panel empty">Case not found in this investigation. <a href="#/cases">Return to cases</a></div>';return;}
  const caseAlerts=reviewCase?alerts.filter(a=>reviewCase.alerts.includes(a.id)):[];
  const scopedAlerts=fromAlert?[fromAlert]:caseAlerts;
  const requested=r.query.get("seed"),caseEntities=new Set(scopedAlerts.flatMap(a=>a.entities||[]).filter(id=>IX.nodes.has(id)));
  if(requested&&!IX.nodes.has(requested)&&!scopedAlerts.length){el.innerHTML='<div class="panel empty">Entity not found. <a href="#/investigate">Open entity search</a></div>';return;}
  const seed=scopedAlerts.length?(caseEntities.has(requested)?requested:investigationSeed(IX,null,scopedAlerts[0])):investigationSeed(IX,requested,null);
  if(!seed){el.innerHTML='<div class="panel empty">No linked entities are available for this investigation. <a href="#/alerts">Return to the alert queue</a></div>';return;}
  const st = {
    visible: new Set([seed]), pos: new Map([[seed, { x: 0, y: 0 }]]), parent: new Map(), view: { x: 0, y: 0, k: 1 },
    selected: seed, focal: seed, pathEdges: null, visibleEdges: [], pinned: [],
    f: { categories: new Set(["ownership", "identity", "process"]), verifiedOnly: false, showInfra: false, asOf: "2026-12-01" },
  };
  for (const id of caseEntities) { st.visible.add(id); if(id!==seed)st.parent.set(id,seed); }
  let scoped=Boolean(scopedAlerts.length); const initialIds=new Set(st.visible);

  el.innerHTML = `
  <div class="view-head"><div><h1>Investigate</h1><p>Start from an entity, expand relationship by relationship, and ask how two parties are connected. Every link carries its source and date.</p></div>
    <form id="search" class="filters" role="search" style="gap:8px"><div class="field" style="min-width:260px"><label for="q">Find an entity</label><input id="q" type="search" list="entityList" placeholder="Name or account" autocomplete="off"></div><button class="btn small" type="submit">Open</button><datalist id="entityList"></datalist></form></div>
  ${reviewCase?`<div class="callout">Opened from case <a href="#/cases/${encodeURIComponent(reviewCase.id)}">${esc(reviewCase.title)}</a>. ${scopedAlerts.length} linked candidate(s); entities and evidence remain subject to the active filters.</div>`:fromAlert?`<div class="callout">Opened from alert <a href="#/alerts/${encodeURIComponent(fromAlert.id)}">${esc(fromAlert.title)}</a>. Entities are subject to the active evidence filters.</div>`:""}
  <div class="investigate">
    <div class="canvas investigation-canvas">
      <div class="graph-header"><div><span class="eyebrow">Entity network</span><h2 id="canvasTitle">${esc(IX.nodes.get(seed).label)}</h2></div><span class="graph-count" id="count" aria-live="polite"></span></div>
      <div class="graph-controls" role="group" aria-label="Network display controls"><div class="zoom-tools"><button class="btn secondary small icon-control" id="zout" aria-label="Zoom out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><output id="zoomLevel" aria-label="Zoom level">100%</output><button class="btn secondary small icon-control" id="zin" aria-label="Zoom in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button></div><button class="btn secondary small" id="zfit">Fit network</button><button class="btn secondary small" id="focusToggle" aria-pressed="false">Focus selection</button><button class="btn secondary small" id="networkContext" type="button">Explore two hops</button><button class="btn secondary small" id="networkReset" type="button">Reset network</button><button class="btn secondary small" id="networkWide" type="button" aria-pressed="false">Expand canvas</button></div>
      <p id="networkScopeStatus" class="network-scope-status" role="status"></p><div id="networkEvidence" class="network-evidence"></div><svg id="g" role="group" aria-label="Entity network. Select a node with Enter or Space to see its profile. Use the Expand relationships button or the E key to add its relationships."></svg>
      <div class="legend"><span><i></i>Verified</span><span><i class="inf"></i>Inferred or unverified</span><span><i class="tx"></i>Transactions</span><span><i class="infra"></i>Shared infrastructure</span><span><i class="path-key"></i>Selected path</span><span><i class="alert-key"></i>Open-alert link (current)</span></div><p class="graph-hint">Drag with a mouse to pan. Use the controls or Ctrl/⌘ + scroll to zoom. Select an entity to inspect its evidence; double-click or press E to expand.</p>
    </div>
    <div class="grid investigation-inspector" style="gap:16px">
      <div class="panel profile" id="profile"></div>
      <div class="panel"><h2>Relationships shown</h2>
        <div class="checks">${Object.entries(CATEGORY_LABEL).map(([k, v]) => `<label><input type="checkbox" data-cat="${k}" ${st.f.categories.has(k) ? "checked" : ""}> ${v}</label>`).join("")}
          <label><input type="checkbox" id="vonly"> Verified relationships only</label><label><input type="checkbox" id="infra"> Show shared infrastructure</label></div>
        <div class="field" style="margin-top:12px"><label for="asof">Network as at <b id="asofLabel"></b></label><input class="range" id="asof" type="range" min="0" max="9" step="1" value="9" aria-describedby="asofHint"><span class="hint" id="asofHint">Historical view includes only relationships and transaction rows known by the selected day. Choose one of ten reference dates. Entities already opened remain on the canvas; only eligible relationships are shown.</span></div>
      </div>
      <div class="panel"><details><summary>Visible relationships as a table</summary><div id="graphTable" class="tablewrap"></div></details></div>
      <div class="panel"><h2>How are these connected?</h2>
        <div class="field"><label for="pa">From</label><select id="pa"></select></div><div class="field" style="margin-top:8px"><label for="pb">To</label><select id="pb"></select></div>
        <button class="btn small" id="findPath" style="margin-top:10px">Find shortest path</button><div id="pathOut" class="small" style="margin-top:10px" role="status"></div></div>
      <div class="panel"><h2>Entity resolution review</h2><div id="erq"></div></div>
    </div>
  </div>`;

  const svg = el.querySelector("#g");
  let focusMode=false;
  function updateViewport(){svg.querySelector("#vp")?.setAttribute("transform",`translate(${st.view.x} ${st.view.y}) scale(${st.view.k})`);el.querySelector("#zoomLevel").textContent=`${Math.round(st.view.k*100)}%`;}
  function updateSelection(){const related=new Set([st.selected]);for(const e of st.visibleEdges){if(e.from===st.selected||e.to===st.selected){related.add(e.from);related.add(e.to);}}svg.classList.toggle("focus-selection",focusMode);svg.querySelectorAll(".node").forEach(n=>{const selected=n.dataset.id===st.selected;n.classList.toggle("sel",selected);n.classList.toggle("related",related.has(n.dataset.id));n.setAttribute("aria-pressed",String(selected));});svg.querySelectorAll(".edge").forEach(e=>e.classList.toggle("related",e.dataset.from===st.selected||e.dataset.to===st.selected));el.querySelector("#canvasTitle").textContent=IX.nodes.get(st.selected)?.label||"Entity network";}
  el.querySelector("#focusToggle").onclick=e=>{focusMode=!focusMode;e.currentTarget.setAttribute("aria-pressed",String(focusMode));updateSelection();};
  const dates = ["2019-01-01", "2021-01-01", "2022-04-01", "2024-01-01", "2025-06-01", "2026-06-01", "2026-09-01", "2026-10-01", "2026-11-01", "2026-12-01"];
  const asof = el.querySelector("#asof");
  const asofDate = () => dates[Math.max(0,Math.min(dates.length-1,Math.round(Number(asof.value))))];

  function recompute(relayout = true) {
    el.querySelector("#networkScopeStatus").textContent=(scoped?"Original case / alert entity scope":scopedAlerts.length?"Broader organisation context · outside original case / alert":"Organisation context")+" · "+st.visible.size+" of 72 canvas places used. Evidence remains subject to filters.";
    el.querySelector("#networkContext").disabled=st.visible.size>=72;
    st.f.asOf = asofDate();
    el.querySelector("#asofLabel").textContent = date(st.f.asOf);
    syncRange(asof);
    asof.setAttribute("aria-valuetext", date(st.f.asOf));
    const ids = [...st.visible];
    const vis = new Set(ids);
    st.visibleEdges = [];
    const seen = new Set();
    for (const id of ids) for (const e of neighbours(IX, id, st.f)) if (vis.has(other(e, id)) && !seen.has(e.id)) { seen.add(e.id); st.visibleEdges.push(e); }
    if (relayout) layout(st, ids, st.visibleEdges, st.focal);
    if (st.pathEdges && st.pathEdges.some(e=>!st.visibleEdges.some(v=>v.id===e.id))) {st.pathEdges=null;el.querySelector("#pathOut").textContent="Path cleared because the evidence filters changed.";}
    draw();
    profile(st.selected);
  }
  function draw() {
    st.openAlertIds = new Set(alerts.filter(a=>(ctx.override("alert",a.id).status||a.status)!=="Closed").map(a=>a.id));
    renderSVG(svg, st, IX); updateSelection(); updateViewport();
    const hidden = [...st.visible].reduce((s, id) => s + neighbours(IX, id, st.f).filter((e) => !st.visible.has(other(e, id))).length, 0);
    el.querySelector("#count").textContent = `${st.visible.size} entities · ${st.visibleEdges.length} relationships · ${hidden} further links`;
    el.querySelector("#networkEvidence").innerHTML=evidenceSummary(st.visibleEdges,st.openAlertIds);
    el.querySelector("#graphTable").innerHTML = `<table><thead><tr><th>From</th><th>Relationship</th><th>To</th><th>Source</th></tr></thead><tbody>${st.visibleEdges.map(e=>`<tr><td>${esc(IX.nodes.get(e.from)?.label||e.from)}</td><td>${esc(e.type)}</td><td>${esc(IX.nodes.get(e.to)?.label||e.to)}</td><td>${esc(sentence(e.source))}${relationshipProvenance(e)}</td></tr>`).join("")}</tbody></table>`;
  }
  svg.addEventListener("click",e=>{const n=e.target.closest(".node");if(n)select(n.dataset.id);});
  svg.addEventListener("dblclick",e=>{const n=e.target.closest(".node");if(n){e.preventDefault();expand(n.dataset.id);}});
  svg.addEventListener("keydown",e=>{const n=e.target.closest(".node");if(!n)return;const id=n.dataset.id;if(e.key==="Enter"||e.key===" "){e.preventDefault();select(id);}else if(e.key.toLowerCase()==="e"){e.preventDefault();expand(id);svg.querySelector(`[data-id="${CSS.escape(id)}"]`)?.focus();}});

  function expand(id) {
    const ns = neighbours(IX, id, st.f).map((e) => other(e, id)).filter((n) => !st.visible.has(n));
    const uniq = [...new Set(ns)].sort((a, b) => (IX.nodes.get(b).alerts?.length || 0) - (IX.nodes.get(a).alerts?.length || 0));
    scoped=false;
    const add = uniq.slice(0, Math.min(EXPAND_LIMIT,Math.max(0,72-st.visible.size)));
    add.forEach((n) => { st.visible.add(n); st.parent.set(n, id); });
    recompute();
    ctx.announce(add.length ? `Added ${add.length} related entities${uniq.length > add.length ? `; ${uniq.length - add.length} more remain` : ""}.` : "No further relationships under the current filters.");
    select(id); if(add.length){fit(st,svg.clientWidth,svg.clientHeight);updateViewport();} el.querySelector("#exp")?.focus();
  }
  function select(id) {
    st.selected = id;
    if (!st.pinned.includes(id)) { st.pinned.unshift(id); st.pinned = st.pinned.slice(0, 12); }
    profile(id); paths();
    updateSelection();
  }
  function profile(id) {
    const n = IX.nodes.get(id);
    const rels = neighbours(IX, id, st.f).filter(e=>!scoped||initialIds.has(other(e,id)));
    const groups = {};
    rels.forEach((e) => { (groups[e.category] = groups[e.category] || []).push(e); });
    const linked = (n.alerts || []).map((aid) => alertById[aid]).filter(a=>a && (ctx.override("alert",a.id).status || a.status)!=="Closed");
    el.querySelector("#profile").innerHTML = `
      <div><span class="badge">${esc(TYPE_LABEL[n.type] || n.type)}</span>${n.role ? ` <span class="badge">${esc(n.role.replace("_", " "))}</span>` : ""}${n.shared_infrastructure ? ' <span class="badge">Shared infrastructure</span>' : ""}<h2 style="margin-top:6px">${esc(n.label)}</h2><p class="small">Entity reference: ${esc(n.id)}</p>${n.reg || n.site ? `<p class="small muted">${n.reg ? `Registration ${esc(n.reg.replace(/^REG-/, ""))}` : ""}${n.reg && n.site ? " · " : ""}${n.site ? esc(IX.nodes.get(n.site)?.label || "") : ""}</p>` : ""}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn small" id="exp">Expand relationships</button><button class="btn secondary small" id="focus">Centre here</button></div>
      ${leadSummary(g,id,neighbours(IX,id,st.f).filter(e=>!scoped||st.visible.has(other(e,id))),st.openAlertIds)}
      ${linked.length ? `<div><h3>Current open alerts (not historical)</h3>${linked.map((a) => `<p class="small"><a href="#/alerts/${encodeURIComponent(a.id)}">${esc(a.title)}</a> <span class="muted">${a.result.intervention_priority ? prioWord(a.result.intervention_priority) + " priority" : ""}</span></p>`).join("")}</div>` : ""}
      ${n.records ? `<div><h3>Resolved source records</h3>${n.records.map((x) => `<div class="rel"><span>Supplier record${x.name ? ` “${esc(x.name)}”` : ""} · match ${Math.round(100 * x.confidence)}% · ${esc(x.method)}</span><span class="prov">${esc(x.reasons.join("; "))}</span></div>`).join("")}</div>` : ""}
      <div><h3>Relationships (${rels.length})</h3>${Object.entries(groups).map(([cat, es]) => `<details class="relgroup" ${cat !== "transaction" ? "open" : ""}><summary>${CATEGORY_LABEL[cat]} (${es.length})</summary>${es.slice(0, 30).map((e) => {
        const o = IX.nodes.get(other(e, id));
        const dir = e.from === id ? `${esc(e.type)} → ${esc(o.label)}` : `${esc(o.label)} → ${esc(e.type)}`;
        return `<div class="rel"><span>${dir}${e.count ? ` · ${e.count} × ${money(e.value)}` : ""}</span><span class="prov" title="${esc(e.records.slice(0, 6).join(", "))}">${esc(sentence(e.source))} · since ${date(e.valid_from)} · ${e.verified ? "verified" : "unverified"}${e.method === "probabilistic" ? ` · match ${Math.round(100 * e.confidence)}%` : ""} · ${esc(sourceRecords(e.records.slice(0, 50)))}${(e.record_count || e.records.length) > 50 ? "…" : ""}</span>${relationshipProvenance(e)}</div>`;
      }).join("")}${es.length > 30 ? `<p class="small muted">${es.length - 30} more not listed</p>` : ""}</details>`).join("")}</div>`;
    el.querySelector("#profile").querySelectorAll("[data-network-lead]").forEach(b=>b.onclick=()=>{const next=b.dataset.networkLead;if(st.visible.size>=72&&!st.visible.has(next)){ctx.announce("Canvas limit reached. Reset or open a new entity.");return;}if(!st.visible.has(next)){st.visible.add(next);st.parent.set(next,id);recompute();fit(st,svg.clientWidth,svg.clientHeight);updateViewport();}select(next);});
    el.querySelector("#exp").onclick = () => expand(id);
    el.querySelector("#focus").onclick = () => { const p = st.pos.get(id); const w = svg.clientWidth, h = svg.clientHeight; if (p) st.view = { k: st.view.k, x: w / 2 - p.x * st.view.k, y: h / 2 - p.y * st.view.k }; updateViewport(); };
  }
  function paths() {
    const pins=st.pinned.filter(id=>st.visible.has(id));
    const opts = pins.map((id) => `<option value="${esc(id)}">${esc(IX.nodes.get(id).label)}</option>`).join("");
    const pa = el.querySelector("#pa"), pb = el.querySelector("#pb");
    const a = pa.value, b = pb.value;
    pa.innerHTML = opts; pb.innerHTML = opts;
    pa.value = pins.includes(a) ? a : pins[0] || "";
    pb.value = pins.includes(b) && b !== pa.value ? b : pins[1] || pins[0] || "";
  }
  el.querySelector("#findPath").onclick = () => {
    const a = el.querySelector("#pa").value, b = el.querySelector("#pb").value, out = el.querySelector("#pathOut");
    if (!a || !b || a === b) { st.pathEdges=null;draw();out.textContent = "Select two different entities (any entity you have opened is listed)."; return; }
    const pathGraph=scoped?{nodes:new Map([...IX.nodes].filter(([id])=>initialIds.has(id))),adj:new Map([...IX.adj].filter(([id])=>initialIds.has(id)).map(([id,edges])=>[id,edges.filter(e=>initialIds.has(e.from)&&initialIds.has(e.to))]))}:IX;
    const p = shortestPath(pathGraph, a, b, st.f);
    if (!p) { st.pathEdges = null; out.textContent = "No path within eight relationships under the current filters."; draw(); return; }
    if(!canvasAdmission(st.visible,p.flatMap(e=>[e.from,e.to])).ok){st.pathEdges=null;draw();out.textContent="The complete path exceeds the 72-entity canvas limit. Reset or start a smaller investigation; no partial path was added.";return;}
    p.forEach((e) => [e.from, e.to].forEach((n) => { if (!st.visible.has(n)) { st.visible.add(n); st.parent.set(n, a); } }));
    st.pathEdges = p; recompute(); fit(st,svg.clientWidth,svg.clientHeight);updateViewport();
    out.innerHTML = `<b>${p.length} relationships across ${new Set(p.map((e) => e.source)).size} sources · lowest link confidence ${Math.round(100*Math.min(...p.map(e=>e.confidence ?? 0)))}%</b><p class="muted">A shortest eligible path is a lead, not proof of collusion. Review each link and source.</p><ol style="padding-left:18px;margin:8px 0 0">${p.map((e) => `<li>${esc(IX.nodes.get(e.from).label)} <i>${esc(e.type)}</i> ${esc(IX.nodes.get(e.to).label)}<br><span class="muted" title="${esc(e.records.slice(0, 6).join(", "))}">${esc(sentence(e.source))} · since ${date(e.valid_from)} · ${esc(sourceRecords(e.records.slice(0, 50)))}</span>${relationshipProvenance(e)}</li>`).join("")}</ol>`;
    ctx.announce(`Path found with ${p.length} relationships.`);
  };
  const erq = g.entity_resolution.queue;
  const drawEr = () => {
    el.querySelector("#erq").innerHTML = erq.length ? erq.map((x) => {
      const o = ctx.override("er", x.record);
      return `<div class="rel"><span>Supplier record <b>“${esc(x.name || "unnamed")}”</b> may be ${esc(IX.nodes.get(x.org)?.label || "an existing supplier")} · match ${Math.round(100 * x.confidence)}%</span><span class="prov">${esc(x.reasons.join("; "))}. Below the 90% automated match floor. Review decisions are recorded for mapping review; this demonstration does not merge entities or recalculate evidence.</span>
      ${o.decision ? `<span class="chip ok">${esc(o.decision)} by ${esc(ctx.analysts[o.by])}</span><p class="small">Mapping application remains pending. Recorded review does not alter the source graph.</p>` : `<div class="field" style="margin-top:8px"><label for="er-${esc(x.record)}">Reason for your decision</label><textarea id="er-${esc(x.record)}" rows="2" aria-describedby="erh-${esc(x.record)}"></textarea><span class="hint" id="erh-${esc(x.record)}">At least 20 characters.</span></div><span style="display:flex;gap:6px;margin-top:6px"><button class="btn small" data-er="Confirmed for mapping review" data-rec="${esc(x.record)}">Record same-party review</button><button class="btn secondary small" data-er="Keep separate" data-rec="${esc(x.record)}">Keep separate</button></span>`}</div>`;
    }).join("") : '<p class="small muted">No matches awaiting review.</p>';
    el.querySelectorAll("[data-er]").forEach((b) => b.onclick = () => {
      const box = el.querySelector(`#er-${CSS.escape(b.dataset.rec)}`), why = box.value;
      if (why.trim().length < 20) { box.setAttribute("aria-invalid", "true"); box.focus(); ctx.announce("A reason of at least 20 characters is required."); return; }
      ctx.setOverride("er", b.dataset.rec, { decision: b.dataset.er, by: ctx.role });
      ctx.record({ object: b.dataset.rec, action: `Entity match review: ${b.dataset.er.toLowerCase()}`, code: "ER-REVIEW", rationale: why.trim() });
      drawEr();
    });
  };
  drawEr();

  function clearFilteredPath(){if(st.pathEdges){st.pathEdges=null;el.querySelector("#pathOut").textContent="Path cleared because evidence filters changed. Trace it again to review the current source records.";}}
  el.querySelectorAll("[data-cat]").forEach((c) => c.onchange = () => { c.checked ? st.f.categories.add(c.dataset.cat) : st.f.categories.delete(c.dataset.cat); clearFilteredPath();recompute(); });
  el.querySelector("#vonly").onchange = (e) => { st.f.verifiedOnly = e.target.checked; clearFilteredPath();recompute(); };
  el.querySelector("#infra").onchange = (e) => { st.f.showInfra = e.target.checked; clearFilteredPath();recompute(); };
  asof.oninput = () => {clearFilteredPath();recompute(false);};
  el.querySelector("#zin").onclick = () => zoom(1.2);
  el.querySelector("#zout").onclick = () => zoom(1 / 1.2);
  el.querySelector("#zfit").onclick = () => { fit(st, svg.clientWidth, svg.clientHeight); updateViewport(); };
  function zoom(f, cx = svg.clientWidth / 2, cy = svg.clientHeight / 2) {
    st.view=zoomViewport(st.view,f,cx,cy);updateViewport();
  }
  svg.addEventListener("wheel", (e) => { if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  let drag = null;
  svg.addEventListener("pointerdown", (e) => { if (e.target.closest(".node")||e.button!==0||e.pointerType==="touch") return; drag = { x: e.clientX, y: e.clientY, vx: st.view.x, vy: st.view.y }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", (e) => { if (!drag) return; st.view.x = drag.vx + e.clientX - drag.x; st.view.y = drag.vy + e.clientY - drag.y; svg.querySelector("#vp")?.setAttribute("transform", `translate(${st.view.x} ${st.view.y}) scale(${st.view.k})`); });
  svg.addEventListener("pointerup", () => { drag = null; });
  svg.addEventListener("pointercancel", () => { drag = null; });

  const list = el.querySelector("#entityList");
  list.innerHTML = [...IX.nodes.values()].filter((n) => ["organisation", "person", "bank_account"].includes(n.type)).slice(0, 900).map((n) => `<option value="${esc(n.label)}">${esc(TYPE_LABEL[n.type] || n.type)}</option>`).join("");
  const searchResults=document.createElement("section");searchResults.className="panel entity-search-results";searchResults.hidden=true;searchResults.setAttribute("aria-label","Entity search results");el.querySelector("#search").after(searchResults);
  function openSearchHit(hit){
    searchResults.hidden=true;scoped=false;
    if(!st.visible.has(hit.id)){st.visible=new Set([hit.id]);st.parent=new Map();st.pos=new Map([[hit.id,{x:0,y:0}]]);st.focal=hit.id;st.selected=hit.id;}
    st.pathEdges=null;el.querySelector("#pathOut").textContent="";recompute();select(hit.id);fit(st,svg.clientWidth,svg.clientHeight);updateViewport();el.querySelector("#exp")?.focus();ctx.announce(`${hit.label} opened. Review the stable entity reference before investigating.`);
  }
  el.querySelector("#search").onsubmit=e=>{
    e.preventDefault();const query=el.querySelector("#q").value.trim().toLowerCase();if(!query){ctx.toast("Enter an entity name or reference.");return;}
    const exact=[...IX.nodes.values()].filter(n=>n.id.toLowerCase()===query||n.label.toLowerCase()===query),hits=exact.length?exact:[...IX.nodes.values()].filter(n=>n.label.toLowerCase().includes(query));
    if(hits.length===1){openSearchHit(hits[0]);return;}
    searchResults.hidden=false;searchResults.innerHTML=`<h2>${hits.length} matching entities</h2><p>Choose the intended entity using its reference and context.${hits.length>50?" Showing the first 50; narrow the search for further matches.":""}</p>`+hits.slice(0,50).map(n=>`<button class="network-lead" type="button" data-search-entity="${esc(n.id)}"><span><b>${esc(n.label)}</b><small>${esc(n.id)} · ${esc(TYPE_LABEL[n.type]||n.type)}${n.site?" · "+esc(IX.nodes.get(n.site)?.label||n.site):""}</small></span></button>`).join("");
    searchResults.querySelectorAll("[data-search-entity]").forEach(b=>b.onclick=()=>openSearchHit(IX.nodes.get(b.dataset.searchEntity)));searchResults.querySelector("button")?.focus();ctx.announce(`${hits.length} entities match. Choose a result; none was selected automatically.`);
  };

  recompute();
  select(seed);
  function expandContext(limit=42){
    const eligibleEdges=[...IX.nodes.keys()].flatMap(id=>neighbours(IX,id,st.f));
    const unique=[...new Map(eligibleEdges.map(e=>[e.id,e])).values()];
    const context=evidenceNeighbourhood({nodes:g.nodes,edges:unique},[...st.visible],{hops:2,limit});
    st.visible=context.scope;for(const [id,parent] of context.parents)st.parent.set(id,parent);
    recompute();fit(st,svg.clientWidth,svg.clientHeight);updateViewport();
  }
  el.querySelector("#networkContext").onclick=()=>{scoped=false;st.pathEdges=null;el.querySelector("#pathOut").textContent="";expandContext(72);ctx.announce("Expanded source-backed context under the current filters.");};
  el.querySelector("#networkReset").onclick=()=>{scoped=Boolean(scopedAlerts.length);st.visible=new Set(initialIds);st.pinned=[];st.selected=seed;st.focal=seed;st.parent=new Map();st.pos=new Map([[seed,{x:0,y:0}]]);st.pathEdges=null;el.querySelector("#pathOut").textContent="";if(!scoped)expandContext();else{recompute();fit(st,svg.clientWidth,svg.clientHeight);updateViewport();}select(seed);};
  el.querySelector("#networkWide").onclick=e=>{const wide=e.currentTarget.getAttribute("aria-pressed")!=="true";e.currentTarget.setAttribute("aria-pressed",String(wide));e.currentTarget.textContent=wide?"Standard canvas":"Expand canvas";el.querySelector(".investigate").classList.toggle("network-wide",wide);requestAnimationFrame(()=>{fit(st,svg.clientWidth,svg.clientHeight);updateViewport();});};
  if (!scoped) expandContext();
  requestAnimationFrame(()=>{if(svg.isConnected){fit(st,svg.clientWidth,svg.clientHeight);updateViewport();}});
  let lastW=svg.clientWidth,lastH=svg.clientHeight;
  const resize=new ResizeObserver(()=>{if(!svg.isConnected)return;const w=svg.clientWidth,h=svg.clientHeight;if(w!==lastW||h!==lastH){lastW=w;lastH=h;fit(st,w,h);updateViewport();}});resize.observe(svg);
  return {cleanup:()=>resize.disconnect()};
}
