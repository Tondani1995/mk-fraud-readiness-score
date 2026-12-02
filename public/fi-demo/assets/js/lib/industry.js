import { money } from "./format.js";
import {indexBy,issuesFor,nonempty,numeric,minor,amountEqual,excess,assessment,monetarySum} from "./data-integrity.js";
// Feature-level calculations over raw tables; independent observations are never reused as score points.
// No fraud probability or operational hold is inferred. Threshold tuning changes the candidate set.
export const LABS = {
  refunds:{sector:'retail',title:'Refunds above entitlement',unit:'ZAR',threshold:1000,max:12000,step:500,desc:'Reconcile the refund amount to the original sale and approved extra entitlement.',source:'RTL-001'},
  loyalty:{sector:'retail',title:'Loyalty points beyond balance',unit:'points',threshold:500,max:6000,step:500,desc:'Compare each redemption with independently recorded available points.',source:'RTL-002'},
  claims:{sector:'insurance',title:'Claims naming a different vehicle',unit:'mismatch count',threshold:0,max:1,step:1,desc:'Compare the claimed asset with the incident record; inspect independently recorded payouts and incident reports.',source:'INS-001'},
  indemnity:{sector:'insurance',title:'Payments above the indemnity limit',unit:'ZAR',threshold:10000,max:60000,step:5000,desc:'Aggregate payments by incident before comparing them with total indemnity entitlement.',source:'INS-002'}
};
export function calculate(kind,T,threshold,external=true){
 const rows=[],by=indexBy;
 if(kind==='refunds'||kind==='loyalty'){
  const isRefund=kind==='refunds',events=T[isRefund?'refunds':'redemptions']||[],primary=by(events,'id');
  const baselines=by(T[isRefund?'sales':'loyalty_balance'],isRefund?'sale':'customer'),auth=by(T.authorisation||[],'refund');
  const checks=by(T[isRefund?'processor':'reward_settlements'],isRefund?'refund':'redemption'),devices=by(T.device_registry||[],'customer');
  const groups=new Map();for(const r of events){const key=isRefund?r.sale:r.customer;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
  for(const [key,group] of groups){
   const b=baselines.get(key),ordered=[...new Map(group.map(r=>[r.id,r])).values()].sort((a,b)=>String(a.event_at||a.id).localeCompare(String(b.event_at||b.id))||a.id.localeCompare(b.id));
   let consumed=0;const earlier=[],reversed=new Set();
   for(const r of ordered){
    const unit=isRefund?'ZAR':'points',raw=isRefund?r.amount:r.points,value=isRefund?minor(raw):numeric(raw)?raw:null,opening=isRefund?minor(b?.amount):numeric(b?.entitled_points)?b.entitled_points:null;
    const a=isRefund?auth.get(r.id):null,x=checks.get(r.id),d=devices.get(r.customer),extra=isRefund?minor(a?.approved_extra):numeric(r.earned_points??0)?(r.earned_points??0):null;
    const qualityIssues=[...issuesFor(baselines,key,'entitlement'),...issuesFor(primary,r.id,'event'),...(isRefund?issuesFor(auth,r.id,'authorisation'):[])];
    if(!Number.isFinite(consumed))qualityIssues.push('Prior ledger event is unassessable');
    if(value===null||opening===null||extra===null)qualityIssues.push('Invalid amount, balance or entitlement');
    if(!nonempty(r.id)||!nonempty(r.customer)||!nonempty(key))qualityIssues.push('Required event or party identifier is missing');
    const prior=r.reversal_of?earlier.find(e=>e.id===r.reversal_of):null;
    if(r.reversal_of&&(!prior||reversed.has(r.reversal_of)||value!== (isRefund?minor(prior.amount):prior.points)))qualityIssues.push('Invalid or repeated reversal reference');
    const expected=qualityIssues.length?null:Math.max(0,opening-consumed+extra)/(isRefund?100:1);
    const delta=qualityIssues.length?null:r.reversal_of?0:excess(raw,expected,unit);
    const refs=[...(earlier.map(e=>(isRefund?'refunds:':'redemptions:')+e.id)),(isRefund?'refunds:':'redemptions:')+r.id,b&&(isRefund?'sales:':'loyalty_balance:')+b.id,...(isRefund?[...earlier,r].map(e=>auth.get(e.id)).filter(Boolean).map(e=>'authorisation:'+e.id):[d&&'device_registry:'+d.id])].filter(Boolean);
    const checkValid=x&&!checks.conflicts.has(r.id),agrees=checkValid?(isRefund?amountEqual(x.settled_amount,r.amount)&&x.destination===r.destination:amountEqual(x.points,r.points,'points')):null;
    rows.push({id:r.id,party:r.customer,observed:raw,expected,delta,qualityIssues,links:isRefund?[r.customer,r.cashier,r.destination]:[r.customer,d?.device].filter(Boolean),refs:[...new Set(refs)],external:external?agrees:null,externalRef:external&&checkValid?(isRefund?'processor:':'reward_settlements:')+x.id:null,ledgerScope:'Cumulative consumption within the supplied entitlement window; stable event ordering, not a historical availability assertion'});
    if(!qualityIssues.length){if(r.reversal_of){consumed=Math.max(0,consumed-value);reversed.add(r.reversal_of);}else consumed+=value-extra;}else consumed=NaN;
    earlier.push(r);
   }
  }
 }else if(kind==='claims'){
  const incidents=by(T.incident_internal,'incident'),pay=by(T.payout_profiles,'claimant'),ext=by(T.independent_incident,'incident'),claims=by(T.claims,'id');
  for(const c of T.claims){const i=incidents.get(c.incident),p=pay.get(c.claimant),x=ext.get(c.incident),qualityIssues=[...issuesFor(incidents,c.incident,'incident'),...issuesFor(claims,c.id,'claim')];
   if(!nonempty(c.asset)||!nonempty(i?.verified_asset)||!numeric(c.amount))qualityIssues.push('Invalid asset identifier or claim amount');
   rows.push({id:c.id,party:c.claimant,observed:c.asset,expected:i?.verified_asset??null,delta:qualityIssues.length?null:Number(c.asset!==i.verified_asset),amount:c.amount,qualityIssues,links:[c.claimant,c.repairer,p?.account,c.asset,i?.verified_asset].filter(Boolean),refs:[`claims:${c.id}`,i&&`incident_internal:${i.id}`,p&&`payout_profiles:${p.id}`].filter(Boolean),external:external&&x&&i&&!ext.conflicts.has(c.incident)?x.asset===i.verified_asset&&x.asset!==c.asset:null,externalRef:external&&x&&!ext.conflicts.has(c.incident)?`independent_incident:${x.id}`:null});}
 }else if(kind==='indemnity'){
  const limits=by(T.indemnity_limits,'incident'),settle=by(T.bank_settlements,'payment'),claims=by(T.claims,'incident'),payments=by(T.indemnity_payments,'id'),groups=new Map();
  for(const p of T.indemnity_payments){if(!groups.has(p.incident))groups.set(p.incident,[]);groups.get(p.incident).push(p);}
  for(const [id,ps] of groups){const l=limits.get(id),c=claims.get(id),unique=[...new Map(ps.map(p=>[p.id,p])).values()],amount=monetarySum(unique.map(p=>p.amount)),xs=unique.map(p=>settle.get(p.id));
   const qualityIssues=[...issuesFor(limits,id,'indemnity limit'),...unique.flatMap(p=>issuesFor(payments,p.id,'payment'))];if(amount===null||!numeric(l?.entitlement))qualityIssues.push('Invalid settlement or entitlement');
   rows.push({id,party:c?.claimant??id,observed:amount,expected:l?.entitlement??null,delta:qualityIssues.length?null:excess(amount,l.entitlement),qualityIssues,links:[c?.claimant,id,c?.repairer].filter(Boolean),refs:[...unique.map(p=>`indemnity_payments:${p.id}`),l&&`indemnity_limits:${l.id}`].filter(Boolean),external:external&&xs.every(Boolean)?xs.every((x,i)=>!settle.conflicts.has(unique[i].id)&&amountEqual(x.amount,unique[i].amount)):null,externalRef:external&&xs.every(Boolean)?xs.map(x=>`bank_settlements:${x.id}`).join(', '):null});}
 }
 const result=assessment(kind,threshold,rows);return {...result,externalIncluded:external,total:monetarySum(result.candidates.map(r=>kind==='claims'?r.amount:r.delta))??0};
}

// ---------------------------------------------------------------------------------------------------------
// Presentation helpers for the guided labs. They read the same source tables as calculate() and never change
// what it selects; they explain it in words: who is connected, from which record, and how common that link is.
export const TABLE_NAME = {
  sales: "Point-of-sale ledger", refunds: "Refunds ledger", authorisation: "Refund authorisations", processor: "Card processor settlements",
  loyalty_balance: "Loyalty balances", redemptions: "Redemptions", device_registry: "Device registry", reward_settlements: "Reward settlements",
  claims: "Claims register", incident_internal: "Incident records", independent_incident: "Independent incident reports", payout_profiles: "Payout profiles",
  indemnity_limits: "Policy indemnity limits", indemnity_payments: "Indemnity payments", bank_settlements: "Bank settlements",
};
// The source tables each investigation reads, in the order a reviewer would open them.
export const LAB_TABLES = {
  refunds: ["refunds", "sales", "authorisation", "processor"], loyalty: ["redemptions", "loyalty_balance", "device_registry", "reward_settlements"],
  claims: ["claims", "incident_internal", "independent_incident", "payout_profiles"], indemnity: ["indemnity_payments", "indemnity_limits", "bank_settlements", "claims", "payout_profiles"],
};
export const LAB_TEXT = {
  refunds: { env: "Meridian Consumer Group", noun: "refunds", one: "refund", measure: "above what the sale and any approved extra allow",
    next: "Ask the store manager to review these refunds with the cashier's till records before any recovery or disciplinary step." },
  loyalty: { env: "Meridian Consumer Group", noun: "redemptions", one: "redemption", measure: "beyond the points the members actually had",
    next: "Ask loyalty operations to confirm the shared handset registrations and suspend further redemptions only after that review." },
  claims: { env: "Asterline Assurance", noun: "claims", one: "claim", measure: "where the vehicle claimed is not the vehicle on the incident record",
    next: "Refer these claims to the special investigations unit for an assessor inspection; do not decline on this evidence alone." },
  indemnity: { env: "Asterline Assurance", noun: "incidents", one: "incident", measure: "where payments add up to more than the policy allows",
    next: "Ask claims finance to reconcile the split payments with the bank before any recovery is requested." },
};

const by = (xs, k) => new Map(xs.map((x) => [x[k], x]));

// The entities behind one event, each with its role and the table that states the link.
export function explain(kind, T, id) {
  const e = [];
  const add = (token, role, table) => { if (token) e.push({ token, role, table }); };
  if (kind === "refunds") {
    const r = T.refunds.find((x) => x.id === id); if (!r) return null;
    const s = by(T.sales, "sale").get(r.sale), a = by(T.authorisation, "refund").get(r.id), x = by(T.processor, "refund").get(r.id), ledger=calculate("refunds",T,0).rows.find(x=>x.id===id);
    add(r.customer, "Customer", "refunds"); add(r.cashier, "Processed by", "refunds"); add(r.destination, "Refund paid to", "refunds");
    if (s && s.tender !== r.destination) add(s.tender, "Card used at purchase", "sales");
    return { entities: e, observed: r.amount, expected: ledger?.expected??null, base: s?.amount ?? null, extra: a?.approved_extra ?? 0,
      tables: ["refunds", s && "sales", a && "authorisation"].filter(Boolean), check: x ? { table: "processor", agrees: amountEqual(x.settled_amount,r.amount) && x.destination === r.destination } : null,
      sameCard: s ? s.tender === r.destination : null };
  }
  if (kind === "loyalty") {
    const r = T.redemptions.find((x) => x.id === id); if (!r) return null;
    const b = by(T.loyalty_balance, "customer").get(r.customer), d = by(T.device_registry, "customer").get(r.customer), x = by(T.reward_settlements, "redemption").get(r.id);
    add(r.customer, "Member", "redemptions"); add(d?.device, "Registered handset", "device_registry");
    return { entities: e, observed: r.points, expected: calculate("loyalty",T,0).rows.find(x=>x.id===id)?.expected??null, tables: ["redemptions", b && "loyalty_balance", d && "device_registry"].filter(Boolean),
      check: x ? { table: "reward_settlements", agrees: x.points === r.points } : null };
  }
  if (kind === "claims") {
    const c = T.claims.find((x) => x.id === id); if (!c) return null;
    const i = by(T.incident_internal, "incident").get(c.incident), p = by(T.payout_profiles, "claimant").get(c.claimant), x = by(T.independent_incident, "incident").get(c.incident);
    add(c.claimant, "Policyholder", "claims"); add(c.repairer, "Repairer", "claims"); add(p?.account, "Paid into", "payout_profiles");
    add(c.asset, "Vehicle claimed", "claims"); if (i && i.verified_asset !== c.asset) add(i.verified_asset, "Vehicle on incident record", "incident_internal");
    return { entities: e, observed: c.asset, expected: i?.verified_asset ?? null, amount: c.amount, tables: ["claims", i && "incident_internal", p && "payout_profiles"].filter(Boolean),
      check: x && i ? { table: "independent_incident", agrees: x.asset === i.verified_asset && x.asset !== c.asset } : null };
  }
  if (kind === "indemnity") {
    const ps = T.indemnity_payments.filter((x) => x.incident === id); if (!ps.length) return null;
    const c = by(T.claims, "incident").get(id), l = by(T.indemnity_limits, "incident").get(id), p = c && by(T.payout_profiles, "claimant").get(c.claimant);
    const unique = [...by(ps, "id").values()], settle = by(T.bank_settlements, "payment");
    add(c?.claimant, "Policyholder", "claims"); add(c?.repairer, "Repairer", "claims"); add(p?.account, "Paid into", "payout_profiles");
    const xs = unique.map((u) => settle.get(u.id));
    return { entities: e, observed: unique.reduce((s, u) => s + u.amount, 0), expected: l?.entitlement ?? null, payments: unique.map((u) => u.amount),
      tables: ["indemnity_payments", l && "indemnity_limits", c && "claims"].filter(Boolean),
      check: xs.every(Boolean) ? { table: "bank_settlements", agrees: xs.every((x, k) => amountEqual(x.amount,unique[k].amount)) } : null };
  }
  return null;
}

// How common each linked entity is: on how many of all events, and on how many flagged ones.
export function connections(kind, T, rows, candidates) {
  const flagged = new Set(candidates.map((r) => r.id)), map = new Map();
  for (const r of rows) {
    const x = explain(kind, T, r.id); if (!x) continue;
    for (const en of x.entities) {
      const m = map.get(en.token) || { token: en.token, roles: new Set(), tables: new Set(), all: new Set(), flagged: new Set() };
      m.roles.add(en.role); m.tables.add(en.table); m.all.add(r.id); if (flagged.has(r.id)) m.flagged.add(r.id);
      map.set(en.token, m);
    }
  }
  return map;
}

// The executive reading of a lab, computed from the same result: what was found, what connects it,
// how common those connections are, what a separate source says, and the proportionate next step.
export function summarise(kind, T, result, labels = {}) {
  const t = LAB_TEXT[kind], n = result.candidates.length, name = (k) => labels[k]?.name || k;
  const amount = kind === "loyalty" ? `${result.total.toLocaleString("en-ZA")} points` : money(result.total);
  const out = [];
  if (!n) {
    const assessed = result.rows.length - result.missing.length;
    out.push(assessed ? `None of the ${assessed} ${result.missing.length ? "assessed " : ""}${t.noun} is flagged at this tolerance.` : `No ${t.noun} could be assessed at this tolerance.`);
    if (result.missing.length) out.push(`${result.missing.length} ${result.missing.length === 1 ? t.one : t.noun} could not be assessed because a source record is missing.`);
    return out;
  }
  const N = result.rows.length;
  out.push({
    refunds: `${n} of ${N} refunds paid out more than the sale and any approved extra allowed: ${amount} in total.`,
    loyalty: `${n} of ${N} redemptions used more points than the member had: ${amount} in excess.`,
    claims: `${n} of ${N} claims, worth ${amount}, name a different vehicle from the one on the incident record.`,
    indemnity: `For ${n} of ${N} incidents, payments add up to more than the policy allows: ${amount} over the limit.`,
  }[kind]);
  const links = [...connections(kind, T, result.rows, result.candidates).values()].filter((m) => m.flagged.size > 1).sort((a, b) => b.flagged.size - a.flagged.size);
  for (const m of links.slice(0, 2)) {
    const other = m.all.size - m.flagged.size, type = (labels[m.token]?.type || "").toLowerCase();
    out.push(other > 0
      ? `${name(m.token)} (${type}) is on ${m.flagged.size} of them, but also on ${other} ${other === 1 ? t.one : t.noun} within tolerance, so the link alone is not a finding.`
      : `${name(m.token)} (${type}) is on ${m.flagged.size === n ? "all " + n : m.flagged.size} of them and on no other ${t.one}.`);
  }
  const checked = result.candidates.filter((r) => r.external !== null);
  if (checked.length) {
    const ok = checked.filter((r) => r.external === true).length, src = TABLE_NAME[explain(kind, T, checked[0].id)?.check?.table] || "A separate source";
    const what = checked.length === 1 ? t.one : t.noun;
    out.push(ok === checked.length ? `${src} back up the finding on ${checked.length === 1 ? "the" : "all " + checked.length} flagged ${what}.`
      : `${src} back up the finding on ${ok} of the ${checked.length} flagged ${what}; the rest need checking.`);
  } else out.push(result.externalIncluded === false ? "Separate-source evidence is switched off, so nothing here is corroborated yet." : "No separate-source evidence is available for the flagged events; obtain it before relying on the finding.");
  if (checked.length && checked.length < n) out.push(`${n - checked.length} flagged ${n - checked.length === 1 ? t.one : t.noun} lack separate-source evidence.`);
  if (result.missing.length) out.push(`${result.missing.length} ${result.missing.length === 1 ? t.one : t.noun} could not be assessed because a source record is missing.`);
  out.push(t.next);
  return out;
}
