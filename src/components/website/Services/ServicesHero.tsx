import Link from 'next/link';
import { PageOpening } from '@/components/website/primitives/PageOpening';

export default function ServicesHero() {
  return (
    <PageOpening
      id="services-heading"
      label="Services"
      icon="organisation"
      scene="catalogue"
      title="Start from the question your organisation needs answered."
      intro={
        <p>
          MK&apos;s work is organised into four capabilities, but the capability names are only the entry points. The
          named service lines underneath them include fraud readiness, strategy and programme design, fraud awareness
          and training, internal and employee fraud controls, supplier and third-party fraud risk, digital and
          cyber-enabled fraud risk, AI-enabled fraud readiness, detection and threat intelligence.
        </p>
      }
    >
      <Link href="/offerings" className="mk-link mt-6">View MK offerings and starting fees</Link>
    </PageOpening>
  );
}
