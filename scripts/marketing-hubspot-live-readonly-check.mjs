// Live, read-only validation of the MK Fraud Signals restriction screen against the real HubSpot
// portal (the MK CRM). Creates and updates nothing in HubSpot and sends nothing anywhere else.
//
// Run with the token in a file OUTSIDE the repository, never on the command line:
//   node --env-file=$HOME/.mk-hubspot-readonly.env --experimental-strip-types \
//     --experimental-loader=./scripts/lib/ts-relative-resolve-loader.mjs scripts/marketing-hubspot-live-readonly-check.mjs
// The file holds MK_HUBSPOT_RESTRICTION_READ_TOKEN: a HubSpot private-app token with ONLY the
// crm.objects.contacts.read, crm.objects.companies.read and crm.schemas.companies.read scopes.
//
// Output is counts, decisions and hashed identifiers only: no names, domains, addresses or token.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { screenSubscriber } from '../src/lib/marketing/hubspot-restrictions.ts';

const token = process.env.MK_HUBSPOT_RESTRICTION_READ_TOKEN?.trim();
if (!token) {
  console.error('MK_HUBSPOT_RESTRICTION_READ_TOKEN is not set (use --env-file with a file outside the repository).');
  process.exit(2);
}
const PROPERTY = process.env.MK_HUBSPOT_COMPANY_RESTRICTION_PROPERTY?.trim() || 'mk_commercial_restriction';
const VALUES = (process.env.MK_HUBSPOT_RESTRICTED_COMPANY_VALUES ?? 'hold_clearance_required,do_not_prospect').split(',').map((v) => v.trim());
const short = (v) => crypto.createHash('sha256').update(String(v)).digest('hex').slice(0, 10);
let requests = 0;

async function call(method, path, body) {
  assert.ok(method === 'GET' || (method === 'POST' && /\/(search|batch\/read)$/.test(path)), `refusing non-read call ${method} ${path}`);
  requests += 1;
  const response = await fetch(`https://api.hubapi.com${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: response.status, json: await response.json().catch(() => ({})) };
}

const count = async (object, filters) => {
  const r = await call('POST', `/crm/v3/objects/${object}/search`, { filterGroups: [{ filters }], limit: 1 });
  assert.equal(r.status, 200, `search ${object} failed (${r.status})`);
  return r.json.total;
};

const report = { checkedAt: new Date().toISOString() };

// 1. Is the company restriction register present in HubSpot yet?
const property = await call('GET', `/crm/v3/properties/companies/${PROPERTY}`);
report.companyRestrictionProperty = property.status === 200 ? 'present' : property.status === 404 ? 'missing' : `error_${property.status}`;

// 2. Register sizes, independent of any saved view.
report.contacts = {
  total: await count('contacts', []),
  doNotMarket: await count('contacts', [{ propertyName: 'mk_marketing_classification', operator: 'EQ', value: 'do_not_market' }]),
  needsReview: await count('contacts', [{ propertyName: 'mk_marketing_classification', operator: 'EQ', value: 'needs_review' }]),
  doNotContactOrHold: (await count('contacts', [{ propertyName: 'mk_recommended_contact_motion', operator: 'EQ', value: 'do_not_contact' }]))
    + (await count('contacts', [{ propertyName: 'mk_recommended_contact_motion', operator: 'EQ', value: 'hold_current_recruitment' }])),
  emailOptOut: await count('contacts', [{ propertyName: 'hs_email_optout', operator: 'EQ', value: 'true' }])
};
let restrictedCompanies = [];
if (report.companyRestrictionProperty === 'present') {
  const r = await call('POST', '/crm/v3/objects/companies/search', {
    filterGroups: VALUES.map((value) => ({ filters: [{ propertyName: PROPERTY, operator: 'EQ', value }] })),
    properties: ['domain', 'hs_additional_domains', PROPERTY],
    limit: 100
  });
  assert.equal(r.status, 200);
  restrictedCompanies = r.json.results ?? [];
  report.restrictedCompanies = {
    total: r.json.total,
    withDomain: restrictedCompanies.filter((c) => c.properties?.domain).length,
    withAliasDomains: restrictedCompanies.filter((c) => c.properties?.hs_additional_domains).length
  };
}

// 3. Live screen decisions for synthetic addresses on real restricted domains. Nothing is sent.
const config = { token, companyRestrictionProperty: PROPERTY, restrictedCompanyValues: VALUES };
const domains = restrictedCompanies.flatMap((c) => [c.properties?.domain, ...String(c.properties?.hs_additional_domains ?? '').split(';')]).filter(Boolean).slice(0, 12);
const decisions = [];
for (const domain of domains) {
  const result = await screenSubscriber(`mk-qa-screen-check@${domain}`, config);
  decisions.push({ domain: short(domain), decision: result.decision, detail: result.evidence.detail });
}
const unrelated = await screenSubscriber('mk-qa-screen-check@unrelated-domain-for-testing.invalid', config);
report.screenDecisions = {
  restrictedDomainsTested: decisions.length,
  restricted: decisions.filter((d) => d.decision === 'restricted').length,
  clear: decisions.filter((d) => d.decision === 'clear').length,
  other: decisions.filter((d) => !['restricted', 'clear'].includes(d.decision)).length,
  detail: decisions,
  unrelatedDomain: `${unrelated.decision} (${unrelated.evidence.detail})`
};
report.hubspotRequests = requests;
console.log(JSON.stringify(report, null, 2));

const failures = [];
if (report.companyRestrictionProperty !== 'present') failures.push(`company restriction property ${PROPERTY} is ${report.companyRestrictionProperty}: every subscriber will be held until it exists`);
if (report.screenDecisions.clear > 0) failures.push('a restricted domain screened clear');
if (report.companyRestrictionProperty === 'present' && unrelated.decision !== 'clear') failures.push('an unrelated domain did not screen clear');
if (failures.length) {
  console.error('FAIL:', failures.join('; '));
  process.exit(1);
}
console.log('PASS: live read-only HubSpot screen behaves as designed.');
