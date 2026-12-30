"use client";

import { MkMark } from "@/components/website/marks/MkMark";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { findScopedOffer } from "@/lib/commercial/scoped-offer-catalogue";
import { getFraudIntelligencePrefill } from "@/lib/website/fraud-intelligence-enquiry";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { RESPONSE_TIME } from "@/lib/website/response-time";
import { Sheet } from "@/components/website/primitives/Sheet";
import Wrapper from "@/components/website/Wrapper";
import Link from "next/link";
import { trackEvent } from "@/lib/website/gtag";
import { LINKEDIN_URL } from "@/lib/website/site";
import { getCampaignAttribution } from "@/lib/website/acquisition-context";
import CalendlyBooking from "@/components/website/CalendlyBooking";

const FIELD =
  "mt-2 min-h-12 w-full border border-mk-muted bg-white px-4 py-3 text-base text-mk-navy placeholder:text-mk-muted hover:border-mk-navy";

const NO_PARAMS = new URLSearchParams();

/**
 * `useSearchParams` is only known in the browser, so it is read behind a Suspense boundary. The page
 * itself is served in full as the fallback, so its content is there before any script has run.
 */
export default function ContactUs() {
  return (
    <Suspense fallback={<ContactUsForm searchParams={NO_PARAMS} />}>
      <ContactUsWithParams />
    </Suspense>
  );
}

function ContactUsWithParams() {
  return <ContactUsForm searchParams={useSearchParams()} />;
}

function ContactUsForm({ searchParams }: { searchParams: Pick<URLSearchParams, "get"> }) {
  const received = useRef<HTMLHeadingElement>(null);
  const problem = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    service: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [enquiryReference, setEnquiryReference] = useState<string | null>(null);
  const [submitErrors, setSubmitErrors] = useState<string[]>([]);

  // The outcome of sending is where the reader is taken, whichever way it went.
  useEffect(() => {
    if (isSubmitted) received.current?.focus();
    else if (submitErrors.length) problem.current?.focus();
  }, [isSubmitted, submitErrors]);

  /**
   * Preselect the enquiry category when a prospect arrives from the Fraud Readiness storefront's
   * Advisory call to action. Only the one known value is honoured; any other query value leaves the
   * select untouched, so the URL cannot inject an arbitrary option.
   */
  useEffect(() => {
    if (searchParams.get("enquiry") === "mk-advisory") {
      setFormData((current) => (current.service ? current : { ...current, service: "mk-advisory" }));
      return;
    }
    const offering = findScopedOffer(searchParams.get("offering"));
    if (offering) {
      setFormData((current) => ({ ...current, message: current.message || `I would like to discuss ${offering.name} (${offering.itemId}).` }));
      return;
    }
    const prefill = getFraudIntelligencePrefill(searchParams);
    if (prefill) setFormData((current) => ({ ...current, service: current.service || prefill.service, message: current.message || prefill.message }));
  }, [searchParams]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const riskIntelligenceEnquiry=["risk-intelligence","fraud-intelligence"].includes(searchParams.get("topic")||"");
  const steps: readonly (readonly [string, string])[] = [
    ["We reply", `MK reads your message and replies, ${RESPONSE_TIME}.`],
    riskIntelligenceEnquiry
      ? ["We establish scope", "A first conversation covers the business decision and whether your data can support it."]
      : ["We talk it through", "A first conversation of up to 30 minutes, free of charge, establishes the question and whether MK is the right fit."],
    riskIntelligenceEnquiry
      ? ["You decide", "A proof of value is quoted separately, with no obligation to proceed."]
      : ["You decide", "Any work is scoped and quoted in writing before it begins, with no obligation to proceed."],
  ];

  /**
   * The enquiry is submitted to MK's own API, which validates it, persists it to
   * public.data_requests as a `website_contact` enquiry and queues one internal notification.
   *
   * It previously posted from the browser straight to api.web3forms.com, which meant a customer
   * enquiry existed only in a third party's inbox: MK could not see it in the admin queue, could
   * not answer it from a reference, and had no record if the third party dropped it. There is no
   * dual delivery; the browser posts to MK and nowhere else.
   *
   * Success is shown only when the enquiry was actually persisted and the API returned its
   * reference. A failure is reported as a failure.
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitErrors([]);

    const submittedForm = new FormData(e.currentTarget);
    const honeypot = submittedForm.get("botcheck")?.toString() ?? "";

    try {
      const response = await fetch("/score/api/enquiries/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          company: formData.company,
          phone: formData.phone,
          service: formData.service,
          message: formData.message,
          botcheck: honeypot,
          attribution: getCampaignAttribution(),
        }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok || !body.ok) {
        setSubmitErrors(
          body.errors ?? ["Your message could not be sent right now. Please try again."]
        );
        setIsSubmitting(false);
        return;
      }

      if (body.persisted === true) {
        trackEvent("service_enquiry_submitted", {
          form_name: "contact_form",
          page_path: "/contact",
          enquiry_type: formData.service || "not_specified",
        });
      }

      setEnquiryReference(body.requestReference ?? null);
      setIsSubmitted(true);
      setFormData({ name: "", email: "", company: "", phone: "", service: "", message: "" });
    } catch {
      setSubmitErrors(["Your message could not be sent right now. Please try again."]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Wrapper>
      <main className="bg-white">
        <PageOpening
          id="contact-heading"
          label="Speak to MK"
          icon="people"
          title="Tell us what you need to understand or fix."
          intro={riskIntelligenceEnquiry ? "Describe the operational risk concern, the records available and the decision your organisation needs to support. The initial conversation establishes scope; analytical work is separately commissioned." : "Share a little about your organisation and the fraud risk question in front of you. MK will reply to arrange an initial conversation."}
          aside={
            <section aria-labelledby="contact-form-heading" className="mk-paper !p-5 sm:!p-8">
              {isSubmitted ? (
                <div>
                  <h2 id="contact-form-heading" ref={received} tabIndex={-1} className="text-[1.625rem] leading-snug">Message received</h2>
                  <p className="mt-3 text-base leading-relaxed text-mk-muted">
                    Thank you. We will review your message and reply, {RESPONSE_TIME}.
                  </p>
                  {enquiryReference ? (
                    <dl className="mt-6 border-t border-mk-rule pt-5">
                      <dt className="mk-label">Your enquiry reference</dt>
                      <dd className="mt-1 text-xl font-medium tabular-nums">{enquiryReference}</dd>
                      <dd className="mt-1 text-base leading-relaxed text-mk-muted">Quote this if you follow up with us.</dd>
                    </dl>
                  ) : null}
                </div>
              ) : (
                <>
                  <h2 id="contact-form-heading" className="scroll-mt-28 text-[1.625rem] leading-snug">Send us a message</h2>
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {submitErrors.length ? (
                <div
                  ref={problem}
                  tabIndex={-1}
                  role="alert"
                  className="rounded-brand border border-mk-danger/30 bg-mk-danger/[0.06] p-4 text-base leading-relaxed text-mk-danger"
                >
                  {submitErrors.map((error) => (
                    <p key={error}>{error}</p>
                  ))}
                  <p className="mt-2 text-mk-navy">What you typed is still here. You can also email hello@mkfraud.co.za.</p>
                </div>
              ) : null}
              <input
                type="checkbox"
                name="botcheck"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="block text-base font-medium">
                    Full name
                  </label>
                  <input
                    id="name"
                    name="name"
                    autoComplete="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className={FIELD}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-base font-medium">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    autoComplete="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className={FIELD}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="company" className="block text-base font-medium">
                    Company <span className="font-normal text-mk-muted">(optional)</span>
                  </label>
                  <input
                    id="company"
                    name="company"
                    autoComplete="organization"
                    type="text"
                    value={formData.company}
                    onChange={handleChange}
                    className={FIELD}
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-base font-medium">
                    Phone <span className="font-normal text-mk-muted">(optional)</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    autoComplete="tel"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    className={FIELD}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="service" className="block text-base font-medium">
                  What do you need help with?
                </label>
                <select
                  id="service"
                  name="service"
                  required
                  value={formData.service}
                  onChange={handleChange}
                  className={`${FIELD} mk-select`}
                >
                  <option value="">Choose the closest option</option>
                  <option value="mk-advisory">Assess, Advisory &amp; Risk Review</option>
                  <option value="programme-design">Build, Programmes, Governance &amp; Controls</option>
                  <option value="awareness">Enable, Awareness, Training &amp; Playbooks</option>
                  <option value="threat-intelligence">Monitor, Detection, Intelligence &amp; Reporting</option>
                  <option value="other">Other / Not Sure</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-base font-medium">
                  Your message
                </label>
                <p id="message-hint" className="mt-1 text-base leading-relaxed text-mk-muted">
                  The situation in a few lines is enough. Please leave out names, account numbers and other personal information.
                </p>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  className={FIELD}
                  aria-describedby="message-hint"
                />
              </div>

              <button type="submit" disabled={isSubmitting} className="mk-action w-full sm:w-auto disabled:opacity-60">
                {isSubmitting ? "Sending…" : "Send message"}
                <MkMark name="arrow" className="h-4 w-4" />
              </button>

              <p className="text-base leading-relaxed text-mk-muted">
                We reply {RESPONSE_TIME}. Your details are used to answer this enquiry, as the{" "}
                <Link href="/privacy-policy" className="font-medium text-mk-navy underline underline-offset-4">privacy policy</Link> sets out.
              </p>
            </form>
                </>
              )}
            </section>
          }
        >
          <a href="#contact-form-heading" className="mk-action mt-7 lg:!hidden">Write to MK <span aria-hidden="true">↓</span></a>
          <h2 className="mt-9 text-lg font-medium">What happens next</h2>
          <dl className="mt-3 max-w-[34rem] border-b border-mk-rule">
            {steps.map(([term, detail]) => (
              <div key={term} className="grid gap-x-6 gap-y-0.5 border-t border-mk-rule py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)]">
                <dt className="text-base font-medium">{term}</dt>
                <dd className="text-base leading-relaxed text-mk-muted">{detail}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-8 text-lg font-medium">Other ways to reach MK</h2>
          <ul className="mt-1 flex flex-wrap gap-x-7">
            <li>
              <a
                href="mailto:hello@mkfraud.co.za"
                onClick={() => trackEvent("contact_click", { contact_type: "email", placement: "contact_card" })}
                className="mk-link"
              >
                hello@mkfraud.co.za
              </a>
            </li>
            <li>
              <a
                href="tel:+27823014351"
                onClick={() => trackEvent("contact_click", { contact_type: "phone", placement: "contact_card" })}
                className="mk-link"
              >
                +27 82 301 4351
              </a>
            </li>
            <li>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("social_click", { platform: "linkedin", placement: "contact_card" })}
                className="mk-link"
              >
                MK on LinkedIn
              </a>
            </li>
            <li><a href="#book" className="mk-link">Book a time instead</a></li>
          </ul>
        </PageOpening>

        <Sheet id="book" label="Booking" icon="clock" tone="field" labelledBy="contact-booking-heading">
          <h2 id="contact-booking-heading" className="mk-heading">Book a first conversation</h2>
          <p className="mk-lede mt-4">Choose a 30-minute time that works for you.</p>
          <div className="mt-8 h-[640px] overflow-hidden border border-mk-rule bg-white">
            <CalendlyBooking />
          </div>
          <p className="mt-4 text-base leading-relaxed text-mk-muted">
            If the calendar does not appear, send a message or an email and MK will arrange a time with you.
          </p>
        </Sheet>
      </main>
    </Wrapper>
  );
}
