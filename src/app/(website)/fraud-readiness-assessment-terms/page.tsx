import Link from "next/link";
import Wrapper from "@/components/website/Wrapper";
import { CtaLink } from '@/components/website/primitives/CtaLink';
import { PageOpening } from "@/components/website/primitives/PageOpening";
import { ReadingIndex } from "@/components/website/primitives/ReadingIndex";
import { FRAUD_READINESS_TERMS_SECTIONS } from "@/lib/legal/fraud-readiness-terms-content";
import {
  FRAUD_READINESS_TERMS_VERSION,
  PRIVACY_NOTICE_PATH,
  PRIVACY_NOTICE_VERSION,
} from "@/lib/legal/fraud-readiness-terms";

/**
 * The assessment-specific terms, presented as a document rather than an interface.
 *
 * No accordion: a person reading terms before accepting them needs to be able to read straight
 * through, search the page and print it. Collapsing clauses behind triggers is a pattern that
 * suits marketing FAQs and works against informed acceptance.
 */
export default function FraudReadinessAssessmentTermsPage() {
  return (
    <Wrapper>
      <main className="bg-white">
        <PageOpening
          id="assessment-terms-heading"
          label="Legal"
          icon="document"
          scene="papers"
          title="Fraud Readiness Assessment Terms"
          intro="These terms govern the MK Fraud Insights Fraud Readiness Assessment and the Snapshot, Essential and Comprehensive outputs prepared from it. They are accepted before an assessment is created."
        >
          <p className="mt-6 text-sm leading-6 text-mk-muted">
            Version {FRAUD_READINESS_TERMS_VERSION} · Read together with the{" "}
            <Link href={PRIVACY_NOTICE_PATH} className="font-medium text-mk-navy underline underline-offset-4">
              Privacy Notice
            </Link>{" "}
            (version {PRIVACY_NOTICE_VERSION})
          </p>
          <CtaLink href="/fraud-readiness" variant="secondary" ctaName="fraud_readiness" placement="assessment_terms_opening" className="mt-6">
            About the assessment
          </CtaLink>
        </PageOpening>

        <ReadingIndex
          label="Contents"
          items={FRAUD_READINESS_TERMS_SECTIONS.map((section) => ({ id: section.id, label: section.title }))}
        >
          <div className="max-w-3xl">
            {/* No document-status panel. LEGAL_REVIEW_STATUS is an internal marker for MK's own
                review workflow: a customer being asked to accept these terms must not be told the
                document they are accepting is unfinished. */}
            <div className="space-y-16">
              {FRAUD_READINESS_TERMS_SECTIONS.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-28"
                  aria-labelledby={`${section.id}-heading`}
                >
                  <h2
                    id={`${section.id}-heading`}
                    className="border-b border-mk-navy pb-4 text-2xl leading-snug sm:text-[2rem]"
                  >
                    {section.title}
                  </h2>
                  <div className="mt-6 space-y-7">
                    {section.clauses.map((clause) => (
                      <div key={clause.heading}>
                        <h3 className="text-lg font-medium">
                          {clause.heading}
                        </h3>
                        {clause.paragraphs.map((paragraph) => (
                          <p
                            key={paragraph}
                            className="mt-3 text-base leading-[1.75] text-mk-muted"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-14 border-t border-mk-rule pt-8">
              <p className="text-sm leading-6 text-mk-muted">
                Questions about these terms:{" "}
                <a
                  href="mailto:hello@mkfraud.co.za"
                  className="font-medium text-mk-navy underline underline-offset-4 hover:text-mk-accent"
                >
                  hello@mkfraud.co.za
                </a>
              </p>
              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-1 text-base">
                <Link
                  href="/fraud-readiness"
                  className="inline-flex min-h-11 items-center font-medium text-mk-navy underline underline-offset-4 hover:text-mk-accent"
                >
                  Compare Fraud Readiness options
                </Link>
                <Link
                  href="/terms-of-use"
                  className="inline-flex min-h-11 items-center font-medium text-mk-navy underline underline-offset-4 hover:text-mk-accent"
                >
                  General Terms of Use
                </Link>
                <Link
                  href={PRIVACY_NOTICE_PATH}
                  className="inline-flex min-h-11 items-center font-medium text-mk-navy underline underline-offset-4 hover:text-mk-accent"
                >
                  Privacy Notice
                </Link>
              </div>
            </div>
          </div>
        </ReadingIndex>
      </main>
    </Wrapper>
  );
}
