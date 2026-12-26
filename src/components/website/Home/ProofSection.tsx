import { MkMark } from "@/components/website/marks/MkMark";
import Image from 'next/image';
import Link from 'next/link';
import { Sheet } from '@/components/website/primitives/Sheet';
import type { WebsiteInsight } from '@/lib/website/insights/repository';
import {
  APPROVED_ASSOCIATIONS,
  APPROVED_CLIENT_LOGOS,
  ENGAGEMENT_EXAMPLES
} from '@/lib/website/proof';

const evidence = [
  {
    title: 'Practitioner-led',
    body:
      'Engagements are led by a fraud risk practitioner whose operational experience spans fraud risk, governance, process design and solution strategy. The Fraud Readiness Assessment is built from the same operational fraud experience and practitioner insight.'
  },
  {
    title: 'A method you can examine first',
    body:
      'The Fraud Readiness Assessment is live and free to complete, so leadership can see how MK frames fraud readiness before deciding whether to engage further.',
    link: { href: '/fraud-readiness', label: 'How the assessment works' }
  },
  {
    title: 'Published thinking',
    body:
      'MK publishes analysis of the fraud patterns affecting South African organisations, from procurement and tax refund fraud to the criminal services behind modern scams.'
  }
];

export default function ProofSection({ insights }: { insights: WebsiteInsight[] }) {
  const recent = insights.filter((insight) => insight.slug?.trim()).slice(0, 3);

  return (
    <Sheet label="Why MK" icon="recorded" labelledBy="home-proof-heading">
        <h2 id="home-proof-heading" className="mk-heading max-w-[18ch]">
          What stands behind MK’s advice.
        </h2>

        {APPROVED_CLIENT_LOGOS.length > 0 ? (
          <div className="mt-10">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-mk-muted">Organisations MK has worked with</p>
            <ul className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-6">
              {APPROVED_CLIENT_LOGOS.map((logo) => (
                <li key={logo.name}>
                  <Image src={logo.src} alt={logo.name} width={logo.width} height={logo.height} className="h-8 w-auto opacity-80 grayscale" />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-10 grid gap-x-12 gap-y-10 lg:mt-16 lg:grid-cols-3">
          {evidence.map((item) => (
            <article key={item.title} className="border-t border-mk-navy pt-5">
              <h3 className="text-xl text-mk-navy">{item.title}</h3>
              <p className="mt-3 text-base leading-[1.7] text-mk-muted">{item.body}</p>
              {item.link ? (
                <Link href={item.link.href} className="mk-link mt-2">
                  {item.link.label} <MkMark name="arrow" className="h-4 w-4" />
                </Link>
              ) : null}
              {item.title === 'Published thinking' && recent.length > 0 ? (
                <ul className="mt-4 divide-y divide-mk-line border-y border-mk-line">
                  {recent.map((insight) => (
                    <li key={insight.slug}>
                      <Link
                        href={`/insights/${insight.slug.trim()}`}
                        className="group flex min-h-12 items-start justify-between gap-3 py-3 text-sm font-medium leading-6 text-mk-navy hover:text-mk-accent"
                      >
                        <span>{insight.title.replace(/:\s*$/, '')}</span>
                        <MkMark name="arrowOut" className="mt-1 h-4 w-4 shrink-0 text-mk-muted group-hover:text-mk-accent" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))}
        </div>

        {ENGAGEMENT_EXAMPLES.length > 0 ? (
          <div className="mt-14">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-mk-muted">Selected engagements</h3>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {ENGAGEMENT_EXAMPLES.map((example) => (
                <article key={`${example.client}-${example.challenge}`} className="rounded-brand border border-mk-line p-6">
                  <p className="text-sm font-semibold text-mk-accent">{example.client}</p>
                  <dl className="mt-4 space-y-3 text-sm leading-6 text-mk-muted">
                    <div><dt className="font-semibold text-mk-navy">Challenge</dt><dd>{example.challenge}</dd></div>
                    <div><dt className="font-semibold text-mk-navy">What MK did</dt><dd>{example.work}</dd></div>
                    <div><dt className="font-semibold text-mk-navy">Outcome</dt><dd>{example.outcome}</dd></div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {APPROVED_ASSOCIATIONS.length > 0 ? (
          <ul className="mt-12 flex flex-wrap gap-3">
            {APPROVED_ASSOCIATIONS.map((association) => (
              <li key={association.name} className="rounded-brand border border-mk-line px-4 py-2 text-sm text-mk-muted">
                <span className="font-semibold text-mk-navy">{association.name}</span> {association.description}
              </li>
            ))}
          </ul>
        ) : null}
    </Sheet>
  );
}
