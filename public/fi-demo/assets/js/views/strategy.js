import { esc, FAMILY, PROFILE, label, money } from "../lib/format.js";
import { FAMILIES, simulate } from "../lib/decision.js";
import { syncRange } from "../lib/controls.js";
import { validStrategy } from "../lib/presentation.js";
import { sessionChampion, approveSessionPolicy } from "../lib/session-policy.js";

export async function render(el, r, ctx) {
  const [{ history, policies }, { alerts }, lib] = await Promise.all([ctx.load("org/history.json"), ctx.load("org/alerts.json"), ctx.load("library/index.json")]);
  const names = Object.fromEntries(lib.scenarios.map((s) => [s.id, s.name]));
  const ids = Object.keys(policies);
  let sid = Object.hasOwn(policies,r.query.get("scenario")) ? r.query.get("scenario") : "FIN-002";
  const pending = () => ctx.override("policy", sid).pending;

  function population() {
    const hist = history.filter((h) => h.scenario_id === sid);
    const cur = alerts.filter((a) => a.scenario_id === sid && (ctx.override("alert",a.id).status || a.status) !== "Closed").map((a) => ({ families: Object.entries(a.result.signals).filter(([, v]) => v).map(([k]) => k), review_hours: 0, disposition: null }));
    return { hist, cur, all: hist.concat(cur) };
  }

  function draw() {
    const saved = ctx.override("policy", sid);
    const champ = sessionChampion(policies[sid], saved);
    const chal = JSON.parse(JSON.stringify(saved.pending ? saved.pending.policy : champ));
    const pop = population();
    el.innerHTML = `
    <div class="view-head"><div><h1>Strategy and policy</h1><p>Each scenario runs under its own detection policy. Compare routing policies over the same precomputed evidence signals. This does not recalculate the underlying detection features.</p></div>
      <div class="field" style="min-width:300px"><label for="sid">Scenario</label><select id="sid">${ids.map((i) => `<option value="${i}" ${i === sid ? "selected" : ""}>${esc(names[i] || i)}</option>`).join("")}</select></div></div>
    <div class="grid g-main">
      <div class="panel"><h2>Challenger policy</h2><p class="sub">${esc(label(PROFILE, champ.profile))} decision policy · weights must total 100${champ.sessionRevision ? ` · session revision ${champ.sessionRevision}` : ""}</p>
        ${FAMILIES.map((f) => `<div class="slider"><label for="w-${f}">${FAMILY[f]}</label><input type="range" id="w-${f}" min="0" max="60" step="5" value="${chal.weights[f]}"><output for="w-${f}" id="o-${f}">${chal.weights[f]}</output></div>`).join("")}
        <div class="slider"><label for="t-urg">Urgent review at</label><input type="range" id="t-urg" min="50" max="100" step="5" value="${chal.urgent_threshold}"><output for="t-urg" id="o-urg">${chal.urgent_threshold}</output></div>
        <div class="slider"><label for="t-rev">Standard review at</label><input type="range" id="t-rev" min="30" max="90" step="5" value="${chal.review_threshold}"><output for="t-rev" id="o-rev">${chal.review_threshold}</output></div>
        <p class="small" id="sum" role="status" style="margin-top:8px"></p>
        <dl class="kv" style="margin-top:14px"><dt>Freshness window</dt><dd>${champ.fresh_days} days for corroboration; ${champ.measure_days} days for the primary measure</dd><dt>Entity match floor</dt><dd>${Math.round(100 * champ.er_min_confidence)}% match confidence</dd><dt>Materiality bands</dt><dd>Moderate from ${money(champ.materiality_low_zar)}, high from ${money(champ.materiality_high_zar)}</dd><dt>Operational impact</dt><dd>${esc(champ.operational_impact)}: ${esc(champ.impact_reason)}</dd><dt>Validation criteria</dt><dd>Must alert on ${champ.validation.must_alert.length} conditions, stay silent on ${champ.validation.must_not_alert.length}, route ${champ.validation.must_route_to_reconciliation.length} to reconciliation and exclude evidence in ${champ.validation.must_exclude_evidence.length}.</dd></dl>
      </div>
      <div class="panel"><h2>Champion versus challenger</h2><p class="sub">${pop.hist.length} closed alerts with reviewer outcomes and ${pop.cur.length} open alert${pop.cur.length === 1 ? "" : "s"} for this scenario.</p>
        <div class="compare" id="cmp" aria-label="Policy comparison"></div><p class="small muted">Hours represent review time from the historical sample, not a forecast of future staffing.</p>
        <form id="pform" class="grid" style="gap:10px;margin-top:16px" novalidate>
          <div id="pstate"></div>
          <div class="field"><label for="prat">Change rationale</label><textarea id="prat" aria-describedby="prat-h"></textarea><span class="hint" id="prat-h">Use example details only. Proposals need at least 20 characters and approval by a different person. Changes are limited to this demonstration session.</span></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn small" id="propose" type="submit">Propose challenger</button><button class="btn secondary small" id="approve" type="button">Approve pending change</button><button class="btn ghost small" id="reset" type="button">Reset draft</button><button class="btn secondary small" id="withdraw" type="button" hidden>Withdraw proposal</button></div>
          <p class="small" id="pmsg" role="status"></p>
        </form>
      </div>
    </div>`;
    el.querySelector("#sid").onchange = (e) => { sid = e.target.value; ctx.go(`#/strategy?scenario=${sid}`); };
    const read = () => {
      el.querySelectorAll("input[type=range]").forEach(syncRange);
      FAMILIES.forEach((f) => { chal.weights[f] = +el.querySelector(`#w-${f}`).value; el.querySelector(`#o-${f}`).textContent = chal.weights[f]; });
      chal.urgent_threshold = +el.querySelector("#t-urg").value; chal.review_threshold = +el.querySelector("#t-rev").value;
      el.querySelector("#o-urg").textContent = chal.urgent_threshold; el.querySelector("#o-rev").textContent = chal.review_threshold;
      const total = FAMILIES.reduce((s, f) => s + chal.weights[f], 0);
      el.querySelector("#sum").textContent = total === 100 ? "Weights total 100." : `Weights total ${total}; adjust to 100 before proposing.`;
      const valid = validStrategy(total, chal.review_threshold, chal.urgent_threshold);
      el.querySelector("#sum").dataset.valid = String(valid);
      if (total === 100 && !valid) el.querySelector("#sum").textContent = "Standard review must not exceed urgent review.";
      el.querySelector("#propose").disabled = !valid || !!pending();
      const a = simulate(pop.all, champ), b = valid ? simulate(pop.all, chal) : null;
      const pct = (x) => (x === null ? "—" : Math.round(x * 100) + "%");
      const col = (t, m, cls) => `<div class="col ${cls}"><b>${t}</b>
        <div class="metric"><span>Routed for review</span><b>${m.routed}</b></div><div class="metric"><span>of which urgent</span><b>${m.urgent}</b></div>
        <div class="metric"><span>Confirmed share of reviewed outcomes</span><b>${pct(m.confirmedShare)}</b></div><div class="metric"><span>Legitimate exceptions reviewed</span><b>${m.legitRouted}</b></div>
        <div class="metric"><span>Confirmed concerns not routed</span><b>${m.missedConfirmed}</b></div><div class="metric"><span>Standard and urgent review hours</span><b>${m.hours}</b></div><div class="metric"><span>Evidence gathering (${m.gather} events)</span><b>${m.gatheringHours} hours</b></div><div class="metric"><span>Total selected work hours</span><b>${m.totalWorkHours}</b></div></div>`;
      el.querySelector("#cmp").innerHTML = col("Champion (simulation)", a, "") + (b ? col("Challenger", b, "chal") : '<div class="col chal invalid"><b>Challenger</b><p>Complete a valid policy to compare outcomes. Weights must total 100, and standard review cannot exceed urgent review.</p></div>');
      return total;
    };
    el.querySelectorAll("input[type=range]").forEach((i) => i.addEventListener("input", read));
    read();
    const p = pending();
    el.querySelector("#pstate").innerHTML = p ? `<div class="callout warn">Pending change proposed by ${esc(ctx.analysts[p.by])}: ${esc(p.rationale)}</div>` : "";
    el.querySelector("#approve").disabled = !p || !ctx.isSupervisor() || p.by === ctx.role;
    el.querySelector("#withdraw").hidden = !p || p.by !== ctx.role;
    el.querySelector("#reset").disabled = !!p;
    if (p) { el.querySelectorAll("input[type=range]").forEach(i=>i.disabled=true); el.querySelector("#prat").disabled=true; }
    el.querySelector("#pform").onsubmit = (e) => {
      e.preventDefault();
      const msg = el.querySelector("#pmsg"), rat = el.querySelector("#prat").value.trim();
      if (pending()) { msg.textContent="A proposal is already awaiting a decision."; return; }
      if (chal.review_threshold > chal.urgent_threshold) { msg.textContent = "Standard review threshold must not exceed urgent review."; return; }
      if (read() !== 100) { msg.textContent = "Weights must total 100."; return; }
      if (rat.length < 20) { msg.textContent = "Give a rationale of at least 20 characters."; el.querySelector("#prat").focus(); return; }
      ctx.setOverride("policy", sid, { pending: { policy: chal, by: ctx.role, rationale: rat } });
      ctx.record({ object: champ.policy_id, action: "Challenger policy proposed", code: "POLICY-PROPOSE", rationale: rat });
      ctx.toast("Challenger proposed; awaiting approval by a different person."); draw();
    };
    el.querySelector("#approve").onclick = () => {
      const p = pending(), msg = el.querySelector("#pmsg");
      const approved = approveSessionPolicy(p,ctx.role,ctx.isSupervisor(),champ);
      if (!approved) { msg.textContent="A valid pending proposal and a different supervisor are required."; return; }
      ctx.setOverride("policy", sid, { pending: null, champion: approved });
      ctx.record({ object: champ.policy_id, action: "Challenger approved and promoted (demonstration session only)", code: "POLICY-APPROVE", rationale: `Approved proposal by ${p.by}` });
      ctx.toast("Approved. The challenger is now the simulation champion. Published queues retain their original policy."); draw();
    };
    el.querySelector("#reset").onclick = () => { if (!pending()) draw(); };
    el.querySelector("#withdraw").onclick = () => {
      const p = pending();
      if (!p || p.by !== ctx.role) return;
      ctx.record({ object: champ.policy_id, action: "Pending challenger withdrawn", code: "POLICY-WITHDRAW", rationale: "Withdrawn by the original proposer" });
      ctx.setOverride("policy",sid,{pending:null});ctx.toast("Proposal withdrawn.");draw();
    };
  }
  draw();
}
