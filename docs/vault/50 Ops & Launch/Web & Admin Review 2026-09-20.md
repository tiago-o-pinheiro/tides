---
tags: [qa, ops, product]
---

# Web & Admin Review 2026-09-20

Reviewed the current September application state and recent release changes to align the public site and product dashboard. Work is on `codex/web-admin-product-review`; production was not changed.

## Delivered

- [[Public Site]]: all four existing device-shot placements replaced from `/Users/tiago/Desktop/tides-appstore-screenshots-en-2026-09/raw`: Today (`en-01`), almanac (`en-03`), anniversary (`en-02`), timeline (`en-04`). WebP assets are 880×1912, preserving the full raw 1320×2868 proportions, approximately 168 KB combined. EN/ES/PT-BR copy and image descriptions now match the almanac and optional astrology. ES/PT-BR explicitly identify the shared captures as English.
- [[Product Admin]]: acquisition, activation, meaningful check-in engagement, exact-day retention with denominators, full user search/filter/sort/pagination, and separate sign-in/activity/check-in timestamps. Product context reflects free-while-small, founding membership and complete-data astrology.
- Corrected misleading rolling-retention labels/denominators, fixed timezone-dependent SQL date bucketing, and retained previous data with error feedback after refresh failures.

## Verification

- Mobile: 499 test files, 4,980 tests passed; TypeScript passed.
- Shared packages: astrology 333, insights 3,256, patterns 227, translations 115, React hooks 18 tests passed. The helpers package advertises a test command but contains no tests; its runner reports “No test files found”.
- Website: 15 test files, 100 tests; TypeScript and production build passed. Chromium at 1440px and 390px across all three locales: all four images loaded, expected locale disclosures, no page errors or horizontal overflow. Designer reviewed rendered desktop/mobile evidence.
- A disposable PostgreSQL 16 database, with synthetic accounts only, applied the full migration chain successfully. Real repository and HTTP checks covered aggregate counts, admin exclusion, repeat check-in days, exact-day retention, incomplete eligibility windows, search literals/injection strings, all sorting options, and 50+6 pagination without duplicates. Results remained identical with the database session set to `America/Los_Angeles`. All admin endpoint payloads serialized successfully; missing credentials and consumer JWTs were rejected; invalid query values returned 400.
- Server: 181 files, 2,139 tests passed. Shared models: 11 tests passed. Admin calendar-series regression: 1 test passed. All 15 workspace TypeScript checks passed. Admin production build passed with the existing chart-bundle size warning.
- Admin Chromium verification at 1440px and 390px passed: first/second-page navigation, literal search, empty results, filters, sorting, and no horizontal page overflow or uncaught page errors. Simulated 503 refresh failures kept the prior data visible with error messages; a successful retry recovered. Users and retention tables retain their headers while scrolling within bounded panels.

## Scope and limits

This is a code, automated-test, database and browser review of the current checkout, not a fresh iOS/Android native-device regression pass or a production-data audit. The new sign-in field starts recording only after migration/server deployment; legacy values remain unknown. Retention is check-in retention with documented UTC/local-date limitations. Deleted accounts/entries are absent, and no screen-view, notification-engagement, sharing or time-spent data exists to report.

**Release issue:** published privacy §3.12 says there is no retention/cohort measurement, while the old admin already contained both. The new dashboard and durable sign-in timestamp require accurate policy/disclosure alignment before deployment. Legal documents were not silently changed. Migration, server and admin must deploy in that order; no production migration or deployment was performed here.

Related: [[Product Admin]] · [[Public Site]] · [[Server]] · [[Auth & Sessions]] · [[Legal & Privacy]]

## Enhanced mood and astrology follow-up

Added four admin views: Product, How people feel, Astrology and Users. Mood and Astrology share 7/30/90 complete UTC-day windows, language-preference filters and People/Check-ins weighting. The new view includes categorical mood percentages, preceding-period changes, daily stacked mood bars with an accessible value table, distinct-contributor Sun-sign percentages and coverage, and a mood-by-sign table with a server-enforced minimum of 10 contributors per row. Secondary summaries report first/returning writers and period-end signup milestones. See [[Product Admin]] for denominator and window definitions.

Verification used a fresh disposable PostgreSQL 16 database and real authenticated HTTP requests with synthetic records only. It confirmed 26 person-weighted observations versus 31 check-ins, invariant sign percentages across basis changes, 23 eligible signs out of 26 contributors, canonical legacy mood recovery, explicit unknown buckets, complete-day boundaries, per-day latest-entry selection, empty samples, language filters, 9/10-person suppression, first/returning writers, and identical results under a non-UTC database session. A separate signup fixture confirmed 4 joined / 3 onboarded / 2 first check-ins / 4-hour median with later outcomes excluded. A two-minute median also retained its precision through the real API. Invalid filters and consumer credentials were rejected; responses contained no journal text or email addresses.

Chromium checks at 1440px and 390px passed navigation, shared filter persistence, displayed percentages, suppressed rows, no eligible charts, same-selection stale data on refresh errors, successful retries, and a failed new selection without leaking previous-filter results. All four views stayed within the mobile viewport; no uncaught page errors occurred. Review also corrected exact accessible names for filters, clarified selected-check-in counts and fixed table headers while scrolling. Narrow-screen tables expose scroll cues and the heatmap denominator remains visible outside its scrolling area. Keyboard horizontal scrolling and empty-state rendering were also checked.

The server suite passed 184 files / 2,151 tests; shared models passed 11 tests; admin passed 7 tests. After preserving fractional-hour medians, the two affected backend suites passed all 8 tests, including the added two-minute regression. All 15 workspace TypeScript checks passed. The admin production build passed with the existing chart-bundle size warning. No new migration, dependency or tracking SDK was introduced for this follow-up. The requested policy follow-up was saved in `TODO.md`; policy documents remain unchanged. No production deployment was performed.

## Website publication and PR handoff

At Tiago’s request, the website was published before PR review on 2026-09-20. Railway production service `tides-web` deployed the tracked `bc28feed` snapshot with its existing `apps/web/Dockerfile` configuration. Deployment `4a757563-9cb9-43ca-bcc0-d036bd261468` succeeded; `https://tidesjournal.app` serves the new September captures. All four public assets matched the local SHA-256 checksums. Live Chromium checks passed all three locales at 1440px and 390px, with four images loaded per page, no horizontal overflow and no uncaught page errors. Server, database and admin deployment remain with the normal main-branch release after the PR is merged.
