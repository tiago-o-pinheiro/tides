# sky-widget — iOS home-screen widget

WidgetKit extension implementing PART ONE of
`.claude/design/widget-and-share-card-spec.md`. Built with
[`@bacons/apple-targets`](https://github.com/evanbacon/expo-apple-targets)
(`^5.0.0`, installed `5.0.0`, `peerDependencies: { expo: ">=52" }`) — a
single-maintainer plugin the author himself labels experimental. It is the
best available option for adding a native Apple target to a Continuous
Native Generation (prebuild) project, not a safe one. If it breaks on a
future Expo SDK, the fallback is going bare on iOS (running `expo prebuild`
once, committing `ios/`, and hand-maintaining the Xcode project from then
on) — that tradeoff has not been re-evaluated since this target was built
and should be re-checked before it is exercised.

**Nothing in this target has been built, run, or rendered.** Every behaviour
described in the Swift source comments and in the design spec is unverified
until a real Xcode build produces a running widget on a simulator or device.
Do not treat any of it as working until that has happened.

## Blocking prerequisites, in order

None of this has been done. Each step blocks the next.

1. **Apple Developer Program enrolment.** Required before anything else —
   there is currently no evidence in this repo that Tides has ever shipped
   to the App Store (no `ios` block in `eas.json`, no `appleId`/`ascAppId`
   anywhere, no App Store Connect references in project memory). "Add an iOS
   widget" is really "stand up iOS distribution, then add a widget."
2. **App Group registration in the Apple Developer portal**, exact string
   `group.com.tidesmobile.app`. Manual, one-time, done in the portal's
   Identifiers → App Groups section — no config plugin can do this part.
3. **`ios.appleTeamId` in `apps/mobile/app.json`.** Not present in this repo
   and deliberately not added by this change — the value was not provided
   and must not be invented. Find it in Xcode's Signing & Capabilities tab,
   or in the Apple Developer portal under Membership, once enrolment (step 1)
   is complete.
4. **An App Store Connect app record** for `com.tidesmobile.app`.
5. **EAS iOS credentials.** Take a credentials snapshot first —
   `eas credentials` → export — before touching anything. Project memory
   records an EAS project deletion that already lost secrets once
   (`[🔴 EAS project deletion recovery (2026-06-23)]`); the current
   `extra.eas.projectId` in `app.json` is the *replacement* project, and
   losing its credential state again is a real, previously-realized risk,
   not a hypothetical one.
6. **First TestFlight build.**

## Three places must agree on the App Group

The App Group string `group.com.tidesmobile.app` is declared independently
in three places:

- `apps/mobile/app.json` → `ios.entitlements['com.apple.security.application-groups']`
- `apps/mobile/targets/sky-widget/expo-target.config.js` → `entitlements['com.apple.security.application-groups']`
- The Apple Developer portal (step 2 above)

**When these three disagree, the widget renders blank, with no error and no
log.** There is nothing to catch or report on — `WidgetPayloadStore.load()`
in `Payload.swift` simply finds no `UserDefaults` suite and returns `nil`,
which is indistinguishable at the Swift layer from "no payload has been
written yet." Budget real debugging time for this; it is the single most
likely first-build failure mode, and it will not announce itself.

## `CFBundleVersion` — a silent App Store upload rejection risk

The extension's `CFBundleVersion` must equal the main app's. This project
uses `appVersionSource: remote` with `autoIncrement: true`
(`apps/mobile/eas.json`, `build.production`), which only produces a matching
version for the extension if `@bacons/apple-targets` correctly propagates
the app's remote-resolved build number down to the widget target during
`expo prebuild`. This has not been verified. If it does not propagate,
the failure mode is a rejected App Store upload, not a build error — verify
the two `CFBundleVersion` values actually match on the **first** build
before assuming this works.

## Running the parity harness

```
cd apps/mobile/targets/sky-widget/parity
./run.sh
```

Requires `bun` and a Swift toolchain (`swiftc`, ships with Xcode). It
cross-checks `MoonDisc.swift`'s `litPath` against the TS `buildLitPath`
(`apps/mobile/src/common/components/moon-phase/moon-phase.tsx`) for a fixed
grid of `(illumination, waxing)` pairs — area and left/right side, both
within tolerance. See `parity/README.md` for what it checks and why.

**Re-run this after any change to `MoonDisc.swift` or to `buildLitPath`
itself.** Neither side imports the other (see `parity/README.md`'s "why the
TS side is a copy, not an import"), so nothing enforces that automatically —
a drift between the two is a trust bug (the widget's moon would silently
stop matching the in-app moon), not a compile error.

## What this target does not attempt

- **No Swift synodic phase approximation.** The moon's illumination and
  waxing/waning state are computed once, on the JS side, from the app's real
  ephemeris (`@tides/astro`), and written into the shared payload. A
  hand-written Swift port of a synodic-month formula was explicitly rejected
  for this build — it would drift from what the app itself shows by up to
  roughly half a day of phase, which is exactly the kind of cross-platform
  disagreement `Payload.swift` and `ResolveWidgetContent.swift` exist to
  prevent. When no payload day matches, the widget draws the same "unknown"
  ring state used for a day whose own illumination came back null — never a
  fabricated new moon, and never a live on-device calculation.
- **No pre-auth payload today.** `useWidgetSync`
  (`apps/mobile/src/core/app/hooks/use-widget-sync.ts`) only mounts inside
  the authenticated app tree, so no payload is written before a user
  finishes onboarding, on either platform. The design spec's §9.2 ("a user
  who installs the widget before finishing onboarding gets a fully working
  widget") is not yet true as shipped — the widget-side code here handles
  the "no payload" case correctly (it renders the quiet ring, never an
  error), but making §9.2's promise actually true requires writing a payload
  earlier in the app lifecycle, which is outside this target.

## Disabled for iOS v1.0 — how to turn it back on

This target is **not built** in the first App Store submission. The Swift here
has never compiled, still paints the pre-PR-#91 design, and `Payload.swift`
cannot decode the `moodSlot` / `intensity` / `southern` fields the TS side now
writes. Shipping a half-ported target would have blocked the submission, so it
was switched off rather than rushed. Android widgets are untouched.

The off-switch is three entries in `apps/mobile/app.json`, and nothing else —
the `@bacons/apple-targets` plugin only discovers this directory when it runs.
Everything under `targets/` and the iOS branches in
`apps/mobile/src/modules/widget/` were deliberately left intact.

To restore, put back exactly:

1. `expo.plugins` — the bare string entry `"@bacons/apple-targets"`.
2. `expo.ios.entitlements` — the object
   `{ "com.apple.security.application-groups": ["group.com.tidesmobile.app"] }`.
   Without it EAS provisions no App Group, and `ExtensionStorage` writes
   silently no-op.
3. `expo.extra.eas.build.experimental.ios.appExtensions` — the one-element
   array for `targetName: "sky-widget"`,
   `bundleIdentifier: "com.tidesmobile.app.sky-widget"`, carrying the same
   application-groups entitlement. This is the entry that breaks EAS
   credentials if it disagrees with the Xcode project: left in place with the
   plugin off, provisioning hunts for a target that does not exist.

Then remove the `Platform.OS !== 'android'` guard at the top of the effect in
`use-widget-sync.ts` and `use-guest-widget-sync.ts`
(`apps/mobile/src/core/app/hooks/`). That guard exists only because step 2 is
undone: with no App Group, every `writeWidgetPayload` lands in a suite the app
cannot open, so the hooks would recompute the multi-day astro payload and throw
it away on every iOS foreground. Each hook's spec has a test named for that
condition — they are the ones that should fail when the guard comes out.

Before re-enabling, port `Payload.swift` to the current payload shape and redo
the widget design against PR #91; neither is a config change.
