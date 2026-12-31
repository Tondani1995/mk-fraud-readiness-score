import Link from "next/link";
import Wrapper from "@/components/website/Wrapper";
import { CtaLink } from "@/components/website/primitives/CtaLink";
import { ClosingPanel } from "@/components/website/primitives/ClosingPanel";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { Sheet } from "@/components/website/primitives/Sheet";
import { type MkIconName } from "@/components/ui/MkIcon";
import { ObjectIcon } from "@/components/website/scenes/ObjectIcon";
import { loadPublishedInsights } from "@/lib/website/insights/repository";
import { ENGAGEMENT_EXAMPLES } from "@/lib/website/proof";

export const revalidate = 3600;

type Check = { href: string; label: string };
type Entry = { icon: MkIconName; claim: string; body: string; checks: readonly Check[]; limit: string };

const commitments = [
  {
    title: "We start from exposure",
    body: "Engagements begin with how the organisation actually operates: its customer journeys, supplier relationships, payment processes and the decisions staff make every day. Frameworks are used where they help.",
  },
  {
    title: "We make the position discussable at management level",
    body: "Our output is written for the people who allocate budget and accountability. That means a clear view of exposure, an honest reading of control coverage and a short list of priorities.",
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

export default async function About() {
  const articles = (await loadPublishedInsights()).filter((item) => item.slug?.trim()).slice(0, 2);

  // Each statement about MK, where a reader can examine it, and what that does not show.
  const register: readonly Entry[] = [
    {
      icon: "assess",
      claim: "A defined method",
      body: "Fraud Readiness asks every organisation from one versioned set of questions and scores the answers by fixed rules, so the same answers give the same result.",
      checks: [
        { href: "/fraud-readiness#how-your-result-is-produced", label: "How a result is produced" },
        { href: "/score/start", label: "Try it on your own organisation" },
      ],
      limit: "It works from what an organisation reports. Nothing in the result has been tested by MK.",
    },
    {
      icon: "people",
      claim: "Practitioner-led analysis",
      body: "The practice is led by a fraud risk practitioner whose operational experience spans fraud risk, governance, process design and solution strategy. MK publishes the analysis that comes from that work.",
      checks: articles.map((item) => ({ href: `/insights/${item.slug.trim()}`, label: item.title.replace(/:\s*$/, "") })),
      limit: "Individual credentials are not listed here. Ask for those relevant to your work before you appoint MK.",
    },
    {
      icon: "document",
      claim: "Work that management can use",
      body: "An engagement ends with material the organisation keeps: a prioritised view of exposure, control and governance designs, training and playbooks, or monitoring indicators.",
      checks: [
        { href: "/fraud-readiness", label: "See an example Snapshot" },
        { href: "/offerings", label: "Scopes and starting fees" },
      ],
      limit: ENGAGEMENT_EXAMPLES.length
        ? "Client work is published only with the client’s approval."
        : "Client names and results are published only with the client’s approval, and none are published at present.",
    },
    {
      icon: "network",
      claim: "Risk Intelligence in practice",
      body: "The demonstration shows how connected records, exceptions, evidence and accountable review fit together across three example organisations.",
      checks: [{ href: "/risk-intelligence", label: "Open the demonstration" }],
      limit: "The organisations are fictional and the records are synthetic. A client deployment is scoped and validated separately.",
    },
  ];

  return (
    <Wrapper>
      <main className="bg-white">
        <PageOpening
          id="about-heading"
          label="About MK Fraud Insights"
          icon="organisation"
          title="Specialist fraud risk advice for organisations beyond the banks."
          /* Seven lines on a phone once Poppins has loaded; held from the start so that the button below does not move. */
          intro={<p className="max-[400px]:min-h-[7lh]">MK Fraud Insights is an independent South African fraud strategy and risk advisory practice. We help leadership teams understand where fraud exposure sits, whether their controls genuinely address it and what to prioritise.</p>}
          aside={
            <div className="mk-paper">
              <h2 className="text-[1.375rem] leading-snug">Examine the work first</h2>
              <p className="mt-2 text-base leading-relaxed text-mk-muted">
                Four things we say about MK, each with something you can open now and a plain note of what it does not show.
              </p>
              <ul className="mt-5 border-b border-mk-rule">
                {register.map((entry) => (
                  <li key={entry.claim} className="flex items-baseline justify-between gap-4 border-t border-mk-rule py-3 text-base">
                    <span>{entry.claim}</span>
                    {entry.checks[0] ? (
                      <Link href={entry.checks[0].href} className="shrink-0 font-medium underline underline-offset-4">
                        Open<span className="sr-only">: {entry.checks[0].label}</span>
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          }
        >
          <div className="mt-7 flex flex-wrap gap-3">
            <CtaLink href="/contact" arrow ctaName="speak_to_mk" placement="about_opening">Speak to MK</CtaLink>
          </div>
        </PageOpening>

        <Sheet label="What you can check" icon="recorded" tone="field" labelledBy="about-register-heading">
          <h2 id="about-register-heading" className="mk-heading max-w-[24ch]">What we say about MK, and where to examine it.</h2>
          <div className="mt-8 grid gap-4">
            {register.map((entry) => (
              <article key={entry.claim} className="grid gap-x-8 gap-y-4 border border-mk-rule bg-white p-5 sm:p-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
                <div className="flex gap-5">
                  <ObjectIcon name={entry.icon} className="!h-20 !w-20 max-sm:hidden" />
                  <div>
                    <h3 className="text-xl leading-snug">{entry.claim}</h3>
                    <p className="mt-2 text-base leading-relaxed text-mk-muted">{entry.body}</p>
                  </div>
                </div>
                <dl className="space-y-3 border-mk-rule max-lg:border-t max-lg:pt-4 lg:border-l lg:pl-8">
                  {entry.checks.length ? (
                    <div>
                      <dt className="text-[0.9375rem] font-medium">Examine it</dt>
                      {entry.checks.map((check) => (
                        <dd key={check.href} className="[&+dd]:mt-1.5"><Link href={check.href} className="mk-link">{check.label}</Link></dd>
                      ))}
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-[0.9375rem] font-medium">What it does not show</dt>
                    <dd className="mt-1 text-base leading-relaxed text-mk-muted">{entry.limit}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </Sheet>

        <Sheet label="Why MK exists" icon="organisation" labelledBy="about-origin-heading">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <h2 id="about-origin-heading" className="mk-heading max-w-[15ch]">
              Fraud risk does not stop at financial services.
            </h2>
            <p className="text-lg leading-relaxed text-mk-muted">
              Banks and insurers have spent decades building dedicated fraud functions. Retailers, logistics operators,
              public bodies, manufacturers and fast-growing digital businesses face many of the same threats, often
              through their suppliers, payments and frontline processes, but rarely with a fraud programme designed for
              them. MK works on that gap, from readiness and risk assessments to strategy, controls, training, detection
              and threat intelligence.
            </p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3 lg:gap-12">
            {commitments.map((item) => (
              <article key={item.title} className="border-t border-mk-navy pt-4">
                <h3 className="text-lg font-medium leading-snug">{item.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-mk-muted">{item.body}</p>
              </article>
            ))}
          </div>
        </Sheet>

        <Sheet label="Scope and independence" icon="controls" labelledBy="about-scope-heading">
          <h2 id="about-scope-heading" className="mk-heading max-w-[18ch]">
            The limits of our work are stated upfront.
          </h2>
          <ul className="mt-8 border-b border-mk-rule">
            {scope.map((line) => (
              <li key={line} className="border-t border-mk-rule py-5">
                <p className="max-w-[72ch] text-lg leading-relaxed">{line}</p>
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
