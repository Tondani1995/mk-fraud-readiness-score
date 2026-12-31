import { CtaLink } from "@/components/website/primitives/CtaLink";
import Link from "next/link";
import Wrapper from "@/components/website/Wrapper";
import { ClosingPanel } from "@/components/website/primitives/ClosingPanel";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { ReadingIndex } from "@/components/website/primitives/ReadingIndex";
import { Scene } from "@/components/website/scenes/Scene";

const industries = [
    {
        key: "retail",
        scene: "retail",
        title: "Retail & Consumer Businesses",
        summary:
            "High-volume transactions create perfect cover for refund abuse, loyalty exploitation, and employee-enabled loss.",
        what: [
            "Refund abuse, returns manipulation, and false claims",
            "Loyalty and rewards programme exploitation",
            "Employee-assisted theft and internal collusion",
        ],
        why: [
            "High transaction volumes mask small but frequent abuse",
            "Frontline staff prioritise customer experience over controls",
            "Limited visibility across channels (in-store, online, customer service)",
        ],
        affects: ["Revenue leakage", "Customer trust", "Staff accountability"],
    },
    {
        key: "logistics",
        scene: "logistics",
        title: "Logistics, Distribution & Supply Chains",
        summary:
            "Fraud hides where physical movement and system records don’t reconcile, often across third parties.",
        what: [
            "Ghost deliveries and falsified proof of delivery",
            "Inventory shrinkage and stock diversion",
            "Supplier and employee collusion",
        ],
        why: [
            "Manual processes and third-party operators",
            "Weak reconciliation between movement and system records",
            "Limited oversight across extended supply chains",
        ],
        affects: ["Cost of goods sold", "Operational efficiency", "Supplier relationships"],
    },
    {
        key: "public",
        scene: "publicSector",
        title: "Public Sector & State-Linked Entities",
        summary:
            "Complex rules, fragmented accountability, and weak consequences create repeatable control failures.",
        what: [
            "Procurement manipulation and bid rigging",
            "Identity misuse and benefit fraud",
            "Asset misappropriation",
        ],
        why: [
            "Complex procurement rules create loopholes",
            "Fragmented accountability and oversight",
            "Limited consequences for control failures",
        ],
        affects: ["Public funds", "Institutional credibility", "Service delivery"],
    },
    {
        key: "utilities",
        scene: "utilities",
        title: "Utilities & Infrastructure Providers",
        summary:
            "Legacy environments + large physical networks make monitoring hard and manipulation easy.",
        what: [
            "Meter tampering and usage manipulation",
            "Billing fraud and account interference",
            "Contractor and maintenance collusion",
        ],
        why: [
            "Legacy systems with limited monitoring",
            "Operational focus on continuity over control",
            "Large physical networks that are hard to supervise",
        ],
        affects: ["Revenue assurance", "Infrastructure sustainability", "Customer trust"],
    },
    {
        key: "social",
        scene: "social",
        title: "Education, Healthcare & Social Services",
        summary:
            "Trust-based models and admin complexity create blind spots for eligibility, claims, and supplier fraud.",
        what: [
            "False claims and eligibility abuse",
            "Procurement and supplier fraud",
            "Identity and access misuse",
        ],
        why: [
            "High administrative complexity",
            "Trust-based operating models",
            "Underinvestment in fraud controls",
        ],
        affects: ["Funding and budgets", "Service quality", "Reputational integrity"],
    },
    {
        key: "digital",
        scene: "digital",
        title: "Digital Platforms & Service Providers",
        summary:
            "Fast growth without matching controls leads to account takeovers, policy abuse, and insider-enabled loss.",
        what: [
            "Account takeovers and identity abuse",
            "Platform manipulation and policy exploitation",
            "Insider-enabled abuse",
        ],
        why: [
            "Rapid scaling without proportional control design",
            "Over-reliance on automated decisioning without oversight",
            "Misalignment between growth and risk management",
        ],
        affects: ["Platform integrity", "User trust", "Regulatory exposure"],
    },
] as const;

export default function Industries() {
    return (
        <Wrapper>
            <main className="bg-white">
                <PageOpening
                    id="industries-heading"
                    label="Industry focus"
                    icon="industrial"
                    scene="logistics"
                    title="Fraud risk does not follow industry labels"
                    intro="It follows operational patterns, incentives, and control weaknesses. We focus on how fraud manifests in real operating environments."
                >
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link href="/contact" className="mk-action">Speak to MK</Link>
                        <Link href="/services" className="mk-action" data-tone="secondary">View services</Link>
                    </div>
                </PageOpening>

                <ReadingIndex label="Operating environments" items={industries.map((industry) => ({ id: industry.key, label: industry.title }))}>
                    <h2 className="mk-heading">Choose your operating environment</h2>
                    <p className="mk-lede mt-6">
                        Across industries, fraud thrives where controls are misaligned with how work
                        actually gets done. We help you identify those gaps and close them practically.
                    </p>
                    {industries.map((industry) => (
                        <article
                            key={industry.key}
                            id={industry.key}
                            className="mt-12 scroll-mt-28 border-t border-mk-navy pt-10 lg:mt-20"
                            aria-labelledby={`${industry.key}-title`}
                        >
                            <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
                                <div>
                                    <h3 id={`${industry.key}-title`} className="mk-heading max-w-[22ch] text-balance">{industry.title}</h3>
                                    <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-mk-muted">{industry.summary}</p>
                                    <Link href="/contact" className="mk-link mt-4">Discuss this risk</Link>
                                </div>
                                <Scene name={industry.scene} className="h-56 lg:h-72" />
                            </div>
                            <dl className="mt-10 grid gap-8 sm:grid-cols-3">
                                {([
                                    ["What it looks like", industry.what],
                                    ["Why it persists", industry.why],
                                    ["What it affects", industry.affects],
                                ] as const).map(([label, items]) => (
                                    <div key={label} className="border-t border-mk-rule pt-4">
                                        <dt className="mk-label">{label}</dt>
                                        <dd className="mt-3">
                                            <ul className="space-y-3">
                                                {items.map((item) => (
                                                    <li key={item} className="text-base leading-relaxed">{item}</li>
                                                ))}
                                            </ul>
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </article>
                    ))}
                </ReadingIndex>

                <ClosingPanel
                    id="industries-cta"
                    title="Ready to address fraud risk in your industry?"
                    body="Speak to MK about how fraud manifests in your operating environment and how we can help you build effective defences."
                    placement="industries_closing"
                >
                    <CtaLink href="/contact" variant="primaryOnDark" ctaName="speak_to_mk" placement="industries_closing" arrow>Speak to MK</CtaLink>
                    <CtaLink href="/services" variant="secondaryOnDark" ctaName="view_services" placement="industries_closing">View services</CtaLink>
                </ClosingPanel>
            </main>
        </Wrapper>
    );
}
