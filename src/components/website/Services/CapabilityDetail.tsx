import Link from 'next/link';
import { NamedIcon } from '@/components/website/primitives/NamedIcon';
import { MkMark } from '@/components/website/marks/MkMark';
import { CtaLink } from '@/components/website/primitives/CtaLink';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import type { Capability, CapabilityId } from '@/lib/website/capabilities';
import { serviceIcon } from './serviceIcon';
import styles from './Services.module.css';

/** What a buyer can examine before speaking to MK. Each is a page or product that is live today. */
const CHECK_FIRST: Record<CapabilityId, { text: string; href: string; label: string }> = {
  assess: {
    text: 'The Fraud Readiness Assessment is free, so you can see how MK frames exposure and controls on your own organisation.',
    href: '/fraud-readiness',
    label: 'See the assessment and an example Snapshot',
  },
  build: {
    text: 'The offerings page states the defined starting scope and fee for each programme, governance and controls engagement.',
    href: '/offerings',
    label: 'Compare scopes and starting fees',
  },
  enable: {
    text: 'MK’s published analysis shows how it explains fraud to managers who are not fraud specialists.',
    href: '/insights',
    label: 'Read MK’s published analysis',
  },
  monitor: {
    text: 'The Risk Intelligence demonstration is open to explore with fictional organisations and synthetic records.',
    href: '/risk-intelligence',
    label: 'Explore the demonstration',
  },
};

export default function CapabilityDetail({ capability }: { capability: Capability }) {
  const check = CHECK_FIRST[capability.id];
  return (
    <section id={capability.id} aria-labelledby={`${capability.id}-heading`} className={styles.capability}>
      <div className={styles.opening}>
        <div>
          <p className={styles.name}>{capability.name}</p>
          <h2 id={`${capability.id}-heading`} className="mk-heading max-w-[22ch]">{capability.question}</h2>
          <p className="mk-lede mt-5">{capability.summary}</p>
        </div>
        <ObjectIcon name={capability.id} className={styles.object} />
      </div>

      <div className={styles.decision}>
        <div>
          <h3>When this is the place to start</h3>
          <ul>{capability.situations.map((situation) => <li key={situation}>{situation}</li>)}</ul>
        </div>
        <div className={styles.outputs}>
          <h3>What your management will have</h3>
          <ul>{capability.outputs.map((output) => <li key={output}>{output}</li>)}</ul>
          {capability.scopeNote ? <p>{capability.scopeNote}</p> : null}
        </div>
      </div>

      <div className={styles.next}>
        <div>
          <h3>What you can check first</h3>
          <p>{check.text}</p>
          <Link href={check.href} className="mk-link">{check.label}</Link>
        </div>
        <CtaLink
          href={capability.nextStep.href}
          arrow
          ctaName={`services_${capability.id}_next_step`}
          placement="services_capability"
        >
          {capability.nextStep.label}
        </CtaLink>
      </div>

      <h3 className={styles.listTitle}>Services you can engage MK for</h3>
      <div className={styles.services}>
        {capability.services.map((service) => (
          <details key={service.name} id={service.anchor} className={`mk-disclosure ${styles.service}`}>
            <summary>
              <span>
                <NamedIcon name={serviceIcon(service.name)} />
                {service.name}
              </span>
            </summary>
            <div>
              <p>{service.summary}</p>
              {service.href ? (
                <Link href={service.href} className="mk-link">
                  View {service.name} <MkMark name="arrow" className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
          </details>
        ))}
      </div>
      {capability.relatedLinks?.filter((link) => link.href !== check.href).map((link) => (
        <Link key={link.href} href={link.href} className="mk-link mt-3">{link.label}</Link>
      ))}
    </section>
  );
}
