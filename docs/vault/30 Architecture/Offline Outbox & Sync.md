---
tags: [architecture]
---

# Offline Outbox & Sync

**Offline mood + onboarding writes queue and replay** via JS signals (no NetInfo dependency, so it's OTA-able). Lives in `apps/mobile/src/core/services/outbox/`.

## The load-bearing `pending:` guard
Queued writes carry a `pending:` id prefix. **Any new network consumer of the today-entry id must honor this guard** — it distinguishes a not-yet-synced optimistic entry from a server-confirmed one. Breaking it causes double-writes or stale reads.

## Bootstrap & eviction
`bootstrapAuth()` (local-first since 2026-07-15):
- No token → clear caches + `setGuest()`.
- Token + cached user → `setAuthed(cachedUser)` **immediately** (instant render, incl. `isPremium`/`trialEndsAt`), then `GET /me` revalidates in the background — success updates store + cache; transport failure keeps the cached session; auth rejection (401/403) still **evicts** (clear query store, today cache, persisted caches, outbox, user cache, tokens → guest).
- Token + no cache → await `GET /me` (prior behavior: `authed-pending` + 15s/foreground retry on failure).

## Cross-account data leak — RESOLVED / not reproducible (re-verified 2026-07-07)
The outbox store is global (one AsyncStorage key), but replay is **user-scoped at drain time**, so a stale patch cannot cross accounts:
- Every `OutboxItem` is stamped with the queuing session's `userId` at enqueue — both production enqueue sites (`use-entry-flow-save.ts` mood-create, `OnboardingWizard.view.tsx` offline profile-patch) read `authStore` and bail if there's no user. `outbox-store` rejects any item lacking a `userId` string.
- `sync-manager.ts` `drain()` drops any head item whose `userId !== authStore.getState().user?.id` **without a network call**, and holds (never replays) while the session is guest/mid-transition. Unit-tested: *"an item owned by a different account … should drop it without any network call"* and the guest-hold case (25/25 outbox specs green).
- Settings edits now route through the outbox too (see below) — they inherit this same per-user drain guard.
- `bootstrapAuth()` additionally **clears the outbox** on auth rejection (see Bootstrap & eviction above) — a second layer.

The historical "deleted account's birth data resurfaced" report was **misattributed**: its real cause was the DOB hardcoded-default placeholder (`1992-03-14`), fixed separately (`d5afbce`). A full manual two-account offline drive was judged redundant given the deterministic unit coverage of the exact scenario and the risk to the live auth session. See [[Known Issues & Fixes]] · [[project_dob_default_placeholder_bug]].

## Settings saves are outbox-durable (2026-07-04)
Language and profile edits (name / DOB / birth time / place) from the Settings wheel used to be **fire-and-forget** `PATCH /me` — the wheel showed "Saved" and closed even when the write silently failed, and the value reverted on next cold start (a Pillar-I state-lie, found CRITICAL in the functional sweep). Now all five editable-field saves route through a shared `patchMeOptimistic` helper (`core/services/outbox/patch-me-optimistic.ts`, extracted from the onboarding wizard's proven pattern): server-confirmed or outbox-queued ⇒ "Saved" is true-by-eventual-consistency; genuine (non-network) failure ⇒ gentle error haze (`settings.save.error.haze`, EN/ES/CA/PT-BR) and the editor stays open. The language display also self-corrects when an outbox replay reconciles `auth.user` mid-session instead of one-shot-syncing per user id. Remaining fire-and-forget: the `aiReflectionsEnabled` toggle (shows no "Saved" claim, so it doesn't lie — separable follow-up).

## Per-user client cache scoping (2026-07-07, `72fee64`)
Distinct from the outbox: the **persisted React-Query caches** (`persisted-query-cache.ts`) had the *same* cross-account class the outbox already guarded, but never got the fix. The journey (mood-entries) cache used a **global** storage key; the insight caches were keyed by **locale only**. Cross-account isolation relied entirely on logout teardown running perfectly — which it didn't:
- **Symptom (verified on-device):** after a premium→free account switch, the previous user's mood entries survived in `journeyCache` and seeded the new user's `['mood-entries']` query → `findAnniversary` matched a stale entry → **bogus anniversary card**; and a deferred logout clear could wipe the new user's freshly-fetched insights → **empty Eco**. (In practice the device was also running old, un-reloaded JS still showing the premium session's state.)
- **Fix:** key every per-user cache by **user id** in both the React-Query key *and* the persisted storage key (mood-entries, active/current insights, weekly reflection, weekly horoscope, natal story — e.g. `tides.cache.moodEntries.v2.{userId}`, `…insightsActive.v2.{userId}.{locale}`). The cache factory **no-ops when no user is active** (no global blob can be read/written); a **generation-epoch guard** drops a `write()` issued before a `clear()` (kills the write-after-clear race); the warm-start seed only hydrates the current user's key and won't clobber a fresh fetch. **Logout clears caches *before* the awaited network calls**; login clears the in-memory store; confirm-flag singletons are keyed per user. Legacy global/locale-only keys are purged once on first launch. Mirrors this note's outbox `userId` drain guard.
- **Still global (follow-up):** the today-entry cache (`use-today-entry-cache.ts`, `tides.todayEntry.v1`) — same latent class; the login/logout reorder closes the practical window but it isn't per-user-keyed yet.

## Create-window bounds — replay has a 7-day horizon (2026-07-16)
`POST /mood-entries` used to accept **any** client-supplied `from`/`to` day window and `capturedAt`; since `localDayKey` derives from the window midpoint, an authenticated account could loop over arbitrary past-day windows, sidestep the one-entry-per-day `@@unique([userId, localDayKey])` throttle, and fire a paid OpenAI daily-insight dispatch per fake day (~100/min under the global rate limit — the pre-prod security audit's one HIGH). Server now enforces `assertCreateWindowBounds` (`_resolve-day-range.ts`): window `from` ≥ now − **7 days**, window `to` ≤ now + **26h** (timezone headroom), and `capturedAt` must lie inside the window — new 400s `DAY_RANGE_OUT_OF_BOUNDS` / `CAPTURED_AT_OUTSIDE_RANGE`, additive-only (no success-shape change). Deliberately **bounded, not pinned to now**, so offline replays keep working: every shipped client replays the *original* `capturedAt` + `params` window (verified back to the outbox's first commit), so legitimate replays pass up to a week late. **Consequence for this note:** an outbox item older than 7 days now 400s permanently — `isTransientFailure` treats it as permanent, the item is dropped and the queue continues (no stuck head). The attack collapses to ~8–9 distinct day keys per user, each deduped by the unique constraint. **Ruled accepted as designed (Tiago, 2026-08-19):** the silent drop of a >7-day-old queued entry (user offline for over a week loses that entry with no user-visible signal) was weighed explicitly — the anti-abuse window stays, no widened replay exception, no client-side recovery UI. Do not re-file it as a defect; reopening it is a product decision, not a bug fix.

## At-rest encryption (2026-07-09, `066d828`)
Both the outbox and the persisted query caches were plaintext JSON in AsyncStorage — the mood/reflection history and pending offline writes (incl. birth data) were the one real gap in an OWASP-aligned security pass, since tokens/profile already lived in `expo-secure-store`. Fixed with AES-256-GCM envelope encryption (`apps/mobile/src/core/services/cache/encrypted-storage.ts`, key held in SecureStore, same availability-fallback shape as `token-storage.ts`). `hydrate()` in both `outbox-store.ts` and `persisted-query-cache.ts` now reads via `readEncryptedItem`, silently re-encrypting any legacy plaintext it finds on first read (`tides.enc.v1:` prefix tag distinguishes the two) — no data loss for already-installed users, no public API change. See [[Security Review (OWASP)]].

## The drain guard was checked before the call, never after it (2026-08-07)
`drain()` compared `item.userId` against the current authed user *before* starting the replay, but `replayItem` then applied the awaited response with no second look — and nothing cancels an in-flight request (there is no `AbortController` anywhere in `packages/http-client`). Because `syncOutbox` auto-fires on foreground and reconnect, signing out during that window let the late reply run its reconcile: `reconcileProfilePatch` called `authStore.setAuthed(updated)`, **re-authenticating the account that had just signed out**, and `writeUserCache` rewrote the cache sign-out had cleared. The mood-create path wrote the departing user's entry into caches now belonging to guest or to a different account.

Fixed by re-checking the session on the same condition `drain()` uses, *after* each awaited call and before any reconcile; a stale reply is discarded silently. The item is dequeued either way — the server already applied it, so leaving it queued would replay it and duplicate the entry. Same family as the cross-account leak and the per-user cache scoping above: **the guard has to be where the write is, not where the request started.**

## Hydration ate what was queued while it read (2026-08-26, PR #123)
`hydrate()` assigned the stored items straight over `mirror`, so anything `enqueue()` had put there while the read was still in flight was gone — and the `catch` branch did `mirror = []`, so a failed read emptied the queue outright. **Onboarding runs seconds after sign-in, squarely inside that window.** The onboarding astrology decline fires `patchMeOptimistic`, which on a network failure writes the value locally *and* queues the patch; the queued item vanished, so the device carried `astrologyEnabled = false` that the server had never heard, permanently — `hydrateProfile` would have corrected it on the next foreground, but a tethered dev device had not backgrounded since sign-in. The visible symptom landed two layers away, on Notice: see [[Astrology Layer]].

Stored and pending items are now **merged** (stored first, pending appended, deduped by `id` with the in-memory version winning — the fixed `onboarding-complete` id makes that concrete), persisted when anything was pending, and a failed read keeps the queue. The legacy-plaintext→encrypted migration write moved into an `else` branch: `persist()` already writes an encrypted blob, and the migration write carries *pre-merge* content, so letting both fly would have clobbered the pending item back out. A `clear()` landing mid-read is guarded by a generation counter, so `bootstrapAuth`'s no-token teardown cannot be undone by a reply already on its way.

Same family as everything above, from the other end: **the guard has to be where the write is** — and hydration is a write.

## A third kind, and why it validates harder than the other two (2026-08-31)

`OutboxItem` gains `'questions-response'` alongside `'mood-create'` and `'profile-patch'`.
`ProfilePatchBody` was structurally wrong for it — a closed `Partial<{…}>` of named `User` fields cannot
carry a repeating record — so `mood-create` was the precedent, and the payload is the wire contract
verbatim so a rename in `@tides/models` breaks at compile time.

- **The envelope `VERSION` was deliberately *not* bumped.** Bumping discards every queued item for every
  user on upgrade, and adding a kind is additive. ⚠️ The **downgrade** direction fails safe by accident
  worth naming: an older build's `isOutboxItem` rejects the unknown kind and drops it — which is the
  correct outcome for a response that was never written.
- 🔴 **This payload is validated in full**, where the other two get a shallow `typeof payload === 'object'`.
  It is the one blob on disk carrying **Article 9 answers**, and a half-parsed one would be posted,
  rejected, and lost **silently — by design**, because the feature's own rule is that the write never
  surfaces an error. Silence is right for the user and merciless for a bug, so the validation has to be
  where the silence begins.
- **Nothing is awaited on the press path.** Enqueue, nudge the drain, return — the opposite of
  `patchMeOptimistic`, which awaits the round trip first and only falls back to local-apply on a network
  error.

**A route the tree had and nobody had noticed.** `core/services/auth` is not in the forbidden-imports
list and it **exports `apiClient`** — so a module guarded against `http-client` could still reach the HTTP
client through auth. Closed with a tree-wide ban. ⚠️ **A forbidden-imports guard is only as good as its
transitive closure**, and the hole was found while *narrowing* the guard for a legitimate exemption, not
while auditing it.

**The one exemption is a whitelist keyed to a file *and* an import**, and it fails three ways rather than
one: an unlisted file is fully guarded (so adding a file can only tighten the test), the exempt file's
offender list must match **exactly**, and a **stale** entry naming a file that no longer exists goes red
rather than silently un-guarding. That is the opposite failure mode from an enumerating guard, where the
enumeration *is* the check and rots the day someone adds a file.

## Withdrawal against an in-flight write — *delete at the withdrawal, converge at hydration* (2026-08-31)

The pattern was established on the astrology layer (clear the residue at the toggle site, re-assert the
invariant from the flag at boot) and reused for the questionnaire's consent withdrawal. Reused, not
generalised: **no registry, no base class, no hook abstraction** — deliberately, in both slices.

The questionnaire added the leg the astrology case did not need. Dropping a queued item cannot recall a
**POST already in flight**, and the window is small but real. So withdrawal does three things: drops the
queued item, **records the withdrawal locally**, and issues the DELETE **unconditionally**.

🔴 **And the part nobody had anticipated: the loser's reply comes back.** The in-flight POST's success
branch was writing `holdsAnswers: true` **straight into the query store** — which would have flipped the
Settings row back to its removal state and **re-credited the haze** on a portrait the user had just
withdrawn from. The fix is a projection at **the single point every *server* answer passes through**,
wired into both places one can arrive: the query's own `queryFn`, and the sync manager's success branch.

> ⚠️ **The rule that makes it hold: nothing writes optimistically into a store the reconcile also reads.**
> The device's own optimism must never be mistaken for a server answer — otherwise the withdrawal record
> clears itself the instant it is written.

A held response arriving while the record stands **re-issues the DELETE** and is *displayed* as withdrawn;
the record clears only when the server itself says nothing is held.

**The residual edge, recorded rather than traded away:** withdraw on device A, re-consent on device B
before A reads state again, and A deletes the new answers. It is **one state read wide**. The obvious
alternative — clear the record on the first confirming read — reopens the in-flight race the whole
mechanism exists to close.

Related: [[Auth & Sessions]] · [[Mobile App]] · [[Known Issues & Fixes]] · [[Security Review (OWASP)]]
Source: project memory (`project_offline_outbox`, `project_outbox_cross_account_leak`, `project_per_user_cache_scoping_2026_07_07`), this session's security review

## A permanent 403 stalled the whole drain (2026-09-01)

`isTransientFailure` classified **every** 403 as transient, and a transient failure returns `'stop'`
— which halts the entire drain and leaves the item at the head. That was sound while the only 403 in
the product was the token-refresh path. The questionnaire's consent gate introduced the first
**permanent** one (`QUESTIONS_CONSENT_MISSING`), so a queued `questions-response` would never drain
**and would block everything queued behind it — mood entries and profile patches included.** A user's
check-ins would silently stop syncing.

**The fix keys on the error *code*, never the status**, via a `PERMANENTLY_REFUSED_CODES` set that
escapes the status heuristic before it is consulted. 🔴 **Making 403 permanent in general would have
been the wrong fix** — it breaks the refresh path and signs users out under load. It also leaves an
infrastructure 403 (a WAF or proxy refusing with no JSON body, arriving as code `UNKNOWN`) correctly
transient, which is the safe default.

⚠️ **It deliberately did *not* merge with `isTodayAlreadyExists`.** That one is a **409**, already
non-transient under the status heuristic; its predicate exists to attach a *side effect*
(`invalidateQueries`) and a *kind gate*, not to classify permanence. Folding them together would mean
a per-code side-effect map for one call site, and would obscure that the 409 branch is a
**reconciliation, not a refusal**. Two things that both live in a `catch` are not therefore the same
kind of thing.

**The test that matters asserts the item queued *behind* it still syncs** — that is where the harm
lives, and it is what fails when the fix is reverted. An assertion that only checks the failing item
was dequeued would pass while the real damage went unnoticed.

**Named before it bites:** `PAST_ENTRY_LOCKED` (permanent 403 on `PATCH /mood-entries/:id`) is the
next member of that set. It is unreachable only because the outbox has no update kind today
(`mood-create | profile-patch | questions-response`) — adding one without adding the code reproduces
this exact defect. In `TODO.md`.

## The queue *is* the write, and a UI cadence must not wait on it (2026-09-09)

Tiago, on device: *"Why do the questions in Tú disappear once I quit answering?"* Two defects, and
the second is the one this note exists for.

**The one he saw.** `markEntered` and `dismiss` were literally the same function. **Opening** the
questionnaire wrote the same timestamp as tapping "Ahora no" and silenced the offer for
`questions.freshnessDays` (15 days) — while nothing is kept unless the user reaches the last item. So
abandoning a pass cost a fortnight and stored nothing. There were **two** such spends: the hook, and
a second in `authed-app.tsx` commented as *"the single point every route passes through."* It was
not. ⚠️ **When a rule claims to be enforced in one place, check whether that claim is load-bearing or
merely written down.**

**The one it was hiding, which is the outbox lesson.** Removing the entry-spend leaves the offer's
visibility resting on the server's `respondedAt`. But a questionnaire response is enqueued, and
`recordQuestionsResponse`'s own comment is exact: *"the queue **is** the write, not a fallback for
one."* The query invalidation was wired correctly — `sync-manager.ts` calls `setQueryData` on the
questions-state key — **but it only fires on a successful POST.** Offline, `sync-manager` returns
`'stop'` and `respondedAt` stays null *indefinitely and across cold starts*, because the outbox is
persisted and a query cache is not. The user would have finished the questionnaire and watched the
offer reappear on You, on every launch, forever.

It would also have flashed back **online**: `YouView` is not unmounted during the flow, it is
*receded* (`RecedingShell receded={covered}`), so the offer hook stays live and would flip visible
again the moment the shell un-receded.

**The rule: any UI state that must change the instant a user commits gets a durable local marker
written at enqueue time, never an inference from server state.** Here that is `keptAt`, written
before `syncOutbox()`, alongside a separate `declinedAt` — one field had been carrying two unrelated
meanings. The offer falls silent from the press, survives a restart, and needs no round-trip. If the
queue still has not drained a cycle later the offer *does* return, deliberately: at that point
nothing is held anywhere.

**A one-writer module is what made this tractable.** `core/services/questions/questions-offer-record.ts`
owns every write and notifies subscribers, so the commit path can quiet an offer whose hook is
mounted behind the questionnaire. Bumped to **v3**; the old blob fails validation and is discarded,
which is what returns the offer to everyone an abandoned pass had silenced. Two accepted one-time
costs, stated rather than hidden: `youOpenCount` resets (one silent opening of You per existing
user), and a mid-cycle decline made before the upgrade is forgotten.

## A late location fix is folded into the queued create (2026-10-09, PR #190)

The location fix ([[Weather Anchoring#A late fix re-anchors the entry (2026-10-09, PR #190)|Weather Anchoring]]) re-anchors an entry whose GPS fix landed after the 1 500 ms save grace. Offline, that entry has no server id yet — only a `pending:` one — so the re-anchor **never PATCHes**. `follow-session-fix.ts` instead finds the queued `mood-create` by its outbox id and merges the late `weatherLat/Lng/FixAgeMs` (and, since PR #191, `lightBucket` + `placeLabel`) into its payload with `outboxStore.updateById`, so the replay goes out anchored. If the create has already drained by the time the fix lands, it is left alone. The profile patch that follows a changed place rides `patchMeOptimistic`, so it queues like any other `profile-patch` and replays **after** the create.

## A fourth kind: `dream-create` (2026-10-09, PR #192)

`OutboxItem` gains `'dream-create'` for the [[Dream Journal]]: `{ clientDreamId, payload: Models.CreateDreamEntryInput, params: LocalDayRange }`, encrypted with the rest of the queue.

- **Validated on hydrate**, like `questions-response` and unlike the shallow check on the first two kinds: `clientDreamId`, `moodSlot`, `descriptor`, `text`, `capturedAt`, `params.from` and `params.to` must all be present and typed. A dream is free text that never surfaces an error, so a half-parsed one would be lost silently.
- **The envelope `VERSION` stays 2.** Adding a kind is additive; bumping would discard every queued item for every user. A downgraded build drops the unknown kind, which is the correct outcome.
- **The `pending:` guard holds.** Editing a dream that is still queued **rewrites the queued item** — it is never PATCHed under its pending id. On replay the sync manager calls `forgetPendingDream(clientDreamId)` and `keepDream(created)`, after the same post-await stale-session re-check as every other kind.
- **`DREAM_ALREADY_EXISTS` (409) is a reconciliation, not a refusal** — the `isTodayAlreadyExists` precedent: forget the pending dream, invalidate `['dreams']`, dequeue, continue.
  - **Superseded 2026-10-30 (`63551864`):** dequeuing silently lost the queued words when they differed from the dream already saved for that night. `setAsideDreamCreate` now fetches that night's dream: identical → dequeue as before; different → the queued words go to a **dream-only** encrypted store (`persisted-dream-words.ts`, `tides.cache.dreamWords.v1`, per user, cleared at sign-out) before dequeuing, and that night's dream page offers continue (when still editable) or let go with undo. They never touch the day entry's kept words, so a dream can never become a reflection or reach the AI. Lookup or storage failure keeps the queue.
- **The 7-day replay horizon applies.** `POST /dreams` reuses `assertCreateWindowBounds`, so a dream queued more than a week ago 400s permanently and is dropped, exactly like a mood entry.
- ⚠️ **`PAST_ENTRY_LOCKED` is still not in `PERMANENTLY_REFUSED_CODES`.** There is still no *update* kind in the outbox (a queued dream is edited in place, not queued as a PATCH), so the defect named above stays latent rather than live. Adding a `dream-update` kind would make it live.
