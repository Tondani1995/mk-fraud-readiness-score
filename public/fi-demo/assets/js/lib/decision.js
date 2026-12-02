// Published decision and priority rules (specification v0.3, sections 4.3-4.4), used by the strategy
// lab to re-route alerts under a challenger policy. Parity with the Python engine is tested in
// tests/js/decision.test.mjs against cases exported by the build.
export const FAMILIES = ["primary", "recurrence", "graph", "internal", "independent"];

export function points(families, weights) {
  return families.reduce((s, f) => s + (weights[f] || 0), 0);
}

export function route(families, policy) {
  const has = (f) => families.includes(f);
  if (!has("primary")) return "NO_SCENARIO_ALERT";
  const p = points(families, policy.weights);
  if (p >= policy.urgent_threshold && has("internal") && has("independent")) return "URGENT_HUMAN_REVIEW";
  if (p >= policy.review_threshold && (has("internal") || has("independent"))) return "STANDARD_HUMAN_REVIEW";
  return "GATHER_EVIDENCE";
}

export function materiality(exposure, policy) {
  if (exposure === null || exposure === undefined) return "Not assessed";
  if (exposure >= policy.materiality_high_zar) return "High";
  if (exposure >= policy.materiality_low_zar) return "Moderate";
  return "Low";
}

export function priority(rec, mat, impact) {
  if (rec === "NO_SCENARIO_ALERT") return null;
  if (rec === "URGENT_HUMAN_REVIEW") return mat === "High" ? "P1" : mat === "Moderate" ? (impact === "High" ? "P1" : "P2") : "P3";
  if (rec === "STANDARD_HUMAN_REVIEW") return mat === "High" ? "P2" : mat === "Moderate" ? "P3" : "P4";
  return mat === "High" ? "P3" : "P4";
}

// Evaluate a policy over a labelled synthetic population (history + current alerts).
export function simulate(items, policy) {
  const out = { total: items.length, urgent: 0, standard: 0, gather: 0, none: 0, routed: 0, hours: 0, gatheringHours: 0, totalWorkHours: 0, confirmedRouted: 0, outcomesRouted: 0, missedConfirmed: 0, legitRouted: 0 };
  for (const it of items) {
    const r = route(it.families, policy);
    if (r === "URGENT_HUMAN_REVIEW") out.urgent++;
    else if (r === "STANDARD_HUMAN_REVIEW") out.standard++;
    else if (r === "GATHER_EVIDENCE") out.gather++;
    else out.none++;
    const reviewed = r === "URGENT_HUMAN_REVIEW" || r === "STANDARD_HUMAN_REVIEW";
    if (reviewed) { out.routed++; out.hours += it.review_hours || 0; }
    if(r === "GATHER_EVIDENCE")out.gatheringHours += it.review_hours || 0;
    if(reviewed||r === "GATHER_EVIDENCE")out.totalWorkHours += it.review_hours || 0;
    if (it.disposition) {
      if (reviewed) {
        out.outcomesRouted++;
        if (it.disposition === "Confirmed concern") out.confirmedRouted++;
        if (it.disposition === "Legitimate exception") out.legitRouted++;
      } else if (it.disposition === "Confirmed concern") out.missedConfirmed++;
    }
  }
  out.confirmedShare = out.outcomesRouted ? out.confirmedRouted / out.outcomesRouted : null;
  out.hours = Math.round(out.hours * 10) / 10;
  out.gatheringHours=Math.round(out.gatheringHours*10)/10;out.totalWorkHours=Math.round(out.totalWorkHours*10)/10;
  return out;
}
