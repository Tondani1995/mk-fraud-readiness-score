import { MkMark } from "@/components/website/marks/MkMark";
import Link from 'next/link';
import type { MkIconName } from '@/components/ui/MkIcon';
import { NamedIcon } from '@/components/website/primitives/NamedIcon';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import { CtaLink } from '@/components/website/primitives/CtaLink';
import { PageOpening } from '@/components/website/primitives/PageOpening';
import { Sheet } from '@/components/website/primitives/Sheet';
import ProductFeature from '@/components/website/FraudIntelligence/ProductFeature';
import { ProductTierCard } from '@/components/products/ProductTierCard';
import MethodologyTrust from '@/components/website/MethodologyTrust';
import { SnapshotPreview } from '@/components/website/SnapshotPreview';
import { COMMERCIAL_CATALOGUE } from '@/lib/commercial/product-catalogue';
import { readinessTrack } from '@/lib/website/readiness-track';
import { readinessFacts } from '@/lib/website/readiness-facts';
import { REVIEW_STOREFRONT } from '@/lib/website/review-track-copy';

function formatPrice(priceCents: number | null) {
  if (priceCents === null) return 'Scoped with MK';
  return `${new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(priceCents / 100)} incl. VAT`;
}

const JOURNEY_ICONS: readonly MkIconName[] = ['assess', 'snapshot', 'document'];

export function FraudReadinessStorefront() {
  // The review track changes only what is true of it: the hero description, the journey and the paid-tier notice.
  const review = readinessTrack() === 'review';
  const essential = COMMERCIAL_CATALOGUE.essential;
  const comprehensive = COMMERCIAL_CATALOGUE.comprehensive;
  const advisory = COMMERCIAL_CATALOGUE.advisory;
  const advisoryPrice =
    advisory.tier === 'advisory'
      ? `From ${new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(advisory.priceFromCents / 100)} per engagement`
      : 'Scoped with MK';

  const journey: readonly (readonly [string, string])[] = review ? REVIEW_STOREFRONT.steps : [
    ['Diagnose', 'Start with a tailored assessment that asks only what is relevant to your organisation.'],
    ['Design', 'Use the Snapshot to understand the position, the gaps and the decisions that matter.'],
    ['Implement', 'Choose a detailed report or a scoped Advisory engagement when you are ready to move.']
  ];

  return (
    <main className="w-full bg-white text-mk-navy" data-storefront>
      <PageOpening
        id="storefront-heading"
        label="MK’s flagship assessment"
        icon="snapshot"
        title="How fraud-ready is your organisation?"
        intro={
          <p>
            {review
              ? REVIEW_STOREFRONT.heroBody
              : 'Complete the free MK Fraud Readiness Assessment and receive a private, self-reported Snapshot of your organisation\'s readiness and areas requiring management attention.'}
          </p>
        }
        aside={<SnapshotPreview level="h2" />}
      >
        <div className="mt-7 flex flex-wrap gap-3" data-storefront-cta="start-assessment">
          <CtaLink href="/score/start" arrow ctaName="start_free_assessment" placement="fraud_readiness_hero">
            Start the free assessment
          </CtaLink>
          <Link href="#before-you-start" className="mk-action" data-tone="secondary">What to know first</Link>
        </div>
        <ul className="mt-8 max-w-[38rem] border-b border-mk-rule text-base leading-relaxed">
          {readinessFacts('time', 'identity', 'use').map((fact) => (
            <li key={fact.id} className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-4 border-t border-mk-rule py-3">
              <NamedIcon name={fact.icon} className="!h-7 !w-7" />
              <span><span className="font-medium">{fact.term}.</span> <span className="text-mk-muted">{fact.short}</span></span>
            </li>
          ))}
        </ul>
      </PageOpening>

      <Sheet id="before-you-start" label="Before you start" icon="recorded" tone="field" labelledBy="before-heading">
        <h2 id="before-heading" className="mk-heading max-w-[22ch]">What you give, who sees it and what you receive</h2>
        <dl className="mt-8 grid gap-x-12 border-b border-mk-rule md:grid-cols-2">
          {readinessFacts('identity', 'use', 'output', 'time', 'basis', 'cost').map((fact) => (
            <div key={fact.id} className="grid grid-cols-[2rem_minmax(0,1fr)] grid-rows-[auto_1fr] content-start gap-x-4 border-t border-mk-rule py-5">
              <NamedIcon name={fact.icon} className="!h-8 !w-8 row-span-2" />
              <dt className="text-lg font-medium">{fact.term}</dt>
              <dd className="mt-1 text-base leading-relaxed text-mk-muted">{fact.detail}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <CtaLink href="/score/start" arrow ctaName="start_free_assessment" placement="fraud_readiness_before">Start the free assessment</CtaLink>
          <Link href="/fraud-readiness-assessment-terms" className="mk-link">Read the assessment terms</Link>
          <Link href="/privacy-policy" className="mk-link">Read the privacy policy</Link>
        </div>
      </Sheet>

      {/* Three steps across the full frame, so each has room for its object. */}
      <section aria-labelledby="journey-heading" className="bg-white text-mk-navy">
        <div className="mk-frame py-[clamp(2.75rem,2rem+3vw,5rem)]">
          <h2 id="journey-heading" className="mk-heading max-w-[20ch]">From your answers to a management decision</h2>
          <ol className="mt-8 grid gap-x-10 md:grid-cols-3" data-assessment-journey>
            {journey.map(([title, body], index) => (
              <li key={title} className="flex gap-5 border-t border-mk-navy py-5 md:block">
                <ObjectIcon name={JOURNEY_ICONS[index] ?? 'document'} className="!h-20 !w-20 shrink-0 lg:!h-24 lg:!w-24" />
                <div>
                  <h3 className="text-xl leading-snug md:mt-4">{title}</h3>
                  <p className="mt-2 max-w-[40ch] text-base leading-relaxed text-mk-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Sheet id="products" label="After your Snapshot" icon="document" tone="field" labelledBy="products-heading">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-16">
          <h2 id="products-heading" className="mk-heading max-w-[17ch]">What your organisation can do with its result</h2>
          <p className="mk-lede" data-storefront-products-intro>
            {review
              ? REVIEW_STOREFRONT.productsIntro
              : 'The Snapshot is the starting point. The next product is chosen by the work you need the result to do.'}
          </p>
        </div>
        <div className="mt-10 grid gap-5 lg:mt-14 xl:grid-cols-3" role="group" aria-label="Fraud readiness support options">
          <ProductTierCard
            tier="essential"
            label={essential.label}
            phase="Diagnose"
            tagline="Know where you stand."
            priceLabel={formatPrice(essential.priceCents)}
            description={essential.summary}
            features={[...essential.includes].slice(0, 4)}
            action={
              <CtaLink href="/score/start" ctaName="start_with_essential" placement="fraud_readiness_products" className="w-full" arrow>
                Start with Essential
              </CtaLink>
            }
          />
          <ProductTierCard
            tier="comprehensive"
            label={comprehensive.label}
            phase="Design"
            tagline="Design what needs to change."
            priceLabel={formatPrice(comprehensive.priceCents)}
            description={comprehensive.summary}
            features={[...comprehensive.includes].slice(0, 5)}
            action={
              <CtaLink href="/score/start" ctaName="start_with_comprehensive" placement="fraud_readiness_products" className="w-full" arrow>
                Start with Comprehensive
              </CtaLink>
            }
          />
          <ProductTierCard
            tier="advisory"
            label={advisory.label}
            phase="Implement"
            tagline="Work with MK to implement it."
            priceLabel={advisoryPrice}
            description={advisory.summary}
            features={[...advisory.includes, 'A direct conversation shaped by your Snapshot']}
            action={
              <Link href="/fraud-readiness/advisory" className="mk-action w-full">
                Discuss Advisory <MkMark name="arrow" className="h-4 w-4" />
              </Link>
            }
          />
        </div>
        <p className="mt-6 max-w-[70ch] text-base leading-relaxed text-mk-muted">
          Prices are catalogue prices and include VAT where shown. Advisory is manually scoped and is not an online
          order.
        </p>
      </Sheet>

      <MethodologyTrust />

      <div id="start-score" className="scroll-mt-24 md:scroll-mt-28" data-adaptive-assessment-entry="true">
        <Sheet label="Start with the result" icon="assess" tone="field" labelledBy="start-score-heading">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 id="start-score-heading" className="mk-heading max-w-[16ch]">A tailored assessment before any report decision.</h2>
              <div className="mt-8 flex flex-wrap gap-3">
                <CtaLink href="/score/start" ctaName="start_assessment" placement="fraud_readiness_closing" arrow>
                  Start the assessment
                </CtaLink>
                <Link href="/contact" className="mk-action" data-tone="secondary">Speak to MK</Link>
              </div>
            </div>
            <p className="mk-lede">
              The assessment and its Snapshot are free, and any report is a separate decision you make after reading the
              result. If you would rather talk the position through first, MK can suggest where to begin.
            </p>
          </div>
        </Sheet>
      </div>
      <ProductFeature compact />
    </main>
  );
}
