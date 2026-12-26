"use client";
import { useEffect, useId, useRef, useState } from "react";
import { buildManagementView } from "@/lib/snapshot/management-view";
import {
  buildCommercialSnapshotInsights,
  buildDomainSnapshotInsight,
  type CommercialSnapshotInsights,
} from "@/lib/snapshot/commercial-insights";
import { areaIcon } from "@/components/ui/MkIcon";
import { AreaRow } from "@/components/clarity/SnapshotModels";
import { modelFor } from "@/components/website/scenes/models";
import { ModelStage } from "@/components/website/scenes/ModelStage";
import { MkMark } from "@/components/website/marks/MkMark";
import styles from "./Snapshot.module.css";
import { DomainScoreRail } from "@/components/clarity/DomainScoreRail";
import type { FreeSnapshot } from "@/lib/snapshot/free-snapshot";

/** Comparative recorded scores + separate gap signals. Selection reveals the existing interpretation. */
export function DomainReadinessMap({
  snapshot,
  insights: provided,
  selectedCode,
  onSelect,
  exploreRequest = 0,
}: {
  snapshot: FreeSnapshot;
  insights?: CommercialSnapshotInsights;
  selectedCode?: string;
  onSelect?: (code: string) => void;
  exploreRequest?: number;
}) {
  const insights = provided ?? buildCommercialSnapshotInsights(snapshot);
  const view = buildManagementView(snapshot, insights);
  const [explored, setExplored] = useState(false);
  const [localRequest, setLocalRequest] = useState(0);
  const initial = useRef(true);
  const areaList = useRef<HTMLUListElement | null>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const [localCode, setLocalCode] = useState(
    view.priorities[0]?.domainCode ?? snapshot.domains[0]?.domainCode,
  );
  const selected = selectedCode ?? localCode;
  const detailId = useId();
  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    setExplored(true);
  }, [selected, exploreRequest, localRequest]);
  useEffect(() => {
    if (!explored || !window.matchMedia("(max-width: 767px)").matches) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById(`${detailId}-title`)?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [explored, selected, exploreRequest, localRequest, detailId]);
  if (!snapshot.domains.length) return null;
  function select(code: string, trigger: HTMLButtonElement) {
    lastTrigger.current = trigger;
    setLocalCode(code);
    onSelect?.(code);
    setLocalRequest((value) => value + 1);
  }
  return (
    <div role="group" aria-labelledby="domain-map-heading" className="mt-14">
      <div className="grid gap-4 border-t border-mk-rule pt-10 lg:grid-cols-2 lg:gap-16">
        <h2 id="domain-map-heading" className="text-[1.625rem] !font-normal leading-tight">
          Readiness by area
        </h2>
        <p className="text-base leading-relaxed text-mk-muted">
          Each marker places the recorded area score on the same 0 to 100 scale. Critical gaps are counted separately.
          Select an area to inspect its findings and existing management interpretation.
        </p>
      </div>
      {view.insufficient && (
        <p className="mt-6 max-w-[80ch] border-l-[3px] border-mk-navy bg-mk-field px-5 py-4 text-base leading-relaxed">
          Domain calculations below describe known responses only. Insufficient visibility prevents a reliable readiness
          position, prioritisation or strength conclusion.
        </p>
      )}
      <AreaRow
        className={styles.row}
        selected={selected}
        areas={view.domains.map((domain) => ({
          id: domain.domainCode,
          name: domain.domainName,
          label: domain.rawScore === null ? "–" : String(domain.rawScore),
          detail: `${domain.rawScore === null ? "not scored" : `${domain.rawScore} / 100`}, ${domain.criticalGapCount} critical-control ${domain.criticalGapCount === 1 ? "gap" : "gaps"}`,
          level: domain.rawScore,
          gaps: domain.criticalGapCount,
        }))}
        onPick={(code) => {
          const trigger = areaList.current?.querySelector<HTMLButtonElement>(`[data-area="${CSS.escape(code)}"]`);
          if (trigger) select(code, trigger);
        }}
      />
      <p className="mt-3 text-sm leading-relaxed text-mk-muted">
        Each column is filled to the recorded area score out of 100. Each red block is one critical-control gap.
      </p>
      <div className={styles.explorer} data-explored={explored ? "true" : "false"}>
        <div className={styles.list}>
          <div className={styles.scaleHead} aria-hidden="true">
            <div>
              <span>Recorded readiness</span>
              <div className="mt-1 flex justify-between tabular-nums">
                <span>0</span>
                <span>50</span>
                <span>100</span>
              </div>
            </div>
            <span className="self-end text-center leading-tight">Critical gaps</span>
          </div>
          <ul ref={areaList} className={styles.areas} aria-label="Recorded domain results">
            {view.domains.map((domain) => {
              const active = domain.domainCode === selected;
              const priorityIndex = view.priorities.findIndex(
                (area) => area.domainCode === domain.domainCode,
              );
              return (
                <li key={domain.domainId}>
                  <button
                    type="button"
                    data-area={domain.domainCode}
                    aria-pressed={active}
                    aria-controls={active ? detailId : undefined}
                    onClick={(event) =>
                      select(domain.domainCode, event.currentTarget)
                    }
                    aria-label={`${domain.domainName}: ${domain.rawScore === null ? "not scored" : `${domain.rawScore} out of 100`}, ${domain.criticalGapCount} critical-control gaps. Explore area.`}
                  >
                    <DomainScoreRail
                      name={domain.domainName}
                      score={domain.rawScore}
                      criticalGaps={domain.criticalGapCount}
                      priority={priorityIndex < 0 ? null : priorityIndex + 1}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        {view.domains
          .filter((domain) => domain.domainCode === selected)
          .map((domain) => (
            <DomainInterpretation
              key={domain.domainId}
              domain={domain}
              view={view}
              snapshot={snapshot}
              detailId={detailId}
              onBack={() => {
                setExplored(false);
                requestAnimationFrame(() =>
                  (
                    lastTrigger.current ??
                    document.querySelector<HTMLButtonElement>(
                      `button[aria-controls="${detailId}"]`,
                    )
                  )?.focus(),
                );
              }}
            />
          ))}
      </div>
      <p className="sr-only" role="status">
        Showing{" "}
        {
          snapshot.domains.find((domain) => domain.domainCode === selected)
            ?.domainName
        }
      </p>
      <details id="coverage-definitions" className="mk-disclosure mt-8 scroll-mt-28 border-y border-mk-rule">
        <summary>How to read the coverage measures</summary>
        <div className="max-w-[80ch] space-y-4 pb-5 text-base leading-relaxed text-mk-muted [&_strong]:font-medium [&_strong]:text-mk-navy">
        <p>
          Recorded coverage for{" "}
          {
            snapshot.domains.find((domain) => domain.domainCode === selected)
              ?.domainName
          }
          :{" "}
          {
            snapshot.domains.find((domain) => domain.domainCode === selected)
              ?.coveragePct
          }
          %.
        </p>
        {snapshot.adaptiveMetrics && (
          <>
            <p>
              <strong>
                Assessment coverage (
                {snapshot.adaptiveMetrics.assessmentCoveragePct}%):
              </strong>{" "}
              answered applicable controls / all applicable controls, by count.
              “I do not know” counts as an answer.
            </p>
            <p>
              <strong>
                Known responses ({snapshot.adaptiveMetrics.controlVisibilityPct}
                %):
              </strong>{" "}
              applicable control weight with a known numeric response / all
              applicable control weight. Responses answered “I do not know” (
              {snapshot.adaptiveMetrics.unknownSharePct}%) uses the same weight
              base; unanswered controls also reduce visibility.
            </p>
            <p>
              <strong>Recorded domain coverage:</strong> completed
              known-response weight / known-response weight admitted to that
              domain’s score. The stored adaptive measure is usually 100%
              whenever a domain has a score. Unknown and unanswered responses
              are outside this denominator. It does not establish complete
              answers, implemented controls or independent verification. Domain
              percentages are not averaged to produce overall coverage.
            </p>
          </>
        )}
        </div>
      </details>
    </div>
  );
}

function DomainInterpretation({
  domain,
  view,
  snapshot,
  detailId,
  onBack,
}: {
  domain: ReturnType<typeof buildManagementView>["domains"][number];
  view: ReturnType<typeof buildManagementView>;
  snapshot: FreeSnapshot;
  detailId: string;
  onBack: () => void;
}) {
  const insight = buildDomainSnapshotInsight(domain);
  const controls =
    view.reconciled && !view.insufficient
      ? snapshot.adaptiveMetrics!.questionTraces.filter(
          (trace) =>
            trace.applicable &&
            trace.domainCode === domain.domainCode &&
            (trace.isCriticalGap || trace.isMajorGap),
        )
      : [];
  const priorityIndex = view.priorities.findIndex(
    (area) => area.domainCode === domain.domainCode,
  );
  const foundation = view.strengths.some(
    (area) => area.domainCode === domain.domainCode,
  );
  const gaps =
    snapshot.adaptiveMetrics?.visibilityGaps.filter(
      (gap) => gap.domainCode === domain.domainCode,
    ) ?? [];
  return (
    <section
      id={detailId}
      tabIndex={0}
      className={`${styles.detail} mk-paper`}
      aria-labelledby={`${detailId}-title`}
    >
      <button type="button" className={styles.back} onClick={onBack}>
        <MkMark name="arrow" className="h-4 w-4 rotate-180" />
        Back to the areas
      </button>
      <div>
        <div className="flex items-center gap-5">
          <ModelStage key={domain.domainCode} model={modelFor(areaIcon(domain.domainName))} className="!w-28 shrink-0 sm:!w-36" />
          <div>
            <p className="mk-label">Area detail</p>
            <h3 id={`${detailId}-title`} tabIndex={-1} className="text-[1.5rem] !font-normal leading-tight focus:outline-none">
              {domain.domainName}
            </h3>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] text-mk-muted empty:hidden">
          {priorityIndex >= 0 && (
            <span>Management focus {priorityIndex + 1}</span>
          )}
          {foundation && <span>Supported foundation</span>}
          {domain.responses && domain.responses.unknown > 0 && (
            <span>{domain.responses.unknown} unconfirmed</span>
          )}
        </div>
      </div>
      <div className={styles.metrics}>
        <div>
          <strong>
            {domain.rawScore ?? "Not scored"}
            <small>{domain.rawScore === null ? "" : " / 100"}</small>
          </strong>
          <span>recorded domain score</span>
        </div>
        <div>
          <strong>{domain.criticalGapCount}</strong>
          <span>critical-control gaps</span>
        </div>
      </div>

      {domain.responses ? (
        <div className="mt-5">
          <div className={styles.visibility} aria-hidden="true">
            <i
              style={{ flex: domain.responses.known }}
            />
            <i
              style={{ flex: domain.responses.unknown }}
            />
            <i
              style={{ flex: domain.responses.unanswered }}
            />
          </div>
          <p className="mt-2 flex flex-wrap gap-x-5 text-[0.9375rem] tabular-nums">
            <span>{domain.responses.known} known</span>
            <span>{domain.responses.unknown} unknown</span>
            <span>{domain.responses.unanswered} unanswered</span>
          </p>
          <small className="text-sm text-mk-muted">
            {domain.responses.applicable} applicable controls, recorded
            responses
          </small>
        </div>
      ) : (
        <details className="mk-disclosure mt-3 border-b border-mk-rule text-[0.9375rem] leading-relaxed">
          <summary>How to read this area</summary>
          <p className="pb-4 text-mk-muted">
            Individual response counts are unavailable in this view. This area
            summarises the recorded domain result, without attributing a finding
            to an individual control.
          </p>
        </details>
      )}
      {!view.insufficient && domain.rawScore !== null ? (
        <>
          <div className="mt-6">
            <h4 className="mk-label">Recorded response interpretation</h4>
            <p className="mt-1.5 text-base leading-relaxed">{insight.finding}</p>
          </div>
          <div className="mt-5 border-l-[3px] border-mk-navy pl-5">
            <h4 className="mk-label">Why management should care</h4>
            <p className="mt-1.5 text-base leading-relaxed">{insight.implication}</p>
          </div>
          {controls.length > 0 && (
            <details className="mk-disclosure mt-6 border-y border-mk-rule">
              <summary>
                {controls.length} flagged control{" "}
                {controls.length === 1 ? "statement" : "statements"}
              </summary>
              <ul>
                {controls.map((control) => (
                  <li key={control.questionCode} className="border-t border-mk-line py-3.5">
                    <p className="text-base leading-relaxed">{control.prompt}</p>
                    <small className="text-sm text-mk-muted">
                      Recorded response {control.responseValue}/5,{" "}
                      {[
                        control.isCriticalGap ? "critical-control gap" : null,
                        control.isMajorGap ? "major gap" : null,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </small>
                  </li>
                ))}
              </ul>
              <p className="pb-4 text-sm leading-relaxed text-mk-muted">
                Classifications of self-reported responses. Statements are
                assessment questions, without independent confirmation.
              </p>
            </details>
          )}
        </>
      ) : (
        <p className="mt-5 text-base leading-relaxed">
          A readiness interpretation is withheld for this view. Confirm
          uncertain or incomplete responses with the relevant owners before
          drawing conclusions.
        </p>
      )}
      {gaps.length > 0 && (
        <details className="mk-disclosure border-b border-mk-rule">
          <summary>
            {gaps.length}{" "}
            {gaps.length === 1 ? "response requires" : "responses require"}{" "}
            verification
          </summary>
          {gaps.map((gap) => (
            <div key={gap.id} className="border-t border-mk-line py-3.5 text-base leading-relaxed">
              <p>{gap.prompt}</p>
              <small className="my-1 block text-sm text-mk-muted">{gap.whyVisibilityMatters}</small>
              <p>{gap.recommendedVerificationAction}</p>
            </div>
          ))}
        </details>
      )}
      <p className="mt-6 text-sm leading-relaxed text-mk-muted">
        Self-reported. No independently tested operating effectiveness, fraud
        incidence or loss conclusion.
      </p>
    </section>
  );
}
