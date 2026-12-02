import {contentRevision,revisionMismatch} from "../lib/revision.js";
import { esc, money, date, REC, FAMILY, CONDITION, PROFILE, KIND, FINDING, label, plain, prioChip, riskText, sentence, tokenWord } from "../lib/format.js";
import { indexGraph, layout, renderSVG, fit } from "../lib/graph.js";
import { contributions } from "./alerts.js";
import { recordVisibleAtStage, sourceReplayCondition, scenarioNodeType } from "../lib/presentation.js";

import {DISCIPLINES,VALIDATION_TIERS,ENTERPRISE_CONTROLS,disciplineFor,validationTier,filterScenarios,filterControls} from "../lib/risk-catalogue.js";
import {cataloguePage} from "../lib/catalogue.js";

const STAGES = ["Source context", "Connect entities", "Corroborate", "Decision"];
const STAGE_FAMILIES = [["primary", "recurrence"], ["graph"], ["internal", "independent"], []];

export async function render(el, r, ctx) {
  const lib = await ctx.load("library/index.json");
  const envs = [...new Set(lib.scenarios.map((s) => s.sector))];
  const id = r.arg && lib.scenarios.find((s) => s.id === r.arg) ? r.arg : ctx.organisation.defaultScenario;
  if(r.arg&&!lib.scenarios.some(s=>s.id===r.arg)){el.innerHTML=`<div class="panel"><h1>Scenario not found</h1><p>No specification matches ${esc(r.arg)}. No substitute scenario has been opened.</p><a href="#/library">Return to scenario library</a></div>`;return;}
  const spec = lib.scenarios.find((s) => s.id === id);
  const tiers=Object.fromEntries(VALIDATION_TIERS.map(t=>[t.id,t.name]));
  const orgNames={meridian:"Meridian Consumer Group",asterline:"Asterline Assurance"};
  let page=0;
  el.innerHTML = `
  <div class="view-head"><div><h1>Scenario library</h1><p>Explore risk disciplines across operating environments. Reference specifications and configured enterprise controls are separate; neither represents independently validated production capability.</p></div></div>
  <section class="panel catalogue-overview"><div class="section-line"><div><span class="eyebrow">Risk intelligence catalogue</span><h2>Eight risk disciplines</h2></div><span class="small muted">${lib.scenarios.length} specifications · ${envs.length} environments</span></div><div class="catalogue-disciplines">${DISCIPLINES.map(d=>`<button type="button" class="discipline-tile" data-discipline="${d.id}" aria-pressed="false"><span>${esc(d.name)}</span><strong>${filterScenarios(lib.scenarios,{discipline:d.id}).length}</strong></button>`).join("")}</div><p class="small muted">54 reference-evidence tested · 4 workspace-exercised · 8 specification only. All remain subject to client validation.</p></section>
  <div class="libgrid">
    <div class="panel catalogue-filter"><div class="field"><label for="discipline">Risk discipline</label><select id="discipline"><option value="">All disciplines</option>${DISCIPLINES.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join("")}</select></div><div class="field"><label for="env">Operating environment</label><select id="env"><option value="">All</option>${envs.map((e) => `<option ${e === (r.arg ? spec.sector : "") ? "selected" : ""}>${esc(e)}</option>`).join("")}</select></div>
      <div class="field"><label for="maturity">Validation maturity</label><select id="maturity"><option value="">All maturity levels</option>${VALIDATION_TIERS.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select></div><div class="field"><label for="scenarioSearch">Find a scenario</label><input type="search" id="scenarioSearch" placeholder="Search name or process"></div><p class="small muted" id="scenarioCount" role="status" style="margin-top:8px"></p><nav class="liblist" id="list" aria-label="Scenarios"></nav><div class="catalogue-pagination" id="scenarioPages"><button class="btn secondary small" id="scenarioPrev">Previous</button><span class="small muted" id="scenarioPage"></span><button class="btn secondary small" id="scenarioNext">Next</button></div><button class="btn secondary small" id="clearCatalogue">Clear filters</button></div>
    <div class="grid" id="detail" style="gap:16px"></div>
  </div><details class="panel configured-catalogue"><summary><strong>Configured enterprise controls</strong><span class="small muted">14 retail and insurance configurations, including five linked reference specifications. Not 14 additional validated scenarios.</span></summary><div id="configuredControls"></div></details>`;
  const q=id=>el.querySelector(id),list=q("#list");
  if(r.query.get("discipline")&&DISCIPLINES.some(d=>d.id===r.query.get("discipline")))q("#discipline").value=r.query.get("discipline");
  if(r.query.get("sector")!==null&&(r.query.get("sector")===""||envs.includes(r.query.get("sector"))))q("#env").value=r.query.get("sector");
  if(r.query.get("maturity")&&VALIDATION_TIERS.some(t=>t.id===r.query.get("maturity")))q("#maturity").value=r.query.get("maturity");
  if(r.query.get("q"))q("#scenarioSearch").value=r.query.get("q");
  const filters=()=>({discipline:q("#discipline").value,sector:q("#env").value,maturity:q("#maturity").value,query:q("#scenarioSearch").value});
  const drawList=()=>{
    const selection=filters(),matches=filterScenarios(lib.scenarios,selection),paged=cataloguePage(matches,page);page=paged.page;
    q("#scenarioCount").textContent=matches.length+" of "+lib.scenarios.length+" specifications";
    q("#scenarioPages").hidden=paged.pages<=1;q("#scenarioPrev").disabled=page===0;q("#scenarioNext").disabled=page===paged.pages-1;q("#scenarioPage").textContent=(page+1)+" / "+paged.pages;
    list.innerHTML=paged.rows.map(s=>{const p=new URLSearchParams({discipline:selection.discipline,sector:selection.sector,maturity:selection.maturity,q:selection.query});return `<a href="#/library/${s.id}?${p}" ${s.id===id?'aria-current="true"':""}><span class="id">${esc(disciplineFor(s.id)?.name||"")} · ${esc(s.sector)}</span><span>${esc(s.name)}</span><span class="small muted">${esc(tiers[validationTier(s)])}</span></a>`;}).join("")||'<p class="empty">No matching specifications.</p>';
    el.querySelectorAll("[data-discipline]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.discipline===selection.discipline)));
    const controls=filterControls(ENTERPRISE_CONTROLS,selection);
    q("#configuredControls").innerHTML='<p class="small muted">The discipline, environment and search filters also apply here. Reference maturity filters apply only to specifications.</p><div class="catalogue-control-grid">'+controls.map(c=>`<a class="insurance-control" href="/fi-demo/workspace.html?org=${c.org}#/alerts?rule=${c.key}"><span class="eyebrow">${esc(orgNames[c.org])}</span><strong>${esc(c.name)}</strong><span class="small muted">${esc(c.maturity)}</span><span class="small">${c.reference?"Related reference: "+esc(c.reference):"Separate operating control"} · Open review queue →</span></a>`).join("")+'</div>'+(controls.length?'':'<p class="empty">No configured controls match.</p>');
  };
  const reset=()=>{page=0;drawList();};
  for(const id of ["#discipline","#env","#maturity"])q(id).onchange=reset;
  q("#scenarioSearch").oninput=reset;q("#scenarioPrev").onclick=()=>{page--;drawList();};q("#scenarioNext").onclick=()=>{page++;drawList();};
  q("#clearCatalogue").onclick=()=>{for(const id of ["#discipline","#env","#maturity","#scenarioSearch"])q(id).value="";reset();};
  el.querySelectorAll("[data-discipline]").forEach(b=>b.onclick=()=>{q("#discipline").value=q("#discipline").value===b.dataset.discipline?"":b.dataset.discipline;reset();});
  const matching=filterScenarios(lib.scenarios,filters()),selectedIndex=matching.findIndex(s=>s.id===id);if(selectedIndex>=0)page=Math.floor(selectedIndex/6);drawList();
  const det = el.querySelector("#detail");
  const head = `<div class="panel"><p class="eyebrow">${esc(disciplineFor(spec.id)?.name||"")} · ${esc(spec.sector)} · ${esc(spec.process)}</p><h2 style="font-size:1.375rem;margin:6px 0 8px">${esc(spec.name)}</h2><p>${esc(spec.hypothesis || "")}</p>
    <dl class="kv" style="margin-top:12px"><dt>Measure</dt><dd>${esc(spec.metric)} (${esc(spec.unit)})</dd><dt>Relationship that matters</dt><dd>${esc(sentence(plain(spec.link_key)))} shared between ${esc(plain(spec.entity_type))} records</dd><dt>Independent evidence</dt><dd>${esc(spec.independent_source)}</dd><dt>Legitimate explanations</dt><dd>${esc(spec.lookalikes)}</dd><dt>Accountable owner</dt><dd>${esc(spec.owner)}: ${esc(spec.reviewer_action)}</dd>
    <dt>Detection policy</dt><dd>${esc(label(PROFILE, spec.policy.profile))} · weights ${Object.entries(spec.policy.weights).map(([k, v]) => `${FAMILY[k]} ${v}`).join(", ")} · urgent at ${spec.policy.urgent_threshold}</dd><dt>Status</dt><dd>${esc(spec.maturity)}</dd></dl></div>`;
  if (!spec.conditions) {
    const viaOrg = ["PRC-006", "HR-001", "PRC-007", "FIN-008"].includes(spec.id);
    det.innerHTML = head + `<div class="panel small revision"><details><summary>Evidence and policy revision identifiers</summary><p>Dataset SHA-256: ${esc(datasetRevision)}</p><p>Reference policy SHA-256: ${esc(referenceRevision)}</p><p>These content fingerprints identify the supplied fixture and policy; they are not signatures or production validation.</p></details></div>` + `<div class="panel"><h2>Testing</h2><p>${viaOrg ? `Exercised end-to-end in the Northvale workspace. <a href="/fi-demo/workspace.html?org=northvale#/alerts">See the Northvale alert queue</a>.` : "Specification only. This scenario has not yet completed reference testing; it is not a validated detection capability."}</p></div>`;
    return;
  }
  const doc = await ctx.load(`library/${id}.json`);
  const conds = doc.conditions;
  const [datasetRevision,referenceRevision,...sourceHashes]=await Promise.all([contentRevision(doc),contentRevision(spec.policy),...(doc.source_table||[]).map(x=>contentRevision(x.policy))]);
  const sourceRevisions=Object.fromEntries((doc.source_table||[]).map((x,i)=>[x.condition,sourceHashes[i]]));
  const requestedExercise=r.query.get("exercise")??sourceReplayCondition(r.query.get("condition")||"corroborated")??"";
  const mismatch=revisionMismatch(r.query,{dataset:datasetRevision,policy:referenceRevision,exercise_policy:sourceRevisions[requestedExercise]||""});
  if(mismatch){el.innerHTML=`<div class="panel"><h1>Requested evidence revision unavailable</h1><p>The saved ${esc(mismatch)} revision does not match the records available in this deployment. No replacement result has been calculated.</p><p>Requested revision: ${esc(r.query.get(mismatch))}</p><a href="#/library/${esc(id)}">Open the current reference explicitly</a></div>`;return;}

  let ci = conds.findIndex((c) => c.condition === (r.query.get("condition") || "corroborated"));
  if (ci < 0) ci = 0;
  let stage=Math.min(3,Math.max(0,Number(r.query.get("stage")??3)||0));
  let sourceSelection=r.query.get("exercise")??sourceReplayCondition(conds[ci].condition)??"";
  function persistView(){const q=new URLSearchParams(r.query);q.set("condition",conds[ci].condition);q.set("stage",String(stage));q.set("exercise",sourceSelection);q.set("dataset",datasetRevision);q.set("policy",referenceRevision);q.set("exercise_policy",sourceRevisions[sourceSelection]||"");history.replaceState(null,"",location.pathname+location.search+"#/library/"+id+"?"+q.toString());}
  det.innerHTML = head + `<div class="panel small revision"><details><summary>Evidence and policy revision identifiers</summary><p>Dataset SHA-256: ${esc(datasetRevision)}</p><p>Reference policy SHA-256: ${esc(referenceRevision)}</p><p>These content fingerprints identify the supplied fixture and policy; they are not signatures or production validation.</p></details></div>` + `
    <div class="panel"><div class="filters" style="margin-bottom:12px"><div class="field" style="min-width:300px"><label for="cond">Evidence condition</label><select id="cond">${conds.map((c, i) => `<option value="${i}" ${i === ci ? "selected" : ""}>${esc(label(CONDITION, c.condition))}</option>`).join("")}</select></div>
      <div class="stages" role="group" aria-label="Replay stage">${STAGES.map((s, i) => `<button type="button" data-stage="${i}">${i + 1} · ${s}</button>`).join("")}</div><button class="btn secondary small" id="play" type="button">Replay</button></div>
      <div id="out"></div></div>
    <div class="grid g2"><div class="canvas replay-canvas"><svg id="lg" style="height:360px" role="img" aria-label="Entities and relationships for this condition"></svg><div id="replayLinks" class="replay-links"></div></div><div class="panel" id="ev"></div></div>
    ${doc.source_table ? `<div class="panel" id="src"></div>` : ""}`;
  const drawCond = () => {
    const c = conds[ci], res = c.result;persistView();
    el.querySelectorAll("[data-stage]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.stage === stage)));
    const shown = new Set(STAGE_FAMILIES.slice(0, stage + 1).flat());
    const partial = { ...res, contributions: res.contributions.filter(x => shown.has(x.family) || stage === 3) };
    det.querySelector("#out").innerHTML = (stage === 3
      ? `<div class="route"><b>${esc(label(REC, res.recommendation))}</b>${prioChip(res.intervention_priority)}<span class="small">Review-support points ${riskText(res.fraud_risk)} · evidence sufficiency ${esc(res.evidence_confidence_band)} · materiality ${esc(res.materiality)} (${money(res.exposure_zar)})${res.entity_resolution_confidence !== null ? ` · entity match ${Math.round(100 * res.entity_resolution_confidence)}%` : ""}</span></div>`
      : `<p class="small muted">Stage ${stage + 1} of 4: ${STAGES[stage]}. Later evidence has not yet been considered.</p>`) + `<div style="margin-top:12px">${contributions(partial, lib.reasons)}</div>${!res.signals.primary?`<p class="callout">Primary comparison not established. Supporting evidence contributes ${res.supporting_points??0} points, but cannot by itself create an eligible scenario alert. The gate determines the decision.</p>`:""}`;
    const counted = new Set(Object.entries(res.signals).filter(([k, v]) => v && shown.has(k)).flatMap(([k]) => res.trace[k]));
    const supp = Object.fromEntries(res.suppressed.map((s) => [s.id, s.code]));
    det.querySelector("#ev").innerHTML = `<h2>Evidence trail</h2><div class="tablewrap"><table><thead><tr><th scope="col">#</th><th scope="col">Evidence</th><th scope="col">Source</th><th scope="col">Value</th><th scope="col">Status and source trace</th></tr></thead><tbody>${c.records.filter((x) => x.kind !== "context" && recordVisibleAtStage(x.kind,stage)).map((x, i) => `<tr><td>${i + 1}</td><td>${esc(label(KIND, x.kind))}</td><td>${esc(sentence(x.source))}</td><td>${esc(x.value ?? (x.finding ? label(FINDING, x.finding) : plain(x.relation ?? "")))}</td><td>${counted.has(x.id) ? '<span class="chip ok">Counted</span>' : supp[x.id] ? `<span class="chip p1" title="${esc(lib.reasons[supp[x.id]])}">Excluded</span>` : '<span class="chip">Not used</span>'}<details><summary>Source identifiers and timing</summary><p>${esc(x.id)} · ${esc((x.lineage||[]).join(', '))}</p><p>Event: ${esc(x.event_at||'Not supplied')}<br>Available: ${esc(x.available_at||'Not supplied')}<br>Ingested: ${esc(x.ingested_at||'Not supplied')}</p></details></td></tr>`).join("")}</tbody></table></div>`;
    // Entity-only graph for this condition.
    const nodes = c.graph.nodes.map((n) => ({ id: n.id, label: n.id.endsWith("-TOKEN") ? `Shared ${plain(n.type)}` : n.label, type: scenarioNodeType(n) }));
    const edges = c.graph.edges.map((e, i) => ({ ...e, id: `e${i}`, type: plain(e.relation), source: e.source || "", valid_from: (e.observed_at || "").slice(0, 10), method: e.match_confidence < 0.9 ? "probabilistic" : "deterministic", shared_infrastructure: e.token_class === "known_shared_infrastructure" }));
    const ix = indexGraph({ nodes, edges });
    const showEdges = edges.filter((e) => stage >= 1 || e.kind === "context");
    const visibleNodes = stage >= 1 ? nodes : nodes.filter(n=>n.id===c.focal||showEdges.some(e=>e.from===n.id||e.to===n.id));
    const st = { interactive: false, visible: new Set(visibleNodes.map((n) => n.id)), pos: new Map(), parent: new Map(), view: { x: 0, y: 0, k: 1 }, focal: c.focal, selected: null, pathEdges: null, visibleEdges: showEdges };
    layout(st, [...st.visible], showEdges, c.focal);
    const svg = det.querySelector("#lg");
    fit(st, svg.clientWidth || 520, 360); renderSVG(svg, st, ix);
    det.querySelector("#replayLinks").innerHTML = `<details><summary>Relationships in this stage (${showEdges.length})</summary><ul class="small">${showEdges.map(e=>`<li>${esc(ix.nodes.get(e.from)?.label)} · ${esc(e.type)} · ${esc(ix.nodes.get(e.to)?.label)} <span class="muted">(${esc(e.source)})</span></li>`).join("") || "<li>No relationships displayed.</li>"}</ul></details>`;
    if (doc.source_table) { if (stage === 3) drawSource(sourceSelection); else det.querySelector("#src").innerHTML = '<p class="muted small">Source-table replay is available after the decision stage.</p>'; }
  };
  const drawSource = (sourceCondition = sourceSelection) => {
    sourceSelection=sourceCondition;persistView();
    const st = doc.source_table.find(s=>s.condition===sourceCondition);
    const selector = `<h2>Source-table replay</h2><p class="sub">A separate, worked calculation from source records. Its evidence and outcome are specific to the exercise selected here.</p><div class="field" style="margin-bottom:18px"><label for="sourceExercise">Source-table exercise</label><select id="sourceExercise"><option value="">Choose an exercise</option>${doc.source_table.map(s=>`<option value="${esc(s.condition)}" ${s.condition===sourceCondition?"selected":""}>${esc(label(CONDITION,s.condition))}</option>`).join("")}</select></div>`;
    const bindSelector = () => { det.querySelector("#sourceExercise").onchange = e=>{drawSource(e.target.value);det.querySelector("#sourceExercise").focus();}; };
    if (!st) {
      det.querySelector("#src").innerHTML = selector + '<p class="muted small">Choose one of the available source-table exercises. The reference evidence condition above remains unchanged.</p>';
      bindSelector(); return;
    }
    const tables = Object.entries(st.tables);
    det.querySelector("#src").innerHTML = selector + `<h3 style="margin-bottom:12px">${esc(label(CONDITION, st.condition))}</h3><dl class="kv"><dt>Source replay policy</dt><dd>${esc(st.policy.policy_id)} · content ${esc(sourceRevisions[sourceCondition].slice(0,12))} · primary ${st.policy.weights.primary}, recurrence ${st.policy.weights.recurrence}, relationship ${st.policy.weights.graph}, internal ${st.policy.weights.internal}, independent ${st.policy.weights.independent}</dd><dt>Reference specification policy</dt><dd>${esc(spec.policy.policy_id||spec.id)} · content ${esc(referenceRevision.slice(0,12))} · weights shown above apply only to the reference conditions.</dd><dt>Exact source policy fingerprint</dt><dd class="revision">${esc(sourceRevisions[sourceCondition])}</dd><dt>Measure and tolerance</dt><dd>${esc(st.policy.unit)} · ${esc(st.policy.tolerance)}</dd></dl>
      <div class="grid g2"><div><ol class="small" style="padding-left:18px">${st.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <div class="route" style="margin-top:12px"><b>${esc(label(REC, st.result.recommendation))}</b>${prioChip(st.result.intervention_priority)}<span class="small">Review-support points ${riskText(st.result.fraud_risk)} · ${esc(st.result.materiality)} (${money(st.result.exposure_zar)})</span></div>
        <div style="margin-top:12px">${contributions(st.result, lib.reasons)}</div></div>
      <div><div class="field"><label for="tsel">Source table</label><select id="tsel">${tables.map(([k, v]) => `<option value="${esc(k)}">${esc(sentence(k.replace(/_/g, " ")))} (${v.length})</option>`).join("")}</select></div><div class="tablewrap" id="tbody" style="margin-top:8px"></div></div></div>`;
    const showT = () => {
      const rows = st.tables[det.querySelector("#tsel").value] || [];
      const cols = [...new Set(rows.flatMap((x) => Object.keys(x)))];
      det.querySelector("#tbody").innerHTML = rows.length ? `<table><thead><tr>${cols.map((k) => `<th>${esc(k.replace(/_/g, " "))}</th>`).join("")}</tr></thead><tbody>${rows.map((x) => `<tr>${cols.map((k) => `<td>${esc(k.endsWith("_at") ? String(x[k]??"Not supplied") : tokenWord(x[k]))}</td>`).join("")}</tr>`).join("")}</tbody></table>` : '<p class="empty">This table was not supplied for this condition.</p>';
    };
    det.querySelector("#tsel").onchange = showT; showT(); bindSelector();
  };
  let timer = null;
  det.querySelector("#cond").onchange = (e) => { clearInterval(timer); ci = +e.target.value; stage = 3; sourceSelection=sourceReplayCondition(conds[ci].condition)||"";drawCond(); };
  det.querySelectorAll("[data-stage]").forEach((b) => b.onclick = () => { clearInterval(timer); stage = +b.dataset.stage; drawCond(); });
  det.querySelector("#play").onclick = () => {
    clearInterval(timer); if (matchMedia("(prefers-reduced-motion: reduce)").matches) { stage = 3; drawCond(); return; } stage = 0; drawCond();
    timer = setInterval(() => { stage++; drawCond(); if (stage >= 3) clearInterval(timer); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 10 : 1100);
  };
  drawCond();
  return { cleanup: () => clearInterval(timer) };
}
