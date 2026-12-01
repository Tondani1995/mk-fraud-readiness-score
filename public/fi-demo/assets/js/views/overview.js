import { esc, money, moneyShort, REC, label, prioChip, prioWord } from "../lib/format.js";
import { dedupedExposure, byPriority, concentration, sharedEntities, outcomesByMonth, slaStatus } from "../lib/reconcile.js";

export async function render(el, r, ctx) {
  const [{ alerts, entity_labels: labels }, { cases }, { history }] = await Promise.all([ctx.load("org/alerts.json"), ctx.load("org/cases.json"), ctx.load("org/history.json")]);
  const open = alerts.filter((a) => (ctx.override("alert", a.id).status || a.status) !== "Closed");
  const exp = dedupedExposure(open);
  const pri = byPriority(open);
  const pendingSup = cases.filter((c) => (ctx.override("case", c.id).status || c.status) === "Pending supervisory review").length;
  const overdue = open.filter((a) => ["Overdue","Due today"].includes(slaStatus(a))).length;
  const byScenario = concentration(open, (a) => a.scenario);
  const maxExp = Math.max(1, ...byScenario.map((x) => x.exposure || 0));
  const shared = sharedEntities(open, 3).slice(0, 4);
  const months = outcomesByMonth(history);
  const maxM = Math.max(1, ...months.map((m) => m.total));
  const chartWidth = Math.max(420, 66 + months.length * 66);
  const confirmed = history.filter((h) => h.disposition === "Confirmed concern").length;

  el.innerHTML = `
  <div class="view-head"><div><h1>Executive view</h1><p>Where exposure is concentrated, and which decisions are waiting. Figures are calculated from the demonstration's alerts, cases and review history.</p></div>
    <a class="btn secondary small" href="#/alerts">Open the alert queue</a></div>
  <div class="grid g4">
    <div class="panel kpi"><span class="l">Exposure under review</span><span class="v">${moneyShort(exp.total)}</span><span class="n">${exp.rows} transactions, each counted once. Summing alerts would show ${moneyShort(exp.naive)}.</span></div>
    <div class="panel kpi"><span class="l">Open alerts</span><span class="v">${open.length}</span><span class="n">${Object.entries(pri).map(([k, v]) => `${prioWord(k)} ${v}`).join(" · ")}</span></div>
    <div class="panel kpi"><span class="l">Decisions awaiting a supervisor</span><span class="v">${pendingSup}</span><span class="n">Consequential actions need a second reviewer</span></div>
    <div class="panel kpi"><span class="l">Alerts at or past their review deadline</span><span class="v">${overdue}</span><span class="n">Deadlines follow priority: critical 1 day, high 3, medium 5, low 10</span></div>
  </div>
  <div class="grid g-main">
    <div class="panel"><h2>Exposure by scenario</h2><p class="sub">Open alerts. Amounts deduplicated within each scenario. Scenario groups overlap: do not add these bars to obtain a portfolio total. Amounts are not confirmed losses or savings.</p>
      <div class="bars">${byScenario.map((x) => `<div class="bar"><span>${esc(x.key)} <span class="muted">(${x.alerts})</span></span><span class="track"><span class="fill" style="width:${(100 * (x.exposure || 0) / maxExp).toFixed(1)}%"></span></span><span class="num">${moneyShort(x.exposure)}</span></div>`).join("")}</div>
    </div>
    <div class="panel"><h2>Emerging concentration</h2><p class="sub">Entities that appear in three or more open alerts.</p>
      ${shared.length ? shared.map((s) => { return `<div class="callout" style="margin-bottom:10px"><b>${esc(labels[s.id] || s.id)}</b> links ${s.alerts.length} alerts across ${new Set(s.alerts.map((id) => alerts.find((a) => a.id === id).scenario_id.split("-")[0])).size} processes.<br><a href="#/investigate?seed=${encodeURIComponent(s.id)}">Investigate the network</a></div>`; }).join("") : '<p class="muted small">No entity is shared by three or more open alerts.</p>'}
      <p class="small muted">A shared entity is a lead for investigation, not evidence of wrongdoing.</p>
    </div>
  </div>
  <div class="grid g2">
    <div class="panel"><h2>Priority alerts requiring attention</h2>
      <div class="tablewrap"><table><thead><tr><th>Priority</th><th>Alert</th><th>Recommended route</th><th class="num">Exposure</th></tr></thead><tbody>
      ${open.filter((a) => ["P1", "P2"].includes(a.result.intervention_priority)).sort((a, b) => a.result.intervention_priority.localeCompare(b.result.intervention_priority)).map((a) => `<tr class="clickable" data-href="#/alerts/${encodeURIComponent(a.id)}"><td>${prioChip(a.result.intervention_priority)}</td><td class="wrap"><a href="#/alerts/${encodeURIComponent(a.id)}">${esc(a.title)}</a><br><span class="muted small">${esc(a.scenario)}</span></td><td>${esc(label(REC, a.result.recommendation))}</td><td class="num">${moneyShort(a.result.exposure_zar)}</td></tr>`).join("")}
      </tbody></table></div></div>
    <div class="panel"><h2>Reviewed outcomes by month</h2><p class="sub">Closed alerts by reviewer disposition across the available demonstration history.</p>
      <div class="chart-scroll"><svg viewBox="0 0 ${chartWidth} 208" role="img" aria-label="Monthly reviewed outcomes. Exact values are available in the table below.">
        ${[0,.25,.5,.75,1].map(p=>{const y=164-p*132;return `<line x1="36" y1="${y}" x2="${chartWidth-12}" y2="${y}" stroke="#DCE6E1" stroke-width="1"/><text x="29" y="${y+4}" text-anchor="end" font-size="10" fill="#465862">${Math.round(p*maxM)}</text>`;}).join("")}
        ${months.map((m,i)=>{const x=46+i*66,h=n=>n/maxM*132;let y=164;const seg=(n,c,t)=>{const hh=h(n);y-=hh;return `<rect x="${x}" y="${y.toFixed(1)}" width="38" height="${hh.toFixed(1)}" fill="${c}"><title>${m.month}: ${t}, ${n}</title></rect>`;};return seg(m.confirmed,"#294B5C","Confirmed concern")+seg(m.legitimate,"#83B6AA","Legitimate exception")+seg(m.insufficient+m.error,"#B8C6C5","Insufficient evidence or error")+`<text x="${x+19}" y="184" font-size="11" text-anchor="middle" fill="#465862">${m.month.slice(5)}/${m.month.slice(2,4)}</text>`;}).join("")}
      </svg></div>
      <div class="chart-key"><span><i style="background:#294B5C"></i>Confirmed concern</span><span><i style="background:#83B6AA"></i>Legitimate exception</span><span><i style="background:#B8C6C5"></i>Insufficient evidence or data error</span></div>
      <details class="chart-data"><summary>View monthly figures</summary><div class="tablewrap"><table><thead><tr><th scope="col">Month</th><th scope="col">Confirmed</th><th scope="col">Legitimate</th><th scope="col">Insufficient / error</th></tr></thead><tbody>${months.map(m=>`<tr><td>${esc(m.month)}</td><td class="num">${m.confirmed}</td><td class="num">${m.legitimate}</td><td class="num">${m.insufficient+m.error}</td></tr>`).join("")}</tbody></table></div></details>
      <p class="small muted" style="margin-top:8px">${confirmed} of ${history.length} closed alerts confirmed (${Math.round(100 * confirmed / history.length)}%). Use <a href="#/strategy">Strategy and policy</a> to test how thresholds change workload and outcomes.</p>
    </div>
  </div>`;
  el.querySelectorAll("tr[data-href]").forEach((tr) => tr.addEventListener("click", (e) => { if (e.target.tagName !== "A") ctx.go(tr.dataset.href); }));
}
