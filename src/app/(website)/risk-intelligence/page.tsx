import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/website/site";
import Wrapper from "@/components/website/Wrapper";
import ProductExperience from "@/components/website/FraudIntelligence/ProductExperience";
import "@/components/website/FraudIntelligence/product.css";
import "@/components/website/FraudIntelligence/document.css";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "MK Risk Intelligence",
    description: "Explore MK Risk Intelligence: connected operational evidence, fraud and integrity monitoring, investigations and accountable human review across industrial, retail and insurance demonstrations.",
    path: "/risk-intelligence"
  }),
  robots: { index: true, follow: true },
};
export default function RiskIntelligencePage() {
  return <Wrapper><ProductExperience /></Wrapper>;
}
