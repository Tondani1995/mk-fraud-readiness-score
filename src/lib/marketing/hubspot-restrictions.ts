import { emailDomain, isPersonalMailboxDomain } from '@/lib/marketing/email-address';
import type { RestrictionDecision } from '@/lib/marketing/subscription-state';

/**
 * Organisation and contact restriction screen for MK Fraud Signals, read live from HubSpot (the MK
 * CRM, owner decision 29 Nov 2026). Read only: it never creates or updates a HubSpot record.
 *
 * Signals combined, never assumed identical:
 *   - the contact holding the exact address: MK Marketing Classification = do_not_market
 *     (restricted) or needs_review (ambiguous); MK Recommended Contact Motion = do_not_contact or
 *     hold_current_recruitment (restricted); HubSpot email opt-out (restricted);
 *   - every company associated with that contact, and every company whose primary or additional
 *     domains include the address's domain (aliases are matched because HubSpot stores them):
 *     the company restriction property (default `mk_commercial_restriction`) holding one of the
 *     restricted values (default hold_clearance_required, do_not_prospect).
 *
 * Fail-closed outcomes: restricted on any restricting signal; ambiguous when the address matches
 * more than one contact, or a contact needs review; unchecked when HubSpot is unreachable, the token
 * is missing, a response is malformed, or the company restriction property does not exist yet.
 * Only "clear" allows distribution.
 */

export type HubSpotRestrictionConfig = {
  token: string;
  companyRestrictionProperty: string;
  restrictedCompanyValues: string[];
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
};

export type RestrictionResult = {
  decision: RestrictionDecision;
  evidence: {
    personRecordIds: string[];
    matchedCompanyRecordIds: string[];
    restrictedRecordIds: string[];
    domainChecked: string | null;
    personalMailbox: boolean;
    detail: string;
  };
};

const API = 'https://api.hubapi.com';
const CONTACT_RESTRICTED_CLASSIFICATIONS = new Set(['do_not_market']);
const CONTACT_REVIEW_CLASSIFICATIONS = new Set(['needs_review']);
const CONTACT_RESTRICTED_MOTIONS = new Set(['do_not_contact', 'hold_current_recruitment']);

type HubSpotObject = { id?: string; properties?: Record<string, string | null> };

async function hubspot<T>(config: HubSpotRestrictionConfig, method: 'GET' | 'POST', path: string, body?: unknown): Promise<{ status: number; json: T }> {
  // Only reads: GET, plus the documented read-only POST search and batch-read endpoints.
  if (method === 'POST' && !/\/(search|batch\/read)$/.test(path)) throw new Error('hubspot_non_read_call_refused');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs ?? 6000);
  try {
    const response = await (config.fetchImpl ?? fetch)(`${API}${path}`, {
      method,
      headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal
    });
    const json = (await response.json().catch(() => ({}))) as T;
    return { status: response.status, json };
  } finally {
    clearTimeout(timer);
  }
}

function ids(objects: HubSpotObject[]): string[] {
  return objects.map((o) => (typeof o.id === 'string' ? o.id : null)).filter((v): v is string => Boolean(v));
}

export async function screenSubscriber(email: string, config: HubSpotRestrictionConfig | null): Promise<RestrictionResult> {
  const domain = emailDomain(email);
  const personalMailbox = isPersonalMailboxDomain(domain);
  const base = { personRecordIds: [] as string[], matchedCompanyRecordIds: [] as string[], restrictedRecordIds: [] as string[], domainChecked: personalMailbox ? null : domain, personalMailbox };

  if (!config || !config.token || !config.companyRestrictionProperty) {
    return { decision: 'unchecked', evidence: { ...base, detail: 'hubspot_not_configured' } };
  }

  try {
    // The company restriction property must exist; without it the register is not in HubSpot yet.
    const property = await hubspot<Record<string, unknown>>(config, 'GET', `/crm/v3/properties/companies/${encodeURIComponent(config.companyRestrictionProperty)}`);
    if (property.status === 404) return { decision: 'unchecked', evidence: { ...base, detail: 'restriction_property_missing' } };
    if (property.status !== 200) throw new Error(`hubspot_${property.status}_property`);

    const contacts = await hubspot<{ results?: HubSpotObject[] }>(config, 'POST', '/crm/v3/objects/contacts/search', {
      filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: email }] }],
      properties: ['email', 'mk_marketing_classification', 'mk_recommended_contact_motion', 'hs_email_optout'],
      limit: 5
    });
    if (contacts.status !== 200 || !Array.isArray(contacts.json.results)) throw new Error(`hubspot_${contacts.status}_contacts`);
    const people = contacts.json.results;
    const personIds = ids(people);

    const restrictedIds: string[] = [];
    let needsReview = false;
    for (const person of people) {
      const p = person.properties ?? {};
      if (CONTACT_RESTRICTED_CLASSIFICATIONS.has(p.mk_marketing_classification ?? '')
        || CONTACT_RESTRICTED_MOTIONS.has(p.mk_recommended_contact_motion ?? '')
        || p.hs_email_optout === 'true') {
        restrictedIds.push(`contact:${person.id}`);
      }
      if (CONTACT_REVIEW_CLASSIFICATIONS.has(p.mk_marketing_classification ?? '')) needsReview = true;
    }

    const companyIds = new Set<string>();
    for (const personId of personIds) {
      const assoc = await hubspot<{ results?: Array<{ toObjectId?: number | string }> }>(config, 'GET', `/crm/v4/objects/contacts/${encodeURIComponent(personId)}/associations/companies?limit=100`);
      if (assoc.status !== 200 || !Array.isArray(assoc.json.results)) throw new Error(`hubspot_${assoc.status}_associations`);
      for (const a of assoc.json.results) if (a.toObjectId !== undefined) companyIds.add(String(a.toObjectId));
    }

    let domainCompanyIds: string[] = [];
    if (!personalMailbox) {
      const byDomain = await hubspot<{ results?: HubSpotObject[] }>(config, 'POST', '/crm/v3/objects/companies/search', {
        filterGroups: [
          { filters: [{ propertyName: 'domain', operator: 'EQ', value: domain }] },
          { filters: [{ propertyName: 'hs_additional_domains', operator: 'CONTAINS_TOKEN', value: domain }] }
        ],
        properties: ['domain'],
        limit: 10
      });
      if (byDomain.status !== 200 || !Array.isArray(byDomain.json.results)) throw new Error(`hubspot_${byDomain.status}_companies`);
      domainCompanyIds = ids(byDomain.json.results);
      for (const id of domainCompanyIds) companyIds.add(id);
    }

    if (companyIds.size > 0) {
      const batch = await hubspot<{ results?: HubSpotObject[] }>(config, 'POST', '/crm/v3/objects/companies/batch/read', {
        properties: [config.companyRestrictionProperty],
        inputs: [...companyIds].map((id) => ({ id }))
      });
      if ((batch.status !== 200 && batch.status !== 207) || !Array.isArray(batch.json.results)) throw new Error(`hubspot_${batch.status}_company_batch`);
      for (const company of batch.json.results) {
        const value = company.properties?.[config.companyRestrictionProperty] ?? '';
        if (config.restrictedCompanyValues.includes(value)) restrictedIds.push(`company:${company.id}`);
      }
    }

    const evidence = { ...base, personRecordIds: personIds, matchedCompanyRecordIds: [...companyIds], restrictedRecordIds: restrictedIds };
    if (personIds.length > 1) return { decision: 'ambiguous', evidence: { ...evidence, detail: 'address_matches_multiple_contacts' } };
    if (restrictedIds.length > 0) return { decision: 'restricted', evidence: { ...evidence, detail: 'restricted_match' } };
    if (needsReview) return { decision: 'ambiguous', evidence: { ...evidence, detail: 'contact_needs_review' } };
    return { decision: 'clear', evidence: { ...evidence, detail: companyIds.size || personIds.length ? 'matched_unrestricted' : 'no_hubspot_match' } };
  } catch (error) {
    return { decision: 'unchecked', evidence: { ...base, detail: error instanceof Error ? error.message.slice(0, 80) : 'hubspot_error' } };
  }
}

export function hubspotRestrictionConfigFromEnv(): HubSpotRestrictionConfig | null {
  const token = process.env.MK_HUBSPOT_RESTRICTION_READ_TOKEN?.trim();
  if (!token) return null;
  return {
    token,
    companyRestrictionProperty: process.env.MK_HUBSPOT_COMPANY_RESTRICTION_PROPERTY?.trim() || 'mk_commercial_restriction',
    restrictedCompanyValues: (process.env.MK_HUBSPOT_RESTRICTED_COMPANY_VALUES ?? 'hold_clearance_required,do_not_prospect')
      .split(',').map((v) => v.trim()).filter(Boolean)
  };
}
