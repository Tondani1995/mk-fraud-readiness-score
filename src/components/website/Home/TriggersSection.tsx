import Link from 'next/link';
import { ClosingPanel } from '@/components/website/primitives/ClosingPanel';
import { Sheet } from '@/components/website/primitives/Sheet';
import { ENGAGEMENT_TRIGGERS } from '@/lib/website/capabilities';

function TriggerList({ items }: { items: readonly string[] }) {
  return (
    <ul className="border-b border-mk-rule">
      {items.map((trigger) => (
        <li key={trigger} className="border-t border-mk-rule py-5 text-lg leading-relaxed">
          {trigger}
          {trigger.startsWith('AI has changed') ? (
            <>
              {' '}
              <Link href="/ai-fraud-readiness" className="font-medium underline underline-offset-4">AI Fraud Readiness</Link>
            </>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export default function TriggersSection() {
  return (
    <>
      <Sheet label="When to bring MK in" icon="clock" tone="field" labelledBy="home-triggers-heading">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <h2 id="home-triggers-heading" className="mk-heading max-w-[14ch]">
            Signs it is time to bring in specialist support.
          </h2>
          <div>
            <TriggerList items={ENGAGEMENT_TRIGGERS.slice(0, 3)} />
            <details className="mk-disclosure">
              <summary>More situations where MK can help</summary>
              <TriggerList items={ENGAGEMENT_TRIGGERS.slice(3)} />
            </details>
          </div>
        </div>
      </Sheet>
      <ClosingPanel
        id="home-closing-heading"
        title="Find out where your organisation stands."
        body="Start with the free assessment, or talk to MK directly about the question you are trying to answer."
        placement="home_closing"
      />
    </>
  );
}
