import { MkMark } from "@/components/website/marks/MkMark";
import Link from 'next/link';
import Wrapper from '@/components/website/Wrapper';
import MethodologyTrust from '@/components/website/MethodologyTrust';
import { CtaLink } from '@/components/website/primitives/CtaLink';
import { ClosingPanel } from '@/components/website/primitives/ClosingPanel';
import { PageOpening } from '@/components/website/primitives/PageOpening';
import { Sheet } from '@/components/website/primitives/Sheet';
import { Scene } from '@/components/website/scenes/Scene';
import { type MkIconName } from '@/components/ui/MkIcon';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import {
  AI_FRAUD_EVIDENCE,
  AI_FRAUD_SOURCES,
  AI_FRAUD_VECTORS,
  AI_READINESS_CONDITIONS,
  FRAUD_READINESS_AI_COVERAGE,
  sourceById
} from '@/lib/website/ai-fraud';

/** The business object each method reaches. */
const VECTOR_ICONS: Record<string, MkIconName> = {
  impersonation: 'people',
  'synthetic-identity': 'digital',
  documents: 'document',
  phishing: 'attention',
  'business-impersonation': 'organisation',
  'supplier-payment': 'payment',
  'scaled-campaigns': 'network',
  agentic: 'response'
};
const CONDITION_ICONS: readonly MkIconName[] = ['controls', 'identification', 'detection', 'people', 'response', 'monitor'];

const capabilityResponse = [
  {
    name: 'Assess',
    scene: 'assess',
    href: '/services#assess',
    body: 'Establish where AI-enabled methods could reach your organisation, which decisions currently depend on recognising a person or a document, and where that leaves you exposed.'
  },
  {
    name: 'Build',
    scene: 'build',
    href: '/services#build',
    body: 'Design verification, authorisation and escalation that hold when identity, voice and evidence can be fabricated, and place accountability for those controls with named owners.'
  },
  {
    name: 'Enable',
    scene: 'enable',
    href: '/services#enable',
    body: 'Prepare frontline staff, managers and executives to act on the possibility that what they are seeing or hearing was generated, and to confirm before they commit the organisation.'
  },
  {
    name: 'Monitor',
    scene: 'monitor',
    href: '/services#monitor',
    body: 'Interpret developments in AI-enabled fraud as they occur and translate them into specific changes to your controls, systems, people and customer journeys.'
  }
] as const;

export default function AiFraudReadinessPage() {
  return (
    <Wrapper>
      <main className="bg-white">
        <PageOpening
          id="ai-fraud-heading"
          label="AI-enabled fraud"
          icon="digital"
          scene="likeness"
          title="How prepared is your organisation for AI-enabled fraud?"
          intro={
            <p>
              Fraud has not changed its purpose. What has changed is that a familiar voice, a recognisable face, a
              professional email and a convincing document can all be generated. Controls that quietly depend on a person
              recognising something as genuine are the ones most exposed.
            </p>
          }
        >
          <div className="mt-8 flex flex-wrap gap-3">
            <CtaLink href="/contact" variant="primaryOnDark" arrow ctaName="speak_to_mk_about_ai_fraud" placement="ai_fraud_hero">
                Speak to MK about AI fraud
              </CtaLink>
              <CtaLink href="/fraud-readiness" variant="secondaryOnDark" ctaName="explore_fraud_readiness" placement="ai_fraud_hero">
                Explore Fraud Readiness
              </CtaLink>
          </div>
        </PageOpening>

        <section className="bg-mk-field" aria-label="Published evidence on AI-enabled fraud">
          <div className="mk-frame py-12 lg:py-16">
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {AI_FRAUD_EVIDENCE.map((point) => {
                const source = sourceById(point.sourceId);
                return (
                  <li key={point.figure + point.sourceId} className="border-t border-mk-navy pt-5">
                    <p className="text-[2.75rem] leading-none tabular-nums text-mk-navy">{point.figure}</p>
                    <p className="mt-2 text-base leading-relaxed text-mk-muted">{point.statement}</p>
                    <p className="mt-2 text-xs text-mk-muted">
                      {source.publisher}, {source.published}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <Sheet label="What AI changes" icon="unknown" labelledBy="ai-changes-heading">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <h2 id="ai-changes-heading" className="mk-heading max-w-[16ch] lg:sticky lg:top-32 lg:self-start">
              The familiar signals of trust are weakening.
            </h2>
            <div className="space-y-5 text-base leading-[1.75] text-mk-muted sm:text-lg">
              <p>
                AI-enabled fraud is fraud strengthened by artificial intelligence, used to automate the work, scale it
                across many targets, personalise each attempt, fabricate identities, media and documents, or run parts of
                a campaign with little human involvement, spanning generative techniques that produce convincing content
                and agentic techniques that carry out sequences of actions.
              </p>
              <p>
                Most organisations have built their fraud defences around recognition. A caller sounds like the finance
                director, an invoice looks like the one that arrives every month, a supplier letter carries the right
                logo, an applicant presents documents that appear consistent. Those judgements were reasonable while
                producing a convincing fake took skill, time and money.
              </p>
              <p>
                Generative tools have removed that cost. Voice, video, correspondence and supporting documents can now be
                produced quickly, cheaply and at a quality that a trained person cannot reliably distinguish, and the same
                tooling personalises each attempt using information that is already public. INTERPOL describes this as the
                industrialisation of fraud, and reports AI-enhanced fraud as substantially more profitable for criminals
                than traditional methods.
              </p>
              <p>
                The practical consequence for management is narrow and serious. Any control whose strength rests on
                someone recognising a person, a voice or a document has quietly weakened, and it has weakened without any
                change to your systems, your policies or your risk register.
              </p>
            </div>
          </div>
        </Sheet>

        <Sheet label="Where it shows up" icon="network" tone="field" labelledBy="ai-vectors-heading">
          <h2 id="ai-vectors-heading" className="mk-heading max-w-[20ch]">
            The methods that reach ordinary business processes.
          </h2>
          <p className="mk-lede mt-6">
            These are not exotic scenarios. Each one lands in a process most organisations already run, usually where
                a person is expected to make a judgement quickly.
          </p>
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:mt-14">
            {AI_FRAUD_VECTORS.map((vector) => (
              <li key={vector.id} className="flex flex-col border border-mk-rule bg-white p-6 lg:p-8">
                <ObjectIcon name={VECTOR_ICONS[vector.id] ?? 'document'} />
                <h3 className="mt-4 text-2xl leading-snug">{vector.name}</h3>
                <p className="mt-3 flex-1 text-base leading-relaxed text-mk-muted">{vector.description}</p>
                <p className="mt-5 border-t border-mk-rule pt-4 text-base leading-relaxed">
                  <span className="mk-label block">Typically lands in</span> {vector.whereItLands}
                </p>
              </li>
            ))}
          </ul>
        </Sheet>

        <Sheet label="Where it belongs" icon="governance" labelledBy="ai-governance-heading">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <h2 id="ai-governance-heading" className="mk-heading max-w-[16ch] lg:sticky lg:top-32 lg:self-start">
              A governance and control-design problem, not only a cybersecurity one.
            </h2>
            <div className="space-y-5 text-base leading-[1.75] text-mk-muted sm:text-lg">
              <p>
                It is tempting to hand AI-enabled fraud to the security function, because the tooling is technical. That
                reading misplaces the risk. In most of these cases nothing is hacked. An authorised person is persuaded to
                do something they are entitled to do: release a payment, change banking details, approve an account, accept
                a document as proof.
              </p>
              <p>
                Detection technology has its place, and the market is moving: in the ACFE and SAS benchmarking study a
                quarter of organisations now use AI or machine learning in their anti-fraud programmes. Tools alone do not
                decide the outcome. The decisions that matter are governance decisions. Which actions require verification
                that cannot be satisfied by a convincing voice or document? Who is allowed to authorise an exception, and
                on what evidence? How does a junior employee challenge an instruction from someone senior without career
                risk? Who owns the question of what a new fraud method means for this organisation?
              </p>
              <p>
                Those are management questions, and they sit inside the fraud programme rather than inside the security
                stack.
              </p>
            </div>
          </div>
        </Sheet>

        <Sheet label="What readiness looks like" icon="recorded" tone="field" labelledBy="ai-readiness-heading">
          <h2 id="ai-readiness-heading" className="mk-heading max-w-[18ch]">
            Six conditions a ready organisation can demonstrate.
          </h2>
          <ul className="mt-10 grid gap-x-12 lg:mt-14 lg:grid-cols-2">
            {AI_READINESS_CONDITIONS.map((condition, index) => (
              <li key={condition.title} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-5 border-t border-mk-rule py-6">
                <ObjectIcon name={CONDITION_ICONS[index] ?? 'document'} />
                <div>
                  <h3 className="text-xl leading-snug">{condition.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-mk-muted">{condition.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </Sheet>

        <Sheet label="How MK helps" icon="organisation" labelledBy="ai-mk-heading">
          <h2 id="ai-mk-heading" className="mk-heading max-w-[20ch]">
            AI-enabled fraud runs through the same four capabilities.
          </h2>
          <p className="mk-lede mt-6">
            MK does not treat this as a separate practice. It is an evolving fraud-risk vector, addressed through the
                way MK already works.
          </p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-14">
            {capabilityResponse.map((item) => (
              <li key={item.name}>
                <Link href={item.href} className="mk-row flex h-full flex-col border border-mk-rule bg-white p-6 lg:p-8">
                  <Scene name={item.scene} className="h-44 lg:h-52" />
                  <h3 className="mt-6 text-[1.75rem] leading-tight">{item.name}</h3>
                  <p className="mt-3 flex-1 text-base leading-relaxed text-mk-muted">{item.body}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-base font-medium">
                    About {item.name.toLowerCase()}
                    <MkMark name="arrow" className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Sheet>

        <Sheet label="Where Fraud Readiness fits" icon="snapshot" tone="field" labelledBy="ai-instrument-heading">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 id="ai-instrument-heading" className="mk-heading max-w-[14ch]">
                What the assessment covers today.
              </h2>
              <p className="mk-lede mt-6">
                We would rather be precise about this than imply more than the instrument currently does.
              </p>
            </div>
            <div>
              <p className="text-base leading-relaxed text-mk-muted">
                The Fraud Readiness Assessment examines the control environment that AI-enabled fraud has to pass through.
                Its digital and identity domain covers:
              </p>
              <ul className="mt-5 border-b border-mk-rule">
                {FRAUD_READINESS_AI_COVERAGE.coveredToday.map((item) => (
                  <li key={item} className="border-t border-mk-rule py-3.5 text-base leading-relaxed">{item}</li>
                ))}
              </ul>
              {!FRAUD_READINESS_AI_COVERAGE.explicitAiQuestions ? (
                <p className="mt-5 border border-mk-rule bg-white p-5 text-base leading-relaxed text-mk-muted">
                  The current questionnaire does not yet ask about deepfakes, voice cloning or synthetic identities by
                  name, so it should not be read as a comprehensive test of those specific exposures.{' '}
                  {FRAUD_READINESS_AI_COVERAGE.plannedExpansion} AI-specific exposure is examined directly in an advisory
                  engagement in the meantime.
                </p>
              ) : null}
              <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
                <CtaLink href="/fraud-readiness" variant="primary" arrow ctaName="explore_fraud_readiness" placement="ai_fraud_instrument">
                  Explore Fraud Readiness
                </CtaLink>
                <CtaLink href="/score/start" variant="secondary" ctaName="assess_core_fraud_readiness" placement="ai_fraud_instrument">
                  Assess your core fraud readiness
                </CtaLink>
              </div>
            </div>
          </div>
        </Sheet>

        <MethodologyTrust tone="dark" />

        <Sheet label="Sources" icon="document" labelledBy="ai-sources-heading">
          <h2 id="ai-sources-heading" className="mk-heading">
            Sources
          </h2>
            <ul className="mt-8 divide-y divide-mk-rule border-y border-mk-rule">
              {AI_FRAUD_SOURCES.map((source) => (
                <li key={source.id}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-12 items-start justify-between gap-4 py-3 text-base leading-relaxed text-mk-navy hover:text-mk-accent"
                  >
                    <span>
                      <span className="font-medium">{source.publisher}</span>, {source.title}, {source.published}
                    </span>
                    <MkMark name="arrowOut" className="mt-1 h-4 w-4 shrink-0 group-hover:text-mk-accent" />
                  </a>
                </li>
              ))}
            </ul>
        </Sheet>

        <ClosingPanel
          id="ai-closing-heading"
          title="Test whether your controls still hold."
          body="Speak to MK about the AI-enabled exposure specific to your organisation, or use the Fraud Readiness Assessment to understand your core fraud readiness first."
          placement="ai_fraud_closing"
        >
          <CtaLink href="/contact" variant="primaryOnDark" arrow ctaName="speak_to_mk_about_ai_fraud" placement="ai_fraud_closing">
                  Speak to MK about AI fraud
                </CtaLink>
                <CtaLink href="/score/start" variant="secondaryOnDark" ctaName="assess_core_fraud_readiness" placement="ai_fraud_closing">
                  Assess your core fraud readiness
                </CtaLink>
        </ClosingPanel>
      </main>
    </Wrapper>
  );
}
