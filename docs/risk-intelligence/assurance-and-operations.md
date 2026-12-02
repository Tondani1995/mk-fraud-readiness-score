# MK Risk Intelligence: assurance and operating gates

Version: 2 December 2026. This document defines required assurance evidence. It is not a certification that the controls below exist in the public demonstration.

## Current boundary

The public workspace contains fictional organisations and synthetic JSON source records. Its role selector and organisation-scoped browser session state demonstrate a review process; they are not authentication, server-enforced RBAC or tenant isolation. The browser audit is editable and transient, not an immutable evidentiary store. Exports reproduce demonstration decisions, not signed or legally certified evidence. Same-party reviews record a proposed mapping decision; they do not merge entities or rebuild evidence. No uploads, production customer data, operational holds, external notifications or adverse actions are supported here.

## Evidence required before client data or production use

| Gate | Evidence and accountable approver | Current status |
| --- | --- | --- |
| Authority and data purpose | Named client data owner approves purpose, source list, access, fields, minimisation and any third-party licences. Record applicable processing obligations with the responsible adviser. | Client-specific, not completed |
| Contract and scope | Signed statement of work, confidentiality and processing terms, controller/operator responsibilities, subprocessor register, transfer/hosting locations, incident duties and exit terms. | Client-specific, not completed |
| Identity and access | Chosen identity provider, MFA, joiner/mover/leaver process, least-privilege role matrix, service accounts, denial tests and independent consequential approval. Never trust role or tenant identifiers supplied by a browser. | Production implementation and tests required |
| Tenant and data isolation | Server-derived tenant binding at every API, database query, object key and export; cross-tenant read/write denial tests, least-privilege service access and documented administrative break-glass access. | Production implementation and tests required |
| Security | Encryption at rest/in transit, secrets manager, credential rotation, vulnerability management, authenticated logging, independent assessment and threat model covering malicious inputs, identity poisoning and export injection. | Production assurance required |
| Evidence governance | Versioned source snapshots and hashes, event/available/ingested timestamps with timezone, policy and mapping revisions, replay records, source-conflict quarantine, append-only access/decision audit and authorisation for export. | Demonstration lineage only; production store required |
| Retention and deletion | Client-approved retention schedule per dataset/output/audit/backup, access controls, legal-hold exception, tested deletion/return procedure and deletion evidence. Do not invent a default retention period. | Client approval and implementation required |
| Resilience and recovery | Approved RPO/RTO, backup and restoration test, failure/retry/idempotency behaviour, monitoring, ownership, support hours and escalation runbook. | Production design and recovery test required |
| Release and rollback | Reviewed change, clean relevant tests, dependency and full-history secret scans, isolated preview, known-good version, rollback rehearsal, migration compatibility and explicit production authorisation. | Candidate checks recorded separately |
| Validated decision use | Client ground truth, agreed thresholds and review capacity, independent acceptance and explicit authority for any operational action. | Client validation and acceptance required |

A gate may be marked passed only with a dated evidence link, scope/version, named reviewer, result and outstanding limitations. No documentation-only change closes a production control that has not been built and tested.

## Operating runbook

At intake, reconcile counts and monetary minor units, reject invalid dates and keys, identify duplicate/conflicting business keys, and stop unreliable joins. Place affected groups in the quality queue with an owner, due date, required source correction and independent check. Preserve original input and correction history.

For each review candidate, record hypothesis, legitimate alternatives, source references, policy/mapping version, support gates, financial measure and uncertainty. Assign an owner and deadline. A settlement cutoff, safety concern or continuing exposure may require urgent human escalation even when evidence gathering is incomplete. Document that timing rationale; never increase evidence points to obtain an urgent route.

When referring to a case, preserve explicit event membership and record the receiving owner. A control category alone is insufficient to add an unrelated event. Closure requires a structured outcome, supporting evidence and independent approval. Duplicate closure links the original. Closing a case with unresolved alerts requires their retained owners and next steps. Reopen only with supervisor reasons and preserve the complete history.

During an incident, suspend affected ingestion/exports or intervention, preserve evidence and access logs, notify the designated incident owner, establish impact and affected scope, follow contracted notification duties, repair and replay in isolation, obtain independent release approval, and record a post-incident review. Do not claim a response SLA before staffing and contract agreement.

At exit, revoke access and credentials, deliver agreed exports through an approved channel, apply the retention/legal-hold schedule, verify deletion including backups according to their lifecycle, and provide the agreed completion record.
