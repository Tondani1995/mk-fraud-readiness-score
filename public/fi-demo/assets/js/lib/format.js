// Formatting and labelling shared by the site and the workspace. Pure functions (unit-tested in Node).
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const zar = new Intl.NumberFormat("en-ZA", { maximumFractionDigits: 2 });
export const money = (n) => (n === null || n === undefined ? "Not assessed" : "R" + zar.format(n).replace(/[\u00a0\u202f ]/g, "\u00a0"));
export const moneyShort = (n) => {
  if (n === null || n === undefined) return "—";
  if (n >= 1e6) return "R" + (n / 1e6).toFixed(n >= 1e8 ? 0 : 2).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "") + "m";
  if (n >= 1e3) return "R" + Math.round(n / 1e3) + "k";
  return "R" + n;
};
export const date = (s) => {
  if (!s) return "—";
  const d = new Date(s.length === 10 ? s + "T12:00:00+02:00" : s);
  return d.toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });
};
export const REC = {
  URGENT_HUMAN_REVIEW: "Urgent review",
  STANDARD_HUMAN_REVIEW: "Standard review",
  GATHER_EVIDENCE: "Gather evidence",
  REVIEW_CONFLICT_OR_EXCEPTION: "Reconcile conflict or exception",
  DATA_QUALITY_REVIEW: "Data quality review",
  ENTITY_RESOLUTION_REVIEW: "Entity resolution review",
  NO_SCENARIO_ALERT: "No scenario alert",
};
export const FAMILY = { primary: "Primary indicator", recurrence: "Recurrence", graph: "Relationship", internal: "Internal corroboration", independent: "Independent corroboration" };
export const PROFILE = {
  payment_integrity: "Payment integrity", collusion_network: "Collusion and networks", fulfilment_verification: "Fulfilment verification",
  behavioural_anomaly: "Behavioural anomaly", identity_access: "Identity and access",
};
export const CONDITION = {
  corroborated: "Corroborated concern", internal_only: "Internal evidence only", benign_exception: "Approved legitimate exception", normal: "Normal activity",
  missing_baseline: "Missing baseline", stale_independent: "Stale external evidence", contradictory: "Contradictory evidence", graph_only: "Relationship only",
  weak_signal: "Weak signal", duplicate_replay: "Duplicated records", future_independent: "Future-dated evidence", cross_tenant_independent: "Out-of-scope evidence",
  shared_infrastructure: "Shared infrastructure", unverified_link: "Unverified relationship", correlated_independent: "Non-independent corroboration",
  unit_mismatch: "Incompatible measures", conflicting_duplicate: "Conflicting records", conflicting_corroboration: "Conflicting corroboration",
  late_arriving_independent: "Evidence arrived after the decision", ingested_after_decision: "Evidence ingested after the decision",
  invalid_quality_independent: "Evidence failed quality checks", recurrence_single: "Only one earlier recurrence", low_materiality: "Low financial materiality",
  lineage_overlap: "Same source row reused", ambiguous_entity: "Ambiguous entity match", ambiguous_entity_only: "Ambiguous match is the only corroboration",
  stale_baseline: "Stale baseline", self_approved_exception: "Self-approved exception", mismatched_baseline_window: "Baseline from another period",
  external_unavailable: "External evidence unavailable", late_external: "External evidence arrived late", approved_exception: "Approved exception",
  contradiction: "Contradictory evidence", missing_source: "Missing source table", benign_baseline: "Normal activity",
};
export const label = (map, k) => map[k] || String(k).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
// Visitors read words, not internal codes. Engine codes (P1, table:row) stay in data, tests and exports.
export const PRIORITY = { P1: "Critical", P2: "High", P3: "Medium", P4: "Low" };
export const prioWord = (p) => (p ? PRIORITY[p] || p : "None");
export const prioChip = (p) => (p ? `<span class="chip ${p.toLowerCase()}">${PRIORITY[p] || p}</span>` : `<span class="chip p4">None</span>`);
export const SOURCE_RECORD = {
  bank_changes: "Bank details change", supplier_master: "Supplier record", directors: "Director appointment", avs_checks: "Verification check",
  employees: "Employee record", payments: "Payment", purchase_orders: "Purchase order", invoices: "Invoice", refunds: "Refund", tenders: "Tender",
  bids: "Bid", derived: "Calculated value", declarations: "Interest declaration", payroll: "Payroll entry", hr_onboarding: "Onboarding record", site_access: "Site access entry",
  email_log: "Email record", doa_register: "Delegation of authority", related_party_register: "Related-party register entry", work_orders: "Work order",
  contractor_invoices: "Contractor invoice", processor_settlements: "Card settlement", bank_statement: "Bank statement line", sales: "Sale",
};
// "bank_changes:BC-0412" -> "Bank details change". The reference itself is kept for tooltips and exports only.
export const recordWord = (ref) => {
  const t = String(ref ?? "").split(":")[0];
  return SOURCE_RECORD[t] || label({}, t);
};
export const sentence = (s) => String(s ?? "").replace(/^./, (c) => c.toUpperCase());
export const riskText = (r) => (r === null || r === undefined ? "Not assessable" : `${r}/100`);

// ["payments:PAY-D1", "payments:PAY-D2", "bank_changes:BC-0412"] -> "Payment (2), Bank details change".
export const sourceRecords = (refs) => {
  const n = new Map();
  for (const r of refs || []) { const w = recordWord(r); n.set(w, (n.get(w) || 0) + 1); }
  return [...n].map(([w, k]) => (k > 1 ? `${w} (${k})` : w)).join(", ");
};
export const KIND = {
  observed: "Observed activity", baseline: "Expected level", link: "Relationship", internal: "Internal record",
  independent: "Independent verification", exposure: "Value at stake",
};
// Fixture vocabulary ("device token", "contact identifier X01") reads as jargon; visitors see the plain noun.
export const plain = (s) => String(s ?? "").replace(/\s*\b(token|identifier)\b(\s+X\d+)?/gi, "").replace(/\s+X\d+\b/g, "").replace(/\s{2,}/g, " ").trim();
export const FINDING = { supports_concern: "Supports the concern", contradicts_concern: "Contradicts the concern", neutral: "Neither supports nor contradicts" };
// Source-table placeholders ("SUP-A", "ACCT-X", "PERSON-B", "CARD-3") read as "Supplier A", "Account X", "Person B", "Card 3".
const TOKEN = { SUP: "Supplier", CTR: "Contractor", EMP: "Employee", PERSON: "Person", CUS: "Customer", OWNER: "Owner", ACC: "Account", ACCT: "Account",
  CARD: "Card", DEST: "Destination account", ASSET: "Asset", PUMP: "Pump", GROUP: "Group", REP: "Repairer", HH: "Household", DEV: "Device", MEM: "Member", POL: "Policy" };
export const tokenWord = (v) => {
  const m = /^([A-Z]+)-([A-Z0-9]+)$/.exec(String(v ?? ""));
  if (m && TOKEN[m[1]]) return `${TOKEN[m[1]]} ${m[2].replace(/^0+(?=\d)/, "")}`;
  if (/^[A-Z]{4,}$/.test(String(v ?? ""))) return sentence(String(v).toLowerCase());
  return v;
};
