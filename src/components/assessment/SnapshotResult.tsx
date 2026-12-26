'use client';

import { SnapshotManagementView } from '@/components/clarity/SnapshotManagementView';
import { SnapshotExecutive } from '@/components/clarity/SnapshotExecutive';
import styles from '@/components/clarity/Snapshot.module.css';
import { MkMark } from '@/components/website/marks/MkMark';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ProductChoice } from '@/components/products/ProductChoice';
import type { CommercialSnapshotInsights } from '@/lib/snapshot/commercial-insights';
import type { FreeSnapshot } from '@/lib/snapshot/free-snapshot';
import type { SnapshotNarrative } from '@/lib/snapshot/narrative';
import { buildMinimalSafeSnapshotNarrativeContent } from '@/lib/snapshot/deterministic-narrative';
import { buildFalseComfortPairing, buildGapInventory } from '@/lib/snapshot/gap-inventory';
import { buildNextStepRecommendation } from '@/lib/snapshot/next-step-recommendation';
import {
  INVENTORY_HEADING,
  INVENTORY_TABLE_LABEL,
  METHODOLOGY_DISCLOSURE,
  ORDER_RELEASE_NOTE,
  WHAT_HAPPENS_NEXT,
  factStrip,
  fairnessLine,
  inventoryBody,
  inventoryDefinition,
  meaningHeading
} from '@/lib/snapshot/result-copy';

const SCORE_BASE_PATH = '/score';

const SECTIONS = [
  { id: 'position', label: 'Your position' },
  { id: 'attention', label: 'What needs attention' },
  { id: 'meaning', label: 'What this means' },
  { id: 'next-step', label: 'Your next step' }
] as const;

function scorePath(path: string) {
  return `${SCORE_BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}

function snapshotTokenFromUrl(snapshotUrl?: string | null) {
  try {
    if (snapshotUrl) return new URL(snapshotUrl, window.location.origin).searchParams.get('token');
    return new URL(window.location.href).searchParams.get('token');
  } catch {
    return null;
  }
}

function formatScoredAt(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function SnapshotResult({
  snapshot,
  snapshotUrl,
  commercialInsights,
  snapshotNarrative,
  methodologyLabel,
  visualReview = false
}: {
  snapshot: FreeSnapshot;
  snapshotUrl?: string | null;
  commercialInsights: CommercialSnapshotInsights;
  snapshotNarrative?: SnapshotNarrative;
  methodologyLabel?: string | null;
  /** Preview-only fixture mode. It never changes the normal customer result path. */
  visualReview?: boolean;
}) {
  // The normal server path supplies a fully validated narrative. If that optional layer is
  // unavailable, render only the minimal customer-safe copy while keeping the authoritative
  // result shell below it available.
  const narrative = snapshotNarrative ?? buildMinimalSafeSnapshotNarrativeContent();

  const inventory = buildGapInventory(snapshot);
  const pairing = buildFalseComfortPairing(snapshot);
  const recommendation = buildNextStepRecommendation(snapshot);
  const areaCount = snapshot.domains.filter((d) => d.rawScore !== null && d.coveragePct > 0).length;
  const facts = factStrip(snapshot, areaCount);
  const fairness = fairnessLine(snapshot);
  const scoredAt = formatScoredAt(snapshot.scoredAt);
  const limitationReasons = snapshot.adaptiveMetrics?.limitationReasons ?? [];
  const capEffect = snapshot.adaptiveMetrics?.capEffect;

  return (
    <>
      <SectionRail />
      <VerdictHero
        snapshot={snapshot}
        narrative={narrative}
        methodologyLabel={methodologyLabel}
        scoredAt={scoredAt}
        insights={commercialInsights}
      />

      <section aria-label="Assessment coverage figures" className="border-b border-mk-rule bg-mk-field">
        <dl className={`mk-frame ${styles.facts}`}>
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse justify-end border-l border-mk-muted/50 pl-4">
              <dt className="text-[0.9375rem] text-mk-muted">{fact.label}</dt>
              <dd className="text-2xl tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <SnapshotManagementView snapshot={snapshot} insights={commercialInsights} />

      <div className="border-t border-mk-rule bg-white">
      <details className="mk-frame mk-disclosure">
        <summary className="!min-h-[4.5rem] text-lg">How to read the result and assessment scope</summary>
        {snapshot.adaptiveMetrics && <p className="max-w-[80ch] pb-2 text-base leading-relaxed text-mk-muted">Assessment coverage counts answered applicable controls. Known responses and responses answered “I do not know” are measured by their share of applicable control weight. The recorded domain percentage has a different denominator, explained in the coverage definitions.</p>}
        <TrackedSection
          snapshot={snapshot}
          snapshotUrl={snapshotUrl}
          eventType="executive_summary_viewed"
          sourceSection="result_meaning"
          id="meaning"
          className="scroll-mt-28"
        >
          <div className="grid gap-8 border-t border-mk-rule py-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16 lg:py-14">
            <div>
              <p className="mk-label">What this means</p>
              <h2 className="mt-2 max-w-[26ch] text-[1.625rem] !font-normal leading-tight">
                {meaningHeading(snapshot)}
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-relaxed text-mk-muted">
                {snapshot.capApplied
                  ? `The recorded score corresponds to ${snapshot.calculatedMaturity}; maturity rules lowered the band to ${snapshot.finalMaturity}. The cap changes the maturity band, not the numeric score. Review the recorded critical-control gaps and domain results before relying on the overall position.`
                  : commercialInsights.riskImplication}
              </p>
              {fairness ? (
                <p className="mt-4 max-w-[64ch] text-base leading-relaxed text-mk-muted">{fairness}</p>
              ) : null}
              {limitationReasons.length > 0 ? (
                <div className="mt-6 border-l-[3px] border-mk-navy pl-5">
                  <p className="mk-label">
                    Limits on this result
                  </p>
                  <ul className="mt-1.5 flex flex-col gap-1 text-base leading-relaxed">
                    {limitationReasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {snapshot.capReason && capEffect === 'no_band_change' ? (
                <p className="mt-4 max-w-[64ch] text-base leading-relaxed text-mk-muted">
                  A maturity rule was evaluated but did not lower the recorded band: {snapshot.capReason}
                </p>
              ) : null}
            </div>
            <div>
              <dl className="border-y border-mk-rule">
                {snapshot.capApplied && snapshot.calculatedMaturity ? (
                  <>
                    <CountRow label="Calculated" value={snapshot.calculatedMaturity} />
                    <CountRow label="Recorded" value={snapshot.finalMaturity ?? 'Not recorded'} />
                  </>
                ) : null}
                <CountRow label="Critical-control gaps" value={String(snapshot.criticalGapCount)} />
                <CountRow label="Major gaps" value={String(snapshot.majorGapCount)} last />
              </dl>
              <p className="mt-3 text-sm leading-relaxed text-mk-muted">
                A control can carry both gap classifications. These counts must not be added into a unique
                total.
              </p>
            </div>
          </div>
        </TrackedSection>

        <section id="covers" className="scroll-mt-28">
          <div className="border-t border-mk-rule py-10 lg:py-14">
            <p className="mk-label">What this Snapshot covers</p>
            <h2 className="mt-2 max-w-[38ch] text-[1.625rem] !font-normal leading-tight">
              {INVENTORY_HEADING}
            </h2>
            <p className="mt-4 max-w-[72ch] text-base leading-relaxed text-mk-muted">
              {inventoryBody(inventory)}
            </p>

            {inventory.showsAreaTable ? (
              <div className="mt-8 max-w-[640px] overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">{INVENTORY_TABLE_LABEL}</caption>
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="mk-label border-b border-mk-navy py-2.5"
                      >
                        {INVENTORY_TABLE_LABEL}
                      </th>
                      <th
                        scope="col"
                        className="mk-label border-b border-mk-navy py-2.5 text-right"
                      >
                        Gaps
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.rows.map((row) => (
                      <tr key={row.domainCode}>
                        <th
                          scope="row"
                          className="border-b border-mk-rule py-3 pr-4 text-base font-normal"
                        >
                          {row.domainName}
                        </th>
                        <td className="border-b border-mk-rule py-3 text-right text-base tabular-nums">
                          {row.criticalGapCount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-mk-muted">
                  {inventoryDefinition(inventory)}
                </p>
              </div>
            ) : null}
          </div>
        </section>
      </details>
      </div>

      {pairing ? (
        <section aria-label="Worth noting" className="border-t border-mk-rule bg-white">
          <div className="mk-frame grid gap-3 py-10 lg:grid-cols-[var(--mk-margin)_minmax(0,1fr)] lg:gap-16 lg:py-14">
            <h2 className="mk-label">Worth noting</h2>
            <p className="max-w-[62ch] text-lg leading-relaxed">
              Your strongest recorded area,{' '}
              <strong className="font-medium">{pairing.strongestDomainName}</strong>, has a higher recorded
              score than your weakest, <strong className="font-medium">{pairing.weakestDomainName}</strong>.
              This is a comparison of recorded scores. The assessment does not establish that these areas are
              operationally adjacent or that one control depends on the other.
            </p>
          </div>
        </section>
      ) : null}

      <ProductChoice
        snapshot={snapshot}
        snapshotUrl={snapshotUrl}
        recommendation={recommendation}
        visualReview={visualReview}
      />

      <section aria-label="What happens after you order" className="bg-white">
        <div className="mk-frame py-12 md:py-20">
          <h2 className="text-[1.625rem] !font-normal leading-tight">What happens after you order</h2>
          <ol className="mt-7 grid border-t border-mk-navy md:grid-cols-4">
            {WHAT_HAPPENS_NEXT.map((step, index) => (
              <li key={step} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 border-mk-rule py-5 max-md:border-b md:block md:border-l md:px-6 md:first:border-l-0 md:first:pl-0">
                <span className="text-lg tabular-nums">{index + 1}</span>
                <p className="text-base leading-relaxed text-mk-muted md:mt-2">{step}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-[72ch] text-base leading-relaxed">{ORDER_RELEASE_NOTE}</p>

          <div id="methodology" className="mt-12 scroll-mt-28">
            <details className="mk-disclosure border-y border-mk-rule">
              <summary>Methodology, scope and privacy</summary>
              <div className="flex max-w-[80ch] flex-col gap-3 pb-5">
                {METHODOLOGY_DISCLOSURE.map((paragraph) => (
                  <p key={paragraph} className="text-base leading-relaxed text-mk-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
            </details>
          </div>
        </div>
      </section>

      <MobileActionBar />
    </>
  );
}

function VerdictHero({
  snapshot,
  narrative,
  methodologyLabel,
  scoredAt,
  insights
}: {
  snapshot: FreeSnapshot;
  narrative: { headline: string; executiveDiagnosis: string };
  methodologyLabel?: string | null;
  scoredAt: string | null;
  insights: CommercialSnapshotInsights;
}) {
  return (
    <SnapshotExecutive
      snapshot={snapshot}
      narrative={narrative}
      insights={insights}
      methodologyLabel={methodologyLabel}
      scoredAt={scoredAt}
    />
  );
}

function CountRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 py-3 ${last ? '' : 'border-b border-mk-rule'}`}
    >
      <dt className="text-[0.9375rem] text-mk-muted">{label}</dt>
      <dd className="text-base font-medium tabular-nums">{value}</dd>
    </div>
  );
}

/** Desktop orientation. Appears once the hero leaves the viewport; it is also the progress cue. */
function SectionRail() {
  const [active, setActive] = useState<string>('position');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('position');
    if (!hero || !('IntersectionObserver' in window)) return;
    const heroObserver = new IntersectionObserver(
      (entries) => entries.forEach((entry) => setVisible(!entry.isIntersecting)),
      { rootMargin: '-80px 0px 0px 0px' }
    );
    heroObserver.observe(hero);

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const shown = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (shown?.target.id) setActive(shown.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    SECTIONS.forEach((section) => {
      const node = document.getElementById(section.id);
      if (node) sectionObserver.observe(node);
    });
    return () => {
      heroObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, []);

  return (
    <nav
      aria-label="Result sections"
      className={`fixed inset-x-0 top-0 z-30 hidden border-b border-mk-rule bg-white md:block ${visible ? 'visible' : 'pointer-events-none invisible'}`}
    >
      <div className="mk-frame flex h-14 items-center justify-between gap-4">
        <ul className="flex h-full gap-7 text-[0.9375rem]">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={active === section.id ? 'true' : undefined}
                className={
                  active === section.id
                    ? 'flex h-full items-center border-b-[3px] border-mk-navy pt-[3px] font-medium'
                    : 'flex h-full items-center border-b-[3px] border-transparent pt-[3px] text-mk-muted hover:text-mk-navy'
                }
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#next-step"
          className="mk-link whitespace-nowrap"
        >
          Compare next steps
        </a>
      </div>
    </nav>
  );
}

/**
 * Mobile's single persistent control. Contextual by scroll position, and hidden whenever the
 * control it duplicates is already on screen -- a CTA that repeats a visible button is clutter.
 */
function MobileActionBar() {
  const [state, setState] = useState<'hidden' | 'attention' | 'next'>('hidden');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const flags = { hero: true, choice: false };
    function apply() {
      if (flags.hero || flags.choice) setState('hidden');
      else setState('next');
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target.id === 'position') flags.hero = entry.isIntersecting;
          if (entry.target.id === 'next-step') flags.choice = entry.isIntersecting;
        });
        apply();
      },
      { threshold: 0 }
    );
    ['position', 'next-step'].forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  if (state === 'hidden') return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 pb-[env(safe-area-inset-bottom)] md:hidden">
      <a
        href="#next-step"
        className="flex min-h-14 items-center justify-center gap-4 border-t border-white bg-mk-navy px-4 text-base font-medium text-white focus-visible:!outline-offset-[-6px] focus-visible:!outline-white"
      >
        See your next step <MkMark name="arrow" className="h-4 w-4 rotate-90" />
      </a>
    </div>
  );
}

/**
 * Section-visibility telemetry. Mechanism and event contract are unchanged from the previous
 * implementation; only the section ids and the sources they report differ.
 */
function TrackedSection({
  snapshot,
  snapshotUrl,
  eventType,
  sourceSection,
  id,
  className,
  children
}: {
  snapshot: FreeSnapshot;
  snapshotUrl?: string | null;
  eventType: string;
  sourceSection: string;
  id: string;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (sent || !ref.current || !('IntersectionObserver' in window)) return;
    const node = ref.current;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio > 0);
        if (!visible) return;
        setSent(true);
        const snapshotToken = snapshotTokenFromUrl(snapshotUrl);
        if (!snapshotToken) return;
        void fetch(scorePath(`/api/assessments/${snapshot.assessmentReference}/commercial-event`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ snapshotToken, eventType, sourceSection })
        }).catch(() => null);
      },
      { threshold: [0.5] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [eventType, sent, snapshot.assessmentReference, snapshotUrl, sourceSection]);

  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}
