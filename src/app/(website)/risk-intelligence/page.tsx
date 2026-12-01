import type { Metadata } from "next";
import Wrapper from "@/components/website/Wrapper";
import ProductExperience from "@/components/website/FraudIntelligence/ProductExperience";
import "@/components/website/FraudIntelligence/product.css";

export const metadata: Metadata = {
  title: "MK Risk Intelligence",
  description: "Enterprise risk intelligence, initially specialising in fraud and operational integrity. Connect operational records, evaluate evidence and support accountable decisions.",
  alternates: { canonical: "/risk-intelligence" },
  robots: { index: false, follow: false }, // Staging gate: change only in approved public release.
  openGraph: { title: "MK Risk Intelligence", description: "Connect what your systems see separately.", url: "/risk-intelligence", type: "website" },
};
export default function RiskIntelligencePage() {
  return <Wrapper><ProductExperience /></Wrapper>;
}
