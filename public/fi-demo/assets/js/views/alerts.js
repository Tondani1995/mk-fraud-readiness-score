import { esc, money, date, REC, FAMILY, PROFILE, PRIORITY, KIND, label, prioChip, prioWord, riskText, sentence, sourceRecords } from "../lib/format.js";
import { slaStatus } from "../lib/reconcile.js";
import { weightBarPercent } from "../lib/presentation.js";

const STATUS = ["New", "Assigned", "In investigation", "Awaiting recovery", "Closed"];
export const REASON_CODES = {
  "ASSIGN-QUEUE": "Assign to me", "EVID-INTERNAL": "Request internal records", "EVID-EXTERNAL": "Request external verification",
  "ESCALATE-CASE": "Refer for case review", "CLOSE-LEGIT": "Close: legitimate exception verified", "CLOSE-INSUFF": "Close: insufficient evidence",
  "CLOSE-ERROR": "Close: data or process error", "CLOSE-DUP": "Close: duplicate of another alert",
};

function current(a, ctx) {
  const o = ctx.override("alert", a.id);
  return { ...a, status: o.status || a.status, assignee: o.assignee !== undefined ? o.assignee : a.assignee };
}

export async function render(el, r, ctx) {
  const { alerts, reasons, entity_labels: labels } = await ctx.load("org/alerts.json");
  if (r.arg) return detail(el, alerts.find((a) => a.id === r.arg), reasons, ctx, labels);
  const rows = alerts.map((a) => current(a, ctx));
  const scen = [...new Set(rows.map((a) => a.scenario))].sort();
  el.innerHTML = `
  <div class="view-head"><div><h1>Alert queue</h1><p>Ranked by intervention priority, then review deadline. Priority combines the evidence route with financial materiality and operational impact.</p></div></div>
  <div class="filters panel">
    <div class="field"><label for="fp">Priority</label><select id="fp"><option value="">All</option>${Object.entries(PRIORITY).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
    <div class="field"><label for="fs">Status</label><select id="fs"><option value="">Open</option>${STATUS.map((s) => `<option>${s}</option>`).join("")}<option value="*">All</option></select></div>
    <div class="field"><label for="fc">Scenario</label><select id="fc"><option value="">All</option>${scen.map((s) => `<option>${esc(s)}</option>`).join("")}</select></div>
    <div class="field"><label for="fd">Review deadline</label><select id="fd"><option value="">All deadlines</option><option value="due">Due or overdue</option></select></div><p class="small muted" id="qcount" aria-live="polite" style="margin-left:auto"></p>
  </div>
  <div class="tablewrap"><table><caption class="sr-only">Alerts</caption><thead><tr><th scope="col">Priority</th><th scope="col">Alert</th><th scope="col">Route</th><th scope="col" class="num">Fraud risk</th><th scope="col">Evidence confidence</th><th scope="col" class="num">Exposure</th><th scope="col">Status</th><th scope="col">Review by</th></tr></thead><tbody id="qbody"></tbody></table></div>`;
  if (scen.includes(r.query.get("scenario"))) el.querySelector("#fc").value=r.query.get("scenario");
  if (r.query.get("deadline")==="due") el.querySelector("#fd").value="due";
  const draw = () => {
    const p = el.querySelector("#fp").value, s = el.querySelector("#fs").value, c = el.querySelector("#fc").value;
    const list = rows.filter((a) => (!p || a.result.intervention_priority === p) && (s === "*" || (s ? a.status === s : a.status !== "Closed")) && (!c || a.scenario === c) && (!el.querySelector("#fd").value || ["Overdue","Due today"].includes(slaStatus(a))))
      .sort((x, y) => (x.result.intervention_priority || "P9").localeCompare(y.result.intervention_priority || "P9") || x.sla_due.localeCompare(y.sla_due));
    el.querySelector("#qcount").textContent = `${list.length} alert${list.length === 1 ? "" : "s"}`;
    el.querySelector("#qbody").innerHTML = list.map((a) => `<tr class="clickable" data-id="${esc(a.id)}">
      <td>${prioChip(a.result.intervention_priority)}</td>
      <td class="wrap"><a href="#/alerts/${encodeURIComponent(a.id)}">${esc(a.title)}</a><br><span class="muted small">${esc(a.scenario)}</span></td>
      <td>${esc(label(REC, a.result.recommendation))}</td><td class="num">${riskText(a.result.fraud_risk)}</td>
      <td>${esc(a.result.evidence_confidence_band)}</td><td class="num">${money(a.result.exposure_zar)}</td>
      <td>${esc(a.status)}${a.assignee ? `<br><span class="muted small">${esc(ctx.analysts[a.assignee] || a.assignee)}</span>` : ""}</td>
      <td>${date(a.sla_due)}<br><span class="small ${slaStatus(a) === "On track" ? "muted" : ""}">${slaStatus(a)}</span></td></tr>`).join("") || '<tr><td colspan="8" class="empty">No alerts match these filters.</td></tr>';
    el.querySelectorAll("tr[data-id]").forEach((tr) => tr.addEventListener("click", (e) => { if (e.target.tagName !== "A") ctx.go(`#/alerts/${encodeURIComponent(tr.dataset.id)}`); }));
  };
  el.querySelectorAll("select").forEach((s) => s.addEventListener("change", draw));
  draw();
}

function outputs(res) {
  const tiles = [
    ["Fraud risk", riskText(res.fraud_risk), "Weighted admissible indicators for this scenario"],
    ["Evidence confidence", `${res.evidence_confidence_band} (${res.evidence_confidence})`, "How far the admitted evidence can be relied on"],
    ["Entity resolution", res.entity_resolution_confidence === null ? "Not relied on" : res.entity_resolution_confidence.toFixed(2), "Lowest match confidence among the relationships used"],
    ["Financial materiality", `${res.materiality} · ${money(res.exposure_zar)}`, "Against this scenario's materiality bands"],
    ["Operational impact", res.operational_impact, "What depends on the decision"],
    ["Intervention priority", prioWord(res.intervention_priority), "Route × materiality × impact"],
  ];
  return `<div class="outputs">${tiles.map(([l, v, d]) => `<div class="out"><span class="l">${l}</span><span class="v">${esc(v)}</span><span class="d">${d}</span></div>`).join("")}</div>`;
}

export function contributions(res, reasons) {
  const supp = {};
  for (const s of res.suppressed) supp[s.id] = s.code;
  return `<div class="contrib">${res.contributions.map((c) => {
    const why = !c.counted && c.records.length ? [...new Set(c.records.map((id) => supp[id]).filter(Boolean))].map((code) => reasons[code] || code).join("; ") : "";
    return `<div class="row"><span>${FAMILY[c.family]}</span><span class="contrib-track" aria-hidden="true"><span class="seg ${c.counted ? "" : "off"}" style="display:block;width:${weightBarPercent(c.weight)}%" title="${c.counted ? "Counted" : "Not counted"}"></span></span><span class="num">${c.counted ? "+" + c.weight : "0"}</span>${why ? `<span class="why">Not counted: ${esc(why)}</span>` : !c.counted ? `<span class="why" style="color:var(--muted)">No supporting evidence</span>` : ""}</div>`;
  }).join("")}</div>`;
}

function detail(el, a, reasons, ctx, labels = {}) {
  if (!a) { el.innerHTML = '<div class="panel empty">Alert not found. <a href="#/alerts">Back to the queue</a></div>'; return; }
  const cur = current(a, ctx), res = a.result;
  const recs = Object.fromEntries(a.records.map((x) => [x.id, x]));
  const counted = new Set(Object.entries(res.signals).filter(([, v]) => v).flatMap(([k]) => res.trace[k]));
  const evidence = a.records.filter((x) => x.kind !== "exposure");
  el.innerHTML = `
  <div class="view-head"><div><p class="small"><a href="#/alerts">Alert queue</a></p><h1>${esc(a.title)}</h1><p>${esc(a.scenario)} · raised ${date(a.created)} · review by ${date(a.sla_due)}</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn secondary small" href="#/investigate?seed=${encodeURIComponent(a.focal.split("@")[0])}&alert=${encodeURIComponent(a.id)}">Investigate network</a>${cur.case_id ? `<a class="btn small" href="#/cases/${cur.case_id}">Open the case</a>` : ""}</div></div>
  <div class="route"><b>${esc(label(REC, res.recommendation))}</b>${prioChip(res.intervention_priority)}<span class="small">Accountable owner: ${esc(a.owner)}. ${esc(a.reviewer_instruction)}.</span></div>
  ${outputs(res)}
  <div class="grid g-main">
    <div class="panel"><h2>How the evidence was weighed</h2><p class="sub">Each bar represents its share of the 100-point policy. Striped bars were not counted. ${esc(label(PROFILE, a.policy.profile))} decision policy · urgent at ${a.policy.urgent_threshold}, review at ${a.policy.review_threshold}</p>${contributions(res, reasons)}
      ${res.suppressed.length ? `<h3 style="margin-top:16px">Evidence excluded</h3><ul class="small">${res.suppressed.map((s) => `<li><b>${esc(sentence(recs[s.id] ? recs[s.id].source : "A record"))}</b>: ${esc(reasons[s.code] || "excluded by the admissibility rules")}</li>`).join("")}</ul>` : ""}
    </div>
    <div class="panel"><h2>Review</h2>
      <dl class="kv"><dt>Status</dt><dd id="st">${esc(cur.status)}</dd><dt>Assigned to</dt><dd>${esc(cur.assignee ? ctx.analysts[cur.assignee] : "Unassigned")}</dd><dt>Case</dt><dd>${cur.case_id ? `<a href="#/cases/${cur.case_id}">Open the linked case</a>` : "None"}</dd></dl>
      <form id="act" class="grid" style="margin-top:14px;gap:10px" novalidate>
        <div class="field"><label for="rc">Decision</label><select id="rc" required><option value="">Choose a decision</option>${Object.entries(REASON_CODES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</select></div>
        <div class="field"><label for="rt">Rationale</label><textarea id="rt" required minlength="20" aria-describedby="rt-hint"></textarea><span class="hint" id="rt-hint">At least 20 characters. Recorded against your name and time.</span></div>
        <p class="small muted">Use example details only. This records a demonstration-session decision; no operational request is sent.</p><button class="btn small" type="submit" ${cur.status==="Closed"?"disabled":""}>Record decision</button>${cur.status==="Closed"?'<p class="small muted">This alert is closed. Decisions cannot be changed here.</p>':""}<p class="small" id="actMsg" role="status"></p>
      </form>
    </div>
  </div>
  <div class="grid">
    <div class="panel"><h2>Evidence and provenance</h2><div class="tablewrap"><table><thead><tr><th>Evidence</th><th>Source</th><th>Date</th><th>Counted</th><th>Source records</th></tr></thead><tbody>
      ${evidence.map((x) => `<tr><td class="wrap">${esc(label(KIND, x.kind))}${x.detail ? `: ${esc(x.detail)}` : x.value !== undefined ? `: ${esc(x.value)} ${esc(x.unit || "")}` : x.relation ? `: ${esc(x.relation)} ${esc(labels[x.object] || "")}` : ""}</td><td>${esc(sentence(x.source))}</td><td>${date(x.event_at)}</td><td>${counted.has(x.id) ? '<span class="chip ok">Yes</span>' : '<span class="chip">No</span>'}</td><td class="wrap small muted" title="${esc(x.lineage.join(", "))}">${esc(sourceRecords(x.lineage))}</td></tr>`).join("")}
    </tbody></table></div></div>
    <div class="panel"><h2>Timeline</h2><ol class="timeline">${a.timeline.map((t) => `<li><span class="t">${date(t.date)}</span><span class="m" aria-hidden="true"></span><span>${esc(t.text)}<span class="rows" title="${esc(t.rows.join(", "))}">${esc(sourceRecords(t.rows))}</span></span></li>`).join("")}</ol></div>
  </div>`;
  el.querySelector("#act").addEventListener("submit", (e) => {
    e.preventDefault();
    const rc = el.querySelector("#rc"), rt = el.querySelector("#rt"), msg = el.querySelector("#actMsg");
    const okRc = Object.hasOwn(REASON_CODES,rc.value), okRt = rt.value.trim().length >= 20;
    rc.setAttribute("aria-invalid", String(!okRc)); rt.setAttribute("aria-invalid", String(!okRt));
    if (!okRc || !okRt) { msg.textContent = !okRc ? "Choose a decision." : "Give a rationale of at least 20 characters."; (okRc ? rt : rc).focus(); return; }
    if (cur.status === "Closed") { msg.textContent = "This alert is closed. Its recorded decision remains available; reopening is not part of this demonstration."; return; }
    let status = cur.status, assignee = cur.assignee;
    if (rc.value === "ASSIGN-QUEUE") { status = "Assigned"; assignee = ctx.role; }
    else if (rc.value.startsWith("EVID")) status = "In investigation";
    else if (rc.value === "ESCALATE-CASE") status = "In investigation";
    else if (rc.value.startsWith("CLOSE")) {
      if (res.intervention_priority === "P1" && !ctx.isSupervisor()) { msg.textContent = "Closing a critical alert needs a supervisor. Escalate or switch role."; return; }
      status = "Closed";
    }
    ctx.setOverride("alert", a.id, { status, assignee });
    const entry = ctx.record({ object: a.id, action: REASON_CODES[rc.value], code: rc.value, rationale: rt.value.trim() });
    ctx.toast(`Decision recorded: ${entry.action}`);
    ctx.go(`#/alerts/${encodeURIComponent(a.id)}`); render(el, { arg: a.id }, ctx);
  });
}
