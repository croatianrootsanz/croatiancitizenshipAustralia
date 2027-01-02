# Guided Application release — 2027-01-02

## Product
Public educational tools remain free. Guided Application (proposed A$150) and Complete Application (proposed A$500) share the digital workspace. Complete adds an explicitly requested human administrative review. A verified same-case Guided purchase qualifies for a proposed A$350 test upgrade. The historical database and Stripe plan identifier `audit` is retained for compatibility; its displayed label is Guided Application.

## Working demonstration
Public pricing and eligibility results route to a transparent non-transactional selection screen; `portal/?plan=guided` and `portal/?plan=complete` open fictional, in-memory practice sessions. Use synthetic records only. No purchase, account creation, real notifications or real upload occurs in this demo. A simulated upgrade retains current fictional progress. Existing free local tools are unaffected.

The shared task engine prioritises early appointment planning, record collection, confirmed fields, discrepancies, independent timing warnings, drafts and readiness checks. Calendar exports have illustrative target dates, no identifying data and no automatic emails. Certificate request draft and other letters are local and must be reviewed by the applicant. An automated result is not legal eligibility, official verification or an assurance of acceptance.

## Staging migration (not production)
`supabase/migrations/202701020006_guided_application.sql` is a proposed upgrade to the existing synthetic staging schema. It narrows staff access to Complete Application cases explicitly submitted for review and preserves the independent synthetic-upload gate, 2 MB file limit, 30 MB case quota, MFA staff check, and restricted service-role functions. It resets outstanding draft staging review requests so they must be deliberately resubmitted (historical completed tests are preserved). The admin overview exposes aggregate counts without opening Guided cases. The SQL has not been executed against a database during this release; syntax and policy checks in the Node tests are static only.

Apply first in a disposable staging database after backup and schema parity review; exercise two unrelated synthetic clients, a Guided subscriber, Complete subscriber, AAL1 and AAL2 staff, and service-role boundary checks. Validate privacy deletion/export workflows and retention policy before any real personal documents are accepted. No public signups, connected uploads or payments are enabled by these files.

## Payments
The existing Stripe test-only server integration retains amount and idempotency checks: AUD 15000, 50000, 35000 cents. Public query parameters never unlock entitlements. Checkout product display names and a configurable test return path are updated in the source. The existing signature-verified sandbox webhook is not a live-payment integration. Failed/refunded events cannot grant new entitlements; refunds and chargebacks require operator reconciliation and tested policy before launch. Do not use a live key, transfer money, create real test charges, or accept customer identity documents yet.

## Current authoritative appointment sources
Consult the Croatian Ministry of Foreign and European Affairs instructions at https://mvep.gov.hr/applying-for-croatian-citizenship/180429 and https://mvep.gov.hr/consular-information-145927/consular-section-of-the-embassy/180422?big=1 (checked 2027-01-02). These link to mission contacts and jurisdiction; confirm NSW border areas, New Zealand arrangements, appointment availability, currently accepted proof, fees and deadlines directly. Suggested countdown buffers are illustrative, not official lead times.

## Launch gate
- Test the migration, connected authorization, two-account isolation, explicit Complete consent, server upload cap, quotas and audit logging in a disposable synthetic environment.
- Test authenticated staging signup verification/recovery, signed test webhooks including duplicates, cancelled/failed sessions, entitlement upgrades and manual refund handling.
- Finalise entity identification, service terms, privacy/retention/export/deletion, actual free quota and pricing before live operation.
- Confirm current official PDF revisions and fields before use; applicants personally review, sign and submit.
- Keep production checkout, signup and storage disabled until independently verified.

Run `node --test *-tests.mjs portal/*-tests.mjs` from the repository root.
