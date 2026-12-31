// Run from repository root: node --test scripts/risk-intelligence-northvale-regression.mjs
// Data and module tests, not a browser acceptance test.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dedupedExposure,byPriority,slaStatus,outcomesByMonth } from "../public/fi-demo/assets/js/lib/reconcile.js";
import { simulate } from "../public/fi-demo/assets/js/lib/decision.js";
import { organisation,datasetAllowed,sessionKey,availableRoute } from "../public/fi-demo/assets/js/lib/organisations.js";
import { indexGraph,neighbours,shortestPath,layout,fit,renderSVG,investigationSeed } from "../public/fi-demo/assets/js/lib/graph.js";
const root="public/fi-demo/data/org/";
const read=p=>JSON.parse(readFileSync(root+p,"utf8"));
const alerts=read("alerts.json"),cases=read("cases.json"),history=read("history.json"),graph=read("graph.json");
test("Northvale baseline byte identity and referential integrity",()=>{
 const expected={"alerts.json":"c6b91afd4c3d440e06a589d271fd281dbb0a010c","cases.json":"4e83b161b8f6b1f11ba3c201e3f2f182791f0456","graph.json":"8a0f1896f9debead9c5df01fd55f18521c458716","history.json":"cf770dbfa82024cdc43c67866cc56939b4efac68"};
 for(const [p,sha] of Object.entries(expected)){const b=readFileSync(root+p);assert.equal(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),sha);}
 const ids=new Set(graph.nodes.map(n=>n.id));assert.equal(ids.size,2365);assert.equal(graph.edges.length,6361);assert.equal(new Set(graph.edges.map(e=>e.id)).size,6361);
 for(const e of graph.edges){assert.ok(ids.has(e.from)&&ids.has(e.to),e.id);}
 for(const c of cases.cases)assert.ok(c.alerts.every(id=>alerts.alerts.some(a=>a.id===id)));
});
test("portfolio and review history reconcile without double counting",()=>{
 const a=alerts.alerts,exp=dedupedExposure(a);assert.equal(a.length,11);assert.equal(exp.total,14382580);assert.equal(exp.naive,18600580);assert.equal(exp.rows,70);assert.deepEqual(exp.conflicts,[]);
 assert.equal(Object.values(byPriority(a)).reduce((x,y)=>x+y,0),11);
 // Deadlines are read at the dataset's own date, so the expected counts do not change as real time passes.
 const asOf=alerts.as_of.slice(0,10);assert.equal(asOf,"2026-12-01");
 const statuses=a.map(a=>slaStatus(a,asOf));assert.equal(statuses.filter(s=>s==="Overdue").length,1);assert.equal(statuses.filter(s=>s==="On track").length,10);
 assert.equal(cases.cases.filter(c=>c.status==="Pending supervisory review").length,1);
 assert.equal(outcomesByMonth(history.history).reduce((s,m)=>s+m.total,0),240);
});
test("all policies simulate their own historical population",()=>{
 assert.equal(Object.keys(history.policies).length,12);
 for(const [id,p] of Object.entries(history.policies)){const h=history.history.filter(x=>x.scenario_id===id);const out=simulate(h,p);assert.equal(out.total,h.length);assert.equal(out.urgent+out.standard+out.gather+out.none,h.length);assert.equal(out.routed,out.urgent+out.standard);}
});
test("actual Northvale graph: filtered neighbourhoods and SVGs for each alert",()=>{
 const ix=indexGraph(graph),f={categories:new Set(["ownership","identity","process","transaction"]),verifiedOnly:false,showInfra:false,asOf:"2026-12-01"};
 for(const a of alerts.alerts){const seed=investigationSeed(ix,a.focal.split("@")[0],a);assert.ok(seed&&ix.nodes.has(seed),a.id);assert.ok(a.entities.includes(seed),a.id+" unrelated seed");const ids=[...new Set([seed,...neighbours(ix,seed,f).slice(0,20).map(e=>e.from===seed?e.to:e.from)])];const visible=new Set(ids),edges=[...new Map(ids.flatMap(id=>neighbours(ix,id,f)).filter(e=>visible.has(e.from)&&visible.has(e.to)).map(e=>[e.id,e])).values()];const st={visible,pos:new Map([[seed,{x:0,y:0}]]),parent:new Map(ids.filter(i=>i!==seed).map(i=>[i,seed])),focal:seed,selected:seed,visibleEdges:edges,pathEdges:[],view:{x:0,y:0,k:1}};layout(st,ids,edges,seed);fit(st,900,620);const svg={innerHTML:""};renderSVG(svg,st,ix);assert.equal((svg.innerHTML.match(/class="node(?: |")/g)||[]).length,ids.length);assert.equal((svg.innerHTML.match(/class="edge(?: |")/g)||[]).length,edges.length);assert.doesNotMatch(svg.innerHTML,/NaN|Infinity/);}
});
test("organisation boundary and legacy state keys",()=>{const n=organisation("northvale");for(const p of ["alerts","cases","graph","history"])assert.ok(datasetAllowed(n,"org/"+p+".json"));for(const id of ["meridian","asterline"]){const o=organisation(id);assert.equal(datasetAllowed(o,"org/alerts.json"),false);assert.equal(availableRoute(o,"cases"),true);assert.notEqual(sessionKey(o,"audit"),sessionKey(n,"audit"));}assert.equal(sessionKey(n,"audit"),"mkfi.audit");});

test("transaction-centred alerts cannot open an unrelated default network",()=>{const ix=indexGraph(graph);const missing=alerts.alerts.filter(a=>!ix.nodes.has(a.focal.split("@")[0]));assert.equal(missing.length,3);for(const a of missing){const seed=investigationSeed(ix,"ACC-MULE1",a);assert.ok(a.entities.includes(seed));assert.ok(ix.nodes.has(seed));}assert.equal(investigationSeed(ix,"ACC-MULE1",{focal:"missing",entities:[]}),null);});
