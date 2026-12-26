import { Sheet } from '@/components/website/primitives/Sheet';
import { RelationshipScene } from './RelationshipScene';

export default function ProductFeature({ compact = false }: { compact?: boolean }) {
  return (
    <Sheet label="MK Risk Intelligence" icon="network" labelledBy="fi-feature-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16">
        <div>
          <h2 id="fi-feature-title" className="mk-heading max-w-[16ch]">Connect what your systems see separately.</h2>
          <p className="mk-lede mt-6">
            {compact
              ? 'Fraud Readiness establishes the management view of preparedness. Risk Intelligence examines operational evidence to support detection and investigation. Either can be the starting point, depending on the decision you need to make.'
              : 'Risk intelligence for decisions that span systems, functions and counterparties. Start with a scoped paid proof of value for supplier, procurement or payment exceptions, with retail and insurance examples available to explore.'}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a href="/fi-demo/workspace.html" className="mk-action" data-tone="secondary">Explore Risk Intelligence</a>
            <a href="/risk-intelligence" className="mk-link">How the practice works</a>
          </div>
        </div>
        <RelationshipScene />
      </div>
    </Sheet>
  );
}
