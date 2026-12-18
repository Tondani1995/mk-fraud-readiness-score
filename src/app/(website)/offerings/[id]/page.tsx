import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Wrapper from '@/components/website/Wrapper';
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
    <section className="border-b border-slate-200 bg-mk-paper">
      <div className="mk-frame py-12 sm:py-16 lg:py-20">
        <Link href="/offerings" className="text-sm font-medium text-mk-navy underline underline-offset-4">All offerings</Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">{offer.family}</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight text-mk-navy sm:text-4xl">{offer.name}{offer.id.startsWith('a') ? ' feasibility evaluation' : ''}</h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg">{offer.description}</p>
      </div>
    </section>
    <section className="mk-frame grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-16">
      <div>
        <h2 className="text-2xl font-semibold text-mk-navy">Defined starting scope</h2>
        <p className="mt-4 text-base leading-7 text-slate-700">{offer.scope}.</p>
        <h2 className="mt-9 text-xl font-semibold text-mk-navy">How to engage MK</h2>
        <p className="mt-4 text-base leading-7 text-slate-700">An enquiry begins a scoping conversation. MK confirms the deliverables, capacity, timing and final quotation in writing before any work begins.</p>
      </div>
      <aside className="self-start border-t-2 border-mk-navy bg-mk-paper p-6 sm:p-8">
        <p className="text-sm font-semibold text-slate-600">Indicative starting fee</p>
        <p className="mt-3 text-2xl font-semibold leading-snug text-mk-navy">{displayScopedFee(offer)}</p>
        <p className="mt-4 text-sm leading-6 text-slate-600">This is the starting fee for the defined scope, not a fixed quote for wider work.</p>
        <Link href={offer.id === 'r04' ? '/fraud-readiness/advisory' : '/contact?offering=' + offer.id} className="mt-6 inline-block rounded-md bg-mk-navy px-5 py-3 text-sm font-semibold text-white hover:opacity-90">Discuss this engagement</Link>
      </aside>
    </section>
  </main></Wrapper>;
}
