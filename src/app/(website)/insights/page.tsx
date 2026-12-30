import { MkMark } from "@/components/website/marks/MkMark";
import Link from "next/link";
import Wrapper from "@/components/website/Wrapper";
import TrackedLink from "@/components/website/TrackedLink";
import LatestInsightsSection from "@/components/website/insights/LatestInsightsSection";
import { CtaLink } from "@/components/website/primitives/CtaLink";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { Sheet } from "@/components/website/primitives/Sheet";
import { loadPublishedInsights } from "@/lib/website/insights/repository";
import { formatInsightDate, newestInsightsFirst } from "@/lib/website/insights/listing";
import { LINKEDIN_URL } from "@/lib/website/site";

/** The articles are served with the page; the list also refreshes itself once in the browser. */
export const revalidate = 300;

export default async function Insights() {
    const articles = newestInsightsFirst((await loadPublishedInsights()).map(({ content: _content, ...article }) => article));
    const latest = articles[0];
    return (
        <Wrapper>
            <main className="bg-white">
                <PageOpening
                    id="insights-heading"
                    label="Insights"
                    icon="document"
                    title="Analysis of the fraud risks facing South African organisations."
                    intro="Fraud trends, control weaknesses and practical guidance for leaders managing fraud risk outside the traditional financial sector."
                    aside={latest ? (
                        <article className="mk-paper" aria-labelledby="latest-article-heading">
                            <p className="mk-label">Latest article, {formatInsightDate(latest.updatedAt || latest.createdAt)}</p>
                            <h2 id="latest-article-heading" className="mt-3 text-[1.5rem] leading-snug lg:text-[1.75rem]">
                                <Link href={`/insights/${latest.slug.trim()}`} className="hover:underline hover:underline-offset-4">
                                    {latest.title.replace(/:\s*$/, "")}
                                </Link>
                            </h2>
                            <p className="mt-3 line-clamp-4 text-base leading-relaxed text-mk-muted">{latest.excerpt}</p>
                            <Link href={`/insights/${latest.slug.trim()}`} className="mk-action mt-6">
                                Read the article<span className="sr-only">: {latest.title}</span> <MkMark name="arrow" className="h-4 w-4" />
                            </Link>
                        </article>
                    ) : null}
                >
                </PageOpening>

                <LatestInsightsSection initial={articles} title="All articles" subtitle="Choose a topic, or browse everything MK has published." />

                <Sheet label="New analysis" icon="network" tone="field" labelledBy="insights-follow-heading">
                    <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
                        <h2 id="insights-follow-heading" className="mk-heading max-w-[16ch]">
                            Has an article raised a question about your organisation?
                        </h2>
                        <div>
                            <p className="mk-lede">
                                Speak to MK about it directly. New articles and commentary are shared on LinkedIn first, if you
                                would like to follow the analysis there.
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                            <CtaLink href="/contact" ctaName="speak_to_mk" placement="insights_follow">
                                Speak to MK
                            </CtaLink>
                            <TrackedLink
                                href={LINKEDIN_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                eventName="social_click"
                                eventParams={{ platform: "linkedin", placement: "insights_follow" }}
                                className="mk-action"
                                data-tone="secondary"
                            >
                                Follow on LinkedIn <MkMark name="arrowOut" className="h-4 w-4" />
                            </TrackedLink>
                            </div>
                            <p className="mt-6 text-base leading-relaxed text-mk-muted">
                        Working through what AI-enabled fraud means for your controls?{" "}
                        <Link href="/ai-fraud-readiness" className="font-medium text-mk-navy underline underline-offset-4">
                            Read AI Fraud Readiness
                        </Link>
                    </p>
                        </div>
                    </div>
                </Sheet>
            </main>
        </Wrapper>
    );
}
