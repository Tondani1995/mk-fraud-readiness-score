import Link from 'next/link';
import { CAPABILITIES } from '@/lib/website/capabilities';
import { readinessTrack } from '@/lib/website/readiness-track';
import { REVIEW_JOURNEY } from '@/lib/website/review-track-copy';
import type { MkIconName } from '@/components/ui/MkIcon';
import { MkMark } from '@/components/website/marks/MkMark';
import { CtaLink } from '@/components/website/primitives/CtaLink';
import { Sheet } from '@/components/website/primitives/Sheet';
import { SnapshotPreview } from '@/components/website/SnapshotPreview';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import { Scene } from '@/components/website/scenes/Scene';
import { ControlMap } from './ControlMap';
import { ManagementView } from './ManagementView';
import styles from './HomeStory.module.css';

const reviewTrack = readinessTrack() === 'review';

const JOURNEY: readonly (readonly [string, string])[] = reviewTrack
  ? REVIEW_JOURNEY
  : [
      ['Structured assessment', 'Leadership answers a tailored set of questions about how fraud risk is governed, prevented, detected and handled.'],
      ['Private readiness Snapshot', 'An immediate, confidential view of where readiness appears stronger and where gaps may deserve attention.'],
      ['Fuller analysis and formal reporting', 'Where the Snapshot raises questions, a detailed report sets out the position in a form management can act on.'],
      ['Prioritisation and remediation', 'MK can help decide what to fix first and support the work through an advisory engagement.'],
    ];
const JOURNEY_ICONS: readonly MkIconName[] = ['assess', 'snapshot', 'document', 'build'];

export function HomeStory() {
  return (
    <>
      <section className={`on-navy ${styles.hero}`} aria-labelledby="home-hero-heading">
        <div className="mk-frame">
          <ManagementView>
            <p className="mk-label">Independent fraud risk advisory</p>
            <h1 id="home-hero-heading" className="mk-display mt-6 max-w-[15ch]">
              Turn fraud readiness into a management decision.
            </h1>
            <p className="mk-lede mt-7">
              We help South African organisations understand where their fraud exposure sits, whether existing
              controls genuinely cover it, and what management should address first.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <CtaLink href="/score/start" variant="primaryOnDark" ctaName="assess_your_organisation" placement="home_hero" arrow>
                Assess your organisation
              </CtaLink>
              <CtaLink href="/contact" variant="secondaryOnDark" ctaName="speak_to_mk" placement="home_hero">
                Speak to MK
              </CtaLink>
            </div>
            <p className="mt-5 max-w-[46ch] text-sm leading-relaxed text-white/75">
              The assessment is free, and your Snapshot is visible only to your organisation.
            </p>
          </ManagementView>
        </div>
      </section>

      <Sheet label="The management question" icon="identification" labelledBy="home-problem-heading">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <h2 id="home-problem-heading" className="mk-heading max-w-[16ch]">
            Controls are not the same as readiness.
          </h2>
          <div className="space-y-4 text-[1.0625rem] leading-[1.7] text-mk-muted">
            <p>
              Most organisations already have fraud-relevant controls spread across finance, operations, digital
              channels, risk and their third parties. Each one was designed for a local purpose, owned by a
              different team and reported in a different place.
            </p>
            <p>
              What is usually missing is the assembled view. Without it, leadership can say that controls exist but
              cannot say whether the organisation is ready.
            </p>
          </div>
        </div>
        <ControlMap />
      </Sheet>

      <Sheet id="how-we-help" label="How we help" icon="organisation" tone="field" labelledBy="home-capabilities-heading">
        <h2 id="home-capabilities-heading" className="mk-heading max-w-[24ch]">
          Four points of entry, each starting from a management question.
        </h2>
        <ul className={styles.capabilities}>
          {CAPABILITIES.map((capability) => (
            <li key={capability.id}>
              <Link href={`/services#${capability.id}`} className={styles.capability}>
                <Scene name={capability.id} />
                <h3>{capability.name}</h3>
                <p>{capability.question}</p>
                <span className={styles.capabilityGo} aria-hidden="true">
                  <MkMark name="arrow" className="h-5 w-5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[70ch] text-base leading-relaxed text-mk-muted">
          Fraud Readiness is our flagship assessment. Our practice extends to strategy, controls, training and
          ongoing monitoring.{' '}
          <Link href="/services" className="font-medium text-mk-navy underline underline-offset-4">
            Explore the full service portfolio.
          </Link>
        </p>
      </Sheet>

      <Sheet id="fraud-readiness" label="Flagship assessment" icon="snapshot" tone="navy" labelledBy="home-fraud-readiness-heading">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
          <div>
            <h2 id="home-fraud-readiness-heading" className="mk-heading">Fraud Readiness</h2>
            <p className="mk-lede mt-6">
              Fraud Readiness is MK&apos;s structured way of making organisational fraud exposure visible,
              measurable and discussable at management level. It starts with a free assessment, and the organisation
              decides how far to take it.
            </p>
            <ol className={styles.journey}>
              {JOURNEY.map(([title, body], index) => (
                <li key={title}>
                  <ObjectIcon name={JOURNEY_ICONS[index] ?? 'document'} />
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <CtaLink href="/score/start" variant="primaryOnDark" arrow ctaName="start_fraud_readiness_assessment" placement="home_fraud_readiness">
                Start the Fraud Readiness Assessment
              </CtaLink>
              <Link href="/fraud-readiness" className="mk-link">Reports and options</Link>
            </div>
          </div>
          <div className="self-start">
            <SnapshotPreview story />
          </div>
        </div>
      </Sheet>
    </>
  );
}
