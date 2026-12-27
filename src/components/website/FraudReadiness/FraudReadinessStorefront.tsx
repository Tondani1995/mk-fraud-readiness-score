import { MkMark } from "@/components/website/marks/MkMark";
import Link from 'next/link';
import { MkIcon, type MkIconName } from '@/components/ui/MkIcon';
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
import { Scene } from '@/components/website/scenes/Scene';
import type { SceneName } from '@/components/website/scenes/scenes';
import { REVIEW_STOREFRONT } from '@/lib/website/review-track-copy';

function formatPrice(priceCents: number | null) {
  if (priceCents === null) return 'Scoped with MK';
  return `${new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(priceCents / 100)} incl. VAT`;
}

const JOURNEY_SCENES: readonly SceneName[] = ['assess', 'build', 'enable'];

const ASSURANCES: readonly { icon: MkIconName; text: string }[] = [
  { icon: 'document', text: 'No evidence uploads, customer records or transaction-level data are required to take part.' },
  { icon: 'privateLink', text: 'Your result opens through a private link, and no account is required.' },
  { icon: 'snapshot', text: 'Your Snapshot is available as soon as you submit.' }
];

const SCOPE: readonly { icon: MkIconName; title: string; body: string }[] = [
  {
    icon: 'privateLink',
    title: 'Private and practical',
    body: 'No account is required. Your result is available through a private link after submission.'
  },
  {
    icon: 'identification',
    title: 'Read the scope properly',
    body: 'The assessment analyses what was reported. It does not independently test evidence or provide an assurance opinion.'
  }
];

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
        aside={<SnapshotPreview />}
      >
        <div className="mt-9 flex flex-wrap gap-3" data-storefront-cta="start-assessment">
          <CtaLink href="/score/start" variant="primaryOnDark" arrow ctaName="start_free_assessment" placement="fraud_readiness_hero">
            Start the free assessment
          </CtaLink>
          <Link href="#products" className="mk-action" data-tone="secondaryOnDark">Compare support options</Link>
        </div>
        <ul className="mt-10 max-w-[38rem] border-t border-white/25 text-[0.9375rem] leading-relaxed text-white/80">
          {ASSURANCES.map((item) => (
            <li key={item.text} className="flex items-start gap-4 border-b border-white/25 py-3.5">
              <MkIcon name={item.icon} className="!h-7 !w-7" />
              {item.text}
            </li>
          ))}
        </ul>
      </PageOpening>

      <section className="bg-white" aria-label="How the assessment is used">
        <div className="mk-frame grid py-6 md:grid-cols-3 md:py-0" data-assessment-journey>
          {journey.map(([title, body], index) => (
            <article key={title} className="border-mk-rule py-8 max-md:[&+&]:border-t md:border-l md:px-8 md:py-14 md:first:border-l-0 md:first:pl-0">
              <Scene name={JOURNEY_SCENES[index] ?? 'papers'} className="h-52 max-md:max-w-[20rem] lg:h-60" />
              <div>
                <h2 className="mt-6 text-[1.75rem] leading-tight">{title}</h2>
                <p className="mt-2 max-w-[36ch] text-base leading-relaxed text-mk-muted">{body}</p>
              </div>
            </article>
          ))}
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
        <p className="mt-6 max-w-[70ch] text-sm leading-relaxed text-mk-muted">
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
            <dl className="border-b border-mk-rule">
              {SCOPE.map((item) => (
                <div key={item.title} className="relative border-t border-mk-rule py-6 pl-24 lg:min-h-[8rem] lg:pl-32">
                  <dt className="text-lg font-medium">
                    <ObjectIcon name={item.icon} className="!absolute left-0 top-3" />
                    {item.title}
                  </dt>
                  <dd className="mt-1.5 text-base leading-relaxed text-mk-muted">{item.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Sheet>
      </div>
      <ProductFeature compact />
    </main>
  );
}
