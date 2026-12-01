import { esc, money, moneyShort, REC, label, prioChip, prioWord } from "../lib/format.js";
import { dedupedExposure, byPriority, concentration, sharedEntities, outcomesByMonth, slaStatus } from "../lib/reconcile.js";

export async function render(el, r, ctx) {
  const [{ alerts, entity_labels: labels }, { cases }, { history }] = await Promise.all([ctx.load("org/alerts.json"), ctx.load("org/cases.json"), ctx.load("org/history.json")]);
  const open = alerts.filter((a) => (ctx.override("alert", a.id).status || a.status) !== "Closed");
  const exp = dedupedExposure(open);
  const pri = byPriority(open);
  const pendingSup = cases.filter((c) => (ctx.override("case", c.id).status || c.status) === "Pending supervisory review").length;
  const overdue = open.filter((a) => slaStatus(a) !== "On track").length;
  const byScenario = concentration(open, (a) => a.scenario);
  const maxExp = Math.max(1, ...byScenario.map((x) => x.exposure || 0));
  const shared = sharedEntities(open, 3).slice(0, 4);
  const months = outcomesByMonth(history);
  const maxM = Math.max(...months.map((m) => m.total));
  const confirmed = history.filter((h) => h.disposition === "Confirmed concern").length;

  el.innerHTML = `
  <div class="view-head"><div><h1>Executive view</h1><p>Where exposure is concentrated, and which decisions are waiting. Every figure re-derives from the alerts and cases in this workspace.</p></div>
    <a class="btn secondary small" href="#/alerts">Open the alert queue</a></div>
  <div class="grid g4">
    <div class="panel kpi"><span class="l">Exposure under review</span><span class="v">${moneyShort(exp.total)}</span><span class="n">${exp.rows} transactions, each counted once. Summing alerts would show ${moneyShort(exp.naive)}.</span></div>
    <div class="panel kpi"><span class="l">Open alerts by priority</span><span class="v">${open.length}</span><span class="n">${Object.entries(pri).map(([k, v]) => `${prioWord(k)} ${v}`).join(" · ")}</span></div>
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
    <div class="panel"><h2>Priority decisions this week</h2>
      <div class="tablewrap"><table><thead><tr><th>Priority</th><th>Alert</th><th>Recommended route</th><th class="num">Exposure</th></tr></thead><tbody>
      ${open.filter((a) => ["P1", "P2"].includes(a.result.intervention_priority)).sort((a, b) => a.result.intervention_priority.localeCompare(b.result.intervention_priority)).map((a) => `<tr class="clickable" data-href="#/alerts/${encodeURIComponent(a.id)}"><td>${prioChip(a.result.intervention_priority)}</td><td class="wrap"><a href="#/alerts/${encodeURIComponent(a.id)}">${esc(a.title)}</a><br><span class="muted small">${esc(a.scenario)}</span></td><td>${esc(label(REC, a.result.recommendation))}</td><td class="num">${moneyShort(a.result.exposure_zar)}</td></tr>`).join("")}
      </tbody></table></div></div>
    <div class="panel"><h2>Reviewed outcomes, last six months</h2><p class="sub">Closed alerts by reviewer disposition.</p>
      <svg viewBox="0 0 420 170" role="img" aria-label="Monthly reviewed outcomes: confirmed, legitimate, insufficient evidence">
        ${months.map((m, i) => { const x = 20 + i * 66, h = (n) => (n / maxM) * 120; let y = 140; const seg = (n, c) => { const hh = h(n); y -= hh; return `<rect x="${x}" y="${y.toFixed(1)}" width="40" height="${hh.toFixed(1)}" fill="${c}"><title>${m.month}: ${n}</title></rect>`; }; return seg(m.confirmed, "#001030") + seg(m.legitimate, "#A9D4CE") + seg(m.insufficient + m.error, "#CBD5E1") + `<text x="${x + 20}" y="158" font-size="11" text-anchor="middle" fill="#475569">${m.month.slice(5)}/${m.month.slice(2, 4)}</text>`; }).join("")}
      </svg>
      <p class="small"><span class="chip" style="border-color:#001030">Confirmed concern</span> <span class="chip sage">Legitimate exception</span> <span class="chip">Insufficient evidence or data error</span></p>
      <p class="small muted" style="margin-top:8px">${confirmed} of ${history.length} closed alerts confirmed (${Math.round(100 * confirmed / history.length)}%). Use <a href="#/strategy">Strategy and policy</a> to test how thresholds change workload and outcomes.</p>
    </div>
  </div>`;
  el.querySelectorAll("tr[data-href]").forEach((tr) => tr.addEventListener("click", (e) => { if (e.target.tagName !== "A") ctx.go(tr.dataset.href); }));
}
