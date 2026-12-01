---
tags: [ops, known-issue, decision]
---

# Google Sign-In & OAuth

The single most error-prone surface. GCP project **`227566637060`**.

## How it works
The app configures with the **web** client id only (`227566637060-sqj3va4...`). Google sets the ID token `aud` to the web client even for native sign-in, so the server verifies against `GOOGLE_WEB_CLIENT_ID`. But Google **also requires an Android OAuth client** (package + signing **SHA-1**) to *exist* in the project — otherwise `signIn()` throws **`code=10 DEVELOPER_ERROR`** *before* any `/auth/google` POST (server logs stay empty). See [[Auth & Sessions]].

## OAuth clients (project 227566637060)
| Client | Type | Notes |
|---|---|---|
| **Tides server** | Web | `...sqj3va4...` — the `webClientId` the app + server use |
| **Tides Android (Play app signing)** | Android | the Play-managed re-signing key's SHA-1 — for store builds |
| **Tides Android Local DEV** | Android | `...jeub...` — older SHA-1 (likely lost EAS dev keystore) |
| **Android Local DEV** (new, 2026-06-27) | Android | `...20tuf6...` — `com.tidesmobile.app` + Expo **debug-keystore** SHA-1 `5E:8F:16:…:F6:25`. Makes local sideloaded builds sign in. |

## Which build can sign in to which server
- **Play / prod build** → Railway (prod SHA-1 registered). ✅
- **Local debug-keystore APK** → local server, **only** after the Expo debug SHA-1 is registered (the 2026-06-27 fix). Cleartext to localhost also requires the release-manifest override — see [[Build & Release]].
- Local/bundletool/preview APKs **can't reproduce** the *Play-signing* DEVELOPER_ERROR (different key) — verify that class of bug only on **Play-delivered** builds.

## Debugging order
1. Surface the JS error **`code`** (instrument the `catch`) — `10` = config/SHA-1; `12501` = cancelled; `7` = network.
2. gms `GoogleSignatureVerifier: package info is not set correctly` ⇒ SHA-1/package mismatch.
3. Check Railway env vs `apps/server/.env.example` before suspecting Play Services.

## iOS configuration (2026-08-11/12, `9c22ce50`, `9d8d7401`)
iOS has no `code=10 DEVELOPER_ERROR` class of bug — there's no Android-style SHA-1/package registration step — but it needs its own OAuth client, distinct from the Android ones above.

- **`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`** — a Google Cloud **iOS OAuth client**, read by `readIosClientId()` in `apps/mobile/src/core/services/auth/google-client.ts`. Passed into `GoogleSignin.configure` as `iosClientId` only on `Platform.OS === 'ios'` and only when non-empty; Android's `configure` call is untouched. **It must be set in `apps/mobile/eas.json`** (both `preview` and `production` `env` blocks) — see the incident below for why that sentence exists.
- **`iosUrlScheme`** — the iOS client id's *reversed* form, set in `apps/mobile/app.json` (`expo.ios.infoPlist` → the Google Sign-In config plugin), currently `com.googleusercontent.apps.227566637060-vcol9niggl280mm8movut3h863oraqkg`. Without it, completing the Google sign-in sheet on iOS leaves the browser open with nowhere to return to — the reversed scheme is what lets the OAuth redirect close back into the app.
- **The server needs no change.** `@react-native-google-signin` mints an `idToken` whose `aud` is still the **web** client id on both platforms — the same `verifyGoogleIdToken` path documented above handles iOS sign-ins unmodified.
- Preferred over `GoogleService-Info.plist` deliberately — that file is a Firebase artifact, and Tides uses no Firebase.

## 🔴 The var that was documented but never set (2026-08-24, Sentry `REACT-NATIVE-A`)

**iOS Google Sign-In was dead in production for every user of build `1.0.0+4`** — 6 events, 5 real users, iPhone and iPad, from App Store release until caught. The native module threw:

> `RNGoogleSignin: failed to determine clientID - GoogleService-Info.plist was not found and iosClientId was not provided.`

**Root cause.** `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` was set in **no location in the repo** — not `eas.json`, not the gitignored `.env.local`, not `.env.example`. The section above documented the variable as though configuring it were done; only the *reader* ever existed. `configureGoogleSignIn()` responded to the absence by **quietly dropping the parameter** (`...(iosClientId ? { iosClientId } : {})`) and warning only under `__DEV__` — so it looked fine on a dev machine and was broken for every shipped iOS user, with no telemetry until someone tapped the button.

**The value was recoverable from the repo**: the iOS client id is the `iosUrlScheme` reversed, so `com.googleusercontent.apps.227566637060-vcol9niggl280mm8movut3h863oraqkg` ⇒ `227566637060-vcol9niggl280mm8movut3h863oraqkg.apps.googleusercontent.com`. It is a **public identifier** shipped inside the binary, not a secret — which is why it belongs in `eas.json` beside the web client id rather than in an EAS dashboard secret.

**Fixed** on `claude/sentry-ios-hotfixes` (`0f97a032`): the var added to both build profiles and to `.env.example`, and both missing-client-id paths now report once to Sentry at `level: 'error'`, mirroring `reportMissingApiKey()` in `apps/mobile/src/core/services/purchases/revenuecat.ts`. Reaching users needs a **new EAS build** — `eas.json` is build-time only.

**The transferable lesson — a `__DEV__`-only warning is not an error path.** Any config value that is (a) read from `process.env`, (b) optional-by-omission in the code, and (c) only complained about under `__DEV__` is a silent production failure waiting to ship. Two of these existed side by side: this one, and the RevenueCat key, which had already been given real reporting. Prefer the RevenueCat pattern. Note also that `eas.json`'s `env` block **shadows** EAS dashboard environment variables of the same name, so a wrong dashboard value is now masked rather than corrected.

Related: [[Auth & Sessions]] · [[Known Issues & Fixes]] · [[EAS Project Recovery]] · [[Build & Release]] · [[App Store & iOS]]
Source: project memory (`project_play_app_signing_google_signin`, `feedback_google_signin_debug`, `project_local_signin_release_blockers`), `apps/mobile/app.json`, `apps/mobile/eas.json`, `apps/mobile/src/core/services/auth/google-client.ts`, Sentry `na-ryg/react-native` issue `REACT-NATIVE-A`
