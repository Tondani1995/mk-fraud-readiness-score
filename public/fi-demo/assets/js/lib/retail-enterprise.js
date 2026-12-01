import { LABS, calculate, explain } from "./industry.js";
export const RETAIL_RULES = Object.freeze({
 refunds:{title:"Refund integrity",measure:"Refund above permitted entitlement",unit:"ZAR",threshold:1000,max:12000,step:500,reference:"RTL-001"},
 loyalty:{title:"Loyalty integrity",measure:"Redemption above available balance",unit:"points",threshold:500,max:6000,step:500,reference:"RTL-002"},
 ...{"payments":{"title":"Payment settlement integrity","measure":"Settlement above authorised value","unit":"ZAR","threshold":1000,"max":10000,"step":500,"actual":"settlement","expected":"authorisation","actualField":"settled_amount","expectedField":"approved_amount","corroboration":"bank_receipts","corroborationField":"received_amount"},"stock":{"title":"Inventory integrity","measure":"Unexplained stock shortfall","unit":"units","threshold":5,"max":50,"step":1,"actual":"stock_counts","expected":"stock_ledger","actualField":"counted_units","expectedField":"expected_units","corroboration":"independent_counts","corroborationField":"counted_units","reverse":true},"overrides":{"title":"Employee override integrity","measure":"Discount above authorised limit","unit":"ZAR","threshold":200,"max":3000,"step":100,"actual":"discounts","expected":"discount_approvals","actualField":"discount_amount","expectedField":"approved_amount","corroboration":"pos_journal","corroborationField":"discount_amount"},"suppliers":{"title":"Supplier invoice integrity","measure":"Invoiced amount above accepted delivery value","unit":"ZAR","threshold":2000,"max":30000,"step":1000,"actual":"supplier_invoices","expected":"goods_receipts","actualField":"invoice_amount","expectedField":"accepted_value","corroboration":"accounts_payable","corroborationField":"invoice_amount"}}
});
export const RETAIL_CASES = Object.freeze([
 {id:"MER-C01",title:"Connected customer, refund and loyalty review",rules:["refunds","loyalty","payments","overrides"],hypothesis:"Examine the selected events involving the shared customer group, payment destination and employee. Connections establish review leads, not common ownership or collusion."},
 {id:"MER-C02",title:"Repeated stock shortfall",rules:["stock"],hypothesis:"Reconcile physical counts with the stock ledger and independent recounts before attributing the discrepancy to theft or process error."},
 {id:"MER-C03",title:"Supplier delivery and invoice discrepancies",rules:["suppliers"],hypothesis:"Reconcile invoiced amounts with accepted deliveries and accounts payable records. Establish whether the discrepancy is a legitimate adjustment, error or misconduct."}
]);
export function assessRetail(key,base,extension,threshold=RETAIL_RULES[key].threshold){
 const d=RETAIL_RULES[key];let rows;
 if(key==="refunds"||key==="loyalty"){
 const t=base.tables;const events=new Map(t[key==="refunds"?"refunds":"redemptions"].map(r=>[r.id,r]));
 rows=calculate(key,t,threshold,true).rows.map(r=>({...r,period:events.get(r.id)?.period||"Unspecified",entities:explain(key,t,r.id)?.entities||[]}));
 }else{
 const t=extension.tables,baseline=new Map(t[d.expected].map(r=>[r.event,r])),independent=new Map(t[d.corroboration].map(r=>[r.event,r]));
 rows=t[d.actual].map(r=>{const b=baseline.get(r.id),x=independent.get(r.id),observed=r[d.actualField],expected=b?.[d.expectedField]??null;return {id:r.id,party:r.party,period:r.period,observed,expected,delta:expected===null?null:Math.max(0,d.reverse?expected-observed:observed-expected),external:x?x[d.corroborationField]===observed:null,externalRef:x?d.corroboration+":"+x.id:null,refs:[d.actual+":"+r.id,b&&d.expected+":"+b.id].filter(Boolean),entities:[{token:r.party,role:"Recorded party",table:d.actual},{token:r.related,role:"Related entity",table:d.actual},{token:r.site,role:"Operating site",table:d.actual}].filter((e,i,a)=>a.findIndex(x=>x.token===e.token)===i)};});
 }
 return {key,threshold,rows,candidates:rows.filter(r=>r.delta!==null&&r.delta>threshold),missing:rows.filter(r=>r.delta===null)};
}
export function retailPortfolio(base,extension){
 const assessments=Object.keys(RETAIL_RULES).map(key=>assessRetail(key,base,extension));
 const alerts=assessments.flatMap(a=>a.candidates.map(r=>({...r,key:a.key,id:a.key+":"+r.id,eventId:r.id,caseId:RETAIL_CASES.find(c=>c.rules.includes(a.key)).id})));
 const cases=RETAIL_CASES.map(c=>({...c,alerts:alerts.filter(a=>a.caseId===c.id)}));
 return {assessments,alerts,cases,labels:{...base.labels,...extension.labels}};
}
export function reviewRoute(a){return a.external===true?"Corroborated discrepancy":a.external===false?"Reconcile source conflict":"Obtain separate evidence";}
export function retailGraph(portfolio){
 const nodes=new Map(),edges=[];const type={Customer:"person",Cashier:"employee","Payment card":"card","Registered handset":"phone",Site:"site",Organisation:"organisation","Contact identifier":"contact","Stock item":"entity"};
 for(const group of portfolio.assessments)for(const r of group.rows){
 const alert=portfolio.alerts.find(a=>a.key===group.key&&a.eventId===r.id);
 for(const e of r.entities){
 const label=portfolio.labels[e.token];const n=nodes.get(e.token)||{id:e.token,label:label?.name||e.token,type:type[label?.type]||"entity",alerts:[]};
 if(alert&&!n.alerts.includes(alert.id))n.alerts.push(alert.id);nodes.set(e.token,n);
 }
 // Relationships are recorded co-occurrences within an operating event, not inferred ownership.
 const anchor=r.entities[0];if(!anchor)continue;
 for(const en of r.entities.slice(1)){if(en.token===anchor.token)continue;edges.push({id:group.key+":"+r.id+":"+en.token,from:anchor.token,to:en.token,type:en.role,source:en.table,records:r.refs.filter(x=>x.startsWith(en.table+":")||x.startsWith(anchor.table+":")),verified:false,method:"recorded co-occurrence",period:r.period,event:group.key+":"+r.id});}
 }
 return {nodes:[...nodes.values()],edges};
}
export function retailDecision(state,action,role,rationale){
 if(!["AN-01","AN-03","SV-01"].includes(role)||String(rationale||"").trim().length<20||state.status==="Closed")return null;
 const supervisor=role==="SV-01";
 if(action==="review"&&!state.pending)return {...state,status:"In review"};
 if(action==="propose"&&!supervisor&&!state.pending)return {...state,status:"Pending supervisory review",pending:{by:role,rationale}};
 if(action==="approve"&&supervisor&&state.pending&&state.pending.by!==role)return {...state,status:"Closed",pending:null};
 if(action==="return"&&supervisor&&state.pending&&state.pending.by!==role)return {...state,status:"In review",pending:null};
 return null;
}
