import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {retailPortfolio,assessRetail,retailGraph,retailDecision} from "../public/fi-demo/assets/js/lib/retail-enterprise.js";
const load=n=>JSON.parse(readFileSync("public/fi-demo/data/industry/"+n+".json","utf8"));
const base=load("retail"),extension=load("retail-enterprise"),p=retailPortfolio(base,extension);
test("six source-driven checks preserve the existing retail baseline and missing evidence",()=>{assert.equal(p.assessments.length,6);assert.equal(p.alerts.length,18);assert.deepEqual(p.cases.map(c=>c.alerts.length),[12,3,3]);for(const a of p.assessments){assert.equal(a.candidates.length,3);assert.equal(a.missing.length,["refunds","loyalty"].includes(a.key)?0:1);assert.equal(assessRetail(a.key,base,extension,Infinity).candidates.length,0);}assert.equal(p.assessments[0].candidates.reduce((s,r)=>s+r.delta,0),24200);assert.equal(p.assessments[1].candidates.reduce((s,r)=>s+r.delta,0),9000);});
test("entity links have source lineage and unique identifiers",()=>{const g=retailGraph(p),ids=new Set(g.nodes.map(n=>n.id));assert.equal(ids.size,g.nodes.length);assert.equal(new Set(g.edges.map(e=>e.id)).size,g.edges.length);for(const e of g.edges){assert.ok(ids.has(e.from)&&ids.has(e.to)&&e.records.length);assert.equal(e.verified,false);}});
test("independent supervisor required for closure",()=>{const reason="The evidence requires independent review.";const s=retailDecision({status:"New"},"propose","AN-03",reason);assert.equal(s.status,"Pending supervisory review");assert.equal(retailDecision(s,"approve","AN-03",reason),null);assert.equal(retailDecision(s,"approve","SV-01",reason).status,"Closed");assert.equal(retailDecision(s,"propose","AN-01",reason),null);});
