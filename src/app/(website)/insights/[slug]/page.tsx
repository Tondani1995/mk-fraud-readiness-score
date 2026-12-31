import type { Metadata } from "next";
import Wrapper from "@/components/website/Wrapper";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MkMark } from "@/components/website/marks/MkMark";

import { CtaLink } from "@/components/website/primitives/CtaLink";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { ReadingIndex } from "@/components/website/primitives/ReadingIndex";
import { Sheet } from "@/components/website/primitives/Sheet";
import JsonLd from "@/components/website/JsonLd";
import {
    renderInsightRichText,
    stripInsightFormatting,
    type InsightHeading,
} from "@/lib/website/insights/richText";
import { absoluteUrl, buildPageMetadata, SITE_NAME } from "@/lib/website/site";
import {
    loadPublishedInsightBySlug,
    loadPublishedInsights,
    type WebsiteInsight,
} from "@/lib/website/insights/repository";

type Insight = WebsiteInsight;

function estimateReadTime(text: string) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.round(words / 200));
    return `${minutes} min read`;
}

function formatDate(iso?: string) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-ZA", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

function formatDateShort(iso?: string) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-ZA", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

async function getInsight(slug: string): Promise<Insight | null> {
    return loadPublishedInsightBySlug(slug);
}

async function getAllInsights(): Promise<Insight[]> {
    return loadPublishedInsights();
}

export async function generateMetadata(
    props: {
        params: Promise<{ slug: string }>;
    }
): Promise<Metadata> {
    const params = await props.params;
    const { slug } = params;
    const post = await getInsight(slug);

    if (!post || (post.status && post.status !== "published")) {
        return buildPageMetadata({
            title: "Insight Not Found",
            description: "This MK Fraud Insights article is not available.",
            path: "/insights",
        });
    }

    return buildPageMetadata({
        title: post.title,
        description: post.excerpt || `Read this fraud risk insight from ${SITE_NAME}.`,
        path: `/insights/${post.slug}`,
        type: "article",
    });
}

export default async function InsightDetailPage(
    props: {
        params: Promise<{ slug: string }>;
    }
) {
    const params = await props.params;
    const { slug } = params;

    if (!slug) notFound();

    const post = await getInsight(slug);

    if (!post) notFound();
    if (post.status && post.status !== "published") notFound();

    const all = await getAllInsights();
    const moreInsights = all
        .filter((item) => item?.slug && item.slug !== post.slug)
        .filter((item) => !item.status || item.status === "published")
        .sort((a, b) => {
            const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
            const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
            return dateB - dateA;
        })
        .slice(0, 3);

    const author = post.author || SITE_NAME;
    const date = formatDate(post.updatedAt || post.createdAt) || "";
    const readTime =
        post.readTime || estimateReadTime(stripInsightFormatting(post.content || ""));
    const tags = post.tags || [];
    const articleUrl = absoluteUrl(`/insights/${post.slug}`);
    const articleJsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: post.title,
        description: post.excerpt,
        url: articleUrl,
        mainEntityOfPage: articleUrl,
        datePublished: post.publishedAt || post.createdAt || post.updatedAt,
        dateModified: post.updatedAt || post.publishedAt || post.createdAt,
        author: {
            "@type": "Organization",
            name: author,
        },
        publisher: {
            "@type": "Organization",
            name: SITE_NAME,
        },
        keywords: tags,
    };

    const headings: InsightHeading[] = [];
    const text = (
        <article className="max-w-[44rem] text-lg leading-[1.75] text-mk-muted [&>:first-child]:mt-0">
            {renderInsightRichText(post.content || "", headings)}
            {tags.length ? (
                <p className="mt-14 border-t border-mk-rule pt-5 text-base leading-relaxed">Topics: {tags.join(", ")}</p>
            ) : null}
        </article>
    );

    return (
        <Wrapper>
            <JsonLd data={articleJsonLd} />
            <main className="bg-white">
                <PageOpening id="insight-heading" label="Insights" icon="document" title={post.title} scene="papers">
                    <p className="mt-6 text-sm leading-relaxed text-mk-muted">
                        {[author, date, readTime].filter(Boolean).join(", ")}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                        <CtaLink href="/contact" variant="secondary" ctaName="speak_to_mk" placement="article_opening">
                            Discuss this risk with MK
                        </CtaLink>
                        <Link href="/insights" className="mk-link">
                            <MkMark name="arrowBack" className="h-4 w-4" /> Back to Insights
                        </Link>
                    </div>
                    {post.excerpt ? <p className="mk-lede mt-8">{post.excerpt}</p> : null}
                </PageOpening>

                {headings.length > 1 ? (
                    <ReadingIndex label="In this article" items={headings}>{text}</ReadingIndex>
                ) : (
                    <div className="mk-frame py-16 lg:py-24">{text}</div>
                )}

                {moreInsights.length > 0 ? (
                    <Sheet label="More insights" icon="recorded" tone="field" labelledBy="more-insights-heading">
                        <h2 id="more-insights-heading" className="mk-heading">More insights</h2>
                        <ul className="mt-8 border-b border-mk-rule">
                            {moreInsights.map((item) => (
                                <li key={item._id || item.slug} className="border-t border-mk-rule">
                                    <Link href={`/insights/${item.slug}`} className="mk-row grid gap-x-8 gap-y-2 py-6 md:grid-cols-[9rem_minmax(0,1fr)_1.5rem]">
                                        <span className="mk-label">{formatDateShort(item.updatedAt || item.createdAt)}</span>
                                        <span className="max-w-[38ch] text-xl leading-snug">{item.title.replace(/:\s*$/, "")}</span>
                                        <MkMark name="arrow" className="mt-1 hidden h-5 w-5 md:block" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <Link href="/insights" className="mk-action mt-8" data-tone="secondary">Browse all insights</Link>
                    </Sheet>
                ) : null}
            </main>
        </Wrapper>
    );
}
