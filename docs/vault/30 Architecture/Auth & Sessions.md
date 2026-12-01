---
tags: [architecture]
---

# Auth & Sessions

**Google Sign-In was the only auth provider in v1; Sign in with Apple now ships alongside it on iOS; email + password is landing as a third (2026-09-15).** Client landed 2026-08-12 (`b69e8266` feat, `2733cbfb` Apple-first-on-iOS, `446f4c24` tests); iOS build 4 carrying it was submitted to Apple 2026-08-17 — see [[App Store & iOS]]. JWT access + refresh tokens; sync after auth.

Whatever the provider, **one shape comes back**: `issueAuthSession` is the single exit, so no provider can drift into a response a shipped client does not already parse. Treat that as the invariant this whole page defends.

**Admin sign-in record (2026-09-20, local implementation).** `issueAuthSession` now creates the session and updates nullable `User.lastSignedInAt` in one transaction. Refresh-token rotation never advances it; existing accounts remain unknown until their next successful sign-in. Unlike session rows, this one timestamp survives session cleanup and is erased with the account. Migration `20260920120000_user_last_signed_in` and the disclosure alignment recorded in [[Product Admin]] are release prerequisites.

## Google flow
1. `GoogleSignin.configure({ webClientId, offlineAccess: false })` — `webClientId` = the **web** OAuth client (`...sqj3va4...`). Google sets the ID token `aud` to the web client even for native sign-in, so the server verifies against `GOOGLE_WEB_CLIENT_ID`.
2. `GoogleSignin.signIn()` → `idToken`.
3. `POST /auth/google { idToken, locale }` → `AuthSession { accessToken, refreshToken, user }`.
4. `setTokens(...)` → `authStore.setAuthed(user)` → `writeUserCache(user)`.
5. Token refresh via `POST /auth/refresh`; rejection → evict to guest. See [[Offline Outbox & Sync]].

## Sign in with Apple — server and client both shipped (2026-08-11/12)
Guideline **4.8** makes this mandatory, not optional: a Google-only app is an automatic rejection. Android stays Google-only. **Server and client are both committed and green** (server 625 tests; client adds `apple-client.spec.ts`, `apple-revocation.spec.ts`, `use-apple-revocation.spec.tsx`, `apple-identity.spec.ts` in `446f4c24`). Apple is offered first on iOS, Google recedes to the quiet variant (`2733cbfb`) — see [[Onboarding Flow]].

**Both providers now return one shape.** `issueAuthSession` was extracted (`4679f0a9`) so `POST /auth/apple` and `POST /auth/google` mint an identical `AuthSession`. This is what keeps the change **additive** to the wire contract — the shipped Android client reads the Google response and nothing about it moved. Verifying that `POST /auth/google` still returns an identical `AuthSession` is a standing regression check, not a one-off.

**Verification** (`apps/server/src/services/auth/apple.ts`, `d3a40b97`): the identity token is checked against Apple's **JWKS** at `appleid.apple.com/auth/keys` — issuer, audience, expiry, nonce. A **native** app uses the **bundle ID as `client_id`**; there is no Services ID. `appleId` + `appleRefreshToken` are **nullable** columns on `User` (`59b74cd1`).

**Sign-in latency (2026-08-24, `4120dc10`).** The exchange used to run *after* the JWKS verify, in series, and neither Apple POST had a timeout — every iOS login paid two sequential unbounded Apple round-trips before the DB transaction, which is what made sign-in feel slow (founder-reported). Verify and exchange now run concurrently via `Promise.all` (safe: the exchange never throws, so a verify rejection leaves no unhandled rejection), and both `auth/token` and `auth/revoke` POSTs abort at 4s into their existing null/false failure paths; JWKS keeps an explicit, generous 8s bound so a slow network never falsely rejects a valid token. A timed-out exchange costs only revoke-on-delete for that user, never the sign-in.

**Revocation is not optional.** Apple requires an app offering SIWA *and* in-app account deletion to call `auth/revoke` on delete (`00c4c5c0`). That is why the client must send the `authorizationCode` and the server must exchange and persist a refresh token **at sign-in** — there is no way to obtain one later.

⚠️ **The config degrades silently, by design, and that is the trap.** `appleConfig` (`config.ts`) makes only `bundleId` required — and even that *falls back* to `com.tidesmobile.app` rather than throwing, on the reasoning that it is public and a missing env must not take the server down. `teamId`, `keyId` and `privateKey` are **optional**: when absent, **sign-in still works and only revocation degrades**. That is the right availability trade, but it means a production deploy missing the `.p8` credentials will happily sign users in while silently failing an obligation Apple *requires* — with no error surfaced at sign-in, and the failure only reachable at account deletion. Note also `APPLE_PRIVATE_KEY` is normalised for `\n`-escaped env values, which is how the `.p8` will arrive in Railway.

**`isAppleRevocationConfigured()` is now asserted on, three ways (`1d9a3b9e`, 2026-08-12).** `app.json` still carried a placeholder Team ID at the time and the three `APPLE_*` env vars were unset — every account deletion would have skipped Apple revocation silently, only discoverable at deletion time, while both published legal documents state that revocation happens. Fixed with: a greppable `[apple:revocation]` boot-time log, production-only, naming the missing variables (does not crash — local dev legitimately runs without them); `bun run preflight:ios`, which exits non-zero while `app.json` or `eas.json` still hold a `REPLACE_WITH_` placeholder, naming the file, the JSON path, and where the real value comes from; and unit tests against fixtures rather than the live repo, so the suite stays green until the gate actually matters. `preflight:ios` is deliberately not wired into `test` or `typecheck` — a permanently-red suite trains everyone to ignore red.

### The client (`b69e8266`, `5b7ef15b`) — the two things that are easy to get wrong
**Nonce ordering is correct, and worth stating so nobody "simplifies" it.** `apple-client.ts` generates a `rawNonce`, computes `hashedNonce = SHA256(rawNonce)`, sends the **hashed** value to Apple, and sends the **raw** value to the server. Apple echoes the digest into the token's `nonce` claim; the server re-hashes the raw value and compares. Inverting this is the classic SIWA bug.

**RESOLVED same day it was flagged (`e3837552`, 2026-08-12).** The server briefly accepted both the hashed *and* the raw form (`apple.ts:70`, `nonceClaim !== sha256Hex(rawNonce) && nonceClaim !== rawNonce`), with a comment claiming "either match proves the caller holds the raw nonce" — false for the second disjunct, since there the raw nonce *is* the token's own claim and anyone holding the token could echo it back and pass. The fallback served no shipped client (Tides is native-only, bundle ID as `client_id`, no Services ID, and the client always hashes), so it was removed outright: the comparison is now `nonceClaim !== sha256Hex(rawNonce)` alone, and the regression test that had asserted the raw form was *accepted* now asserts it is *rejected* with `APPLE_NONCE_MISMATCH`. Never an open door — the token was still audience-bound, Apple-signed and short-lived — but defence-in-depth is no longer weakened.

**The name is returned exactly once, and the code treats that as a crash-safety problem, correctly.** `resolveFullName` writes the offered name into the Keychain (`tides.applePendingName`) **before** the server round-trip and clears it only after success, so a crash between Apple's response and the server call does not lose the name forever. On re-sign-in Apple sends `fullName: null` and the server's `nameFill()` returns `{}` when a stored name already exists, so it is never overwritten with nothing. Two device-only keys — `tides.appleUserId`, `tides.applePendingName` — both cleared by `clearAppleIdentity()` on sign-out; same *device-scoped state that outlives the account* class as the notify-prefs defect above.

**Revocation is watched, never polled** (`5b7ef15b`, corrected 2026-08-12): `addRevokeListener` → `performSignOut`, guarded by a stored `tides.appleUserId` so a process-wide Apple event cannot sign out a Google-only session.

⚠️ **The `getCredentialStateAsync` half was removed, and must not come back.** Polling it signed users out on *every* Apple sign-in. Root cause: `ASAuthorizationAppleIDProvider.getCredentialState` reports `.revoked` — the enum's zero value — with a **nil error** when it cannot determine state, so "revoked" and "could not determine" are the same value at the JS boundary. Confirmed on device: AuthKit logged `AKAuthenticationError -7084` internally while the completion handler received no error, and patching `expo-apple-authentication` to reject on error changed nothing because the error never reaches it. Two earlier fixes failed against this — excluding `NOT_FOUND` (`6fb61390`), then corroborating against a sentinel Apple id (the sentinel returned `NOT_FOUND` while the real id returned `REVOKED`, so it corroborated the very reading it was meant to catch). **Accepted trade-off:** a user who revokes in iOS Settings while the app is *closed* is no longer signed out on next launch, because the event only fires while the process runs. That is strictly better than signing every user out on every sign-in. See [[Known Issues & Fixes]].

## Email + password — the third provider (2026-09-15, branch `feat/email-auth`)

**Why it exists.** Apple rejected iOS under **4.3(b)**, and the fix needs App Review to open an account *already full of data* rather than a first-run. With only Apple and Google there is nothing to type into App Store Connect's review-credentials field. It also stands on its own: it is the only sign-in that works without Play Services or an Apple ID. See [[App Store & iOS]].

**Wire contract untouched, deliberately.** Nothing was added to `Models.User` or `AuthSession` — not `hasPassword`, not `emailVerified`. All new surface is new endpoints (`/auth/email/*`) plus nullable columns. A shipped 1.0.0 client parses exactly what it parsed before.

**Hashing is `node:crypto` scrypt, not argon2 or bcrypt** — the server carries zero native modules and builds in Docker, and neither of those is worth the build risk. N=65536, r=8, p=1, 16-byte salt, and a **versioned encoded string** (`scrypt$N$r$p$salt$hash`) whose params are parsed back *out of the stored value*, so a future params bump never invalidates an existing hash. `maxmem` must be raised above the 32 MiB default or it throws at these params.

⚠️ **64 MiB per derivation is the only memory-heavy thing in the product**, so derivations are bounded by a two-wide semaphore. Without it a burst of logins is an OOM on a small Railway instance. Rate limits are the other half: login 5/min, confirm 10/min, reset 5/hr, and the send routes 10/hr per IP — raised from 3/hr because carrier NAT and shared office wifi put real people behind one address. The per-address five-minute throttle in `issueEmailAuthCode` is the actual anti-flooding protection; **IP limits alone never protect a mailbox, because one address can be attacked from many IPs.**

**Codes, not links.** Confirmation and recovery are six-digit codes typed back into the app — no deep links, no `apps/web` pages, no universal-links or assetlinks configuration, and nothing an email client can rewrite. 15-minute TTL, five attempts, single-use, one live code per (user, purpose). Stored as a salted SHA-256; the digits exist only in the email.

**Every response is non-enumerating.** Register, forgot and resend all answer an identical empty 204 whatever happened, and register hashes the password *before* the lookup so every branch pays for exactly one derivation — the response gives nothing away by content or by timing. This is a privacy decision, not a tidiness one: Tides is mental-health-adjacent, so *whether a given address has an account here* is itself sensitive. Login answers one generic 401 for wrong-password, unconfirmed, and no-such-account alike, and runs a dummy derivation when no row matches.

### ⚠️ Trap 1 — the password must bind to the **code**, never to the row

The first implementation opened the account on `User.passwordHash` — written by whoever called `/auth/email/register` **first**. Confirm took only `{ email, code }`, so the person holding the code and the person who chose the password need not be the same human. Mallory registers `victim@example.com` with her password; the victim's genuine signup is absorbed into that row; the victim confirms from their own mailbox; the account opens on **Mallory's** password.

**The instructive part: the obvious fix is the same bug reversed.** Overwriting the hash on re-registration just lets Mallory overwrite the victim's *pending* signup instead. Neither ordering is safe, because the flaw is that the password is bound to the row rather than to the credential that proves mailbox control.

Fix: the candidate hash lives on `EmailAuthToken.candidatePasswordHash`, register never writes `User.passwordHash`, and confirm takes `{ email, code, password }` and verifies the password against the hash bound to *that specific code*. This also dissolves a UX dead end for free — the password the user just typed is now the one that activates.

**The attempt counters are split, and the reasoning is the transferable part.** The first instinct was to have a wrong password burn one of the five code attempts, so it could not be a free oracle. That punishes the wrong person: with a five-minute per-address throttle and 10 sends/hour, a user who mistypes *their own* password twice destroys a code they cannot get back. The opposite instinct — let the route rate limit handle it — leaves an unbounded oracle in which every guess costs a 64 MiB derivation. So: **code is checked first** and a mismatch burns one of five (`EMAIL_CODE_INVALID`); only once the code is correct is the password checked, and a mismatch burns one of ten on a separate `passwordAttempts` column (`EMAIL_CREDENTIALS_INVALID`). Either cap consumes the token.

Distinguishing those two errors leaks nothing: to see the credentials error at all you must already hold a valid code. ⚠️ **That split must not leak backwards into `login`,** whose single generic 401 across wrong-password, unconfirmed and no-such-account is load-bearing for non-enumeration.

Consequence for the client: it carries the password from Create Account into Confirm **in memory only** — never SecureStore, never a serializable nav param — and the confirm screen must have a re-ask fallback for cold starts, or a user who comes back to the email next morning is stranded behind a rate limit.

`User.emailRegistrationStartedAt` marks a row this flow may claim. Deriving that from *"a pending verify token exists"* looks equivalent and is not: once tokens are purged (below), their absence stops meaning anything, and a user who exhausted five attempts would fall into the orphan branch and be permanently unable to register.

Consequence for the client: it carries the password from Create Account into Confirm **in memory only** — never SecureStore, never a serializable nav param — and the confirm screen must have a re-ask fallback for cold starts, or a user who comes back to the email next morning is stranded behind a rate limit.

### 🔴 Trap 2 — `emailVerifiedAt` is null for *every existing user*

Both provider use-cases adopt an existing row found **by email**. That was safe only because a row could previously exist for one reason: a verified provider made it. Email registration breaks that premise, so `provider-password-takeover.ts` makes a verified Google/Apple identity *take over* an unconfirmed password row — clearing the hash and its tokens and bumping `tokenVersion`.

**The landmine is the predicate.** Once the candidate hash moves onto the token, an unconfirmed registration has a **null** `passwordHash`, which invites simplifying the test to `!emailVerifiedAt`. That column is brand new and backfills to null, so **every existing Google and Apple user matches it** — the takeover path would fire on the entire user base at next sign-in and sign everyone out. The predicate must demand positive evidence of a password registration:

`emailVerifiedAt === null && googleId === null && appleId === null && (passwordHash !== null || a pending verify token exists)`

Guarded by named regression specs: *an existing Google user with `emailVerifiedAt === null` signs in, is not taken over, and `tokenVersion` does not move* — and the same for Apple.

**Generalise both traps:** this is the third time on this page that adding a provider made an existing branch trust a row shape it was never written for (see the `email_verified` section below). When adding an identity provider, the question is never only *"is the new path safe"* — it is *"what shape of row does it create, and which existing branch now trusts that shape?"*

### Trap 3 — the three things the DPIA pass caught that the build did not

All three were found by [[Legal & Privacy|tides-legal]] reviewing a feature that was already green, which is the argument for running that pass on security-adjacent work rather than deferring it:

- **`/email/forgot` was an enumeration oracle in its timing.** The one endpoint whose entire purpose is refusing *"does this address have a Tides account"* answered it with a stopwatch: a miss returned after one indexed SELECT, a hit ran a transaction and an **awaited** HTTP round-trip to Resend. `resend-confirmation` had the same shape. Fixed by taking the send off the request path entirely (dispatch and log, never await) and running a dummy derivation on the miss branches, so one constant-cost operation dominates both. **Generalise: a constant-time *response body* is not constant time.** Non-enumeration is a property of the whole handler, and an awaited network call inside one branch destroys it.
- **`EmailAuthToken` rows were never deleted** — marked `consumedAt` and kept forever, a permanent per-user log of every confirmation and reset with failed-attempt counts. That is behavioural history the published policy says Tides does not keep (Art. 5(1)(e)). The tell was already in the schema: an `@@index([expiresAt])` that no query used. Now deleted on success, supersession and exhaustion, plus an hourly purge of rows expired over 24h.
- **The code digest had no pepper.** `sha256(tokenId + ':' + code)` with the id in the same row yields all 10⁶ candidates in milliseconds from a leaked backup — decorative against the only attacker it exists to stop. Now an HMAC keyed by `EMAIL_AUTH_CODE_PEPPER`.

### Trap 4 — a throttle only protects the paths that go through it

Two gaps found by asking the implementer, after everything was green, *"what hole is still here?"* — a question worth asking explicitly, because both were invisible to the test suite.

- **The per-address throttle was bypassable by the paths that issue no code.** The two *"you already have an account"* notices send mail without creating a token, so they never touched the five-minute per-address window and sat behind the per-IP limit alone — meaning anyone who knows an address could have Tides mail a real person repeatedly from rotating IPs. Not a compromise, but unsolicited mail to a third party triggered by a stranger. Fixed with a third `EmailAuthToken` purpose, **`notice`**, carrying no code and existing purely as the throttle marker; it expires with the window it enforces and the same hourly purge removes it. No migration — `purpose` is a string column. **Generalise: a rate limit enforced by a side effect of one branch is not a rate limit.**
- **`resend-confirmation` now requires the password too** (`{ email, password, locale? }`), and the re-sent code binds to it exactly as registration does. Previously it could hand a caller a code bound to a *stranger's* candidate password — no compromise, but a dead end whose only exit was a rate-limited re-registration. Fixing it at the root also retired a stored-candidate lookup: login's unconfirmed branch now binds `user.passwordHash`, the one password that caller has just proved they know, rather than reaching for a guessable stored value.

⚠️ For the client this means **resending a code needs the password in hand.** Invisible in the happy path (it is held in memory); in the cold-start fallback the password field must be filled before resend can fire. The tempting shortcut — persisting the password so resend is easy — is refused: it would undo the memory-only constraint the whole confirm design rests on.

### Verified on device (emulator, 2026-09-15)

Both merge gates cleared on `tides_android12`, debug build against the Docker server with
`adb reverse tcp:8472`:

- **Boot** — three new Reanimated call sites and a new `NavigationContainer` in `Login.view.tsx`, and
  the app launches clean: no red screen, no `AndroidRuntime` fatal, Tides the resumed activity. This
  gate exists because a green suite has shipped a boot crash here before.
- **Keyboard avoidance** — with the IME open on Sign in, the commit pill and both ghost lines stay
  fully visible; nothing is occluded. This is the one thing no unit test could establish, since the
  seam arithmetic proves only that numbers propagate.
- **End to end** — register → code read from the console provider → confirm → login, driven from the
  UI, with the server logging `/api/auth/email/login → 200`. A wrong password at confirm returned
  `EMAIL_CREDENTIALS_INVALID` **without burning the code**, which is the split-counter design working
  in the real system rather than in a mock. Reset then invalidated the old password and accepted the
  new one, and `EmailAuthToken` was left **empty** — the delete-on-success purge is real.
- **Non-enumeration held in practice:** wrong password and unknown address returned byte-identical
  401s; forgot returned 204 either way.

⚠️ **The boot assertion is stricter than "set it"** — the pepper must be **≥32 characters**, and a
29-character dev value took the server down with a clear message. Working as designed, and worth
knowing before someone sets a short one on Railway and reads the crash as a deploy failure.

⚠️ **`docker restart` does not re-read `env_file`** — it is bound at container creation, so a changed
`apps/server/.env` needs `docker compose up -d --force-recreate`. Cost a confusing cycle where a
correct 46-character pepper kept reporting as too short.

**For the App Review account:** signing in on a freshly created email account routes into the
**onboarding wizard**, because `onboardedAt` is null — correct behaviour, identical to a new Google
account, but it means the seeded review account needs `onboardedAt` set or the reviewer walks the
wizard before seeing the almanac. See `.claude/plans/2026-09-15-apple-review-account.md`.

### The kill switch, and why it fails open (2026-09-16)

`EMAIL_AUTH_ENABLED` gates all six `/auth/email/*` routes. It exists because once a build ships,
**a client-side gate in `main` is not on anyone's phone** — the trial-welcome modal proved that when
the Tides+ flags flipped. The only lever that reaches a shipped client is the response.

- **503 `EMAIL_AUTH_UNAVAILABLE`**, not 404. The questions gate chose 404 for a documented reason —
  the outbox treats 403 as transient and would retry against a dark server forever — but that
  reasoning **does not transfer**: the outbox carries only `mood-create`, `profile-patch` and
  `questions-response`; auth calls never queue. 404 would also be a lie about a registered route.
  On the shipped client the choice is behaviourally free (`readEmailAuthFailure` maps every unknown
  code to `generic`), so 503 is chosen for honesty to whoever reads the logs mid-incident.
- ⚠️ **It is an `onRequest` hook, not a `preHandler`, and that ordering is load-bearing.** Refusing
  before body parsing and schema validation is what keeps the three 204 routes byte-identical when
  off — no path has looked at the address, and no route can diverge via its own schema. Moving it to
  `preHandler` makes a malformed-body test fail (a 400 appears instead), so the guard cannot be
  quietly refactored away.
- Attached **route by route**, never as a plugin hook, because `/google`, `/apple`, `/refresh` and
  `/logout` share that plugin. Specs assert both directions, so a seventh email route cannot go
  ungated by omission.
- ⚠️ **It fails open, deliberately breaking from `boolEnv`.** The symmetric helper used by
  `tidesPlusConfig` / `questionsConfig` treats anything not `1|true|yes` as false — which here would
  mean `EMAIL_AUTH_ENABLED=enabled` silently closes sign-up for everyone. This one switches off only
  on `0|false|no|off`. **Failing open on a typo is visible when you pull the lever; failing closed is
  a silent outage.**

### No pepper in source, in any environment (2026-09-16)

The development fallback literal is gone — `EMAIL_AUTH_CODE_PEPPER` is now required in **every**
`NODE_ENV`, development included, and the boot assertion goes through the same accessor. The reason
is the one the code's own error message gives: *codes would otherwise be keyed by a value that is in
the repository.* A placeholder pepper in source is the shape of the thing a pepper exists to prevent.

⚠️ **Tests get a per-run random pepper from `apps/server/vitest.config.ts`, and that pin is
load-bearing in a way local runs hide.** On a machine with `apps/server/.env` present the suite
passes without it, because dotenv supplies the value; on a fresh checkout it does not — **17 failures
without the pin, 0 with it**, verified by moving `.env` aside. Same false-green shape as the
worktree-without-`node_modules` trap: the shared checkout supplies something CI would not.

GitGuardian flagged the old literal across the commits that touched it. No live credential was ever
in the branch — no Resend key, no JWT, no private key — so it is a true false positive, but note
that **removing it in a later commit does not clear the check**: the scanner reads every commit in
the PR, so historical findings need dismissing in the dashboard.

### Email delivery and the four fatal env vars
`EmailSender` interface with a `console` provider for dev and a **Resend** provider that is a plain `fetch` to `api.resend.com` — no SDK, no new dependency. A send failure inside a use-case is logged and swallowed, because the 204 contract must hold regardless.

⚠️ **`EMAIL_PROVIDER`, `RESEND_API_KEY`, `EMAIL_FROM` and `EMAIL_AUTH_CODE_PEPPER` must be set on Railway before this merges.** Unlike `appleConfig`, which degrades silently by design, both of these assertions are **fatal at boot** — a missing value does not disable sign-up, it stops the server starting. That is the right trade in both cases (an undelivered password reset is invisible until a user is locked out; a pepper that silently falls back to an unkeyed digest is invisible forever) but it inverts the usual failure mode, so it belongs in the deploy checklist rather than in someone's memory. See [[Backend Deploy]].

**Two ops prerequisites, neither of them code:** a verified sending domain with SPF + DKIM, and the sending domain registered in Apple's **Sign in with Apple → Email Sources** — without that, codes sent to Hide My Email relay addresses **bounce silently**, with no error and no delivery.

**Not yet built:** the mobile client. Specced in `.claude/design/email-auth-flow-2026-09-15.md` — entry is one ghost line, *"or use an email address"*, below the provider buttons, giving iOS a four-rung recession ladder so "least prominent" is visible rather than asserted. Keyboard avoidance is the highest-risk item and is a device-pass merge gate. See [[Onboarding Flow]]. Legal deltas (privacy 1.9, terms 1.6) ship in the **same release** as the behaviour — see [[Legal & Privacy]].

## Sign-out teardown was extracted — and the tests had to move with it (2026-08-12)
`performSignOut` now lives in `apps/mobile/src/core/services/auth/sign-out.ts` (`bde73011`), out of the settings-wheel hook, so both providers share one teardown. The extraction preserved every call in order.

**The instructive part is what it did to the tests.** `settings-wheel.view.spec.tsx` mocked the auth module wholesale, so once teardown moved behind `performSignOut`, its assertions on `resetTrialWelcomeFlag` / `resetTrialLapseNoteFlag` / `clearNotifySession` were asserting on functions **inside the mocked-away** function. Adding `performSignOut: vi.fn()` to the mock would have turned the suite green while deleting the coverage entirely — the assertions would have passed whether or not teardown ever ran. The fix was to split at the new seam (`9b929874`): the settings spec asserts the **handoff**, and a new `sign-out.spec.ts` asserts the **teardown**, including the two `try/catch` paths that were never covered before — `/auth/logout` failing and `GoogleSignin.signOut()` failing must both still leave `clearUserCache()` and `clearTokens()` to run, because a user with no network must still end up signed out locally.

**Generalise it:** when a mocked module gains an export that swallows behaviour the caller's tests were asserting on, the caller's assertions become no-ops that still pass. Whenever teardown or orchestration moves behind a new seam, ask what change would now make the old test fail — and if the answer is "none", the coverage moved and must be rebuilt on the other side. Same family as the mutation-analysis rule in [[Known Issues & Fixes]].

## Cold-start is offline-resilient (2026-06-30) and local-first (2026-07-15)
On launch with a token, the bootstrap renders **immediately from the SecureStore-cached user** (no blank wait on the network) and revalidates via `/me` in the background. **Only a real auth rejection (401/403) evicts to guest** — a transport failure, 5xx, or any non-`HttpError` keeps the session:
- **cache present** → instant `authed` render on the cached user; background `/me` corrects state (incl. `isPremium`) when it lands.
- **cache empty** → await `/me`; on failure, `authed-pending` (token held, no login boot): renders the bare splash, never the login screen, and silently rehydrates on `AppState` `active` + a 15s retry (JS-signal cadence, no NetInfo — mirrors the outbox-drain trigger).

This kills the old "forced re-login on a network blip" bug. The retry can't clobber an already-hydrated session (a `getState` guard). Signout / delete / 401 still call the same `evict()`.

**Eviction now also clears the notification session (2026-08-07).** Notify prefs live in SecureStore under a single device-scoped key (`tides.notifyPrefs`) and the scheduled notifications live in the OS queue — neither is keyed by user, so both used to survive a sign-out and be inherited by whatever account signed in next. `clearNotifySession()` (prefs delete + `cancelAllScheduledNotifications`) now runs in **every** teardown path: both `evict()` routes (`api-client.ts` refresh-rejection, `auth-bootstrap.ts`), the bootstrap's no-token branch, and both settings-wheel paths (sign-out, delete-account). Same class of defect as the trial-welcome flag in [[Tides+ Monetization]] — *device-scoped state that outlives the account that set it*; when adding any new persisted pref, the question to ask is which teardown path clears it.

## Refresh rotation is atomic, and reuse now ends the access token too (2026-08-07)
Rotation read the session with `findUnique` and wrote it back with an unconditional `update`, inside a transaction running at Postgres's default READ COMMITTED. Two calls carrying the same refresh token could therefore both read the pre-revocation row and each mint a live session. The revoke is now a conditional `updateMany` (`where: { id, revokedAt: null }`) whose `count` is the claim.

**The two failure branches mean different things, and must not share a response:**
- **Genuine reuse** (`existing.revokedAt` already set — a token presented *after* it was rotated): revoke the whole family **and increment `User.tokenVersion`**. The bump is the new part. `authMiddleware` validates access tokens purely against the DB's `tokenVersion`, so revoking only refresh tokens left every already-issued access token valid for its full `ACCESS_TOKEN_TTL_SECONDS` — **30 days** — after a compromise had been detected. `LogoutUseCase` already did both; this branch didn't.
- **A lost rotation race** (`count !== 1` — the token was valid and unrevoked when read, and another request rotated it microseconds later): return 401 and do **nothing else**. This is a client double-fire, not evidence of theft. Revoking the family here is actively harmful: `revokeFamily`'s `where: { userId, revokedAt: null }` runs after the winner has committed its brand-new session, so it would revoke the winner's session and bump the tokenVersion that just minted their access token — turning a benign race into a hard logout for a legitimate user. The first attempt at this fix did exactly that and was caught in review.

⚠️ **Open question for Tiago.** With the `tokenVersion` bump, a refresh whose *response* is lost in transit (server rotated, reply never arrived) now costs an immediate re-login rather than letting the user limp on a still-valid access token. That is the security-correct posture — reuse detection that leaves 30-day access tokens alive barely detects anything — but it is a sharper edge on flaky mobile networks, and this repo deliberately killed a "forced re-login on a network blip" bug once before (see the cold-start section above). If the trade is wrong, the fix is a narrow grace path, not weakening the reuse branch.

## ✅ The Google path never checked `email_verified` — and SIWA made it reachable (found 2026-08-12, fixed in `3e4e0878`)

**Resolved.** `verifyGoogleIdToken` now surfaces `emailVerified: asBoolean(payload.email_verified)` on `VerifiedGoogleIdentity` (`google.ts:10`, `:82`) and `google-sign-in.use-case.ts` throws `GOOGLE_EMAIL_UNVERIFIED` on the merge branch, symmetrical with Apple's. Kept below because the *reasoning* is the reusable part, and because the email + password provider walked straight back into the same branch three weeks later.
`verifyGoogleIdToken` (`services/auth/google.ts`) destructures only `{ sub, email, name }`; a grep of the whole server for `email_verified|emailVerified` hits the **Apple path only**. Meanwhile `google-sign-in.use-case.ts:34-42` falls back from a `googleId` miss to `findUnique({ where: { email } })` and **merges by attaching `googleId` to whatever row it finds**. The Apple use-case guards that identical branch (`apple-sign-in.use-case.ts:81`, `APPLE_EMAIL_UNVERIFIED`). Two providers, one merge, different trust rules.

**The instructive part is how a new feature made an old weakness live.** Before Sign in with Apple the merge branch was reachable only for rows with an email and no `googleId` — legacy rows in practice. **An Apple-created user is exactly that shape.** Google documents that `email_verified` must be checked before trusting the email; without it, a token asserting an Apple user's address merges into that account. Art. 9 material; Art. 32 / Art. 5(1)(f).

Fix shape: guard the **merge branch**, not all sign-ins (refusing every unverified token would lock out legitimate users for no added safety), surface `emailVerified` on `VerifiedGoogleIdentity` so the two providers are visibly symmetrical, and treat a **missing** claim as unverified — `apple.ts:41` already carries an `asBoolean` helper written for that ambiguity. `POST /auth/google`'s success contract must not change.

**Generalise it:** when adding a second identity provider, the question is not only "is the new path safe" but "what shape of row does it create, and which existing branch now trusts that shape?"

## The Android OAuth gotcha (critical)
The app references only the **web** client id in code, but Google still requires an **Android OAuth client** (package + signing **SHA-1**) to *exist* in the same GCP project, or `signIn()` fails with **`code=10 DEVELOPER_ERROR`** *before* any server call. This is the single biggest local-testing trap. Full detail: [[Google Sign-In & OAuth]].

## Account lifecycle
- Export: `GET /export-me` (JSON). Delete account is server-side and correct (but see the outbox leak in [[Offline Outbox & Sync]]).
- ⚠️ Never `adb pm clear` during verification — it wipes auth + onboarding state. Use JS reload or `am force-stop && am start`.

## No trial is granted while Tides+ is free (2026-09-06)

When `TIDES_PLUS_FREE_WHILE_SMALL` is on, both sign-up paths write `trialEndsAt: null` —
`signUpTrialEndsAt()` in `services/tides-plus/sign-up-trial.ts`, called from
`google-sign-in.use-case.ts` and `apple-sign-in.use-case.ts`. `TRIAL_DAYS` is imported by that
helper alone, so the trial length still has one source of truth.

**Why it had to be a server fix.** The flags went live on Railway on 2026-09-06 while the shipped
1.0.0 clients (Android `c8c3c1a3`, iOS `170fa481`) fire the trial-welcome modal on `isTrialOnly`
alone — the `paywallEnabled` gate was added to `main` on 2026-09-03, *after* the last build. So
every new sign-up was told it was in a fourteen-day Tides+ trial that now never ends, and pointed
at plans in a Settings section that `!paywallEnabled` removes. **A client-side gate that exists in
`main` is not on anyone's phone**; the only lever that reaches a shipped build is the response.

Safe by construction rather than by luck: `trialEndsAt` is already nullable in the wire type, and
the shipped client computes `trialActive = trialEndsAt != null && …`, so `isTrialOnly` and
`trialLapsed` both go false and neither modal can fire. Nothing was removed from a response and
nothing re-typed — a value change inside an already-nullable field is not a contract change.

**The general lesson, and it will recur:** flipping a server flag re-dates every claim the *shipped*
clients make. Before flipping one, grep the shipped build — not `main` — for the copy that asserts
what the flag used to mean. See [[Tides+ Monetization]].

Related: [[Google Sign-In & OAuth]] · [[Server]] · [[Offline Outbox & Sync]] · [[Legal & Privacy]] · [[App Store & iOS]]
Source: `apps/mobile/src/core/services/auth`, `apps/server/src/modules/auth`, `apps/server/src/services/auth`, `apps/server/src/services/email`
