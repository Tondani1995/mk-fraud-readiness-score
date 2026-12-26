/** Shared 0–100 scale and a separate, exact critical-gap count. No new calculation or ordering. */
export function DomainScoreRail({
  name,
  score,
  criticalGaps,
  priority,
}: {
  name: string;
  score: number | null;
  criticalGaps: number;
  priority: number | null;
}) {
  const at = score === null ? null : `${Math.max(0, Math.min(100, score))}%`;
  return (
    <>
      <span className="min-w-0" data-domain-score-rail>
        <span className="flex items-baseline justify-between gap-4">
          <span className="text-base font-medium leading-snug">
            {name}
            {priority !== null && <small className="ml-2 text-[0.8125rem] font-normal text-mk-muted">Focus {priority}</small>}
          </span>
          <span className="shrink-0 text-[0.9375rem] tabular-nums">{score === null ? "Not scored" : score}</span>
        </span>
        <span className="mk-rail mt-2" aria-hidden="true">
          {at !== null && (
            <>
              <i style={{ width: at }} />
              <b data-readiness-marker style={{ left: at }} />
            </>
          )}
        </span>
      </span>
      <span
        className={`self-center text-center text-lg tabular-nums ${criticalGaps > 0 ? "font-medium text-mk-danger" : "text-mk-muted"}`}
      >
        {criticalGaps}
      </span>
    </>
  );
}
