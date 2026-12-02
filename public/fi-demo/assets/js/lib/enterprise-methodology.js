// Conservative sector adapter; original decision engine and policies unchanged.
import {points,route,materiality,priority} from "./decision.js";
export const SECTOR_POLICY=Object.freeze({policy_id:"MKRI-sector-review-v1.0",weights:Object.freeze({primary:35,recurrence:5,graph:10,internal:25,independent:25}),urgent_threshold:80,review_threshold:55,materiality_low_zar:10000,materiality_high_zar:50000,operational_impact:"Moderate"});
export const REVIEW_LABELS=Object.freeze({NO_SCENARIO_ALERT:"No candidate selected",GATHER_EVIDENCE:"Gather or reconcile evidence",STANDARD_HUMAN_REVIEW:"Standard human review",URGENT_HUMAN_REVIEW:"Urgent human review",DATA_QUALITY_REVIEW:"Data quality review"});
const refList=r=>[...new Set(r.externalRefs||String(r.externalRef||"").split(", ").filter(Boolean))];
export function mergeSourceTables(...sources){const out={};for(const tables of sources)for(const [table,rows] of Object.entries(tables))out[table]=[...(out[table]||[]),...rows];return out;}
const canonical=x=>JSON.stringify(x,(_,value)=>value&&typeof value==="object"&&!Array.isArray(value)?Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])):value);
export function sourceIndex(tables){
 const records=new Map(),conflicts=new Set();
 for(const [table,rows] of Object.entries(tables))for(const row of rows){const ref=table+":"+row.id;if(records.has(ref)&&canonical(records.get(ref))!==canonical(row))conflicts.add(ref);else records.set(ref,row);}
 return {records,conflicts};
}
export function evaluateSectorRow(row,rule,threshold,index){
 const refs=[...new Set(row.refs||[])],extra=refList(row),all=[...refs,...extra];
 const unresolved=all.filter(ref=>!index.records.has(ref)||index.conflicts.has(ref));
 const overlap=extra.some(ref=>refs.includes(ref)||refs.some(r=>r.split(":")[0]===ref.split(":")[0]));
 const usable=Number.isFinite(row.delta)&&row.expected!==null&&row.expected!==undefined&&refs.length>=2&&!unresolved.length&&!(row.qualityIssues||[]).length;
 const primary=usable&&row.delta>threshold;
 const agreement=primary&&row.external===true&&extra.length>0&&!overlap;
 const families=primary?["primary",...(agreement?["internal"]:[])]:[];
 // The engine's internal family is used as a conservative separate-record corroboration
 // slot. It does not establish source independence. No recurrence/graph/independent points.
 const recommendation=!usable?"DATA_QUALITY_REVIEW":route(families,SECTOR_POLICY);
 const amount=rule.unit==="ZAR"&&usable?(row.measureValue??row.delta):null;
 const exposure=Number.isFinite(amount)&&amount>=0?amount:null;
 const mat=materiality(exposure,SECTOR_POLICY);
 return {policy:SECTOR_POLICY.policy_id,primary,agreement,families,reviewPoints:points(families,SECTOR_POLICY.weights),recommendation,materiality:mat,exposure,priority:recommendation==="DATA_QUALITY_REVIEW"?null:priority(recommendation,mat,SECTOR_POLICY.operational_impact),evidence:!usable?(row.qualityIssues?.join("; ")||"Baseline or source lineage unresolved"):row.external===false?"Separate source conflicts":row.external===null||!extra.length?"Separate evidence unavailable":overlap?"Source overlap prevents corroboration":row.external===true?"Separate record agrees; independence unverified":"Separate evidence unavailable",unresolved,overlap,refs,extra,recurrenceAwarded:false,graphAwarded:false,independenceEstablished:false,timingReview:primary&&mat==="High"?"Assess time-critical escalation: high financial measure; confirm deadline and operational consequences independently of evidence points.":null};
}
const validPeriod=x=>/^\d{4}-(0[1-9]|1[0-2])$/.test(x||"");
const linkTypes=new Set(["Processed by","Refund paid to","Registered handset","Related entity","Repairer","Paid into","Recorded provider","Recorded intermediary","Payment destination","Commission recipient"]);
export function sectorContext(row,assessment){
 const earlier=validPeriod(row.period)?assessment.candidates.filter(r=>r.id!==row.id&&validPeriod(r.period)&&r.period<row.period):[];
 const recurrence=[...new Set(earlier.filter(r=>r.party===row.party).map(r=>r.period))].sort();
 const links=(row.entities||[]).filter(e=>e.token!==row.party&&linkTypes.has(e.role));
 const shared=links.map(e=>({token:e.token,role:e.role,peers:[...new Set(earlier.filter(r=>r.party!==row.party&&(r.entities||[]).some(x=>x.token===e.token&&linkTypes.has(x.role))).map(r=>r.party))]})).filter(e=>e.peers.length);
 return {recurrence,shared,scope:"Earlier reporting cohorts in the same control; no as-of availability or independence established"};
}
export function assessMethodology(assessment,rule,tables){
 const index=sourceIndex(tables),rows=assessment.rows.map(row=>({row,decision:evaluateSectorRow(row,rule,assessment.threshold,index)}));
 const counts=Object.fromEntries(Object.keys(REVIEW_LABELS).map(k=>[k,0]));
 for(const r of rows)counts[r.decision.recommendation]++;
 return {rows,counts};
}
export function integrateMethodology(portfolio,rules,tables){
 const assessments=Object.fromEntries(portfolio.assessments.map(a=>[a.key,assessMethodology(a,rules[a.key],tables)]));
 const alerts=portfolio.alerts.map(a=>{const d=assessments[a.key].rows.find(x=>x.row.id===a.eventId)?.decision;if(!d)throw Error("Missing decision for "+a.id);return {...a,methodology:{...d,...sectorContext(a,portfolio.assessments.find(x=>x.key===a.key))}};});
 const eligibleAlerts=alerts.filter(a=>a.methodology.recommendation!=="DATA_QUALITY_REVIEW");
 const reconciled=portfolio.assessments.map(a=>{const method=assessments[a.key];return {...a,missing:method.rows.filter(x=>x.decision.recommendation==="DATA_QUALITY_REVIEW").map(x=>x.row),coverage:{total:a.rows.length,assessed:method.rows.filter(x=>x.decision.recommendation!=="DATA_QUALITY_REVIEW").length,unassessed:method.counts.DATA_QUALITY_REVIEW}};});
 return {...portfolio,assessments:reconciled,alerts:eligibleAlerts,cases:portfolio.cases.map(c=>({...c,alerts:eligibleAlerts.filter(a=>a.caseId===c.id)})),methodology:assessments};
}
