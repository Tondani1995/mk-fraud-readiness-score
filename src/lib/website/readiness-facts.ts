import type { MkIconName } from '@/components/ui/MkIcon';
import { readinessTrack } from './readiness-track';

/**
 * What a person needs to know before starting the assessment, stated once for the homepage, the Fraud Readiness page
 * and the start page. Each line describes what the product does today; the code behind it is named beside the line, so
 * a change there is a change here.
 */
export type ReadinessFact = { id: 'cost' | 'time' | 'identity' | 'use' | 'output' | 'basis'; icon: MkIconName; term: string; short: string; detail: string };

const review = readinessTrack() === 'review';

/** An estimate, never a measured completion time: progress.ts allows about 105 questions at ten seconds each. */
export const READINESS_TIME = 'About 20 minutes, estimated';

export const READINESS_FACTS: readonly ReadinessFact[] = [
  ...(review
    ? [{
        id: 'time' as const,
        icon: 'clock' as const,
        term: READINESS_TIME,
        short: 'One person answers for the organisation, and can return to the answers already saved.',
        // useReviewAction.ts: the next question opens only on a confirmed save; a failed save keeps the question open and is retried under the same reference.
        detail: 'The estimate allows about ten seconds for each of roughly 105 questions. More questions apply to some organisations, so yours may take longer. One person answers for the organisation, and “I don’t know” is accepted. The next question opens once an answer is saved. If a save fails, the same question stays open so you can try again. Saved answers are there when you return through your private link.'
      }]
    : []),
  {
    id: 'identity',
    icon: 'people',
    term: 'No account, but not anonymous',
    short: 'You give your name, work email and organisation. There is no password to create.',
    // contacts.ts validateContact; ReviewStartForm and AdaptiveStartForm.
    detail: 'There is no password or account to create. You do give your name, work email and organisation, because the result describes a real organisation and MK needs to know whose it is.'
  },
  {
    id: 'use',
    icon: 'privateLink',
    term: 'Who sees it',
    short: 'Your result opens through a private link. MK can see it and treats it as confidential.',
    // review-notifications.ts (started, completed, stalled; no answers and no link); score/admin/reviews; terms 4.1.
    detail: 'Anyone holding your private link can open the assessment and its result, so share it with care. MK can see both and treats them as confidential. MK is notified, with your contact details, when an assessment starts, finishes or is left unfinished.'
  },
  {
    id: 'output',
    icon: 'snapshot',
    term: 'A Snapshot when you finish',
    short: 'The gaps your answers report, the questions still open and a score where enough answers are known, once your last answer is saved.',
    detail: review
      ? 'Once your last answer is saved and the assessment is complete, your Fraud Readiness Snapshot is ready to open. It gives the gaps you reported by area, the questions still open and, where enough answers are known to calculate one, your MK Fraud Readiness score.'
      : 'Once your assessment has been submitted successfully, your Fraud Readiness Snapshot is ready to open. It gives your position, the areas that look stronger and the gaps that need attention.'
  },
  {
    id: 'cost',
    icon: 'payment',
    term: 'Free',
    short: 'The assessment and Snapshot cost nothing. Reports are optional.',
    detail: 'The assessment and its Snapshot are free. A paid report or an Advisory engagement is a separate decision that you make after reading the result.'
  },
  {
    id: 'basis',
    icon: 'identification',
    term: 'Based on your answers',
    short: 'No documents or customer records are asked for, and nothing is tested.',
    detail: 'No documents, customer records or transaction data are asked for. The result describes what you reported, and MK has not tested it. Evidence is examined only in an Advisory engagement.'
  }
];

export const readinessFacts = (...ids: ReadinessFact['id'][]) =>
  ids.map((id) => READINESS_FACTS.find((fact) => fact.id === id)).filter((fact): fact is ReadinessFact => Boolean(fact));
