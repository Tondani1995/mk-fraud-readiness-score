"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MkMark } from "@/components/website/marks/MkMark";
import { Sheet } from "@/components/website/primitives/Sheet";


type Insight = {
    _id: string;
    title: string;
    slug: string;
    excerpt: string;
    tags?: string[];
    status?: "draft" | "published";
    createdAt?: string;
    updatedAt?: string;
    readTime?: string;
};

function formatDate(iso?: string) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-ZA", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export default function LatestInsightsSection({
    title = "Browse insights by category",
    subtitle = "Select a category to filter content. New posts are added regularly.",
    limit,
}: {
    title?: string;
    subtitle?: string;
    limit?: number;
}) {
    const [items, setItems] = useState<Insight[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [activeCategory, setActiveCategory] = useState<string>("all");

    useEffect(() => {
        let alive = true;

        async function load() {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch("/api/insights", { cache: "no-store" });
                if (!res.ok) throw new Error("Failed to load insights");
                const data = await res.json();

                const list: Insight[] = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.data)
                        ? data.data
                        : Array.isArray(data?.insights)
                            ? data.insights
                            : [];

                const published = list
                    .filter((p) => !p.status || p.status === "published")
                    .sort((a, b) => {
                        const da = new Date(a.updatedAt || a.createdAt || 0).getTime();
                        const db = new Date(b.updatedAt || b.createdAt || 0).getTime();
                        return db - da;
                    });

                const finalList = typeof limit === "number" ? published.slice(0, limit) : published;
                if (alive) setItems(finalList);
            } catch (e: any) {
                if (alive) setError(e?.message || "Something went wrong");
            } finally {
                if (alive) setLoading(false);
            }
        }

        load();
        return () => {
            alive = false;
        };
    }, [limit]);

    const categories = useMemo(() => {
        const tagSet = new Set<string>();
        for (const it of items) {
            (it.tags || []).forEach((t) => tagSet.add(String(t)));
        }

        const dynamic = Array.from(tagSet)
            .slice(0, 8)
            .map((t) => ({ id: t.toLowerCase(), label: t, tag: t }));

        return [{ id: "all", label: "All" }, ...dynamic];
    }, [items]);

    const filteredInsights = useMemo(() => {
        if (activeCategory === "all") return items;
        const selected = categories.find((c) => c.id === activeCategory);
        if (!selected || !("tag" in selected)) return items;
        return items.filter((it) => (it.tags || []).includes((selected as any).tag));
    }, [items, activeCategory, categories]);

    return (
        <Sheet id="latest" label={title} icon="reporting" labelledBy="latest-insights-heading">
            <h2 id="latest-insights-heading" className="mk-heading">{title}</h2>
            <p className="mk-lede mt-4">{subtitle}</p>

            {categories.length > 1 ? (
                <div role="group" aria-label="Filter insights by topic" className="mt-8 flex flex-wrap gap-2">
                    {categories.map((category) => (
                        <button
                            key={category.id}
                            type="button"
                            aria-pressed={activeCategory === category.id}
                            onClick={() => setActiveCategory(category.id)}
                            className="min-h-11 border border-mk-rule bg-white px-4 text-left text-sm text-mk-muted hover:border-mk-navy hover:text-mk-navy aria-pressed:border-mk-navy aria-pressed:bg-mk-field aria-pressed:font-medium aria-pressed:text-mk-navy"
                        >
                            {category.label}
                        </button>
                    ))}
                </div>
            ) : null}

            <div className="mt-8" aria-busy={loading}>
                {loading ? (
                    <p className="border-t border-mk-rule py-8 text-base text-mk-muted" role="status">Opening the articles.</p>
                ) : error ? (
                    <p className="border-l-4 border-mk-danger py-2 pl-5 text-base" role="alert">
                        Insights could not be loaded just now. Please refresh the page.
                    </p>
                ) : filteredInsights.length === 0 ? (
                    <p className="border-t border-mk-rule py-8 text-base">No insights in this topic yet.</p>
                ) : (
                    <ul className="border-b border-mk-rule">
                        {filteredInsights.map((insight) => (
                            <li key={insight._id || insight.slug} className="border-t border-mk-rule">
                                <Link href={`/insights/${insight.slug}`} className="mk-row group grid gap-x-8 gap-y-3 py-8 md:grid-cols-[9rem_minmax(0,1fr)_1.5rem]">
                                    <span className="mk-label">
                                        {formatDate(insight.updatedAt || insight.createdAt)}
                                        {insight.tags?.[0] ? <span className="block font-normal">{insight.tags[0]}</span> : null}
                                    </span>
                                    <span>
                                        <span role="heading" aria-level={3} className="block max-w-[30ch] text-2xl leading-snug">
                                            {insight.title.replace(/:\s*$/, "")}
                                        </span>
                                        <span className="mt-3 line-clamp-2 max-w-[68ch] text-base leading-relaxed text-mk-muted">{insight.excerpt}</span>
                                    </span>
                                    <MkMark name="arrow" className="mt-1.5 hidden h-5 w-5 md:block" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </Sheet>
    );
}
