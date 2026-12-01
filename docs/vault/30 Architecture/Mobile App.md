---
tags: [architecture]
---

# Mobile App

`apps/mobile` — Expo React Native, TypeScript. Bundle identifier / Android package: **`com.tidesmobile.app`** (Play-registered, permanent — never `com.tiagoliver.tides`).

## Notable internals
- **API base URL** resolves from `EXPO_PUBLIC_API_URL`, else `expoConfig.hostUri`, else `localhost:8472`. Inlined at bundle time.
- **Theme (v1.1, 2026-10-08):** `ThemeHost` sits above the error boundary. Its first state reads the stored `dark | light` choice synchronously from a device file, so a Light user never gets a Dark first frame; a missing or unreadable file means Dark. The choice drives `ThemeProvider` from `@tides/ui/theme`. `Appearance.setColorScheme` drives the iOS interface style and the Android night mode, and with them the nav bar and window background. The config plugin `plugins/with-android-theme-preference.js` patches `MainApplication`, which pins the night mode before the app starts, and `MainActivity.onConfigurationChanged`, which repaints the nav bar on a live switch. Both patches stay inert when no choice is stored. The plugin replaces its generated block on every prebuild, so a changed default is never kept stale; before 2026-10-08 it returned early and could keep a prebuilt `light`. The StatusBar style, BlurView tints and `keyboardAppearance` follow the scheme once a choice exists. The EAS profile `preview-light` sets `EXPO_PUBLIC_TIDES_THEME=light` as the initial default; `production` never sets it. A theme switch re-mounts the `ScrollEdgeMask` lists, which resets their scroll position. See [[Design System]]. #light-theme
- **React Native UI boundary (2026-10-07):** `@tides/ui` is the public package for reusable building blocks; screens import its exported controls, glyphs and layout primitives. Compositions that join those blocks with feature state are widgets inside the app (`src/common/widgets/` when shared, or the owning feature module). `@tides/ui` never imports from `apps/mobile`, and its typecheck runs an import-boundary guard to prevent promoted primitives from drifting back to the old `common/components` route. The home-screen widget feature at `modules/widget/` is separate. Tokens stay in `@tides/styleguide`. See [[Design System]]. #ui-architecture
- **Auth services** live in `src/core/services/auth/` — `google-client`, `api-client`, `auth-store`, `auth-bootstrap`, `token-storage`, `user-cache`. See [[Auth & Sessions]].
- **Offline outbox** — `src/core/services/outbox/`. See [[Offline Outbox & Sync]].
- **Home-screen widget + share card** (2026-08-07/08) — `src/modules/widget/` (payload builder/store, Android render tree) + `targets/sky-widget/` (iOS WidgetKit target, unbuilt) + `src/modules/tides/components/horoscope-share-card/`. Deep link `tides://today` via a new `use-deep-link.ts` hook — the app had no `Linking` listener at all before this, and `src/navigation/` stays empty (React Navigation deliberately not introduced). Full detail, including two real bugs the branch found and fixed, in [[Widget & Share Card]].
- **Today entry cache**, persisted caches, query store (`@tides/react-kit`). All persisted caches are **user-scoped** (`userKey`, epoch guard, cleared on sign-out — see [[Known Issues & Fixes]] for the 2026-07-07 cross-account leak this prevents). Newest member: `lightReflectionCache` (2026-07-12, bumped `v1 → v2` on `8c01213`/2026-07-13 for the week-boundary recap fix — see [[Known Issues & Fixes]]) — the [[Screens|Journey]] light layer's per-user day-lock/rotation state (`localDate`, category, key, locale-independent `weekdayIndex` resolved at render so a same-day language switch never shows a stale-language weekday). Members added 2026-07-22 ([[Engagement Mission]]): `gathering-high-water` (monotonic max-count/min-capturedAt/phase-bucket-union record behind the Gathering — merged at the single `persistJourneyEntries` choke point in `journey-list-cache.ts`, seeded from cache at boot) and `skyEchoCache` (sky-echo day-pin + 42-day cooldown map, shape-`validate`d). Same pass hardened `createPersistedCache` itself: `isHydrated()`/`whenHydrated()` signals plus a write-sequence guard so a late `hydrate()` never clobbers a newer `write()` — sky-echo compute gates on hydration because losing the cooldown map means a repeated memory. Review batch 2026-07-23 made hydration **generation-scoped**: every `hydrate()` call synchronously starts a new generation (`isHydrated()` flips false, `whenHydrated()` hands out a fresh promise), so an account switch re-gates consumers instead of serving the previous user's mirror through a stale one-way latch (see [[Known Issues & Fixes]]). Newest member (2026-08-28, [[Eco Substance Roadmap|Phase 6]]): **`affectFieldCache`** (`tides.cache.affectField.v1.<userId>`) — the You affect map's whole check-in archive (`{id, capturedAt, intensity, moodSlot}`, oldest first), `validate`d so a blob missing its envelope reads null rather than crashing the geometry, and carrying `lastAnnouncedEntryId` for the arrival halo's once-per-entry guard. **It stamps `userId` inside the blob and the hook refuses a mismatch — `userKey` scoping alone is not sufficient**, because `createPersistedCache`'s in-memory mirror survives an account switch until the next hydration *completes*, and screen effects run before `App.tsx`'s. That qualifies the generation-scoped fix above rather than contradicting it: generations re-gate consumers that *wait* on hydration, but a screen reading the mirror synchronously on mount does not wait. **Any new per-user cache read from a screen effect wants the in-blob stamp too.**
- Component convention: **kebab-case folder + `index.ts` + `component.tsx` + `hooks/`** (see [[Design System]]).
- **Render isolation for hot-path UI state** — frequently-changing interactive state (e.g. the Today mood selection) lives in a focused context (`modules/tides/state/mood-selection-context.tsx`), **not** in the root `AuthedApp` render. The root neither owns nor reads it, so a selection skips the app-wide reconcile (`AtmosphereBackground`, tabs, modals) and only re-renders the consuming subtree via thin connectors. Hoisting such state to the root makes every change an app-wide reconcile — invisible until it collides with mount-time work (first-login lag, see [[Known Issues & Fixes]]).

## Device pass 2 — the coherence pass reached You, and one button register (2026-09-17)

Tiago's second pass on the branch found the You page still different from `main` even after the revert.
The cause was not `you/**` but what it renders from elsewhere: the coherence pass (`2e7fc768`) had
brightened every Settings section header from `alpha(text.primary, 0.34)` to `text.tertiary` (0.52) and
swapped Settings' grabber for the shared `SheetGrabber`. `6d40ea2a` restores those, the offer's filled pill,
and their specs; what stays is the wheel's house cusps, the export-failure haze, and the fixes that do not
render on You. Lesson recorded in memory: *build the thing asked, not the surface around it* — a global
"coherence" change is a change to every page it touches, including the one the founder said to leave alone.

**One button register** (`8e6580cf`): `CommitButton` at `radius.xl` (16) is the app's real primitive
(`GoldButton` and `PrimarySageButton` are re-exports; it renders on onboarding, the paywall, seven Settings
details and the You offer). `HoldButton` — `radius.full`, hero 56, its own label size — had exactly one
render site, the check-in sheet's footer, and the horoscope share pill sat at `radius.full` too; both now
use the register, and `sheet-grammar.spec.ts` guards the corner. The press ladder is unchanged (both
primitives share `usePressAnimation({fill:true})`). `HoldButton` is now orphaned; `philosophy.md` still
names it in the transient press-ladder table, so retiring it is a doc decision. The share pill keeps its
1 px outline on purpose: a quiet ask, per *share the sky, not the self*.

**The entry sheet's title was enlarged on `main`, not here.** `6032ecc9` (2026-09-08, the sheet sizes)
retired the entry flow's 24/32 `stepTitle` into the shared 28/38 `sheetHeading`, dropping the locked
rationale *"the entry flow is mid-register"*. Tiago felt it as *"A few words, if you like" is too big*.
`cd53c1f5` gives the check-in sheet its own 24/32 `stepTitle` and 14/22 `stepSub` back (each has exactly one consumer, `entry-flow/styles.ts`) and carves them out of `sheet-grammar.spec.ts`'s one-heading-size lock with a *direction* assertion — both must stay smaller than the shared sheet heading — so a future consolidation fails instead of passing on a technicality. `sheetHeading` and its five other consumers are untouched.

## The glass sheet carries the insight popups (2026-09-17)

Tiago's build-30 verdict on the contact card's bottom-up sheet (R3, `fdd0807d`): *smooth and beautiful* —
wanted on the Eco astrology cards, today's insight, the weekly reflection and the weekly horoscope, **not**
on the birth-chart section. Three commits convert exactly those: today's reflection popup (`decd08ed`,
which also gave `PopupSheet` what it needed), the Journey weekly reflection (`75cb2c13`) and the weekly
horoscope reading (`92875227`). The register (`.claude/design/sheet-register-spec-2026-09-17.md`, scope
banner first): sheet height follows content up to the viewport minus `insets.top + sizes.sheet.topClearance`
(= `spacing[6]`, ≈10 % on an 852 pt phone — a fixed 42 px would sit under the Dynamic Island), hard
ceiling `sizes.sheet.hardMaxViewportFraction` 0.92, `sheet-clamp.ts` as a pure function; past the ceiling
only the body scrolls inside `PopupBody` with the per-line falloff, orb/title/date/actions/grabber fixed;
`unmeasuredRise` overshoots to the ceiling so frame one never shows a half-risen sheet; the `SheetGrabber`
replaces the top hairline; the orb crown shrinks before the body scrolls at large type
(`sheet-orb-size.ts`). `popup-scaffold.spec.tsx` is byte-unchanged — the natal, anniversary, legal-notice
and trial popups still open centred. Tiago's third pass (2026-09-17 13:20): *the modal can use more space; scroll only when there is not enough room; add the close to all modals*. `23d5d994` removed the 0.66 `maxViewportFraction` cap — it had become a self-confirming fixed point because `chrome` was measured from the box the clamp had already constrained — so the sheet's only maximum is now the ceiling; `61066301` moved the five-line reading floor from the reading box (which cannot shrink) to the ScrollView's content container, so tall chrome no longer pushes the close below the sheet's clipped edge, and the close is asserted to be the last fixed limb after the foot strip on all five sheets. Tiago's second pass answered the register question: **anniversaries use the same sheet** (the anniversary detail modal converted alongside the delay fix — `9da13cf1` mounts the sheet in the commit that carries the press, `b54e87b6` lets the horoscope rise before its share canvas mounts, which was the felt delay versus the astrology card). The star field behind the reflection popup is still his call.

## The pre-submission build round, ChatGPT's seventy commits (2026-09-17)

On `feat/ios-resubmission-2026-09`, implemented from Claude's specs and audits (board: `WORKING_IN_PROGRESS.md`);
none of it has had a signed-in device pass yet — only the auth gate is reachable on the simulator.
- **You / Sky tabs and the natal re-render — REVERTED** (`dea80cac`, Tiago's device pass 2026-09-17: *"I only
  asked you to change the wheel, not the whole page"*; the tab *"I never asked"*). The eleven commits
  (`ee351981`…`49da91be`, `ce19bbc1`…`ec06f884`) are gone; the door, the page and the reading are as they
  shipped. What stays: the engine (cusps, retrograde, aspects on `NatalChart`, [[Astrology Engine]]) and the
  one asked change — house cusps drawn on the existing wheel (`rulings-2026-09-17b.md`).
- **Questionnaire presentation** (`096fda55`…`03975751`, still dark): no filled pill anywhere, equal-fill
  consent pair, 6 pt selection light at `sage.ink`, measured closing reserve, line 6 discloses the recorded
  refusal (`a280705d`; `consent:4` unchanged, EN fingerprint repinned).
- **Coherence fixes** (`ccf2b3d1`…`f027b2d8`): Journey `EntryCard` on `material.plate` + `radius['2xl']`,
  one onboarding top inset, `SheetGrabber` wired into the check-in sheet and Settings, the last raw
  `fontFamily` gone, Settings ink at the AA floor, the legal notice on the shared chrome links.
- **Offline edit of an existing entry** (`2d9a98d4`) is kept as an encrypted local draft with an escape
  (close / back / backdrop), restored on reopen, cleared on save or discard; the server's day lock makes
  replaying an edit unsafe, so the post-midnight case is a recorded decision (B-030), not a queue.
- **Onboarding completion** (`88dc6b5e`) keeps its outbox item until the server confirms; **export**
  failures (`8efe8597`) show localized feedback and one sanitized Sentry error; **email auth screens**
  carry the Terms/Privacy links (`a8811a06`); **`foundingMember`** is finally written on all three account
  creation paths while free-while-small is on (`a01dca35`; backfill SQL in `docs/ops/` for Tiago);
  **legal notice** wired to `privacy:1.9|terms:1.6` (`090e38b0`, `PUBLISHED_AT` untouched); the five
  rn-svg radial gradients clamp a zero radius (`8999d319`, Sentry REACT-NATIVE-K); premium/trial copy
  no longer names a birth chart with the layer off (`94bbdd82`).

## The app had no error boundary until 2026-09-17

The pre-submission functional audit found that `registerRootComponent(Sentry.wrap(App))` was the whole
crash story: `Sentry.wrap` adds a touch boundary, a profiler and the feedback provider — **no
`componentDidCatch`** — and nothing else in the tree caught a render-time exception, so any throw during
render force-closed the app with no recovery. `RootErrorBoundary` (`491ec953`, `core/app/root-error-boundary`)
now wraps `App` in `index.ts`. Its fallback is built to the designer's ruling
(`.claude/design/rulings-2026-09-16.md` §2): RN core only — `Animated` fade, never Reanimated, SVG, blur or
a gradient, because the fallback must not share a dependency with the tree that just failed — copy read
straight from `dictionaries[locale]` (the language provider may be what failed), one Cormorant line and one
quiet action, no counter or escalation; press resets the boundary and the same screen returns if it fails
again. Sentry capture happens inside the boundary. To keep the styleguide's motion tokens importable
without Reanimated, `duration` / `easingCurve` moved to `motion-values.ts` and `motion.ts` re-exports them.
Copy: *This didn't quite open.* / *Esto no llegó a abrirse.* / *Isto não chegou a abrir.*, action *try again*.

## Premium entitlement — RevenueCat (Phase 3, 2026-07-05)
`src/core/services/purchases/` is the mobile half of Tides+ ([[Insights & Tiers#Entitlement unified on isPremium + Tides+ billing (2026-07-05)|billing + gate unify]]):
- **`revenuecat.ts`** — guarded low-level `react-native-purchases` adapter (entitlement `tides_plus`, offering `default`; platform key from `EXPO_PUBLIC_REVENUECAT_IOS`/`_ANDROID`). Every read is null-safe.
- **`use-premium.tsx`** — `PremiumProvider` + `usePremium()`, the app's single premium source: `{ isPremium, isLoading, offering, packages, monthly/yearlyPackage, purchase, restore }`. Mounted inside the authed branch only.
- **`reconcile-premium.ts`** — `reconcilePremium(server, sdk) => server || sdk`. **Server `/me` `isPremium` is canonical** (from `hydrateProfile`, reactive via `useAuth()`); the SDK `customerInfo` entitlement is an **optimistic union** so a just-completed purchase shows depth instantly before the [[Server|webhook]] lands.
- **appUserID = the Tides server `user.id`** — `configureRevenueCat(user.id)` runs after `setAuthed` in `auth-bootstrap`, so the server billing webhook's `app_user_id` maps back 1:1 to the user.
- **No polling** — after purchase/restore the provider calls `hydrateProfile()` **once** and subscribes to a single `addCustomerInfoUpdateListener` (removed on unmount).
- **Graceful fallback** — if the native module or key is absent (Expo Go / web / no build), RevenueCat reports unavailable and `isPremium` falls back to server truth alone; the core loop (mood/reflection/weather/moon), 4 languages, export and deletion are never touched.
- **No `app.json` config plugin** — `react-native-purchases` 10.x ships none; the native module autolinks via `expo prebuild` (do **not** add it to `plugins` — that breaks prebuild). Because it's a native module, **shipping requires a fresh EAS build**; until then the app runs on the free-tier fallback.

## Build
EAS for store/internal builds; a **local release APK** recipe exists for device debugging. Both detailed in [[Build & Release]]. `android/` is gitignored and regenerated by `expo prebuild`.

## Config plugins (app.json)
`expo-splash-screen`, `expo-build-properties` (`enableOnBackInvokedCallback: true`), `@sentry/react-native/expo`, `expo-location`, and one **local** plugin, `./plugins/with-font-scale-layout-flag` (2026-07-30) — it patches `MainApplication.onCreate` to turn on RN's `enableFontScaleChangesUpdatingLayout`, without which an OS font-scale change repaints text without re-measuring it (see [[Known Issues & Fixes]]). It throws rather than silently no-opping if its anchor moves, because `android/` is gitignored and a silent no-op would let the regression return invisibly. `targetSdkVersion = 36`, `minSdkVersion = 24`. EAS `projectId = 13e01d02-...` (see [[EAS Project Recovery]]).

> [!note] Local plugins are the only durable way to touch native code
> `android/` and `ios/` are gitignored and regenerated by `expo prebuild`. Any change to `MainApplication`, the manifest, or gradle **must** go through a config plugin or it is lost on the next prebuild or EAS build.

> [!warning] App name
> User-facing strings interpolate `${appName}` from `app.constants.ts`. **Never hardcode "Tides"** in copy — it's the internal name until a rename decision.

## Correctness sweep, mobile side (2026-08-14/15, branch `fix/bug-sweep-2026-08-14`)
- **Caches**: `getOrCreateKey` promise-memoised (first-launch parallel writes each minted a different AES key — losers' blobs decrypted to silent-empty; the outbox variant could drop a queued offline entry); Journey archive no longer shrinks 40→15 on cold start (refetched head merges into the cached tail, dedup by id); `use-light-reflection`/`use-gathering`/`use-eco-noticing` gate on cache hydration like their siblings (light-reflection could *write* a wrong pre-hydration selection over the correct persisted one); `placeLabelCache` is user+locale-keyed; the today-entry cache record carries `userId` like its place half.
- **Entry flow**: form state initializes only on the closed→open transition — a midnight rollover or outbox drain mid-compose no longer wipes the typed reflection; editing a pending entry that drained mid-compose resolves the reconciled real id (no duplicate Journey row, no placeholder revert); degraded sky sends no `moonPhase` (server fills from its own snapshot).
- **Locale**: geocoder gets ISO-639-1 (`pt-br → pt` — BR users literally could not find "Londres" in onboarding); `useMoonInSign` includes `t` in deps; failed language saves revert immediately instead of minutes later; widget first-payload uses the persisted app language; widget error fallbacks resolve locale like the happy path.
- **Widget**: `southern` is in the sync key (lit limb re-syncs on location change); today's moon sampled at `now`, future days at local noon.
- **Today/Eco**: Journey and Eco share `useTimeOfDayRefresh` with Today (no more frozen evening glow at 22:30); degraded sky renders the veiled disc + `today.sky-whisper-quiet` ("The sky rests.") — see [[Astrology Engine]].

## The shell had no spec, and the seam is where this codebase actually breaks (2026-09-01)

`authed-app.tsx` composes the overlay siblings described below, wiring hooks to modals by prop. Until 2026-09-01 it had **no spec at all**, so **every one of those props was an unguarded seam** — and the file is where the app's most consequential wiring lives.

**How it was found, and why the method matters more than the fix.** The lane that built the trial-ending moment mutation-tested its own work honestly and reported what it could *not* catch: swapping `onSeePlans={trialEnding.onStay}` with `onStay={trialEnding.onSeePlans}` left **3,942 tests green**. Both halves were thoroughly tested; the join was not. Concretely, a user pressing ***"Stay as I am"* would have been taken to the paywall** — the precise coercion the moment's whole design exists to prevent, arriving as a silent inversion no suite could see.

🔴 **This is the second time the same failure landed on one branch.** The first killed the Phase 7 questionnaire outright — consent removed from the flow and not yet added to onboarding, feature dead end to end, typecheck 15/15 and 3,859 tests passing, because each half was internally consistent and nothing spanned the join. **A green suite proves each half and says nothing about the seam.**

**The harness turned out to be practical, not impractical.** `App.spec.tsx` already established the pattern — mock `react-native` itself plus every leaf (~40 `vi.mock` calls), and keep **real** exactly the hooks that *are* the seam under test.

**Two rules for writing these, both load-bearing:**
- 🔴 **Assert by consequence, never by identity comparison.** A swapped reference compares equal; only the *outcome* distinguishes the two branches. Write **two** tests per pair so an inversion fails in **both** directions.
- 🔴 **Assert the positive case too.** A test that only ever asserts absence passes just as well against a surface that never renders for an unrelated reason. The trial-ending backdrop test asserts `false` → `true` → `false` for exactly this reason.

**Six seams remain unguarded**, listed at the end of `TODO.md`, and the top two were ranked by their finder *above* the one that was closed:
1. **`LegalNoticeModal`'s `onDismiss` / `onAcknowledge`** — `onDismiss` closes **and** records, `onAcknowledge` records only. Swapped, the notice **records an acknowledgement and never closes**: a legally load-bearing pair with nothing on the wire.
2. **`safetyConcern` reaching the `blocked` inputs** — the intent is a **comment** (*"A person in distress does not get a legal popup"*) and nothing enforces it. ⚠️ **A comment is not a guard**, and this one is the crisis-screening promise resting on a convention.

⚠️ **`authed-app.tsx` is 416 lines against the 400 ceiling** (already 409 before the trial work). A split is filed for Tiago — with the caveat that matters more than the count: **a refactor that moves wiring out of this file without seam tests makes the next inversion harder to see, not easier.**

## The surface-overlay grammar, and what building a fifth one taught (2026-08-31)

The Phase 7 questionnaire flow is the **fifth** full-screen sibling overlay in the authed shell, and
building it settled a question that had been open in a design doc: **may a second `NavigationContainer`
nest inside the running app?** It never had to be answered — **the authed app has no
`NavigationContainer` at all.** `authed-app.tsx` composes absolutely-positioned siblings, each with its
own transition hook and its own `BackHandler` subscription; React Navigation's stack lives **only** in the
pre-auth onboarding wizard. There is nothing to nest inside, so the flow carried no unknown.

- 🔴 **A sibling overlay does not stop the surface beneath it from intercepting back.** `YouScreenHost`
  keeps its own `BackHandler` while receded. Registration order *happened* to favour the newer surface,
  which is luck, not design — it breaks the day either effect re-subscribes. The handler is now gated on
  `receded`. ⚠️ **Any future overlay must gate the surface it covers, not rely on ordering.**
- **The host owns the canvas.** `AtmosphereBackground` renders outside the exchange animation, so it does
  not fade between the flow's inner surfaces. A surface rendering its own atmosphere makes the canvas
  blink.
- **An in-memory buffer's lifetime is best made structural rather than reset.** The flow is mounted only
  while the host is; a background dismissal renders the host `null`, which unmounts the flow and takes
  the buffer with it. **There is no `reset()` to forget to call** — which matters because "nothing is
  written until an explicit act" is a legal promise here, not a preference.
- ⚠️ **Focus after a cross-fade needs two refs, not one.** Sharing a header ref across the exchange lets
  the *leaving* surface's unmount null the incoming header before focus moves to it. The outgoing surface
  gets a separate inert ref.
- **Two tree-walking guards scoped to the whole module**, deliberately not enumerating filenames so they
  cannot rot when a file is added: the `useAnimatedStyle` **worklet boundary** (a defect that has recurred
  twice in this repo, once *inside a fix for itself*), and a **`nothing-is-written`** guard holding the
  tree away from `http-client`, `@tides/react-kit`, every `core/services` store and `fetch(`. The second
  is built so the write slice must **narrow it deliberately** — deleting it would be the wrong move.

**Two testing notes from wiring the flow, both of which the next flow-level test will meet.**

- ⚠️ **`act` + fake timers needs more than one pass per stage change.** A timer that changes the stage
  only commits at the end of the `act` it fired in, and the departure timers are scheduled **by the effect
  that commit runs** — so a single `advanceTimersByTime` leaves the outgoing surface mounted forever and
  the test sees *two* item surfaces. The flow spec settles in four passes and says why. This is the
  cross-fade's real structure showing through, not a mocking artefact to paper over.
- **A discriminated union can be the second guard on the same defect.** Wiring a stage arm to the wrong
  component **would not compile** — three of the wiring mutations needed an `as never` cast merely to run.
  The test proves the runtime behaviour; the type system stops the mistake reaching runtime at all. Worth
  noticing when deciding how hard to test a switch: sometimes the compiler is already the stronger half.

**A method worth reusing: the spec's own arithmetic can falsify the spec's own prose.** §12 called the
item→item exchange *"concurrent"*, which was first built as out-then-in; §9.2's stated *"~0.48 s between
items"* is `260` dwell + `220`, which only holds if the two surfaces **overlap** — queued it would be 600.
The closing case proves the opposite from the same source (*1.26 s* = the arrival held back by a full
600 ms beat). **When a spec states both a rule and a number, check them against each other.**

Related: [[Stack & Monorepo]] · [[Auth & Sessions]] · [[Build & Release]]
Source: `apps/mobile`, project memory (package name, APP_NAME)

## "Today" must advance on foreground, not on a data change (2026-09-09)

`use-journey-entries-vm.ts` held `const now = useMemo(() => new Date(), [data])`. `now` therefore
only moved when the entry list changed — so a Journey left mounted across a backgrounded night went
on computing **yesterday**: the anniversary, `dayKey`, the sky echo, the memory thread's once-per-day
network key, and the year rows all answered for the previous day. Phones are used exactly this way,
so this was the normal case rather than an edge one.

**The fix is `useLocalDayNow()`** (`modules/tides/hooks/use-local-day-now.ts`), composed from two
things already in the tree — `useAppActive` for the foreground signal and `localDayKey` for the
boundary. On each foreground transition it compares the held day key against a fresh one and replaces
the `Date` **only when they differ**, so a same-day return hands back the identical object reference.

**Both halves of that are load-bearing, and they are opposite failure modes.** Keying on `[data]` is
too still — the clock never moves. A bare `new Date()` each render is too busy — every memo
downstream of `now` (and there are seven) recomputes on every frame, re-issuing the anniversary fetch
and churning the thread key. The referential-stability check is what makes the fix safe, and it has
its own test, which passes under the *old* code too: it guards the naive fix, not the bug.

⚠️ **No timer, deliberately.** A polling clock on a reflective surface is the wrong instrument and
would fire while backgrounded. The accepted cost, stated rather than hidden: **midnight crossed with
Journey in the foreground does not advance the day** — the app must go background→foreground. Rare
against the case actually reported.

**The coupling to know about before reordering hooks here:** `now` and `dayKey` change in the *same
render*, and two consumers (`useSkyEcho`, `useMemoryThread`) carry only `dayKey` in their dep arrays
while reading `now` from the closure. That is correct **because** of the same-render guarantee, and it
breaks silently if anything splits them. Mutation-checked: reverting the one line fails with the
user-visible symptom (`expected '2026-8-8' to be '2026-8-9'`).
