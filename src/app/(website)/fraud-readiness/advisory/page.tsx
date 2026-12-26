import Link from "next/link";
import Wrapper from "@/components/website/Wrapper";
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { Sheet } from "@/components/website/primitives/Sheet";
import { PublicAdvisoryEnquiryForm } from "@/components/website/FraudReadiness/PublicAdvisoryEnquiryForm";

/**
 * Public, pre-assessment MK Advisory intake.
 *
 * A prospect who chooses Advisory from the storefront has no assessment and therefore no private
 * Snapshot link, so they cannot use /score/advisory/[assessmentRef]. They still belong in the MK
 * Advisory workflow rather than a generic contact form: Advisory is a scoped engagement, and the
 * questions MK needs answered are the same ones the Snapshot Advisory form asks.
 *
 * A prospect who completes an assessment first reaches Advisory through the Snapshot instead, and
 * their assessment context travels with the enquiry automatically.
 */
export default function PublicAdvisoryEnquiryPage() {
  return (
    <Wrapper>
      <main className="bg-white">
        <PageOpening
          id="advisory-heading"
          label="MK Advisory"
          icon="enable"
          scene="enable"
          title="Discuss an Advisory engagement"
          intro="MK Advisory is scoped and contracted around the work in front of you, so the engagement starts with a scoping conversation rather than an online order. Tell us what you are dealing with and we will come prepared with a view on approach, effort and fees."
        />

        <Sheet label="Your enquiry" icon="document">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] lg:gap-16">
            <PublicAdvisoryEnquiryForm />

            <aside>
              <h2 className="text-2xl leading-snug">
                What happens next
              </h2>
              <dl className="mt-5 [&>div]:border-t [&>div]:border-mk-rule [&>div]:py-5">
                <div>
                  <dt className="text-base font-medium">We read it properly</dt>
                  <dd className="mt-1 text-base leading-relaxed text-mk-muted">
                    Your enquiry goes to MK directly with the context you provide, and you get a
                    reference for it.
                  </dd>
                </div>
                <div>
                  <dt className="text-base font-medium">A scoping conversation</dt>
                  <dd className="mt-1 text-base leading-relaxed text-mk-muted">
                    We contact you the way you asked, to understand the work and whether MK is the
                    right fit for it.
                  </dd>
                </div>
                <div>
                  <dt className="text-base font-medium">Scope, then a proposal</dt>
                  <dd className="mt-1 text-base leading-relaxed text-mk-muted">
                    Deliverables, timing and fees are agreed in writing before any engagement
                    begins. Nothing is charged for this enquiry.
                  </dd>
                </div>
              </dl>

              <div className="border-t border-mk-navy pt-6">
                <p className="text-base leading-relaxed text-mk-muted">
                  Would a structured read on where you stand help first?
                </p>
                <Link
                  href="/score/start"
                  className="mk-link mt-1"
                >
                  Start the Fraud Readiness Assessment
                </Link>
                <p className="mt-3 text-base leading-relaxed text-mk-muted">
                  If you choose Advisory after completing it, MK carries your assessment context
                  into the enquiry automatically.
                </p>
              </div>
            </aside>
          </div>
        </Sheet>
      </main>
    </Wrapper>
  );
}
