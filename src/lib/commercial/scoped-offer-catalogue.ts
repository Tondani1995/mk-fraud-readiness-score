// Owner-approved scoped fees, 18 Dec 2026. Source: mk-skills/mk-product-portfolio
// APPROVED-RATE-CARD.json blob 15754ba4e8cc44e2f32a1ae97335a06ae706ecd1.
// These are not online order prices; existing self-service order and entitlement catalogue is untouched.
// Restricted concepts intentionally excluded; no staffing, accreditation or deployment promise.
export type ScopedOffer = { id: string; itemId: string; family: string; name: string; title: string; description: string; scope: string; unit: string; priceInclVat: number };
export const SCOPED_OFFERS: readonly ScopedOffer[] = [
  {
    "id": "r04",
    "itemId": "mk-r04",
    "family": "Fraud Readiness",
    "name": "Fraud Readiness Advisory",
    "title": "MK Fraud Readiness Advisory",
    "description": "Discuss practitioner-led evidence review, fraud control design or implementation support. Deliverables, capacity and fees depend on an agreed mandate. No assurance opinion is implied.",
    "scope": "One agreed risk/control scope; evidence review, professional recommendations and management readout; no formal assurance or forensic investigation",
    "unit": "engagement",
    "priceInclVat": 172500
  },
  {
    "id": "r05",
    "itemId": "mk-r05",
    "family": "Fraud Readiness",
    "name": "AI Fraud Readiness",
    "title": "MK AI Fraud Readiness",
    "description": "Explore AI-enabled fraud exposure through a separately scoped advisory engagement; the core questionnaire does not directly test named AI methods.",
    "scope": "One business process; two stakeholder sessions; AI exposure/control gap map and prioritised actions; no evidence testing or new scoring instrument",
    "unit": "review",
    "priceInclVat": 40250
  },
  {
    "id": "r06",
    "itemId": "mk-r06",
    "family": "Fraud Readiness",
    "name": "Sector-specific assessments",
    "title": "MK Sector-specific assessments",
    "description": "Explore a sector-specific assessment scope; no new scoring instrument is represented as live.",
    "scope": "One sector; map core assessment to sector scenarios; gaps and proposed design brief; no newly validated instrument",
    "unit": "design package",
    "priceInclVat": 51750
  },
  {
    "id": "r07",
    "itemId": "mk-r07",
    "family": "Fraud Readiness",
    "name": "Sponsored assessment programmes",
    "title": "MK Sponsored assessment programmes",
    "description": "Discuss a funded cohort assessment programme with agreed participant authority and permitted aggregate reporting.",
    "scope": "Five Essential reports at existing price plus one sponsor onboarding, completion coordination and permitted high-level readout; no sponsor access to individual results by default",
    "unit": "cohort of 5",
    "priceInclVat": 49000
  },
  {
    "id": "c01",
    "itemId": "mk-c01",
    "family": "Consulting",
    "name": "Specialist fraud consulting",
    "title": "MK Specialist Fraud Consulting | Specialist fraud consulting",
    "description": "Discuss a scoped engagement for specialist fraud consulting. Potential deliverable: Accepted scoped work package and handover. Scope, capacity, timing and quotation to be agreed.",
    "scope": "Two senior consulting days for a single defined issue; short decision brief and handover",
    "unit": "work package",
    "priceInclVat": 23000
  },
  {
    "id": "c02",
    "itemId": "mk-c02",
    "family": "Consulting",
    "name": "Fraud strategy development",
    "title": "MK Specialist Fraud Consulting | Fraud strategy development",
    "description": "Discuss a scoped engagement for fraud strategy development. Potential deliverable: Strategy, objectives and governance roadmap. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One entity; up to three stakeholder sessions; strategy, objectives and initial governance roadmap; implementation separate",
    "unit": "project",
    "priceInclVat": 69000
  },
  {
    "id": "c03",
    "itemId": "mk-c03",
    "family": "Consulting",
    "name": "Fraud operating model design",
    "title": "MK Specialist Fraud Consulting | Fraud operating model design",
    "description": "Discuss a scoped engagement for fraud operating model design. Potential deliverable: Target operating model, RACI and transition plan. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One fraud function; current and target operating models, RACI and transition roadmap; up to four stakeholder sessions",
    "unit": "project",
    "priceInclVat": 92000
  },
  {
    "id": "c04",
    "itemId": "mk-c04",
    "family": "Consulting",
    "name": "Control design and remediation",
    "title": "MK Specialist Fraud Consulting | Control design and remediation",
    "description": "Discuss a scoped engagement for control design and remediation. Potential deliverable: Control specification, action register and evidence requirements. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One process; up to five priority controls; specifications, action register and evidence requirements; no operating-effectiveness assurance",
    "unit": "work package",
    "priceInclVat": 46000
  },
  {
    "id": "c05",
    "itemId": "mk-c05",
    "family": "Consulting",
    "name": "Post-fraud remediation",
    "title": "MK Specialist Fraud Consulting | Post-fraud remediation",
    "description": "Discuss remediation and control improvements after established facts; no independent forensic investigation.",
    "scope": "One incident theme with established findings; root-cause/control review and remediation plan; investigation excluded",
    "unit": "review",
    "priceInclVat": 69000
  },
  {
    "id": "c06",
    "itemId": "mk-c06",
    "family": "Consulting",
    "name": "Fraud operational efficiency reviews",
    "title": "MK Specialist Fraud Consulting | Fraud operational efficiency reviews",
    "description": "Discuss a scoped engagement for fraud operational efficiency reviews. Potential deliverable: Baseline, process analysis and prioritised improvement business case. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One workflow; baseline volumes/handling time, bottlenecks and prioritised improvement case; customer supplies baseline data",
    "unit": "review",
    "priceInclVat": 40250
  },
  {
    "id": "c07",
    "itemId": "mk-c07",
    "family": "Consulting",
    "name": "White-label consulting",
    "title": "MK Specialist Fraud Consulting | White-label consulting",
    "description": "Discuss a funded white-label partner mandate with agreed scope and ownership.",
    "scope": "One partner-defined deliverable; up to 2.5 senior days; scope, IP and attribution agreed",
    "unit": "work package",
    "priceInclVat": 28750
  },
  {
    "id": "t01",
    "itemId": "mk-t01",
    "family": "Fraud Contractors",
    "name": "Fraud analysts",
    "title": "MK Fraud Contractors | Fraud analysts",
    "description": "Discuss a time-bound fraud analysts mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "scope": "One experienced fraud analyst; up to 160 approved hours in a month; client systems and scope; subject to lawful model and named capacity",
    "unit": "analyst-month",
    "priceInclVat": 63250
  },
  {
    "id": "t02",
    "itemId": "mk-t02",
    "family": "Fraud Contractors",
    "name": "Fraud operations specialists",
    "title": "MK Fraud Contractors | Fraud operations specialists",
    "description": "Discuss a time-bound fraud operations specialists mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "scope": "One fraud operations specialist; up to 160 approved hours; agreed operational workstream",
    "unit": "specialist-month",
    "priceInclVat": 86250
  },
  {
    "id": "t03",
    "itemId": "mk-t03",
    "family": "Fraud Contractors",
    "name": "Fraud quality assurance specialists",
    "title": "MK Fraud Contractors | Fraud quality assurance specialists",
    "description": "Discuss a time-bound fraud quality assurance specialists mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "scope": "One fraud QA specialist; up to 160 approved hours; client-approved quality criteria and review schedule",
    "unit": "specialist-month",
    "priceInclVat": 80500
  },
  {
    "id": "t04",
    "itemId": "mk-t04",
    "family": "Fraud Contractors",
    "name": "Fraud team leaders",
    "title": "MK Fraud Contractors | Fraud team leaders",
    "description": "Discuss a time-bound fraud team leaders mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "scope": "One fraud team leader; up to 160 approved hours; defined delegation and governance",
    "unit": "leader-month",
    "priceInclVat": 109250
  },
  {
    "id": "t05",
    "itemId": "mk-t05",
    "family": "Fraud Contractors",
    "name": "Fraud business analysts",
    "title": "MK Fraud Contractors | Fraud business analysts",
    "description": "Discuss a time-bound fraud business analysts mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "scope": "One fraud-domain business analyst; up to 160 approved hours; requirements/project scope agreed",
    "unit": "analyst-month",
    "priceInclVat": 207000
  },
  {
    "id": "t06",
    "itemId": "mk-t06",
    "family": "Fraud Contractors",
    "name": "Fraud technology specialists",
    "title": "MK Fraud Contractors | Fraud technology specialists",
    "description": "Discuss a time-bound fraud technology specialists mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "scope": "One fraud technology or UAT specialist; up to 160 approved hours; named technical role and access agreed",
    "unit": "specialist-month",
    "priceInclVat": 218500
  },
  {
    "id": "t07",
    "itemId": "mk-t07",
    "family": "Fraud Contractors",
    "name": "Temporary project teams",
    "title": "MK Fraud Contractors | Temporary project teams",
    "description": "Discuss a time-bound temporary project teams mandate. Staffing depends on vetted capacity, lawful arrangements and agreed funding; no placement or availability guaranteed.",
    "scope": "Two fraud analysts plus up to half-time team leadership; up to 400 combined approved hours; defined backlog/work package",
    "unit": "team-month",
    "priceInclVat": 189750
  },
  {
    "id": "o01",
    "itemId": "mk-o01",
    "family": "Fraud Office",
    "name": "Fractional Head of Fraud",
    "title": "MK Fraud Office | Fractional Head of Fraud",
    "description": "Discuss a scoped engagement for fractional head of fraud. Potential deliverable: Defined retainer, mandate and monthly management report. Scope, capacity, timing and quotation to be agreed.",
    "scope": "Light fractional leadership/advisory up to 10 hours; monthly risk review, decision support and concise report; no operational executive substitution",
    "unit": "month",
    "priceInclVat": 17250
  },
  {
    "id": "o02",
    "itemId": "mk-o02",
    "family": "Fraud Office",
    "name": "Ongoing fraud risk management",
    "title": "MK Fraud Office | Ongoing fraud risk management",
    "description": "Discuss a scoped engagement for ongoing fraud risk management. Potential deliverable: Risk register, review cadence and action monitoring. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One risk register and review cadence; up to eight advisory hours monthly; no daily monitoring",
    "unit": "month",
    "priceInclVat": 13800
  },
  {
    "id": "o03",
    "itemId": "mk-o03",
    "family": "Fraud Office",
    "name": "Executive and board reporting",
    "title": "MK Fraud Office | Executive and board reporting",
    "description": "Discuss a scoped engagement for executive and board reporting. Potential deliverable: Agreed dashboard and decision brief. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One executive/board pack using client-supplied figures; up to ten hours; one revision",
    "unit": "reporting cycle",
    "priceInclVat": 17250
  },
  {
    "id": "o04",
    "itemId": "mk-o04",
    "family": "Fraud Office",
    "name": "Fraud governance",
    "title": "MK Fraud Office | Fraud governance",
    "description": "Discuss a scoped engagement for fraud governance. Potential deliverable: Committee terms, escalation and decision rights proposal. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One governance forum or function; terms of reference, decision rights and escalation design; two workshops",
    "unit": "project",
    "priceInclVat": 34500
  },
  {
    "id": "o05",
    "itemId": "mk-o05",
    "family": "Fraud Office",
    "name": "Control improvement oversight",
    "title": "MK Fraud Office | Control improvement oversight",
    "description": "Discuss a scoped engagement for control improvement oversight. Potential deliverable: Action register, evidence review cadence and escalation. Scope, capacity, timing and quotation to be agreed.",
    "scope": "Up to 12 advisory hours; oversight of one agreed control action register; monthly management review",
    "unit": "month",
    "priceInclVat": 20700
  },
  {
    "id": "o06",
    "itemId": "mk-o06",
    "family": "Fraud Office",
    "name": "Incident response advisory",
    "title": "MK Fraud Office | Incident response advisory",
    "description": "Discuss scoped incident response advisory; not an emergency or investigation service.",
    "scope": "Up to 12 scheduled advisory hours on one incident theme; escalation/control response plan; no emergency or forensic service",
    "unit": "work package",
    "priceInclVat": 23000
  },
  {
    "id": "v01",
    "itemId": "mk-v01",
    "family": "Technology Advisory",
    "name": "Technology strategy",
    "title": "MK Fraud Technology Advisory | Technology strategy",
    "description": "Discuss a scoped engagement for technology strategy. Potential deliverable: Options, roadmap and decision rationale. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One platform/use case; options, decision rationale and high-level roadmap; no architecture build",
    "unit": "strategy review",
    "priceInclVat": 35000
  },
  {
    "id": "v02",
    "itemId": "mk-v02",
    "family": "Technology Advisory",
    "name": "Vendor evaluation and selection",
    "title": "MK Fraud Technology Advisory | Vendor evaluation and selection",
    "description": "Discuss vendor evaluation against agreed criteria; the customer retains procurement decisions.",
    "scope": "Up to three vendors against agreed criteria; scorecard and recommendation; customer retains procurement authority",
    "unit": "evaluation",
    "priceInclVat": 50000
  },
  {
    "id": "v03",
    "itemId": "mk-v03",
    "family": "Technology Advisory",
    "name": "Business requirements",
    "title": "MK Fraud Technology Advisory | Business requirements",
    "description": "Discuss a scoped engagement for business requirements. Potential deliverable: Requirements, traceability and acceptance criteria. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One bounded workflow; requirements, traceability and acceptance criteria; up to two workshops",
    "unit": "requirements package",
    "priceInclVat": 35000
  },
  {
    "id": "v04",
    "itemId": "mk-v04",
    "family": "Technology Advisory",
    "name": "Implementation oversight",
    "title": "MK Fraud Technology Advisory | Implementation oversight",
    "description": "Discuss a scoped engagement for implementation oversight. Potential deliverable: Risks, milestones, business readiness and decision logs. Scope, capacity, timing and quotation to be agreed.",
    "scope": "Up to 40 specialist oversight hours monthly; governance, risk/milestone reporting and decision log; no programme management substitution",
    "unit": "month",
    "priceInclVat": 60000
  },
  {
    "id": "v05",
    "itemId": "mk-v05",
    "family": "Technology Advisory",
    "name": "UAT and quality assurance",
    "title": "MK Fraud Technology Advisory | UAT and quality assurance",
    "description": "Discuss a scoped engagement for uat and quality assurance. Potential deliverable: Test strategy, cases, evidence and recommendation. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One bounded release/workflow; UAT strategy, test case design, evidence template and recommendation; full test execution excluded",
    "unit": "UAT package",
    "priceInclVat": 50000
  },
  {
    "id": "v06",
    "itemId": "mk-v06",
    "family": "Technology Advisory",
    "name": "Migration and cutover advisory",
    "title": "MK Fraud Technology Advisory | Migration and cutover advisory",
    "description": "Discuss readiness criteria and cutover or rollback advice; the customer retains release authority.",
    "scope": "One migration phase; readiness, reconciliation, cutover/rollback review and go/no-go advisory; no production authority or formal assurance",
    "unit": "migration review",
    "priceInclVat": 75000
  },
  {
    "id": "v07",
    "itemId": "mk-v07",
    "family": "Technology Advisory",
    "name": "Benefits realisation",
    "title": "MK Fraud Technology Advisory | Benefits realisation",
    "description": "Discuss a scoped engagement for benefits realisation. Potential deliverable: Baseline, KPI definitions and benefits evidence. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One change initiative; baseline, KPI definitions, measurement plan and management readout; no guaranteed benefits",
    "unit": "benefits review",
    "priceInclVat": 35000
  },
  {
    "id": "i01",
    "itemId": "mk-i01",
    "family": "Risk Intelligence",
    "name": "Supplier risk intelligence",
    "title": "MK Risk Intelligence | Supplier risk intelligence",
    "description": "Discuss a scoped engagement for supplier risk intelligence. Potential deliverable: Evidence-linked supplier exception review. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One supplier dataset and one risk hypothesis; agreed bounded sample, exception register and evidence-linked readout; data supplied securely",
    "unit": "proof of value",
    "priceInclVat": 40250
  },
  {
    "id": "i02",
    "itemId": "mk-i02",
    "family": "Risk Intelligence",
    "name": "Procurement intelligence",
    "title": "MK Risk Intelligence | Procurement intelligence",
    "description": "Discuss a scoped engagement for procurement intelligence. Potential deliverable: Exception register and source-linked observations. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One procurement process; one agreed sample and risk hypothesis; source-linked exception register and readout",
    "unit": "proof of value",
    "priceInclVat": 46000
  },
  {
    "id": "i03",
    "itemId": "mk-i03",
    "family": "Risk Intelligence",
    "name": "Payment exception analysis",
    "title": "MK Risk Intelligence | Payment exception analysis",
    "description": "Discuss a scoped engagement for payment exception analysis. Potential deliverable: Reconciliation and evidence-linked exceptions. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One payment dataset and reconciliation objective; agreed sample and evidence-linked exceptions",
    "unit": "proof of value",
    "priceInclVat": 34500
  },
  {
    "id": "i04",
    "itemId": "mk-i04",
    "family": "Risk Intelligence",
    "name": "Fraud pattern intelligence",
    "title": "MK Risk Intelligence | Fraud pattern intelligence",
    "description": "Discuss a scoped engagement for fraud pattern intelligence. Potential deliverable: Pattern hypotheses and evidence references. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One fraud pattern hypothesis and bounded dataset; pattern analysis and evidence references; no misconduct finding",
    "unit": "proof of value",
    "priceInclVat": 46000
  },
  {
    "id": "i05",
    "itemId": "mk-i05",
    "family": "Risk Intelligence",
    "name": "Control monitoring",
    "title": "MK Risk Intelligence | Control monitoring",
    "description": "Discuss a scoped engagement for control monitoring. Potential deliverable: Agreed indicators and exceptions report. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One monitoring use case; indicator definitions, sample exception report and operating requirements; no live monitoring",
    "unit": "design package",
    "priceInclVat": 28750
  },
  {
    "id": "i06",
    "itemId": "mk-i06",
    "family": "Risk Intelligence",
    "name": "Scoped paid proofs of value",
    "title": "MK Risk Intelligence | Scoped paid proofs of value",
    "description": "Discuss a scoped engagement for scoped paid proofs of value. Potential deliverable: Baseline, bounded test, evidence and readout. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One use case, baseline, bounded test and evidence/readout; agreed sample and acceptance criteria",
    "unit": "proof of value",
    "priceInclVat": 40250
  },
  {
    "id": "a01",
    "itemId": "mk-a01",
    "family": "Fraud Agents",
    "name": "Investigation quality assurance",
    "title": "MK Fraud Agents | Investigation quality assurance feasibility evaluation",
    "description": "Explore a feasibility assessment for AI-assisted investigation quality assurance. Proposed output: Source-linked checklist, omissions and review queue. Human review required; no deployed capability or autonomous decision-making promised.",
    "scope": "One investigation QA workflow; up to 20 synthetic or authorised de-identified sample cases; checklist/gap evaluation and pilot plan; no production deployment",
    "unit": "feasibility evaluation",
    "priceInclVat": 28750
  },
  {
    "id": "a02",
    "itemId": "mk-a02",
    "family": "Fraud Agents",
    "name": "Fraud dispute preparation",
    "title": "MK Fraud Agents | Fraud dispute preparation feasibility evaluation",
    "description": "Explore a feasibility assessment for AI-assisted fraud dispute preparation. Proposed output: Evidence index, timeline, gaps and draft narrative. Human review required; no deployed capability or autonomous decision-making promised.",
    "scope": "One dispute workflow; up to 20 approved test cases; evidence index/timeline concept, gaps and pilot plan",
    "unit": "feasibility evaluation",
    "priceInclVat": 34500
  },
  {
    "id": "a03",
    "itemId": "mk-a03",
    "family": "Fraud Agents",
    "name": "Identity verification review",
    "title": "MK Fraud Agents | Identity verification review feasibility evaluation",
    "description": "Explore a feasibility assessment for AI-assisted identity verification review. Proposed output: Discrepancies and exception queue. Human review required; no deployed capability or autonomous decision-making promised.",
    "scope": "One identity-review workflow; up to 20 synthetic or approved de-identified cases; discrepancy evaluation, controls and pilot plan; no eligibility decision",
    "unit": "feasibility evaluation",
    "priceInclVat": 40250
  },
  {
    "id": "a04",
    "itemId": "mk-a04",
    "family": "Fraud Agents",
    "name": "Investigation preparation",
    "title": "MK Fraud Agents | Investigation preparation feasibility evaluation",
    "description": "Explore a feasibility assessment for AI-assisted investigation preparation. Proposed output: Source-linked case pack. Human review required; no deployed capability or autonomous decision-making promised.",
    "scope": "One investigation-preparation workflow; up to 20 approved test cases; source-linked case-pack concept and evaluation report",
    "unit": "feasibility evaluation",
    "priceInclVat": 28750
  },
  {
    "id": "a05",
    "itemId": "mk-a05",
    "family": "Fraud Agents",
    "name": "AML investigation support",
    "title": "MK Fraud Agents | AML investigation support feasibility evaluation",
    "description": "Explore a feasibility assessment for AI-assisted aml investigation support. Proposed output: Draft analysis with evidence references. Human review required; no deployed capability or autonomous decision-making promised.",
    "scope": "One AML investigation-support workflow; up to 20 approved test cases; draft evidence-linked analysis, regulatory/human review requirements; no reporting decision",
    "unit": "feasibility evaluation",
    "priceInclVat": 46000
  },
  {
    "id": "a06",
    "itemId": "mk-a06",
    "family": "Fraud Agents",
    "name": "Fraud intelligence support",
    "title": "MK Fraud Agents | Fraud intelligence support feasibility evaluation",
    "description": "Explore a feasibility assessment for AI-assisted fraud intelligence support. Proposed output: Evidence-linked hypotheses. Human review required; no deployed capability or autonomous decision-making promised.",
    "scope": "One intelligence use case and bounded approved test data; evidence-linked hypotheses and evaluation plan",
    "unit": "feasibility evaluation",
    "priceInclVat": 40250
  },
  {
    "id": "a07",
    "itemId": "mk-a07",
    "family": "Fraud Agents",
    "name": "Fraud readiness support",
    "title": "MK Fraud Agents | Fraud readiness support feasibility evaluation",
    "description": "Explore a feasibility assessment for AI-assisted fraud readiness support. Proposed output: Evidence inventory and action tracking. Human review required; no deployed capability or autonomous decision-making promised.",
    "scope": "One readiness-support workflow; up to 20 approved examples; evidence inventory/action tracking concept and pilot plan; no independent verification",
    "unit": "feasibility evaluation",
    "priceInclVat": 28750
  },
  {
    "id": "d01",
    "itemId": "mk-d01",
    "family": "Professional Development",
    "name": "Fraud practitioner training",
    "title": "MK Professional Development | Fraud practitioner training",
    "description": "Discuss a scoped engagement for fraud practitioner training. Potential deliverable: Course plan, exercises and learning assessment. Scope, capacity, timing and quotation to be agreed.",
    "scope": "Remote in-house fraud practitioner training for up to 10 delegates; standard materials, exercises and learning check; no CPD claim",
    "unit": "one-day workshop",
    "priceInclVat": 23000
  },
  {
    "id": "d02",
    "itemId": "mk-d02",
    "family": "Professional Development",
    "name": "Executive fraud simulations",
    "title": "MK Professional Development | Executive fraud simulations",
    "description": "Discuss a scoped engagement for executive fraud simulations. Potential deliverable: Facilitated tabletop and debrief. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One tailored half-day executive tabletop for up to 12 participants; scenario preparation, facilitation and debrief",
    "unit": "simulation",
    "priceInclVat": 34500
  },
  {
    "id": "d06",
    "itemId": "mk-d06",
    "family": "Professional Development",
    "name": "Sector-specific workshops",
    "title": "MK Professional Development | Sector-specific workshops",
    "description": "Discuss a scoped engagement for sector-specific workshops. Potential deliverable: Tailored workshop, practice and assessment. Scope, capacity, timing and quotation to be agreed.",
    "scope": "One sector-specific workshop for up to 15 delegates; tailored examples, exercises and learning check",
    "unit": "one-day workshop",
    "priceInclVat": 28750
  },
  {
    "id": "d07",
    "itemId": "mk-d07",
    "family": "Professional Development",
    "name": "CPD programmes subject to approval",
    "title": "MK Professional Development | CPD programmes subject to approval",
    "description": "Discuss training subject to curriculum and professional-body approval; no accreditation or points promised.",
    "scope": "One proposed professional development programme for up to 10 participants; learning assessment; CPD only if formally approved",
    "unit": "one-day programme",
    "priceInclVat": 23000
  }
];

export function findScopedOffer(id: string | null | undefined): ScopedOffer | undefined {
  return SCOPED_OFFERS.find(offer => offer.id === id);
}

export function displayScopedFee(offer: ScopedOffer) {
  return 'From R' + offer.priceInclVat.toLocaleString('en-ZA', {maximumFractionDigits: 0}) + ' incl. VAT per ' + offer.unit;
}

export function scopedOfferPath(offer: ScopedOffer) { return '/offerings/' + offer.id; }

export function scopedOfferDescription(offer: ScopedOffer) {
  return [offer.description, 'Defined starting scope: ' + offer.scope + '.', displayScopedFee(offer) + '. Final scope, capacity, timing and fee confirmed in writing before work begins. No online checkout.'].join(' ');
}
