// Validation-only expansion, sourced from mk-skills / mk-product-portfolio /
// docs/product-portfolio/chatgpt-distribution/CATALOGUE-DRAFT.json, blob 196269b63a6a440c2f60fb15918159a8848f5847.
// The two accepted products keep their existing IDs, rows and authoritative prices.
// No invented fees or staffing availability. Quote-only rows intentionally leave price blank.
// Keep the existing production feed intact until Business Hub validates this candidate.
import { GET as acceptedFeed } from '../products.csv/route';
import { COMMERCIAL_CATALOGUE } from '@/lib/commercial/product-catalogue';

export const dynamic = 'force-static';

const ORIGIN = 'https://www.mkfraud.co.za';
const BRAND = 'MK Fraud Insights';
const ADDITIONS = [
  {
    "id": "mk-fraud-readiness-snapshot",
    "title": "MK Fraud Readiness Snapshot",
    "description": "Free, private, self-reported fraud readiness Snapshot with a score, unknowns and priority preview. No independent validation or maturity classification.",
    "path": "/fraud-readiness",
    "free": true
  },
  {
    "id": "mk-r04",
    "title": "MK Fraud Readiness Advisory",
    "description": "Discuss practitioner-led evidence review, fraud control design or implementation support. Deliverables, capacity and fees depend on an agreed mandate. No assurance opinion is implied.",
    "path": "/fraud-readiness/advisory",
    "free": false
  },
  {
    "id": "mk-r05",
    "title": "MK AI Fraud Readiness",
    "description": "Explore AI-enabled fraud exposure through a separately scoped advisory engagement; the core questionnaire does not directly test named AI methods.",
    "path": "/ai-fraud-readiness",
    "free": false
  },
  {
    "id": "mk-r06",
    "title": "MK Sector-specific assessments",
    "description": "Explore a sector-specific assessment scope; no new scoring instrument is represented as live.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-r07",
    "title": "MK Sponsored assessment programmes",
    "description": "Discuss a funded cohort assessment programme with agreed participant authority and permitted aggregate reporting.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-c01",
    "title": "MK Specialist Fraud Consulting | Specialist fraud consulting",
    "description": "Discuss a scoped engagement for specialist fraud consulting. Potential deliverable: Accepted scoped work package and handover. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-c02",
    "title": "MK Specialist Fraud Consulting | Fraud strategy development",
    "description": "Discuss a scoped engagement for fraud strategy development. Potential deliverable: Strategy, objectives and governance roadmap. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-c03",
    "title": "MK Specialist Fraud Consulting | Fraud operating model design",
    "description": "Discuss a scoped engagement for fraud operating model design. Potential deliverable: Target operating model, RACI and transition plan. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-c04",
    "title": "MK Specialist Fraud Consulting | Control design and remediation",
    "description": "Discuss a scoped engagement for control design and remediation. Potential deliverable: Control specification, action register and evidence requirements. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-c05",
    "title": "MK Specialist Fraud Consulting | Post-fraud remediation",
    "description": "Discuss remediation and control improvements after established facts; no independent forensic investigation.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-c06",
    "title": "MK Specialist Fraud Consulting | Fraud operational efficiency reviews",
    "description": "Discuss a scoped engagement for fraud operational efficiency reviews. Potential deliverable: Baseline, process analysis and prioritised improvement business case. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-c07",
    "title": "MK Specialist Fraud Consulting | White-label consulting",
    "description": "Discuss a funded white-label partner mandate with agreed scope and ownership.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-t01",
    "title": "MK Fraud Contractors | Fraud analysts",
    "description": "Discuss a time-bound fraud analysts mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-t02",
    "title": "MK Fraud Contractors | Fraud operations specialists",
    "description": "Discuss a time-bound fraud operations specialists mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-t03",
    "title": "MK Fraud Contractors | Fraud quality assurance specialists",
    "description": "Discuss a time-bound fraud quality assurance specialists mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-t04",
    "title": "MK Fraud Contractors | Fraud team leaders",
    "description": "Discuss a time-bound fraud team leaders mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-t05",
    "title": "MK Fraud Contractors | Fraud business analysts",
    "description": "Discuss a time-bound fraud business analysts mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-t06",
    "title": "MK Fraud Contractors | Fraud technology specialists",
    "description": "Discuss a time-bound fraud technology specialists mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-t07",
    "title": "MK Fraud Contractors | Temporary project teams",
    "description": "Discuss a time-bound temporary project teams mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-o01",
    "title": "MK Fraud Office | Fractional Head of Fraud",
    "description": "Discuss a scoped engagement for fractional head of fraud. Potential deliverable: Defined retainer, mandate and monthly management report. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-o02",
    "title": "MK Fraud Office | Ongoing fraud risk management",
    "description": "Discuss a scoped engagement for ongoing fraud risk management. Potential deliverable: Risk register, review cadence and action monitoring. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-o03",
    "title": "MK Fraud Office | Executive and board reporting",
    "description": "Discuss a scoped engagement for executive and board reporting. Potential deliverable: Agreed dashboard and decision brief. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-o04",
    "title": "MK Fraud Office | Fraud governance",
    "description": "Discuss a scoped engagement for fraud governance. Potential deliverable: Committee terms, escalation and decision rights proposal. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-o05",
    "title": "MK Fraud Office | Control improvement oversight",
    "description": "Discuss a scoped engagement for control improvement oversight. Potential deliverable: Action register, evidence review cadence and escalation. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-o06",
    "title": "MK Fraud Office | Incident response advisory",
    "description": "Discuss scoped incident response advisory; not an emergency or investigation service.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-v01",
    "title": "MK Fraud Technology Advisory | Technology strategy",
    "description": "Discuss a scoped engagement for technology strategy. Potential deliverable: Options, roadmap and decision rationale. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-v02",
    "title": "MK Fraud Technology Advisory | Vendor evaluation and selection",
    "description": "Discuss vendor evaluation against agreed criteria; the customer retains procurement decisions.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-v03",
    "title": "MK Fraud Technology Advisory | Business requirements",
    "description": "Discuss a scoped engagement for business requirements. Potential deliverable: Requirements, traceability and acceptance criteria. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-v04",
    "title": "MK Fraud Technology Advisory | Implementation oversight",
    "description": "Discuss a scoped engagement for implementation oversight. Potential deliverable: Risks, milestones, business readiness and decision logs. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-v05",
    "title": "MK Fraud Technology Advisory | UAT and quality assurance",
    "description": "Discuss a scoped engagement for uat and quality assurance. Potential deliverable: Test strategy, cases, evidence and recommendation. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-v06",
    "title": "MK Fraud Technology Advisory | Migration and cutover advisory",
    "description": "Discuss readiness criteria and cutover or rollback advice; the customer retains release authority.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-v07",
    "title": "MK Fraud Technology Advisory | Benefits realisation",
    "description": "Discuss a scoped engagement for benefits realisation. Potential deliverable: Baseline, KPI definitions and benefits evidence. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-i01",
    "title": "MK Risk Intelligence | Supplier risk intelligence",
    "description": "Discuss a scoped engagement for supplier risk intelligence. Potential deliverable: Evidence-linked supplier exception review. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-i02",
    "title": "MK Risk Intelligence | Procurement intelligence",
    "description": "Discuss a scoped engagement for procurement intelligence. Potential deliverable: Exception register and source-linked observations. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-i03",
    "title": "MK Risk Intelligence | Payment exception analysis",
    "description": "Discuss a scoped engagement for payment exception analysis. Potential deliverable: Reconciliation and evidence-linked exceptions. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-i04",
    "title": "MK Risk Intelligence | Fraud pattern intelligence",
    "description": "Discuss a scoped engagement for fraud pattern intelligence. Potential deliverable: Pattern hypotheses and evidence references. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-i05",
    "title": "MK Risk Intelligence | Control monitoring",
    "description": "Discuss a scoped engagement for control monitoring. Potential deliverable: Agreed indicators and exceptions report. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-i06",
    "title": "MK Risk Intelligence | Scoped paid proofs of value",
    "description": "Discuss a scoped engagement for scoped paid proofs of value. Potential deliverable: Baseline, bounded test, evidence and readout. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-a01",
    "title": "MK Fraud Agents | Investigation quality assurance",
    "description": "Explore a feasibility assessment for AI-assisted investigation quality assurance. Proposed output: Source-linked checklist, omissions and review queue. Human review required; no deployed capability or autonomous decision-making promised.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-a02",
    "title": "MK Fraud Agents | Fraud dispute preparation",
    "description": "Explore a feasibility assessment for AI-assisted fraud dispute preparation. Proposed output: Evidence index, timeline, gaps and draft narrative. Human review required; no deployed capability or autonomous decision-making promised.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-a03",
    "title": "MK Fraud Agents | Identity verification review",
    "description": "Explore a feasibility assessment for AI-assisted identity verification review. Proposed output: Discrepancies and exception queue. Human review required; no deployed capability or autonomous decision-making promised.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-a04",
    "title": "MK Fraud Agents | Investigation preparation",
    "description": "Explore a feasibility assessment for AI-assisted investigation preparation. Proposed output: Source-linked case pack. Human review required; no deployed capability or autonomous decision-making promised.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-a05",
    "title": "MK Fraud Agents | AML investigation support",
    "description": "Explore a feasibility assessment for AI-assisted aml investigation support. Proposed output: Draft analysis with evidence references. Human review required; no deployed capability or autonomous decision-making promised.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-a06",
    "title": "MK Fraud Agents | Fraud intelligence support",
    "description": "Explore a feasibility assessment for AI-assisted fraud intelligence support. Proposed output: Evidence-linked hypotheses. Human review required; no deployed capability or autonomous decision-making promised.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-a07",
    "title": "MK Fraud Agents | Fraud readiness support",
    "description": "Explore a feasibility assessment for AI-assisted fraud readiness support. Proposed output: Evidence inventory and action tracking. Human review required; no deployed capability or autonomous decision-making promised.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-d01",
    "title": "MK Professional Development | Fraud practitioner training",
    "description": "Discuss a scoped engagement for fraud practitioner training. Potential deliverable: Course plan, exercises and learning assessment. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-d02",
    "title": "MK Professional Development | Executive fraud simulations",
    "description": "Discuss a scoped engagement for executive fraud simulations. Potential deliverable: Facilitated tabletop and debrief. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-d03",
    "title": "MK Decision Lab",
    "description": "Enquire about a potential facilitated fraud decision-making evaluation. This is an exploratory capability, subject to confirmation of scope, delivery readiness and quotation.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-d04",
    "title": "MK The Decision Room",
    "description": "Enquire about a potential facilitated fraud and risk decision-making exercise. Scope, availability and deliverables must be confirmed before any commitment.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-d05",
    "title": "MK The Sign-Off Boundary",
    "description": "Enquire about a proposed professional development programme covering decision accountability and control sign-off. Curriculum, delivery and professional-body recognition are subject to confirmation. No CPD points are promised.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-d06",
    "title": "MK Professional Development | Sector-specific workshops",
    "description": "Discuss a scoped engagement for sector-specific workshops. Potential deliverable: Tailored workshop, practice and assessment. Scope, capacity, timing and quotation to be agreed.",
    "path": "/contact",
    "free": false
  },
  {
    "id": "mk-d07",
    "title": "MK Professional Development | CPD programmes subject to approval",
    "description": "Discuss training subject to curriculum and professional-body approval; no accreditation or points promised.",
    "path": "/contact",
    "free": false
  }
] as const;

function csvCell(value: string): string {
  return '"' + value.replace(/"/g, '""') + '"';
}

export async function GET() {
  const baseline = await acceptedFeed().text();
  const free = COMMERCIAL_CATALOGUE.free;
  if (free.priceCents !== 0 || !free.selfServiceOrderable) {
    throw new Error('Free Snapshot catalogue mismatch');
  }
  const rows = ADDITIONS.map(item => [
    item.id, item.title, item.description, ORIGIN + item.path,
    BRAND, BRAND, ORIGIN + '/logo.png',
    item.free ? 'in_stock' : 'unknown',
    item.free ? (free.priceCents / 100).toFixed(2) + ' ' + free.currency : '',
    '["ZA"]', 'ZA', ORIGIN, 'true', 'false', 'false'
  ]);
  const body = baseline + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
  return new Response(body, {headers: {'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=3600', 'X-Robots-Tag': 'noindex'}});
}
