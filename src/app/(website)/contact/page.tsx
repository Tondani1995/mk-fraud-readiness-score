"use client";

import { MkMark } from "@/components/website/marks/MkMark";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { findScopedOffer } from "@/lib/commercial/scoped-offer-catalogue";
import { getFraudIntelligencePrefill } from "@/lib/website/fraud-intelligence-enquiry";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { Sheet } from "@/components/website/primitives/Sheet";
import Wrapper from "@/components/website/Wrapper";
import Link from "next/link";
import { trackEvent } from "@/lib/website/gtag";
import { LINKEDIN_URL } from "@/lib/website/site";
import { getCampaignAttribution } from "@/lib/website/acquisition-context";
import CalendlyBooking from "@/components/website/CalendlyBooking";

const FIELD =
  "mt-2 min-h-12 w-full border border-mk-muted bg-white px-4 py-3 text-base text-mk-navy placeholder:text-mk-muted hover:border-mk-navy";

/**
 * `useSearchParams` forces this subtree to render on the client, so it is isolated behind its own
 * Suspense boundary rather than allowed to opt the whole page out of static rendering.
 */
export default function ContactUs() {
  return (
    <Suspense fallback={null}>
      <ContactUsForm />
    </Suspense>
  );
}

function ContactUsForm() {
  const searchParams = useSearchParams();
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
  const benefits = riskIntelligenceEnquiry ? ["Initial scoping conversation", "Business decision and data feasibility", "A separately quoted proof of value", "No obligation to proceed"] : [
    "Free 30-minute consultation",
    "Custom fraud risk assessment",
    "No obligation quote",
    "Expert guidance",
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
          scene="meeting"
          title="Tell us what you need to understand or fix."
          intro={riskIntelligenceEnquiry ? "Describe the operational risk concern, the records available and the decision your organisation needs to support. The initial conversation establishes scope; analytical work is separately commissioned." : "Share a little about your organisation and the fraud risk question in front of you. MK will reply to arrange an initial conversation."}
        />

        <Sheet label="Your message" icon="document" labelledBy="contact-form-heading">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-16">
            <div>
              <h2 id="contact-form-heading" className="mk-heading">Send us a message</h2>
              <p className="mk-lede mt-4">Fill out the form and we&apos;ll get back to you within 24 hours.</p>
              <div className="mt-10">
                {isSubmitted ? (
                    <div className="border-l-2 border-mk-sage py-2 pl-6">
                      <h3 className="text-2xl font-medium leading-snug text-mk-navy">Message received</h3>
                      <p className="mt-2 text-mk-muted">
                        Thanks. We&apos;ll review your message and reply within 24 hours during business
                        days.
                      </p>
                      {enquiryReference ? (
                        <div className="mt-6 border-t border-mk-rule pt-6">
                          <p className="mk-label">
                            Your enquiry reference
                          </p>
                          <p className="mt-1.5 text-xl font-medium leading-snug tabular-nums tracking-normal text-mk-navy">
                            {enquiryReference}
                          </p>
                          <p className="mt-2 text-base leading-relaxed text-mk-muted">
                            Quote this if you follow up with us.
                          </p>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {submitErrors.length ? (
                        <div
                          role="alert"
                          className="rounded-brand border border-mk-danger/30 bg-mk-danger/[0.06] p-4 text-base leading-relaxed text-mk-danger"
                        >
                          {submitErrors.map((error) => (
                            <p key={error}>{error}</p>
                          ))}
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

                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                          <label htmlFor="name" className="block text-base font-medium">
                            Full name <span className="text-mk-accent">*</span>
                          </label>
                          <input
                            id="name"
                            name="name"
                            type="text"
                            required
                            value={formData.name}
                            onChange={handleChange}
                            className={FIELD}
                            placeholder="John Doe"
                          />
                        </div>

                        <div>
                          <label htmlFor="email" className="block text-base font-medium">
                            Email <span className="text-mk-accent">*</span>
                          </label>
                          <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className={FIELD}
                            placeholder="john@company.com"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                          <label htmlFor="company" className="block text-base font-medium">
                            Company
                          </label>
                          <input
                            id="company"
                            name="company"
                            type="text"
                            value={formData.company}
                            onChange={handleChange}
                            className={FIELD}
                            placeholder="Your Company Ltd"
                          />
                        </div>

                        <div>
                          <label htmlFor="phone" className="block text-base font-medium">
                            Phone
                          </label>
                          <input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={handleChange}
                            className={FIELD}
                            placeholder="+27 82 301 4351"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="service" className="block text-base font-medium">
                          Service interested in <span className="text-mk-accent">*</span>
                        </label>
                        <select
                          id="service"
                          name="service"
                          required
                          value={formData.service}
                          onChange={handleChange}
                          className={FIELD}
                        >
                          <option value="">Select a service</option>
                          <option value="mk-advisory">Assess, Advisory &amp; Risk Review</option>
                          <option value="programme-design">Build, Programmes, Governance &amp; Controls</option>
                          <option value="awareness">Enable, Awareness, Training &amp; Playbooks</option>
                          <option value="threat-intelligence">Monitor, Detection, Intelligence &amp; Reporting</option>
                          <option value="other">Other / Not Sure</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="message" className="block text-base font-medium">
                          Message <span className="text-mk-accent">*</span>
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          required
                          rows={6}
                          value={formData.message}
                          onChange={handleChange}
                          className={FIELD}
                          placeholder="Tell us about your fraud challenges and what you want to achieve..."
                        />
                      </div>

                      <button type="submit" disabled={isSubmitting} className="mk-action w-full sm:w-auto disabled:opacity-60">
                        {isSubmitting ? "Sending..." : "Send message"}
                        <MkMark name="arrow" className="h-4 w-4" />
                      </button>

                      <p className="text-sm text-mk-muted">
                        No commitment required • Free consultation
                      </p>
                    </form>
                  )}
              </div>
            </div>

            <aside aria-labelledby="contact-expect-heading">
              <h2 id="contact-expect-heading" className="text-2xl leading-snug">What to expect</h2>
              <ul className="mt-5 border-b border-mk-rule">
                {benefits.map((benefit) => (
                  <li key={benefit} className="border-t border-mk-rule py-3.5 text-base">{benefit}</li>
                ))}
              </ul>
              <h3 className="mt-8 text-base font-medium">Response time</h3>
              <p className="mt-1 text-base leading-relaxed text-mk-muted">
                We typically respond within 24 hours during business days.
              </p>
              <dl className="mt-8 border-t border-mk-navy pt-5">
                <dt className="mk-label">Email</dt>
                <dd><a
                    href="mailto:hello@mkfraud.co.za"
                    onClick={() =>
                      trackEvent("contact_click", {
                        contact_type: "email",
                        placement: "contact_card",
                      })
                    }
                    className="mk-link"
                  >
                    hello@mkfraud.co.za
                  </a></dd>
                <dt className="mk-label mt-3">Phone</dt>
                <dd><a
                        href="tel:+27823014351"
                        onClick={() =>
                          trackEvent("contact_click", {
                            contact_type: "phone",
                            placement: "contact_card",
                          })
                        }
                        className="mk-link"
                      >
                        +27 82 301 4351
                      </a></dd>
                <dt className="mk-label mt-3">LinkedIn</dt>
                <dd><a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("social_click", {
                        platform: "linkedin",
                        placement: "contact_card",
                      })
                    }
                    className="mk-link"
                  >
                    MK Fraud Insights
                  </a></dd>
                <dt className="mk-label mt-3">South Africa</dt>
                <dd className="mt-1 text-base leading-relaxed">Serving clients across Africa and internationally.</dd>
              </dl>
              <Link href="/services" className="mk-link mt-5">View services</Link>
            </aside>
          </div>
        </Sheet>

        <Sheet label="Booking" icon="clock" tone="field" labelledBy="contact-booking-heading">
          <h2 id="contact-booking-heading" className="mk-heading">Book a consultation</h2>
          <p className="mk-lede mt-4">Schedule a time that works for you.</p>
          <div className="mt-8 h-[640px] overflow-hidden border border-mk-rule bg-white">
            <CalendlyBooking />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-mk-muted">
            If the calendar does not appear, send a message or an email and MK will arrange a time with you.
          </p>
        </Sheet>
      </main>
    </Wrapper>
  );
}
