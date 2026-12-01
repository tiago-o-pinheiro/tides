---
tags: [ops, launch]
---

# Build & Release

> Everything below is **Android/Play**-framed, which is what shipped first. The iOS build track — profiles, the mandatory `ios.deploymentTarget: 16.4`, prebuild verification, and the Apple-side blockers — lives in [[App Store & iOS]].

## Mobile (EAS)
- **Store/production builds:** `eas build --profile production`. `appVersionSource: remote` with `autoIncrement` → **versionCode auto-increments server-side** (no GH Actions CI builds during beta; the manual `eas build` is the trigger).
- **Profiles** (`apps/mobile/eas.json`): `development` (dev-client), `preview` (internal), `production`. Each pins `EXPO_PUBLIC_*` env (API URL, web client id, Sentry DSN, feedback email).
- ⚠️ **Never iterate on EAS builds for debugging.** Reproduce/fix on a **local release APK + adb device**; build EAS only once the issue is solved. See [[Local Dev & Device Testing]].

## Local release APK recipe (device debugging)
```bash
# from apps/mobile, with EXPO_PUBLIC_* + Sentry-disable env exported:
SENTRY_DISABLE_AUTO_UPLOAD=true SENTRY_DISABLE_NATIVE_DEBUG_UPLOAD=true \
  npx expo prebuild -p android --clean --no-install
cd android && ./gradlew :app:assembleRelease \
  -PreactNativeArchitectures=arm64-v8a --no-daemon
```
- Release `buildType` signs with the **debug keystore** (SHA-1 `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`) → installable. That SHA-1 must be a registered Android OAuth client or sign-in fails — see [[Google Sign-In & OAuth]].
- `eas build --local` fails on this Mac twice (lost `SENTRY_AUTH_TOKEN` secret; reanimated↔worklets `.so` link in monorepo). The prebuild+gradlew route is the working local path.
- A **release build blocks cleartext HTTP** to a local server — debug allows it. For local-server testing, add `usesCleartextTraffic="true"` to `android/app/src/release/AndroidManifest.xml` (gitignored; wiped by `prebuild --clean`). Production is HTTPS so unaffected.
- ⚠️ **`apps/mobile/.env.local` normally points `EXPO_PUBLIC_API_URL` at the local Docker server** (`http://localhost:8472/api`), with the Railway URL commented out beneath it. A build for device testing against **production** must export the Railway URL inline — `export EXPO_PUBLIC_API_URL=https://tides-mobile-production.up.railway.app/api` — which wins over the `.env` files. Forget it and the APK silently talks to a server that isn't running. Exporting inline beats editing `.env.local`, which is personal untracked config.
- ⚠️ **A local release rebuild silently ships a stale JS bundle when the edit lives in `packages/*`.** The RN Gradle plugin's bundle-task inputs do not cover monorepo siblings, so `:app:createBundleReleaseJsAndAssets` reports UP-TO-DATE, the install succeeds, and the app runs the old JavaScript with **no error at all**. Force it: `./gradlew :app:createBundleReleaseJsAndAssets --rerun`, confirm the log says the task *executed*, then `assembleRelease`. Edits inside `apps/mobile/src` invalidate normally. Hit again 2026-09-17 during the button-register pass, where a `packages/styleguide` typography deletion would otherwise have been invisible on the emulator.
- ⚠️ **Never pipe `./gradlew` through `tail`/`head` to shorten output** — the pipeline's exit status is the *pager's*, so a `BUILD FAILED` reports success and you install a stale APK from a previous run. Redirect to a file and echo `$?` instead. (Cost an install-failure misdiagnosis on 2026-07-28: the real error was Sentry's source-map upload failing because `SENTRY_AUTH_TOKEN` lives in `.env.local`, which Gradle does not read.)
- Checking whether a local build can replace what's on the device: `adb shell dumpsys package com.tidesmobile.app | grep -E "installerPackageName|signatures|versionCode"`. **`installerPackageName=null` means the installed build was sideloaded**, so a debug-keystore APK installs straight over it; a Play-installed build cannot be replaced this way. See [[Known Issues & Fixes]].

## R8 minification + resource shrinking (enabled 2026-07-24, `855c840`)
Release builds now run R8 (shrink + obfuscate + resource-shrink). All config lives in `app.json` `expo-build-properties` — `enableMinifyInReleaseBuilds`, `enableShrinkResourcesInReleaseBuilds`, and `extraProguardRules` carrying `-keep class expo.modules.notifications.** {*;}` (the **only** dependency needing a manual rule: expo-notifications ships a proguard file that is *orphaned upstream* — never wired into its build.gradle; every other reflection-sensitive lib — RevenueCat, Google Sign-In via play-services-auth, Sentry, reanimated, svg, expo-location — ships working consumer rules, verified by unzipping the actual AARs). `extraProguardRules` is purged-and-reapplied by prebuild, so EAS builds carry the rule durably; the git-ignored `android/` copies are local mirrors only.
- **Local release builds MUST export `SENTRY_DISABLE_AUTO_UPLOAD=true`** — sentry.gradle execs sentry-cli in `doLast` and a missing auth token **hard-fails the build**. EAS (with `SENTRY_AUTH_TOKEN` set) uploads `mapping.txt` normally → readable crash stacks.
- Conservative first pass: still `proguard-android.txt`. **Sanctioned follow-up:** switch to `proguard-android-optimize.txt` once a minified EAS build has soaked in prod.
- **First minified EAS build: versionCode 15** (build `9ced7f73`, 2026-07-24, engagement-phase0 branch) — built clean with the Sentry mapping upload succeeding on EAS; AAB handed to Tiago for closed-testing upload. Pre-build required an expo-doctor fix (`a38c573`): 4 SDK-54 patch bumps + deduping a split expo resolution (root + workspace both depend on expo; conflicting lock entries create two physical copies — clean reinstall after aligning ranges fixes it).
- Verified 2026-07-24 on-device (release APK, prod server): 10/10 surfaces pass — cold start, all tabs, Tú, settings incl. reminder hour, live geocoded location, RevenueCat offerings with real prices, notifications toggle round-trip; zero FATAL/ClassNotFoundException/NoSuchMethodError. `mapping.txt` (46 MB) + `usage.txt` prove R8 ran. ⚠️ Installing a release APK **replaces the dev client** (same package id) — reinstall the dev client for Metro work.

## ⚠️ expo-doctor → EAS regen chain
`expo-doctor` failures cause EAS to **wipe `android/` and regenerate** from installed plugin versions. If those don't match the SDK, the build boots into `[runtime not ready] defineProperty`. The `55.x` line of `expo-{location,notifications,build-properties}` is **SDK 55, not an SDK 54 patch**. Treat doctor failures as **build-blockers**. Never exclude `@sentry/react-native` from expo-doctor.

Related: [[Local Dev & Device Testing]] · [[Known Issues & Fixes]] · [[EAS Project Recovery]]
Source: project memory (versionCode strategy, no-EAS-for-debug, prelaunch audit, expo-doctor chain, local signin blockers)
