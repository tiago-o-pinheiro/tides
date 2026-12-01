---
tags: [launch, ops]
---

# Launch Status & Gates

**Posture: pre–Play Store launch.** The [[Ship Commitment]] froze scope; the [[Pre-launch Audit]] cleared the code blockers. What remains is mostly human-only gates.

**A second track opened 2026-08-11: the App Store.** Tiago enrolled in the Apple Developer Program, and `ios/app-store-prep` made the project buildable for iOS for the first time. Its gates are separate from and mostly independent of the Play gates below — including two that are ship-blocking and have nothing to do with code (**EU DSA trader status**, which has a verification lag and means removal from all 27 EU storefronts, and the **Sign in with Apple** requirement under Guideline 4.8). Everything iOS lives in [[App Store & iOS]]; do not duplicate it here.

## v1.1 cycle — Android release gates (2026-10-09)

Android 1.1 is live; the next Android build stacks three PRs. **Server first, every time** — each server change is additive and must be live and verified against the shipped 1.1 client before a client build is cut. Tiago pushes `main` and cuts the build (`eas build --profile production`), then a Play **staged rollout**.

- **PR #190 — location fix** ([[Weather Anchoring]]). **Merged** to `main` (`de7ddf71`). Client-only, no wire change; ships as the v1.1.x patch. Device QA (move with `adb emu geo fix`, late fix, airplane mode, permission denied) is still unchecked in the PR.
- **PR #191 — daily prompts, written light, written place** ([[Daily Journaling Prompts]] · [[Written Light & Place]]). **Merged** 2026-10-09 (`4804d1ec`). Migration `20261009120000_add_mood_entry_written_light_and_place` (four nullable `MoodEntry` columns) must deploy before the client.
  - 🔴 **Release blocker: per-entry place makes privacy §3.4–3.5 false** (tides-legal, 2026-10-10) — it rides in Privacy 1.11 with dreams. See [[Legal & Privacy]].
- **PR #192 — Dream journal + platform feature matrix** ([[Dream Journal]] · [[Platform Feature Matrix]]). **Merged** 2026-10-09 (`f9a1a2c0`). Migration `20261009160000_add_dream_journal`.
  - 🔴 **Release blocker: the privacy paragraph.** `.claude/legal/privacy-dreams-draft.md` (Privacy 1.11 / Terms 1.6.2) must be lawyer-reviewed and **published in the same release** as the dreams client, with `LEGAL_NOTICE_PUBLISHED_AT` set only after the documents are verified served. Order and claims to verify: [[Legal & Privacy]].
- **EAS production build 35** (`1.1.0 (35)`, AAB, from `f9a1a2c0` = #190 + #191 + #192) was cut 2026-10-09 for Tiago to test. **Closed tracks only** until Privacy 1.11 is live — it carries dreams and per-entry place.
- **Known red specs on `main`:** `whisper-width-budget.spec.ts` (mobile, 3 failures) and `legal-title-agreement.spec.ts` (web, 3 failures — it still expects privacy "1.9" while 1.10 is published). Both fail on a clean `f9a1a2c0`, independently of every 04 branch.

## iOS release — feature 04 (built 2026-10-09/10, unmerged)

One submission left; nothing goes to Apple until every item in `.claude/new-features/04-ios-release.md`'s final checklist is green and Tiago says go. Detail: [[App Store & iOS]].

- **Built and reviewed, not merged** (all local branches, each a PR to open; **merge order: gating PRs → server capability gate → Apple Health → delete-line → the flip last**): `claude/ios-04-gates-foundation`, `-onboarding`, `-settings`, `-you`, `-echoes`, `-share`, `-journey`, `-notifications`, `-legal-notice`; `claude/ios-04-capability-gate` (server, additive, deploys on merge — verify no-header behaviour live before any client build); `claude/ios-04-apple-health`; `claude/ios-04-health-delete-line`; `claude/ios-04-matrix-flip`; `claude/ios-04-web-wording` (merging deploys the site — hold for release day). `claude/ios-04-integration` is the local merge of all of them, used for QA only.
- **Verified:** every suite green on the flip tip; Opus review per branch with mutation analysis; real-build posture walk on the iOS 18.6 simulator — zero astrology, stored data unchanged.
- **Open:** Privacy 1.11 then 1.12 published (lawyer); D2 AI permission (Tiago); 03 essays; store metadata + screenshots (`seed:showcase`, astrology off) + review notes (`.claude/launch/review-notes-ios-04-draft.md`); iPad walk of a local release build; iOS 17 check (no runtime on the dev Mac); Tiago's go.

## Done
- Full pre-launch team audit (functional · linguistic · astro · design + infra) — 2 blockers + 8 should-fix **all fixed, committed, pushed, server deployed** to Railway. Rate-limit 429 verified live. See [[Pre-launch Audit]].
- Play Store launch prep: silent Sentry + feedback row. **Analytics + crash modal explicitly cut** — refuse if revived.
- Dark-only v1.0 confirmed as intended posture; light theme → v1.1.

## Open before submission (human-only)
- **Trigger the billed production EAS build** — Tiago deferred the `eas build --profile production`; run when ready. (Mind the [[EAS Project Recovery|versionCode reset]].)
- **OpenAI Data-Safety form** — lock §B.4 "Shared = Yes" for OpenAI (reflection text); must match privacy policy §6.4. Confirm OpenAI account-side **API logging OFF + model-training OFF**. See [[Legal & Privacy]].
- Verify `OPENAI_API_KEY` + `AI_PROVIDER=openai` live (silent canned fallback if missing).
- **Google Sign-In on Play-delivered builds** — verify after upload-key/SHA-1 settles. See [[Google Sign-In & OAuth]].
- **Security review must-fixes** (`fix/security-hardening-must-fix`, uncommitted-to-main) — needs a fresh dev-client/EAS build before the new AsyncStorage encryption runs on-device (`expo-crypto` is a new native module); rotate the stray OpenAI key found in `apps/mobile/.env` if it was ever shared outside version control. See [[Security Review (OWASP)]].

## Store assets
⚠️ **`.claude/launch/` is gitignored and untracked as of `ccf4b4d` (2026-07-28)** — Tiago's call. `store-listing.md` and `data-safety-form.md` were `git rm --cached`'d; every file below lives **only on Tiago's machine**, with no repo history and no backup. A fresh clone has none of it. Any vault note citing a `.claude/launch/*` path is pointing at a local-only file.

- `store-listing.md` — the 2026-05-21 v1.0 listing (title `Tides`, four locales, voice notes). **Superseded but not yet reconciled**: its EN title/short-description no longer match the `listing-fields-*` files.
- `listing-fields-{en,es,ca,pt-br}.txt` — the current ASO-shaped fields: keyword-bearing title (≤30), short description (≤80), and six screenshot captions (Cormorant 66px, max 2 lines × 32 chars). EN added 2026-07-28.
- `description-{en,es,ca,pt-br}.txt` — the full descriptions (3012–3395 / 4000 chars), natively authored per locale.
- `screenshots/` — the 391×800 live shots and framing pipeline.
- `data-safety-form.md` — see [[Legal & Privacy]].

Icons/feature-graphic specs in [[Design Specs Index]].

## Crisis-response (current branch)
`claude/mental-health-crisis-response` adds an **opt-out AI reflections** model + server-side moderation + a tappable crisis-support route + EN/ES/CA/PT-BR crisis copy. Legal package: `.claude/legal/dpia-crisis-screening.md`. (`aiReflectionsEnabled` is the user-facing toggle; verified working against the local server end-to-end.)

Follow-up branch `fix/crisis-support-remove-hardcoded-emergency-number` (`b3d9580`) completes the §3.1 **legal floor** on the crisis card — see [[Legal & Privacy]] (Crisis-support card): no Tides-supplied emergency number remains, findahelpline.com is named in visible copy with country/language framing, and the emergency-services pointer + not-a-crisis-service disclaimer ship natively in all four locales. ⚠️ **Gate before publication:** two items need DP-counsel sign-off (defensibility of the finder-only disclosure; the privacy/terms/DPIA edits). QA-verified clean (functional + linguistic re-audit, all green); typecheck + server/translation tests pass.

Related: [[Ship Commitment]] · [[Pre-launch Audit]] · [[Legal & Privacy]]
Source: project memory (ship commitment, prelaunch audit, play store launch prep), `.claude/launch/*`
