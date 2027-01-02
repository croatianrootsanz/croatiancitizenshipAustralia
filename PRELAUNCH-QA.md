# Croatian Citizenship ANZ — prelaunch audit, 2 January 2027

**Release decision: public educational website and fictional preview only. Paid production is not signed off.**
No production payment, public client signup or real certificate upload was enabled during this audit. This branch includes proposed payment changes that require a separate deployed sandbox validation before a production release.

## Evidence

| Check | Result |
| --- | --- |
| Existing baseline | 222 tests passing |
| Expanded automated regression suite | 259 passing, 0 failing |
| Layout sweep | 38 pages at 390, 820 and 1366 CSS pixels: 114 checks; no observed horizontal overflow or broken images |
| Static HTML/link check | 39 pages, 1,602 links; no missing local files, duplicate IDs or missing image alt attributes; four request-template hashes handled dynamically |
| Public eligibility journey | Complete 17-question fictional Australian grandparent case; promising but incomplete evidence, residence-jurisdiction warning and free/Guided/Complete options displayed appropriately |
| Checklist handoff | Australia, Article 11, grandparent and name-change categories transfer correctly; progress updates 0/16 to 1/16 |
| Guided preview | All 16 stages reached through the browser; incomplete case remains flagged at final summary |
| Dossier export | Browser downloaded a 584 KB fictional PDF; automated report-model tests also passed |
| NSW border jurisdiction | Browser confirmed the Canberra exception when selected and residence evidence confirmed |
| OCR browser bench | Eight fictional generated images correctly classified, including NZ bilingual, Australian/Croatian birth, marriage, death, police, apostille and rotated birth. 25/25 expected example fields matched exactly or by canonical date; raw printed dates intentionally retained. Five Māori name/place fields retain macrons automatically. No real certificates used; this is not a measured real-world accuracy claim. |
| Payment lifecycle | 15 local simulated tests; not a fresh Stripe/Supabase integration certification |
| Cloud isolation/upload/recovery | Not repeated against deployed provider configuration during this audit |
| Accessibility | Basic responsive and semantic checks completed; full manual WCAG/assistive-technology audit remains open |

Run the automated tests:
```
node --test *-tests.mjs portal/*-tests.mjs
```
For the synthetic OCR bench, serve the site locally, open `portal/qa/prelaunch-ocr.html`, and run the test button. Compare original printed dates using the parser's canonical date function. No identity documents are needed.

## Changes

- Separate police certificate requirements by citizenship, birthplace and residence country; only match confirmed, appropriately assigned records.
- Respect local civil dates, distinguish linked apostille issue dates and apply relevant per-record authentication decisions.
- Handle the NSW/ACT consular jurisdiction exception; reset reliance on residence confirmation after inputs change.
- Prevent out-of-case, incomplete and unresolved records from satisfying readiness; reopen preparation stages where evidence becomes incomplete.
- Keep fictional reviewer submissions restricted to the Complete pathway and only present submitted cases; count aggregate payment alerts without exposing customer data.
- Clear private UI and stale asynchronous state on sign-out; ensure unsigned official-form drafts use the current case.
- Keep motivation-note export opt-in. Display police-country requirements and outstanding items in the dossier.
- Improve automatic bilingual NZ OCR selection when comparable Māori/English evidence is available.
- Prepare a payment reconciliation migration and bounded, verified, idempotent payment-state handling in the backend. **Do not deploy this backend independently of its migration or turn on real checkout without the release gates below.**

## Legal, cost and source checks

Current Australian Croatian mission requirements should be confirmed per applicant: adult personal lodgement, current passport, biography in Croatian, applicant civil records and applicable apostilles, recent police documents for the relevant countries, and original documents. Requirements and processing estimates may change. The public assessment is educational and not an approval decision. Review nonstandard migration, adoption, renunciation, legal history and family circumstances individually. Fees and appointment availability must be reconfirmed before purchase or ordering.

Reference sources consulted:
- [Australian mission: citizenship applications](https://mvep.gov.hr/applying-for-croatian-citizenship/180429)
- [Australian mission: consular jurisdiction and contacts](https://mvep.gov.hr/au)
- [Article 11 amendment](https://narodne-novine.nn.hr/clanci/sluzbeni/full/2019_10_102_2050.html)
- [Croatian Ministry of Interior citizenship information](https://mup.gov.hr/print.aspx?id=281629&url=print)
- [Australian DFAT notarial fees](https://www.smartraveller.gov.au/our-role/notarial-services) (2026 published fee is not a guarantee of 2027 pricing)
- [NZ birth certificate ordering](https://www.govt.nz/browse/passports-citizenship-and-identity/proving-and-protecting-your-identity/order-a-birth-certificate/)
- [NZ apostille ordering](https://www.govt.nz/browse/passports-citizenship-and-identity/proving-and-protecting-your-identity/use-your-nz-documents-overseas/)
- [Stripe webhook guidance](https://docs.stripe.com/webhooks)
- [Supabase pricing](https://supabase.com/pricing)
- [Supabase row-level security documentation](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Release gates before accepting real customers

1. Validate the actual deployed database policies, private storage and provider configuration with synthetic test accounts; repeat isolation, quotas, session recovery, account switching, expired access and staff permission checks. No real records for testing.
2. Apply the payment migration in the dedicated sandbox, deploy both functions together, validate actual checkout and authenticated callback behavior for A$150, A$500 and A$350 upgrade, reconciliation and refund handling. Verify configuration, monitoring and recovery before activating live checkout. Older sandbox successes are not proof of the revised integration.
3. Configure and verify email confirmation, password recovery, admin MFA and secure access; document incident response, backup/restore and retention/deletion.
4. Verify the legal operator identity and business/service terms, privacy notice and data handling for AU/NZ clients, refund and complaint process, applicable advice/service restrictions, and payment account setup. Do not hide required trader identity or misrepresent qualifications.
5. Complete the official-form revision/field-by-field audit for both countries. Current unsigned draft fills only displayed mapped fields; applicant must manually complete and sign remaining questions.
6. Test consented real-world or de-identified records of varying quality offline, multi-page PDFs and low-resolution copies. The fictional OCR test is encouraging but human review remains necessary.
7. Complete actual cross-browser, keyboard, screen-reader and accessibility testing; monitor production reliability.
8. Check provider usage and limits. 25 clients × 30 MB case storage = 750 MB; 100 = 3 GB; 500 = 15 GB, excluding backups and overhead. Free storage is approximately 1 GB; budget for egress, backups, staging and upgrades, and verify current provider pricing. Never rely on a hobby-tier service alone for sole custody of identity records.

Keep payment and upload flags off until all required gates pass. Public previews must continue to be clearly fictional and not accept real identity documents. No guarantee of citizenship outcomes.
