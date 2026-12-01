---
tags: [architecture, product, analytics]
---

# Product Admin

`apps/admin` is the private operator dashboard; `/api/admin/*` requires a separate admin JWT and an email in `ADMIN_EMAILS`. Consumer access tokens do not authorize it. Configured admin accounts are excluded from all displayed populations.

## October 2026 — admin v2

Rebuilt on branch `claude/admin-v2` (2026-10-19). Ten views behind path routes: **Overview**, **Growth**, **Retention**, **Engagement**, **Mood & sky**, **Features**, **AI & cost**, **Clients**, **Users**, **Flags** (read-only). Design: Claude Design canvas + `.claude/design/admin-v2-design-2026-10-19.md`; engineering contract: `.claude/plans/admin-v2-engineering-2026-10-19.md` (both local-only).

- **New endpoints**, all additive beside the legacy ones: `/admin/pulse`, `/growth`, `/cohorts`, `/engagement`, `/features`, `/ai-usage`, `/clients`, `/flags`. Aggregates are computed in SQL, ranges are bounded, and admin emails are excluded through one shared fragment.
- **Suppression:** a count that describes **one to four people** is withheld by the server as `{ suppressed: true }`; zero and five or more are shown. One helper owns the rule, and a spec fails if any other admin file builds a suppressed cell. It covers awareness, memory records, dreams, questionnaire outcomes and consent standings. **Safety screening is never read by any admin query**; `admin-forbidden-columns.spec.ts` fails on reflection text, dream text, memory content, answers, `safetyFlag`, birth data or location.
- **New storage:** `ClientSighting` (per account: platform + app version, first/last seen, written at most hourly from the throttled session touch, exported, deleted with the account); `AiUsageDay` (daily calls, failures and tokens per surface/provider/model, recorded in `callAiRaw`, no user id); `MetricDay` (hourly snapshot of server-active DAU/WAU/MAU, no user id).
- **Tides+ trigger MAU** = accounts that opened the app in the rolling 30 days ([[Tides+ Monetization]]). Check-in MAU sits beside it as context.
- **AI spend** is an estimate: recorded tokens × OpenAI list price (`_ai-prices.ts`, dated), without the cached-input discount.
- **Flags view** lists every non-secret server setting with its effective value and source (env, code default, derived). Secrets never appear. Editable flags (DB override → env → default, audit trail, delivery only through `/me`, never a reviewed-build feature switch per [[Platform Feature Matrix]]) are the next slice.
- **Privacy 1.13** discloses the page (§3.15), the new counts and `ClientSighting` (§3.8-ter), and corrects the earlier sentences that said no admin screen existed. It is a leading version; `POST /me/terms` still accepts the shipped 1.2.0 build's `privacy:1.12|terms:1.7`. Since 2026-10-27 that is a list, `EARLIER_ACCEPTED_LEGAL_DOCUMENTS_VERSIONS` (see [[Legal & Privacy]]).

The sections below describe the September 2026 dashboard; its endpoints remain for old admin builds until v2 is live.

## September 2026 update

The overview follows the current [[Direction 2026-09]] and [[Engagement Mission]]: accounts joining, first check-in activation, people checking in, repeat check-in days, and exact-day return. Mood and zodiac charts no longer dominate the dashboard. Product context shows onboarding, founding membership, effective astrology, AI/reflection preferences, language, and the live free-while-small/paywall configuration. A preference being enabled is not evidence that its feature was used.

- **First check-in:** an account with at least one saved entry, divided by all retained non-admin accounts.
- **People checking in:** distinct users with entries captured in the trailing 7 or 30 days.
- **Repeat check-ins:** users with entries on at least two distinct saved local dates in the trailing 30 days; UTC capture date is the fallback for legacy entries.
- **D2/D7/D30 retention:** a saved check-in on the exact corresponding date after the UTC signup date. Each cell displays its retained/eligible counts. The target date must be before the current UTC date; no eligible users renders a dash. This replaces the old rolling-return calculation. Mixing signup UTC date with saved local check-in dates is an explicit approximation, not app-open retention.
- **Server-active accounts:** distinct users with surviving session activity in trailing 24-hour/7-day/30-day windows. The activity write is throttled to hourly; background requests, offline use, session deletion and expiry limit interpretation.

The Users table searches, filters, sorts and paginates on the server. Totals and filters cover the entire population rather than the first page. Search is a parameterized literal substring. Sorting is an allowlist and pagination has a stable ID tiebreaker.

**Sign-in, activity and check-in are different fields.** `User.lastSignedInAt` is nullable, written atomically with the initial session through `issueAuthSession`, and never advanced by token refresh. Historical values are not inferred or backfilled. It survives session cleanup and disappears with account deletion. Last activity is the latest surviving session use, recorded sign-in or check-in; last check-in is the entry capture timestamp. No journal text or individual mood values are exposed in this table.

Prisma's PostgreSQL timestamp columns store UTC without a time zone. Date bucketing formats those timestamps directly; applying `AT TIME ZONE 'UTC'` first converts them to timezone-sensitive values and can shift the day/cohort under a non-UTC database session.

## Mood and astrology exploration

Four views separate Product, How people feel, Astrology and Users. `GET /api/admin/exploration` powers the middle two with shared 7/30/90-day, language-preference and observation-basis filters. Product and Users keep their own scopes.

- Windows contain the last N **complete UTC days**, excluding today, compared with the preceding N days. Capture timestamps determine inclusion; the selected language is the account’s current preference.
- **People** uses each contributor’s latest check-in per period. **Check-ins** includes every recorded entry. Daily trend bars use the latest check-in per person **per UTC day** in People mode, so daily samples are not additive to the period’s unique-person count.
- Mood is the recorded category: Bright, At ease, Okay, Restless or Sad. Valid `moodSlot` values take precedence; recognized current/legacy descriptors recover missing choices. Intensity is independent. Unclassified observations remain in the denominator. Empty samples yield unavailable percentages, while observed zero counts yield 0%. Changes are percentage points.
- Sun-sign percentages always count distinct contributing people, independent of observation basis. The denominator contains only contributors with effective astrology enabled, complete birth data and a validated full chart. Coverage and excluded counts remain visible. Both periods use **current** chart eligibility and settings, not historical settings.
- Mood-by-sign percentages are within each sign’s selected observations, including unclassified observations in the denominator. The five displayed categories can therefore sum to less than 100%. Entire mood rows are withheld below 10 distinct contributors, enforced in the API response; this is a minimum-sample reporting rule, not a guarantee of anonymity or statistical significance.
- First-time writers made their first surviving check-in in the period; returning writers contributed during the period and have an earlier surviving check-in. Signup-cohort counts concern accounts created in the period and outcomes achieved before its end. The time-to-first-check-in median includes valid nonnegative intervals for cohort members who checked in by that end.

The endpoint returns aggregate counts only, with no journal text, email addresses or birth bundles. Server-side SQL bounds observation aggregation to the two requested periods. Native labeled controls, scrollable tables, daily chart values, reduced-motion support and per-selection error/retry states support keyboard and narrow-screen use. A failed refresh retains only that selection’s previous results.

## Release prerequisite

The implementation is local and has not been deployed. Migration `20260920120000_user_last_signed_in` must precede the server release; the updated server contract must precede the admin frontend release. The existing public privacy policy §3.12 explicitly disclaims retention/cohorts/feature-usage measurement, contradicting even the prior dashboard. Reconcile that published wording and the new account-lifetime sign-in timestamp disclosure before release; do not silently publish a policy edit or claim this discrepancy has been resolved. No tracking SDK, screen-view events, session-duration logging or share telemetry was added.

Related: [[Server]] · [[Auth & Sessions]] · [[Legal & Privacy]] · [[Web & Admin Review 2026-09-20]]
