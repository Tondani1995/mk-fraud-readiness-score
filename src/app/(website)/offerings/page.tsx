import type { Metadata } from 'next';
import Link from 'next/link';
import Wrapper from '@/components/website/Wrapper';
import { COMMERCIAL_CATALOGUE } from '@/lib/commercial/product-catalogue';
import { SCOPED_OFFERS, displayScopedFee, scopedOfferPath } from '@/lib/commercial/scoped-offer-catalogue';
export const metadata: Metadata = {title:'Offerings and starting fees',description:'Explore MK Fraud Insights services, defined scopes and indicative fees.',robots:{index:process.env.VERCEL_ENV === 'production',follow:process.env.VERCEL_ENV === 'production'},alternates:{canonical:'/offerings'}};
const families = Array.from(new Set(SCOPED_OFFERS.map(offer => offer.family)));
export default function OfferingsPage() {
  return <Wrapper><main className="bg-white">
    <section className="bg-mk-paper border-b border-slate-200"><div className="mk-frame py-12 sm:py-16 lg:py-20">
      <h1 className="max-w-3xl text-3xl font-semibold text-mk-navy sm:text-4xl">MK Fraud Insights offerings</h1>
      <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg">Explore the defined starting scope and VAT-inclusive fees for assessments, advisory and professional services. Scoped engagements remain subject to agreed deliverables, capacity and quotation.</p>
    </div></section>
    <div className="mk-frame space-y-12 py-12 sm:py-16">
    {families.map(family => <section key={family} aria-label={family}>
      <h2 className="border-b-2 border-mk-navy pb-3 text-2xl font-semibold text-mk-navy">{family}</h2>
      {family === 'Fraud Readiness' && (['free','essential','comprehensive'] as const).map(tier => {
        const item=COMMERCIAL_CATALOGUE[tier];
        return <div key={tier} className="grid gap-2 border-b border-slate-200 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)]">
          <Link className="font-medium text-mk-navy underline underline-offset-4" href="/fraud-readiness#products">{tier==='free'?'Snapshot':item.label}</Link>
          <p className="text-slate-700">{tier==='free'?'Free':'R'+((item.priceCents ?? 0)/100).toLocaleString('en-ZA')+' incl. VAT per report'}</p>
        </div>;
      })}
      {SCOPED_OFFERS.filter(offer => offer.family === family).map(offer => <div key={offer.id} className="grid gap-2 border-b border-slate-200 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)]">
        <Link href={scopedOfferPath(offer)} className="font-medium text-mk-navy underline underline-offset-4">{offer.name}{offer.id.startsWith('a')?' feasibility evaluation':''}</Link>
        <p className="text-slate-700">{displayScopedFee(offer)}</p>
      </div>)}
    </section>)}
    </div>
  </main></Wrapper>;
}
