import {minor,monetarySum} from "./data-integrity.js";
// Management information computed from the same alerts, cases and history the queues display.
// Tested in tests/js/reconcile.test.mjs: every dashboard figure must re-derive from row-level data.
export function dedupedExposure(alerts) {
  const rows = new Map(), conflicts = new Set();
  for (const a of alerts) {
   if(!Array.isArray(a.exposure_items)||!a.exposure_items.length){conflicts.add("Missing financial lineage: "+a.id);continue;}
   for (const i of a.exposure_items) {
    if (!i.row || !Number.isFinite(i.amount) || i.amount < 0) { conflicts.add(i.row || "missing event ID"); continue; }
    if (rows.has(i.row) && minor(rows.get(i.row)) !== minor(i.amount)) conflicts.add(i.row);
    else rows.set(i.row, i.amount);
  }
  }
  const total = monetarySum([...rows.values()]);
  return { total: conflicts.size ? null : total, conflicts: [...conflicts].sort(), rows: rows.size, naive: alerts.reduce((s, a) => s + (a.result.exposure_zar || 0), 0) };
}

export function byPriority(alerts) {
  const out = { P1: 0, P2: 0, P3: 0, P4: 0 };
  for (const a of alerts) if (a.result.intervention_priority) out[a.result.intervention_priority]++;
  return out;
}

export function concentration(alerts, key) {
  const m = new Map();
  for (const a of alerts) { const k = key(a); if (!m.has(k)) m.set(k, []); m.get(k).push(a); }
  return [...m.entries()].map(([key, group]) => ({key, alerts:group.length, exposure:dedupedExposure(group).total})).sort((x,y)=>(y.exposure ?? -1)-(x.exposure ?? -1));
}

// Entities that appear in several open alerts: the emerging concentrations a single alert cannot show.
export function sharedEntities(alerts, minAlerts = 3) {
  const m = new Map();
  for (const a of alerts) for (const e of new Set(a.entities)) m.set(e, [...(m.get(e) || []), a.id]);
  return [...m.entries()].filter(([, v]) => v.length >= minAlerts).map(([id, v]) => ({ id, alerts: v })).sort((x, y) => y.alerts.length - x.alerts.length);
}

export function outcomesByMonth(history) {
  const m = new Map();
  for (const h of history) {
    const k = h.closed.slice(0, 7);
    const cur = m.get(k) || { month: k, total: 0, confirmed: 0, legitimate: 0, insufficient: 0, error: 0, hours: 0 };
    cur.total++; cur.hours += h.review_hours;
    if (h.disposition === "Confirmed concern") cur.confirmed++;
    else if (h.disposition === "Legitimate exception") cur.legitimate++;
    else if (h.disposition === "Insufficient evidence") cur.insufficient++;
    else cur.error++;
    m.set(k, cur);
  }
  return [...m.values()].sort((a, b) => a.month.localeCompare(b.month));
}

// A deadline is read at the date the example's evidence was assessed, as the page states. The records are fixed, so the
// visitor's own date would make every one of them overdue. The date is required: there is no fall back to today.
export function slaStatus(alert, asAt) {
  if (!alert.sla_due || !asAt) return "—";
  if (alert.sla_due < asAt) return "Overdue";
  if (alert.sla_due === asAt) return "Due";
  return "On track";
}
export const deadlineReached = (alert, asAt) => ["Overdue", "Due"].includes(slaStatus(alert, asAt));
