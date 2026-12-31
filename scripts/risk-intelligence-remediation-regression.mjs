import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculate} from '../public/fi-demo/assets/js/lib/industry.js';
import {assessRetail,retailPortfolio,RETAIL_RULES} from '../public/fi-demo/assets/js/lib/retail-enterprise.js';
import {assessInsurance} from '../public/fi-demo/assets/js/lib/insurance-enterprise.js';
import {integrateMethodology,mergeSourceTables} from '../public/fi-demo/assets/js/lib/enterprise-methodology.js';
import {indexBy,amountEqual,excess,validDate} from '../public/fi-demo/assets/js/lib/data-integrity.js';
import {dedupedExposure,slaStatus,deadlineReached} from '../public/fi-demo/assets/js/lib/reconcile.js';
import {reviewDecision,mergeCaseDefinitions,mergeSectorCases,canReceiveReferral} from '../public/fi-demo/assets/js/lib/review-workflow.js';
import {simulate,route} from '../public/fi-demo/assets/js/lib/decision.js';
import {managementPack} from '../public/fi-demo/assets/js/lib/evidence-pack.js';
const read=p=>readFileSync(p,'utf8'),fixture=n=>JSON.parse(read('public/fi-demo/data/industry/'+n+'.json')),clone=structuredClone;
const base=fixture('retail'),ext=fixture('retail-enterprise'),insurance=fixture('insurance'),insExt=fixture('insurance-enterprise');
const why='Reconciled the named source records and recorded the next accountable review.';
// Item 17 first read deadlines at the visitor's own date. The example's dates are fixed, so from 4 December 2026 every alert was overdue.
test('17: review deadlines are read at the stated evidence date, and never fall back to the visitor\'s clock',()=>{
 assert.equal(slaStatus({sla_due:'2026-12-02'},'2026-12-02'),'Due');assert.equal(slaStatus({sla_due:'2026-12-03'},'2026-12-02'),'On track');assert.equal(slaStatus({sla_due:'2026-12-01'},'2026-12-02'),'Overdue');
 assert.equal(slaStatus({sla_due:'2026-12-02'}),'—');assert.equal(deadlineReached({sla_due:'2026-12-02'}),false);
 for(const view of ['overview','alerts']){const source=read('public/fi-demo/assets/js/views/'+view+'.js');assert.doesNotMatch(source,/slaStatus\(a\)|deadlineReached\(a\)/);assert.ok(source.includes('as_of.slice(0, 10)'));}
});
test('18: conflicting business keys quarantine the comparison independently of array order',()=>{
 for(const reverse of [false,true]){const x=clone(ext);x.tables.authorisation.push({...x.tables.authorisation[0],id:'other-source-id',approved_amount:5000});if(reverse)x.tables.authorisation.reverse();const r=assessRetail('payments',base,x);assert.equal(r.rows.find(r=>r.id==='PAY-001').delta,null);assert.ok(r.missing.some(r=>r.id==='PAY-001'));assert.ok(!r.candidates.some(r=>r.id==='PAY-001'));}
 const m=indexBy([{id:'one',nested:{a:1,b:2}},{nested:{b:2,a:1},id:'one'}],'id');assert.equal(m.conflicts.size,0);
 const x=clone(ext);x.tables.settlement.push(clone(x.tables.settlement[0]));assert.equal(assessRetail('payments',base,x).coverage.total,assessRetail('payments',base,ext).coverage.total);
});
test('19 and 21: absent/malformed amounts, dates and identity fail closed with reconciled coverage',()=>{
 for(const value of [null,undefined,'',NaN,Infinity,-1,'5800']){const x=clone(ext);x.tables.settlement[0].settled_amount=value;const r=assessRetail('payments',base,x);assert.equal(r.rows[0].delta,null);assert.equal(r.coverage.assessed+r.coverage.unassessed,r.coverage.total);const p=integrateMethodology(retailPortfolio(base,x),RETAIL_RULES,mergeSourceTables(base.tables,x.tables));const a=p.assessments.find(x=>x.key==='payments');assert.equal(a.missing.length,p.methodology.payments.counts.DATA_QUALITY_REVIEW);assert.ok(!p.alerts.some(a=>a.id==='payments:PAY-001'));}
 for(const [key,table,field] of [['coverage','coverage_claims','loss_date'],['payout','payout_instructions','destination'],['credentials','provider_services','service_date']]){const x=clone(insExt);x.tables[table][0][field]='';assert.equal(assessInsurance(key,insurance,x).rows[0].delta,null);}
 assert.equal(validDate('2026-02-30'),false);
});
test('20: shared refund/loyalty entitlement is consumed cumulatively with deterministic ordering',()=>{
 const t={refunds:[{id:'r1',sale:'s',customer:'c',amount:6000,destination:'d'},{id:'r2',sale:'s',customer:'c',amount:6000,destination:'d'}],sales:[{id:'s1',sale:'s',amount:10000}],authorisation:[{id:'a1',refund:'r1',approved_extra:0},{id:'a2',refund:'r2',approved_extra:0}],processor:[]};
 const r=calculate('refunds',t,1000);assert.deepEqual(r.rows.map(x=>x.delta),[0,2000]);assert.equal(r.candidates.length,1);t.refunds.reverse();assert.deepEqual(calculate('refunds',t,1000).rows.map(x=>x.delta),[0,2000]);
 t.refunds.push({id:'r3',sale:'s',customer:'c',amount:6000,destination:'d',reversal_of:'r2'});t.authorisation.push({id:'a3',refund:'r3',approved_extra:0});assert.equal(calculate('refunds',t,0).rows.find(r=>r.id==='r3').delta,0);
 t.refunds.push({id:'r4',sale:'s',customer:'c',amount:6000,destination:'d',reversal_of:'r2'});t.authorisation.push({id:'a4',refund:'r4',approved_extra:0});assert.equal(calculate('refunds',t,0).rows.find(r=>r.id==='r4').delta,null);
 const l={redemptions:[{id:'l1',customer:'c',points:600},{id:'l2',customer:'c',points:600}],loyalty_balance:[{id:'b',customer:'c',entitled_points:1000}],reward_settlements:[]};assert.deepEqual(calculate('loyalty',l,0).rows.map(x=>x.delta),[0,200]);
});
test('22 and 23: missing financial lineage is unknown, and money reconciles in cents',()=>{
 const a={id:'a',result:{exposure_zar:0.3},exposure_items:[{row:'r',amount:0.1+0.2}]},b={...a,id:'b',exposure_items:[{row:'r',amount:0.3}]};assert.equal(dedupedExposure([a,b]).total,0.3);assert.equal(dedupedExposure([{...a,exposure_items:[]}]).total,null);assert.ok(dedupedExposure([{...a,exposure_items:undefined}]).conflicts.length);assert.equal(amountEqual(0.1+0.2,0.3),true);assert.equal(excess(10.19,10),0.19);
});
test('24 and primary-gate explanation: workload includes evidence gathering; graph context alone never alerts',()=>{
 const p={weights:{primary:35,internal:25,independent:25,graph:10},urgent_threshold:80,review_threshold:55};const r=simulate([{families:['primary'],review_hours:7},{families:['primary','internal'],review_hours:3}],p);assert.equal(r.gatheringHours,7);assert.equal(r.totalWorkHours,10);assert.equal(route(['graph'],p),'NO_SCENARIO_ALERT');
});
test('25–27: accountable ownership, evidence-based closure, independent approval and controlled reopening',()=>{
 const detail={owner:'AN-03',due:'2026-12-05',disposition:'Legitimate exception',evidenceRefs:['ledger:r'],allowedEvidence:['ledger:r'],objectId:'a'};
 assert.equal(reviewDecision({status:'New'},'refer','AN-03',why,{}),null);
 const state=reviewDecision({status:'New'},'refer','AN-03',why,detail);assert.equal(state.owner,'AN-03');assert.equal(state.due,'2026-12-05');
 assert.equal(reviewDecision(state,'propose','SV-01',why,detail),null);assert.equal(reviewDecision(state,'propose','AN-03',why,{...detail,evidenceRefs:[]}),null);
 assert.equal(reviewDecision(state,'propose','AN-03',why,{...detail,disposition:'Duplicate of another record'}),null);
 assert.equal(reviewDecision(state,'propose','AN-03',why,{...detail,openChildren:1}),null);
 const pending=reviewDecision(state,'propose','AN-03',why,detail);assert.equal(reviewDecision(pending,'approve','AN-03',why),null);const closed=reviewDecision(pending,'approve','SV-01',why);assert.equal(closed.status,'Closed');assert.equal(closed.disposition,detail.disposition);assert.deepEqual(closed.evidenceRefs,['ledger:r']);assert.equal(reviewDecision(closed,'reopen','AN-03',why),null);assert.equal(reviewDecision(closed,'reopen','SV-01',why).status,'In review');
});
test('25 and 28: referrals link the receiving case, while unrelated control matches remain unassigned',()=>{
 const overrides={'alert:a':{case_id:'case2'}},ctx={overrides,override:(kind,id)=>overrides[kind+':'+id]||{}};
 assert.deepEqual(mergeCaseDefinitions([{id:'case1',alerts:['a']},{id:'case2',alerts:[]}],ctx).map(c=>c.alerts),[[],['a']]);
 assert.equal(mergeSectorCases({alerts:[{id:'a',key:'refunds',caseId:'case1'}],cases:[{id:'case1'},{id:'case2'}]},ctx).cases[1].alerts.length,1);
 const x=clone(ext);x.tables.settlement.push({...x.tables.settlement[0],id:'UNRELATED',party:'OTHER-PARTY'});x.tables.authorisation.push({id:'unrelated-baseline',event:'UNRELATED',approved_amount:0});assert.equal(retailPortfolio(base,x).alerts.find(a=>a.id==='payments:UNRELATED').caseId,null);
});
test('9, 26 and 34: management pack escapes content, contains provenance, ownership and limitations',()=>{
 const html=managementPack({organisation:'<script>unsafe</script>',alerts:[{id:'a',refs:['source:1'],status:'Assigned',owner:'AN-01',due:'2026-12-03'}],audit:[{action:'review',by:'AN-01',rationale:'<b>example</b>'}]});assert.ok(!html.includes('<script>unsafe'));for(const text of ['source:1','AN-01','2026-12-03','not confirmed losses','&lt;b&gt;example'])assert.ok(html.includes(text));
});
test('management diagnosis reconciles coverage and keeps non-monetary measures separate',()=>{
 const p=integrateMethodology(retailPortfolio(base,ext),RETAIL_RULES,mergeSourceTables(base.tables,ext.tables));
 const html=managementPack({organisation:'Meridian',alerts:p.alerts,coverage:p.assessments.map(a=>({key:a.key,...a.coverage})),quality:[{key:'payments',id:'PAY-QUALITY',issue:'Missing entitlement',owner:'AN-01',due:'2026-12-04'}]});
 for(const phrase of ['The management decision','18 open review candidates','158 of 162 event groups','4 require data-quality review','Priority review agenda','5000 points','18 units','Missing entitlement','Evidence register'])assert.ok(html.includes(phrase),phrase);
 assert.ok(!html.includes('STANDARD_HUMAN_REVIEW'));assert.ok(!html.includes('R5000 points'));
});

test('case referral cannot reopen a closed case or replace a pending review',()=>{
 assert.equal(canReceiveReferral({status:'Closed'}),false);
 assert.equal(canReceiveReferral({status:'Pending supervisory review'}),false);
 assert.equal(canReceiveReferral({status:'In review',pending:{by:'AN-03'}}),false);
 assert.equal(canReceiveReferral({status:'New'}),true);
});

import {contentRevision,revisionMismatch} from '../public/fi-demo/assets/js/lib/revision.js';
test('32 and 35: replay revisions identify exact policy content and reject silent substitutions',async()=>{
 const a=await contentRevision({policy_id:'same',weights:{primary:25,graph:25}}),b=await contentRevision({weights:{graph:25,primary:25},policy_id:'same'}),c=await contentRevision({policy_id:'same',weights:{primary:35,graph:25}});
 assert.equal(a,b);assert.notEqual(a,c);assert.equal(revisionMismatch(new URLSearchParams({policy:a}),{policy:a}),null);assert.equal(revisionMismatch(new URLSearchParams({policy:a}),{policy:c}),'policy');assert.equal(revisionMismatch(new URLSearchParams(),{policy:c}),null);
});
