export const FRAUD_INTELLIGENCE_ENVIRONMENTS = ["Cross-industry", "Procurement", "Mining & manufacturing", "Retail & e-commerce", "Insurance", "Healthcare", "Logistics", "Telecommunications", "Financial services", "Utilities & energy", "Public sector", "Construction & engineering", "Education", "Agriculture", "Property & real estate", "Digital platforms", "Enterprise development", "Hospitality & travel"] as const;
export const FRAUD_INTELLIGENCE_INTERESTS = ["Technical discovery", "Proof of value on historical data", "Explore configuration options", "Discuss an enterprise implementation", "Discuss a dedicated deployment", "Fraud Readiness first"] as const;
export const RISK_INTELLIGENCE_DISCIPLINES = ["Payment and financial integrity","Third-party and procurement integrity","Customer, claims and entitlement integrity","Operational and asset integrity","Identity and access integrity","Workforce and intermediary conduct","Beneficiary and programme integrity","Revenue assurance"] as const;
type Search = { get(name: string): string | null };
export function getFraudIntelligencePrefill(params: Search) {
  if (!["risk-intelligence", "fraud-intelligence"].includes(params.get("topic") ?? "")) return null;
  const environment = FRAUD_INTELLIGENCE_ENVIRONMENTS.find(value => value === params.get("environment"));
  const interest = FRAUD_INTELLIGENCE_INTERESTS.find(value => value === params.get("interest"));
  const discipline = RISK_INTELLIGENCE_DISCIPLINES.find(value => value === params.get("discipline"));
  return { service: "threat-intelligence", message: ["I would like to discuss MK Risk Intelligence.", environment && `Operating environment: ${environment}.`, interest && `Discussion topic: ${interest}.`, discipline && `Risk discipline: ${discipline}.`].filter(Boolean).join("\n") };
}
