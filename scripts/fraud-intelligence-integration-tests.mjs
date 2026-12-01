import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getFraudIntelligencePrefill, FRAUD_INTELLIGENCE_ENVIRONMENTS, FRAUD_INTELLIGENCE_INTERESTS } from "../src/lib/website/fraud-intelligence-enquiry.ts";
const q = (params) => new URLSearchParams(params);
test("all bounded selections survive handoff", () => {
  for (const environment of FRAUD_INTELLIGENCE_ENVIRONMENTS) for (const interest of FRAUD_INTELLIGENCE_INTERESTS) {
    const actual = getFraudIntelligencePrefill(q({topic:"fraud-intelligence",environment,interest}));
    assert.equal(actual.service,"threat-intelligence"); assert.ok(actual.message.includes(environment)); assert.ok(actual.message.includes(interest));
  }
});
test("missing and malicious selections do not enter contact text", () => {
  assert.equal(getFraudIntelligencePrefill(q({topic:"other"})),null);
  assert.equal(getFraudIntelligencePrefill(q({topic:"fraud-intelligence",environment:"<script>evil</script>",interest:"secret@example.com"})).message,"I would like to discuss MK Fraud Intelligence.");
});
test("workspace stays unindexed and uses relative site handoff", () => {
  const workspace=readFileSync("public/fi-demo/workspace.html","utf8");
  assert.match(workspace, /name="robots" content="noindex"/); assert.match(workspace,/href="\/fraud-intelligence"/); assert.doesNotMatch(workspace,/href="index.html/);
  const route=readFileSync("src/app/(website)/fraud-intelligence/page.tsx","utf8"); assert.match(route,/index: false/);
});
test("existing contact endpoint and success-gated event remain unchanged", () => {
  const contact=readFileSync("src/app/(website)/contact/page.tsx","utf8"); assert.ok(contact.includes('fetch("/score/api/enquiries/contact"')); assert.ok(contact.includes('getFraudIntelligencePrefill(searchParams)')); assert.ok(contact.indexOf('if (body.persisted === true)')<contact.indexOf('trackEvent("service_enquiry_submitted"'));
});
