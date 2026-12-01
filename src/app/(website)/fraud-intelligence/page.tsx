import type { Metadata } from "next";
import Wrapper from "@/components/website/Wrapper";
import ProductExperience from "@/components/website/FraudIntelligence/ProductExperience";
import "@/components/website/FraudIntelligence/product.css";

export const metadata: Metadata = {
  title: "MK Fraud Intelligence",
  description: "Enterprise fraud intelligence configured around your organisation. Connect operational records, evaluate evidence and support accountable fraud decisions.",
  alternates: { canonical: "/fraud-intelligence" },
  robots: { index: false, follow: false }, // Staging gate: change only in approved public release.
  openGraph: { title: "MK Fraud Intelligence", description: "Connect what your systems see separately.", url: "/fraud-intelligence", type: "website" },
};
export default function FraudIntelligencePage() {
  return <Wrapper><ProductExperience /></Wrapper>;
}
