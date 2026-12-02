import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getFraudIntelligencePrefill, FRAUD_INTELLIGENCE_ENVIRONMENTS, FRAUD_INTELLIGENCE_INTERESTS, RISK_INTELLIGENCE_DISCIPLINES } from "../src/lib/website/fraud-intelligence-enquiry.ts";
const q = (params) => new URLSearchParams(params);
test("all bounded selections survive handoff", () => {
  for (const environment of FRAUD_INTELLIGENCE_ENVIRONMENTS) for (const interest of FRAUD_INTELLIGENCE_INTERESTS) {
    const actual = getFraudIntelligencePrefill(q({topic:"risk-intelligence",environment,interest}));
    assert.equal(actual.service,"threat-intelligence"); assert.ok(actual.message.includes(environment)); assert.ok(actual.message.includes(interest));
  }
});
test("missing and malicious selections do not enter contact text", () => {
  assert.equal(getFraudIntelligencePrefill(q({topic:"other"})),null);
  assert.equal(getFraudIntelligencePrefill(q({topic:"risk-intelligence",environment:"<script>evil</script>",interest:"secret@example.com"})).message,"I would like to discuss MK Risk Intelligence.");
});
test("workspace stays unindexed and uses relative site handoff", () => {
  const workspace=readFileSync("public/fi-demo/workspace.html","utf8");
  assert.match(workspace, /name="robots" content="noindex"/); assert.match(workspace,/href="\/risk-intelligence"/); assert.doesNotMatch(workspace,/href="index.html/);
  const route=readFileSync("src/app/(website)/risk-intelligence/workspace/page.tsx","utf8"); assert.match(route,/index: false/);
});
test("existing contact endpoint and success-gated event remain unchanged", () => {
  const contact=readFileSync("src/app/(website)/contact/page.tsx","utf8"); assert.ok(contact.includes('fetch("/score/api/enquiries/contact"')); assert.ok(contact.includes('getFraudIntelligencePrefill(searchParams)')); assert.ok(contact.indexOf('if (body.persisted === true)')<contact.indexOf('trackEvent("service_enquiry_submitted"'));
});

// UI contract checks; browser acceptance is a separate gate.
test("catalogue bounds the result page and preserves every scenario", async () => {
  const { cataloguePage } = await import("../public/fi-demo/assets/js/lib/catalogue.js");
  const rows=Array.from({length:66},(_,i)=>i);
  assert.deepEqual(Array.from({length:11},(_,i)=>cataloguePage(rows,i).rows).flat(),rows);
  assert.equal(cataloguePage(rows,99).page,10); assert.equal(cataloguePage([],3).rows.length,0);
  const markup=readFileSync("src/components/website/FraudIntelligence/markup.ts","utf8");
  assert.ok(markup.includes("libraryDisclosure")); assert.ok(markup.includes("libPages"));
});
test("entity glyphs have distinct shapes and a safe fallback", async () => {
  const { ENTITY_ICONS, entityIcon }=await import("../public/fi-demo/assets/js/lib/entity-icons.js");
  assert.equal(new Set(Object.values(ENTITY_ICONS)).size,Object.keys(ENTITY_ICONS).length);
  assert.equal(entityIcon("Payment card"),ENTITY_ICONS.card);
  assert.equal(entityIcon("unknown"),ENTITY_ICONS.entity);
});
test("slider fill reflects native values and bounds", async () => {
  const { rangePercent }=await import("../public/fi-demo/assets/js/lib/controls.js");
  assert.equal(rangePercent(75,50,100),50); assert.equal(rangePercent(120,0,100),100);
  assert.equal(rangePercent(-1,0,100),0); assert.equal(rangePercent(3,3,3),0);
});

test("presentation integrity: valid policy, proportional bars and stage-bound evidence",async()=>{const p=await import("../public/fi-demo/assets/js/lib/presentation.js");assert.equal(p.weightBarPercent(60),60);assert.equal(p.weightBarPercent(150),100);assert.equal(p.validStrategy(95,55,80),false);assert.equal(p.validStrategy(100,90,80),false);assert.equal(p.validStrategy(100,55,80),true);assert.equal(p.recordVisibleAtStage("independent",1),false);assert.equal(p.recordVisibleAtStage("independent",2),true);assert.equal(p.recordVisibleAtStage("exposure",2),false);assert.equal(p.sourceReplayCondition("stale_independent"),null);assert.equal(p.sourceReplayCondition("normal"),"benign_baseline");assert.equal(p.safeDecode("%"),"%");assert.equal(p.scenarioNodeType({id:"X-TOKEN",type:"verified contact identifier"}),"contact");assert.equal(p.scenarioNodeType({id:"X-TOKEN",type:"unknown identifier"}),"entity");});

test("source-table chooser preserves independent exercise access",()=>{const s=readFileSync("public/fi-demo/assets/js/views/library.js","utf8");assert.ok(s.includes("doc.source_table.map(s=>"));assert.ok(s.includes("sourceExercise"));assert.ok(s.includes("bindSelector();"));});

test("approved challenger survives route changes without mutating published baseline",async()=>{const {sessionChampion,approveSessionPolicy}=await import("../public/fi-demo/assets/js/lib/session-policy.js");const baseline={policy_id:"FIN-002-v0.4",weights:{primary:35,recurrence:5,graph:10,internal:25,independent:25},review_threshold:55,urgent_threshold:80};const pending={by:"AN-03",policy:{...baseline,review_threshold:60}};assert.equal(approveSessionPolicy(pending,"AN-03",true,baseline),null);assert.equal(approveSessionPolicy(pending,"AN-01",false,baseline),null);assert.equal(approveSessionPolicy(null,"SV-01",true,baseline),null);const approved=approveSessionPolicy(pending,"SV-01",true,baseline);assert.equal(approved.review_threshold,60);assert.equal(approved.sessionRevision,1);assert.equal(sessionChampion(baseline,JSON.parse(JSON.stringify({champion:approved}))).review_threshold,60);assert.equal(baseline.review_threshold,55);assert.equal(approveSessionPolicy({by:"AN-03",policy:approved},"SV-01",true,approved).sessionRevision,2);});

test("graph fit includes labels; zoom preserves the point under the cursor",async()=>{const {viewportFit,zoomViewport,parallelOffsets,nodeLabelLines,spaceNodes}=await import("../public/fi-demo/assets/js/lib/graph-presentation.js");const points=[{x:0,y:0},{x:2000,y:1500}];const v=viewportFit(points,400,300);assert.ok(v.k>0&&v.k<.25);const z=zoomViewport(v,1.2,100,80);assert.ok(Math.abs((100-v.x)/v.k-(100-z.x)/z.k)<1e-8);assert.ok(Math.abs((80-v.y)/v.k-(80-z.y)/z.k)<1e-8);const edges=[{id:"1",from:"A",to:"B"},{id:"2",from:"B",to:"A"}];const o=parallelOffsets(edges);assert.notEqual(o.get("1"),-o.get("2"));assert.equal(nodeLabelLines("A very long organisation name for the example").length,2);const st={focal:"A",pos:new Map([["A",{x:0,y:0}],["B",{x:0,y:0}]])};spaceNodes(st,["A","B"]);assert.ok(Math.abs(st.pos.get("B").x)>=170||Math.abs(st.pos.get("B").y)>=100);});

test("executive drill-down routes are implemented by the queue",()=>{const dashboard=readFileSync("public/fi-demo/assets/js/views/overview.js","utf8"),queue=readFileSync("public/fi-demo/assets/js/views/alerts.js","utf8");assert.ok(dashboard.includes("#/alerts?deadline=due"));assert.ok(queue.includes('r.query.get("deadline")==="due"'));assert.ok(dashboard.includes("#/alerts?scenario="));assert.ok(queue.includes('r.query.get("scenario")'));assert.ok(dashboard.includes("pendingCases.map"));});

test("risk intelligence identity retains legacy routes and enquiry compatibility",()=>{const old=readFileSync("src/app/(website)/fraud-intelligence/page.tsx","utf8"),oldWorkspace=readFileSync("src/app/(website)/fraud-intelligence/workspace/page.tsx","utf8"),current=readFileSync("src/app/(website)/risk-intelligence/page.tsx","utf8");assert.ok(old.includes('permanentRedirect("/risk-intelligence")'));assert.ok(oldWorkspace.includes('redirect("/risk-intelligence/workspace")'));assert.ok(current.includes('path: "/risk-intelligence"'));assert.match(current,/index: true/);assert.deepEqual(getFraudIntelligencePrefill(q({topic:"fraud-intelligence",environment:"Insurance"})),getFraudIntelligencePrefill(q({topic:"risk-intelligence",environment:"Insurance"})));});

test("organisation context preserves scoped data, routes and session history",async()=>{const o=await import("../public/fi-demo/assets/js/lib/organisations.js");const n=o.organisation("northvale"),m=o.organisation("meridian"),a=o.organisation("asterline");assert.equal(o.resolveOrganisation(null,"industry","claims").id,"asterline");assert.equal(o.resolveOrganisation("meridian","industry","claims").id,"meridian");assert.equal(o.validLab(m,"claims"),"refunds");assert.equal(o.datasetAllowed(m,"org/alerts.json"),false);assert.equal(o.datasetAllowed(m,"industry/insurance.json"),false);assert.equal(o.datasetAllowed(a,"industry/insurance.json"),true);assert.equal(o.datasetAllowed(n,"org/graph.json"),true);assert.equal(o.datasetAllowed(a,"library/INS-001.json"),true);assert.equal(o.datasetAllowed(a,"library/../org/alerts.json"),false);assert.equal(o.availableRoute(a,"cases"),true);assert.equal(o.datasetAllowed(a,"industry/insurance-enterprise.json"),true);assert.equal(o.datasetAllowed(m,"industry/insurance-enterprise.json"),false);assert.equal(o.datasetAllowed(n,"industry/insurance-enterprise.json"),false);assert.equal(o.availableRoute(m,"cases"),true);assert.equal(o.datasetAllowed(m,"industry/retail-enterprise.json"),true);assert.equal(o.datasetAllowed(a,"industry/retail-enterprise.json"),false);assert.equal(o.availableRoute(n,"cases"),true);assert.equal(o.sessionKey(n,"audit"),"mkfi.audit");assert.equal(new Set([n,m,a].map(x=>o.sessionKey(x,"audit"))).size,3);assert.equal(o.workspaceHref(a.id,"industry","claims"),"/fi-demo/workspace.html?org=asterline#/industry?lab=claims");});

test("closed alerts are excluded from strategy population and decision forms guard closed records",()=>{const s=readFileSync("public/fi-demo/assets/js/views/strategy.js","utf8"),a=readFileSync("public/fi-demo/assets/js/views/alerts.js","utf8"),c=readFileSync("public/fi-demo/assets/js/views/cases.js","utf8");assert.ok(s.includes('ctx.override("alert",a.id).status || a.status'));assert.ok(a.includes('bindReview('));const workflow=readFileSync('public/fi-demo/assets/js/lib/review-workflow.js','utf8');assert.ok(workflow.includes("if(state.status==='Closed')return action==='reopen'&&supervisor"));assert.ok(c.includes('if (status==="Closed")'));assert.ok(c.includes("A proposal already awaits independent review"));});

test("risk discipline and deployment enquiry remain bounded and backward compatible",async()=>{const {DISCIPLINES}=await import("../public/fi-demo/assets/js/lib/risk-catalogue.js");assert.deepEqual(RISK_INTELLIGENCE_DISCIPLINES,DISCIPLINES.map(d=>d.name));for(const environment of FRAUD_INTELLIGENCE_ENVIRONMENTS)for(const interest of FRAUD_INTELLIGENCE_INTERESTS)for(const discipline of ["",...RISK_INTELLIGENCE_DISCIPLINES]){const a=getFraudIntelligencePrefill(q({topic:"risk-intelligence",environment,interest,discipline}));const b=getFraudIntelligencePrefill(q({topic:"fraud-intelligence",environment,interest,discipline}));assert.deepEqual(a,b);assert.equal(a.service,"threat-intelligence");assert.ok(a.message.includes(environment)&&a.message.includes(interest));assert.equal(a.message.includes("Risk discipline:"),!!discipline);if(discipline)assert.ok(a.message.includes(discipline));}assert.equal(getFraudIntelligencePrefill(q({topic:"risk-intelligence",discipline:"<script>secret</script>"})).message,"I would like to discuss MK Risk Intelligence.");});
test("commercial page preserves source maturity, non-PII form and release gates",()=>{const raw=readFileSync("src/components/website/FraudIntelligence/markup.ts","utf8");const html=JSON.parse(raw.slice(raw.match(/^[\s\S]*?export const productMarkup\s*=\s*/)[0].length).trim().replace(/;$/,""));assert.ok(html.includes("54 reference-evidence tested")&&html.includes("8 specification only"));assert.ok(html.includes("reporting-cohort comparisons do not establish historical evidence availability"));assert.ok(html.includes("proposed paid engagement"));assert.ok(html.includes("method=\"get\" action=\"/contact\""));assert.deepEqual([...html.matchAll(/<(?:input|select)[^>]* name="([^"]+)"/g)].map(x=>x[1]).sort(),["discipline","environment","interest","topic"]);});
