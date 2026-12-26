'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { MkMark } from '@/components/website/marks/MkMark';
import styles from './TermsGate.module.css';
import {
  FRAUD_READINESS_TERMS_PATH,
  FRAUD_READINESS_TERMS_VERSION,
  PRIVACY_NOTICE_PATH,
  PRIVACY_NOTICE_VERSION,
  REQUIRED_ACKNOWLEDGEMENTS,
  TERMS_SUMMARY_POINTS
} from '@/lib/legal/fraud-readiness-terms';

/**
 * Click-wrap acceptance gate for a NEW assessment.
 *
 * Three properties this component has to hold, in order of importance:
 *
 *  1. It is not the security boundary. Acceptance is enforced by the start API and by a database
 *     trigger; this dialog exists so the customer is actually shown what they are accepting. A
 *     customer who defeats it client-side still cannot create an assessment.
 *  2. Acceptance is affirmative and unbundled. Two separate checkboxes, both required, neither
 *     pre-ticked, and the optional research consent stays on the form below where it can be
 *     declined without consequence.
 *  3. The form underneath is genuinely inert until acceptance; `inert` removes it from the tab
 *     order and from the accessibility tree, so a keyboard or screen-reader user cannot reach a
 *     field that a sighted user cannot reach either.
 *
 * Focus handling, Escape, scroll locking and the focus trap are the dialog element's own: a
 * modal `<dialog>` traps focus natively, which is more reliable than re-implementing it. Escape
 * is cancelled because dismissing this gate would leave the customer on a form they cannot use.
 */
export function FraudReadinessTermsGate({ children }: { children: ReactNode }) {
  const [accepted, setAccepted] = useState(false);
  const [termsChecked, setTermsChecked] = useState(false);
  const [privacyChecked, setPrivacyChecked] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const gatedRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const summaryEndRef = useRef<HTMLDivElement>(null);
  const [moreBelow, setMoreBelow] = useState(false);
  const headingId = useId();
  const descriptionId = useId();
  const validationId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (accepted) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) {
      dialog.showModal();
      // Land on the heading rather than on the scrollable summary. Without this the browser
      // focuses the first focusable descendant, which is the scroll region, and the customer
      // arrives at a focus ring drawn around a block of text they have not interacted with.
      headingRef.current?.focus();
    }
    const cancel = (event: Event) => event.preventDefault();
    dialog.addEventListener('cancel', cancel);
    return () => dialog.removeEventListener('cancel', cancel);
  }, [accepted]);

  // Presentation only: shows the cue until the end of the summary has been in view. It never
  // affects the acknowledgements or whether they can be given.
  useEffect(() => {
    const end = summaryEndRef.current;
    if (accepted || !end || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setMoreBelow(!entry.isIntersecting));
    observer.observe(end);
    return () => observer.disconnect();
  }, [accepted]);

  /**
   * `inert` is applied imperatively rather than as a JSX prop: this React version does not type it,
   * and the attribute, not a class, is what removes the subtree from the tab order and the
   * accessibility tree.
   */
  useEffect(() => {
    const gated = gatedRef.current;
    if (!gated) return;
    if (accepted) gated.removeAttribute('inert');
    else gated.setAttribute('inert', '');
  }, [accepted]);

  const bothChecked = termsChecked && privacyChecked;

  function acceptAndContinue() {
    if (!bothChecked) {
      setShowValidation(true);
      return;
    }
    setAccepted(true);
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        aria-describedby={descriptionId}
        data-fraud-readiness-terms-gate="true"
        className="m-auto w-[min(48rem,calc(100vw-2rem))] overflow-hidden rounded-panel border-0 bg-white p-0 text-mk-navy focus:outline-none backdrop:bg-mk-navy/85"
      >
        {/* Where there is room, the acknowledgements stay in view and only the summary scrolls. On a
            phone or a short window that would leave the summary a line or two, so the whole dialog
            becomes one scroll: documents, summary, then acknowledgements, in reading order. The
            summary region stays focusable in both, and its cue says when there is more to read. */}
        <div className={styles.scroller}>
          <div ref={headingRef} tabIndex={-1} className="shrink-0 border-b border-mk-rule px-6 py-6 focus:outline-none sm:px-10 sm:pt-9">
            <p className="mk-label">
              Before you begin
            </p>
            <h2 id={headingId} className="mt-2 text-2xl !font-normal leading-tight sm:text-[2rem]">
              Fraud Readiness Terms
            </h2>
            <p id={descriptionId} className="mt-3 text-[0.9375rem] leading-relaxed text-mk-muted">
              These terms govern the Fraud Readiness Assessment and any report prepared from it.
              This is a summary. Please read the full documents before accepting.
            </p>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-mk-muted">
              <Link
                href={FRAUD_READINESS_TERMS_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 font-medium text-mk-navy underline underline-offset-4"
              >
                Fraud Readiness Assessment Terms
              </Link>{' '}
              and{' '}
              <Link
                href={PRIVACY_NOTICE_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 font-medium text-mk-navy underline underline-offset-4"
              >
                Privacy Notice
              </Link>{' '}
              open in a new tab, so you do not lose this page.
            </p>
          </div>

          {/* Focusable so the summary can be scrolled from the keyboard. The default UA outline is
              replaced with the brand ring, and only for keyboard focus: the dialog focuses this
              region programmatically on open, and a blue ring on arrival reads as an error. */}
          <div
            tabIndex={0}
            role="region"
            aria-label="Summary of the Fraud Readiness Terms"
            className={`${styles.summary} px-6 pt-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-mk-navy sm:px-10`}
          >
            <ul className="space-y-3">
              {TERMS_SUMMARY_POINTS.map((point) => (
                <li key={point} className="flex gap-4 text-base leading-relaxed">
                  <span aria-hidden="true" className="mt-[0.65rem] h-1.5 w-1.5 shrink-0 rounded-full bg-mk-navy" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div ref={summaryEndRef} aria-hidden="true" className="h-px" />
            <p aria-hidden="true" data-more={moreBelow ? 'true' : undefined} className={styles.cue}>
              Summary continues below
              <MkMark name="arrow" className="h-4 w-4 rotate-90" />
            </p>
          </div>

          <div className="shrink-0 border-t border-mk-rule bg-mk-field px-6 py-6 sm:px-10 sm:pb-8">
            <div className="space-y-3.5">
              <label className="flex cursor-pointer items-start gap-4 text-[0.9375rem] leading-relaxed">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={termsChecked}
                  onChange={(event) => setTermsChecked(event.target.checked)}
                  aria-describedby={showValidation && !bothChecked ? validationId : undefined}
                  className="mt-0.5 h-5 w-5 shrink-0"
                />
                <span>{REQUIRED_ACKNOWLEDGEMENTS[0].label}</span>
              </label>
              <label className="flex cursor-pointer items-start gap-4 text-[0.9375rem] leading-relaxed">
                <input
                  type="checkbox"
                  name="acceptPrivacy"
                  checked={privacyChecked}
                  onChange={(event) => setPrivacyChecked(event.target.checked)}
                  aria-describedby={showValidation && !bothChecked ? validationId : undefined}
                  className="mt-0.5 h-5 w-5 shrink-0"
                />
                <span>{REQUIRED_ACKNOWLEDGEMENTS[1].label}</span>
              </label>
            </div>

            {showValidation && !bothChecked ? (
              <p id={validationId} role="alert" className="mt-4 text-[0.9375rem] font-medium leading-relaxed text-mk-danger">
                Please confirm both acknowledgements to continue.
              </p>
            ) : null}

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={acceptAndContinue}
                aria-disabled={!bothChecked}
                className="mk-action w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-50 sm:w-auto"
              >
                Accept and continue
              </button>
              <Link
                href="/"
                className="mk-link justify-center sm:px-4"
              >
                Return to MK Fraud Insights
              </Link>
            </div>

            <p className="mt-4 text-[0.8125rem] leading-relaxed text-mk-muted">
              Terms version {FRAUD_READINESS_TERMS_VERSION} · Privacy Notice version{' '}
              {PRIVACY_NOTICE_VERSION}
            </p>
          </div>
        </div>
      </dialog>

      <div
        ref={gatedRef}
        data-terms-accepted={accepted ? 'true' : 'false'}
        className={accepted ? undefined : 'pointer-events-none select-none opacity-45'}
      >
        {children}
      </div>
    </>
  );
}
