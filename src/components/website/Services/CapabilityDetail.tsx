import Link from 'next/link';
import { MkMark } from '@/components/website/marks/MkMark';
import { CtaLink } from '@/components/website/primitives/CtaLink';
import type { Capability } from '@/lib/website/capabilities';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import { Scene } from '@/components/website/scenes/Scene';
import { serviceIcon } from './serviceIcon';
import styles from './Services.module.css';

export default function CapabilityDetail({ capability }: { capability: Capability }) {
  return (
    <section id={capability.id} aria-labelledby={`${capability.id}-heading`} className={styles.capability}>
      <div className={styles.opening}>
        <div>
          <h2 id={`${capability.id}-heading`} className="mk-display">{capability.name}</h2>
          <p className="mt-4 max-w-[30ch] text-[1.5rem] leading-snug text-mk-navy">{capability.question}</p>
          <p className="mk-lede mt-5">{capability.summary}</p>
        </div>
        <Scene name={capability.id} />
      </div>

      <h3 className={styles.listTitle}>Services</h3>
      <div className={styles.services}>
        {capability.services.map((service) => (
          <article key={service.name} id={service.anchor} className={styles.service}>
            <ObjectIcon name={serviceIcon(service.name)} className={styles.serviceIcon} />
            <h4>{service.name}</h4>
            <div>
              <p>{service.summary}</p>
              {service.href ? (
                <Link href={service.href} className="mk-link">
                  View {service.name} <MkMark name="arrow" className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      <div className={styles.detail}>
        <details className="mk-disclosure">
          <summary>Typical situations</summary>
          <ul>{capability.situations.map((situation) => <li key={situation}>{situation}</li>)}</ul>
        </details>
        <details className="mk-disclosure">
          <summary>What an engagement can produce</summary>
          <ul>{capability.outputs.map((output) => <li key={output}>{output}</li>)}</ul>
          {capability.scopeNote ? <p className="pb-5 text-sm leading-relaxed text-mk-muted">{capability.scopeNote}</p> : null}
        </details>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
        <CtaLink
          href={capability.nextStep.href}
          variant={capability.nextStep.href === '/score/start' ? 'primary' : 'secondary'}
          arrow
          ctaName={`services_${capability.id}_next_step`}
          placement="services_capability"
        >
          {capability.nextStep.label}
        </CtaLink>
        {capability.relatedLinks?.map((link) => (
          <Link key={link.href} href={link.href} className="mk-link">{link.label}</Link>
        ))}
      </div>
    </section>
  );
}
