# Verification evidence

Candidate branch: `fix/risk-intelligence-36-review`, based on `0bf0294275961ebdf9b6cc5107dc19f748cf6a07`. Review date: 2 December 2026.

## Calculation and governance checks

59 Node 24 source/regression tests passed across the Risk Intelligence integration, Northvale, Meridian, Asterline, catalogue, methodology, release, remediation and clock/address suites. The added adverse cases cover input permutation, different-ID business-key conflicts, invalid scalar/date/account fields, cumulative entitlement and reversals, coverage reconciliation, missing financial lineage, minor-unit arithmetic, evidence-gathering effort, independent closure/reopening, explicit case referral and safe export content. The source fixtures remain unchanged.

The legacy sector decision helpers now use the same evidence/ownership-aware reducer as their UI. Browser workflow and rendered-layout results are appended after candidate certification; they are not implied by the pure-function checks.

## Build and release checks

- TypeScript: `npm run typecheck` passed.
- Production build: Node 24 `npm run build` passed. Existing Next configuration deprecation and Sentry global-error-handler warnings were observed; they did not prevent compilation or static generation.
- Phase 14 autonomous report suite passed with the actual exact AI patch pin and lockfile parity retained.
- Joint-launch Comprehensive lifecycle/evidence/security suite: 33 checks passed. Retired dynamic admin endpoints stay absent; the remaining synthetic route retains platform-admin authorisation, freeze and no-store checks. No retired endpoint was reintroduced.
- Production dependency audit: zero critical, high, moderate or low findings, zero exceptions applied.
- Gitleaks 8.21.2 full-history scan: 1,469 commits, no findings. The previous two findings are the same fixed fictional Places session UUID in two historical revisions of a regression test. Each exception names its exact commit/path/rule/line; the variable was renamed to avoid future ambiguous key classification. No credential was rotated or security gate disabled.

## Browser and visual checks

The local compiled product page and Northvale guided review were inspected at 375px and 1440px. The review prompted further copy compression and removal of remaining decorative green surfaces. End-to-end workflow certification and final screenshots are recorded separately after the final patch.

## Production boundary

This candidate has not been merged into main or deployed to production. No client data, payment, enquiry submission, access policy, database or external notification was changed during the review. Public demonstrations store decisions only in the browser session. A clean candidate does not certify production authentication, tenant isolation, immutable audit storage, client performance or the owner's 9.5 acceptance.
