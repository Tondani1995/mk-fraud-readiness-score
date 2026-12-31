'use client';

import { useEffect, useRef, useState } from 'react';
import { consentedReviewCampaignContent } from '@/lib/website/assessment-entry-campaign';

/** Fictional confirmation in every test environment; organisation name and terms acceptance for a real organisation. */
export function ReviewStartForm({ production = false }: { production?: boolean } = {}) {
  const [label, setLabel] = useState('');
  const [contact, setContact] = useState({ fullName: '', email: '', roleTitle: '' });
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const problem = useRef<HTMLDivElement | null>(null);
  useEffect(() => { if (error) problem.current?.focus(); }, [error]);
  return (
    <form
      className="mt-7"
      data-review-start-form
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        if (!confirmed) {
          setError(production ? 'Accept the assessment terms and privacy notice to start.' : 'Confirm that the organisation is fictional before starting.');
          return;
        }
        setBusy(true);
        try {
          let campaignContent: string | null = null;
          if (production) {
            try { campaignContent = consentedReviewCampaignContent(window.location.search, window.localStorage); } catch { /* consent/storage unavailable */ }
          }
          const res = await fetch('/review/api/sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(production ? { organisationLabel: label, termsAccepted: true, contact, ...(campaignContent ? { campaignContent } : {}) } : { organisationLabel: label, fictionalConfirmed: true })
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.message ?? 'The session could not be created.');
          // A full page load: the role link never enters a document that was running analytics. A real organisation goes
          // straight into the interview (one person, start to finish); the test environments keep the session links page.
          window.location.assign(`/review/s/${production ? json.respondent : json.links}`);
        } catch (e) {
          setBusy(false);
          // The browser's own wording for a lost connection means nothing to a customer; only MK's messages are passed on.
          setError(e instanceof Error && e.name === 'Error' ? e.message : 'The assessment could not be opened. Check the connection and try again.');
        }
      }}
    >
      {production && (
        <div className="mb-5 grid gap-5 sm:grid-cols-2">
          <label className="block text-[0.9375rem] font-medium">
            Full name
            <input name="fullName" autoComplete="name" required maxLength={120} className="mt-2 block min-h-[3.25rem] w-full border border-mk-muted bg-white px-4 py-2.5 text-base font-normal text-mk-navy hover:border-mk-navy" value={contact.fullName} onChange={(e) => setContact({ ...contact, fullName: e.target.value })} />
          </label>
          <label className="block text-[0.9375rem] font-medium">
            Work email
            <input name="email" type="email" autoComplete="email" required maxLength={254} className="mt-2 block min-h-[3.25rem] w-full border border-mk-muted bg-white px-4 py-2.5 text-base font-normal text-mk-navy hover:border-mk-navy" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
          </label>
        </div>
      )}
      <label className="block text-[0.9375rem] font-medium" htmlFor="review-org">
        {production ? 'Organisation name' : 'Name for the fictional organisation'}
      </label>
      <input
        id="review-org"
        className="mt-2 block min-h-[3.25rem] w-full border border-mk-muted bg-white px-4 py-2.5 text-base font-normal text-mk-navy hover:border-mk-navy"
        maxLength={80}
        autoComplete={production ? 'organization' : 'off'}
        placeholder={production ? 'Registered or trading name' : 'For example: Fictional Retail Group'}
        value={label}
        onChange={(e) => setLabel(e.target.value)}
      />
      {production && (
        <label className="mt-5 block text-[0.9375rem] font-medium">
          Role <span className="font-normal text-mk-muted">(optional)</span>
          <input name="roleTitle" autoComplete="organization-title" maxLength={120} className="mt-2 block min-h-[3.25rem] w-full border border-mk-muted bg-white px-4 py-2.5 text-base font-normal text-mk-navy hover:border-mk-navy" value={contact.roleTitle} onChange={(e) => setContact({ ...contact, roleTitle: e.target.value })} />
        </label>
      )}
      {production && (
        <p className="mt-6 text-base leading-relaxed text-mk-muted">
          MK can see your assessment and its result, and is told when it starts, finishes or is left unfinished.
        </p>
      )}
      <label className="mt-6 flex items-start gap-3 border-t border-mk-rule pt-6 text-base leading-relaxed">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#001030]" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
        {production
          ? <span>I accept the <a className="font-medium text-mk-navy underline underline-offset-4" href="/fraud-readiness-assessment-terms" target="_blank" rel="noreferrer">Fraud Readiness Assessment Terms</a> and acknowledge the <a className="font-medium text-mk-navy underline underline-offset-4" href="/privacy-policy" target="_blank" rel="noreferrer">Privacy Notice</a>.</span>
          : <span>This organisation is fictional, and I will not enter information about a real organisation or person.</span>}
      </label>
      {error && (
        <div ref={problem} tabIndex={-1} role="alert" className="instrument-recovery" data-review-start-problem>
          <p className="min-w-0 flex-1">{error}<span className="mt-1 block text-mk-navy">What you entered is still here, and you can try again.</span></p>
        </div>
      )}
      <div className="mt-6">
        <button type="submit" disabled={busy} className="mk-action max-sm:w-full disabled:opacity-60">
          {busy ? 'Starting…' : production ? 'Start the assessment' : 'Create a fictional review'}
        </button>
      </div>
    </form>
  );
}
