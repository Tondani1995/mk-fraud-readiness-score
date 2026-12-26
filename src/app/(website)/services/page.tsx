import Link from 'next/link';
import Wrapper from '@/components/website/Wrapper';
import CapabilityDetail from '@/components/website/Services/CapabilityDetail';
import { CapabilityDirectory } from '@/components/website/Services/CapabilityDirectory';
import ServicesHero from '@/components/website/Services/ServicesHero';
import { ClosingPanel } from '@/components/website/primitives/ClosingPanel';
import { Sheet } from '@/components/website/primitives/Sheet';
import { CAPABILITIES } from '@/lib/website/capabilities';

export default function ServicesPage() {
  return (
    <Wrapper>
      <main className="bg-white">
        <ServicesHero />
        <CapabilityDirectory>
          {CAPABILITIES.map((capability) => (
            <CapabilityDetail key={capability.id} capability={capability} />
          ))}
        </CapabilityDirectory>

        <Sheet id="investigation-support" label="Investigation support" icon="identification" tone="field" labelledBy="investigation-support-heading">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <h2 id="investigation-support-heading" className="mk-heading max-w-[14ch]">
              When the work moves beyond advisory.
            </h2>
            <div className="space-y-4 text-[1.0625rem] leading-[1.7] text-mk-muted">
              <p>
                MK can help frame the fraud problem, preserve the management view of what is known, identify the control questions that need to be answered and support the organisation&apos;s response.
              </p>
              <p>
                Where formal investigative or forensic work is required, that work is delivered through specialist investigative partners. This keeps the scope clear: MK remains the fraud strategy and risk adviser while the formal investigation is carried out by the appropriately qualified specialist.
              </p>
              <p>
                Looking for sector context?{' '}
                <Link href="/industries" className="font-medium text-mk-navy underline underline-offset-4">
                  See how fraud exposure differs by industry
                </Link>
              </p>
            </div>
          </div>
        </Sheet>

        <ClosingPanel
          id="services-next-heading"
          title="Not sure which capability fits?"
          body="You do not need to begin with Fraud Readiness. Describe the problem in front of you, whether that is training, internal fraud, supplier risk, digital or cyber-enabled fraud, AI-enabled fraud, controls, monitoring or something broader, and MK can suggest the sensible point of entry."
          placement="services_closing"
        />
      </main>
    </Wrapper>
  );
}
