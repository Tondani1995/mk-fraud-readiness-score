import { Scene } from '@/components/website/scenes/Scene';
import { Sheet } from '@/components/website/primitives/Sheet';

const STEPS = [
  {
    scene: 'resolve',
    title: 'Resolve the entity',
    body: 'The reference environment illustrates entity matching with stated confidence and reasons. The retail and insurance demonstrations use recorded entity identifiers; ambiguous production matches require review.',
  },
  {
    scene: 'hops',
    title: 'Connect across hops',
    body: 'Inspect the records supporting each relationship. In the sector demonstrations, shared entities are context, not independently verified links or additional risk points.',
  },
  {
    scene: 'corroborate',
    title: 'Corroborate independently',
    body: 'The reference engine considers timing, lineage and independence. A separate record agreeing with a sector discrepancy is not treated as independent proof of misconduct.',
  },
  {
    scene: 'decide',
    title: 'Decide accountably',
    body: 'Review recommendations and financial measures are separate. Analysts record reasons and independent supervisors review closure proposals; the demonstration does not execute adverse actions.',
  },
] as const;

/** The method behind an investigation, drawn as four objects. */
export function HowItWorks() {
  return (
    <Sheet label="How it works" icon="network" labelledBy="how" tone="field">
      <h2 id="how" className="mk-heading max-w-[20ch]">From fragmented records to a decision you can defend.</h2>
      <p className="mk-lede mt-6">
        An alert should be the beginning of an investigation, not the conclusion. The reference methodology
        distinguishes the primary exception, connected parties, source agreement, financial materiality and
        accountable review. The sector demonstrations use a conservative subset where stronger evidence is
        unavailable.
      </p>
      <div className="mt-10 grid gap-4 xl:grid-cols-2">
        {STEPS.map((step) => (
          <article key={step.scene} className="grid gap-x-6 gap-y-4 rounded-card border border-mk-rule bg-white p-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-center">
            <Scene name={step.scene} className="h-32 w-36" />
            <div>
              <h3 className="text-xl leading-snug">{step.title}</h3>
              <p className="mt-2 max-w-[56ch] text-base leading-relaxed text-mk-muted">{step.body}</p>
            </div>
          </article>
        ))}
      </div>
    </Sheet>
  );
}
