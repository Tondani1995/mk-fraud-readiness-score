// Shared sector navigation and data-quality presentation contracts.
export function sectorNetworkScope(graph,portfolio,query,defaultSeed){
 const ids=new Set(graph.nodes.map(n=>n.id)),alertId=query.get("alert"),caseId=query.get("case"),requested=query.get("seed");
 const alert=portfolio.alerts.find(a=>a.id===alertId),reviewCase=portfolio.cases.find(c=>c.id===caseId);
 if(alertId&&!alert||caseId&&!reviewCase||alert&&reviewCase&&!reviewCase.alerts.some(a=>a.id===alert.id))return null;
 const events=new Set(alert?[alert.id]:reviewCase?reviewCase.alerts.map(a=>a.id):[]);
 const scoped=alert||reviewCase?graph.edges.filter(e=>events.has(e.event)):[];
 const linked=new Set(scoped.flatMap(e=>[e.from,e.to]));
 const primary=alert?.party||reviewCase?.alerts[0]?.party;
 if(primary&&ids.has(primary))linked.add(primary);
 const seed=alert||reviewCase?(linked.has(requested)?requested:linked.has(primary)?primary:[...linked][0]):requested?(ids.has(requested)?requested:null):ids.has(defaultSeed)?defaultSeed:graph.nodes[0]?.id;
 if(!seed||!ids.has(seed))return null;
 return {seed,events,scope:alert||reviewCase?new Set([seed,...linked]):new Set([seed,...graph.edges.filter(e=>e.from===seed||e.to===seed).flatMap(e=>[e.from,e.to])]),restricted:!!(alert||reviewCase)};
}
export function visibleSectorNodes(selected,edges){return new Set([selected,...edges.flatMap(e=>[e.from,e.to])]);}
export function qualityRows(p,key=""){return Object.entries(p.methodology).filter(([k])=>!key||k===key).flatMap(([key,x])=>x.rows.filter(r=>r.decision.recommendation==="DATA_QUALITY_REVIEW").map(r=>({key,...r})));}
