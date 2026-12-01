---
tags: [architecture, build, direction]
---

# Desenredar build (branch `claude/desenredar`, from 2026-10-21)

This is the build of the 86-screen redesign that Tiago approved on 2026-10-21 ([[Direction 2026-10-20 — Improved Tellself]]). It all lives on one branch, `claude/desenredar`. Railway deploys only `main`, so nothing on the branch reaches production or a shipped build. Testing runs only against the local Docker server, and the work reaches `main` one milestone at a time, when Tiago approves it.

The order of work is in `.claude/plans/implementacion-pantallas-2026-10-21.md` and the screen spec in `.claude/design/app-screens-2026-10-20.md`. Both are local. **The UI is never switched remotely:** the App Store 2.3.1 rule is written in [[Platform Feature Matrix|`platform-features.ts`]], so the new UI ships whole in a store build. Only server content, such as the new daily reading, sits behind an env flag, with admin accounts first.

## Hito 0: foundations (`ca9a5657`, `133d15a2`, `9e8d1c67`, `1cc21d45`)
- **`packages/styleguide`:** new `surface.*` roles (card, raised, edge, divider, well, chip, chipOpen), `band.*` roles (night, sticky), `text.tertiaryOnSurface`, and `sage.press` / `sage.sending` as tokens.
  - The dark card fill goes from 0.045 to 0.07. `material.plate` / `plateRaised` are now aliases of the surface roles.
  - New type roles: `monthTitle`, `sectionTitle`, `cardTitle`, `labelChip`.
  - New `elevation.ts`, which has shadows in light only.
  - Nothing was renamed or removed.
  - The 1 px lit top edge exists as a token, but no card draws it yet; it arrives with the Plate component.
- **Tab bar:** `VEIL_LOCATIONS` goes from `[0, 0.32, 0.6, 1]` to `[0, 0.32, 0.45, 0.5]`, so the labels sit on opaque canvas and nothing is readable under them, at 100 % and 200 %.
- **Haze:** notices move from the top to the bottom, 12 above the lowest fixed chrome. A surface names its floor with `useHazeClearance`, the last one to register wins, and the default is the inset + 12. Sign-in and onboarding footers register too (see Onboarding A.1–A.11 below), so a haze never covers their buttons.

## The reflection limit, 500 → 5,000 (`946bd8cc`, `1156987b`, `a308b850`, `f9c5f3f2`)
- `REFLECTION_MAX_LENGTH` is now 5,000 on the wire and in the new client. `DREAM_TEXT_MAX_LENGTH` stays at 500, and each composer face passes its own limit.
- **Legacy-cut guard** (`_legacy-reflection.ts`): a stored reflection over 500 is kept when either:
  - the incoming text is its first 499–500 characters; or
  - the client is below `UNTRUNCATED_REFLECTION_MIN_APP_VERSION` (1.3.0) or sends no version, and the incoming text is 500 characters or fewer.
  - Shipped builds cut with `note.slice(0, 500)` on save, so nothing they send about a long entry can be trusted.
- **Moderation** reads the whole text, split into parts under 2,000 characters within a single request. A missing part counts as no verdict.
- **What reads the whole text:** the daily insight and the memory extraction.
- **Weekly reflection:** capped at 3,500 characters shared across the week, the old worst case (`WEEKLY_REFLECTIONS_CHAR_BUDGET`). Raising it is a spend decision for Tiago.
- **Edit-draft cache:** its literal 500 became `REFLECTION_MAX_LENGTH`.
- **Release:** the build that ships the 5,000 composer is 1.3.0. The server must deploy before it.

## Today: the day line (`1e809ac1`, `1e877994`, `d2d4b1c6`)
- The moon header and Today's sky note are gone, leaving **one moon in view: the ORB**, which is unchanged. The header is now the greeting plus the **day line**: deterministic and not tappable, clamped to 2 lines in the old sky note's fixed block, so the ORB's size does not change.
- **The line, by state:**
  - with yesterday's words: «Ayer escribiste: «…»», the last sentence of yesterday's newest entry, never from a safety-flagged entry;
  - before anything was ever saved: «Tu día aún no está guardado. Mantén pulsado el círculo.». "Ever saved" means the person, not the install: `savedBeforeToday` reads the entries the app already holds, so a returning account on a new phone gets «Ayer escribiste…» (`94964a6f`);
  - after the first real day: «Ya está. Eso es todo.».
- **Data still kept:**
  - moon phase on every entry;
  - the sky note library, still used by widgets and notification copy (see [[Astrology Engine]]);
  - place on every entry.
- The held view's place line is gone; the place now shows in the composer's capsule.
- `skyNoteRevealedDay` now runs the day line's once-a-day reveal.
- **Still to come:** «Un momento · Un sueño» stays on the ORB until dreams get their place in Diario. «léela» opens the day page once the composer milestone lands.

## The new daily reading, in progress (`e2183274`, `f1d3ad2d`, `4387a0ef`, `ebe1f56c`, `832d6477`)
- **The flag:** the env flag `DAILY_READING` takes `off` (the default), `admins` (accounts in `adminEmails()`) or `all`. Any other value reads as off. It is registered in the admin flag registry. With it off, prod behaves as before.
- **The prompts:** the 2026-10-21 daily and mindset prompts, written by `tides-psychologist`. They are ordered around ordenar, conectar and abrir, live in `apps/server/src/services/ai/reading/`, and a spec fingerprints them.
- **What the model returns:** `care`, `strands`, `title`, `paragraphs`, `echo` and `question`.
  - `strands` is never stored or sent.
  - `echo` carries an earlier sentence that the server fills in verbatim. The quote leaves when its source entry is deleted or edited so the sentence is gone.
  - Up to 2 earlier passages are chosen deterministically from the stored memory keys.
- **On the wire:** `InsightItem` gains an optional `reading` (`version`, `paragraphs`, `echo`, `question`, `care`) and a nullable `readingJson` column. `title` and `body` keep their meaning for shipped clients: the server composes `body` from the reading. Only AI daily rows carry it, and the export includes it.
- **No new AI call.** Extraction (`memory-daily`) moved before the reading, and moderation is unchanged. A written check-in goes from about $0.0017 to about $0.0021 on `gpt-4.1-mini`, about $0.40 a day at 1,000 daily writers.
- **Harness, 2026-10-21** (`d524a316`, `edd91659`, 37 fixtures and a 45-day repetition test against the real model). **Not ready for `all`:**
  - two readings came back in English, because the model wrote its strands in English after English exemplars;
  - the echo lead repeats the quoted sentence, so the composed `body` says it twice;
  - passage selection offers an earlier entry on 1–4 of 38 written days, because it needs an exact match between the extractor's free-form keywords;
  - gender is given back where the person never stated it, long entries come out as a retelling, and questions and titles repeat their openings over 45 days.
  - The flag stays unset in Railway; `admins` is for Tiago's testing. The side-by-side report is local, in `.claude/qa-harness/daily-reading-2026-10-21/READINGS.md`.
- **Fixes from that run, 2026-10-26** (`873f3c07`, `c68b5e2d`, `63d88324`, `efe21a05`, `f34a88f7`):
  - **Selection on single words** (`_reading-passages.ts`):
    - Stored keywords and the earlier entry's open-thread label are split into words, folded (case, accents, punctuation, plurals) and stripped of stop-words.
    - Generic words (feelings, times of day, routines, areas of life, family roles, occasions) never connect two days (`_reading-generic-words.ts`).
    - The existing cadence rules are unchanged.
    - An offline replay finds 2–3 of 3 scripted continuations per locale and connects no bland day. It offers a passage on 5–8% of written days, under the spec's 10% floor, because each test persona carries only three real continuations. The floor is logged for the psychologist and was not met by loosening the match.
  - **The echo lead guard** (`withEchoLeadGuarded`, applied where the reading is stored so `echo.lead` and `body` agree): a lead that shares a four-word run with the quote, or holds a short quote whole, becomes the when-words alone («Hace dos semanas:»).
  - **The language guard** (`reading-language.ts`): function words are counted per language, with lists that tell ES from PT-BR. The person's words, the offered sentences and anything quoted are never counted. A reading in the wrong language parses as null, so it goes through the existing `getAiResultWithRetry` attempts and then the canned fallback. There is no new kind of call. The guard accepts the locale or the language the entry is written in (`108a240b`), so a person whose app is in Spanish but who writes in English keeps an English reading. It rejects only a third supported language. An entry too short to tell falls back to the locale alone. The harness runs now pass the entry's words and retry the way production does (`0490a8fb`).
  - **Strands** past four keep the first four.
  - **New prompt lines:**
    - every field in the person's language;
    - no grammatical gender for the person (spec §3.6);
    - one or two strands, never a retelling in order;
    - an «Openings to avoid» block from the recent questions and titles (telemetry still logs no words);
    - the pretérito perfecto for today in ES;
    - no sentence about the connection itself.
  - **Size:** the short bucket now ends at 35 words, so the prompt's target agrees with R9's cap.
  - **Local testing:** `DAILY_READING=admins` and `ADMIN_EMAILS` are set in the gitignored `apps/server/.env`, so on the local server only Tiago's account gets the new reading.
- **Prompt round 2, 2026-10-26** (`28f52218`, harness `20feff15`; `tides-psychologist`, spec §8). After the first fixes, the remaining faults came mostly from the exemplars: they gave back every strand, two of their questions opened "What did you…", and all of them were in the English simple past.
  - **The first exemplar is written natively in each locale** (`ORDER_EXEMPLAR[locale]`): five things in the entry, two given back. The ES version uses the pretérito perfecto, and a per-locale closing line (`dailyReadingClosingTail`) checks the tense again.
  - **Strands are the selection:** 1 to 3, with nothing else going into the paragraphs. The parser keeps at most three.
  - **Titles** run 2–8 words and never open «Un día…».
  - **Length:** medium entries get 25–80 words, long ones 60–100.
  - **The question** is built on a word of the person's. It is null when the entry names nothing; heavy days already render a reading with no question.
  - **Gender:** the prompt still asks for no grammatical gender. The harness logs a form the person used about themselves and fails only an invented one.
  - **Buckets:** short ≤35 words, medium 36–150, long >150.
  - **Echo share** is a ceiling only (≤35%, no floor). The gates are ≥2 of 3 continuations echoed and no link on a no-connect or bland day.
  - `READING_PROMPT_VERSION` is `reading-v2` in the stored context only. The wire `reading.version` stays 1.
  - **Rerun** (`3f62b472`):
    - Overlap on long entries fell from 41–52% to 29–32%, near the references' ~25%.
    - The ES indefinido fell from 55 to 19 of 76 persona days.
    - Question openings shared fell from 46–51% to 8–35%.
    - Language leaks and meta lines stay at 0, and echo gates pass.
    - Readings are shorter, about 19 words against 30. A one-line good day gets one line back and no question.
    - Still over the gates: Spanish question and title openings («¿Qué te ha…», «Un día…»), 4–7 raw strands on long entries (the parser keeps 3), and one invented gender in 228 persona readings («continuar cansado»).
    - The rounds stop here. Tiago reads real readings on the local server before `all`.

## Composer and day page (`7a417723`, `6ff993b0`, `8fa7baf3`, `6a4aa16c`, `a49e554e`, `034ab7aa`, `67e9acfd`, `5cd8736e`, `e37f5836`, `9ac77813`)
- **The composer** (`entry-flow/compose-flow`, `writing-face`, `intensity-face`, `accessory-bar`, `context-line`, `composer-surface`):
  - A new entry opens on intensity, then a full-screen writing page.
  - The page has a question title and uses the day's prompt as its placeholder.
  - `ContextCapsule` shows mood, intensity and place; tapping the mood goes back to intensity.
  - The `AccessoryBar` rides the keyboard, with Guardar and a silent mic slot reserved for voice. It registers its top with `useHazeClearance`.
  - A line appears near the limit, at the 90 % threshold.
  - Offline saves go through the [[Offline Outbox & Sync|outbox]] and still land on the day page.
  - «Dejar para luego» keeps the encrypted edit draft, and a restored draft offers «borrarlo».
  - The old moment face, place line and form hook are deleted, and so is the place-recorded signal.
  - The caret and selection are `sage.ink` on the writing page and the dream note, as `HairlineField` does; Android otherwise draws its default accent. The writing page re-follows the caret on layout, because Android lifts the keyboard bar after the page has already scrolled, which left a long page's last line under the bar (`17c64a57`; needs an emulator check).
  - `useNoteCapSignal` returns only `{ animatedStyle, arm }`; whether the cap shows, its glyph and its a11y key come from the pure `noteCapReadoutOf(count, limit)` (`17c64a57`).
- **The day page** (`modules/tides/components/day-page/`):
  - Order: date, still capsule, «Guardado en tu …» (still «Viaje» until Diario arrives), title, then the person's words bare on the page, clamped with read-more. Tides' reading follows on the one raised slip.
  - It reads `insight.reading` (paragraphs and question) when the server sends it, and `body` otherwise.
  - States: the WaitLine or its offline line, mood-only («Añadir unas palabras»), the canned title, AI off, and support (SupportOffer, still keyed on `safetyConcern`).
  - The top bar is fixed and only the content scrolls.
  - **Superseded by the redesign** ([[Direction 2026-11-03 — Familiar and Clear]], slice S2, branch `claude/familiar-claro`, `68af2ed7`), on the page's look only:
    - **The top bar:** reopened, it shows back with «Diario»; from the composer, close and no label.
    - **The page, top to bottom:** the date eyebrow and title, then three boxed groups, each a `SectionHeader` above one plate:
      - «Lo que escribiste»: the mood word and intensity, the label chips in one row, a divider, then the words collapsed at 4 lines;
      - «La lectura»: the reading column;
      - «Tu respuesta»;
      - then the thread row.
    - **The capsule and the place have left the page.** Context is invisible; the PENDING_LEGAL privacy §3 sentence follows from this.
    - **What stays as it was:** the states and the reading source above. In `day-blocks`, `holdsCapsule` is now `hasMood`. See [[Design System]] for the pieces.
- **Today:** «léela» opens the day page by entry id, and **the reflection modal is retired**. The shell routes the id and flips Today to held as the surface closes, so the arrival beat still plays.
- **Version:** mobile is now **1.3.0**, matching `UNTRUNCATED_REFLECTION_MIN_APP_VERSION`.
- **Left for Hito 2:** the reply, labels with literal spans, «Lo que quedó abierto», the rendering of the echo quote and C.10. The layout leaves room for each.

## Onboarding A.1–A.11 (Hito 1)
- **Order:** A.1 sign-in (promise, Apple and Google as equal `secondary` buttons) → A.2 email (unchanged) → A.3 iOS AI permission (benefit first, the disclosure words unchanged, split in two paragraphs) → A.4 name → A.5 first ORB → A.6/A.7 composer → Guardar makes a real entry → A.8/A.9 the day page as the first reading → A.10 notifications → A.11 Today («Ya está. Eso es todo.»).
  - There is no astrology, birth, location or moon-sign step. Astrology is offered later by a card.
  - «Ahora no» on the ORB goes straight to A.10 without an entry.
  - The composer runs with `withPlace={false}`, so onboarding never asks for location. The day page runs with no close control and a fixed «Seguir».
- **The onboarded flip** (`first-entry-handoff.ts`):
  - At save, `noteFirstEntrySaved` snapshots locally (`persistOnboardedSnapshot`, first-check-in and held marks) **and enqueues the onboarded `profile-patch`**, so a kill before A.10 still sets the server's `onboardedAt` (`9eccba6b`, review SR-1).
  - At finish, `finishOnboarding` enqueues the patch again before marking onboarded locally, then releases the latch and syncs. The second enqueue is a no-op when the save already queued it, and it is the only enqueue on the «Ahora no» path, which saves no entry (SR-5).
  - The in-memory shell latch (`onboarding-shell-latch.ts`) keeps `App.tsx` on the wizard while held, even when a drain or `/me` refresh sets `onboardedAt` mid-wizard. It is in-memory on purpose (a kill after the save relaunches onto Today), and the wizard releases it on unmount, so a session that drops to guest can't trap an onboarded account in the wizard (`77b6b772`).
  - `onboardedAt` latches one way on every server write into the auth store, not only in `auth-bootstrap`: `reconcileOnboardedAt` (`core/services/auth/reconcile-onboarded-at.ts`) runs in the outbox's `reconcileProfilePatch` and in `patchMeOptimistic`. Without it, an offline first day drained its name patch first and un-onboarded the account (bug hunt BH-1).
  - A safety concern raised at save skips A.10 and reaches Today with support active (the one-shot `arrival-safety-concern` pref). Pressing the SupportOffer also opens the support sheet, through a second one-shot that seeds `AuthedApp`'s `supportOpen`; «Seguir» does not (SR-2).
- **Navigation:** FirstCompose hands off with `navigation.replace`, so the composer unmounts and its hardware-back handler can't fire under A.8 (RN `BackHandler` is LIFO; BH-2). A save that finds today already written (`TODAY_ALREADY_EXISTS`, a same-day re-onboarding) hands off and moves to A.10 instead of leaving «Guardar» dead (`77b6b772`).
- **A.10 pre-selection (H1/H2):** three rows in one Plate: daily reminder on, new insight off, moon phase off. The pre-selection lives in the view's local state; `DEFAULT_NOTIFY_PREFS` stays all-false. «Guardar esto» asks the OS and persists `true` only if it grants; «Ahora no» persists nothing. `moonSign` is never touched, and no existing user is migrated.
- **Haze:** `useFooterHazeClearance` is called by `SignInFooter` and `PairedFooter`, which register the haze 12 above the button stack (not the falloff) and release on unmount. The email screens and the iOS AI gate use the same footers.
- **Cleanup (`26f84642`):** the unreachable AstrologyChoice, DOB, TimeOfBirth, PlaceOfBirth and Location views, `dob-date.logic`, `use-disable-astrology` and `OnbConsentToggle` are deleted, and 71 keys with no static or dynamic reference left all three locales. The settings-list specs that had failed to load since `20b9b8e1` load again (two missing mocks).
- **Copy and legal:** the onboarding strings that differ from the spec, and the privacy passages the new onboarding made false, are tracked in `PENDING_COPY.md` and `PENDING_LEGAL.md` at the repo root (rule of 2026-10-25: they never block; code bugs always do).

## Drafts and the same-day conflict: the person's words are never dropped (2026-10-25)
Rule behind it: losing the person's words, or a choice she made, is a code bug (Tiago, 2026-10-25). Behaviour from the `designer`; copy is in `PENDING_COPY.md`.
- **Drafts (C.9 «Lo que dejaste para luego»):** new-entry drafts are stored as `new:<local day>`, but the next new entry offers the most recent one whatever day it was left (a legacy `'new'` draft included). Only the person deletes a draft: saving, «borrarlo», or emptying the page and closing it. Edit drafts stay keyed by entry id. The draft store's old 500-character cap is gone.
- **The exact-replay rule** (`modules/tides/lib/same-day-join.ts`, `isSameSave`): a `TODAY_ALREADY_EXISTS` counts as "already saved" only when today's entry holds the same whitespace-normalised words and the same intensity and mood (slot, or the mood word when there is no slot). That is what a save whose reply was lost looks like. Containment is not enough: a one-word note inside a longer entry is a different save.
- **Online 409 (the composer is open):** not an exact replay → the composer fetches today's entry, takes it as `existing` and joins saved text + blank line + her words on the writing page, with the mood and intensity she just chose in the capsule; the next «Guardar» is a plain update. If her words already begin with the saved page, the page becomes her words (nothing repeats). Over 5,000 nothing is cut: the note shows a "doesn't fit" line and «Guardar» waits; Android's `maxLength` is widened to the note's length. Exact replay → finishes as a landed create (reminder cancel, Health once, support offer if flagged).
- **Offline 409 (found while sending queued entries):** every 409 looks up that day's entry first. Exact replay → settles like a landed create. Different words → the words, plus the mood and intensity picked offline, are stored on the phone (`persisted-kept-words`, encrypted, per account, erased at sign-out) before the item leaves the queue, and one Haze says so. A wordless non-replay is dequeued with nothing kept. A transient lookup failure keeps the item queued; a permanent refusal keeps the words aside. Kept-words writes land on disk before memory changes (`writeDurable`), retries for the same item replace their record, and keep/discard run one at a time.
- **Kept words on the day page:** a Plate under her saved words with one line, her words as selectable text (the OS long-press copies them), «seguir escribiendo» on today (opens the composer with the joined page and the kept mood and intensity) and «borrarlo». There is no Share action: an entry's text is never shareable. The server entry is never appended to automatically.
- **Regression specs:** the bug-hunt repros stay in the suite (`sync-manager.bh.spec.ts`, `sync-manager.bh3.spec.ts`, `use-entry-flow-save.bh.spec.tsx`, `carry-kept-words.bh.spec.ts`, `persisted-kept-words.bh.spec.ts`).

## Hito 1 device pass: five fixes (2026-10-25, `91117e8c`, `88b6ac73`, `38c879de`, `0c3a4ead`)
Found on the emulator during the onboarding and composer pass; every fix has its regression spec. After this pass Tiago tests on his own phone; the emulator is no longer used for device passes.
- **Intensity scale taps** (`91117e8c`; `intensity-fill.tsx`, `hooks/use-stop-targets.ts`): the SVG `Rect` press targets never fired on Fabric. Five absolutely positioned RN `Pressable`s now cover the wave, each spanning halfway to its neighbours' ticks (`stopTargetsFor`, which mirrors the SVG's scale and centring), and the five words are pressable too. The labels row is `space-between`, so the words shift slightly when the chosen one grows (a designer note, not a bug).
- **No awareness popup over the first day** (`88b6ac73`; `awareness-intro-due.ts`, `onboarding-shell-latch.ts`): `isAwarenessIntroDue` also requires `!onboardedThisLaunch`, read from `wasOnboardingShellHeldThisLaunch()`. The launch that finishes onboarding ends on A.11 alone; the popup arrives on the next launch.
- **The provider's name isn't questioned** (`38c879de`; `core/services/auth/provider-name.ts`): Apple and Google sign-in note the name they returned (`noteProviderName`) before adopting the session. A.4 then shows it without the "is this you?" sub-line when the user id and trimmed name still match (`isNameFromProvider`).
- **Words survive a background kill** (`0c3a4ead`; `entry-flow/hooks/use-background-draft-keep.ts`): when the app goes to the background and the composer's exit would be `keep`, the draft is kept at once, because Android may close the app before the person returns. A close afterwards clears that background copy when the page is back to its baseline, so a reverted edit leaves no stale draft. In onboarding the wizard restarts at A.4 and the page comes back under the word she picks now, with the intensity preselected.
  - **Codex bug review, 2026-10-27 (mobile):**
    - **Kept words stay with their account** (`d18e6dcd`): `changeKeptWords` rechecks the signed-in account inside the queued step, so a keep queued behind a stalled write can't land in the cache of an account that signed in meanwhile.
    - **The newest words are the ones set aside** (`8f10d17e`): on `TODAY_ALREADY_EXISTS`, `setAsideMoodCreate` starts from the latest queued version of the item, so an edit saved while the POST was in flight is what gets kept. The generic permanent-failure branch still dequeues without keeping words (open, minor).
    - **A committing page keeps its own day** (`7ea14bd7`): `ComposeFlow.commit` records the day key when Save is pressed, and a background keep after midnight files the committing draft under that day, so the sweep finds yesterday's save instead of restoring its words as unsaved.
- **A new person is asked for a place** (`0c3a4ead`; `use-entry-flow-place.ts`, `ContextCapsule`): the ask used to need a saved profile place, which a new account never has, so entries saved with no place or weather. Now, with no saved place and a phone that has never answered (`undetermined`), the writing step offers «¿desde dónde escribes?» (C.11) in a full-width capsule. Asking keeps the half's width while the OS dialog is up. A grant shows the live place and saves it to the profile; a refusal hugs the capsule and is never asked again. The saved-place ask (C.5) is unchanged, except that both asks now wait for the label to settle. The ask appears only on a new entry's writing step: never in onboarding (`withPlace={false}`), in an edit, or on the dial and intensity faces.
- **Copy and legal:** the C.11 lines are drafts in `PENDING_COPY.md`; the automatic background draft is a third case in `PENDING_LEGAL.md` (the policy says drafts are kept "only if you choose").

## Hito 1 QA fixes (2026-10-26)
From the QA crew's reports (functional, design, linguistic). Copy goes to `PENDING_COPY.md` and legal to `PENDING_LEGAL.md`; code bugs are fixed here.
- **The onboarded value latches inside the user cache** (`b0b2bbde`): `writeUserCache` keeps an onboarded `onboardedAt` for the same account whatever writes after it (a late name-patch reply or its timeout, the launch hydrate, terms, adopt-session), reusing `reconcileOnboardedAt`; `clearUserCache` resets it. A kill at A.8 or A.10 can no longer reopen the wizard. The `/me/terms` reply goes through the same latch before it reaches the auth store (`1ea9467f`).
- **First check-in means the person** (`94964a6f`): see the day line above. `useDayLine` also returns `firstCheckinSaved` for Today's hint and the hold invitation.
- **Keys name their own action** (`bc66a252`): A.10's only button when notifications are blocked uses `onboarding.continue` (it had borrowed the decline key and read «Ahora no»); A.5's skip and A.10's decline share `onboarding.not-now`; the AI disclosure interpolates `${appName}` with its words unchanged; the capsule's screen-reader label is `entry.capsule.a11y`.
- **Decided by Tiago (2026-10-26):** D.9 writes one new reading when words are first added to a mood-only entry (cost signed off); `day.saved` becomes a short line with no tab name until the Viaje → Diario rename; the dial hints say «seguir», not «guardar»; device passes run on Tiago's phones, not the emulator or simulator.
- **First words earn one new reading** (`c42e065e`, server): a PATCH that turns a blank reflection into words removes the wordless reading and dispatches the reading for an entry with words once (`RequestFirstWordsReadingUseCase`, through `DispatchInsightUseCase` with `kind: 'reflection'`, so `DAILY_READING` still chooses the path). A compare-and-set on the stored blank text makes retries and racing copies ask for nothing; screening runs before the claim; a flagged text gets no reading. Two race guards keep a late wordless reading from landing after the words. The PATCH response shape is unchanged.
  - **Codex bug review, 2026-10-27:**
    - **Once means once** (`b188005c`): a nullable `MoodEntry.firstWordsReadingAt` is claimed in the same conditional update that saves the words (`firstWordsReadingAt: null` in the `where`). Words cleared and written again while the first reading is still queued no longer buy a second one. With AI reflections off nothing is claimed. The column is additive and is not on the wire.
    - **A full queue keeps what the entry has** (`1965800a`): the wordless reading is removed only after `enqueue` accepts the job, and only by the ids read before it, so a drop leaves the wordless reading in place and a new reading that lands first is never deleted. After a drop the claim stays set, so that entry keeps its wordless reading.
    - **A late wordless reading removes itself** (`b69a4c6f`): `dispatchMindset` checks for words again after its insert and deletes its own row if they arrived, skipping the memory extraction.
- **First words reach the day page** (`ac1a6eee`, `cdd6fd1e`, mobile): `modules/tides/hooks/first-words-reading.ts` applies the server's rule (stored text blank, new text not). When it holds, the cached reading is cleared for every language (`['insight', id]`), so the slip goes straight to waiting, and `signalInsightReconcile` restarts the 30 s poll window so a late add still catches the new reading. A page that already had words keeps its reading. The outbox does the same when a queued edit drains as a PATCH. A landed create now keeps the whole entry (`landed`, local only), so a refused follow-up PATCH settles it like any landed create: the `pending:` row is replaced in the Journey list and on disk, the today cache is written, and the reading, weekly and Health signals fire. Before, `invalidateQueries` left the persisted Journey copy holding the `pending:` row. The 409 path also removes its pending row.
- **Copy wired** (`7363f526`, Tiago 2026-10-26): `day.saved` is «Queda guardado.» / "Saved." / «Guardado.», with no tab name; the dial hints say the hold goes on («mantén pulsado el círculo para seguir»). A translations spec keeps the saved line from naming a tab and the hints from saying "save". `use-entry-flow-save.ts` was split first (`831bf452`), 395 → 346 lines.

- **Words left on a closed day stay on that day's page** (`4466ee98`): edit drafts and carried kept words used to sit under the entry id, where nothing read them once the day was over, and a `PAST_ENTRY_LOCKED` save asked «¿Lo intentamos otra vez?» on every tap.
  - Once an edit draft's day has ended, its words beyond the saved page become kept words on that day (`edit:<entryId>`), so they show in the day page's kept-words plate and the `entry.kept.haze`. The words reach disk before the draft is dropped, and only an unchanged draft is dropped. Drafts carry a snapshot of their entry; older drafts find it through the cached Journey list (`modules/tides/lib/stranded-pages.ts`).
  - The sweep runs on hydration, on return to the foreground and every minute while the app is open (`useStrandedPagesSweep`). Its only network call is one day lookup per draft kept mid-save, which is rare.
  - A `PAST_ENTRY_LOCKED` refusal is permanent: the words are set aside and the composer closes. A refused change with no new words closes with `entry.day-closed.haze`.
  - `carryKeptWords` no longer deletes the kept copy; the draft records which kept words it carries, and they go only after a real save.
  - A draft kept while a save is in flight is tagged `committing` and settled against the server's day; `isPending` covers the anchor wait.
  - A new-entry composer with no draft resumes a page kept today on today's entry (onboarding «Cerrar» after a join, then a new hold).
  - Past midnight the composer stays on the entry it opened on. It used to read the live `existing` prop, which the held-flip guard sets to `null`, and Save would POST yesterday's words as a new entry.
- **An edit made while its create is sending is not lost** (`c274e648`): after the POST lands, the drain compares the queued moment with what it sent. If they differ, it records the landed entry on the item (`landed`, local only, no wire change) and replays the rest as a PATCH until they match. A refused PATCH sets the unsent words aside on that day; if they can't be stored, the item stays queued.
- **Clamped day words are selectable** (`674a908e`), line by line; «Leer todo» selects the whole text.
- **Design fixes, wave 1 (2026-10-26)**, from the designer's Hito 1 fix spec (local, `.claude/design/hito1-design-fixes-2026-10-25.md`):
  - **Tokens** (`3fa36fcd`): role font ceilings `sizes.fontScaleCeiling.*` (eyebrow, chrome, display, title, body, instrument, todayGreeting), `layout.group.*` spacing, the intensity label faces 14/20 and 17/20, the onboarding benefit/disclosure faces, `sizes.wordmark`.
  - **Quiet actions: one register, no underline at rest** (`18267cea`, Tiago 2026-10-26): every `QuietAction` is Cormorant italic (the `chrome` scale is 16/22, one line, 1.3 ceiling, 44 pt hit area), and only the press underline shows, as the approved boards draw it. This supersedes the 2026-08-25 "one underlined word" footer rule in [[Onboarding Flow]]. A given answer is one weight up, not DM Sans.
  - **Onboarding aligns left** (`20d15f34`); A.1 opts into centre. `OnbSubhead` gains benefit and disclosure faces; the A.3 gate still has to adopt them.
  - **A.2** (`aef8f576`): «crear una cuenta» / «ya tengo cuenta» sits in the column, visible above the commit with the keyboard up.
  - **One placeholder ink in Dark** (`4440bd05`): `text.tertiary` on every field.
  - **A.1 crescent** (`6d70ed4f`) takes the board's proportion.
  - **`PlateGroup` / `PlateRow`** (`fb64aa84`) in `@tides/ui`, with the shared `usePressWash`; A.10's notification rows are the first consumer. Settings follows after Hito 1.
  - **Haze** (`681fafb6`): in 260 ms, out 320 ms, both on `easing.gentle`.
  - **`CommitButton`** (`7931123c`): fill and ink crossfade when the variant changes after mount; `usePressAnimation` is down to four values.
  - **Capsule** (`2bc28aae`): the pressed half washes under its own radius, with a Light haptic; nothing scales.
  - **Code field** (`cc504958`): on Android the dots hide while the empty field is focused, so the caret sits at the centre.
- **Today's cache keeps the newest day** (`fcf4f5de`): a write for an older day (only the outbox settling a closed day's create can make one) leaves today's cached entry and place alone, in memory and on disk. Before, it replaced both, so an offline cold start showed no entry and the composer lost its place.
- **Design fixes, wave 2 (2026-10-26)**:
  - **A.3** (`b18d0a98`, iOS): the benefit leads in its own face; the disclosure sits on the plate's inset, its words byte-identical.
  - **One sky from arrival to Today** (`c60f2610`): onboarding's dark field follows the time of day (`useTimeOfDayRefresh`) instead of a fixed evening; the first compose and first reading use `AtmosphereBackground`, the C/D field.
  - **Intensity** (`9a0a3268`): five radios in a radiogroup; each word sits still on its tick, 14/20 at rest and 17/20 chosen.
  - **Role ceilings** (`51e23241`): headings stop at their role's ceiling; her words, the day words and the reading grow to 2.0; dates are tabular. Today's greeting reads `fontScaleCeiling.todayGreeting`.
  - **Token hygiene** (`78c1c644`) and **one sage action per screen** (`cfda6297`): on a heavy day the help line is the sage action and «Seguir» is secondary; A.10's «Abrir ajustes» is secondary.
  - **Motion** (`10b26855`, `6581e7da`): a reading that arrives in view rises into place in 260 ms, and one that leaves fades in 320 ms; «Leer lo que escribiste» unfolds in 400 ms with the faded lines brightening.
  - **Footer ground and kept-words tones** (`73f399a5`): A.8/A.9 and the day page get a solid footer ground with a falloff above it; on a kept-words plate, past days included, «borrarlo» uses the plate's tertiary ink (`QuietAction` `surface="plate"`).
  - **Restored drafts open where she left them** (`e330a035`): the same mood opens on the writing step with the words; a different mood opens on intensity with the words kept.
  - **The popup close word** (`39ee700c`) is a tertiary `QuietAction` in the `chrome` size, with one haptic, across every `PopupSheet`.
  - **Android keyboard** (`28b117b1`): RN 0.81 reports the keyboard height without the navigation inset, so the old fixed 50 dp strip floated the composer's accessory bar about 26 dp high over a gesture bar. `keyboardTopOf` adds `insets.bottom` on Android only; iOS is unchanged.
- **Design fixes, wave 3 (2026-10-26)**:
  - **The commit sits 16 above the keyboard** (`e1ca8ed5`) on A.2 and A.4, on both platforms, as boards A02/A04 draw it: with the keyboard up the lift is `sizes.onboardingFooterKeyboardGap + keyboardCushion + insets.bottom`, and at rest it stays `onboardingFooterLift + insets.bottom`. The footer and the scaffold's reserve share `resolveFooterSeat`, and `useKeyboardCushion` lives in `common/hooks`. A.4 dropped its `KeyboardAvoidingView` for the same path.
  - **«Leer lo que escribiste» unfolds without a jump** (`34482579`): the rows and the link share one box whose height runs on the line-fade progress (400 ms, `easing.silk`) up to the measured height of the whole text, so everything below follows frame by frame; `LinearTransition` is gone. The link fades over the first third (`wordsUnfold.actionFadeEnd`) and stays pinned, inert and hidden from screen readers until the box is open.
  - **A page kept with no mood saves as a mood-less entry** (`65fd1382`): specs pin the composer, the offline queue, a lost reply and the server path.
- **Design fixes, wave 4 (2026-10-26)**:
  - **A.4's field sits where the board draws it** (`30f94955`): `ScreenScaffold` gains a `'top'` gravity, and the name screen uses it at rest and with the keyboard up, so the field never moves.
  - **The onboarding footer rides with the keyboard** (`e431a3bc`) on A.2 and A.4: iOS follows the will-show/will-hide events on the keyboard's own duration with `easing.silk`; Android glides after did-show/did-hide (260 ms when the event gives none); reduced motion sets it at once (`use-keyboard-edge`, `use-footer-ride`).
  - **A day kept with no mood shows no mood anywhere** (`1de3a924`): no mood word, intensity word, mark or separator, and never the neutral mark, which would name a mood she didn't give. The day-page capsule shows the place alone, or nothing; Journey rows, Today's held caption, the anniversary sheet (no orb crown) and the seam face follow (`modules/tides/lib/has-mood.ts`). A blank mood-less day is never surfaced as an anniversary. The Today ORB is untouched: on a mood-less day the held caption keeps its slot, with blank lines hidden from screen readers, so the orb and the reading sit where they do on every held day, and the orb speaks the dial's resting prompt (`a3ad80f5`).
  - **The iPhone unfold ends on the pixel grid** (`c1477a3f`): iOS multiplies the line height by the text size, so DayWords snaps the shown height to the grid (`use-grid-line-height`); Android already lays lines on whole pixels and is unchanged.
- **The server reads no mood from a mood-less entry** (`38797b7e` … `65bdafe4`, 2026-10-26). One rule, `hasMood` (`modules/mood-entry/use-cases/_has-mood.ts`, a valid slot or a non-blank descriptor, mirroring mobile's `has-mood.ts`), so the placeholder intensity the client sends is never read as a feeling:
  - the You affect map leaves mood-less entries off; old free-word entries stay;
  - the daily insight, daily reading, memory extraction and mindset prompts carry no mood or intensity lines for them; prompts for entries with a mood are byte-identical, pinned by hashes;
  - the weekly averages count only entries with a mood (a week with none stores no averages; both fields were already optional on the wire), and a mood-less day is listed with its words but no degree;
  - the intensity trend, pattern detection and leaning skip them; awareness drops the mood-word family for them, which had produced false mood-word shifts;
  - the moon-recurrence station still counts a mood-less page as a time written, but it casts no mood vote, and its "each one" mood clause shows only when every instance has a mood;
  - a canned reading for a mood-less entry names no feeling (draft lines in `PENDING_COPY.md`).
  The wire is unchanged: entries still go out with intensity 3 and a blank descriptor.
- **The export and admin stats follow the rule** (`08979057`, `100367fd`): the data export writes `intensity` and `descriptor` as `null` for a mood-less entry (format version stays 2; entries with a mood export the same bytes; `ExportEntry` widened in `packages/models`). Admin's mood average, histogram and trend count only entries with a mood (`admin-sql.ts` mirrors `hasMood`), entry counts still count every entry, and the blank descriptor bucket is gone.

## Hito 1 copy: the Codex pass (2026-10-27, `a7e0437f`, `823d33c4`, `720c373b`)

- Codex wrote the final lines for everything in `PENDING_COPY.md`. The approved Spanish from the spec stays word for word, Spanish keeps «teléfono», and EN / PT-BR keep "orb" / «orbe». The legal disclosure `onboarding.ai-permission.body` is untouched.
- **Yesterday's quote:** in ES and PT-BR it closes with one stop. `quote-for-line.ts` drops the quote's own final «.», keeping «?», «!» and «…».
- **First run:** with no word chosen, Today asks for the word first (`today.first-run.unsaved.no-word`). Once a word is chosen it asks for the hold.
- **The edit warning** shows only when the saved entry already had words. On a mood-only entry, first words bring a new reading, so no warning shows.
- **AI off:** the day page says it in one line, `day.reading.off`, which uses the Settings switch's name.
- Four lines were left for Tiago, listed in `PENDING_COPY.md` under «Codex copy pass».

## Hito 2: the full day page (from 2026-10-27)

The plan is `.claude/plans/hito2-plan-2026-10-27.md` (local). Server tasks S0–S8 come first, behind flags; the mobile tasks M0–M11 wait for Tiago's Hito 1 phone pass. No new AI call beyond the approved reply turns (≤ 2 per entry): people, places and spans ride the existing `memory-daily` extraction.

- **S0, foundations** (`54e83127`, `91c4501a`, `e79bf0e3`):
  - **Wire types** in `packages/models/src/types/day-page.ts`: `EntryLabel`, `ThreadOffer`, `ReplyTurn`, `DayExtras`, `LabelPage`, `KeptThread` and the inputs, with `REPLY_TEXT_MAX_LENGTH` 1,000, `REPLY_TURNS_MAX` 2 and `KEPT_THREAD_FADE_DAYS` 14. Kinds and states are plain strings, never narrowed. `CreateMoodEntryInput` gains an optional `resumesThreadId` that old builds never send.
  - **Tables** (migration `20261027140000_day_page`, additive only, every relation cascading on user or entry delete):
    - `UserLabel`: one display form per label (Q10), unique per user, kind and key;
    - `LabelMention`: a label on one entry with its verbatim span; `removedAt` is the «No va de esto» tombstone and `staleAt` marks a mention that left the text;
    - `ThreadChoice`: one per entry that offered a thread. `activeFor` is unique and equals the user id while kept, so at most one thread is active per person (NULLs are distinct);
    - `EntryReply`: unique on entry and turn, which caps replies at two in the database, and on user and `clientTurnId`, for idempotent retries;
    - `UserMemoryFact.extractionVersion` tells v2 facts from v1.
  - **Routers** `day-page` (on `/mood-entries`), `labels` and `threads` are registered with no routes yet.
  - **Flags** `ENTRY_LABELS` and `ENTRY_REPLY` (`off | admins | all`, default `off`) follow `DAILY_READING` and appear in the admin flag groups. With `ENTRY_LABELS` off, the extraction sends the v1 system message unchanged.
- **S1, extraction v2** (`db7ebd94`): `buildExtractionSystemMessage(entryLabels)` returns the v1 message byte for byte (a hash spec pins it) or the v2 one, which the brief mirrors as §12.2b (`.claude/design/daily-insight-depth-brief.md`, guarded like §12.2). v2 adds `themeWords`, `people` (≤ 4) and `places` (≤ 3) to the same `memory-daily` call; `name` ≤ 40 and `mention` / theme fragments ≤ 60, a malformed item dropped alone, and a `themeWords` key outside the entry's `themes` ignored. The user message gains `Names they already use: …` only on v2 with names. The parser cannot see the reflection, so the substring checks live in S2. The prompt text is Codex's (`.claude/design/hito2-prompts-2026-10-27.md`, P1).
- **S7, export and counts** (`51770ac9`, `fa3474d5`): the export gains `labels`, `threadChoices` and `entryReplies`, always present and possibly empty, with `version` still 2 and every old key unchanged (`DayPageExportRepository`). `report-retention.ts` prints a «Day page (counts only, never content)» block from `report-day-page-counts.ts`: entries with a reply, reply turns, threads kept, resumed and dropped, mentions written and removed. A spec checks that no query selects a text column, and nothing reaches the admin app.
- **S5, kept threads** (`f7d0fed8`, `modules/day-page/`):
  - **Routes:**
    - `PUT /mood-entries/:id/thread` `{choice: keep | decline}` returns a `ThreadOffer`. It answers 404 `NOT_FOUND` or `NO_OPEN_THREAD`, 409 `ENTRY_FLAGGED` and 400 `INVALID_THREAD_CHOICE`.
    - `GET /threads/kept` returns the one active thread or null.
    - `DELETE /threads/:id` returns 204 («soltar»).
  - **Keep** clears any other `activeFor` in one transaction, retries once on the unique index and is idempotent. **Decline** releases a kept thread.
  - **The 14-day fade** is applied at read time, with no sweep, and a flagged source hides the thread.
  - **`resumesThreadId` on create** marks the thread resumed and frees the slot. A foreign or inactive id, or any error, is ignored and the create still succeeds. `ResumeThreadUseCase` returns the label for the reading-prompt line, which is still to come.
  - **The Journey callback card** (`/insights/memory-thread`) skips a label that is kept or was dropped in the last 14 days. Its shape is unchanged.
  - **Not yet proven on real Postgres:** the one-active guarantee. The specs use a fake transaction that enforces the unique index.
- **S2, labels persisted** (`acdf67df`, `e412678f`): behind `ENTRY_LABELS`.
  - **Where it is wired:** `dispatch-insight` resolves the flag. `extractMemoryFact` loads up to 40 known person and place display forms, sends the v2 request, writes the fact through `labelledFactOf` (tombstoned theme keys dropped, `extractionVersion: 'v2'`) and then `RecordEntryLabelsUseCase`. Backfill and reextract do the same per user.
  - **What gets written:**
    - Labels are written from the stored reflection, never the caller's copy, so every mention and span is a substring of it.
    - A `mention` not found in the text is dropped, and so is a `name` that is neither in the text nor a known label.
    - A new label keeps the first form as its `display` (Q10).
    - The span is the enclosing sentence, cut at 240 characters.
    - Themes become `kind: 'theme'` mentions only for keys in the fact's `themes` whose fragment is found.
    - A tombstoned mention is never rewritten.
  - **Where nothing is written:** mood-only, flagged and foreign entries get nothing. Wordless (mindset) extraction never takes the v2 path.
  - **With the flag off,** v1 runs byte for byte and no label code runs. A kill-switch back to `off` therefore stops filtering tombstones on later fact writes (known, accepted).
  - **Not yet proven on real Postgres:** the repositories were tested against mocked stores, including the `knownNames` relation filter.
- **S6, the bounded reply** (`45fbfe9e`, `636a1cee`, `41138dbe`): `POST /mood-entries/:id/replies` takes `{text ≤ 1,000, clientTurnId}` and returns `DayExtras`. It is behind `ENTRY_REPLY`.
  - **Order of checks:**
    1. A known `clientTurnId` returns the stored state with no call. This comes first, so a retried turn 2 is not refused.
    2. The gate: the flag reaches the user, AI reflections are on, the entry has words and is not flagged, no earlier turn is flagged, and fewer than 2 turns exist. Otherwise 409 `REPLY_CLOSED`.
    3. `screenSelfHarm` with a 5 s timeout. A flag stores the turn with `safetyFlag` and makes no AI call, and the response carries `support: true`. The entry's own `safetyFlag` is never touched. A `null` verdict proceeds.
    4. Her words are stored before any call. A unique race answers 409 with the current state.
  - **Limits:** at most 20 replies in flight per process, beyond which the canned line comes at once; 6 per minute per user.
  - **The call** (`services/ai/reply/`, surface `entry-reply`, family `reply`, effort `standard`) calls `callAiRaw` directly with a 12 s deadline and at most 2 attempts, never through the dispatch queue. The parse requires `{"text"}` of at most 700 characters, in the entry's language, and no question mark on turn 2.
  - **Canned lines:** `reply.fallback.1` and `.2` are in `@tides/translations`. `fillUnansweredTurns` writes them for a turn left unanswered for more than 60 s.
  - **The prompt** is Codex's P2. The 65- and 35-word limits live in the prompt only.
  - **Export:** reply turns now carry `safetyFlag`.
- **S3, labels kept honest through edits** (`845bbd8a`, `58981f37`):
  - **Keys:** a label key strips only articles, prepositions and first-person possessives (ES mi/nuestro…, PT-BR meu/minha/nosso…, EN my/our). «su hermana», «tu hermana», «la hermana de Marta», «sua irmã» and "your sister" therefore stay apart from «mi hermana». Nothing was keyed before the flag, so there is nothing to migrate.
  - **Edits:** on any reflection edit, `refreshMentionSpans` (beside `releaseEchoesOf` in the PATCH) re-finds every mention of the entry. A mention still in the text gets its span recomputed and its `staleAt` cleared. A mention no longer in the text gets `staleAt` set, and a blank reflection stales them all. `removedAt` is never written, so «No va de esto» survives edits.
  - **Safety:** no AI call is made, errors are logged, and the PATCH response is unchanged.
- **Resuming a thread** (`c7e9ab85`, `11364f3a`, `a8542dd9`):
  - **The fade:** `ResumeThreadUseCase` refuses a thread chosen more than 14 days ago, the same rule `GET /threads/kept` uses. A refused resume is ignored and the create still succeeds.
  - **The prompt line:** on the `DAILY_READING` path, `dispatchDailyReading` looks up `ThreadChoice.resumedInEntryId = entry.id` at dispatch time, so nothing rides the queue payload. When a thread was resumed, `buildDailyReadingPrompt` adds one block after «Today they wrote»: `"Retomando: <label>"` plus Codex's P3(a) instruction, which qualifies the system prompt's "Returning to" rule. It connects only if today's words are about the same matter, never forces a connection and never copies the marker.
  - **The version:** the line lives in the user message, so `READING_PROMPT_VERSION` stays `reading-v2` and a prompt with no resume is byte-identical.
- **S4, the day's extras and the label page** (`7f6c47b6`):
  - **`GET /mood-entries/:id/day`** returns `DayExtras`.
    - It first fills replies left unanswered.
    - **Labels** come back flat, from live mentions only (neither removed nor stale). A theme shows only while its key is in the entry's `fact.themes`.
    - **Thread:** the entry's `ThreadChoice` state, or `open` from `openThread`, or null.
    - A flagged entry shows no labels and no thread.
    - **Replies:** `replies`, `canReply` and `support` follow S6's gate. `post-reply` uses the same builder; the stub is gone.
  - **`PUT /mood-entries/:id/labels/:labelId`** `{removed}` («No va de esto» / «Deshacer») sets or clears `removedAt`. For a theme it removes or restores the key in `fact.themes`, in the same transaction. It is idempotent and answers 404 `LABEL_NOT_ON_ENTRY`.
  - **`GET /labels/:labelId/entries`** pages by keyset on `(capturedAt desc, mention id)` with an opaque base64url cursor, `limit` 1–30 (default 20). It returns live mentions on unflagged entries, with the stored `localDayKey`, and answers 400 `INVALID_CURSOR`.
  - **No `ENTRY_LABELS` gate:** ownership is the only gate, since no rows exist while the flag is off.
- **Proven on real Postgres** (2026-10-27): `apps/server/src/scripts/verify-day-page-integration.ts` runs the real use cases and repositories against the local database, with no AI or moderation calls. It refuses a non-local `DATABASE_URL` and deletes its test users. Run it with `docker exec tides-server sh -c 'cd /app/apps/server && bun run src/scripts/verify-day-page-integration.ts'`. It reported 22 PASS and 0 FAIL:
  - one active thread under 20 rounds of concurrent keeps;
  - the 14-day fade;
  - `knownNames` capped at 40, live mentions only;
  - spans and mentions that are substrings of the reflection, with «mi hermana» and «su hermana» kept apart and no duplicates on a re-run;
  - «No va de esto» and undo through the fact, which survive a re-run and an edit;
  - keyset paging with ties;
  - the reply uniques and the 60 s fill;
  - a first-words claim made only once, even when two arrive at once;
  - a full cascade on account deletion.

  The cap of two reply turns is enforced by the gate (`turn = count + 1`, refused at 2), the `(moodEntryId, turn)` unique and, since `a0ad304e`, the CHECK `EntryReply_turn_check` (`turn BETWEEN 1 AND 2`, migration `20261027160000_entry_reply_turn_check`).
- **Codex review fixes** (2026-10-27, `2a7d83da`, `85cd2040`, `1ed5dcf0`, `2a7cb49c`, `a0ad304e`, `c7508f3a`):
  - **A flagged source is never resumed.** `findActive`, `markResumed` and the dispatch-time `resumedInEntryId` lookup all require `moodEntry.safetyFlag = false`, as `findKept` already did, so a flagged entry's label never reaches the reading prompt.
  - **Theme removals are serialised.** «No va de esto» and undo take `SELECT … FOR UPDATE` on the entry's `UserMemoryFact` row before reading `themes`, so two removals at once both land.
  - **Removed themes stay removed on every write.** `factWithoutRemovedThemes` (in `label-aware-fact.ts`, under `labelledFactOf`) filters tombstoned keys on the v1 path, in `memory-backfill.ts` and in `reextract-memory-facts-runner.ts`, whatever `ENTRY_LABELS` says. `extractionVersion` is unchanged.
  - **Span refresh reads the stored text.** `RefreshMentionSpans` no longer takes the request's reflection. `LabelMentionRepository.refreshFromStoredReflection` locks the `MoodEntry` row, re-reads the reflection and the mentions, and writes in the same transaction, so an earlier edit can't clear the `staleAt` of a later one.
  - **The mention stays verbatim.** A refresh writes `mention` as the matched substring, so «Marta» → «marta» is stored as «marta».
  - The integration script now reports 25 PASS and 0 FAIL, with `10a` (concurrent removals), `10b` (a refresh queued behind a competing edit), `10c` (a case-only edit) and `7b` (the CHECK refuses a third turn).
- **One lock for every label and theme writer** (2026-10-27, second Codex review, `57b1462d`, `40014933`, `1f108ff2`, `0db53e01`, `92bbc780`):
  - **The rule:** every write that touches an entry's labels or its fact `themes` first takes `SELECT … FROM "MoodEntry" … FOR UPDATE` (`LabelMentionRepository.lockEntry`). The order is always `MoodEntry`, then `UserMemoryFact`. No AI or network call runs inside the lock, and nothing takes `UserMemoryFact` or `LabelMention` first.
  - **Tombstones at write time, fail closed:** `UserMemoryFactRepository.recordWithoutRemovedThemes` (live v1 and v2, backfill) and `rewriteWithoutRemovedThemes` (the re-extract runner's write) read the removed keys inside the transaction and filter there. A failed read means no write. The old pre-write `withoutRemovedThemes` is gone; the runner keeps `previewThemesWithoutRemoved` for its dry-run diff only.
  - **`RecordEntryLabels`** re-reads owner, `safetyFlag` and reflection under the lock and matches against that stored text, so a name an edit just removed is never written back live.
  - **The resumed thread** is looked up after the extraction call, just before the reading prompt is built.
  - The integration script reports 28 PASS and 0 FAIL. The new checks are `11a` (a first fact write queued behind a removal), `11b` (10 rounds of fact writes racing real removals, 0 leaked) and `11c` (labels queued behind an edit).
- **S8 harness** (`7a95471d`, `.claude/qa-harness/memory-2026-10/hito2-*`, `scores-hito2.md`): real `gpt-4.1-mini`, one sample per fixture, 7 fixtures per locale, about $0.11.
  - **Extraction v2:** span validity is 100% in all three locales. The Q10 forms held, and no decoy known name was attached. People recall is 100% ES, 70% PT-BR and 90% EN («meu chefe» and "my boss" were missed, and sentence-long mentions were dropped by the 60-character cap).
  - **v1 → v2 drift** is mostly sampling noise against a v1-vs-v1 baseline; only the EN `openThread` drop (6 → 4) is worth the psychologist's look.
  - **Replies:** turn 2 never reached the person with a question, the flagged path holds and a third post is refused. The prompt still invents motives, turns a "maybe" into a plan, presupposes, praises, and copies the Spanish «Queda escrito.» into PT and EN. It needs a rewrite before `ENTRY_REPLY` goes to `admins`.
  - **Code bugs it found, fixed** (`f8863a15`, `d58a4c53`, `b853c1db`):
    - `findMention` matches only at Unicode word boundaries (`\p{L}\p{N}` lookarounds, applied where the needle's own edge is a letter or digit). «Ana» no longer lands inside «mañana», nor "Tom" inside "tomorrow". Every caller shares it: theme words, named mentions, the span refresh, and the "name is in the text" check.
    - `labelKey` also strips PT «pra / pro / pelo / pela / ao / aos / num / numa», ES «por / sobre / desde / hacia / hasta / sin» and EN "about / from / on / by". Possessives other than the first person are still kept, so «su hermana» stays apart from «mi hermana».
    - A `mention` over 60 characters falls back to the `name` instead of dropping the item. Persistence still requires the mention to be in the reflection.
    - The integration script reports 29 PASS and 0 FAIL; `11d` runs the «mañana» / «Ana» case through `RecordEntryLabels`. Re-scored with no model calls, span validity and the Q10 forms are still 100%.
- **Prompts v2 from the harness** (Codex, `7a9ea7cc`, `b127cd69`, re-run `5e619576`, about $0.09):
  - **Reply (P2):**
    - `REPLY_SYSTEM_MESSAGE` was rewritten. The turn-2 register example is now per locale (`REPLY_BOARD_LINE` in `reply-prompt-text.ts`: ES «Queda escrito.», PT-BR «Fica registrado.», EN "It's written down."), and only the person's locale reaches the model.
    - `parseReplyJson` rejects a reply carrying another locale's closing phrase, which sends it through retry and then the canned line.
  - **Extraction v2 (P1):**
    - `mention` is the shortest exact naming words;
    - roles («meu chefe», "my boss") count as people;
    - `themeWords` come only from the reflection;
    - `belonging` needs belonging or exclusion described in the text.

    The v1 text is byte-identical, and `daily-insight-depth-brief.md` §12.2b mirrors v2 for its guard spec.
  - **Re-run results (one sample per fixture):**
    - **Fixed:** language leaks, gendered wording, praise, how-it-feels questions and turn-2 questions all reached 0, and no turn was canned. PT-BR people recall went from 70% to 90% and places from 71% to 86%; span validity is still 100%.
    - **Not fixed:** invented purposes, hedges turned into decisions, "maybe" turned into a plan, and question premises the person never gave. `belonging` still lands on the wrong entries in PT-BR. Codex's view is that a prompt cannot guarantee these semantic points, so the reply's design is with an Opus consultation, and `ENTRY_REPLY` stays `off`.
- **Third Codex review, fixed** (`35083134`, `cc5db579`, `478b682e`, `0c9d98c7`, `b1819597`, `4b2fede4`, `629dc9f1`):
  - **`labelKey`** decides on the name as written. A leading function word is stripped only if it is lowercase or the next word is lowercase, so «Ao Nang», «La Paz», «El Prat» and "The Hague" keep it while «mi hermana» and «a Bia» don't. **Once `ENTRY_LABELS` reaches users, `labelKey` is frozen**: changing it later splits every stored label from its future mentions.
  - **The re-extract runner** hands the locked writer the unfiltered themes. Its filtered preview is only for the report, so an undo made in between survives.
  - **`RecordEntryLabels`** does every label operation in `(kind, key)` order and retries the whole transaction once on a conflict (`lib/is-transaction-conflict.ts`: deadlock, serialization, and `P2002` / `23505`, because Prisma's upsert loses creation races with a unique error). Integration check `12` runs 10 rounds of two entries naming the same people in opposite order: 10/10 complete.
  - **`findMention`** counts combining marks (`\p{M}`) as part of a word, so «Ana» is not found inside an NFD «Anália».
  - **The awareness seed** writes through `recordWithoutRemovedThemes`. The unlocked `record` is gone.
- **Bounded reply v3** (decided by Tiago, 2026-10-27; in build):
  - **Turn 2** answers with one fixed line per locale, `reply.close.2` («Queda escrito.» / «Fica registrado.» / "It's written down."), with no AI call. That halves the reply's AI cost: about $28 a month at 1,000 users replying twice a day, against $56. The D.5 echo of what was settled is given up.
  - **Turn 1** returns `{text, question}` with three locale exemplars. Deterministic guards reject a decision word when the reply hedged, an invented benefit and a banned opening. They drop the question when it shares no content word with the reply, follows "I don't know", or presupposes a response the person said never happened.
  - **The bar for `ENTRY_REPLY` → `admins`**, per locale over 5 samples × 11 fixtures: zero leaks and zero gendered wording, at most 1 reviewed invented / plan / presupposition defect, canned turn 1 at most 15%.
  - **Built** (`43ba607a`, `2483c603`, `5f08fe0d`, `278c2595`, `1d750d3e`):
    - `reply.close.2` is in the three locales. `post-reply` answers turn 2 before taking a slot or calling `getReply`. Screening still runs first, and `fillUnansweredTurns` uses the same line. The answer source stays `canned`, so the shape is unchanged.
    - The guards live in `reply-guards.ts` / `reply-lexicons.ts` and reuse `FUNCTION_WORDS` from `reading-language.ts`. The turn-1 prompt has no turn-2 section and carries only the person's locale's three exemplars. Calls per exchange are at most 2, down from 4.
  - **First run, failed the bar** (5 samples × 33 fixtures, `gpt-4.1-mini`, $0.14):
    - **Passed:** zero leaks, canned rate 0% / 14% / 0%, and turn 2 always the fixed line.
    - **Failed:** the turn-1 question still presupposes speech or reactions ("How did you respond when he talked over you?"), asks a disguised why ("What makes you hesitate"), or invents a scenario. ES also had gendered adjectives («seguro», «atrevido», «listo»).
  - **Extended guards** (`80e27285`, run `b55e393c`, $0.81):
    - **What they do:** guards (h)–(l) strip a question that presupposes a past or habitual exchange, that is a disguised why («qué te hace», "what makes you"), or that is a hypothetical about another person or the future. They reject `text` with gendered wording about the person or with «argumento» for a quarrel.
    - **Results** (distinct (fixture, defect) pairs, bar ≤1):

      | Model | ES | PT-BR | EN | Gender | Canned |
      |---|---|---|---|---|---|
      | `gpt-4.1-mini` | 9 | 7 | 2 | — | ≤10% |
      | `gpt-4.1` | 3 | 5 | 2 | «você mesma» in PT-BR | 0% |

    - **What's left:** neither model passes. The remaining defects are mostly in the turn-1 question («¿Qué pasa el viernes…?», «¿Para qué…?», "What has the solicitor said to him?"), plus invented purposes and inverted corrections in `text`, which no lexicon can see.
    - **On `gpt-4.1`:** about 0.0045 dollars per turn-1 call (2,107 tokens in, 31 out), against about 0.0009 on mini.
  - **Turn 1 with no question** (harness-only variant, `4b1f1825`, $0.11): `gpt-4.1-mini`, with the same guards and real server path.
    - **Defect pairs:** ES 1, PT-BR 3 (two «você mesma» answers, «Ele não deixa você falar», and one inverted correction), EN 1.
    - **Canned rate** is at most 2%.
    - **Voice is often a flat echo:** an advice request gets back only «Falta la parte de las cifras del informe.».
    - This is the only variant near the bar at mini's cost. The choice went to Tiago.
  - **v4, shipped: turn 1 with no question** (Tiago chose it, 2026-10-27; `43c97603`, harness `778bb85f`, $0.11):
    - **The prompt** is the no-question text written out in `reply-prompt-text.ts`. The output is `{"text"}` only, and a `?` / `¿` in it is invalid.
    - **The guards kept** are the six text guards: hedge → decision, unsupported purpose, banned opening, foreign closing, gendered wording (now also «tú misma», «você mesma», "you … herself"), and «argumento». The question guards are removed.
    - **Result** (`gpt-4.1-mini`, 5 × 33): zero leaks, zero gendered wording served, canned at most 4%.
    - **The bar:** ES passes with 1 defect pair, PT-BR and EN miss with 2 each. Almost all of it is the correction fixture («no es que no me escuche, es que habla encima»), which the model inverts in 10 of 15 samples, plus one purpose added to "a couple more months".
  - **v5, the final run** (`db92b20f`, harness `9cbbd9c1`, $0.12): two more exemplars per locale (Codex: a contrastive correction kept as stated, and "I need a few more days" with nothing attached), and the two matching rules.
    - **ES passes:** 0 defect pairs, 0 canned. The correction is given back faithfully in 5 of 5 samples.
    - **EN:** 0 defect pairs and a faithful correction 5 of 5, but 3 language leaks. An English entry with a Spanish reply got a Spanish answer, because the language check exempted the reply's words; that is being fixed and verified by replaying the stored outputs.
    - **PT-BR:** 2 defect pairs. The correction is still turned around («Ele não te escuta», «Ele não deixa você falar») in 4 of 5 samples.
    - **The voice** stays plain: advice requests and "more time" get a bare echo.
    - Total harness spend for the reply work is about $1.30.
  - **The reply language guard judges the answer itself** (`12c649be`): `replyLanguageHolds(text, locale)` in `reading-language.ts` counts the answer's own function words against the entry's locale, and only quoted spans are exempt. Before, the whole reply vocabulary was exempt, so a Spanish answer to a Spanish reply on an English entry passed. The daily reading's `readingLanguageHolds` is unchanged. Replayed over the stored v5 attempts, it catches exactly the three EN leaks and changes nothing else.
  - **Codex reply review, fixed** (`5e1ac3e2`, `9bf13f97`, `5b391b82`):
    - **No question by another route:** `？` / `﹖` / `︖` count as question marks, and an `invitation` lexicon («cuéntame», «me conta», "tell me"), checked outside quoted spans, makes `text` invalid.
    - **Language:**
      - `replyLanguageHolds` rejects a short answer when another locale has at least one hit and more than the entry's locale.
      - `functionWordHits` ignores capitalised function words inside names («Las Vegas», «El Paso»). This is shared, so the new reading's language check gains it too.
    - **Fewer false positives:**
      - A stated decision ("I decided", «decidí», «decidi») exempts the hedge rule.
      - A purpose is supported across languages.
      - Gendered wording is checked only after second-person predicates.
      - «argumento» is flagged only with a quarrel word nearby.
    - **One locale per exchange:** turn 2 and the canned lines use `EntryReply.locale` from turn 1, then the detected entry language, then the reading's `InsightItem.locale`, then the setting.
    - **Replayed over the stored v4 and v5 attempts:** 0 served answers change, and the three EN leaks stay caught. 4,205 server tests pass and the integration script is 0 FAIL.
- **Pending items decided** (2026-10-27, Tiago delegated: "discuss with Codex and Fable and take the decision"):
  - **Reply → `admins`:** a deterministic `contrast-dropped` guard (a contrast frame like «não é que» in the reply must survive into the answer), then a fresh 3-locale run. `admins` is allowed once merged only if every locale meets the bar. `all` also needs Tiago's read of real replies.
  - **Mobile, while the Hito 1 phone pass is pending:** start M10 strings, M0 primitives, M1 hooks and the designer's D.3–D.5 re-check; then M2, M3 and the M7 label-page list as unwired widgets. Hold M4–M6, the M7 stack, M8, M9 and M11.
  - **T1 backfill:** yes, 90 days, a $10 cap, once, on the day `ENTRY_LABELS=all`, after the labels privacy version is published. The runner first gets a date window, a dollar stop, a model-free dry run and a fresh completion identifier. Re-run awareness afterwards and compare hypothesis statuses.
  - **Copy:**
    - `entry.compose.draft` is one neutral line («Lo que has escrito sigue aquí.»), because the draft store doesn't know who kept the words.
    - `onboarding.ritual.new-insight-cadence` names Ecos and the shared cap of two a week (`notify-cadence.ts` `MAX_PER_WEEK = 2`, moon phase plus new insight).
    - `day.read-mine` becomes «Leer lo que has escrito»: it shows only right after composing.
    - No anniversary fallback for empty days. «Fica registrado.» and the plain exemplar order stay.
  - **Plan §8 defaults** are accepted, with two constraints: D.3–D.5 must not imply that a reply updates memory, and callback suppression is client-side only.
  - **Legal:** `tides-legal` drafts one consolidated privacy version now, and Codex reviews it. It publishes once, with the 1.4.0 release that turns the flags to `all`.
  - **Release order:** push (done, `a51f2e88`); legal draft; merge with the flags off; `admins`; then one release carrying 1.4.0, the policy, `all` and the backfill.
- **Decisions carried out** (2026-10-27):
  - **Turn 1 connects rather than mirrors** (Tiago, 2026-10-29): begin with one concrete reply detail, link it to one specific detail of that day's entry, and name only what the reply visibly adds or corrects. No cause, meaning, consequence, question or advice. No clear link means a shorter rendering of the reply's most concrete detail. The contrast and need-for-time rules take priority; negations, tense, gender, locale and every deterministic guard remain. The voice speaks about the situation, never about their words: no meta verbs or quoted words as an object, and a link never drops a hedge. One short sentence is the norm, two at most, within 30 words; simple language, poetic touch, with no added metaphor. All 15 exemplars use that register. This changes no personal input, model or call path. The local harness keeps per-locale mirror/connect rates, adds a meta-term rate over served AI turn-1 answers, and compares v6 → v7 → v8. The v7 model run exists; its hand review and the v8 run/review are still pending. See [[Desenredar]] and `.claude/design/hito2-prompts-2026-10-27.md`. #ai
  - **Grounded reply v9, loosened after harness review** (Tiago, 2026-10-29): the initial zero-novel-word filter rejected 72–80% of attempts and drove canned rates to 60–76%. `ungrounded-content` now permits one unsupported content-word occurrence and rejects two or more, after accent/case folding, regular verb endings and small irregular-verb families. Function words cover the locale auxiliary paradigms, pronouns, determiners, prepositions, conjunctions, negations and quantifiers; the linking allowlists stay small, and numbers still match exactly. Lost hypothetical wording and unstated time-purpose links remain deterministic rejections. The noun-based personification check and special «buscar» exemption are removed; personification stays in the prompt. `HITO2_RECORD_ATTEMPTS=1` records each raw turn-1 attempt’s rejected rules and offending words inside `fetchCalls`. The existing retry/canned path and v6 → v8 → v9 scorer remain. A fresh model run is needed to measure the revised canned rate. See [[Desenredar]]. #ai
  - **Reply guard precision for v11** (2026-10-29): grounding includes Entry, Reply now and the reading question. A known reply language different from the locale skips the one-word lexical budget, while numbers still match exactly. Time-purpose links reject only when the purpose marker is absent from Reply now and the link adds ungrounded content. Hypothetical speech rejects an affirmative claim that the person said it; stating the need or denying that they said it passes. A missing contrast opener rejects only when the answer reuses a content stem from the rejected clause. Prompts, exemplars, models and call counts are unchanged. Offline scoring passes the question and compares v6 → v10 → v11; missing v11 model results are marked not run. See [[Desenredar]]. #ai
  - **Five remaining reply false positives** (2026-10-29): English infinitive complements no longer count as time-purpose links; PT-BR contractions, ES «conmigo/contigo», additive links and the «formar parte» idiom are grammatical grounding exceptions. A banned past-speech opening passes when Entry or Reply now contains the matching first-person saying; other opening bans stay. Offline scoring adds banned-opening rates and a canned estimate from two rejected recorded attempts, with single rejected attempts shown separately because their retry is missing. See [[Desenredar]]. #ai
  - **v11 passes on `gpt-4.1-mini`** (2026-10-29, $0.16):
    - **Results:** canned ES 12% / PT-BR 4% / EN 6%, connect 89–96%, mirror ≤6%, meta ≤2%. Reviewed: 0 leaks, 0 gendered wording, invented-content pairs ES 1 («Lo que no te gusta…» on the correction fixture), PT-BR 0 and EN 0 (`hito2-reply-review-v11.json`).
    - **`gpt-4.1` was measured first** (v10-41, $1.05) and was not better. It inverted the same correction («habla encima en vez de escucharte») and presupposed the sale. Its canned rate matched mini's, because the v10 guard, not the model, was rejecting faithful answers. Mini stays, with no cost change.
    - **The lesson:** read the raw rejected attempts before blaming the model. Under v10, 40–50% of rejections were faithful links that the guard read as invented. #ai
  - **The reply passes in all three locales** (`0f304d46`, `2f7d5366`): with the `contrast-dropped` guard, the fresh v6 run (gpt-4.1-mini, 5 × 33, $0.12) has 0 language leaks, 0 gendered wording and defect pairs ES 0 / PT-BR 1 / EN 0. The EN language guard is confirmed live. **`ENTRY_REPLY` → `admins` is allowed once merged.** The cost: a PT-BR self-correction («Não é que…») goes canned in 4 of 5 samples, because the retries keep dropping the frame. Real PT replies are read before `all`.
  - **Backfill runner** (`b14d0f1a`): `--days` (default 90), `--max-spend` (default $10, in-flight calls reserved), a dry run that calls no model, and a fresh run id per run. Before this, the dry run called the model, and the reused 2026-10-08 marker would have reported a new run as already done. Since `80f99ae0` it runs **only for people who wrote an entry in the 5 days before the run** (`REEXTRACT_ACTIVE_WITHIN_DAYS`, Tiago 2026-10-30), each still over their own 90 days; the dry run prints the active count. A local dry run selected 76 entries, about $0.06.
  - **Mobile, unwired:** M0 `LabelChip`, `SectionHeader` and `Well` in `@tides/ui` (`dcd3c782`); M1 `useDayExtras`, `useLabelCorrection` and `useThreadChoice` (`07561011`); M10, 63 keys per locale plus `seeDaysOf` (`39c9e9ee`). M2 `day-labels/` is built (`cfa482fd`): «De qué habla este día», kind rows in one Plate, the open chip's two actions with its siblings receding, and «Quitado de este día» + «Deshacer» holding 4 s. M3 `thread-card/` (`68cebe17`) shows only the open and kept states. The M7 `label-page/` list (`4ae5a1ac`) pages by keyset, 20 rows a page, and shows no counts. A dream row can't appear on a label page until `LabelPageRow` gains an additive `kind`. All three are unwired, and the day → label → day stack is held for M11.
  - **Designer re-check of D.3–D.5:** «Responder» shows only before turn 1. Tides' turn-1 echo sits in the same Plate, with `day.reply.more` («Añadir algo más») inside it. Turn 2 is `reply.close.2` alone, with no action and no wait. No reply slot speaks of correcting or remembering, and a spec enforces this on word stems, so inflected forms such as «recordado» count too (`38e62c66`, `d5c03ada`). `reply.fallback.2` is removed. A.10 keeps the long cadence line, unclamped (`b72941d3`); the phone pass checks it at the largest text size.
  - **Chip actions:** «Ver los días de …» and «No va de esto» keep their approved wording, as an exception to the two-word rule.
  - **Mobile wiring, 2026-10-29.** Tiago: keep building; Opus plans and reviews, Codex writes the code.
    - **M4, M5 and M11 are assembled** (`eb406989`):
      - `ReadingSlip` renders the echo `Well` after paragraph `echo.after`, with `echo.lead` above it. It shows «Responder» only when `canReply && question && turns === 0 && !support`.
      - The new `reply-block/` holds her turns on the canvas and Tides' turns in Plates. `day.reply.more` shows only at `turns === 1`, and the wait line on turn 1 only.
      - `DayPage` calls `useDayExtras` and mounts `DayLabels` and `ThreadCard`.
      - Labels, thread and replies appear only on a worded day with a reading and no support state.
      - A flagged reply turns the whole page into D.12.
      - `onReply(turn)` and `onSeeLabel(labelId)` are optional props, and an affordance without its prop doesn't render.
    - **M8, Today** (`36d672b6`):
      - `useKeptThread` reads `GET /threads/kept`. «soltar» drops the thread optimistically and reverts with a haze on failure.
      - `selectDayLine` adds `kept-today` (B.4) and `open` (B.3) above `yesterday`.
      - D2: a day already written without resuming shows B.3 with no resume hint until midnight.
      - `useLocalDayNow` now also ticks at local midnight.
      - D3: the old callback card hides when its label is the kept thread's or one of the last 20 dropped (persisted per user).
    - **M9, composer C.10** (2026-10-29):
      - Today's hold carries `resuming` through the app and entry connector to the composer. Its ContextLine offers «quitar», which detaches without changing her words; existing-entry and add-words paths carry no attachment.
      - New-entry drafts keep the optional attachment and an explicit null after detaching. Creates alone send `resumesThreadId`; [[Offline Outbox & Sync]] preserves it and the optional source entry id without changing storage versions or rejecting older drafts and items.
      - Successful creates, including duplicate-save recovery, invalidate the kept-thread query and the source day's extras. The work uses existing calls and adds no AI operation or background batch.
    - **The authed app has no `NavigationContainer`** (only Login and Onboarding mount one), so `useFocusEffect` throws there.
      - `useDayExtras` and `useKeptThread` used it, and were fixed in review. They refresh when the app returns to the foreground.
      - Their specs render without a navigation mock, so a reintroduced import fails the suite.
    - **M6 and the M7 stack** (`f5461aee`):
      - `DaySurface` owns a small stack (day → label → day, day → reply), and Android back pops it before closing.
      - `useReplySend` keeps one `clientTurnId` per attempt and checks connectivity with a `day-extras` GET first.
      - After that check it returns to the day page at once with an optimistic turn, so the wait line shows. On failure it reopens the face with her text.
      - `day-extras-request.ts` aborts in-flight GETs and serves the cache while a reply is pending, so a refetch can't drop the optimistic turn.
    - **Codex bug review of the wiring** (`b102ceaf`), four confirmed findings, all fixed:
      - a 409 `REPLY_CLOSED` reopens the face with her words and the commit disabled;
      - a failed or pending reply draft lives in `reply-draft-store.ts`, an in-memory store keyed by entry, so closing the surface mid-send can't lose it;
      - a turn whose `answer` is null is polled every 5 s for up to 75 s, but only while no local send is pending;
      - «quitar» hides during a save.
    - **Local flags:** `ENTRY_LABELS=admins` and `ENTRY_REPLY=admins` are in `apps/server/.env` (2026-10-29). Next: Tiago's phone pass, then the designer by screen number and the QA crew.
    - **Designer review, applied** (`592f7cd3`, 2026-10-29), ten items, all token-level:
      - **Reply face:** on turn 1 the reading paragraph dims to `tertiaryOnSurface` while the question stays primary. A turn 2 with no answer renders no empty Plate.
      - **Label page:** the title is a `screenTitle` header (eyebrow, title, sub), not a `SectionHeader`. A row's date is a tabular eyebrow on the left, with the mood word in primary ink on the right.
      - **Day page:** «De qué habla este día» and «Lo que quedó abierto» gain the board's sub-lines (`day.labels.sub`, `day.thread.sub`; PT-BR and EN in `PENDING_COPY.md`). The thread prompt and the «Retomando» context line move to the dimmer inks.
      - **Label kind rows:** the kind label sits beside its chips up to 130% font scale (`sizes.labelKindColumn`, `sizes.labelKindInlineMaxFontScale`) and stacks above that. Reduced motion drops the label exits and makes the removed-notice fade instant, while the 4 s undo hold stays. #design
- **Gaps the privacy 1.14 draft exposed, fixed in code** (2026-10-27):
  - **No care marker in the logs** (`52b34ab2`): the `ai.reading.care` log line, which carried the entry id, is gone. The marker stays on the stored reading.
  - **No unread memory block** (`00322f6c`): the daily and mindset prose calls no longer ask the model for a `memory` key. Nothing parsed it, because facts come from the separate `extractMemoryFact` call. That saves about 460 tokens per daily call and about 410 per mindset call.
  - **`erase-entry` script for deletion on request** (`b0911f40`): `--entry --user`, a dry run by default, `--apply` takes the `MoodEntry` lock first.
    - The cascades remove the snapshot, the entry's readings, the memory fact, mentions, thread choices and replies.
    - The script also deletes orphaned `UserLabel` rows, scrubs the entry's quoted `echo` from other readings (by `echo.moodEntryId`), clears `resumedInEntryId` links and deletes `event:<id>` awareness evidence.
    - It can't reach aggregates that aren't tied to one entry (awareness hypotheses, weekly and pattern prose), so the policy promises only the entry-bound records.
    - The integration script is at 36 PASS.
- **Codex's review of the 1.14 draft** (2026-10-27): 20 findings. Two of them were code bugs, fixed in code:
  - The shared Echoes + moon-phase cap (see [[Notifications]]).
  - A version rotation that would have rejected the 1.2.0 build's Accept, because the server keeps only one previous version. Being changed to a list.
  - Diagnostic logs lose their keyword, label and phrase text, as G2 did.
  - The backup claims go in 1.13.1 by deletion, not by stating "no backups". New gate G10: 1.14 and `all` ship only with the build where labels, thread and reply are wired.
- **Legal text, final for this round** (2026-10-27). These are local drafts in `.claude/legal/drafts/` and are never committed.
  - **1.13.1** removes all 19 backup sentences per locale by deleting them, with no "no backups" claim. It also fixes the "same call" sentence, the model name and the birth-wheel age. Codex found nothing, and it is non-material with no popup. It publishes at the merge to `main` with the flags off, after a live read of `AI_PROVIDER` and the three `AI_MODEL_*` values.
  - **1.14 + Terms 1.8** went through three Codex passes: 20 findings, then 6, then 1, all applied. The code fixes found on the way are `39f463e1`, `e69a8f68`, `5201a327`, `87e60850`, `ca82caa6`, `c6d1f889`, `84b7c2fe` and `29006c11`. It publishes in the release that flips the flags to `all`, gated on G1, G3–G5, G8 and G10.


## Hito 3: plan and split (2026-10-29)

The plan is `.claude/plans/hito3-plan-2026-10-29.md` (local). It covers 39 screens (F–L) in two halves.
- **3A, first:** Ecos «Lo que vuelve», El cielo, the astrology card (Android only), Tú/Ajustes, popups. It adds no AI spend.
- **3B, second:** Diario and dreams.

Opus's review decisions win over the plan body:
- dream labels reuse the Hito 2 day-label path, with no new lease or claim machinery;
- no per-feature legal version gate, because the consent model is the 2026-10-18 one;
- the weekly letter page shows the existing body, and its quote provenance waits for Hito 5;
- a pattern renders without day dots rather than moving a verdict;
- the dream intro and astrology offer show once per phone;
- `DREAM_MEMORY` stays `off` until Tiago signs off on its cost (estimated ~$0.0017 per dream).

Tiago parked reply turn-1 quality for a later fine-tuning pass (see `TODO.md`). #ai #design

## Hito 3A server (2026-10-29)

S0–S2 add `GET /echoes/overview`, `GET /threads/open?limit=2` and `DELETE /mood-entries/:id/thread`. The overview returns bounded latest live day labels and the first persisted civil day. Open threads use the source's 14-day window, or the kept choice's window, and suppress terminal, flagged and stale sources. Listing writes nothing; dropping an unchosen offer creates its tombstone. The migration adds only nullable `UserMemoryFact.sourceTextHash`; Tiago confirmed it was applied locally. No additional migration, dream persistence or flag is introduced. The configured target was verified as `localhost:5479` without connecting; the eight opt-in database acceptance specs remain unrun as instructed.

Pattern `contextJson.dayEvidence` uses the detector's exact sampled days and categorical assignments, including its thin-cell exclusions. Daylight, weather-kind, moon-sign and natal-moon can carry it; numeric, circular, lag/trend and historical findings keep prose without dots under R4 (`TODO.md`). All shipped context fields, detection rules and cooldowns remain. Reads are demand-spread and bounded, with no per-day extras fetch or additional AI call. See [[Desenredar]] and [[Direction 2026-10-20 — Improved Tellself]]. #architecture

## Hito 3A mobile foundation (2026-10-29)

M0 adds the Ecos, El cielo and astrology setup strings in ES, PT-BR and EN for H.1–H.6, I.1–I.2, J.1–J.6 and K.1–K.3. Native drafts are listed in `PENDING_COPY.md`. The birth-data note names Ecos; the daily-reminder caption names its daily cadence and silence after writing. `settings.saved.haze` supplies the existing save acknowledgement. No navigation identifiers, API paths or cache prefixes change.

M1 needs no new primitive for 3A: the root `@tides/ui` exports already provide Plate, PlateGroup/PlateRow, SectionHeader, Well, LabelChip, QuietAction and Switch. App-specific cards and DayDots remain later mobile widgets. EmptyState, MonthHeader, TimelineRail and DreamWordRow wait for 3B. Under the plan’s R3, the weekly letter keeps its existing body; quote/day provenance and its copy wait for Hito 5. The Diario display rename and dream strings also wait for 3B. See [[Direction 2026-10-20 — Improved Tellself]] and [[Desenredar]]. #design

## Hito 3A mobile: El cielo, the astrology offer, Tú and Ajustes (`988da058`, 2026-10-29)

These are views and widgets only; M6 wires them into the shell.
- **El cielo (I.1–I.2):** *(instruments removed 2026-10-30, see the design pass below)* `views/Sky.view.tsx` holds the sky instruments, the horoscope and contact reading modals, and the on-device sky share. The share appears only inside an opened horoscope, after reading. The loading, freshness and room-privacy gates are unchanged.
- **The astrology offer (J.1):** `echoes/astrology-offer-card/` is Android only (`usePlatformFeature('astrology')` and `Platform.OS === 'android'`). Its state, shown or dismissed, is stored in SecureStore once per phone, and switching astrology on or off later never asks again.
- **Astrology (J.2–J.6):** the settings switch commits `astrologyEnabled: true` only when the server returns an effective layer. A missing birth detail stops it before any write. The success haze shows only after that confirmation.
- **Tú and Ajustes (K.1–K.3):** Settings sections sit in plates with no chevrons. Notification triggers get inline switches, each with its own cadence line.
  - **Tú reverted to main (`d4560009`, 2026-10-29):** Tiago wants Tú identical to main, so the intensity rings, door chevrons, chapter rubrics, spacing and the centred questions offer are back. Only Ajustes keeps the K.2/K.3 plates.
- **Consent (H1/H2):** the all-false defaults, the no-migration rule and the OS-denied guard are unchanged, and specs pin them.

#design #astrology

## Hito 3A mobile: Ecos data and evidence widgets (2026-10-29)

M2/M3 export `EcosView` separately from the current Notice tab. Its order is talked labels, open threads, earned Awareness impressions (at most two), the existing weekly letter, earned patterns, the existing Android astrology offer, then the sky door. Bounded overview/open-thread reads refresh on foreground through `useAppActive`; account-scoped encrypted caches hydrate and clear with the existing cache lifecycle. Keep, drop and label correction refresh the overview, open and kept threads and diary. Successful kept-thread drops preserve any newer replacement choice.

Theme rows show literal spans and source dates; people/place chips retain the literal identities the overview actually supplies, without invented provenance. Awareness uses the shipped claim/undo state machine with dated evidence and inert confirmed cards; its Ecos popup has no decorative moon or numeric tally. DayDots stay app widgets: only supplied categorical evidence, sorted chosen words, narrative/caption and an accessible textual summary; unknown evidence stays prose under R4. `WeeklyLetterPage` uses the existing body and SurfaceTopBar, with no new reading, quote/day provenance or share control under R3. M6 still owns tab replacement and all page/back-stack wiring, including retaining Ecos scroll position. See [[Desenredar]] and [[Direction 2026-10-20 — Improved Tellself]]. #architecture #design

## Hito 3A mobile: the Ecos view «Lo que vuelve» (`8bf40968`, 2026-10-29)

`views/Ecos.view.tsx` composes, in order: the talked plate, open threads, the noticed plate, the weekly letter card, repeats (pattern cards with day dots), the Android astrology offer, then the sky door. It is an exported view with typed `onOpenLabel` / `onOpenDay` / `onOpenSky` / `onOpenLetter` / `onOpenAstrologySettings` props, wired by M6.
- **Data:**
  - `use-echoes-overview` and `use-open-threads` read `GET /echoes/overview` and `GET /threads/open`. They refresh on app foreground (`useAppActive`, never `useFocusEffect`) and persist per user through `createPersistedCache` (`persisted-echoes-caches.ts`).
  - Keep, drop and label corrections invalidate the overview, the open threads and the kept thread.
  - People and place chips carry identities only, with no invented span or date.
- **Noticed:** at most two Awareness impressions. A confirmed card is inert, and confirm/reject/undo keep their states. The impression popup loses its decorative moon (one moon in view).
- **Day dots** (`echoes/day-dots/`): sorted rows from `contextJson.dayEvidence`, with the narrative and caption carrying the meaning without colour. No axes, numbers or percentages. A finding without evidence renders without dots (R4).
- **The weekly letter page** shows the existing body with a fixed top bar, with no quote provenance (R3) and no share.
- **No counts or ranking cues anywhere.** An empty group renders no header, and the first day shows `echoes.talked.first-hint`.
- **Known gap for QA:** the day-dots screen-reader summary reads raw `YYYY-MM-DD` keys.

#design #awareness

## Hito 3A mobile: M6 shell and routing (2026-10-29)

The `notice` tab now renders `EcosView`. Its callbacks open the label page, Hito 2 day page, `SkyView`, `WeeklyLetterPage`, or Settings with the astrology detail as its root. API paths, cache prefixes and `TabKey` stay unchanged. The old `EchoesView` is classified **dead**: the shell was its sole production consumer, and no other entry point renders it. Its view, private styles and obsolete composition specs are removed; the instruments and reading components still used by El cielo remain.

`useDaySurfaceStack` has typed `ecos | today` origins and `sky | weekly | day | label | reply` pages, with four returned values. Reopening an existing page collapses to its identity; replies retain the existing owning-day behavior. `DaySurfacePages` shares rendering and Android back handling between Today’s existing entry surface and the Ecos overlay. Back pops pages before returning to the origin; at the root the overlay releases hardware back. Ecos stays mounted with its native scroll container under the overlay, with underlying touch and accessibility traversal disabled until return. Closing pages retain their content through the existing fade.

The authenticated shell is keyed by account id, so a switch unmounts all page, composer, You, questions and settings route state. You retains its natal, Awareness, questions, support and settings handlers; it yields hardware back while settings/questions/support/paywall covers it. Astrology opened from Ecos closes back to Ecos, rather than exposing the settings list. The once-per-phone offer record remains phone-scoped.

No React Navigation hook or NavigationContainer is introduced. Today’s ORB, fixed viewport, Journey and dreams are unchanged. No new request, AI call or server processing is introduced. The M6 navigation specs render without a navigation mock. Automated checks cover stack collapse, scroll-container retention, root return, hardware back, You/settings/questions ownership and account reset; integrated phone acceptance remains separate. See [[Desenredar]] and [[Direction 2026-10-20 — Improved Tellself]]. #architecture #design

## Hito 3A wiring, M6 (2026-10-29)

The `notice` tab (TabKey, API paths and cache prefixes unchanged) now renders `Ecos.view`.
- **Routes:** the day-surface stack gains typed roots (`ecos | today`) and pages (`sky | weekly | day | label | reply`). From Ecos you can open a label → a day, a day, El cielo, the weekly letter, or the astrology settings detail.
- **Back:** it returns to the origin, and Ecos keeps its scroll position. Android back pops the stack first, the repeated-id collapse still applies, and an account switch clears the route state.
- **Unchanged:** You keeps its settings, questions, natal, Awareness and support routes. Today is untouched.
- **Removed:** the old `Echoes.view` was dead and is deleted with its composition tests. `echoes/registry.ts` stays, because `Sky.view` uses it.

3A is complete in code. Tiago's phone pass, the designer and the QA crew are next. #design

## Hito 3A review fixes (`8ae8ae9a`, 2026-10-29)

A Codex review of 3A found five defects, all fixed:
- **Birth saves:** a successful birth date or place save locked the editor and cancelled pending astrology enable. The save now completes in the detail that stays mounted.
- **Replaced threads:** a replaced kept thread now returns to «Lo que quedó abierto» within its 14-day bound.
- **Freshness:** Ecos reloads on opening, and entry saves and resumption invalidate it.
- **Settings back:** a child of the astrology detail goes back to Astrology instead of dismissing.
- **Label pages:** covered label pages stay mounted, so they keep their place.

One known loss: label pages lost their fade. Part B of 3B mobile restores it.

## Hito 3B server (`9b764ace`, 2026-10-29)

- **Storage:** dreams take up to 5,000 characters. Builds older than 1.3.0 can't cut a stored long dream to 500. `DreamLabelMention` joins dreams to the shared label registry ([[Dream Journal]]). There is no run or lease table: idempotency and the cap of 4 text versions per dream live on `DreamEntry`.
- **`DREAM_MEMORY`** (`off|admins|all`, off unless set) gates screening and literal-label extraction:
  - **Gates:** the flag reaches the user, AI reflections are on, dreams are on, and there is no retained safety flag. They are re-read before the provider call and before writing.
  - **Screening:** a null verdict never clears a flag and never counts as clean.
  - **No call:** word-only and unchanged-text edits make no call.
- **Additive reads:**
  - paged `GET /dreams?withLabels`;
  - `GET /dreams/:id/page` with the days before and after;
  - `GET /mood-entries?withDiaryCards=true` (title + ≤3 labels, no AI);
  - `GET /labels/:id/sources`, which mixes days and dreams;
  - dream label corrections, and dream mentions and safety status in the export.
- **Tests:** server specs run with `fetch` disabled.
- **Parked (2026-10-29):** Tiago parked dream tagging, possibly as a Tides+ depth later. The flag stays off and the mobile builds no dream-label UI; see `PENDING_FROM_REFACTOR.md`. #architecture

## Hito 3B mobile, part A (`f0843d47`, 2026-10-29)

Built by `tides-fullstack` while Codex was out of usage.
- **The Diario:** Journey becomes the Diario. Only the display strings change; the `journey` tab id, the API and the cache keys stay.
  - **List:** one FlatList with sticky month headers and weeks. The FlatList has a `ListHeaderComponent`, so the month indices are shifted by one before they reach `stickyHeaderIndices` (`839b73a2`); without it the row before each month pinned.
  - **Day cards:** the reading title or a clamped excerpt, plus at most 3 labels, from `withDiaryCards`.
  - **Nights:** night bands sit between days.
  - **Anniversary:** one at the top, gated by the resurfacing setting, whose copy already promises that.
  - **Removed:** the special-cards carousel, the presence line and the empty moon.
- **Dreams:** paged with a client-built cursor in the server's format, which the server scopes to the user. G.1 offers dreams once per phone after 3 server-persisted check-ins.
- **The composer:** full screen, and only the text scrolls. It holds 5,000 characters, and the day and time are stamped at the first commit and kept on retry. Offline, it queues the same `dream-create` item.
- **Today:** it loses the ORB's dream choice face and all its plumbing; the ORB and its viewport are untouched.
- **Kept dormant:** the Tides+ invite-gating logic; the lost veil surfaces are logged in `PENDING_FROM_REFACTOR.md`.
- **No dream labels:** the UI shows none, because tagging is parked. #architecture

## Hito 3B mobile, part B (`17b211c5`, 2026-10-29)

- **The dream page (G.6):** it shows the night title, the word, the text, and «Entre dos días» with the neighbour days that exist. There are no labels, because tagging is parked. Same-day edit opens the composer.
- **The day page's night slot (F.8):** «La noche antes» links to the night's dream. It is never offered from Today.
- **The surface stack:** it gains the `diary` root and the `dream` and `dream-compose` pages. A door save returns to the Diario and focuses the new night band. The composer owns Android back while it is open.
- **Fixes:** label pages fade again. The L.3 decline line sits 12 above the tab row.

Hito 3 is complete in code. Still to come: Codex's bug review of 3B, Tiago's 3A and 3B phone passes (`.claude/qa-reports/hito3{a,b}-phone-checklist-2026-10-29.md`), and the designer and QA passes. `authed-app.tsx` is past the 400-line ceiling; the split is in TODO. #architecture

## Diario and Ecos design pass (2026-10-30)

Tiago's review after 3B: a dark band over the month, Tú broken against main, astrology not visible, weekly letter and horoscope to improve, lost motion, and doubt that the Diario works. Evidence came from an emulator walk of the branch and of main. Decisions are local (`.claude/design/diario-ecos-decisions-2026-10-30.md`, Fable), the spec is `.claude/design/diario-ecos-spec-2026-10-30.md` (designer, amended after a Codex critique), and the troubleshooting log is `.claude/qa-reports/design-troubleshoot-2026-10-29.md`.

- **Tú back to main (`d4560009`).**
- **The Diario (`f43dfa8f`):** keep the list; no calendar (a filled/empty grid reads as a completion grid) and no week boxes.
  - The month is a large italic lowercase title with no band and no pin; `band.sticky` is deleted.
  - The week label is an eyebrow with its recap as one left line, and the heaviest/lightest recap never shows in the Diario.
  - Day cards: the mood word top-right, labels as one italic line, a 60pt rail. The anniversary is a raised plate off the rail.
  - Nights carry their week bucket, so tonight's dream door sits under its week label.
  - Page titles are the large italic `screenTitle` again (`SectionHeader level="page"`). The header, loading and empty fade in; the first eight rows rise once in a 60 ms ladder.
  - `ScrollEdgeMask everyScheme`: the status-bar fade now runs in Dark too. `ecoBottomReserve` is scheme-free.
- **Ecos (`d326afeb`):** the order is now the weekly letter, what you talked about (at most six flattened theme rows, then people and places), the sky door group, open threads, awareness impressions, then patterns. This supersedes the 3A order above.
  - Theme rows stack the word, the person's quote across the full row, then the date as its own ≥48 dp target (`f983b592`, designer ruling after the 200% walk showed the side date column leaving three words of each quote).
  - Sections rise in fixed slots (120–360 ms), so an absent section does not shift the others' timing. A removed row settles with `LinearTransition`, which is omitted under reduce motion.
  - Loading, empty and error each show one soft line. The error has a retry, and the sky door group stays reachable in both the error and empty states.
  - The door group holds "The sky" and, when astrology is effective, "This week's horoscope" with the reading's title. That title is read from the cache only (`useCachedHoroscopeTitle`): Ecos never dispatches a horoscope, and never imports `useWeeklyHoroscope` or the API client. The horoscope row opens El cielo scrolled once to its astrology section (`SurfacePage` `{ kind: 'sky', focus: 'horoscope' }`, `useSkyFocus`).
  - `@tides/ui` `Pressable` gains an opt-in `reduceMotionWash`: under reduce motion a wash replaces the scale. Existing consumers, Today's included, are unchanged.
- **Letter page, El cielo and page edges (`33f636b0`):**
  - The weekly letter page shows its range eyebrow, the title in `pageTitle`, and the letter in one raised plate in `oracleBody`. Head and plate rise through `riseEntering`.
  - El cielo pads under the status bar instead of sitting below it, so the fade runs in Dark too. The pull-to-refresh spinner sits below the status bar, and the last card clears the tab bar.
  - El cielo enters in visual order: title, moon, instruments, then the horoscope (`topSlot` moved after the rows in `noticeEnterChoreography`). The horoscope card's opening stops at five lines, and its "Full reading" link dims on press.
  - `pageEdgeBand(fontScale)` fades about two lines under the top bar on the day, letter and label pages: 72 at 100%, up to ×1.6 at large type.
  - Label-page rows wash on press with a light haptic; quote and mood use capped line heights.
- **El cielo focus that holds (`429c498d`, `caad140f`; both deleted with the instruments in `192bcedb`):** opening El cielo from the horoscope row first landed ~260 dp low. The moon card's stations (computed after interactions) and the warmth card arrive seconds after the scroll, and Android's smooth scroll swallowed the non-animated corrections. Now `useSkyFocus` measures the header against a content wrapper with `measureLayout` whenever something moves, and follows it until the reader drags. A correction inside the first glide (`duration.breeze`) retargets it animated, and one settle check at 720 ms catches a long glide. The moon card reserves its stations row with an invisible placeholder and fades the stations in, so a plain open no longer jumps either.
- **Diario dates and paging (`d128aee3`, `eedb2dc3`):** a card's eyebrow, its today/yesterday words, its week bucket and the anniversary match now read the persisted civil day (`diaryCard.localDayKey`) and fall back to `capturedAt` only without one, so travel no longer files a card under one date while showing another. A failed next page keeps the rows shown and offers a quiet retry footer instead of looking like the end of the archive. The residual travel gap for anniversary *candidates* (a device-zone instant window, capped at 26 h by `INVALID_ANNIVERSARY_WINDOW`) is closed by the civil-day query in the bug hunt below (`7dd470d8`).
- **3B review fixes (`8c65dc6a`):** dream responses are dropped when the account changed; dream-only archives page; a failed first dream fetch retries on foreground; the night slot reads the persisted civil day; saved dreams open offline; read-only blocks dream writing; diary titles follow the chosen language. The offline duplicate-dream fix (`63551864`) keeps differing words in a dream-only store shown on that night's dream page, never in the day entry's kept words (dreams never go to AI). Rise motion uses `FadeInDown` (`6877163d`). Codex is out of usage until 2026-11-04; tides-fullstack builds meanwhile. #architecture #design

- **Tiago's decisions, 2026-10-30:**
  - **The weekly letter reaches iOS** (`5e5a1639`). The sweep already wrote it for every user. A letter written without the astrology layer carries `contextJson.astrologyLayer: false`, and only those rows are served to an astrology-incapable client; layer-on and older rows stay hidden there. Additive: old iOS builds never ask. The default no-cadence query still leaves weekly out on iOS; the client asks with `cadence=weekly`. Client side (`3fcdc44c`): `useWeeklyReflection` fetches on every platform and App boot seeds both weekly caches everywhere. The privacy lines that say the letter is Android-only are in `PENDING_LEGAL.md` and change with the release.
  - **Release gate:** `DAILY_READING`, `ENTRY_LABELS` and `ENTRY_REPLY` go to `all` with the redesigned Diario and Ecos, in the order privacy version → flags → active-users backfill.
  - **Diario card leads with the person's words** (`25ac335d`): the card shows the reflection excerpt, never the generated `diaryCard.title`, which stays on the wire and on the day page.
  - **No "returning" recap** (`e14cf933`): when only that line was left, the Diario and Ecos show no recap; a persisted returning line is dropped and both keys leave every locale.
  - **El cielo is the astrology page** (`192bcedb`). *"Las otras tarjetas las pusimos para rellenar hueco."* The moon, light, warmth and room cards are gone from the client, and so are the moon stations, the moon-recurrence caption, `useSkyFocus`, `use-echoes-gates`, the `echoes/registry` row ids and about 134 keys per locale that only they used (96 files). El cielo shows its header (sub «Tu carta, bajo el cielo de hoy.», a draft), the horoscope `TopSlot`, then `SkyPlate`. When the slot is `none` and there are no planet rows, it shows `DiaryPageError` wired to `retryHoroscope`. The Ecos door is one `HoroscopeDoorRow` labelled «El cielo», shown only when astrology is in effect. With the layer off, Android renders `AstrologyOfferCard` alone as slot 2 (its new `motion` prop), so a hidden offer leaves no empty section, and iOS renders nothing. Kept: per-entry sky data, the server's room sweep and `/insights/active` `roomSky` for shipped builds, the persisted cache fields, and `select-eco-noticing` / `select-pressure-turn`, which the already-dead `closing-line` budget spec still imports. Designer ruling: spec section «El cielo without the instruments (2026-10-30)»; legal follow-up in `PENDING_LEGAL.md`.
  - **Lo que te cuenta el cielo** (`b2a3fcfa`): astrology gets its own Ecos section at Tiago's request. With astrology in effect, slot 2 is a `SectionHeader` (`echoes.sky.title`, no sub) over `HoroscopeDoorRow`. The row is labelled «Tu horóscopo de la semana» and shows the cached week title, plus its first paragraph from the cached `body` (`useCachedHoroscopeOpening`); a cold cache shows `echoes.sky.cold`. It is cache-only, as before. With the layer off, the Android offer card stands alone and has no header. `echoes.sky.door` is deleted.
  - **Tab arrival rises** (`c2aeb9c7`): `use-drift-transition` uses `riseEntering`, Today's arrival included (see [[Motion]]).
  - **Label page months** (`be2dc083`) use the Diario's `MonthHeader`, with an optional `gutter` (default on) the label list turns off.
  - **Horoscope share after reading** (`9a36baed`): the share row is the last item inside the reading's own scroll, through a new optional `afterBody` on `PopupSheet`/`PopupBody`; the 400 ms mount timer is deleted. The row is not part of the per-line falloff. Scrollability counts it, so a short reading plus the row may now scroll. Watch for a hitch on the sheet's rise on slow phones, since the offscreen capture canvas now mounts with the sheet; the fix would be deferring the canvas inside `HoroscopeShareTrigger`.

## Bug hunt with Codex (2026-10-30/31)

Two hunters ran over the 3B and design-pass range: a tides-fullstack pair, and Codex read-only. Each confirmed finding was fixed red-green, and Codex then verified the fixes. The log is local (`.claude/qa-reports/bughunt-2026-10-30.md`).

- **Dream-word undo stays with its account** (`ca47b0c1`). `discardDreamWords` and `restoreDreamWords` capture the cache owner when they are scheduled and refuse to run if the account changed. Before, an Undo queued behind a write could land in the next account's cache after a sign-out.
- **Night slot beyond the first page** (`609c4c4b`). `useNightBefore` falls back to the full persisted `journeyCache` for the day key, because the single-entry endpoint carries no `diaryCard`.
- **Horoscope row locale** (`b210687a`). `useCachedHoroscopeTitle` falls back to the persisted mirror only when the query is `undefined`, never over an authoritative `null`, and only when the cached reading's locale is the chosen language.
- **Diario paging after a language switch** (`f544ec8b`). The deliberate `DIARY_LANGUAGE_CHANGED` throw no longer leaves the retry footer stuck, and the language effect clears `nextPageFailed`.
- **Ecos overview failure is scoped** (`b6d6d1ab`). Loading, error and the talked plate share one overview slot. The letter, threads, impressions and patterns load on their own and stay mounted.
- **El cielo fallback retry** (`98eed361`) runs the same refresh as pull-to-refresh: readings and horoscope.
- **Horoscope row a11y** (`1ea04f04`). The label reads the title, or the cold line when the cache is empty.
- **Label backfill eligibility** (`8dc95628`). There is no database `distinct`; recent entries are trimmed first and the user ids are then deduplicated, so a whitespace-only row cannot hide a real one.
- **Verified, no change:** the `@tides/ui` `Pressable` wash radius matches both consumers (`2xl`).
- **Anniversaries by civil day** (`7dd470d8`). `GET` anniversary candidates accepts optional `weekDay` / `monthDay` / `yearDay` (YYYY-MM-DD, at most three; each a real date, at most 400 days old, at most 26 h ahead). It selects by `localDayKey`, with legacy null-key rows matched inside the instant window. On that path each candidate carries `diaryCard: { localDayKey, title: null, labels: [] }`, so `findAnniversary` matches an unloaded entry written before travel by its civil day. The instant-only windows shipped clients send are unchanged and return no `diaryCard`. The `@@unique([userId, localDayKey])` index already covers the lookup, so there is no migration.
- **Layer-on letter after layer-off** (`86895624`). `/insights/current` withholds a weekly marked `astrologyLayer === true` once astrology is no longer effective (`effectiveAstrologyEnabled`). On the default no-cadence read it falls through to the newest daily, so the withheld weekly never hides it. An explicit `cadence=weekly` returns `null`. Unmarked legacy rows and the iOS guard are unchanged.
- **Reading sheet share slot** (`e12c0177`, designer ruling B). This supersedes the `afterBody`-in-scroll note above.
  - `PopupBody` renders `afterBody` outside the reading `ScrollView`, in a fixed slot (`spacing[3]` above it). The slot is always reserved: one status line (`minHeight` of `cardMicro`) plus the share row.
  - Scrollability and the per-line falloff depend on the prose alone, so a short horoscope never scrolls for the row.
  - The slot stays hidden: opacity 0, `pointerEvents="none"`, hidden from accessibility. It shows once `useReadingEndReached` latches, when `content − scrollY − viewport ≤ one line`, immediately if the prose fits. It never hides again.
  - It rises via `useAfterBodyReveal` (`duration.gentle`, `easing.gentle`, `revealTranslateY`). Under reduce motion it fades.
  - The share trigger and its capture canvas stay mounted the whole time. `FadingBlock` is deleted.
  - Consumers without `afterBody` render exactly as before.

#architecture

## Copy pass with Codex (`e88b689b`, 2026-10-31)

Codex closed every open draft in `PENDING_COPY.md`: 26 keys, 69 locale values, key set unchanged.

- **Notification consent wording** now says what fires each row and how often, checked against `notify-cadence.ts` and `daily-reminder-planner.ts`:
  - Echoes («Novedades en Ecos»): a new pattern in your days and, with the astrology layer in effect, a reading of your sky. It never covers awareness, which sends no notice. Corrected in `01266f4d` after the legal review found the first wording promised «algo que Tides ha notado», the awareness section's name.
  - Moon phase: new, quarter or full moon, about four a month.
  - These two share one budget, at most two a week, and the row text says so.
  - The daily reminder («Un momento para escribir»): at most once a day at the chosen hour. It is skipped if the day is already saved or another notice fired that day.
  - This settles the A.10 consent item.
- **Resurfacing** now says that turning it off also stops anniversaries, as `use-diary-anniversary.ts` does. The old line said anniversaries kept appearing.
- **Obsolete entries** are the keys deleted with El cielo's instruments and the old dream choice on Today.
- **Parked**, marked «needs a harness run (AI cost)» with what to measure: prompt and reading-quality items. Prompts are unchanged.

#architecture

## Legal follow-ups in code (2026-10-31)

tides-legal found two gaps while drafting Privacy 1.14:

- **Cursors redacted** (`37ebfd82`, G16). The dream-list and label-page cursors are base64url of `{ userId, … }`, and Tides never calls `Sentry.setUser`. So `redactPrivateRouteIds` (`@tides/helpers`) now blanks `cursor=` values in every scrubbed string, and the mobile Sentry scrubber blanks any `cursor` field. The server's pino request serializer already runs the same helper. The cursor format on the wire is unchanged.
- **No room's sky request** (`c3f6e6b3`, G15). `useActiveInsights` no longer sends `withRoomSky`; it still unwraps an envelope and ignores a room if a server sends one. The persisted cache keeps its `roomSky` / `moonRecurrence` fields and writes `null`, so no cache migration is needed. The server keeps answering the flag for shipped builds.

#architecture
- **Echoes notice line follows the layer** (`01266f4d`): `resolveTriggerSubKey` picks `you.notifications.new-insight.layerOff.sub` when astrology is not in effect on this device (`astrologyOn(user, astrologyCarried)`, so always on iOS), both in the Settings row and in the trigger detail. `.prompt` is unused.
