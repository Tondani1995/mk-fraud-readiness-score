import Link from 'next/link';
import { NamedIcon } from '@/components/website/primitives/NamedIcon';
import { MkMark } from '@/components/website/marks/MkMark';
import { CtaLink } from '@/components/website/primitives/CtaLink';
import { PageOpening } from '@/components/website/primitives/PageOpening';
import { CAPABILITIES } from '@/lib/website/capabilities';
import styles from './Services.module.css';

/** The visitor's own question comes first; choosing one goes straight to the work that answers it. */
export default function ServicesHero() {
  return (
    <PageOpening
      id="services-heading"
      label="Services"
      icon="organisation"
      title="Start from the question your organisation needs answered."
      intro={
        <p>
          Each question here leads to what MK would do about it, what your management will have at the end and what you
          can check before you commit. You can start with any of them.
        </p>
      }
      aside={
        <nav aria-label="Choose the question to start from" className={styles.choices}>
          <h2>What do you need to decide?</h2>
          <ul>
            {CAPABILITIES.map((capability) => (
              <li key={capability.id}>
                <a href={`#${capability.id}`}>
                  <NamedIcon name={capability.id} />
                  <span>
                    <span className={styles.choiceQuestion}>{capability.question}</span>
                    <span className={styles.choiceName}>{capability.name}</span>
                  </span>
                  <MkMark name="arrow" className="h-4 w-4 rotate-90" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      }
    >
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <CtaLink href="/contact" ctaName="speak_to_mk" placement="services_hero" arrow>Speak to MK</CtaLink>
        <Link href="/offerings" className="mk-link">View MK offerings and starting fees</Link>
      </div>
    </PageOpening>
  );
}
