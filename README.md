# Adriatic Roots | Croatian citizenship Australia & New Zealand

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
