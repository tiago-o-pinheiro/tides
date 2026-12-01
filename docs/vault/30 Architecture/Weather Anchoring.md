---
tags: [architecture]
---

# Weather Anchoring

**Where an entry's weather comes from, and who is allowed to change it.** Every field in a `WeatherSnapshot` — temperature, apparent temperature, weather code, cloud cover, precipitation, humidity, **pressure**, wind, is-day, UV, sunrise/sunset — comes from a *single* Open-Meteo call keyed on one coordinate pair. One wrong coordinate corrupts the whole snapshot; one right one fixes all of it. So the entire question is which coordinates leave the device at commit.

## The problem this exists to solve (2026-08-03)

Tiago, on holiday in another city with location permission off, found his entries carrying **his home city's weather** with no signal that anything had fallen back. The chain was silently correct-looking and wrong: `readLiveCoords()` only *checked* permission (`getForegroundPermissionsAsync`), returned null when it wasn't granted, and `create-mood-entry.use-case.ts` then fell back to `user.locationLat/Lng` — the city saved at onboarding. Compounding it, `getLastKnownPositionAsync()` was called with no options, so Android could hand back a fix days old (i.e. home) and it won *before* any fresh read was attempted.

## The ladder, and when it runs (revised 2026-08-07)

**The read no longer happens at commit.** It is prewarmed when the entry flow *opens* — `lib/anchor-session.ts` (module-level, no React) begun by `use-anchor-prewarm` on `open && !existing`, and `commit()` awaits the settled session rather than starting a read. The original bug was scheduling, not placement: `readLiveCoords()` ran inside `commit()` with a 3 s cap, on the save path, with OpenAI composition dispatched in the same tick — three seconds to beat a button press. Prewarming gives the read the 10–60 s the user spends choosing a mood and writing, so the cap widens to `LIVE_COORDS_COMPOSE_TIMEOUT_MS` (12 s) and rung 3 falls from common fallback to genuine last resort. `commit()` keeps a 1 500 ms grace, absorbed by the shipped `entry.action.saving` state — no spinner, because there is no wait left to indicate.

`weatherFixAgeMs` gains elapsed wall-clock at settle (`fix.ageMs + (Date.now() - readAt)`), not at read. Without that correction a prewarmed fix would be stamped final while genuinely stale — and the correction gesture that used to repair it no longer exists (below).

`apps/mobile/src/modules/tides/lib/live-coords.ts`. Every failure mode resolves to "no coords" and **the save always proceeds** — location may never fail or delay a check-in.

**Revised 2026-10-09 (PR #190): the fresh read wins.** The table below replaces the first-match ladder that stood from 2026-08-07.

| read | rule |
|---|---|
| cached `getLastKnownPositionAsync` — precise grant: **≤ 3 min** old, ≤ 1 km accuracy (`CACHED_FIX_*`); Android approximate grant: **≤ 10 min**, ≤ 3 km (`APPROXIMATE_CACHED_FIX_*`, 2026-10-11) | issued **in parallel** with the fresh read, never instead of it |
| fresh `getCurrentPositionAsync({ accuracy: Balanced, mayShowUserSettingsDialog: false })`, 12 s cap when prewarmed | always issued |
| of the two, the **newer by `timestamp`** | is what is sent |
| neither | send no coords; the server falls back to `user.locationLat/Lng` |

**The 6-hour reserve rung is gone.** It had existed because the old 30-minute cache guard was right about *"is this current?"* and wrong about *what to do when it isn't*. In production it turned out to be the bug: after a flight or a train ride, the OS's "current" position was from before the trip, and the old ladder let a 30-minute-old cached fix win **without ever asking for a fresh one**, then accepted a fix up to 6 h old as "live" if that failed. An old fix is not live. The traveller case it protected (fresh read times out indoors) is now covered by the late-fix re-anchor below rather than by trusting an old fix.

`readLiveCoords` returns a discriminated result carrying the fix's **age**, which is what makes finality decidable (below).

## The production bug that reshaped this (Android 1.1, reported 2026-10-09, PR #190)

Tiago, on the shipped 1.1: **a new entry used a stale location even with GPS on**, and **a location update never became the profile's location.** Three root causes, all client-side:

1. **An old position won over a fresh one** — the 30-minute cache short-circuit and the 6 h reserve, above.
2. **A slow read was dropped.** `commit()` waits at most `ANCHOR_SETTLE_GRACE_MS` (1 500 ms) for the compose-time read. If the read landed after that, the entry was posted with no coordinates, the server used `user.locationLat/Lng` — exactly the stale place — and the late fix was thrown away.
3. **Only explicit taps wrote the profile location** (Ask, Remember, Settings, onboarding). Nothing advanced it on save, so cause 2's fallback kept serving the old city.

Privacy policy §3.4 already said the location *"is updated from the reading the operating system gives us"* while a check-in is open. The code did not do it; the fix brings the code in line with the **published** policy, so no policy change was needed. **No server or wire change**: shipped 1.1 clients are unaffected. Out of scope by rule: background location, location streams, "always" permission, fine location (Android stays `ACCESS_COARSE_LOCATION`, foreground only, reading only while a check-in is open), and the timezone logic, which follows the profile coordinates on its own once they are right.

## A late fix re-anchors the entry (2026-10-09, PR #190)

The save still never waits longer than the 1 500 ms grace. What changed is what happens to a fix that lands after it: `lib/anchor-session.ts` → `anchorSessionFix()` hands the session's eventual fix to `hooks/follow-session-fix.ts`, which runs after the save has returned.

- **Entry went out unanchored, create succeeded** → the created entry is re-anchored through the existing `PATCH /mood-entries/:id` with `weatherLat/Lng/FixAgeMs` (server support already existed: `update-mood-entry.use-case.ts`, pinned by `update-mood-entry.use-case.reanchor.spec.ts`). The response goes through the same cache update as an edit (`applyUpdatedEntry`, extracted from `useUpdateEntry`), via `apiClient` directly so the flow's `isPending` never flips.
- **Create is still queued in the outbox** → the fix is **folded into the queued payload**, so the replay is anchored. A `pending:` id is **never** PATCHed — the [[Offline Outbox & Sync|outbox guard]] holds. A create that already drained is left alone.
- **Entry was anchored at save** → no re-anchor; only the profile rule below runs.
- **Every failure is silent**: `ANCHOR_LOCKED`, `WEATHER_UNAVAILABLE`, `PAST_ENTRY_LOCKED` (a late fix crossing midnight), network.

⚠️ **The daily insight is not re-dispatched.** It was composed at create, from the fallback weather; a late re-anchor moves the entry's weather but the reflection stays as written. That is the same trade the 2026-08-07 retirement below already accepted: `InsightItem` rows are never recomputed, and building recomputation would be an unbounded loop of paid AI calls.

Since PR #191 the same late PATCH also carries the entry's `lightBucket` (computed at the **original capture instant**, never at the late fix) and its live `placeLabel` — see [[Written Light & Place]].

## The live place becomes the profile place (2026-10-09, PR #190)

Whenever an entry saves with a **live, named** fix — at save or late — `adoptLivePlace` patches the profile through `patchMeOptimistic({ locationLabel, locationLat, locationLng })` **if the place differs**: another city name (`sameCityName` on `cityOf`), more than **30 km** from the saved coordinates (`PROFILE_FOLLOW_DISTANCE_KM` in `hooks/follow-session-fix.ts`), or no saved coordinates at all. Until PR #216 the same 30 km radius (`PLACE_SAME_RADIUS_KM`) also gated the label resolver, so a whole metro area kept the profile's name — see the 2026-10-11 section below. `patchMeOptimistic` already queues offline. With no permission or no fix, nothing is sent and the server's fallback order is untouched. **Settings › Location** keeps working: a typed place holds until the next check-in that has a live fix.

⚠️ **This reverses the 2026-08-17 design ruling below**, which rejected *"silent auto-advance behind a distance threshold"* as leaving the consent register and said a revisit "needs `tides-legal`, not a product call". The 2026-10-09 grounds were Tiago's production bug report and the fact that §3.4 of the published policy already promised the automatic update; no separate `tides-legal` consult is recorded. Read the 08-17 section as history.

**The "Remember" tap is retired** (commit `048b145b`): `use-entry-flow-place-memory.ts` and its spec, the `canRemember` / `onRemember` props on `ComposePlaceLine`, and the three `entry.place.remember*` keys in EN / ES / PT-BR are deleted. The live place line falls back to its existing inert state — the place name at whisper scale, same one-line composition. There was no designer spec, so this is the minimal removal. The **Ask** permission tap (`still in ${place}?`) is unchanged.

## `mayShowUserSettingsDialog: false` is load-bearing

Found on-device, 2026-08-03: with device location switched off, `getCurrentPositionAsync` let **Google Play Services draw its "Location Accuracy" dialog during the hold-to-save gesture** — violating the locked constraint that no OS prompt fires during the hold, on mount, or on focus. Since 2026-08-07 the only sanctioned prompt is the composer's `still in Barcelona?` tap — the held-view place line no longer asks for anything. No unit test can catch this; the dialog is native, drawn by another process, invisible to JS. Tests pin the *argument* only — confirming the behaviour requires turning device location off and holding to save.

The same suppression applies to the tap path (both share `readLiveCoords`). Ruled deliberate (Tiago, 2026-08-03): spec §7 already requires silence when coordinates are unavailable. Cost: with location off at OS level, the tap does nothing. `use-birth-place-picker.ts:146` deliberately **keeps** its dialog — a place picker is where a resolution dialog belongs.

## Provenance and finality

`WeatherSnapshot.isLiveAnchored Boolean?` (nullable, additive, `isReplayFetched` precedent, **not exposed on the wire**). Tiago's rule: *an entry posted with a real location is final; only a saved-place anchor may be re-anchored.*

Finality attaches to a **fresh** fix only — coordinates present *and* `weatherFixAgeMs` ≤ `LIVE_ANCHOR_MAX_FIX_AGE_MS` (30 min, shared from `@tides/models` so client tap-availability and server finality cannot drift). A stale rung-3 fix gave better-than-home weather but stayed correctable, because "we used a real fix" no longer implies "we knew where you were." (Rung 3 was removed 2026-10-09; the rule still governs a fix that ages past 30 min before it is sent.)

**Missing age** (clients built before this) ⇒ **not final**: their coordinates come from the un-guarded `getLastKnownPositionAsync` and may be days old.

## The prompt gate — weather is spoken of only where it was measured (2026-08-07)

Tiago's rule: **the daily reflection may reference weather only when the entry is live-anchored.** Otherwise the weather is absent from the prompt entirely, so the model cannot reach for it — not instructed to ignore it.

`isWeatherLiveAnchored(ws)` (in `_mindset-prompt.ts`) gates both post-entry branches (`dispatchDaily` and the empty-reflection `dispatchMindset`; both write `cadence: 'daily'`), and — since 2026-08-18 — the **weekly** digest too, which nulls per-entry weather through the same predicate while keeping each row's mood, reflection and sky (the weekly had shipped with no gate at all: a travel week on saved-place fallback narrated seven days of home-city weather). The predicate itself was hardened the same day: it now requires `isLiveAnchored === true` **and** `isReplayFetched !== true`. `buildDailyPrompt` already omitted its "Weather around them:" line on a null weather, so the prose degrades cleanly — weather was never load-bearing there.

**The gate builds a second value for the prompt and leaves the stored context untouched.** `contextJson` still persists the full weather on both paths. Gating at the source inside `dailyInput` instead would silently stop persisting it — the exact shape of the Eco `contextJson` narrowing that once wiped glyphs and transit dates off every shipped device (see `CLAUDE.md`, non-negotiables). Two tests fail on that mutation, so the regression class is now caught by the suite rather than by review.

**Relaxed for the post-entry composers (2026-08-24, `39c95b57`, Tiago's call).** Founder review found the gate silencing the common case: a save with no live fix (permission absent, or GPS missed the ~1.5 s settle budget — likelier in actual rain) still fetches *accurate* weather for the saved location, shows it in the UI, and then stripped it from the AI prose, so the insight ignored the rain the user was looking at. The daily + mindset composers now gate on `isWeatherPromptTrusted` — any snapshot fetched fresh on this request passes; only `isReplayFetched` snapshots are stripped. `isWeatherLiveAnchored` survives unchanged for its two remaining consumers, the **weekly digest** and **pattern detection**, which genuinely need measured-at-a-fix semantics (a travel week on saved-place fallback narrating home-city weather is the case the strict predicate still prevents there). Both system prompts dropped the now-false "from a real position fix" claim, and the mindset prompt now prefers the moon phase as the one environmental thread when weather is absent. The 2026-08-07 rule above stands amended to: *the composer may speak of weather measured for the place the user checked in from; only replayed snapshots are silent.*

**Relaxed again for pattern detection (2026-09-10, Tiago's call).** The same argument that freed the composers turned out to apply with more force to the pattern engine, where the strict gate was suppressing the entire weather half of the feature. `assemblePatternInput` → `weatherForDay` now gates on `isWeatherPromptTrusted` too. What made it urgent is `weatherCoverageMin: 0.6` in `packages/patterns/src/gates.ts`: below 60% usable-weather coverage across the window, *every* weather pattern is discarded wholesale before a statistic runs — and production's post-migration live-anchor rate is **44%** (7 of 16 snapshots captured after 2026-08-03), which never reaches it. The one still-active account sat at **22%** coverage (6 of 27) despite having weather, fetched fresh at commit, on all 27 days; under the relaxed rule it is at **100%**. What makes this safe rather than a loosening: mis-located weather adds *noise*, and noise **suppresses** correlations — it cannot manufacture one, so the change is statistically conservative and no gate, floor or manifest entry was touched. It also resurrects the 125 pre-migration `null` rows, which no widening of the 30-minute fix window could have done. **`isWeatherLiveAnchored` now has exactly one consumer left: the weekly digest**, which narrates specific days' weather back to the user and so still needs measured-at-a-fix semantics.

Consequence worth knowing: `isLiveAnchored` is nullable and shipped 2026-08-03, so entries predating it read `null`, count as not-live-anchored, and lose weather from their reflections. Only reachable via `/insights/regenerate`, which is `__DEV__`-only. The sharper replay hole — a genuine fix queued offline keeps `isLiveAnchored: true` while the server fetches *current* weather at replay time, so a morning entry replayed at 18:00 stored evening weather — is closed at the gate (2026-08-18): `isReplayFetched` snapshots are stripped from every prompt even when live-anchored, matching the pattern engine's existing policy. The stored columns are unchanged; only what the model sees narrowed.

## Re-anchoring — retired on the client (2026-08-07)

> [!note] Partly reversed 2026-10-09 (PR #190)
> The client calls the re-anchor endpoint again — **automatically, never from a gesture**, and only for an entry that went out unanchored because its fix landed after the save grace. See *A late fix re-anchors the entry* above. The no-gesture dateline below still stands.

The Today held line is now a **dateline**: always displayed, never a question, no tap, no `accessibilityRole`, no hint. Live and saved provenance render an identical string — the line claims *"where this was read from"*, not *"where you are"*, and that claim is equally true at both rungs. The tier distinction survives only in the `accessibilityLabel`, at zero visual cost. Correction moved *upstream* to the composer, where it can still change the outcome: rung 6 (no fix, permission never granted, `canAskAgain`) renders `still in Barcelona?` above the commit, asked at most once per flow.

The client no longer calls the re-anchor path at all. **The server endpoint stays and must keep accepting `weatherLat/Lng/weatherFixAgeMs` forever** — shipped clients still send it. Its guards are unchanged, all before any spend: ownership → same local day (reusing `_resolve-day-range`, not a second notion of "today") → live-anchor finality (`ANCHOR_LOCKED`, 409) → fetch → failure (`WEATHER_UNAVAILABLE`, 502) throws *before* the DB write. `capturedAt`, `moonPhase`, `moonSign`, `astroSnapshot` are never touched — location does not change the sky.

Why it went: correcting the anchor after the fact never repaired the reflection. `InsightItem` rows are keyed `(userId, moodEntryId, cadence, locale)` with no content hash and no weather digest — once written, served forever. Nothing recomputes them, and building recomputation would be an unbounded loop of AI calls on a free-tier surface, since a re-anchor from a stale fix leaves `isLiveAnchored: false`. Fixing the schedule and gating the prose was the cheaper and honester answer.

`isReplayFetched` is **recomputed** on re-anchor from `capturedAt` (same 3 h rule as create). A morning check-in re-anchored in the evening genuinely has weather that doesn't describe its capture moment, and [[Pattern Detection (v1.5)]] reads that flag to avoid joining wrong-time weather to a mood — truth over data volume.

## The IP tier was assessed and rejected (2026-08-07)

A fourth rung — deriving the user's city from their IP address when no fix and no saved place exist — was specced by both `tides-fullstack` and `designer` during the always-displayed directive, and **both recommended against building it**. It is not built, and reopening it needs a `tides-legal` authorisation, not just a product call.

The argument that settles it is about *who* the rung can ever reach. By construction it applies only to users who have declined to say where they are: permission refused and no onboarding place. Deriving their location anyway — from a signal they never offered — is the one population for whom it is least defensible, and it is a store-policy exposure before it is a privacy-policy one. It also cannot coexist with the ruling above: the line claims *"where this was read from"* and renders identically at every rung, so an IP-derived city would be indistinguishable from a real fix while being the least trustworthy of the three. If it ever ships, the only sanctioned shape is **silent tier 3** — the anchor quietly improves the weather and the line still renders the honest absence. The answer to "the line is always displayed" is instead an invitation line for users with no location at all, which costs nothing and lies about nothing.

## Fetch reliability

`open-meteo.client.ts` had a **3 s timeout and no retry**; a slow upstream stored the entry with *no snapshot at all*, permanently, with nothing to backfill it. Observed twice in one local session while the endpoint was reachable and prompt from the same container — latency variance, not connectivity. Now **2 attempts × 4 s with a 200 ms gap = an 8 200 ms ceiling** (Tiago, 2026-08-04; backfill job explicitly out of scope). Retry classification: a thrown/aborted request always retries; a non-2xx only on `429` or `≥500`; a `4xx` never (it would burn the user's wait for an identical answer). Logs carry `attempt` / `willRetry`, and a recovery emits `weather.fetch.recovered`.

**The budget is deliberately tight, and the margin is thin.** Create is sequential: DB reads → weather (≤8 200 ms) → ephemeris → insert → `screenSelfHarm` (5 000 ms) — a **13 200 ms** deliberate budget, ≈14 s with DB and serialization, against the client's **15 s** axios ceiling (`packages/http-client/src/client.ts:45`). That leaves ~1 s in the joint worst case, and the 15 s is *client wall-clock* — DNS/TLS/radio on a poor cellular link can eat the margin before the request even leaves the phone. Event-loop lag (see `services/eventloop-lag`) stretches both the abort timer and the retry delay. What holds it up: the weather tail and the moderation tail must co-occur, either alone sits comfortably inside, and weather is memoized 30 min per ~0.1° cell with in-flight coalescing, so the tail is paid by at most one request per bucket per cell and gets rarer as users grow. **The structural fix, if the margin ever needs to stop being a consideration, is taking weather off the create critical path** — a null snapshot is already a first-class outcome and the entry saves without one. Not built.

The entry row is inserted *before* moderation runs, so a client timeout leaves the entry persisted server-side while the user sees a failure.

`weather-cache.ts` **never caches a failure** (`if (snapshot === null) return null` precedes the cache write) — a transient failure must not poison the 30-minute bucket. In-flight coalescing collapses concurrent identical requests. Cache key is `${30-min bucket}|${lat.toFixed(1)},${lng.toFixed(1)}` ≈ 11 km.

## Scalability posture

No batch, no cron, no per-user recurring work. One weather fetch per entry creation. Since 2026-10-09 the current client calls the re-anchor path again, at most **once per entry** and only when the fix missed the save grace — one more fetch, already shared by the ~0.1° / 30-minute cache. `ANCHOR_LOCKED` is still checked *before* the fetch, so the flag remains the bound, not the cache. The automatic profile write is one `PATCH /me` per **changed** place, not per save. The prompt gate adds no calls — it removes a field from a prompt that was being sent anyway. Place labels are geocoded client-side by the OS (no API key, no server call) and cached against coordinates rounded to a 0.01° grid and matched within 1 km (`LABEL_CACHE_GRID_DEG`, `PLACE_SAME_CELL_KM`; a 30 km radius until PR #216), so a repeat check-in from the same spot costs nothing.

## The profile location goes stale — and six surfaces read it (2026-08-17, `feat/place-remember`)

> [!warning] Superseded 2026-10-09 (PR #190)
> The tap described below is **deleted**, and the profile now follows the live fix automatically — see *The live place becomes the profile place* above. The diagnosis (six surfaces read only the profile, so a stale profile corrupts all of them) still holds and is why the fix matters. The "known gap" at the end (a fix that misses the settle budget) is closed by the late-fix re-anchor.

Found while answering a PO question that turned out to rest on a false premise. Tiago asked for the entry's weather to follow where he actually is; **it already does** — the ladder above sends live coords and the profile is only rung 4. What nobody had noticed is that `User.locationLat/locationLng/locationLabel` had only three writers — onboarding, the Settings `sky → location` leaf, and a one-shot permission-ask path in the composer — so **a routine live read never advanced it**, and it went stale forever.

That matters because entry weather is the *only* surface reading live coords. The daily sky note, Notice/Eco, `load-insight-compute-context.ts:60`, the weekly window key (`get-current-insight.use-case.ts:75`), the widget's hemisphere and the Journey light reflection all read the profile **exclusively**. So the product carried two unreconciled notions of "where the user is": a user who moved city got correct weather on entries and the old city everywhere else, indefinitely. Within one country that is cosmetic; Madrid→São Paulo puts the weekly boundary and the sky note on the wrong day.

**Design ruling (Fable, acting as designer).** The profile is *the last place the user confirmed*, advanced from the composer by an explicit tap. The strongest counter-case — profile = "home sky", entry = where you are, which protects the weekend traveller — was argued and rejected: nothing in the product ever called it home (the Settings leaf is literally `kind: 'live'`), so the split was drift rather than intent; and a tap model is self-limiting, since the traveller simply doesn't tap and the emigrant taps once. **Rejected outright:** silent auto-advance behind a distance threshold (tuning a kilometres constant to decide when to persist personal data without asking leaves the consent register this repo holds itself to — if ever revisited it needs `tides-legal`, not a product call); a place-search picker in the composer (one-focus violation at the commit moment, and it invites fiction — setting a mood "in Paris" from Barcelona breaks the honesty of the sky context); and a saved/live toggle (machinery, not a felt concept).

**What shipped:** when the live-resolved city differs from the saved one, the existing place line — same position, same typography, same fixed height — becomes a `QuietAction` meaning *"yes, remember this as my place"*, performing the same `patchMeOptimistic` write the permission-ask path already performed. `canAsk` is resolved first so the two states can never both render, and `use-entry-flow-place.ts` is byte-identical to `main`. No toast, no checkmark: the line settling back to the plain dateline through the existing `key={label}` crossfade *is* the confirmation. Comparison is `cityOf(saved) !== cityOf(live)` — no distance math. **No server change, no wire change**; the write rides the existing `PATCH /me` outbox path.

Copy carries **no verb** in any visible line (`In ${place} today` / `Hoy en ${place}` / `${place}, avui` / `${place}, hoje`) — a question at the commit moment makes the user audit the app while trying to feel something; the functional meaning lives in the a11y hint. CA and PT-BR are datelines rather than preposition constructions on purpose: interpolating a geocoded label after `em`/`a` would print `em Rio de Janeiro` and `a El Prat` instead of the required contractions.

**Known gap, deliberately not built (closed 2026-10-11, see below):** the tap only appears when GPS *succeeded* and named a different city. When permission is granted but the read fails or exceeds the 1500ms settle budget, the line falls back to the saved label and is inert — which is the one path matching the symptom Tiago originally described. A "tap to retry" was cut as a second meaning on one line; whether it is worth adding depends on how often that budget actually misses on real hardware, which nobody has measured.

**Scalability:** negligible and better than the alternatives — reverse geocoding stays on-device and cached, and the profile write is one user-initiated `PATCH /me` per confirmed move, demand-spread by definition.

## The composer names only the place read on this open (2026-10-11, `claude/compose-live-place`)

Tiago, on Android build 1.1.0 (36), in Barcelona: the new-entry composer said *Cornellà* — his profile city — and tapping it did nothing. Reproduced on the emulator; two defects stacked.

1. **The profile city was presented as where the user is.** `anchor-session.ts` seeded the place with `savedPlaceOf(profile)` and `resolvePlaceFrom` fell back to it on any `unavailable` read, so the saved city stood on the line while the read was pending and forever when it failed — the known gap above.
2. **An Android approximate grant could never use the cached fix.** Every approximate fix reports exactly **2000 m** against the 1000 m bound, and the OS refreshes the approximate last-known fix only about every **10 min** against the 3 min age bound. Anyone who granted location on builds ≤35 (FINE blocked) is still approximate-only — updating to 36 keeps the grant and `getForegroundPermissionsAsync` already says `granted`, so nothing asks to upgrade. With the fresh read timing out at 12 s, the read failed and defect 1 showed the profile city.

**What changed:**
- **Cached fix under an approximate grant** (`android.accuracy === 'coarse'`) accepts ≤ 3 km and ≤ 10 min (`APPROXIMATE_CACHED_FIX_*`), well inside the server's 30 min live-anchor window. A precise grant keeps 1 km / 3 min.
- **The line names only the live city.** The saved place survives solely for the `still in ${place}?` ask; when the read fails with permission granted — or permission is refused for good — the line is absent. Entries were already safe: `writtenWhereOf` only ever wrote a live label.
- **One read per composer open.** `use-anchor-prewarm` no longer depends on the profile fields, so the ask's own profile write cannot restart the read and blank the line.
- **Reserve, not shift (designer ruling).** While the read is pending the line renders its own wrapper holding a hidden one-line `' '` in `heldPlace` metrics, so the city fades into a slot that already exists (`duration.slow`, `easing.gentle`; no fade under reduce motion). Once shown, the slot holds until the composer closes even if the read fails (`use-compose-place-slot.ts`); a read that failed before the note step leaves the line absent. `useEntryFlowPlace` returns `pending` as its fourth and last field.

**Not built, options only:** a tap-to-refresh on the line (designer), and an approximate → precise upgrade prompt for pre-36 grants (a consent surface; blocked on privacy 1.11). Today's place line is untouched: before an entry it truthfully names where Today's weather was read from, the profile. QA: `.claude/qa-reports/compose-live-place-2026-10-11.md`. #mobile #location

See also: [[Offline Outbox & Sync]] (queued creates carry these same coordinates, and a late fix is folded into them), [[Written Light & Place]] (what an entry keeps of its live fix), [[Server]], [[Mobile App]], [[Known Issues & Fixes]].
