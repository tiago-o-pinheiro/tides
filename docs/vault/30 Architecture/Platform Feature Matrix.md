---
tags: [architecture, decision]
---

# Platform Feature Matrix

**One build-time switchboard that says which feature exists on which platform.** It exists so a feature can be present on Android and absent on iOS — or arrive on iOS later, "little by little" — **without forking the app or deleting code.** Its first real job is the iOS astrology cut that answers Apple's 4.3(b) rejection ([[Direction 2026-09]], [[App Store & iOS]]). Built in PR #192 (2026-10-09) as the foundation of feature 02 for [[Dream Journal|dreams]]; feature 04 (the iOS release) uses it to make astrology Android-only and to place [[Apple Health]] on iOS.

Spec: `.claude/new-features/02-dreams.md` Part A · the astrology cut: `.claude/new-features/04-ios-release.md` Part A.

## What it is

`packages/models/src/types/platform-features.ts`:

```ts
PLATFORM_FEATURES = {
  astrology:   ['android'],
  dreams:      ['android', 'ios'],
  essays:      ['android', 'ios'],
  appleHealth: ['ios'],
}
```

Every entry is `Object.freeze`d, the module **imports nothing**, and `isPlatformFeatureAvailable(feature, platform)` is the one predicate. `@tides/ui` wraps it for React Native:

- `usePlatformFeature(name)` — reads `Platform.OS`; exported from the `@tides/ui` root and from the subpath `@tides/ui/hooks/use-platform-feature`.
- `<PlatformFeature name>` — renders its children only where the feature exists.

They gate **logic as well as UI**. Consumers: dreams (the entry-flow connector and Today via `dreamJournalOn(user, usePlatformFeature('dreams'))` — the platform **and** the user's switch — the Settings row, Journey's dream fetch); astrology (below); Apple Health (the Settings row and the write path).

Specs mock `Platform.OS` (`platform-features.spec.ts`, `use-platform-feature.spec.ts`, `platform-feature.spec.tsx`).

## 🔴 The rule: build time only, never remote (App Store Guideline 2.3.1)

Written beside the constant in code, and recorded here as a locked decision:

- **The matrix is fixed at build time.** It is **never** read from the server, from remote config, or from an over-the-air update.
- **A platform gains a feature only through a store build that Apple or Google reviews**, with the feature named in the review notes.
- Anything that could switch a reviewed build's features afterwards is a **hidden or dormant feature under Guideline 2.3.1** — the kind of thing that gets an app removed, not just rejected. That is why the module imports nothing and why the values are frozen literals: there is no seam to wire a server flag into.

⚠️ **This is a different thing from a server flag, and the two must not be confused.** Server flags such as Tides+'s paywall switch or `QUESTIONS_ENABLED` decide behaviour *for users*; the matrix decides which features *a reviewed binary contains*. Moving a matrix value to the server — even "just for iOS", even "just to test" — breaks the rule. A user's own opt-in (`User.dreamJournalEnabled`) is fine: it is the user's choice inside a feature the reviewed build already shows.

## Astrology gating — the `astrologyOn` choke point (feature 04)

The iOS cut was built as a series of **behaviour-neutral** PRs (foundation, onboarding, Settings, You, Echoes, share, Journey, notifications + Today, legal notice) that read the matrix while it still said `['android', 'ios']`; one last PR flips the line. **Merge order matters: every gating PR first, the flip last** — the flip is the only PR that changes iOS behaviour, and it must ship in the reviewed store build whose review notes describe it. Inventory and PR split: `.claude/new-features/specs/ios-04-astrology-inventory.md`.

- **`astrologyOn(user, platformCarriesAstrology)`** (`apps/mobile/src/modules/tides/lib/astrology-on.ts`) = `carried && user !== null && effectiveAstrologyEnabled(user)`. It replaces the client's direct reads of `effectiveAstrologyEnabled` at the 16 call sites that drive astrology surfaces and logic. Same shape as `dreamJournalOn`: in components `astrologyOn(user, usePlatformFeature('astrology'))`, outside them `isPlatformFeatureAvailable('astrology', Platform.OS)`. No wrapper hook.
- **`effectiveAstrologyEnabled` itself is never changed** — the server reads it in 14 places, and `@tides/astro` must not depend on `@tides/models`.
- **Never mask the user object instead.** Writing `astrologyEnabled: false` into the client's auth store looks like a one-line gate, but onboarding snapshots persist it and anything that echoes the user back to `PATCH /me` would silently turn astrology off on the person's Android phone. Stored `astrologyEnabled` and birth data are never altered by the iOS cut — only not surfaced.
- **`isAstrologyItem`** (`.../lib/is-astrology-item.ts`) drops astrology templates from `/insights/active` when the platform does not carry astrology. Its spec is exhaustive over `getAllInsightTemplates()` and the pattern manifest, so a new template that is not classified fails the build.
- Surfaces that do not read the user's flag at all (onboarding routing, the Settings birth section and moon-sign row, the daily-reminder body, the legal "What changed" clauses) each get their own matrix gate.
- The server gets an additive capability header (`X-Tides-Features`, plus platform and app version). **No header = today's behaviour**, so shipped Android 1.1 clients are unaffected.

## How the iOS posture is proven

- `apps/mobile/src/core/app/ios-astrology-posture.spec.ts` runs the **real** matrix with `Platform.OS = 'ios'` and an astrology-ON account holding full birth data, across Today, Journey, Echoes, You, Settings, onboarding, the notification scheduler, the legal notice and the request headers — and the same account on Android as a sanity check. Reverting the flip fails 22 of its 30 tests.
- `packages/translations/src/apple-posture-ios-reachable.spec.ts` scans the iOS-reachable key families for astrology vocabulary in all three locales.
- ⚠️ **The test environment's default `Platform.OS` is iOS.** After the flip, any spec that renders an astrology surface without pinning a platform silently starts testing the iOS path (`OnboardingWizard.view.spec.tsx` failed 20 tests this way). Pin the platform explicitly in any new astrology spec.
- A real-build walk on the iOS 18.6 simulator (2026-10-10) found zero astrology on every screen for an astrology-ON account, and the stored astrology/birth data unchanged: `.claude/qa-reports/ios-04-simulator-posture-and-health-2026-10-10.md`.
- The astrology code and strings remain in the iOS JS bundle, unreachable. That matches 04 ("the code stays in the repo"); a stricter "not in the binary" reading would need Metro platform files and is an open decision.

## What it does not do

- `essays` is declared but nothing reads it yet (feature 03).
- No per-user feature flags, no A/B framework. Out of scope by design.

Related: [[Dream Journal]] · [[Packages]] · [[App Store & iOS]] · [[Direction 2026-09]] · [[Astrology Layer]]
Source: PR #192, `packages/models/src/types/platform-features.ts`, `packages/ui/src/hooks/use-platform-feature.ts`, `packages/ui/src/components/platform-feature/`
