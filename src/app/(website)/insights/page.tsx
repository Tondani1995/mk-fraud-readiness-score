import { MkMark } from "@/components/website/marks/MkMark";
import Link from "next/link";
import Wrapper from "@/components/website/Wrapper";
import TrackedLink from "@/components/website/TrackedLink";
import LatestInsightsSection from "@/components/website/insights/LatestInsightsSection";
import { CtaLink } from "@/components/website/primitives/CtaLink";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { Sheet } from "@/components/website/primitives/Sheet";
import { LINKEDIN_URL } from "@/lib/website/site";

export default function Insights() {
    return (
        <Wrapper>
            <main className="bg-white">
                <PageOpening
                    id="insights-heading"
                    label="Insights"
                    icon="document"
                    scene="papers"
                    title="Analysis of the fraud risks facing South African organisations."
                    intro="Fraud trends, control weaknesses and practical guidance for leaders managing fraud risk outside the traditional financial sector."
                >
                    <p className="mt-5 text-base leading-relaxed text-white/75">
                        Working through what AI-enabled fraud means for your controls?{" "}
                        <Link href="/ai-fraud-readiness" className="font-medium text-white underline underline-offset-4">
                            Read AI Fraud Readiness
                        </Link>
                    </p>
                </PageOpening>

                <LatestInsightsSection title="Latest insights" subtitle="Filter by topic, or browse everything MK has published." />

                <Sheet label="New analysis" icon="network" tone="field" labelledBy="insights-follow-heading">
                    <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
                        <h2 id="insights-follow-heading" className="mk-heading max-w-[16ch]">
                            Follow MK on LinkedIn for new analysis.
                        </h2>
                        <div>
                            <p className="mk-lede">
                                New articles and commentary are shared there first. If an article raises a question about
                                your own organisation, speak to MK directly.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                            <TrackedLink
                                href={LINKEDIN_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                eventName="social_click"
                                eventParams={{ platform: "linkedin", placement: "insights_follow" }}
                                className="mk-action"
                            >
                                Follow on LinkedIn <MkMark name="arrowOut" className="h-4 w-4" />
                            </TrackedLink>
                            <CtaLink href="/contact" variant="secondary" ctaName="speak_to_mk" placement="insights_follow">
                                Speak to MK
                            </CtaLink>
                            </div>
                        </div>
                    </div>
                </Sheet>
            </main>
        </Wrapper>
    );
}
