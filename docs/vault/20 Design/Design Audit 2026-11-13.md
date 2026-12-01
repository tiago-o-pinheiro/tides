---
tags: [design, decision]
---

# Design Audit 2026-11-13

The design audit took three public design skills and checked Tides against them: Taste skill, the Vercel Web Interface Guidelines, and Awesome Design. It found 11 things right, 31 wrong (4 of them high), 20 quick wins and 8 bigger changes, and left 7 decisions open. Tiago answered the 7, then asked for every suggestion to be built. Everything ships as one branch and one PR, `claude/design-audit`, and Tiago merges it.

**The canonical design source is now `packages/styleguide/DESIGN.md`.** Its token tables are generated from the styleguide (`design-doc` script), and a spec fails when they drift. Where this vault, the DS artifact or a `.claude/design` spec disagrees with it, DESIGN.md wins. See [[Design System]].

## Tiago's answers

1. **Never "free"** on the website or in the store. His words: *"we'll make paid someday"*. The hard fact on the first screen is the three languages.
2. **The website stays dark-only.** It has no light theme, and that is a decision, not a gap.
3. Fable decides the label typeface; 4, whether the two Echoes boxes merge; 5, DESIGN.md and the DS update; 7, the category noun (Tiago leaned "mood journal").
6. **The type-scale collapse is approved**, as DS v9.

## Fable's decisions

- **D3, labels.** Themes, people and places are always DM Sans. A label you can tap is Medium 15/20 with a glyph for its type; any other label is Regular 13/18.
- **D4, Echoes.** The two boxes stay separate. "What keeps returning" becomes "Patterns in your mood", and both boxes show their subtitle.
- **D7, the noun.** Tides is a **private mood journal**, never a "mood tracker". The claim beside the noun always mentions the reading. In ES it is *diario emocional privado*, in PT-BR *diário de humor privado*.
- **D-name.** Each thing has one noun: **entry**, **reading**, **letter** (the weekly piece) and **sky reading** (astrology). "Reflection" is retired as a noun. "AI reflections" became "AI readings" together with privacy 1.16.1 and terms 1.8.1. Those are third-digit corrections, so no acceptance popup, which Codex agreed with.
- **D-arrow.**
  - A row inside a box gets a 14 pt `RowChevron`.
  - A plate that is a single door gets one 32 pt `OpenMark`.
  - A list of cards of the same kind gets no arrow.
- **Where the audit was wrong:**
  - Only the anniversary card has an arrow.
  - `colors.mood` has six uses and stays.
  - Web fonts already swap.
  - The day page already backs its bar zone; the real gaps were Natal and You.
  - About 21 alphas were literal, not 53.

## What was built

- **Quick wins:**
  - draft delete with a 6 s undo;
  - the reminder hour through `Intl.DateTimeFormat`;
  - accessibility for dream radios, `UndoNotice` announcements and `onAccessibilityEscape` on popups;
  - the Pressable wash under Reduce Motion, taking its radius from the style;
  - Android back respects `dismissLocked` in the auth sheet.
- **Copy:**
  - sentence case on every tappable label and curly apostrophes in EN;
  - the noun renames;
  - the Echoes empty state and a separate readings-off state.

  Keys never changed, only values.
- **DS v9 type scale:**
  - 21 roles plus named exceptions;
  - a 13 px floor;
  - italic for two roles only (Tides' voice and the mood word);
  - sentence-case eyebrows, with tracked capitals only on dates;
  - a `fixed` font-scale ceiling of 1.3 for Today and other fixed surfaces;
  - Today's height model improved on every row, and Today still never scrolls.
- **Surfaces and ink (S2):**
  - a six-step surface ladder: canvas, band, plate, raised, well, sheet;
  - five ink roles: `ink.wash`, `ink.hairline`, `ink.rule`, `ink.faint` and `destructive.inkMuted`. **Text never uses an ink role**; `text.tertiary` is the contrast floor;
  - the dead colour tokens are deleted;
  - the Settings headers and the version line moved from 34% ink to `text.tertiary`.
- **`Button` in `@tides/ui` (S3)** replaced `CommitButton` everywhere.
  - It has two looks (primary and secondary) and two sizes (standard and compact).
  - Its states are rest, pressed, sending, disabled, selected and keyboard focus (a sage ring). Only the locked sage ladder is used.
  - The label ink is `text.primary` in both looks.
- **Header band (S5).** You and Natal put their chrome row in flow above the scroll, so no text passes under the back disc. Natal with art uses the day page's cover scrim, and `IconButton` crossfades its disc between the variant drawn on an image and the plain one.
- **Website (S4):**
  - one left edge, with no zigzag;
  - the h1 names the private mood journal;
  - the three languages in the hero and at the download plate;
  - a footer of facts only;
  - one language switch in the header;
  - three hover behaviours only;
  - the ink-role CSS variables, with `--rise` and `--press-scale` taken from the styleguide.

## Phone round (2026-11-13, after Tiago installed the branch)

Tiago tested a release APK of the branch on his phone and found five problems. All are fixed on the same branch.
- **Voice.**
  - Stopping erased the spoken words: an empty final from the recognizer replaced the partial.
  - Save did nothing while speaking. Save now stops, waits for the words and saves them.
  - The orb stood still. It now breathes until the first real voice sample, then follows the voice.
  - A dictation past the 5,000-character limit now goes into the page whole, and the page's over-limit line holds Save, so no spoken word is ever cut.
  - The cloud recorder stop is bounded at 3 s, and a late file is deleted, never uploaded.
- **Skeletons.**
  - A `Skeleton` family in `@tides/ui` breathes with the signature's breath and never shimmers.
  - The day page shows bars while the reading is written.
  - `DayPageSkeleton` covers an entry that is still loading, and `DreamPageSkeleton` a dream. The real page fades in once, with no jumps, and a cached day shows no skeleton.
  - The reading's wait clock starts when the person saves, and when the server receives an entry sent after being offline. An emulator check on 2026-11-14 found the online save never started it, so a fresh entry showed the rest line and the title pushed the page down. It was fixed and then re-checked on the emulator.
- **The floating control.** One rule now covers every page: *a page you read scrolls under its control, and a page you fill in keeps its bar.* The solid `StatusScrim` bar is gone.
  - The close and back control is an opaque floating disc (`surface.buttonFloating`).
  - Where a label existed, it is a `BackPill` that names where back goes: Diario, Ecos, Hoy, or Volver.
- **DS artifact v9.1.** It drops 10 components the code no longer has and redraws 9 from the code. `Skeleton`, `PageChrome` and `BackPill` are added.

## Voice round (2026-11-16)

Tiago tried the branch on his Xiaomi again. His verdict: the phone's own dictation *"no va bien"*, so voice always goes through OpenAI, and the orb did not react to his voice the way any voice control does.
- **Voice is always written out by OpenAI.** The on-device route is gone: `expo-speech-recognition`, its patch, the iOS speech-recognition permission, and the copy only it used. Speak needs `VOICE_TRANSCRIBE` and AI readings on, as the cloud route already did. The microphone permission stays, and its text now says the recording goes to OpenAI.
- **The orb follows the voice.** It uses Fable's spec, `.claude/design/voice-orb-reactive-2026-11-16.md`.
  - There is an adaptive noise floor for each recording, and the microphone is read every 50 ms.
  - The whole orb swells with the voice, up to 1.14×, and the halo up to 1.18×.
  - Attack is 60 ms and release 220 ms.
  - It sits in a fixed 140 pt box.
  - Under Reduce Motion only the light moves.
  - This reverses three rules of the clarity-pass voice spec: "never the disc", the halo ceiling of 0.26, and no voice cue under Reduce Motion.
- **The first Speak on Android** used to close the panel. The system's microphone-permission dialog makes the app report "background", and that cancelled the start. Recording now ignores that false background, waits for the foreground and rechecks it just before starting. The whole start sequence is one operation that a cancel awaits.
- **Privacy 1.16.1 and terms 1.8.1** describe one route. The change folds into the unpublished 1.16.1 with no new popup, because 1.4.0 has not shipped and only the admin account has had voice.
  - tides-legal now recommends declaring Audio Data on Apple App Privacy. Play already declares it.
- **Review.** Codex reviewed the code six times and the legal text three times; the last code pass is SHIP. The orb's response to a real voice is still to be checked on a phone.

## Release prep (2026-11-19)

Tiago: *"limpia el código huérfano y vamos a subir la versión… consulta con codex el tema legal antes y pon los cambios en los TC"*.
- **Orphan cleanup** (`ed776b1ef`, Codex SHIP). Removed `EntryCard` and its chain, the `journey-entry-view` helpers, the `entry.bring.*`, `journey.presence.*` and written light-bucket strings, dead style keys in `entry-flow` and `sheet-layout`, the mobile `sky-echo` and `memory-thread` libs, and the `'unsupported'` voice error. The persisted `skyEchoCache` and `memoryThreadCache` stay. `skyFromEntry` and `weatherDisplayKey` are now called only from specs. The iOS posture assertion on them guards dead code, but the live Echoes paths have their own iOS guards and specs.
- **Legal** (Codex review, SHIP with corrections, no new popup). Privacy 1.16.1 and terms 1.8.1, dated 2026-11-19, now also describe:
  - the reading's one tentative interpretation;
  - its label inputs and the label names stored with it;
  - a resumed thread's source entry, which can be older than sixty days;
  - the server request log (§3.8-quater: Railway, 7-day Hobby window, final deletion not verified);
  - email and password sign-in in §3.12;
  - the generated-content inventory in terms §5-bis, with the weekly illustration marked as switched off.

  The voice ruling passed with no change. The notice string `legal.notice.privacy.daily-reading` moves with it. The store forms owed are in `PENDING_LEGAL.md`: Apple Audio Data declared, and diagnostics covering the request log.

## Still open

- DESIGN.md has a "Still open" list. It includes:
  - the token-model overflow on Today at large text;
  - the remaining `scheme === 'light'` branches;
  - the `IconButton` glyph ink, which still switches at once;
  - the sky page's back disc scrolling away with its cover.
- Copy follow-ups are in `PENDING_COPY.md`: the contact-card catalog lines at 1.6×, and the moon caption, held at 6 lines for now.
- **Store images.** The captions are now a name plus a one-line claim in all three languages: today, write, reading, reply, journal and Echoes, plus Apple Health on iOS. They are composed by `.claude/launch/screenshots/compose-2026-11-13.py`, which is local. The app screens need a recapture after the build, and uploading needs Tiago's go.
- The DS artifact was moved to v9, but nobody has looked at the rendered previews yet, and the Pantallas canvas is still drawn in v8.

Related: [[Direction 2026-11-03 — Familiar and Clear]], [[Typography]], [[Color & Sage Discipline]], [[Design Specs Index]].
