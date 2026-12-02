import {curatedCase} from "./curated-cases.js";
import {indexBy,issuesFor,numeric,nonempty,validDate,excess,amountEqual,monetarySum,assessment} from "./data-integrity.js";
import {LABS,calculate,explain} from "./industry.js";
export const INSURANCE_RULES=Object.freeze({
 claims:{title:"Claimed asset integrity",measure:"Claim value under review",unit:"ZAR",threshold:0,max:1,step:1,mode:"asset",reference:"INS-001",owner:"Special investigations",next:"Obtain the incident report and assessor inspection; do not decline on an asset mismatch alone."},
 indemnity:{title:"Indemnity entitlement",measure:"Aggregate payments above policy entitlement",unit:"ZAR",threshold:10000,max:60000,step:5000,mode:"amount",reference:"INS-002",owner:"Claims finance",next:"Reconcile the full incident payment history, policy limits and approved adjustments."},
 ...{"repair":{"title":"Repair invoice integrity","measure":"Invoice value above assessed repair cost","unit":"ZAR","threshold":5000,"max":80000,"step":2500,"actual":"repair_invoices","baseline":"assessor_estimates","external":"repair_completion_records","field":"invoiced_amount","expected":"assessed_amount","check":"recorded_invoice","mode":"amount","reference":"INS-005","owner":"Claims cost control","next":"Obtain the itemised repair assessment and completion record; reconcile approved supplements before recovery."},"coverage":{"title":"Policy coverage integrity","measure":"Claimed value with coverage not in force","unit":"ZAR","threshold":0,"max":1,"step":1,"actual":"coverage_claims","baseline":"policy_periods","external":"policy_admin_extracts","mode":"coverage","owner":"Policy administration","next":"Confirm inception, cancellation, reinstatement and grace periods before any coverage decision."},"payout":{"title":"Payout destination integrity","measure":"Payments to a different beneficiary account","unit":"ZAR","threshold":0,"max":1,"step":1,"actual":"payout_instructions","baseline":"verified_beneficiaries","external":"payout_bank_receipts","mode":"identity","owner":"Claims finance","next":"Verify authorised beneficiary changes and bank receipt; do not reverse or freeze a payment on this signal alone."},"commission":{"title":"Intermediary commission integrity","measure":"Commission above contractual entitlement","unit":"ZAR","threshold":2500,"max":50000,"step":500,"actual":"commission_entries","baseline":"commission_entitlements","external":"commission_settlements","field":"paid_commission","expected":"entitled_commission","check":"settled_commission","mode":"amount","owner":"Intermediary oversight","next":"Reconcile premium basis, commission agreements, clawbacks and approved adjustments."},"duplicate":{"title":"Duplicate provider settlement","measure":"Aggregate settlement above invoice entitlement","unit":"ZAR","threshold":3000,"max":90000,"step":3000,"actual":"provider_payments","baseline":"provider_invoice_register","external":"provider_bank_settlements","mode":"aggregate","owner":"Accounts payable","next":"Review payment references, reversals, legitimate instalments and duplicate invoice references."},"credentials":{"title":"Provider authorisation integrity","measure":"Paid value with an expired provider approval","unit":"ZAR","threshold":0,"max":1,"step":1,"actual":"provider_services","baseline":"provider_approvals","external":"provider_register_extracts","mode":"credential","owner":"Provider network governance","next":"Confirm service date, provider approval status, extensions and register currency before intervention."}}
});
export const INSURANCE_CASES=Object.freeze([
 {id:"AST-C01",title:"Connected claims and repair network",rules:["claims","repair"],hypothesis:"Compare claim asset records, repair invoices and assessed costs. Shared repairers are investigative leads, not evidence of collusion."},
 {id:"AST-C02",title:"Indemnity and repeated provider payments",rules:["indemnity","duplicate"],hypothesis:"Reconcile distinct settlement records against incident and invoice entitlements. Do not add overlapping monetary measures."},
 {id:"AST-C03",title:"Beneficiary and policy coverage review",rules:["coverage","payout"],hypothesis:"Review coverage at loss date and authorised payout destinations. Legitimate changes and reinstatements may explain discrepancies."},
 {id:"AST-C04",title:"Intermediary and provider governance",rules:["commission","credentials"],hypothesis:"Review contractual commissions and provider approval periods, including exceptions and regulatory or contractual obligations."}
]);
const within=(date,start,end)=>date>=start&&date<=end;
export function assessInsurance(key,base,ext,threshold=INSURANCE_RULES[key].threshold){
 const d=INSURANCE_RULES[key];let rows;
 if(key==="claims"||key==="indemnity"){
  const t=base.tables,events=new Map(t.claims.map(r=>[key==="claims"?r.id:r.incident,r]));
  rows=calculate(key,t,threshold,true).rows.map(r=>{const claim=events.get(r.id),payout=claim&&t.payout_profiles.find(x=>x.claimant===claim.claimant);return {...r,period:claim?.period||"Unspecified",measureValue:key==="claims"?r.amount:r.delta,entities:explain(key,t,r.id)?.entities||[],refs:[...new Set([...r.refs,...(key==="indemnity"?[claim&&"claims:"+claim.id,payout&&"payout_profiles:"+payout.id].filter(Boolean):[])])],externalRefs:r.externalRef?r.externalRef.split(", "):[],owner:d.owner};});
 }else{
  const t=ext.tables,B=indexBy(t[d.baseline],"event"),X=indexBy(t[d.external],"event"),A=indexBy(t[d.actual],"id"),groups=new Map();
  for(const a of t[d.actual]){const id=d.mode==="aggregate"?a.group:a.id;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(a);}
  const bank=indexBy(t[d.external],"payment");
  rows=[...groups].map(([id,group])=>{
   const a=group[0],b=B.get(id),x=X.get(id);let observed,expected,delta,external=null,value,externalRefs=[],qualityIssues=[...issuesFor(B,id,"baseline"),...group.flatMap(r=>issuesFor(A,r.id,"event"))];
   if(d.mode==="amount"){observed=a[d.field];expected=b?.[d.expected]??null;delta=expected===null?null:excess(observed,expected);value=delta;external=x?amountEqual(x[d.check],observed):null;}
   if(d.mode==="coverage"){observed=a.loss_date;expected=b?b.cover_start+" to "+b.cover_end:null;delta=b?Number(!within(observed,b.cover_start,b.cover_end)):null;value=delta===null?null:delta*a.claimed_amount;external=x&&b?x.cover_start===b.cover_start&&x.cover_end===b.cover_end:null;}
   if(d.mode==="identity"){observed=a.destination;expected=b?.authorised_account??null;delta=b?Number(observed!==expected):null;value=delta===null?null:delta*a.paid_amount;external=x?x.received_account===observed&&amountEqual(x.received_amount,a.paid_amount):null;}
   if(d.mode==="credential"){observed=a.service_date;expected=b?b.approved_from+" to "+b.approved_until:null;delta=b?Number(!within(observed,b.approved_from,b.approved_until)):null;value=delta===null?null:delta*a.paid_amount;external=x&&b?x.approved_from===b.approved_from&&x.approved_until===b.approved_until:null;}
   if(d.mode==="aggregate"){const unique=[...new Map(group.map(r=>[r.id,r])).values()];observed=monetarySum(unique.map(r=>r.payment_amount));expected=b?.invoice_entitlement??null;delta=b?excess(observed,expected):null;value=delta;const xs=unique.map(r=>bank.get(r.id));external=xs.every(Boolean)?xs.every((v,i)=>!bank.conflicts.has(unique[i].id)&&amountEqual(v.settled_amount,unique[i].payment_amount)):null;externalRefs=xs.filter(Boolean).map(r=>d.external+":"+r.id);}
   if(X.conflicts.has(id)){external=null;x&&qualityIssues.push("Conflicting separate source records");}
   if(d.mode==="amount"||d.mode==="aggregate"){if(!numeric(observed)||!numeric(expected))qualityIssues.push("Invalid financial amount or entitlement");}
   if(d.mode==="coverage"||d.mode==="credential"){const from=d.mode==="coverage"?b?.cover_start:b?.approved_from,to=d.mode==="coverage"?b?.cover_end:b?.approved_until;if(!validDate(observed)||!validDate(from)||!validDate(to)||from>to||!numeric(a.claimed_amount??a.paid_amount))qualityIssues.push("Invalid date range or financial measure");}
   if(d.mode==="identity"&&(!nonempty(observed)||!nonempty(expected)||!numeric(a.paid_amount)))qualityIssues.push("Invalid beneficiary account or payment amount");
   if(!nonempty(a.claimant))qualityIssues.push("Missing claimant identifier");if(qualityIssues.length){delta=null;value=null;}
   if(x)externalRefs=[d.external+":"+x.id];
   const entities=[{token:a.claimant,role:"Policyholder",table:d.actual},{token:a.policy,role:"Policy reference",table:d.actual},{token:a.repairer,role:key==="commission"?"Commission recipient":"Recorded provider",table:d.actual},{token:a.intermediary,role:"Recorded intermediary",table:d.actual},{token:a.branch,role:"Claims branch",table:d.actual},...(a.destination?[{token:a.destination,role:"Payment destination",table:d.actual}]:[]),...(b?.authorised_account?[{token:b.authorised_account,role:"Authorised account",table:d.baseline}]:[])].filter((e,i,v)=>e.token&&v.findIndex(n=>n.token===e.token)===i);
   return {id,party:a.claimant,period:a.period,observed,expected,delta,measureValue:value,qualityIssues,external,externalRef:externalRefs.join(", ")||null,externalRefs,refs:[...group.map(r=>d.actual+":"+r.id),b&&d.baseline+":"+b.id].filter(Boolean),entities,owner:d.owner};
  });
 }
 return assessment(key,threshold,rows);
}
export function insurancePortfolio(base,ext){
 const assessments=Object.keys(INSURANCE_RULES).map(key=>assessInsurance(key,base,ext));
 const alerts=assessments.flatMap(a=>a.candidates.map(r=>({...r,key:a.key,id:a.key+":"+r.id,eventId:r.id,caseId:curatedCase("insurance",a.key+":"+r.id),priority:r.external!==true?"Evidence review":r.measureValue>=50000?"Priority review":"Standard review"})));
 const cases=INSURANCE_CASES.map(c=>({...c,alerts:alerts.filter(a=>a.caseId===c.id)}));
 return {assessments,alerts,cases,labels:{...base.labels,...ext.labels}};
}
export function reviewRoute(a){return a.external===true?"Separate source agrees":a.external===false?"Reconcile source conflict":"Obtain separate evidence";}
export function insuranceGraph(p){
 const nodes=new Map(),edges=[];const types={Policyholder:"person",Repairer:"repairer","Insured vehicle":"vehicle","Payout account":"bank_account",Organisation:"organisation",Site:"site",Policy:"policy",Incident:"entity"};
 for(const g of p.assessments)for(const r of g.rows){
  const id=g.key+":"+r.id,a=p.alerts.find(x=>x.id===id),entities=r.entities;
  for(const e of entities){const l=p.labels[e.token],n=nodes.get(e.token)||{id:e.token,label:l?.name||e.token,type:types[l?.type]||"entity",alerts:[]};if(a&&!n.alerts.includes(a.id))n.alerts.push(a.id);nodes.set(e.token,n);}
  const anchor=entities[0];if(!anchor)continue;
  for(const en of entities.slice(1)){if(en.token===anchor.token)continue;const records=r.refs.filter(x=>x.startsWith(en.table+":")||x.startsWith(anchor.table+":"));if(!records.length)continue;edges.push({id:id+":"+en.token,from:anchor.token,to:en.token,type:en.role,source:en.table,records,verified:false,method:"recorded co-occurrence",period:r.period,event:id});}
 }
 return {nodes:[...nodes.values()],edges:[...new Map(edges.map(e=>[e.id,e])).values()]};
}
export {reviewDecision as insuranceDecision} from "./review-workflow.js";
