---
tags: [ops, launch, ios]
---

# App Store & iOS

**Posture: submitted 2026-08-17, 11:03 — Waiting for Review.** Tiago enrolled in the Apple Developer Program on 2026-08-11. Until then Tides had **never been compiled for iOS** — the TypeScript was platform-clean, but the configuration, the native project, and every piece of store scaffolding were Android-only. Branch `ios/app-store-prep` (`4ce1780b`, `d1c6ebd0`) makes `expo prebuild -p ios --clean` + `pod install` succeed. **There is no `.claude/plans/i-just-signed-to-inherited-beacon.md`** — that file never existed (verified 2026-08-12; `.claude/plans/` holds two unrelated files). `preparing_apple_deploy.md` plus `CHECK-LIST.md` (repo root) are the plan of record.

## The iOS release — journal-first, no astrology (feature 04, built 2026-10-09/10)

**Three 4.3(b) rejections on the same submission; the last (2026-10-06, build 1.0 (5)) carried an Extended Review warning. There is exactly one more submission, and it goes in only when the 04 checklist is green and Tiago says go.** No appeal, no new app record, no App Review call for now (kept for when astrology returns to iOS). Spec: `.claude/new-features/04-ios-release.md`.

- **Astrology is absent on iOS, present on Android, from one codebase** — the [[Platform Feature Matrix]] flips to `astrology: ['android']` in the last PR, after nine behaviour-neutral gating PRs and the server [[Server#Client capability gate (feature 04, branch `claude/ios-04-capability-gate`)|capability gate]]. Moon *phase* stays (sky context). Stored `astrologyEnabled` and birth data are never touched; an Android user who signs in on an iPhone simply sees none of it.
- **[[Apple Health]]** (State of Mind, write-only, iOS 18+) is the new iOS-only feature.
- **Posture verified on a real build** (iOS 18.6 simulator, Release, 2026-10-10): zero astrology on every screen in EN/ES/PT-BR, including for an astrology-ON account; requests carry `X-Tides-Features: dreams,essays,appleHealth`; stored data unchanged. The same walk caught the HealthKit sync-key defect that every spec missed.
- **Legal:** Privacy 1.12 (Apple Health, platform-specific astrology wording, the iOS notice list) must be **live before submission** — App Review reads the live policy. It follows 1.11 (dreams + per-entry place), which blocks the Android release independently. Draft: `.claude/legal/privacy-ios-release-draft.md`. See [[Legal & Privacy]].
- **Store:** Health & Fitness first, Lifestyle second; description and keywords with no astrology words; screenshots from `seed:showcase` with astrology off; review notes drafted in `.claude/launch/review-notes-ios-04-draft.md` (gitignored), checked against legal §8 — never "Tides has no astrology", always "this build".
- **Open decisions for Tiago:** an explicit first-run AI permission on iOS under Guideline 5.1.2(i) (legal D2, recommended); whether Delete account should say anything more about Health (D4 recommends not deleting samples); an iPhone-only "Remove birth details" row (D3).

## The resubmission cycle after 4.3(b) (2026-09-16 → 17)

Build 4 was rejected twice (3.1.2, then 4.3(b) *"primarily features astrology"*); the answer is a **new
build** positioned as the almanac, with astrology an optional layer off by default and Tides+ dormant.
The cycle ran on one shared board, `WORKING_IN_PROGRESS.md` (Claude specifies and reviews, ChatGPT
implements, Tiago decides), and `CHECK-LIST.md` §0 is now the ordered gate list for the submission itself.
What the cycle established for the store side: the description no longer carries a Notice/transit
paragraph or a Tides+ block (`.claude/launch/description-en.txt`, ES/PT-BR re-authored by ChatGPT);
the keyword proposal drops `horoscope,astrology,natal,chart`; screenshots are to be taken with the layer
**off**; the review notes (`review-notes-2026-09.md`) now disclose email sign-in and need a pre-confirmed
reviewer account, because the old notes' *"no username/password accounts"* became false with PR #166.
The binary side was audited surface by surface (`.claude/qa-reports/2026-09-16-apple-4-3b-posture.md`):
every persistent surface gates on `effectiveAstrologyEnabled`; the one real leak was the home-screen
widget before consent (fixed, `50eb5b5f`); two paywall strings mention a birth-chart horoscope and are
unreachable only because the Railway flag is off (board B-019). Two declarations hang on Tiago: the
privacy manifest's **Health** type (the questionnaire is dark) and **Purchase History** (no purchase in
the build), both tied to the IAP-detach and Health-data decisions in board §6. See [[Legal & Privacy]]
for privacy 1.9 / terms 1.6, which must be live on `tidesjournal.app` before the build is submitted (H3).

## The TS layer was never the problem
No `.ios.tsx` / `.android.tsx` variants exist anywhere; all branching is inline `Platform.*`, and every iOS branch is complete — often richer than its Android sibling (the blur ladder, `Platform.select` shadow-vs-elevation in `haze-host/styles.ts`, iOS-only `AccessibilityInfo` paths). `react-native-android-widget` has **no iOS podspec** but is imported at module scope in ~15 files reachable from iOS; it does not crash because `lib/commonjs/AndroidWidget.js` resolves to a noop module off Android. That safety rests on one internal line — re-check it on any upgrade of that library.

## Four decisions locked for v1.0 (Tiago, 2026-08-11)
1. **No widgets on iOS.** Deferred to 1.1 — see [[Widget & Share Card]].
2. **Sign in with Apple ships alongside Google, Apple first on iOS.** Android stays Google-only. Not optional: Guideline **4.8** makes a Google-only app an automatic rejection.
3. **Full Tides+ paywall on iOS, but verified in TestFlight with sandbox purchases before submitting for review.**
4. **Tides+ is on sale from the hour iOS launches** — same posture as Play, already ready to buy. There is **no gap between submission and sale**, and two items had been scoped against one: see below.

### What "on sale from hour one" re-prices
The planning documents repeatedly used the phrase *"before Tides+ goes on sale, not before submission"* as a way of deferring work past the submission crunch. That deferral does not exist. Two consequences, both escalated from 🟠 to 🔴 on 2026-08-11:
- **The in-app legal-change notice mechanism becomes submission-blocking.** The §8(2) and §12 notice obligations will be owed on documents governing a **live paid subscription** from launch hour. See [[Legal & Privacy]].
- **An inert iOS paywall becomes a launch-day revenue failure, not a dormant defect.** `EXPO_PUBLIC_REVENUECAT_IOS` must be an **EAS environment variable and never an `eas.json` literal** — an empty literal silently overrides the EAS value, and the result is every purchase attempt failing from the first hour with no crash to trace it to. Absence of the key in `eas.json` is the correct state; an empty string is not. The client must fail *loudly* on a missing key, because **TestFlight is the only place this is catchable**.
- Also re-priced but **not** reopened: the free trial is farmable (`trialEndsAt` is set in `user.create`, deletion drops the row, so delete-and-resignup renews the 14 days indefinitely). The standing verdict "leave it — low stakes until there is something worth farming" assumed the same nonexistent gap. The verdict stands for v1.0, but it is now held knowingly rather than by inheritance. **Do not tighten the Terms wording from "once per account" to "per person" without closing it in code first** (a deletion tombstone keyed to a hash of the provider account) — the current wording is deliberately accurate, and tightening it ahead of the code would put a false statement in a contract.

## What the first prebuild proved
- **`ios.deploymentTarget: 16.4` is mandatory, and not because of the widget.** `@bacons/apple-targets` ships an *Expo native module* (`expo-module.config.json` → `ExtensionStorageModule`), so **autolinking installs its pod whether or not the config plugin runs**, and `ExtensionStorage.podspec` pins `s.platform = :ios, '16.4'` against the Expo Podfile's `15.1` default. It is the only pod in the tree requiring ≥ 16. Without the override, `pod install` hard-errors on a first build for a reason that looks nothing like its cause.
- Entitlements carry **only** `aps-environment` — no App Group. `expo-notifications` injects `aps-environment` unconditionally even though Tides sends **local notifications only** (no `getExpoPushToken` anywhere), so EAS will want an APNs key regardless. Harmless.
- No `sky-widget` target in the generated `project.pbxproj`.
- `PrivacyInfo.xcprivacy` is generated from `ios.privacyManifests`, and Expo's `apple.privacyManifestAggregationEnabled` **merges our declared reasons with the pods' own** (adding `0A2A.1`, `3B52.1`, `C56D.1`, `85F4.1` to the four we declare).

## Traps found the hard way
- **`expo-location`'s "Always" keys need explicit `false`, not omission.** `@expo/config-plugins`' `applyPermissions` does `infoPlist[p] = permissions[p] || infoPlist[p] || description` — an `undefined` option falls through to a **generic English default**. Dropping `locationAlwaysAndWhenInUsePermission` would have *kept* the string and advertised a permission the app never requests. `locationAlwaysPermission` was already being injected in English for exactly this reason. Verified absent in the built `Info.plist`.
- **`ITSAppUsesNonExemptEncryption: false` would be a false declaration.** `apps/mobile/src/core/services/cache/encrypted-storage.ts` implements AES-256-GCM via bundled `@noble/ciphers` — a JS implementation, not OS crypto — and none of Apple's five exemptions covers "protecting the app's own data at rest." The key is deliberately **absent**; answer the per-build questionnaire honestly (uses encryption = Yes, exemption = No → mass-market **ECCN 5D992.c**, no licence, but one annual self-classification email to BIS + NSA). Do not set it to `false` to skip the prompt.
- **Biometrics are unreachable**, but the string is still required. Nothing sets `requireAuthentication`; there is no `expo-local-authentication`. `withSecureStore` injects `NSFaceIDUsageDescription` unconditionally, so a bare `"expo-secure-store"` plugin entry ships Expo's English default into a four-language app. Array form with `faceIDPermission` is correct even though the string never displays.
- **The `styles.xml` reorder is not a regression.** Re-prebuilding Android from the *pre-change* config reproduces it identically — the committed Aug-9 `android/` directory was generated without `--clean`. Manifest, widget provider XML, and widget strings are byte-identical. When checking "did I break Android", diff against a fresh prebuild from HEAD, never against a stale native directory.
- **There is no `eas.json` `environment` bug.** EAS auto-resolves a profile's environment from `distribution` (which defaults to `store` → Production), so EAS-server env vars reach builds without the key. `EXPO_PUBLIC_REVENUECAT_IOS` will inject the same way `EXPO_PUBLIC_REVENUECAT_ANDROID` already does. Confirmed correct on 2026-08-14 — the first build's log named both RevenueCat keys as loaded from the production environment. `"environment"` was nonetheless written explicitly into both profiles (`62fc4aaf`) so the binding is stated rather than inferred: the failure mode is silent, and an unpurchasable paywall is not worth leaving to a default.

## Console blockers, in dependency order — all cleared by submission (2026-08-11 → 08-17)
1. ✅ App ID with **Sign in with Apple** + Push enabled → yielded the **Team ID** (`7JW2M6NJBP`, in `app.json`). No App Groups.
2. ✅ **SIWA `.p8` key.** Live; server exchanges and persists a refresh token at sign-in for revoke-on-delete. See [[Auth & Sessions]].
3. ✅ Google Cloud **iOS OAuth client** → `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` + its reversed form as `iosUrlScheme` (`9c22ce50` client wiring, `9d8d7401` app.json/eas.json values) — see [[Google Sign-In & OAuth]].
4. ✅ **EU DSA trader status** — verified.
5. ✅ App Store Connect record, Agreements/Tax/Banking — **Paid Apps Agreement Active 11 Aug 2026 – 11 Aug 2027.**

**Code — landed 2026-08-11/12** (20+ commits, typecheck clean across all 15 packages; server 625 tests green, mobile 220+ files green): the **whole server side** of Sign in with Apple — `POST /auth/apple`, JWKS verification, nullable `appleId`/`appleRefreshToken`, revoke-on-delete, and a shared `issueAuthSession` keeping the wire contract additive (see [[Auth & Sessions]]). Plus Google iOS `iosClientId` wiring, `appleTeamId` + the EAS submit block, `*.p8` gitignored, the Settings legal leaf (`f6ba2387`), the "Terms of Use" relabel, and the RevenueCat missing-key loud failure.

**Code — landed 2026-08-12:** the **Apple mobile client** (`apple-client.ts` in `b69e8266`, Apple-first-on-iOS onboarding in `2733cbfb`, tests in `446f4c24`) — no longer half-built; fully committed. The nonce fallback vulnerability this note once tracked as open was fixed the same day (`e3837552`) and Apple-revocation preflight enforcement shipped alongside it (`1d9a3b9e`) — both detailed in [[Auth & Sessions]].

The rest of this note is historical narrative of how those blockers got cleared. For the submission itself, see **Submission endgame** below.

## The trial: one mechanism, and no store offer on either platform
**Decided 2026-08-11.** Apple's introductory-offer durations are a fixed enum — 3 days, 1 week, **2 weeks**, 1 month, 2, 3, 6 months, 1 year — so the **15 days** the paywall hardcoded in all four locales matched no configuration Apple can produce. Investigating that surfaced the larger fact: **there is no store introductory offer on Google Play either, and never has been.** `showTrial = trialEligibility === 'eligible'` (`use-paywall.ts:59`) reads the store's offer, so with none configured those five strings have always been **unreachable**.

Tiago's call: **do not create one, on either store.** The server already grants every new account 14 free days (`TRIAL_DAYS = 14`); a store offer would stack on top — 14 in-app days, then another 14 from the store, ~28 free before the first charge. One trial mechanism, not two. `STEPS_PENDING_FROM_TIAGO.md` §1 has been corrected: its original "introductory offer: 15 days free" instruction is superseded.

The copy was still updated to **two weeks / 14 days** in all four locales, so the strings are correct if an offer is ever created — but they are dormant, and the paywall renders `paywall.cta.plain` + `paywall.legal.footer.plain` instead.

Two traps in this area, both already sprung once:
- **Do not couple the copy to `TRIAL_DAYS`.** `packages/translations/src/trial-length.spec.ts` documents at length that the server-granted trial and the store intro offer are **two unrelated products**; coupling them was tried in `51276990` and reverted in `60da6d8a`. That both now happen to be 14 days is a coincidence, not an invariant. Do not platform-branch the strings either.
- **`quince días` / `quinze dies` were never literally fifteen.** All three translator agents independently flagged that in Spanish and Catalan (as in French *quinze jours*) the phrase idiomatically means *a fortnight* — so the old copy read fine as prose while being a numeric overclaim the moment a store pinned the offer to an exact enum value. The resolution across all four locales: the **spoken** form in the felt Cormorant line (*two weeks* / *dos semanas* / *dues setmanes* / *duas semanas*) and the **numeral** in the DM Sans legal lines, which is what an App Store reviewer reads as a statement of terms.
- Noted for whenever `paywall.trial-lapsed.note` is next touched: its pt-BR value spells *catorze*, the pt-PT-leaning form; Brazilians overwhelmingly write **quatorze**. Cosmetic, shipped, not worth a standalone change.

**Closed for good, 2026-08-17.** The framing above ("no store offer *yet*") is now final, not provisional: verified against the shipped paywall that every trial-promising string is gated on StoreKit eligibility and fails closed to no-trial copy when none exists, so **no Apple introductory offer is needed at all** — adding one would create a double-trial mismatch, not fix a gap. Full verification table in [[Tides+ Monetization#The granted trial (Tiago decision, 2026-07-14 — branch `feat/tides-plus-granted-trial`)|Tides+ Monetization]].

## First real uploads — what the store rejected, and why (2026-08-14)

Three iOS builds ran. Two were rejected at delivery, the third was accepted and
sits unsubmitted. Everything below was found by uploading, not by reading.

**`pod install` fails on a clean checkout, and passed locally only by luck.**
`ios/` is gitignored, so EAS has no `Podfile.lock` and resolves CocoaPods fresh.
It got `GoogleSignIn 9.2.0` → `AppCheckCore 11.3.1`, where AppCheckCore (a Swift
pod, static library) requires module maps from `GoogleUtilities` and
`RecaptchaInterop`, neither of which defines one. Expo's Podfile enables modular
headers for `GoogleSignIn` itself but not those transitive deps. The local machine
never hit it because its lockfile still pinned `9.1.0` / `11.2.0`. Fixed by
declaring both pods with `modular_headers` via `expo-build-properties`'
`ios.extraPods` (`dabfe857`). `use_frameworks!` also works and was rejected — it
changes linkage for every pod in the project.

**Apple owns the name "Tides."** `ITMS-90129` rejected two uploads. The App Store
search API shows `Tides` registered to **Apple Inc.** (`com.apple.boardwalk`), so
no bundle may claim it. Renaming the *listing* does not help — the check reads
`CFBundleName` / `CFBundleDisplayName` in the binary. Now `Tides Moon Journal` in
both (`3964e118`, `951db9d9`), verified free before choosing; `expo.name` stays
`Tides` because it is the Android label and Play has no conflict. iOS truncates
the home-screen label near twelve characters, so it reads as *"Tides Moon…"* —
accepted by Tiago in exchange for one name everywhere. Also found in the same
search: **`Tides Journal` belongs to Live Every Week Ltd.**, while Tides' own
marketing domain is `tidesjournal.app` — a live brand collision in the same
category, worth a lawyer's eye.

**The App Store Connect *Name* field held the bundle identifier.** It literally
read `com.tidesmobile.app`, which is why the first `ITMS-90129` fired: the account
owned no app named `Tides` for the binary to match. That would also have been the
name on the storefront.

**`eas build` rewrites `app.json` on every run.** It persists the answer to the
export-compliance prompt into `ios.infoPlist`, and round-tripping the config to
write it re-serialises the whole `ios` block, appending the `privacyManifests`
arrays to themselves — 4 required-reason entries became 8, 11 collected types
became 22, three builds running. Expo dedupes when generating
`PrivacyInfo.xcprivacy`, so nothing shipped duplicated, but **check
`git status apps/mobile/app.json` after every build.**

**The encryption exemption trap sprang, exactly as this note warned.** The agent
told Tiago to answer *yes* to "only uses standard/exempt encryption", reasoning
HTTPS-and-Keychain without checking for bundled crypto, and then committed the
resulting `ITSAppUsesNonExemptEncryption: false` deliberately. It is false —
`encrypted-storage.ts` imports `gcm` from `@noble/ciphers` and encrypts cached
data at rest. Reverted in `170fa481`; the key is absent again. **Builds 2 and 3
both carry the false declaration and neither may be submitted.** The rule above
stands and is now load-bearing twice over: the honest answer at the prompt is
**no**.

**Uploaded is not submitted.** A successful `eas submit` and a silent inbox mean
only that the binary passed automated validation. Attaching the build to the
version, `Add for Review`, and `Submit for Review` in the Draft Submission are all
manual and all still pending.

## The privacy manifest disagreed with the store listing (2026-08-14)
`ios.privacyManifests` declared 8 collected types where App Store Connect declares
11, and the two contradicted each other on purposes. Reconciled in `beb3714c`:
health, product interaction and birth data added; the Analytics purpose removed
from crash and performance data (Sentry is a stability measure, not analytics);
`ProductPersonalization` added to journal content and birth data; `Analytics`
added to purchase history. Crash and performance data stay **unlinked** —
`Sentry.setUser` is never called and `sendDefaultPii` is pinned `false`.

**`PreciseLocation` was wrong on the merits, and the fix went the other way.** The
manifest declared precise location; the Android manifest blocks
`ACCESS_FINE_LOCATION`, so it was changed to `CoarseLocation` — then the binary
proved the block is **Android-only**. `NSLocationDefaultAccuracyReduced` is not
set and two call sites request an uncapped fix
(`use-birth-place-picker.ts:146`, `use-entry-flow-place.ts`; only
`live-coords.ts:67` caps at `Accuracy.Low`), so **iOS does receive full-accuracy
location**. App Store Connect now declares Precise + Coarse, which is accurate;
the shipped manifest still says Coarse only. Reducing iOS to genuinely coarse and
re-declaring Coarse-only is a `TODO.md` item targeted at 1.0.1 — it changes
location behaviour and wanted a device test, not a submission-day patch.

## The App Privacy questionnaire, as published (2026-08-14)
Eleven data types, paste-ready in `.claude/launch/app-privacy-apple.md`. Tracking
is **No** on all eleven — answering yes anywhere would oblige an App Tracking
Transparency prompt the app does not implement. Everything is linked to identity
except crash and performance data. Only purchase history carries Analytics; only
journal content and birth data carry Product Personalization. The App Store
Connect defaults arrived with **every** purpose pre-ticked, including both
advertising ones on the Health row, and tracking switched on for Coarse Location —
none of which is true. **Do not accept the defaults in that dialog.**

## Submission endgame (2026-08-17)

**SUBMITTED 11:03 — Submission ID `4833b56a-7657-4b90-adaf-089f6c83e9f5`.** All four items **Waiting for Review**: iOS App 1.0 (build 4, `1.0.0 (4)`), subscription group **Tides IOS**, and both subscriptions (Tides+ Monthly, Tides+ Yearly). `CHECK-LIST.md` at the repo root is the authoritative working record; this section is its synthesis.

**Export compliance, answered on build 4:** *standard encryption algorithms* (verified in code — AES-256-GCM via `@noble/ciphers`, `encrypted-storage.ts:104`, plus `expo-crypto` randomness and `expo-secure-store`; nothing proprietary) and **No** to the France-distribution question → mass-market **ECCN 5D992.c**. No licence, no CCATS, no document upload. The ongoing obligation is one annual self-classification email to BIS + NSA.

**France was traded out of availability for this** (175 → 174 regions, 2026-08-14, deliberate). Answering *Yes* to France on the standard-algorithms path would have made Apple demand an uploaded ANSSI cryptology declaration and open-ended approval before the build could ship. France is not a Tides market (ES / CA / PT-BR / EN), so it was dropped — availability was changed *before* the export-compliance question was answered, so the France "No" is a true statement. Two documented routes back in at 1.0.1 (checklist **D8**): file the ANSSI declaration and wait for Apple's approval, or — preferred — move the local cache off `@noble/ciphers` onto OS-provided encryption only (`expo-secure-store`/Keychain), which would make the app genuinely exempt and remove the France branch entirely.

**Release is set to Manual, deliberately.** RevenueCat is not fully wired yet (see [[Tides+ Monetization]]) — on automatic release the app would go live the instant review passes, with a paywall rendering empty (no offering configured). Manual parks the approved build until the RevenueCat entitlement/offering work and a sandbox purchase are done.

**Account-level, both closed 2026-08-14:** DAC7 answered **No** (Tides sells software, not the human "personal services" DAC7 targets — no TIN or birth data requested); **Paid Apps Agreement Active 11 Aug 2026 – 11 Aug 2027**, bank account and W-8BEN/Foreign Status both active.

**Complete at submission:** age rating questionnaire (2026-08-14 — no parental controls/age assurance/UGC/social/ads; no mature themes; Health or Wellness Topics **Yes**, Medical/Treatment Information **None** — the safety card is signposting, not diagnosis); App Review notes and contact (`.claude/launch/app-review-notes-en.txt`, Tiago's contact details); subscription-group localization (all four locales, display name `Tides+`).

**Still open, not submission-blocking:** the ES subtitle (`Tu ánimo, bajo el cielo`) and EN subtitle (`Your mood, under the sky`) were chosen 2026-08-14 but not yet confirmed set per-locale on App Information; EN keywords are undrafted (ES keywords are 97/100 and done); CA/PT-BR app-name localizations are not yet added.

**Known-open at submission — read before review starts:**
1. Release option is confirmed Manual (not actually open — recorded in the checklist as a reminder that RevenueCat can't be outrun by an approval).
2. **Screenshots are the older 5-frame set**, not the finished 7-frame composed set (`~/Desktop/tides-appstore-screenshots-es/composed/`, 1320×2868). Not a rejection risk — the old frames are honest captures — but a day-1 storefront quality loss, and screenshots lock once a version is in review; swapping means Cancel Submission → re-upload → lose the queue position (~1 day).
3. **Frame 07 stays out on purpose.** It legibly reads *"te invita a ser tú mismo"* — the AI assigning the reader a gender in the Spanish storefront. Fix order: regenerate the `es` natal story (the prompt fix shipped in `037d3961`; the DB copy predates it), verify the text is clean, recapture `07-you.png`, re-run `compose.py spec-es-ios.json <out> ios`.

## Genuinely unknown until a device runs it
- **The share card is the biggest risk.** `react-native-view-shot@4.0.3` `captureRef` on an off-screen host at `left: -10000` with `transformOrigin`, under the New Architecture, has never run on iOS — and views outside window bounds can render blank there. Have a one-line `Platform.OS` guard hiding the share affordance ready rather than fighting it during submission week.
- The six iOS blur branches have never been rendered against the real palette, including the tab bar's `Reduce Transparency` fallback.
- RevenueCat's iOS trial-eligibility branch (`checkTrialOrIntroductoryPriceEligibility`) is implemented and has **never executed**.
- Whether `aps-environment: development` needs intervention in the App Store archive.

Related: [[Build & Release]] · [[Launch Status & Gates]] · [[Legal & Privacy]] · [[Widget & Share Card]] · [[Google Sign-In & OAuth]] · [[Auth & Sessions]] · [[Tides+ Monetization]]
Source: `CHECK-LIST.md`, `preparing_apple_deploy.md`, branch `ios/app-store-prep`, `apps/mobile/{app.json,eas.json}`, `TODO.md`
