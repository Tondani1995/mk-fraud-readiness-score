// Editorial risk classification only. Does not alter detection policy, scenarios or validation.
export const DISCIPLINES=Object.freeze([
  {
    "id": "financial",
    "name": "Payment and financial integrity",
    "description": "Duplicate settlement, diversion, financial reporting and payment entitlement."
  },
  {
    "id": "third-party",
    "name": "Third-party and procurement integrity",
    "description": "Supplier relationships, bid independence, contractor obligations and connected counterparties."
  },
  {
    "id": "customer",
    "name": "Customer, claims and entitlement integrity",
    "description": "Eligibility, claims validity, refunds, loyalty and customer entitlements."
  },
  {
    "id": "asset",
    "name": "Operational and asset integrity",
    "description": "Inventory, physical assets, delivery records, service completion and consumption."
  },
  {
    "id": "identity",
    "name": "Identity and access integrity",
    "description": "Impersonation, account access and connected digital identities."
  },
  {
    "id": "conduct",
    "name": "Workforce and intermediary conduct",
    "description": "Payroll, contractor attendance and incentive abuse."
  },
  {
    "id": "programme",
    "name": "Beneficiary and programme integrity",
    "description": "Funding eligibility, programme outcomes and ownership representation."
  },
  {
    "id": "revenue",
    "name": "Revenue assurance",
    "description": "Recorded revenue and operational leakage."
  }
]);
export const SCENARIO_DISCIPLINE=Object.freeze({
  "FIN-001": "financial",
  "FIN-002": "financial",
  "FIN-003": "financial",
  "FIN-007": "financial",
  "FIN-008": "financial",
  "FIN-009": "financial",
  "INS-002": "financial",
  "MED-001": "financial",
  "UTL-002": "financial",
  "PUB-001": "financial",
  "CON-003": "financial",
  "EDU-001": "financial",
  "AGR-003": "financial",
  "PROP-002": "financial",
  "PROP-003": "financial",
  "FS-002": "financial",
  "ESD-002": "financial",
  "PRC-001": "third-party",
  "PRC-002": "third-party",
  "PRC-004": "third-party",
  "PRC-006": "third-party",
  "PRC-007": "third-party",
  "PRC-008": "third-party",
  "MFG-001": "third-party",
  "CON-001": "third-party",
  "CON-002": "third-party",
  "CON-006": "third-party",
  "PUB-003": "third-party",
  "PROP-004": "third-party",
  "DIG-002": "third-party",
  "RTL-001": "customer",
  "RTL-002": "customer",
  "INS-001": "customer",
  "INS-005": "customer",
  "MED-002": "customer",
  "MED-005": "customer",
  "PUB-005": "customer",
  "EDU-005": "customer",
  "HOS-001": "customer",
  "DIG-003": "customer",
  "MFG-003": "asset",
  "RTL-004": "asset",
  "LOG-001": "asset",
  "LOG-003": "asset",
  "LOG-004": "asset",
  "TEL-005": "asset",
  "UTL-001": "asset",
  "UTL-003": "asset",
  "UTL-006": "asset",
  "AGR-001": "asset",
  "AGR-002": "asset",
  "HOS-005": "asset",
  "FIN-005": "identity",
  "FIN-006": "identity",
  "TEL-001": "identity",
  "FS-001": "identity",
  "FS-003": "identity",
  "DIG-001": "identity",
  "HR-001": "conduct",
  "MFG-004": "conduct",
  "TEL-003": "conduct",
  "EDU-002": "programme",
  "ESD-001": "programme",
  "ESD-003": "programme",
  "ESD-006": "programme",
  "HOS-003": "revenue"
});
export const ENTERPRISE_CONTROLS=Object.freeze([
  {
    "org": "meridian",
    "key": "refunds",
    "name": "Refund integrity",
    "discipline": "customer",
    "reference": "RTL-001",
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "meridian",
    "key": "loyalty",
    "name": "Loyalty integrity",
    "discipline": "customer",
    "reference": "RTL-002",
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "meridian",
    "key": "payments",
    "name": "Payment settlement integrity",
    "discipline": "financial",
    "reference": null,
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "meridian",
    "key": "stock",
    "name": "Inventory integrity",
    "discipline": "asset",
    "reference": null,
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "meridian",
    "key": "overrides",
    "name": "Employee override integrity",
    "discipline": "conduct",
    "reference": null,
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "meridian",
    "key": "suppliers",
    "name": "Supplier invoice integrity",
    "discipline": "third-party",
    "reference": null,
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "asterline",
    "key": "claims",
    "name": "Claimed asset integrity",
    "discipline": "customer",
    "reference": "INS-001",
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "asterline",
    "key": "indemnity",
    "name": "Indemnity entitlement",
    "discipline": "financial",
    "reference": "INS-002",
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "asterline",
    "key": "repair",
    "name": "Repair invoice integrity",
    "discipline": "customer",
    "reference": "INS-005",
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "asterline",
    "key": "coverage",
    "name": "Policy coverage integrity",
    "discipline": "customer",
    "reference": null,
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "asterline",
    "key": "payout",
    "name": "Payout destination integrity",
    "discipline": "financial",
    "reference": null,
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "asterline",
    "key": "commission",
    "name": "Intermediary commission integrity",
    "discipline": "conduct",
    "reference": null,
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "asterline",
    "key": "duplicate",
    "name": "Duplicate provider settlement",
    "discipline": "financial",
    "reference": null,
    "maturity": "Source-driven demonstration; client validation outstanding"
  },
  {
    "org": "asterline",
    "key": "credentials",
    "name": "Provider authorisation integrity",
    "discipline": "third-party",
    "reference": null,
    "maturity": "Source-driven demonstration; client validation outstanding"
  }
]);
export function disciplineFor(id){return DISCIPLINES.find(d=>d.id===SCENARIO_DISCIPLINE[id])||null;}
export function validationTier(s){return /^Specified/.test(s.maturity||"")?"specified":s.conditions>0?"reference":"workspace";}
export const VALIDATION_TIERS=Object.freeze([{id:"reference",name:"Reference evidence tested"},{id:"workspace",name:"Workspace exercised"},{id:"specified",name:"Specification only"}]);
export function filterScenarios(rows,{discipline="",sector="",maturity="",query=""}={}){
 const q=String(query).trim().toLowerCase();
 return rows.filter(s=>(!discipline||SCENARIO_DISCIPLINE[s.id]===discipline)&&(!sector||s.sector===sector)&&(!maturity||validationTier(s)===maturity)&&(!q||[s.id,s.name,s.process,s.sector,s.hypothesis,disciplineFor(s.id)?.name].join(" ").toLowerCase().includes(q)));
}
export function filterControls(rows,{discipline="",sector="",query=""}={}){
 const q=String(query).trim().toLowerCase();const environment={meridian:"Retail & e-commerce",asterline:"Insurance"};
 return rows.filter(s=>(!discipline||s.discipline===discipline)&&(!sector||environment[s.org]===sector)&&(!q||[s.name,s.key,s.reference,environment[s.org],DISCIPLINES.find(d=>d.id===s.discipline)?.name].join(" ").toLowerCase().includes(q)));
}
