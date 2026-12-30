import { notFound } from 'next/navigation';
import { reviewCustomerExperience, reviewEngineBuild, reviewHarnessStatus } from '@/lib/readiness-review/harness';
import { reviewStoreKind } from '@/lib/readiness-review/database-config';
import { MkIcon } from '@/components/ui/MkIcon';
import { readinessFacts } from '@/lib/website/readiness-facts';
import { ReviewStartForm } from '@/components/readiness-review/ReviewStartForm';

export const dynamic = 'force-dynamic';
export function generateMetadata() {
  return { title: reviewCustomerExperience() ? 'Start your Fraud Readiness review' : 'Start a fictional review' };
}

export default function ReviewStartPage() {
  if (!reviewHarnessStatus().enabled) notFound();
  // Copy follows the build a new session will use: build 1.6 runs in stages with no screen limit; build 1.5 keeps its 95.
  const staged = reviewEngineBuild() === '1.6';
  const database = reviewStoreKind() === 'database';
  const production = reviewCustomerExperience();
  if (production) {
    return (
      <article className="assessment-session-entry review-start-spatial" data-review-start>
        <section className="review-start-intro">
          <p className="mk-label">Fraud Readiness Assessment</p>
          <h1 className="mk-heading mt-3">Assess your organisation&rsquo;s fraud readiness</h1>
          <p className="mk-lede mt-4 max-w-[56ch]">
            Answer each question as things stand in your organisation today. Most reviews are estimated to take about 20 minutes, and
            you can stop and return to the answers already saved.
          </p>
        </section>
        <section className="review-start-card mk-paper !p-5 sm:!p-9" aria-labelledby="review-start-form-title">
          <h2 id="review-start-form-title" className="text-[1.625rem] !font-normal leading-tight">Tell us about your organisation</h2>
          <p className="mt-2 text-base leading-relaxed text-mk-muted">
            There is no account or password. Your name, work email and organisation identify whose result this is, so the assessment is not anonymous.
          </p>
          <ReviewStartForm production />
        </section>
        <section className="review-start-facts" aria-labelledby="review-start-facts-title">
          <h2 id="review-start-facts-title" className="text-lg font-medium">Before you start</h2>
          <dl className="mt-3 border-b border-mk-rule">
            {readinessFacts('use', 'output', 'time', 'basis').map((fact) => (
              <div key={fact.id} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-4 border-t border-mk-rule py-4">
                <MkIcon name={fact.icon} className="!h-7 !w-7 row-span-2" />
                <dt className="text-base font-medium">{fact.term}</dt>
                <dd className="text-base leading-relaxed text-mk-muted">{fact.detail}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-base leading-relaxed text-mk-muted">Keep the link of the page that opens. It is how you return to your answers and your result.</p>
        </section>
      </article>
    );
  }
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6" data-review-start>
      <p className="clarity-eyebrow">Fraud Readiness review</p>
      <h1 className="mt-3 text-3xl font-semibold text-mk-ink">How the review works</h1>
      <div className="mt-6 space-y-4 text-base leading-7 text-mk-ink">
        <p>
          {staged
            ? 'The review has two parts. In the first, one person answers for the organisation in an interview that runs in stages: a core stage of the confirmations every assessment needs, then a breadth stage of the rest that apply. It can be stopped and resumed, and an area can be handed to the function that owns it. Where that person does not know an answer, the question goes to the function that would know.'
            : 'The review has two stages. In the first, one person answers for the organisation in an interview of at most 95 screens. The interview establishes which fraud exposures apply and asks directly about the controls that matter most for them. Where that person does not know an answer, the question goes to the function that would know.'}
        </p>
        <p>
          {staged
            ? 'The first part ends with a Snapshot. It carries the MK Fraud Readiness score on the answers so far, and lists the gaps the organisation reported, the questions waiting for an owner and the material scenarios not yet established. It makes no prediction about controls that were not asked.'
            : 'The first stage ends with a Snapshot. It carries the MK Fraud Readiness score on the answers so far, and lists the gaps the organisation reported, the questions waiting for an owner and the material scenarios that are still open. It makes no prediction about controls that were not asked.'}
        </p>
        <p>
          {staged
            ? 'In the second part, accountable functions answer their own questions on their own pages, and management sees what needs an answer or remediation and who acts next.'
            : 'In the second stage, accountable functions answer their own questions outside the 95-screen limit, and management sees what needs an answer or remediation and who acts next.'}{' '}
          The assessment is complete when the interview is completed and its outstanding information is answered; anything declined, unanswered or not known stays listed as outstanding.
          A paid report can be requested once complete answers cover at least half of the fraud scenarios that apply; anything still outstanding is shown in it and left out of the score. Evidence review is not part of the assessment; it is a separate Advisory service.
        </p>
      </div>
      <h2 className="mt-10 text-xl font-semibold text-mk-ink">{production ? 'Start your review' : 'Start a fictional review'}</h2>
      <p className="mt-2 text-sm leading-6 text-mk-muted">
        {production
          ? 'Enter your organisation\u2019s name to begin. You receive private links for each person involved; keep them safe, because anyone with a link can act in that role.'
          : database
            ? 'This candidate runs on a restricted test deployment with an isolated test database, for MK\u2019s inspection. Use an invented organisation and invented answers only.'
            : 'This candidate runs on a fictional local harness for MK\u2019s inspection. Use an invented organisation and invented answers only.'}
      </p>
      <ReviewStartForm production={production} />
    </article>
  );
}
