import { Scene } from '@/components/website/scenes/Scene';
import { Sheet } from '@/components/website/primitives/Sheet';
import { METHODOLOGY_AI_DISCLOSURE, METHODOLOGY_HEADLINE, METHODOLOGY_POINTS as LEGACY_POINTS, METHODOLOGY_SUMMARY as LEGACY_SUMMARY } from '@/lib/website/methodology';
import { readinessTrack } from '@/lib/website/readiness-track';
import { REVIEW_METHODOLOGY } from '@/lib/website/review-track-copy';

const REVIEW = readinessTrack() === 'review';
const METHODOLOGY_SUMMARY = REVIEW ? REVIEW_METHODOLOGY.summary : LEGACY_SUMMARY;
const METHODOLOGY_POINTS = REVIEW ? REVIEW_METHODOLOGY.points : LEGACY_POINTS;

/**
 * "How your result is produced": the public methodology statement for Fraud Readiness.
 *
 * Every claim rendered here is verified against the implementation in `src/lib/website/methodology.ts`.
 * The component shows how a result is produced and where AI sits; it deliberately shows no weights,
 * thresholds or formulas.
 */
export default function MethodologyTrust({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <Sheet
      id="how-your-result-is-produced"
      label="Methodology"
      icon="monitor"
      tone={tone === 'dark' ? 'navy' : 'paper'}
      labelledBy="methodology-heading"
    >
      <Scene name="result" className="mb-12 max-w-[64rem] lg:mb-16" />
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 id="methodology-heading" className="mk-heading max-w-[14ch]">{METHODOLOGY_HEADLINE}</h2>
          <p className="mk-lede mt-6">{METHODOLOGY_SUMMARY}</p>
          <p className="mt-6 border-l-[3px] border-current pl-5 text-base leading-relaxed">
            AI does not determine your assessment result. Where it is used, it operates downstream of the validated
            assessment logic.
          </p>
        </div>
        <div>
          <dl className="border-b border-mk-rule">
            {METHODOLOGY_POINTS.map((point) => (
              <div key={point.title} className="border-t border-mk-rule py-5">
                <dt className="text-lg font-medium">{point.title}</dt>
                <dd className={`mt-1.5 text-base leading-relaxed ${tone === 'dark' ? 'text-white/75' : 'text-mk-muted'}`}>{point.description}</dd>
              </div>
            ))}
          </dl>
          <p className={`mt-5 text-sm leading-relaxed ${tone === 'dark' ? 'text-white/70' : 'text-mk-muted'}`}>
            {REVIEW ? REVIEW_METHODOLOGY.aiDisclosure : METHODOLOGY_AI_DISCLOSURE}
          </p>
        </div>
      </div>
    </Sheet>
  );
}
