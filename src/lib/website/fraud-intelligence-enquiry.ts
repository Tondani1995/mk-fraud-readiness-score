export const FRAUD_INTELLIGENCE_ENVIRONMENTS = ["Cross-industry", "Procurement", "Mining & manufacturing", "Retail & e-commerce", "Insurance", "Healthcare", "Logistics", "Telecommunications", "Financial services", "Utilities & energy", "Public sector", "Construction & engineering", "Education", "Agriculture", "Property & real estate", "Digital platforms", "Enterprise development", "Hospitality & travel"] as const;
export const FRAUD_INTELLIGENCE_INTERESTS = ["Technical discovery", "Proof of value on historical data", "Explore configuration options", "Fraud Readiness first"] as const;
type Search = { get(name: string): string | null };
export function getFraudIntelligencePrefill(params: Search) {
  if (!["risk-intelligence", "fraud-intelligence"].includes(params.get("topic") ?? "")) return null;
  const environment = FRAUD_INTELLIGENCE_ENVIRONMENTS.find(value => value === params.get("environment"));
  const interest = FRAUD_INTELLIGENCE_INTERESTS.find(value => value === params.get("interest"));
  return { service: "threat-intelligence", message: ["I would like to discuss MK Risk Intelligence.", environment && `Operating environment: ${environment}.`, interest && `Discussion topic: ${interest}.`].filter(Boolean).join("\n") };
}
