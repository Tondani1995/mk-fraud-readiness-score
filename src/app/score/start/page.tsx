import { AdaptiveStartForm } from '@/components/adaptive/AdaptiveStartForm';
import { FraudReadinessTermsGate } from '@/components/adaptive/FraudReadinessTermsGate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { type MkIconName } from '@/components/ui/MkIcon';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import { ModelStage } from '@/components/website/scenes/ModelStage';
import { SectionShell } from '@/components/ui/SectionShell';
import { COMMERCIAL_CATALOGUE } from '@/lib/commercial/product-catalogue';
import { parseProductIntent } from '@/lib/commercial/product-intent';
import { redirect } from 'next/navigation';
import { revisedReleaseEffective } from '@/lib/website/readiness-release';
import { reviewCampaignEntry, type EntrySearch } from '@/lib/website/assessment-entry-campaign';

const EXPECT: readonly { icon: MkIconName; title: string; body: string }[] = [
  { icon: 'document', title: 'Set the context', body: 'Provide the organisation details that shape the assessment.' },
  { icon: 'assess', title: 'Follow the tailored path', body: 'Answer the relevant control questions without creating an account. The page confirms when an answer is saved, and lets you try again if it is not.' },
  { icon: 'snapshot', title: 'Use the result', body: 'Read the private Snapshot, then choose a report or discuss Advisory support. Your private result link is created after submission.' }
];

function selectedProductContext(tier: 'essential' | 'comprehensive') {
  const product = COMMERCIAL_CATALOGUE[tier];
  const priceCents = product.priceCents;
  if (priceCents === null) throw new Error('Orderable product price is required.');
  return {
    label: product.label,
    price: `${new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(priceCents / 100)} incl. VAT`
  };
}
export default async function StartAssessmentPage(props: { searchParams?: Promise<EntrySearch> }) {
  const searchParams = await props.searchParams;
  // DR-01: new visitors enter the revised review only where the release switch is on and the review can run here;
  // otherwise they keep the scored assessment. Issued scored records are untouched.
  if (revisedReleaseEffective()) redirect(reviewCampaignEntry(searchParams));
  if (searchParams?.embed === '1') redirect('/score/start');

  const productIntent = parseProductIntent(searchParams?.product);
  const selected = productIntent ? selectedProductContext(productIntent) : null;

  return (
    <FraudReadinessTermsGate>
      <SectionShell className="w-full py-10 md:py-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,36rem)] lg:gap-16 xl:gap-24">
          <div>
            <p className="mk-label">Fraud Readiness Assessment</p>
            <h1 className="mk-display mt-4 max-w-[13ch]">Assess your organisation&rsquo;s fraud readiness.</h1>
            <p className="mk-lede mt-6">A short organisation profile shapes the assessment path, so your Snapshot reflects the control areas that matter to your operating environment.</p>

            <ModelStage model="organisation" turn className="mt-6 aspect-[2/1] sm:mt-8 sm:aspect-[3/2] max-w-[30rem]" />

            <div data-assessment-start="true" className="mt-8 max-w-[38rem]">
              <h2 className="mk-label">What to expect</h2>
              <dl className="mt-3 border-b border-mk-rule">
                {EXPECT.map((item) => (
                  <div key={item.title} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 border-t border-mk-rule py-3">
                    <ObjectIcon name={item.icon} className="!h-20 !w-20" />
                    <div>
                      <dt className="text-[1.0625rem] font-medium">{item.title}</dt>
                      <dd className="mt-1 text-base leading-relaxed text-mk-muted">{item.body}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="lg:pt-2">
            {selected ? (
              <div className="mb-6 border-l-[3px] border-mk-navy bg-mk-field px-6 py-5">
                <p className="text-base font-medium">You selected {selected.label}</p>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-mk-muted">{selected.price}. Completing the Fraud Readiness Assessment is required before your {selected.label} report can be prepared. Nothing is charged now. You confirm and pay after you have seen your Snapshot.</p>
              </div>
            ) : null}
            <Card>
              <CardHeader>
                <CardTitle>Tell us about your organisation</CardTitle>
                <p className="mt-2 text-base leading-relaxed text-mk-muted">Use a work email and the organisation&apos;s registered or trading name. We use this context to tailor the journey.</p>
              </CardHeader>
              <CardContent>
                <AdaptiveStartForm productIntent={productIntent} />
              </CardContent>
            </Card>
          </div>
        </div>
      </SectionShell>
    </FraudReadinessTermsGate>
  );
}
