# MK Risk Intelligence: validation and outcome protocol

Version: 2 December 2026. Local synthetic regression results prove software behaviour on supplied fixtures. They do not estimate fraud prevalence, production precision, client savings or population-wide sensitivity.

## Acceptance matrix

For every control, test: legitimate match; exact threshold; one minor unit above and below; zero; null; blank; numeric string; NaN/infinity/negative; invalid or reversed dates; missing keys; conflicting rows sharing a business key but different source IDs; identical duplicate delivery; input permutation; source disagreement; absent baseline; absent corroboration; absent financial lineage; repeated ingestion; aggregate and split transactions; cumulative consumption, approved adjustments and single-use reversals; shared legitimate infrastructure; unrelated parties; entity-resolution ambiguity; unsupported source or mapping version; and all primary/corroboration route gates.

Reconcile total = assessed + unassessable for each control and across the quality queue. Candidate counts must reproduce from source rows and strict published tolerances. Preserve cents in calculation, comparison and display. Separate points, units, rand under review, confirmed loss and recovered cash. Never sum overlapping claim, indemnity, beneficiary or duplicate-payment measures.

Test each route and role: direct entry, invalid references, source exercise/reference policy separation, evidence condition and stage persistence on reload, search ambiguity, visible event/available/ingested timestamps, keyboard focus after expansion, owner/date assignment, case referral and membership, structured closure, independent approval, duplicate linkage, unresolved children, reopening, export escaping and global session reset. Check desktop and narrow mobile layouts. Record scope, commit, command, result and any skipped or failed boundary.

## Client evaluation design

1. Agree the population, decision use, time window, source cutoffs, label taxonomy, review capacity, financial measures and acceptance thresholds before inspecting results.
2. Assemble an independently adjudicated sample of both selected and non-selected events. Use a documented sampling scheme and weighting if stratified. Keep training/tuning and holdout periods separate; use event/availability dates to prevent future-information leakage.
3. Have qualified reviewers record confirmed concern, legitimate exception, process/data error, insufficient evidence and duplicate, with source references, identity and time. Resolve disagreement independently. Unresolved labels remain unresolved, not negative.
4. Report true/false positives and false negatives only when labels support them. Precision = confirmed concerns among adjudicated selected events / all adjudicated selected events. Recall requires labelled positives in the sampled population and appropriate sampling adjustment. Report counts, denominators, sampling design, uncertainty interval and unresolved fraction. Do not extrapolate synthetic labels to a client.
5. Compare the agreed baseline workflow against the proposed process using the same scope and definition. Record analyst effort for standard/urgent review and evidence gathering, time to decision, SLA adherence, data-quality backlog age and independent-review turnaround. Define workload and throughput separately.
6. Record remediation implemented and independently verified. Recovered cash requires finance confirmation and attribution; avoided losses require a documented counterfactual with uncertainty. Flagged amounts are never realised benefits. Quote costs and operational burdens alongside any benefit assessment.
7. Obtain dated client acceptance or record the failed gate, owner and retest. Monitor drift, source coverage and override rates after any authorised deployment, with explicit rollback thresholds.

## Outcome register fields

Use: stable event/case ID; organisation and control; source snapshot and policy/mapping versions; selection route; expected/observed/difference and unit; quality status; assigned reviewer and due date; evidence relied on; legitimate alternatives considered; disposition and adjudicator; closure/approval/reopen timestamps; time spent by work type; remediation owner/due/verification; confirmed loss; finance-verified recovery; benefit attribution; unresolved conditions; and retention class. Empty financial outcomes stay unknown rather than zero.
