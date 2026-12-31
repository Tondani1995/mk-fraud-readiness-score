import example from '@/lib/readiness-review/fixtures/preview-example.json';
import { readinessTrack } from '@/lib/website/readiness-track';

const previewDomains = [
  { name: 'Governance', value: 74 },
  { name: 'Detection', value: 58 },
  { name: 'Response', value: 42 },
];

/** The private result, shown as the document it is. Both tracks keep their own, true example. */
export function SnapshotPreview({ compact = false, story = false, level: Heading = 'h3' }: { compact?: boolean; story?: boolean; level?: 'h2' | 'h3' }) {
  if (readinessTrack() === 'review') return <ReviewSnapshotPreview level={Heading} />;
  return (
    <section
      data-snapshot-preview
      data-compact={compact || story}
      className="mk-paper"
      aria-label="Illustrative Fraud Readiness Snapshot preview"
    >
      <p className="mk-label">Illustrative example</p>
      <Heading className="mt-2 text-[1.375rem] leading-snug">Your Fraud Readiness Snapshot</Heading>
      <div className="mt-6 border-t border-mk-rule pt-4">
        <p className="mk-label">Example position</p>
        <p className="mt-1 text-[2rem] leading-tight">Structured</p>
        {story ? null : (
          <p className="mt-2 text-base leading-relaxed text-mk-muted">
            The example shows established foundations with uneven evidence and response ownership.
          </p>
        )}
      </div>
      <dl className="mt-6 space-y-4 border-t border-mk-rule pt-5">
        {previewDomains.map((domain) => (
          <div key={domain.name} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 text-base">
            <dt>{domain.name}</dt>
            <dd className="contents">
              <span className="font-medium tabular-nums">
                {domain.value}
                <span className="text-[0.8125rem] font-normal text-mk-muted"> / 100</span>
              </span>
              <span className="mk-rail col-span-2 mt-1.5" aria-hidden="true">
                <i style={{ width: `${domain.value}%` }} />
                <b style={{ left: `${domain.value}%` }} />
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 border-t border-mk-rule pt-4">
        <p className="mk-label">Example priority action</p>
        <p className="mt-1.5 text-[1.0625rem] font-medium leading-relaxed">
          <span className="mk-marked">Clarify response ownership</span>
        </p>
      </div>
      <p className="mt-6 text-base leading-relaxed text-mk-muted">
        Illustration only. Your private Snapshot is based on your submitted responses.
      </p>
    </section>
  );
}

/**
 * Preview for the review track (lists only; the private Snapshot also carries the score). Every figure comes from a
 * fictional organisation run through the review engine (src/lib/readiness-review/fixtures/preview-example.json); no
 * score, position or bar is shown because the service produces none.
 */
const REVIEW_ROWS: { key: keyof typeof example.counts; label: string; note: string }[] = [
  { key: 'reported-gaps', label: 'Controls reported as a gap', note: 'of 51 with a known answer; self-reported, not tested' },
  { key: 'open-scenarios', label: 'Material scenarios still open', note: 'of 90 that apply; not established either way' },
];

function ReviewSnapshotPreview({ level: Heading }: { level: 'h2' | 'h3' }) {
  return (
    <section data-snapshot-preview data-preview-track="review" className="mk-paper" aria-label="Fictional example of a Fraud Readiness Snapshot">
      <p className="mk-label">Fictional example</p>
      <Heading className="mt-2 text-[1.375rem] leading-snug">Your Fraud Readiness Snapshot</Heading>
      <p className="mt-1 text-base text-mk-muted">{example.organisation}</p>
      <dl className="mt-6">
        {REVIEW_ROWS.map((row) => (
          <div key={row.key} className="flex items-baseline justify-between gap-6 border-t border-mk-rule py-4 text-base">
            <dt>
              {row.label}
              <span className="block text-base leading-snug text-mk-muted">{row.note}</span>
            </dt>
            <dd className="text-[2rem] leading-none tabular-nums">{example.counts[row.key].value}</dd>
          </div>
        ))}
      </dl>
      {example.exampleGap && (
        <div className="border-t border-mk-rule pt-4">
          <p className="mk-label">Example gap</p>
          <p className="mt-1.5 text-[1.0625rem] font-medium leading-relaxed">
            <span className="mk-marked">{example.exampleGap.title}</span>
          </p>
          <p className="mt-1 text-base text-mk-muted">{example.exampleGap.state}</p>
        </div>
      )}
      <p className="mt-6 text-base leading-relaxed text-mk-muted">
        Fictional example produced by the review method. Your private Snapshot also carries your MK Fraud Readiness score,
        and reflects only your own answers.
      </p>
    </section>
  );
}
