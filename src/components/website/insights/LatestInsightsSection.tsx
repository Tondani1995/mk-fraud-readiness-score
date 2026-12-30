"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MkMark } from "@/components/website/marks/MkMark";
import { Sheet } from "@/components/website/primitives/Sheet";
import { formatInsightDate, insightTopics, newestInsightsFirst } from "@/lib/website/insights/listing";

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

/**
 * Every published article, served with the page and narrowed by topic. The list refreshes itself once; if that fails,
 * the articles already on the page stay, and an empty page offers another attempt.
 */
export default function LatestInsightsSection({
    initial = [],
    title = "All articles",
    subtitle = "Choose a topic, or browse everything MK has published.",
    limit,
}: {
    initial?: Insight[];
    title?: string;
    subtitle?: string;
    limit?: number;
}) {
    const [items, setItems] = useState<Insight[]>(() => newestInsightsFirst(initial).slice(0, limit));
    const [state, setState] = useState<"ready" | "loading" | "failed">(initial.length ? "ready" : "loading");
    const [topic, setTopic] = useState("all");

    const load = useCallback(async (signal?: AbortSignal) => {
        setState((current) => (current === "ready" ? current : "loading"));
        try {
            const res = await fetch("/api/insights", { cache: "no-store", signal });
            if (!res.ok) throw new Error("Failed to load insights");
            const data = await res.json();
            const list: Insight[] = Array.isArray(data) ? data : data?.data ?? data?.insights ?? [];
            setItems((current) => (list.length ? newestInsightsFirst(list).slice(0, limit) : current));
            setState("ready");
        } catch {
            if (!signal?.aborted) setState((current) => (current === "ready" ? current : "failed"));
        }
    }, [limit]);

    useEffect(() => {
        const request = new AbortController();
        void load(request.signal);
        return () => request.abort();
    }, [load]);

    const topics = useMemo(() => insightTopics(items), [items]);
    const chosen = topics.find((t) => t.id === topic) ?? null;
    const shown = chosen ? items.filter((it) => it.tags?.some((t) => t.toLowerCase() === chosen.id)) : items;

    // The topic lives in the address, so a filtered list can be shared and survives going back to it.
    useEffect(() => {
        const wanted = new URLSearchParams(window.location.search).get("topic")?.toLowerCase();
        if (wanted) setTopic(wanted);
    }, []);
    const choose = (id: string) => {
        setTopic(id);
        const url = new URL(window.location.href);
        if (id === "all") url.searchParams.delete("topic");
        else url.searchParams.set("topic", id);
        window.history.replaceState(window.history.state, "", url);
    };

    return (
        <Sheet id="latest" label={title} icon="reporting" labelledBy="latest-insights-heading">
            <h2 id="latest-insights-heading" className="mk-heading">{title}</h2>
            <p className="mk-lede mt-4">{subtitle}</p>

            {topics.length > 1 ? (
                <div role="group" aria-label="Filter articles by topic" className="mt-7 flex flex-wrap gap-2">
                    {[{ id: "all", label: "All topics", count: items.length }, ...topics].map((option) => {
                        const on = (chosen?.id ?? "all") === option.id;
                        return (
                            <button key={option.id} type="button" aria-pressed={on} onClick={() => choose(option.id)} className="mk-filter">
                                {option.label} <span className="tabular-nums">{option.count}</span>
                            </button>
                        );
                    })}
                </div>
            ) : null}

            <div className="mt-6" aria-busy={state === "loading"}>
                {state === "failed" ? (
                    <div className="border-l-[3px] border-mk-danger py-1 pl-5" role="alert">
                        <p className="text-base">The articles could not be loaded. Check your connection and try again.</p>
                        <button type="button" onClick={() => void load()} className="mk-action mt-4" data-tone="secondary">Try again</button>
                    </div>
                ) : state === "loading" ? (
                    <p className="border-t border-mk-rule py-8 text-base text-mk-muted" role="status">Opening the articles.</p>
                ) : (
                    <>
                        <p role="status" className="pb-3 text-base text-mk-muted">
                            {shown.length} {shown.length === 1 ? "article" : "articles"}{chosen ? ` on ${chosen.label}` : ""}, newest first
                        </p>
                        <ul className="border-b border-mk-rule">
                            {shown.map((insight) => (
                                <li key={insight._id || insight.slug} className="border-t border-mk-rule">
                                    <Link href={`/insights/${insight.slug.trim()}`} className="mk-row group grid gap-x-8 gap-y-2 py-6 md:grid-cols-[10rem_minmax(0,1fr)_1.5rem]">
                                        <span className="mk-label">{formatInsightDate(insight.updatedAt || insight.createdAt)}</span>
                                        <span>
                                            <span role="heading" aria-level={3} className="block max-w-[52ch] text-[1.375rem] leading-snug">
                                                {insight.title.replace(/:\s*$/, "")}
                                            </span>
                                            <span className="mt-2 line-clamp-2 max-w-[72ch] text-base leading-relaxed text-mk-muted">{insight.excerpt}</span>
                                        </span>
                                        <MkMark name="arrow" className="mt-1.5 hidden h-5 w-5 md:block" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </Sheet>
    );
}
