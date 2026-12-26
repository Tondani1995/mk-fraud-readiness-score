import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Wrapper from '@/components/website/Wrapper';
import { PageOpening } from '@/components/website/primitives/PageOpening';
import { Sheet } from '@/components/website/primitives/Sheet';
import { SCOPED_OFFERS, findScopedOffer, displayScopedFee, scopedOfferPath } from '@/lib/commercial/scoped-offer-catalogue';

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return SCOPED_OFFERS.map(offer => ({ id: offer.id })); }
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const offer = findScopedOffer((await params).id);
  return offer ? {title: offer.name, description: offer.description, robots:{index:process.env.VERCEL_ENV === 'production',follow:process.env.VERCEL_ENV === 'production'}, alternates:{canonical: scopedOfferPath(offer)}} : {robots:{index:false,follow:false}};
}
export default async function ScopedOfferingPage({params}: Props) {
  const offer = findScopedOffer((await params).id);
  if (!offer) notFound();
  return <Wrapper><main className="bg-white">
    <PageOpening id="offering-heading" label={offer.family} icon="document" scene="catalogue" title={offer.name + (offer.id.startsWith('a') ? ' feasibility evaluation' : '')} intro={offer.description}>
      <Link href="/offerings" className="mk-link mt-6">All offerings</Link>
    </PageOpening>
    <Sheet label="Starting scope" icon="recorded" labelledBy="offering-scope-heading">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-16">
        <div>
          <h2 id="offering-scope-heading" className="mk-heading">Defined starting scope</h2>
          <ul className="mt-8 border-b border-mk-rule">
            {offer.scope.split(';').map(part => part.trim()).filter(Boolean).map(part => <li key={part} className="border-t border-mk-rule py-4 text-lg leading-relaxed">{part.charAt(0).toUpperCase() + part.slice(1)}</li>)}
          </ul>
          <h2 className="mt-14 text-2xl leading-snug">How to engage MK</h2>
          <p className="mk-lede mt-4">An enquiry begins a scoping conversation. MK confirms the deliverables, capacity, timing and final quotation in writing before any work begins.</p>
        </div>
        <aside className="mk-paper self-start" aria-label="Fee">
          <p className="mk-label">Indicative starting fee</p>
          <p className="mt-3 text-2xl leading-snug">{displayScopedFee(offer)}</p>
          <p className="mt-4 text-base leading-relaxed text-mk-muted">This is the starting fee for the defined scope, not a fixed quote for wider work.</p>
          <Link href={offer.id === 'r04' ? '/fraud-readiness/advisory' : '/contact?offering=' + offer.id} className="mk-action mt-7 w-full">Discuss this engagement</Link>
        </aside>
      </div>
    </Sheet>
  </main></Wrapper>;
}
