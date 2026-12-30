import Link from 'next/link';
import { CAPABILITIES } from '@/lib/website/capabilities';
import { readinessFacts } from '@/lib/website/readiness-facts';
import { MkMark } from '@/components/website/marks/MkMark';
import { CtaLink } from '@/components/website/primitives/CtaLink';
import { Sheet } from '@/components/website/primitives/Sheet';
import { SnapshotPreview } from '@/components/website/SnapshotPreview';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import { ManagementView } from './ManagementView';
import type { MkIconName } from '@/components/ui/MkIcon';
import styles from './HomeStory.module.css';

const ENTRY_ICONS: Record<string, MkIconName> = { assess: 'assess', build: 'build', enable: 'enable', monitor: 'monitor' };

export function HomeStory() {
  return (
    <>
      <section className={`on-navy ${styles.hero}`} aria-labelledby="home-hero-heading">
        <div className="mk-frame">
          <div className={styles.statement}>
            <div>
              <p className="mk-label">Independent fraud risk advisory</p>
              <h1 id="home-hero-heading" className="mk-display">
                Turn fraud readiness into a management decision.
              </h1>
            </div>
            <div className={styles.offer}>
              <p className="mk-lede">
                We help South African organisations understand where their fraud exposure sits, whether existing
                controls genuinely cover it, and what management should address first.
              </p>
              <div className={styles.actions}>
                <CtaLink href="/score/start" variant="primaryOnDark" ctaName="assess_your_organisation" placement="home_hero" arrow>
                  Assess your organisation
                </CtaLink>
                <CtaLink href="/contact" variant="secondaryOnDark" ctaName="speak_to_mk" placement="home_hero">
                  Speak to MK
                </CtaLink>
              </div>
              <p className={styles.terms}>The assessment is free, and your Snapshot opens through a private link.</p>
            </div>
          </div>
          <ManagementView />
        </div>
      </section>

      <Sheet id="fraud-readiness" label="Flagship assessment" icon="snapshot" labelledBy="home-problem-heading">
        <div className={styles.assessment}>
          <div>
            <h2 id="home-problem-heading" className="mk-heading max-w-[18ch]">
              Controls are not the same as readiness.
            </h2>
            <p className="mk-lede mt-6">
              Most organisations already have fraud-relevant controls spread across finance, operations, digital
              channels and their third parties, each designed for a local purpose and reported in a different place.
              Fraud Readiness assembles them into one position that leadership can discuss and act on.
            </p>
            <dl className={styles.facts}>
              {readinessFacts('time', 'identity', 'use', 'output', 'cost').map((fact) => (
                <div key={fact.id}>
                  <dt>{fact.term}</dt>
                  <dd>{fact.short}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <CtaLink href="/score/start" arrow ctaName="start_fraud_readiness_assessment" placement="home_fraud_readiness">
                Start the Fraud Readiness Assessment
              </CtaLink>
              <Link href="/fraud-readiness" className="mk-link">Reports and options</Link>
            </div>
          </div>
          <div className={styles.document}>
            <SnapshotPreview story />
          </div>
        </div>
      </Sheet>

      <Sheet id="how-we-help" label="How we help" icon="organisation" tone="field" labelledBy="home-capabilities-heading">
        <h2 id="home-capabilities-heading" className="mk-heading max-w-[24ch]">
          Four points of entry, each starting from a management question.
        </h2>
        <ul className={styles.entries}>
          {CAPABILITIES.map((capability) => (
            <li key={capability.id}>
              <Link href={`/services#${capability.id}`} className={styles.entry}>
                <ObjectIcon name={ENTRY_ICONS[capability.id]} />
                <span className={styles.entryText}>
                  <span className={styles.question}>{capability.question}</span>
                  <span className={styles.answer}>
                    <strong>{capability.name}</strong> {capability.outputs[0]}
                  </span>
                </span>
                <MkMark name="arrow" className={styles.go} />
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/services" className="mk-link mt-6">Explore the full service portfolio</Link>
      </Sheet>
    </>
  );
}
