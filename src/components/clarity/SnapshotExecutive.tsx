import type { FreeSnapshot } from '@/lib/snapshot/free-snapshot';
import type { CommercialSnapshotInsights } from '@/lib/snapshot/commercial-insights';
import { MATURITY_BAND_THRESHOLDS } from '@/lib/scoring/maturity-band';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import { MkMark } from '@/components/website/marks/MkMark';
import { ScoreBlocks } from './SnapshotModels';
import styles from './Snapshot.module.css';

/** The recorded position. All values are recorded; no score reveal or count-up animation. */
export function SnapshotExecutive({
  snapshot,
  narrative,
  insights,
  methodologyLabel,
  scoredAt
}: {
  snapshot: FreeSnapshot;
  narrative: { headline: string; executiveDiagnosis: string };
  insights: CommercialSnapshotInsights;
  methodologyLabel?: string | null;
  scoredAt: string | null;
}) {
  const insufficient = snapshot.resultStatus === 'INSUFFICIENT_VISIBILITY';
  const issued = snapshot.overallScore !== null;
  const focus = insufficient ? undefined : insights.priorityAreas[0];
  return (
    <section id="position" className="on-navy scroll-mt-28 bg-mk-navy text-white">
      <div className="mk-frame mk-sheet">
        <div className="mk-sheet-margin">
          <ObjectIcon name="snapshot" />
          <div>
            <p className="font-medium">Fraud Readiness Snapshot</p>
            <p className="mk-label mt-1">
              {insufficient
                ? 'Insufficient visibility'
                : snapshot.resultStatus === 'PROVISIONAL'
                  ? 'Provisional, self-reported'
                  : 'Recorded, self-reported'}
            </p>
            {scoredAt ? <p className="mk-label">{scoredAt}</p> : null}
          </div>
        </div>

        <div className="mk-sheet-body">
          <div className={styles.position}>
            <div data-unissued={issued ? undefined : 'true'}>
              <p className="mk-label">Recorded readiness score</p>
              <div
                className={styles.number}
                role="group"
                aria-label={issued ? `Readiness score ${snapshot.overallScore} out of 100` : 'Readiness score not issued'}
              >
                <strong>{issued ? snapshot.overallScore : 'Not issued'}</strong>
                {issued && <span>/ 100</span>}
              </div>
            </div>
            <div>
              <p className="text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] leading-tight">{snapshot.finalMaturity ?? 'Visibility required'}</p>
              <h1 className="mt-4 max-w-[36ch] text-[1.1875rem] !font-normal leading-relaxed text-white/85">{narrative.headline}</h1>
              {snapshot.capApplied && (
                <p className="mt-4 max-w-[52ch] border-l border-white/40 pl-4 text-[0.9375rem] leading-relaxed text-white/75">
                  Calculated {snapshot.calculatedMaturity}; maturity rules lowered the recorded band to{' '}
                  {snapshot.finalMaturity}. The numeric score is unchanged.
                </p>
              )}
            </div>
            <ScoreBlocks score={issued ? snapshot.overallScore : null} onDark className={styles.blocks} />
          </div>

          <div className={styles.scale} aria-hidden="true">
            {MATURITY_BAND_THRESHOLDS.map((band) => (
              <span
                key={band.label}
                data-current={issued && band.label === snapshot.finalMaturity ? '' : undefined}
                style={{ width: `${Math.min(band.max, 100) - band.min}%` }}
              >
                <b>{band.label}</b>
                <small>{band.min}</small>
              </span>
            ))}
            <em>100</em>
            {issued && <i style={{ left: `${Math.max(0, Math.min(100, snapshot.overallScore!))}%` }} />}
          </div>

          <dl className={styles.signals}>
            <div>
              <dt>{snapshot.criticalGapCount === 1 ? 'critical-control gap' : 'critical-control gaps'}</dt>
              <dd>{snapshot.criticalGapCount}</dd>
            </div>
            <div>
              <dt>{snapshot.majorGapCount === 1 ? 'major gap' : 'major gaps'}</dt>
              <dd>{snapshot.majorGapCount}</dd>
            </div>
            {focus ? (
              <div className={styles.focus}>
                <dt>First management focus</dt>
                <dd><a href="#attention">{focus.domainName}<MkMark name="arrow" className="h-5 w-5 shrink-0 rotate-90" /></a></dd>
              </div>
            ) : null}
          </dl>
          <p className="mt-3 text-sm text-white/65">A control can appear in both classifications. Counts are not additive.</p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#attention" className="mk-action" data-tone="primaryOnDark">
              {insufficient ? 'View visibility priorities' : 'View management priorities'}
            </a>
            <a href="#next-step" className="mk-action" data-tone="secondaryOnDark">Compare next steps</a>
          </div>

          <details className="mk-disclosure mt-9 border-y border-white/25">
            <summary>Read the recorded interpretation</summary>
            <p className="max-w-[72ch] pb-5 text-base leading-relaxed text-white/80">{narrative.executiveDiagnosis}</p>
          </details>
          <p className="mt-5 max-w-[84ch] text-sm leading-relaxed text-white/70">
            Self-report indicates a recorded readiness position. It does not verify control effectiveness, actual fraud
            or financial loss.{' '}
            {snapshot.exposureBand
              ? `Recorded exposure: ${snapshot.exposureBand}, assessed separately.`
              : 'No exposure score was assessed.'}{' '}
            {methodologyLabel ?? 'MK Fraud Readiness Methodology'}.
          </p>
        </div>
      </div>
    </section>
  );
}
