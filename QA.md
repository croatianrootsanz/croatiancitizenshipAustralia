# Adriatic Roots redesign: QA and release notes
31 December 2026

Branch: `redesign/adriatic-roots`. The production branch and GitHub Pages deployment are unchanged.

## Changes
- Shared heritage-inspired design, responsive navigation, dark mode, larger interactive targets and coherent page layouts across 25 HTML pages.
- Rebuilt homepage, resource guide search and pricing presentation. Self-hosted responsive, licensed photography. Brand About page without named founder, biographical claims or invented credentials.
- Existing free eligibility, budget, checklist, family tree, timeline and consular tools retained.
- Preparation studio: batch queue, file fingerprints for duplicate detection, explicit reviewer confirmations, additional certificate classification, source and enhanced image views, PDF draft review before download, clearer error and correction states.
- All scanning and generation remain browser-local. Pricing for paid services is informational only.

## Completed checks
- `node --test intelligence-tests.mjs qa-tests.mjs`: 53 passing, including screening branches, document field parsing, evidence links, dates, currency totals, official template checksum and PDF serialization. PDF serialization test uses a mocked canvas rasterizer; it does not verify graphical placement or OCR accuracy.
- `node --check` for project JavaScript modules and `git diff --check`: passed.
- Static parse of all 25 HTML files: one H1 per page, no duplicate IDs, no missing relative href/src targets or static fragment targets.
- Chrome Beta desktop visual and interaction spot checks: homepage, pricing tiers, resource search and country filtering, workspace rendered, full 13-question eligibility flow with post-cutoff outcome.
- Chrome responsive viewport 390×844: homepage and expanding mobile navigation inspected. iPad Mini 768×1024: found and fixed a clipped tablet layout, then rechecked. Screenshots are in the sibling `adriatic-roots-qa` folder, outside production files.

## Still required before commercial launch
- Local HTTP server binding was blocked in this session. File previews do not support module-based OCR/PDF workers. Run `python3 -m http.server 8000` from the repository; visit http://localhost:8000/preparation.html. Test representative fictional Australian, NZ and Croatian certificates, photo scans, image rotation, conflicting names, batch/duplicate handling, six-page form preview and download. Do not use actual personal documents for QA.
- Complete full cross-browser and device matrix, keyboard/screen reader and WCAG AA audit, Lighthouse measurements and external-link audit. The completed spot checks do not constitute certification of WCAG compliance.
- Fee schedules and official document requirements change; verify all current prices, cutoff/exceptions and application instructions before deployment. Australian 2027 fee changes need confirmation, including the next DFAT apostille fee.
- The pinned official MUP adult naturalisation form is a partial unsigned draft, not a complete application. The applicable form/version and every mapped field need independent review with official authorities. No legal advice, identity verification, fraud detection, eligibility guarantees or application filing.
- No paid checkout, customer uploads, secure cloud portal or human review operation. Establish operator/business transparency, appropriate legal and privacy practices, secure service workflow and user-approved publishing before opening such services.

## Guided heritage upgrade: 31 December 2026
Branch: `redesign/guided-heritage`, based on the earlier redesign. No production publication.
- Added national flag overlay, Croatia silhouette, restrained checkerboard accents, responsive editorial composition, reduced-motion CSS and interactive illustrative diaspora routes. Local assets and native animation replace the proposed optional GSAP dependency.
- Introduced section navigation, adaptive grouped screening, paged checklists and family generations, 12-stage planning roadmap, focused scanner panels, grouped official-form questions, review step and session-only preparation status. Existing export and storage models retained.
- 60 automated tests passed (53 prior tests plus seven new regression tests). DOM-level smoke test passed for dashboard navigation, pagination, map selection, grouped screening, mock document review, consistency audit and questionnaire workflow. DOM smoke uses a simplified test environment; it does not execute OCR/PDF workers or test visual layout.
- Desktop homepage reviewed in Chrome Beta, including flag, Croatia outline and map controls. Responsive styles implemented, but secondary browser connection stalled during tablet/mobile review; these screen sizes require visual verification. Live HTTP preview unavailable due local server binding restriction in this session; full OCR processing, real PDF placement, production Lighthouse and accessibility audits remain outstanding. No claim of improved OCR recognition accuracy or new legal verification.
- Preview is local only, pending approval and outstanding checks. No pricing, legal decision rules or official form revisions changed.
