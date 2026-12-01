import test from "node:test";
import assert from "node:assert/strict";
import {sectorNetworkScope,visibleSectorNodes,qualityRows} from "../public/fi-demo/assets/js/lib/sector-workspace.js";
import {sourceIndex} from "../public/fi-demo/assets/js/lib/enterprise-methodology.js";
const graph={nodes:["a","b","c","d"].map(id=>({id})),edges:[{from:"a",to:"b",event:"A"},{from:"a",to:"c",event:"B"},{from:"c",to:"d",event:"C"}]};
const alerts=[{id:"A",party:"a"},{id:"B",party:"a"},{id:"C",party:"c"}],p={alerts,cases:[{id:"case1",alerts:alerts.slice(0,2)}]};
test("sector investigations never substitute unrelated entities",()=>{const q=x=>({get:k=>x[k]??null});assert.equal(sectorNetworkScope(graph,p,q({alert:"unknown"}),"a"),null);assert.equal(sectorNetworkScope(graph,p,q({case:"unknown"}),"a"),null);assert.equal(sectorNetworkScope(graph,p,q({seed:"unknown"}),"a"),null);assert.equal(sectorNetworkScope(graph,p,q({alert:"C",case:"case1"}),"a"),null);assert.deepEqual([...sectorNetworkScope(graph,p,q({alert:"A",seed:"d"}),"a").scope].sort(),["a","b"]);assert.deepEqual([...sectorNetworkScope(graph,p,q({case:"case1"}),"a").scope].sort(),["a","b","c"]);assert.deepEqual([...visibleSectorNodes("a",[])],["a"]);assert.equal(sectorNetworkScope(graph,p,q({alert:"A",seed:"b"}),"a").seed,"b");});
test("data quality control filter and nested duplicate record conflict",()=>{const row={decision:{recommendation:"DATA_QUALITY_REVIEW"}},p={methodology:{one:{rows:[row]},two:{rows:[row]}}};assert.equal(qualityRows(p).length,2);assert.equal(qualityRows(p,"one").length,1);assert.equal(qualityRows(p,"missing").length,0);assert.equal(sourceIndex({t:[{id:"1",a:{n:1}},{id:"1",a:{n:2}}]}).conflicts.size,1);assert.equal(sourceIndex({t:[{id:"1",a:{n:1,m:2}},{a:{m:2,n:1},id:"1"}]}).conflicts.size,0);});

import {readFileSync} from "node:fs";
import {retailGraph,retailPortfolio} from "../public/fi-demo/assets/js/lib/retail-enterprise.js";
import {insuranceGraph,insurancePortfolio} from "../public/fi-demo/assets/js/lib/insurance-enterprise.js";
import {networkEvidence,evidenceNeighbourhood,evidencePath,connectedLeads,bundleEvidenceEdges,canvasAdmission} from "../public/fi-demo/assets/js/lib/network-intelligence.js";
const loadNetworkFixture=n=>JSON.parse(readFileSync("public/fi-demo/data/"+n+".json","utf8"));
test("network evidence counts are deduplicated and never mistake co-occurrence for verification",()=>{
 const e={id:"a",from:"x",to:"y",records:["one","one","two"],source:"ledger",event:"candidate",verified:false};
 const m=networkEvidence([e,{...e,id:"b"},{...e,id:"c",records:[]}],new Set(["candidate"]));
 assert.equal(m.records,2);assert.equal(m.candidates,1);assert.equal(m.relationships,2);assert.equal(m.sources,1);assert.equal(m.unverified,2);assert.equal(m.missing,1);
});
for(const [name,make,portfolio,base,extension,seed] of [
 ["Meridian",retailGraph,retailPortfolio,"industry/retail","industry/retail-enterprise","DEST-X"],
 ["Asterline",insuranceGraph,insurancePortfolio,"industry/insurance","industry/insurance-enterprise","ACCT-X"]
]){
 test(name+" bounded expansion, grouping and path tracing retain actual fixture evidence",()=>{
  const p=portfolio(loadNetworkFixture(base),loadNetworkFixture(extension)),g=make(p),openIds=new Set(p.alerts.map(a=>a.id));
  const n=evidenceNeighbourhood(g,[seed],{openIds,hops:2,limit:36}),original=new Map(g.edges.map(e=>[e.id,e]));
  assert.ok(n.scope.size>1&&n.scope.size<=36);assert.ok(n.edges.length>0);
  for(const e of n.edges){assert.equal(original.get(e.id),e);assert.ok(e.records.length);assert.equal(e.verified,false);}
  const grouped=bundleEvidenceEdges(n.edges);assert.deepEqual(grouped.flatMap(e=>e.memberIds||[e.id]).sort(),n.edges.map(e=>e.id).sort());
  const target=[...n.scope].find(id=>id!==seed),path=evidencePath(g,seed,target);
  assert.ok(path.length>0&&path.length<=2);assert.ok(path.every(e=>original.get(e.id)===e));assert.equal(evidencePath(g,seed,target,()=>false),null);assert.equal(evidencePath(g,seed,"not-an-entity"),null);
  const leads=connectedLeads(g,seed,n.edges,openIds);assert.ok(leads.length);assert.ok(leads.every(l=>l.edges.every(e=>e.from===seed||e.to===seed)));
  const a=p.alerts[0],scoped=evidenceNeighbourhood(g,[a.party],{eligible:e=>e.event===a.id,limit:36});
  assert.ok(scoped.edges.every(e=>e.event===a.id));assert.deepEqual([...evidenceNeighbourhood(g,[seed],{openIds,hops:2,limit:36}).scope],[...n.scope]);
  const highlighted=bundleEvidenceEdges(n.edges,path);assert.ok(highlighted.some(e=>(e.memberIds||[e.id]).includes(path[0].id)));assert.ok(highlighted.every(e=>!e.memberIds||e.memberIds.every(id=>path.some(x=>x.id===id)===path.some(x=>x.id===e.id))));
 });
}

test("canvas path admission rejects over-capacity paths atomically",()=>{const scope=new Set(Array.from({length:71},(_,i)=>"node-"+i));assert.deepEqual(canvasAdmission(scope,["node-0","new"]),{ok:true,size:72,added:1,limit:72});assert.deepEqual(canvasAdmission(scope,["new","second"]),{ok:false,size:73,added:2,limit:72});assert.equal(scope.size,71);});
