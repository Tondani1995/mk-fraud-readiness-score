import {bindManagementPack} from "../lib/evidence-pack.js";
import { esc, money, moneyShort, date, REC, label, prioChip, prioWord } from "../lib/format.js";
import { dedupedExposure, byPriority, concentration, sharedEntities, outcomesByMonth, slaStatus, deadlineReached } from "../lib/reconcile.js";

export async function render(el, r, ctx) {
  const [{ alerts, entity_labels: labels, as_of }, { cases }, { history }] = await Promise.all([ctx.load("org/alerts.json"), ctx.load("org/cases.json"), ctx.load("org/history.json")]);
  const asAt = as_of.slice(0, 10);
  // A due date changed in this session counts here as it does in the queue.
  const open = alerts.filter((a) => (ctx.override("alert", a.id).status || a.status) !== "Closed").map((a) => ({ ...a, sla_due: ctx.override("alert", a.id).due || a.sla_due }));
  const exp = dedupedExposure(open);
  const pri = byPriority(open);
  const pendingCases=cases.filter(c=>(ctx.override("case",c.id).status||c.status)==="Pending supervisory review");
  const pendingSup=pendingCases.length;
  const deadlineAlerts=open.filter(a=>deadlineReached(a,asAt)).sort((a,b)=>a.sla_due.localeCompare(b.sla_due));
  const priorities=open.filter(a=>["P1","P2"].includes(a.result.intervention_priority)).sort((a,b)=>a.result.intervention_priority.localeCompare(b.result.intervention_priority)||a.sla_due.localeCompare(b.sla_due));
  const byScenario = concentration(open, (a) => a.scenario);
  const maxExp = Math.max(1, ...byScenario.map((x) => x.exposure || 0));
  const shared = sharedEntities(open, 3).slice(0, 4);
  const months = outcomesByMonth(history);
  const maxM = Math.max(1, ...months.map((m) => m.total));
  const chartWidth = Math.max(420, 66 + months.length * 66);
  const confirmed = history.filter((h) => h.disposition === "Confirmed concern").length;

  el.innerHTML = `
  <div class="view-head executive-head"><div><span class="eyebrow">Management view</span><h1>Executive view</h1><p>Understand the financial exposure, the decisions requiring oversight and the concerns that connect across your operations.</p></div>
    <a class="btn secondary small" href="#/alerts">Open the alert queue</a></div>
  <section class="executive-summary" aria-label="Management summary">
    <div class="exposure-lead"><span class="eyebrow">Financial exposure under review</span><div class="exposure-number" title="${esc(money(exp.total))}">${exp.total===null?"Not assessed":moneyShort(exp.total)}</div><p>${exp.rows} distinct transaction records. Exposure is not a confirmed loss.</p><details><summary>How this is calculated</summary><p>Summing the individual alerts gives ${moneyShort(exp.naive)}. The portfolio figure counts shared transaction records once.${exp.conflicts.length ? " Conflicting amounts prevent a reliable total." : ""}</p></details></div>
    <div class="executive-metrics"><a href="#/alerts" class="exec-metric"><span>Open alerts</span><strong>${open.length}</strong><small>${pri.P1} critical · ${pri.P2} high priority</small></a><a href="#/alerts?deadline=due" class="exec-metric"><span>Review deadline reached</span><strong>${deadlineAlerts.length}</strong><small>${deadlineAlerts.filter(a=>slaStatus(a,asAt)==="Overdue").length} overdue · ${deadlineAlerts.filter(a=>slaStatus(a,asAt)==="Due").length} due, as at ${esc(date(asAt))}</small></a><a href="#/cases" class="exec-metric"><span>Awaiting supervisory decision</span><strong>${pendingSup}</strong><small>Cases requiring independent oversight</small></a></div>
  </section>
  <section class="panel decision-desk"><div class="section-line"><div><span class="eyebrow">Decision agenda</span><h2>What needs attention</h2></div><a href="#/alerts">View all alerts <span aria-hidden="true">→</span></a></div>
    <div class="decision-columns"><div><h3>Reviews at or past deadline</h3>${deadlineAlerts.length?deadlineAlerts.map(a=>`<a class="decision-item" href="#/alerts/${encodeURIComponent(a.id)}"><span class="decision-title">${esc(a.title)}</span><span class="small muted">${esc(a.owner)} · ${esc(date(a.sla_due))}</span><span class="decision-state">${esc(slaStatus(a,asAt))}</span></a>`).join(""):'<p class="decision-empty">No open alerts are at or past their review deadline.</p>'}</div><div><h3>Supervisory decisions</h3>${pendingCases.length?pendingCases.map(c=>`<a class="decision-item" href="#/cases/${encodeURIComponent(c.id)}"><span class="decision-title">${esc(c.title)}</span><span class="small muted">${esc(ctx.analysts[c.supervisor]||c.supervisor)}</span><span class="decision-state neutral">Awaiting review</span></a>`).join(""):'<p class="decision-empty">No cases await a supervisory decision.</p>'}</div></div>
  </section>
  <div class="grid g-main">
    <div class="panel"><h2>Exposure by scenario</h2><p class="sub">Open alerts. Amounts deduplicated within each scenario. Scenario groups overlap: do not add these bars to obtain a portfolio total. Amounts are not confirmed losses or savings.</p>
      <div class="bars">${byScenario.map((x) => `<a class="exposure-row" href="#/alerts?scenario=${encodeURIComponent(x.key)}"><span>${esc(x.key)} <span class="muted">(${x.alerts})</span></span><strong class="num" title="${esc(money(x.exposure))}">${x.exposure===null?"Not assessed":moneyShort(x.exposure)}</strong><span class="track"><span class="fill" style="width:${(100 * (x.exposure || 0) / maxExp).toFixed(1)}%"></span></span></a>`).join("")||'<p class="empty">No open alerts to summarise.</p>'}</div>
    </div>
    <div class="panel"><h2>Emerging concentration</h2><p class="sub">Entities that appear in three or more open alerts.</p>
      ${shared.length ? shared.map((s) => { return `<div class="callout" style="margin-bottom:10px"><b>${esc(labels[s.id] || s.id)}</b> links ${s.alerts.length} alerts across ${new Set(s.alerts.map((id) => alerts.find((a) => a.id === id).scenario_id)).size} scenarios.<br><a href="#/investigate?seed=${encodeURIComponent(s.id)}">Investigate the network</a></div>`; }).join("") : '<p class="muted small">No entity is shared by three or more open alerts.</p>'}
      <p class="small muted">A shared entity is a lead for investigation, not evidence of wrongdoing.</p>
    </div>
  </div>
  <div class="grid executive-bottom">
    <div class="panel"><h2>Priority alerts requiring attention</h2><p class="sub">Critical and high-priority alerts, ordered by priority and review deadline. Individual amounts may overlap.</p>
      <div class="tablewrap"><table><thead><tr><th>Priority</th><th>Alert</th><th>Recommended route</th><th>Review by</th><th class="num">Exposure</th></tr></thead><tbody>
      ${priorities.map((a) => `<tr class="clickable" data-href="#/alerts/${encodeURIComponent(a.id)}"><td>${prioChip(a.result.intervention_priority)}</td><td class="wrap"><a href="#/alerts/${encodeURIComponent(a.id)}">${esc(a.title)}</a><br><span class="muted small">${esc(a.scenario)}</span></td><td>${esc(label(REC, a.result.recommendation))}</td><td>${esc(date(a.sla_due))}</td><td class="num">${moneyShort(a.result.exposure_zar)}</td></tr>`).join("")||'<tr><td colspan="5" class="empty">No critical or high-priority alerts are open.</td></tr>'}
      </tbody></table></div></div>
    <div class="panel"><h2>Reviewed outcomes by month</h2><p class="sub">Closed alerts by reviewer disposition across the available demonstration history.</p>
      <div class="chart-scroll" tabindex="0" role="group" aria-label="Reviewed outcomes chart"><svg viewBox="0 0 ${chartWidth} 208" role="img" aria-label="Monthly reviewed outcomes. Exact values are available in the table below.">
        ${[0,.25,.5,.75,1].map(p=>{const y=164-p*132;return `<line x1="36" y1="${y}" x2="${chartWidth-12}" y2="${y}" stroke="#E2E8F0" stroke-width="1"/><text x="29" y="${y+4}" text-anchor="end" font-size="10" fill="#475569">${Math.round(p*maxM)}</text>`;}).join("")}
        ${months.map((m,i)=>{const x=46+i*66,h=n=>n/maxM*132;let y=164;const seg=(n,c,t)=>{const hh=h(n);y-=hh;return `<rect x="${x}" y="${y.toFixed(1)}" width="38" height="${hh.toFixed(1)}" fill="${c}"><title>${m.month}: ${t}, ${n}</title></rect>`;};return seg(m.confirmed,"#001030","Confirmed concern")+seg(m.legitimate,"#64748B","Legitimate exception")+seg(m.insufficient+m.error,"#CBD5E1","Insufficient evidence or error")+`<text x="${x+19}" y="184" font-size="11" text-anchor="middle" fill="#475569">${m.month.slice(5)}/${m.month.slice(2,4)}</text>`;}).join("")}
      </svg></div>
      <div class="chart-key"><span><i style="background:#001030"></i>Confirmed concern</span><span><i style="background:#64748B"></i>Legitimate exception</span><span><i style="background:#CBD5E1"></i>Insufficient evidence or data error</span></div>
      <details class="chart-data"><summary>View monthly figures</summary><div class="tablewrap"><table><thead><tr><th scope="col">Month</th><th scope="col">Confirmed</th><th scope="col">Legitimate</th><th scope="col">Insufficient / error</th></tr></thead><tbody>${months.map(m=>`<tr><td>${esc(m.month)}</td><td class="num">${m.confirmed}</td><td class="num">${m.legitimate}</td><td class="num">${m.insufficient+m.error}</td></tr>`).join("")}</tbody></table></div></details>
      <p class="small muted" style="margin-top:8px">${confirmed} of ${history.length} closed alerts confirmed (${history.length?Math.round(100 * confirmed / history.length):0}%). Use <a href="#/strategy">Strategy and policy</a> to test how thresholds change workload and outcomes.</p>
    </div>
  </div>`;
  bindManagementPack(el,ctx,{alerts:open});
  el.querySelectorAll("tr[data-href]").forEach((tr) => tr.addEventListener("click", (e) => { if (e.target.tagName !== "A") ctx.go(tr.dataset.href); }));
}
