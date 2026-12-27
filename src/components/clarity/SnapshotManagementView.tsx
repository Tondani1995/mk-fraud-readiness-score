'use client';
import { useState } from 'react';
import type { FreeSnapshot } from '@/lib/snapshot/free-snapshot';
import type { CommercialSnapshotInsights } from '@/lib/snapshot/commercial-insights';
import { buildManagementView } from '@/lib/snapshot/management-view';
import { areaIcon } from '@/components/ui/MkIcon';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import { modelFor } from '@/components/website/scenes/models';
import { ModelStage } from '@/components/website/scenes/ModelStage';
import { MkMark } from '@/components/website/marks/MkMark';
import styles from './Snapshot.module.css';
import { DomainReadinessMap } from '@/components/clarity/DomainReadinessMap';

export function SnapshotManagementView({
  snapshot,
  insights
}: {
  snapshot: FreeSnapshot;
  insights: CommercialSnapshotInsights;
}) {
  const [exploreRequest, setExploreRequest] = useState(0);
  const view = buildManagementView(snapshot, insights);
  const [selected, setSelected] = useState(
    view.priorities[0]?.domainCode ??
      view.domains.find((domain) => (domain.responses?.unknown ?? 0) > 0)?.domainCode ??
      view.domains[0]?.domainCode
  );
  return (
    <section id="attention" className="scroll-mt-16 bg-white" aria-labelledby="management-heading">
      <div className="mk-frame py-12 md:py-20">
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-16">
          <h2 id="management-heading" className="mk-heading max-w-[18ch]">
            {view.insufficient ? 'Establish visibility before drawing conclusions.' : 'Management priorities'}
          </h2>
          <p className="mk-lede">
            {view.insufficient
              ? 'Unknown responses are uncertainty, not evidence that a control failed. Readiness conclusions are withheld.'
              : 'Recorded results, existing domain interpretations and their management implications. Select any area to examine what supports the view.'}
          </p>
        </div>
        {snapshot.resultStatus === 'PROVISIONAL' && (
          <p className="mt-6 max-w-[80ch] border-l-[3px] border-mk-navy bg-mk-field px-5 py-4 text-base leading-relaxed">
            <strong className="font-medium">Provisional position.</strong> {snapshot.adaptiveMetrics?.limitationReasons.join(' ')} Use
            as a directional result.
          </p>
        )}
        {!view.insufficient && (
          <ol className={`${styles.priorities} mt-9`} aria-label="Existing management priority order">
            {view.priorities.map((area, index) => (
              <li key={area.domainCode}>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(area.domainCode);
                    setExploreRequest((value) => value + 1);
                  }}
                  aria-pressed={selected === area.domainCode}
                >
                  <ModelStage model={modelFor(areaIcon(area.domainName))} />
                  <span>
                    <span className="mk-label">Focus {index + 1}</span>
                    <span className="mt-0.5 block text-lg font-medium leading-snug">{area.domainName}</span>
                    <span className="mt-2 flex flex-wrap gap-x-4 text-[0.9375rem] tabular-nums text-mk-muted">
                      <span className="text-mk-navy">{area.domain.rawScore} / 100</span>
                      <span>
                        {area.criticalGapCount} critical-control {area.criticalGapCount === 1 ? 'gap' : 'gaps'}
                      </span>
                    </span>
                  </span>
                  <MkMark name="arrow" className="h-5 w-5 rotate-90" />
                </button>
              </li>
            ))}
          </ol>
        )}
        <DomainReadinessMap
          snapshot={snapshot}
          insights={insights}
          selectedCode={selected}
          onSelect={setSelected}
          exploreRequest={exploreRequest}
        />
        <div className="mt-12 grid gap-x-16 gap-y-6 lg:grid-cols-2">
          <div className="flex gap-5 border-t border-mk-navy pt-5">
            <ObjectIcon name={view.insufficient ? 'unknown' : 'recorded'} className="!h-20 !w-20" />
            <div>
              <h3 className="text-lg">{view.insufficient ? 'Visibility first' : 'Supported foundations'}</h3>
              <p className="mt-1.5 text-base leading-relaxed text-mk-muted">
                {view.insufficient
                  ? 'Confirm uncertain responses and supporting evidence before setting remediation priorities.'
                  : view.strengths.length
                    ? view.strengths.map((area) => area.domainName).join(', ')
                    : insights.strengthContext}
              </p>
            </div>
          </div>
          <details className="mk-disclosure border-t border-mk-navy">
            <summary>How to read this Snapshot</summary>
            <div className="space-y-4 pb-5 text-base leading-relaxed text-mk-muted">
              <p>Priorities are ordered by critical-control gap count, lower domain score, methodology weight and original order. Relative focus does not itself establish a control failure.</p>
              {!view.insufficient && (
                <>
                  <p>{insights.leadershipPriority}</p>
                  {view.strengths.map((area) => (
                    <p key={area.domainCode}>
                      <strong className="font-medium text-mk-navy">{area.domainName}:</strong> {area.finding}
                    </p>
                  ))}
                  <p>
                    Existing strength rule: score at least 70, stored domain coverage at least 70%, no
                    critical-control gap. Up to two areas; this does not verify operating effectiveness.
                  </p>
                </>
              )}
              <p>
                Self-report does not establish actual fraud incidence, financial loss or independent assurance.{' '}
                {snapshot.exposureBand
                  ? `Exposure band ${snapshot.exposureBand} was recorded separately.`
                  : 'No exposure score or band was assessed.'}{' '}
                Domain comparisons do not establish operational dependencies.
              </p>
              {!view.reconciled && (
                <p>
                  Control-level traces are unavailable or do not reconcile. Specific control findings and
                  domain-level major-gap counts are not attributed.
                </p>
              )}
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
