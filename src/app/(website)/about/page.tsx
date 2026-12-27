import Wrapper from "@/components/website/Wrapper";
import { CtaLink } from "@/components/website/primitives/CtaLink";
import { ClosingPanel } from "@/components/website/primitives/ClosingPanel";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { Sheet } from "@/components/website/primitives/Sheet";
import { Scene } from "@/components/website/scenes/Scene";
import { type MkIconName } from "@/components/ui/MkIcon";
import { ObjectIcon } from "@/components/website/scenes/ObjectIcon";

const commitments = [
  {
    title: "We start from exposure, not from a framework",
    body: "Engagements begin with how the organisation actually operates: its customer journeys, supplier relationships, payment processes and the decisions staff make every day. Frameworks are used where they help, never as the starting point.",
  },
  {
    title: "We make the position discussable at management level",
    body: "Our output is written for the people who allocate budget and accountability. That means a clear view of exposure, an honest reading of control coverage and a short list of priorities, rather than a long catalogue of findings.",
  },
  {
    title: "We design for the people who have to run it",
    body: "Controls, escalation routes, training and playbooks are built around existing systems and teams, so they can be operated after MK has left the room.",
  },
];

const scope = [
  "MK is an advisory practice. Where formal investigative or forensic work is required, that work is delivered through specialist investigative partners. MK does not present advisory work as a regulatory audit opinion.",
  "The Fraud Readiness Assessment analyses what an organisation reports. It does not independently test evidence or provide assurance.",
  "We do not promise zero fraud. We help organisations understand and reduce their exposure in a deliberate, prioritised way.",
];

const commitmentScenes = ["assess", "papers", "build"] as const;
const scopeIcons: readonly MkIconName[] = ["organisation", "recorded", "improvement"];

export default function About() {
  return (
    <Wrapper>
      <main className="bg-white">
        <PageOpening
          id="about-heading"
          label="About MK Fraud Insights"
          icon="organisation"
          scene="meeting"
          title="Specialist fraud risk advice for organisations beyond the banks."
          intro="MK Fraud Insights is an independent South African fraud strategy and risk advisory practice. We help leadership teams understand where fraud exposure sits, whether their controls genuinely address it and what to prioritise."
        />

        <Sheet label="Why MK exists" icon="people" labelledBy="about-origin-heading">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <h2 id="about-origin-heading" className="mk-heading max-w-[15ch]">
              Fraud risk does not stop at financial services.
            </h2>
            <div className="space-y-5 text-lg leading-relaxed text-mk-muted">
              <p>
                Banks and insurers have spent decades building dedicated fraud functions. Retailers, logistics
                operators, public bodies, manufacturers and fast-growing digital businesses face many of the same
                threats, often through their suppliers, payments and frontline processes, but rarely with a fraud
                programme designed for them.
              </p>
              <p>
                The practice is led by a fraud risk practitioner whose operational experience spans fraud risk,
                governance, process design and solution strategy. MK applies that experience across fraud readiness and
                risk assessments, fraud strategy and programme design, internal and employee fraud controls, procurement
                and third-party fraud risk, fraud awareness and resilience training, digital and cyber-enabled fraud,
                AI-enabled fraud, detection, monitoring and threat intelligence.
              </p>
            </div>
          </div>
        </Sheet>

        <Sheet label="How we work" icon="governance" tone="field" labelledBy="about-how-heading">
          <h2 id="about-how-heading" className="mk-heading max-w-[18ch]">
            Three commitments that shape every engagement.
          </h2>
          <div className="mt-10 grid gap-5 lg:mt-16">
            {commitments.map((item, index) => (
              <article key={item.title} className="grid items-center gap-6 border border-mk-rule bg-white p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-12 lg:p-10">
                <Scene name={commitmentScenes[index] ?? "papers"} className="h-52 lg:h-64" />
                <div>
                  <h3 className="max-w-[22ch] text-2xl leading-snug lg:text-[1.75rem]">{item.title}</h3>
                  <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-mk-muted">{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </Sheet>

        <Sheet label="Scope and independence" icon="controls" labelledBy="about-scope-heading">
          <h2 id="about-scope-heading" className="mk-heading max-w-[18ch]">
            The limits of our work are stated upfront.
          </h2>
          <ul className="mt-10 border-b border-mk-rule">
            {scope.map((line, index) => (
              <li key={line} className="grid gap-3 border-t border-mk-rule py-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-8">
                <ObjectIcon name={scopeIcons[index] ?? "document"} />
                <p className="max-w-[68ch] text-lg leading-relaxed">{line}</p>
              </li>
            ))}
          </ul>
        </Sheet>

        <ClosingPanel
          id="about-closing-heading"
          title="Talk to MK about your organisation."
          body="Tell us what you are trying to understand or fix, and we will suggest a sensible place to start."
          placement="about_closing"
        >
          <CtaLink href="/contact" variant="primaryOnDark" arrow ctaName="speak_to_mk" placement="about_closing">
            Speak to MK
          </CtaLink>
          <CtaLink href="/services" variant="secondaryOnDark" ctaName="view_services" placement="about_closing">
            View services
          </CtaLink>
        </ClosingPanel>
      </main>
    </Wrapper>
  );
}
