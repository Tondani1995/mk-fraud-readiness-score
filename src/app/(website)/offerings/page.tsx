import type { Metadata } from 'next';
import Link from 'next/link';
import type { MkIconName } from '@/components/ui/MkIcon';
import Wrapper from '@/components/website/Wrapper';
import { PageOpening } from '@/components/website/primitives/PageOpening';
import { ReadingIndex } from '@/components/website/primitives/ReadingIndex';
import { COMMERCIAL_CATALOGUE } from '@/lib/commercial/product-catalogue';
import { SCOPED_OFFERS, displayScopedFee, scopedOfferPath } from '@/lib/commercial/scoped-offer-catalogue';
export const metadata: Metadata = {title:'Offerings and starting fees',description:'Explore MK Fraud Insights services, defined scopes and indicative fees.',robots:{index:process.env.VERCEL_ENV === 'production',follow:process.env.VERCEL_ENV === 'production'},alternates:{canonical:'/offerings'}};
const families = Array.from(new Set(SCOPED_OFFERS.map(offer => offer.family)));
const familyId = (family: string) => family.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const FAMILY_ICONS: readonly (readonly [RegExp, MkIconName])[] = [
  [/readiness/i, 'snapshot'], [/training|awareness|learning/i, 'culture'], [/intelligence|data|analytic/i, 'network'],
  [/monitor|detection/i, 'monitor'], [/procure|supplier|third/i, 'thirdParty'], [/strategy|programme|design/i, 'build'],
  [/assess|review|diagnos/i, 'assess'], [/govern|control/i, 'governance'], [/digital|identity|AI|agent/i, 'digital'],
];
const familyIcon = (family: string) => FAMILY_ICONS.find(([pattern]) => pattern.test(family))?.[1] ?? 'document';

function OfferRow({ href, name, fee }: { href: string; name: string; fee: string }) {
  return <li className="border-t border-mk-rule">
    <Link href={href} className="mk-row grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)]">
      <span className="text-lg leading-snug">{name}</span>
      <span className="text-base text-mk-muted">{fee}</span>
    </Link>
  </li>;
}

export default function OfferingsPage() {
  return <Wrapper><main className="bg-white">
    <PageOpening id="offerings-heading" label="Offerings and fees" icon="organisation" scene="catalogue" title="MK Fraud Insights offerings"
      intro="Explore the defined starting scope and VAT-inclusive fees for assessments, advisory and professional services. Scoped engagements remain subject to agreed deliverables, capacity and quotation." />
    <ReadingIndex label="Families" items={families.map(family => ({ id: familyId(family), label: family, icon: familyIcon(family) }))}>
      <div className="space-y-16 lg:space-y-24">
        {families.map(family => <section key={family} id={familyId(family)} aria-labelledby={`${familyId(family)}-heading`} className="scroll-mt-28">
          <h2 id={`${familyId(family)}-heading`} className="mk-heading border-b border-mk-navy pb-5">{family}</h2>
          <ul className="border-b border-mk-rule">
            {family === 'Fraud Readiness' && (['free','essential','comprehensive'] as const).map(tier => {
              const item = COMMERCIAL_CATALOGUE[tier];
              return <OfferRow key={tier} href="/fraud-readiness#products" name={tier==='free'?'Snapshot':item.label} fee={tier==='free'?'Free':'R'+((item.priceCents ?? 0)/100).toLocaleString('en-ZA')+' incl. VAT per report'} />;
            })}
            {SCOPED_OFFERS.filter(offer => offer.family === family).map(offer => <OfferRow key={offer.id} href={scopedOfferPath(offer)} name={offer.name+(offer.id.startsWith('a')?' feasibility evaluation':'')} fee={displayScopedFee(offer)} />)}
          </ul>
        </section>)}
      </div>
    </ReadingIndex>
  </main></Wrapper>;
}
