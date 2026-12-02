import {esc,date} from './format.js';
import {validDate} from './data-integrity.js';
export const DISPOSITIONS=Object.freeze(['Confirmed concern: refer for investigation','Legitimate exception','Data or process error','Insufficient evidence','Duplicate of another record']);
const permitted=new Set(['AN-01','AN-02','AN-03','SV-01']);
export function reviewDecision(state,action,role,rationale,detail={}){
 if(!permitted.has(role)||String(rationale||'').trim().length<20)return null;
 const supervisor=role==='SV-01';
 if(state.status==='Closed')return action==='reopen'&&supervisor?{...state,status:'In review',pending:null,disposition:null,reopenedReason:rationale}:null;
 if(state.pending){
  if(!supervisor||state.pending.by===role)return null;
  if(action==='approve'&&DISPOSITIONS.includes(state.pending.disposition)&&state.pending.evidenceRefs?.length)return {...state,status:'Closed',pending:null,disposition:state.pending.disposition,duplicateOf:state.pending.duplicateOf||null,evidenceRefs:state.pending.evidenceRefs,closureRationale:state.pending.rationale,approvalRationale:rationale};
  if(action==='return')return {...state,status:'In review',pending:null};
  return null;
 }
 const owner=detail.owner||role,due=detail.due;
 if(!permitted.has(owner)||!validDate(due))return null;
 if(action==='propose'){
  if(detail.openChildren>0&&String(detail.unresolvedReason||'').trim().length<20)return null;
  if(supervisor||!DISPOSITIONS.includes(detail.disposition))return null;
  if(detail.disposition==='Duplicate of another record'&&(!detail.duplicateOf||detail.duplicateOf===detail.objectId))return null;
  if(!detail.evidenceRefs?.length||detail.allowedEvidence&&detail.evidenceRefs.some(x=>!detail.allowedEvidence.includes(x)))return null;
  return {...state,owner,due,status:'Pending supervisory review',pending:{by:role,rationale,disposition:detail.disposition,duplicateOf:detail.duplicateOf||null,evidenceRefs:detail.evidenceRefs,unresolvedReason:detail.unresolvedReason||null}};
 }
 if(['review','assign','request','refer','escalate'].includes(action))return {...state,owner,assignee:owner,due,status:action==='assign'?'Assigned':action==='escalate'?'Escalated for time-critical review':'In review',lastAction:action};
 return null;
}
export function decisionHistory(ctx,id){const rows=ctx.audit.filter(a=>a.object===id);return `<section class="decision-history"><h3>Decision history</h3>${rows.length?'<ol class="audit-entries">'+rows.map(a=>`<li><div class="audit-meta">${esc(a.at)} · ${esc(ctx.analysts[a.by]||a.by)}</div><strong>${esc(a.action)}</strong><p>${esc(a.rationale)}</p>${a.evidenceRefs?.length?`<p class="small">Evidence: ${esc(a.evidenceRefs.join(', '))}</p>`:''}${a.previousStatus||a.newStatus?`<p class="small">${esc(a.previousStatus||'New')} → ${esc(a.newStatus||'Recorded')}</p>`:''}</li>`).join('')+'</ol>':'<p class="empty">No decisions recorded for this record in this session.</p>'}</section>`;}
export function reviewForm(state,ctx,options={}){
 const open=!state.pending&&state.status!=='Closed',supervisor=ctx.isSupervisor();
 const actions=state.status==='Closed'?(supervisor?[['reopen','Reopen with further evidence']]:[]):state.pending?(supervisor&&state.pending.by!==ctx.role?[['approve','Approve closure'],['return','Return for more evidence']]:[]):[['review','Record review'],['assign','Assign review'],['request','Request further evidence'],...(options.kind==='alert'?[['refer','Refer for case review']]:[]),['escalate','Escalate time-critical concern'],...(!supervisor?[['propose','Propose closure for independent review']]:[])];
 const due=state.due||state.sla_due||new Date(Date.now()+2*86400000).toISOString().slice(0,10);
 return `<h2>Review and governance</h2><p class="sub">${esc(state.status||'New')} · ${esc(ctx.analysts[ctx.role])}${state.owner?' · owner '+esc(ctx.analysts[state.owner]||state.owner):''}${state.due?' · review by '+esc(date(state.due)):''}</p>${state.pending?`<p class="callout">Closure proposed by ${esc(ctx.analysts[state.pending.by])}: ${esc(state.pending.disposition)}. ${esc(state.pending.rationale)}</p>`:''}${state.disposition?`<p>Disposition: ${esc(state.disposition)}${state.duplicateOf?' · original '+esc(state.duplicateOf):''}</p>`:''}${actions.length?`<form id="reviewForm" class="grid" style="gap:12px"><div class="field"><label for="reviewAction">Decision</label><select id="reviewAction">${actions.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></div>${open?`<div class="field"><label for="reviewOwner">Accountable reviewer</label><select id="reviewOwner">${Object.entries(ctx.analysts).map(([id,n])=>`<option value="${id}" ${id===(Object.hasOwn(ctx.analysts,state.owner)?state.owner:state.assignee||ctx.role)?'selected':''}>${esc(n)}</option>`).join('')}</select></div><div class="field"><label for="reviewDue">Review due date</label><input id="reviewDue" type="date" value="${esc(due)}" required></div><div id="closureFields" hidden>${options.openChildren?`<div class="field"><label for="reviewOpenReason">Handling of ${options.openChildren} unresolved linked alerts</label><textarea id="reviewOpenReason"></textarea><span class="hint">At least 20 characters explaining retained ownership and next steps.</span></div>`:""}<div class="field"><label for="reviewDisposition">Closure outcome</label><select id="reviewDisposition">${DISPOSITIONS.map(d=>`<option>${esc(d)}</option>`).join('')}</select></div><div class="field"><label for="reviewDuplicate">Original record for duplicate closure</label><select id="reviewDuplicate"><option value="">Select when closing as duplicate</option>${(options.targets||[]).filter(x=>x.id!==options.id).map(x=>`<option value="${esc(x.id)}">${esc(x.title||x.id)}</option>`).join('')}</select></div><div class="field"><label for="reviewEvidence">Evidence references relied on</label><select id="reviewEvidence" multiple size="3">${[...new Set(options.evidence||[])].map(ref=>`<option>${esc(ref)}</option>`).join('')}</select><span class="hint">Select at least one supporting source for closure.</span></div></div>${options.kind==='alert'?`<div class="field" id="referralFields" hidden><label for="reviewCase">Receiving case</label><select id="reviewCase"><option value="">Create a separate review case</option>${(options.cases||[]).map(c=>`<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</select></div>`:''}`:''}<div class="field"><label for="reviewWhy">Evidence and rationale</label><textarea id="reviewWhy" minlength="20" required></textarea><span class="hint">Use fictional details. At least 20 characters, describing the evidence and next action.</span></div><button class="btn small" type="submit">Record decision</button><p id="reviewMessage" role="status"></p></form>`:'<p class="small">Await independent review, or use a supervisor to reopen a closed record with reasons.</p>'}<p class="small muted">Demonstration-session workflow. No payment hold, claim denial, external message or disciplinary action is executed.</p>${decisionHistory(ctx,options.id)}`;
}
export function bindReview(el,ctx,state,options,redraw){
 const form=el.querySelector('#reviewForm');if(!form)return;
 const q=id=>form.querySelector(id),refresh=()=>{if(q('#closureFields'))q('#closureFields').hidden=q('#reviewAction').value!=='propose';if(q('#referralFields'))q('#referralFields').hidden=q('#reviewAction').value!=='refer';};
 q('#reviewAction').onchange=refresh;refresh();
 form.onsubmit=e=>{e.preventDefault();const action=q('#reviewAction').value,why=q('#reviewWhy').value.trim(),detail={owner:q('#reviewOwner')?.value,due:q('#reviewDue')?.value,disposition:q('#reviewDisposition')?.value,duplicateOf:q('#reviewDuplicate')?.value,objectId:options.id,evidenceRefs:[...(q('#reviewEvidence')?.selectedOptions||[])].map(x=>x.value),allowedEvidence:options.evidence||[],openChildren:options.openChildren||0,unresolvedReason:q("#reviewOpenReason")?.value};
  if(detail.duplicateOf&&!(options.targets||[]).some(x=>x.id===detail.duplicateOf)){q('#reviewMessage').textContent='Choose an existing original record.';return;}
  const next=reviewDecision(state,action,ctx.role,why,detail);if(!next){q('#reviewMessage').textContent='Check the reviewer, due date, evidence, duplicate reference and permitted decision. Closure needs an independent supervisor.';q('#reviewWhy').focus();return;}
  if(action==='refer'){const chosen=q('#reviewCase')?.value;if(chosen&&!(options.cases||[]).some(c=>c.id===chosen)){q('#reviewMessage').textContent='Choose an existing receiving case.';return;}next.case_id=ctx.referAlert(options.id,{caseId:chosen,title:options.title,owner:detail.owner,due:detail.due,rationale:why});}
  ctx.setOverride(options.kind,options.id,next);ctx.record({object:options.id,action:q('#reviewAction').selectedOptions[0].text,code:action.toUpperCase(),rationale:why,evidenceRefs:detail.evidenceRefs,previousStatus:state.status,newStatus:next.status,owner:next.owner,due:next.due,caseId:next.case_id||null,disposition:next.disposition||next.pending?.disposition||null});ctx.toast('Decision and accountable next step recorded for this session.');redraw();el.querySelector('#reviewAction')?.focus();
 };
}
export function mergeCaseDefinitions(definitions,ctx){
 return [...definitions,...customCaseDefinitions(ctx).filter(c=>!definitions.some(x=>x.id===c.id))].map(c=>({...c,alerts:[...new Set([...c.alerts.filter(id=>!ctx.override('alert',id).case_id||ctx.override('alert',id).case_id===c.id),...Object.entries(ctx.overrides).filter(([k,v])=>k.startsWith('alert:')&&v.case_id===c.id).map(([k])=>k.slice(6))])]}));
}
export function customCaseDefinitions(ctx){return Object.entries(ctx.overrides).filter(([key,value])=>key.startsWith('case:')&&value.definition).map(([,value])=>value.definition);}
export function mergeSectorCases(p,ctx){
 const alerts=p.alerts.map(a=>({...a,caseId:ctx.override('alert',a.id).case_id||a.caseId}));
 const definitions=[...p.cases,...customCaseDefinitions(ctx).filter(c=>!p.cases.some(x=>x.id===c.id))];
 return {...p,alerts,cases:definitions.map(c=>({...c,rules:c.rules||[...new Set(alerts.filter(a=>a.caseId===c.id).map(a=>a.key))],alerts:alerts.filter(a=>a.caseId===c.id)}))};
}
