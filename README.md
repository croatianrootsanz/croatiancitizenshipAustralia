# Croatian Citizenship ANZ | Australia & New Zealand

Independent educational preparation platform. No applications, paid services, legal representation or commercial onboarding. No uploads of documents to servers; the preparation studio reads selected files locally. The original Dalmatian Research site is separate.

## Local preview
From the repository directory run `python3 -m http.server 8000` and open http://localhost:8000/. Use an HTTP server for JavaScript modules, local OCR assets and PDF generation; opening HTML directly from disk only supports some pages.

## Features
Adaptive educational pathway explorer, country-specific guides, source-linked document navigator, local storage checklist, cost planner, ancestry builder, reminders/notes, JSON backup and restore, dark mode.

## Source and maintenance
Government requirements change. Review source links and dates before updating guidance. Editable, date-labelled estimates are prefilled; check the government schedules before purchasing. The homepage photograph is credited to kallerna, Wikimedia Commons, CC BY-SA 4.0. The image is self-hosted in responsive WebP sizes, with the original attribution and CC BY-SA licence in the homepage footer. Review accessibility and all tools before expansion.

## Future work
Native offline/PWA support, more granular regional guides, complete legal review, secure authenticated services only after operator identity and appropriate privacy practices have been established.

## Preparation studio and proposed service tiers (30 December 2026)
The free preparation studio performs browser-only certificate text extraction, English and Croatian OCR, direct-line and supporting-record comparisons, nationality / residence-based police-check task prompts, expiry thresholds and a partial unsigned official adult naturalisation draft. The MUP blank PDF (Obrazac 1, 2022 revision) was downloaded from the official national form listing and pinned by SHA-256. Overlay coordinates are version-specific. Form fields, legal grounds, ID identifiers, police/military questions, declarations, signatures and unmapped pages must be completed by the applicant. No claims of document authenticity or eligibility are made. Files and questionnaire answers are not sent or persisted by the studio. Self-hosted third-party libraries and licences are listed in PDF-ENGINE-LICENSES.txt. No backend, payment, accounts or paid service delivery is enabled; pricing is a preview only. Before commercial launch complete legal and privacy review, production security audit, secure customer storage and payment setup, and an independent review of government form accuracy.

The legacy `build_guides.py` contains the pre-redesign generation template. Do not run it over the current pages without updating its template and checking the resulting changes.

## Guided heritage redesign (31 December 2026)
Development branch `redesign/guided-heritage`. The responsive heritage layer uses local assets, CSS and vanilla JavaScript instead of a new animation dependency. The migration map's country geometry comes from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) (public domain); the [Croatian flag](https://commons.wikimedia.org/wiki/File:Flag_of_Croatia.svg) is a public-domain Wikimedia Commons graphic. The routes illustrate broad connections between places, rather than individual documented journeys. The homepage links to Australian Home Affairs and Te Ara historical context. The guided journey retains the local-storage planning tools, while document content, questionnaire answers and PDF drafts remain session-only. Use the local HTTP preview to exercise the OCR and PDF workers.

Test: `node --test qa-tests.mjs intelligence-tests.mjs guided-tests.mjs`. Optional DOM-level smoke test: set `ADRIATIC_DOM_MODULE` to a locally installed LinkeDOM module and run `node dom-smoke.cjs`; it uses synthetic data, not the actual OCR worker.

## Application readiness upgrade (31 December 2026)
Local reference and opt-in minimal state: readiness-core.js contains an allowlisted serializer, calendar-month calculations, jurisdiction logic and duplicate-free police-country tasks. Old dashboard notes can be reviewed in session; opting in replaces the legacy backup with generic progress. The legacy workspace no longer writes new notes to local storage. Do not use an application reference as authentication. Live accounts, payments, document uploads and server-side PII storage remain disabled.

Future backend: use a dedicated authenticated API (e.g. managed passwordless login plus database with per-user row-level access policies), random non-secret application references, minimal fixed-choice progress, consent and deletion controls, explicit retention limits, abuse protection, audit logs without document contents, verified backups, HTTPS and independent privacy/security review. Test cross-user access denial and deletion in a staging environment. Do not place service keys in static files or store original identity documents until reviewed and operational.

Government correspondence drafts are editable and only copied or downloaded; never sent automatically. The new guides contain anonymised case examples and official source links; guide sources and prices were checked 31 December 2026. The AU 2026 apostille fee is explicitly dated because the schedule changes 1 January.

Competitor pricing research (internal comparison notes; not a claim of equivalent offerings): publicly listed USD 1,500 package (Croatian By Descent, https://croatianbydescent.com/pricing) includes conditional record retrieval and translation coordination; EUR 750 Guided Submission (Croatian Roots, https://www.croatianroots.net/) includes certified translation coordination, briefing and separate records charges. Other providers have different currency, legal representation, records retrieval or post-submission service. No named direct price/savings comparisons published. A separate site using the Adriatic Roots name (adriaticroots.com) also appeared in research; verify brand rights and distinctiveness before commercial launch.

## Croatian Citizenship ANZ rebrand and search architecture
Existing URLs, local-storage keys and tool event names remain stable to preserve client progress and links. The name is a chosen brand, not a claim of trade mark clearance or government affiliation. The SEO topic map is in SEO.md. No account or payments have been enabled.
