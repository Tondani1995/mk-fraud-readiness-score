"use client";
import { useEffect, useRef } from "react";
import { productMarkup } from "./markup";
import { HowItWorks } from "./HowItWorks";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { RelationshipScene } from "./RelationshipScene";

// The markup holds the ways into the workspace (shown in the page opening; the picker they open is further down),
// then the worked example, then everything after "How it works", which HowItWorks.tsx draws.
const WORKED_EXAMPLE_AT = productMarkup.indexOf("<link rel");
const HOW_IT_WORKS = "<!-- how-it-works -->";
const HOW_IT_WORKS_AT = productMarkup.indexOf(HOW_IT_WORKS);
const entryMarkup = productMarkup.slice(0, WORKED_EXAMPLE_AT);
const workedExampleMarkup = productMarkup.slice(WORKED_EXAMPLE_AT, HOW_IT_WORKS_AT);
const lowerMarkup = productMarkup.slice(HOW_IT_WORKS_AT + HOW_IT_WORKS.length);

declare global {
  interface Window { mkFiMountProduct?: (root: HTMLElement) => () => void }
}
let modulePromise: Promise<void> | undefined;
function loadRuntime(): Promise<void> {
  if (window.mkFiMountProduct) return Promise.resolve();
  if (!modulePromise) modulePromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = "/fi-demo/assets/js/site-native.js";
    script.onload = () => window.mkFiMountProduct ? resolve() : reject(new Error("MK Risk Intelligence runtime unavailable"));
    script.onerror = () => reject(new Error("MK Risk Intelligence runtime could not load"));
    document.head.appendChild(script);
  }).catch((error: unknown) => { modulePromise = undefined; throw error; });
  return modulePromise;
}
export default function ProductExperience() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;
    const element = root.current;
    if (!element) return;
    loadRuntime().then(() => {
      if (active && window.mkFiMountProduct) cleanup = window.mkFiMountProduct(element);
    }).catch(() => {
      if (!active) return;
      const caption = element.querySelector("#discCaption");
      if (caption) caption.textContent = "The interactive exhibit could not load. You can still explore the workspace or contact MK.";
    });
    return () => { active = false; cleanup?.(); };
  }, []);
  return (
    <main ref={root}>
      <PageOpening id="risk-intelligence-heading" label="MK Risk Intelligence" icon="network"
        title="Investigate operational risk with connected evidence."
        intro="Examine supplier relationships, payment discrepancies and operating exceptions using authorised records. Start with a scoped paid proof of value that establishes the evidence, limitations and accountable decisions."
        aside={<RelationshipScene arrive />}>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3" dangerouslySetInnerHTML={{ __html: entryMarkup }} />
        <p className="mt-5 text-base leading-relaxed text-mk-muted">Explore fictional industrial, retail and insurance organisations. The demonstrations use synthetic records.</p>
      </PageOpening>
      <div className="mk-fi-product" dangerouslySetInnerHTML={{ __html: workedExampleMarkup }} />
      <HowItWorks />
      <div className="mk-fi-product" dangerouslySetInnerHTML={{ __html: lowerMarkup }} />
    </main>
  );
}
