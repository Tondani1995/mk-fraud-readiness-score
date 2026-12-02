import {reviewForm,bindReview,decisionHistory} from "../lib/review-workflow.js";
import { esc, money, date, REC, label, prioChip, prioWord, sourceRecords } from "../lib/format.js";
import { dedupedExposure } from "../lib/reconcile.js";

const CODES = {
  analyst: { "NOTE-FINDING": "Record a finding", "EVID-EXTERNAL": "Request external verification", "EVID-INTERNAL": "Request internal records", "PROPOSE-HOLD": "Propose a consequential action", "PROPOSE-CLOSE": "Propose closure with disposition" },
  supervisor: { "APPROVE-ACTION": "Approve the proposed action", "REJECT-ACTION": "Return the proposal with reasons", "REQUEST-MORE": "Request more evidence before deciding" },
};
const DISPOSITIONS = ["Confirmed concern: refer for investigation", "Legitimate exception", "Data or process error", "Insufficient evidence", "Duplicate of another case"];

export async function render(el, r, ctx) {
  const [{ cases }, { alerts }] = await Promise.all([ctx.load("org/cases.json"), ctx.load("org/alerts.json")]);
  if (r.arg) return detail(el, cases.find((c) => c.id === r.arg), alerts, ctx);
  el.innerHTML = `<div class="view-head"><div><h1>Cases</h1><p>Linked alerts, the working hypothesis, and every decision with its owner, reason and time.</p></div></div>
  <div class="tablewrap"><table><thead><tr><th>Case</th><th>Status</th><th>Owner</th><th class="num">Alerts</th><th class="num">Exposure (deduplicated)</th><th>Opened</th></tr></thead><tbody>
  ${cases.map((c) => { const st = ctx.override("case", c.id).status || c.status; const ex = dedupedExposure(alerts.filter((a) => c.alerts.includes(a.id))); return `<tr class="clickable" data-id="${c.id}"><td class="wrap"><a href="#/cases/${c.id}">${esc(c.title)}</a></td><td>${esc(st)}</td><td>${esc(ctx.analysts[ctx.override("case",c.id).owner||c.owner])}</td><td class="num">${c.alerts.length}</td><td class="num">${money(ex.total)}</td><td>${date(c.opened)}</td></tr>`; }).join("")}
  </tbody></table></div>`;
  el.querySelectorAll("tr[data-id]").forEach((tr) => tr.addEventListener("click", (e) => { if (e.target.tagName !== "A") ctx.go(`#/cases/${tr.dataset.id}`); }));
}

function detail(el, c, alerts, ctx) {
  if (!c) { el.innerHTML = '<div class="panel empty">Case not found. <a href="#/cases">All cases</a></div>'; return; }
  const linked = alerts.filter((a) => c.alerts.includes(a.id));
  const ex = dedupedExposure(linked);
  const o = ctx.override("case", c.id);
  const proposal = o.proposal || c.proposed_action;
  const status = o.status || c.status;
  const mine = ctx.audit.filter((x) => x.object === c.id);
  const unresolved=linked.filter(a=>(ctx.override("alert",a.id).status||a.status)!=="Closed");
  const sup = ctx.isSupervisor();
  const codes = sup ? CODES.supervisor : CODES.analyst;
  const events = [...linked.flatMap((a) => a.timeline.map((t) => ({ ...t, alert: a.scenario }))), ...c.history.map((h) => ({ date: h.at.slice(0, 10), text: `${h.by === "System" ? "System" : ctx.analysts[h.by]}: ${h.action}`, rows: [] })), ...mine.map((m) => ({ date: m.at.slice(0, 10), text: `${ctx.analysts[m.by]}: ${m.action}. ${m.rationale}`, rows: [] }))]
    .sort((a, b) => a.date.localeCompare(b.date));
  el.innerHTML = `
  <div class="view-head"><div><p class="small"><a href="#/cases">Cases</a></p><h1>${esc(c.title)}</h1><p>Owner ${esc(ctx.analysts[ctx.override("case",c.id).owner||c.owner])} · supervisor ${esc(ctx.analysts[c.supervisor])} · opened ${date(c.opened)}</p></div>
    <span class="chip ${status.startsWith("Pending") ? "p2" : "sage"}">${esc(status)}</span></div>
  <div class="grid g4">
    <div class="panel kpi"><span class="l">Linked alerts</span><span class="v">${linked.length}</span><span class="n">${[...new Set(linked.map((a) => a.scenario_id))].length} scenarios</span></div>
    <div class="panel kpi"><span class="l">Exposure, deduplicated</span><span class="v">${money(ex.total)}</span><span class="n">${ex.rows} transactions; summing alerts gives ${money(ex.naive)}</span></div>
    <div class="panel kpi"><span class="l">Highest priority</span><span class="v">${prioWord(linked.map((a) => a.result.intervention_priority).filter(Boolean).sort()[0])}</span><span class="n">Across linked alerts</span></div>
    <div class="panel kpi"><span class="l">Entities involved</span><span class="v">${new Set(linked.flatMap((a) => a.entities)).size}</span><span class="n">${linked.length ? `<a href="#/investigate?case=${encodeURIComponent(c.id)}">Open case network</a>` : "No linked alerts"}</span></div>
  </div>
  <div class="grid g-main">
    <div class="panel"><h2>Working hypothesis</h2><p>${esc(c.hypothesis)}</p>
      <h3 style="margin-top:16px">Proposed action</h3><div class="callout ${proposal.status.startsWith("Awaiting") ? "warn" : ""}"><p>${esc(proposal.text)}</p><p class="small muted" style="margin-top:6px">Proposed by ${esc(ctx.analysts[proposal.proposed_by])} · ${esc(proposal.requires)} · <b>${esc(proposal.status)}</b></p></div>
      <h3 style="margin-top:16px">Linked alerts</h3><p class="small">${unresolved.length} unresolved alerts retain their own review status. Case closure does not close them.</p>
      <div class="tablewrap"><table><thead><tr><th>Priority</th><th>Alert</th><th>Route</th><th class="num">Exposure</th></tr></thead><tbody>${linked.map((a) => `<tr><td>${prioChip(a.result.intervention_priority)}</td><td class="wrap"><a href="#/alerts/${encodeURIComponent(a.id)}">${esc(a.title)}</a></td><td>${esc(label(REC, a.result.recommendation))}</td><td class="num">${money(a.result.exposure_zar)}</td></tr>`).join("")}</tbody></table></div>
    </div>
    <div class="panel"><h2>Record a decision</h2><p class="sub">Acting as ${esc(ctx.analysts[ctx.role])}. ${sup ? "Supervisors approve or return proposals; they cannot approve their own." : "Analysts record findings and propose actions; consequential actions need a supervisor."}</p>
      <form id="cform" class="grid" style="gap:10px" novalidate>
        <div class="field"><label for="ccode">Action</label><select id="ccode" required><option value="">Choose an action</option>${Object.entries(codes).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</select></div>
        <div class="field" id="caseEvidenceField"><label for="caseEvidence">Source reference relied on for closure</label><select id="caseEvidence"><option value="">Select evidence</option>${[...new Set(linked.flatMap(a=>a.records.flatMap(r=>r.lineage||[])))].map(ref=>`<option>${esc(ref)}</option>`).join("")}</select></div><div class="field"><label for="caseDuplicate">Original case for duplicate closure</label><select id="caseDuplicate"><option value="">Select when closing as duplicate</option>${[...new Set(alerts.map(a=>a.case_id).filter(id=>id&&id!==c.id))].map(id=>`<option>${esc(id)}</option>`).join("")}</select></div><div class="field"><label for="caseOpenReason">Reason for closing with unresolved linked alerts</label><textarea id="caseOpenReason"></textarea></div><div class="field" id="dispField" hidden><label for="cdisp">Disposition</label><select id="cdisp">${DISPOSITIONS.map((d) => `<option>${esc(d)}</option>`).join("")}</select></div>
        <div class="field" id="propField" hidden><label for="cprop">Proposed action</label><textarea id="cprop"></textarea></div>
        <div class="field"><label for="crat">Rationale</label><textarea id="crat" required aria-describedby="crat-h"></textarea><span class="hint" id="crat-h">At least 20 characters, referring to the evidence relied on.</span></div>
        <p class="small muted">Use example details only. Decisions stay in this demonstration session.</p><button class="btn small" type="submit" ${status==="Closed"?"disabled":""}>Record decision</button><p class="small" id="cmsg" role="status"></p>
      </form>
      <h3 style="margin-top:16px">Audit trail (this session)</h3>
      <div class="audit" id="audit">${mine.length ? `<ol class="audit-entries">${mine.map(m=>`<li><div class="audit-meta"><time>${esc(new Date(m.at).toLocaleString("en-ZA",{dateStyle:"medium",timeStyle:"short"}))}</time><span>${esc(ctx.analysts[m.by]||m.by)}</span></div><strong>${esc(m.action)}</strong><p>${esc(m.rationale)}</p></li>`).join("")}</ol>` : '<p class="empty">No decisions recorded in this session.</p>'}</div>
      <button class="btn secondary small" id="export" style="margin-top:8px">Export audit trail (JSON)</button>
    </div>
  </div>
  <div class="panel"><h2>Consolidated timeline</h2><ol class="timeline">${events.map((t) => `<li><span class="t">${date(t.date)}</span><span class="m" aria-hidden="true"></span><span>${esc(t.text)}${t.alert ? `<span class="rows" title="${esc(t.rows.join(", "))}">${esc(t.alert)}${t.rows.length ? " · " + esc(sourceRecords(t.rows)) : ""}</span>` : ""}</span></li>`).join("")}</ol></div>`;

  if(status==="Closed"){el.querySelector("#export").onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({case:c.id,entries:[...c.history,...mine]},null,2)],{type:"application/json"}));Object.assign(document.createElement("a"),{href:u,download:c.id+"-audit.json"}).click();setTimeout(()=>URL.revokeObjectURL(u),1000);};const form=el.querySelector("#cform");form.outerHTML=reviewForm({status,...o},ctx,{kind:"case",id:c.id,evidence:linked.flatMap(a=>a.records.flatMap(r=>r.lineage||[])),targets:[]});bindReview(el,ctx,{status,...o},{kind:"case",id:c.id,evidence:linked.flatMap(a=>a.records.flatMap(r=>r.lineage||[])),targets:[]},()=>detail(el,c,alerts,ctx));return;}
  const code = el.querySelector("#ccode");
  code.onchange = () => {
    el.querySelector("#dispField").hidden = code.value !== "PROPOSE-CLOSE";
    el.querySelector("#propField").hidden = code.value !== "PROPOSE-HOLD";
  };
  el.querySelector("#export").onclick = () => {
    const blob = new Blob([JSON.stringify({ case: c.id, exported: new Date().toISOString(), entries: c.history.concat(mine) }, null, 2)], { type: "application/json" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${c.id}-audit.json` });
    a.click(); URL.revokeObjectURL(a.href);
  };
  el.querySelector("#cform").onsubmit = (e) => {
    e.preventDefault();
    const msg = el.querySelector("#cmsg"), rat = el.querySelector("#crat").value.trim();
    if (!Object.hasOwn(codes,code.value)) { msg.textContent = "Choose an available action."; code.focus(); return; }
    if (status==="Closed") { msg.textContent="This case is closed."; return; }
    if (proposal.status.startsWith("Awaiting") && ["PROPOSE-HOLD","PROPOSE-CLOSE"].includes(code.value)) { msg.textContent="A proposal already awaits independent review. It cannot be replaced before the supervisor decides."; return; }
    if (rat.length < 20) { msg.textContent = "Give a rationale of at least 20 characters."; el.querySelector("#crat").focus(); return; }
    let next = { proposal: { ...proposal }, status };
    if (code.value === "PROPOSE-HOLD") {
      const t = el.querySelector("#cprop").value.trim();
      if (t.length < 20) { msg.textContent = "Describe the proposed action."; return; }
      next.proposal = { text: t, proposed_by: ctx.role, requires: "Second review by supervisor (consequential action)", status: "Awaiting supervisor" };
      next.status = "Pending supervisory review";
    } else if (code.value === "PROPOSE-CLOSE") {
      const evidence=el.querySelector("#caseEvidence").value,duplicate=el.querySelector("#caseDuplicate").value,openReason=el.querySelector("#caseOpenReason").value.trim(),disposition=el.querySelector("#cdisp").value;
      if(!evidence||disposition==="Duplicate of another case"&&!duplicate||unresolved.length&&openReason.length<20){msg.textContent="Select supporting evidence, link the original duplicate case where applicable, and explain how unresolved alerts will be handled.";return;}
      next.proposal = { text: `Close as: ${el.querySelector("#cdisp").value}`, proposed_by: ctx.role, requires: "Supervisor sign-off", status: "Awaiting supervisor", evidenceRefs:[evidence], duplicateOf:duplicate||null, unresolvedReason:openReason, disposition };
      next.status = "Pending supervisory review";
    } else if (code.value === "APPROVE-ACTION" || code.value === "REJECT-ACTION") {
      if (!proposal.status.startsWith("Awaiting")) { msg.textContent = "There is no proposal awaiting a decision."; return; }
      if (proposal.proposed_by === ctx.role) { msg.textContent = "Separation of duties: you cannot decide on your own proposal."; return; }
      const ok = code.value === "APPROVE-ACTION";
      next.proposal.status = `${ok ? "Approved" : "Returned"} by ${ctx.analysts[ctx.role]}`;
      next.status = ok ? (proposal.text.startsWith("Close as") ? "Closed" : "Action approved") : "In investigation";
    } else if (code.value === "REQUEST-MORE") { next.status = "In investigation"; if(proposal.status.startsWith("Awaiting"))next.proposal.status=`Returned for more evidence by ${ctx.analysts[ctx.role]}`; }
    ctx.setOverride("case", c.id, next);
    const entry = ctx.record({ object: c.id, action: (sup ? CODES.supervisor : CODES.analyst)[code.value], code: code.value, rationale: rat,evidenceRefs:next.proposal.evidenceRefs||[],previousStatus:status,newStatus:next.status });
    ctx.toast(`Recorded: ${entry.action}`);
    detail(el, c, alerts, ctx);
  };
}
