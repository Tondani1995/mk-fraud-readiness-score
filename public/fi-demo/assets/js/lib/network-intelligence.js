// Evidence navigation, not a fraud score. Only existing source-backed edges are admitted.
import {esc} from "./format.js";
const refs=e=>Array.isArray(e.records)?e.records.filter(x=>typeof x==="string"&&x.length):[];
const cmp=(a,b)=>String(a).localeCompare(String(b),"en");
export function networkEvidence(edges,openIds=new Set()){
 const recorded=edges.filter(e=>refs(e).length),events=new Set(recorded.map(e=>e.event).filter(Boolean));
 return {relationships:recorded.length,records:new Set(recorded.flatMap(refs)).size,sources:new Set(recorded.map(e=>e.source).filter(Boolean)).size,events:events.size,candidates:[...events].filter(id=>openIds.has(id)).length,unverified:recorded.filter(e=>!e.verified||e.method==="probabilistic").length,shared:recorded.filter(e=>e.shared_infrastructure).length,missing:edges.length-recorded.length};
}
export function evidenceNeighbourhood(graph,seeds,{eligible=()=>true,openIds=new Set(),hops=2,limit=36}={}){
 const ids=new Set(graph.nodes.map(n=>n.id)),scope=new Set(seeds.filter(id=>ids.has(id))),parents=new Map(),all=graph.edges.filter(e=>ids.has(e.from)&&ids.has(e.to)&&refs(e).length&&eligible(e));
 let frontier=[...scope];
 for(let hop=1;hop<=hops&&frontier.length&&scope.size<limit;hop++){
  const leads=new Map(),front=new Set(frontier);
  for(const e of all)for(const [a,b] of [[e.from,e.to],[e.to,e.from]]){
   if(!front.has(a)||scope.has(b))continue;
   const lead=leads.get(b)||{id:b,parent:a,events:new Set(),records:new Set(),alerts:new Set(),sources:new Set(),direct:0};
   if(e.event)lead.events.add(e.event);if(openIds.has(e.event))lead.alerts.add(e.event);
   for(const r of refs(e))lead.records.add(r);if(e.source)lead.sources.add(e.source);
   if(e.verified&&!e.shared_infrastructure&&e.method!=="probabilistic")lead.direct++;
   leads.set(b,lead);
  }
  frontier=[];
  for(const lead of [...leads.values()].sort((a,b)=>b.alerts.size-a.alerts.size||b.events.size-a.events.size||b.direct-a.direct||b.sources.size-a.sources.size||b.records.size-a.records.size||cmp(a.id,b.id)).slice(0,Math.max(0,limit-scope.size))){scope.add(lead.id);parents.set(lead.id,lead.parent);frontier.push(lead.id);}
 }
 return {scope,parents,edges:all.filter(e=>scope.has(e.from)&&scope.has(e.to)),further:new Set(all.flatMap(e=>scope.has(e.from)&&!scope.has(e.to)?[e.to]:scope.has(e.to)&&!scope.has(e.from)?[e.from]:[])).size};
}
export function evidencePath(graph,start,end,eligible=()=>true,maxHops=6){
 const ids=new Set(graph.nodes.map(n=>n.id));if(!ids.has(start)||!ids.has(end))return null;if(start===end)return [];
 const adj=new Map();for(const e of graph.edges){if(!ids.has(e.from)||!ids.has(e.to)||!refs(e).length||!eligible(e))continue;for(const a of [e.from,e.to]){if(!adj.has(a))adj.set(a,[]);adj.get(a).push(e);}}
 for(const list of adj.values())list.sort((a,b)=>cmp(a.id,b.id));
 const seen=new Map([[start,null]]);let frontier=[start];
 for(let h=0;h<maxHops&&frontier.length;h++){const next=[];for(const a of frontier)for(const e of adj.get(a)||[]){const b=e.from===a?e.to:e.from;if(seen.has(b))continue;seen.set(b,{from:a,edge:e});if(b===end){const path=[];for(let k=b;k!==start;){const item=seen.get(k);path.unshift(item.edge);k=item.from;}return path;}next.push(b);}frontier=next;}return null;
}
export function connectedLeads(graph,selected,edges,openIds=new Set()){
 const nodes=new Map(graph.nodes.map(n=>[n.id,n])),groups=new Map();
 for(const e of edges){if(!refs(e).length||(e.from!==selected&&e.to!==selected))continue;const id=e.from===selected?e.to:e.from;if(!nodes.has(id))continue;const group=groups.get(id)||[];group.push(e);groups.set(id,group);}
 return [...groups].map(([id,edges])=>({id,label:nodes.get(id).label,edges,...networkEvidence(edges,openIds)})).sort((a,b)=>b.candidates-a.candidates||b.events-a.events||b.records-a.records||cmp(a.id,b.id));
}
export function evidenceSummary(edges,openIds,sector=false){
 const m=networkEvidence(edges,openIds);
 return '<div class="network-evidence-metrics" aria-label="Visible evidence coverage">'+[["Source-backed links",m.relationships],["Distinct record references",m.records],["Source labels",m.sources],sector?["Linked open candidates",m.candidates]:["Unverified links",m.unverified]].map(([label,n])=>'<div><strong>'+n.toLocaleString("en-ZA")+'</strong><span>'+esc(label)+'</span></div>').join("")+'</div><p class="network-caveat">'+(sector?'Recorded co-occurrence is not verified ownership or collusion. Repeated records and source labels do not establish independent corroboration.':'Source labels and record references are not independent corroboration. Unverified and shared-infrastructure links require separate assessment.')+(m.missing?' '+m.missing+' links lack record references.':'')+'</p>';
}
export function leadSummary(graph,selected,edges,openIds,sector=false){
 const top=connectedLeads(graph,selected,edges,openIds).slice(0,5);
 return '<section class="network-leads"><h3>Connected evidence</h3><p class="small muted">Ranked by recorded evidence coverage, not fraud probability. Select a lead to explore.</p>'+(top.length?top.map(l=>'<button type="button" class="network-lead" data-network-lead="'+esc(l.id)+'"><span><b>'+esc(l.label)+'</b><small>'+l.relationships+' links · '+l.records+' distinct references'+(sector?' · '+l.events+' event groups':'')+'</small></span><span class="network-lead-action" aria-hidden="true">→</span></button>').join(""):'<p class="empty">No source-backed links under the current filters.</p>')+'</section>';
}

// Collapse parallel recorded associations for presentation only; retain every member and source reference.
export function bundleEvidenceEdges(edges,pathEdges=[]){
 const path=new Set(pathEdges.map(e=>e.id)),groups=new Map();
 for(const e of edges){
  const key=JSON.stringify([e.from,e.to,e.type,e.method,e.verified,e.category,e.shared_infrastructure,path.has(e.id)]);
  const g=groups.get(key)||[];g.push(e);groups.set(key,g);
 }
 return [...groups.values()].map(group=>group.length===1?group[0]:({...group[0],memberIds:group.map(e=>e.id),bundleCount:group.length,records:[...new Set(group.flatMap(refs))],bundleSources:[...new Set(group.map(e=>e.source).filter(Boolean))],bundleEvents:[...new Set(group.map(e=>e.event).filter(Boolean))]}));
}

// Check complete path admission before changing the canvas; never silently truncate evidence.
export function canvasAdmission(scope,ids,limit=72){const next=new Set([...scope,...ids]);return {ok:next.size<=limit,size:next.size,added:next.size-scope.size,limit};}
