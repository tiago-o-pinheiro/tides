---
tags: [design, decision]
---

# Design System

Reduction is a practice, not a style. The system lives in `packages/styleguide` and is enforced by the [[Agent Roster & Routing|designer]] agent.

> [!important] Canonical source since the design audit (2026-11-13)
> `packages/styleguide/DESIGN.md` is the canonical description of DS v9 as shipped, with token tables generated from the code and a drift test. Where this note disagrees with it, DESIGN.md wins. The final v9 pass (type roles, the surface ladder, the ink roles, `Button`, `RowChevron` vs `OpenMark`, the header band) is summarised in [[Design Audit 2026-11-13]]. The `CommitButton` named below was replaced by `Button` from `@tides/ui`.

## DS v9: familiar and clear (2026-11-04, slice S1, branch `claude/familiar-claro`)

DS v9 applies [[Direction 2026-11-03 — Familiar and Clear]]. Where it conflicts with the v8 rules below, v9 wins. The source is `.claude/design/familiar-claro-2026-11-03.md` (§6, §R7).
- **Type.**
  - Titles are Cormorant **500, upright**, using the new `FONT_FAMILIES.primaryMedium`.
  - Italic is for two roles only: Tides' voice and the mood word.
  - **A type floor:** Cormorant meant to be read is ≥ 17 and never weight 300; DM Sans is ≥ 12. It is enforced by `type-floor.spec.ts`, whose allowlist shrinks to zero in S2.
  - New tokens: `bodyHelp`, `sectionSub`, `textAction`, `buttonLabel` and `emptyTitle`. `quietAction` is now an alias of `textAction`.
- **Ink, dark theme:** secondary / tertiary / tertiary-on-card are 0.74 / 0.58 / 0.66, measured at ≥ 8.5 / 5.6 / 6.3 to 1. Light-theme ink is unchanged.
- **Button surfaces:** `surface.button`, `surface.buttonEdge` (dark only) and `surface.buttonOnImage` (dark in both themes). Anything drawn on that plate uses `text.onImage`, the same light ink in both themes.
- **Actions.**
  - `QuietAction` renders `textAction` (DM Sans 500 15/20) in secondary ink by default; sage is only for the main action on the canvas.
  - The next action on a screen is a real button: `CommitButton compact`, a fixed 44 with radius 16 and an optional trailing glyph. Its `minHeight` is overridden too, so the shell's 52 never wins.
  - `IconButton` is a 44 circle with a 20-pt glyph and a required accessibility label.
- **Glyphs:** `ChromeGlyph` adds `open`, `close`, `write`, `reply`, `unfold`, `theme` (a tag), `person`, `place`, `thread` (a speech bubble) and `letter`. They use an **optical stroke** of 1.5 at 18 pt and up, 1.7 at 14 pt and 1.9 below. The legacy back, settings and chevron keep 1.3. **There are no mood glyphs:** they were retired as "emoji in another costume" (Tiago: *"feos y poco elegantes"*).
- **One date format:** «JUE 15 OCT», «JUE 15 OCT · 21:40», «HOY · JUE 15», and ranges like «5–11 OCT», built by `formatDayLabel` / `formatDayRange`.
- **Today:** «Seguir leyendo» is the button at the end of the arrival block. The excerpt is 2 lines (1 on Android above font scale 1.5). The ratchet in `today-height-budget.spec.ts` tightened in every row, and Today still never scrolls.

### DS v9, slices S4–S5: first open and the new Tú (2026-11-04, built, in review)

- **Built state.** Both slices are committed (`a8e4b4d4` … `7b9e18d3`), and the gates are green: mobile 7232, ui 247, translations 187, web 103, plus typecheck.
- **Removed.**
  - The onboarding wizard, Name, first orb, first compose, first reading and the Notifications screen are gone.
  - The type-floor allowlist is down to 9, because the four `onb*` tokens were deleted.
  - On Tú, the dot field (`affect-map` rendering, `HazeMark`), `you-portrait` and the awareness and natal doors are deleted. `essay-door` and `kept-essay-card` are deleted too, since the essays are now `PlateRow`s with a leading tile.
- **New components.**
  - `YouHeaderCard`.
  - `WordBars`. It counts days per word with `wordDayCounts`, and the lead and empty threshold are **distinct** days (`countDistinctWordDays`), so a day with two words never counts twice.
  - `NoticedCard`, which pins the shown impression through the ack and undo.
  - `AwarenessInvite`.
  - `NatalRow`.
  - `AwarenessOffConfirm` in Settings, on both the list row and the detail switch.
- **The evidence line has no count anywhere** (Tú, the review popup, Echoes), because the server's count mixes entry ids with evidence days.
- **Fix batch after the designer's S4/S5 reviews and the Codex review** (`848a5749` … `59c1c107`):
  - **A.1:** the sky grows under the text on a flat ground that reads the live theme. Line heights are capped, every text action has a 44 box, and the terms line takes a 1.15 font-scale ceiling under 720 pt of height, so an iPhone SE at 2.0 no longer overlaps. The heading always sets `pageTitle` and is not italic. Measured ink contrast: 7.8:1 by day, 4.8:1 in the afternoon, 8.5:1 at night.
  - **Tú:** the noticed card is in the ink register, left-aligned, and keeps access to the set-aside review; answers stay in sync with the review popup. The bars use the mood cores. The invitation never shows on a support day.
  - **Glyphs:** `trash`, `key` and `envelope` join `ChromeGlyph`. Settings' account row wears `key`, mail `envelope`.
  - **Copy:** the twelve unused `common.month.long.*` keys are deleted; the natal scene keeps its own month keys.

- **Tú is being redesigned as one page (S5).** Tiago saw S3's 220 banner on top of the old Tú on his phone: *«añadiendo el "header" y luego todo lo demás, no tiene sentido»*. The designer's review answers it, and Fable and Codex ruled its open decisions.
  - **The question Tú answers:** «¿Qué sabe Tides de mí, y de dónde lo saca?»
  - **The order:**
    1. a header card, with the picture inside it (342×148, no fade) and the name and a purpose line below it, never on it;
    2. the support offer, under the header and independent of essays;
    3. «Cómo han ido tus días», the bars of chosen words;
    4. «Lo que Tides ha notado», the latest impression inline and answered in place, with a no-count evidence line;
    5. the essays as rows;
    6. the natal row last, only when astrology is in effect.
  - **What leaves:** the full-bleed banner (so Tú no longer needs the cover status-bar switch), the dot field, «Espejos» and the questions offer. The questions' server flag is already off.
  - **The awareness invitation:** it shows while the person never chose, including after the popup's «Omitir». It has its own «Ahora no», which hides it for good, and it never shows after a withdrawal.
- **S4, the first open, is in build.** The tokens for A.1 (`signinBrand`, `signinPromise`, `sizes.signin.*`, `sizes.authSheet.*`) and the «¿Por qué tengo que entrar?» copy are in.
  - The notification invitation's eligibility lives in a per-user store (`core/services/prefs/notify-invite.ts`). An account is marked eligible only by the new first-open latch.
  - The invitation hides once the person has chosen. A stored `true`, an explicit choice marker (`markNotifyChoiceMade`) or a read error all count as "already chose", so it fails closed (H2). `hasStoredNotifyPrefs()` is gone: scheduler cleanup persists the defaults on a fresh install, so "something is stored" never meant "the person chose" (Codex P1, `87864b5b`).
  - `DEFAULT_NOTIFY_PREFS` is untouched (H1).
  - The old five-screen wizard leaves in the same slice. Today's own «mantén pulsado el círculo» hints still teach the ORB hold.
  - **`AuthSheet`** (`modules/onboarding/components/auth-sheet/`) is the one frame for the why sheet and the email sheet.
    - The header (title, close `IconButton`, optional leading button) and the optional foot stay fixed.
    - Only the body scrolls. The why sheet fades per text line and the email sheet per row, on a 22 pt line band, through `useReadingFadesMulti`; the focused field never fades. It never uses a mask, scrim or gradient (the popup rule), and short content gets no scroll and no fade.
    - The surface is `sheetFallback` with no blur. It enters in 280 ms and exits in 220 ms, decelerating; with reduce motion it fades.
    - X, backdrop and drag-down at the scroll top close it. In the email sheet, the back button and Android back pop one step instead, and backdrop and drag are inert while a request is in flight.
    - It mounts its own `GestureHandlerRootView`, because RNGH is inert inside a bare RN `Modal`.

### DS v9, slice S6: astrology on Android (2026-11-05, built, in review)

- **Built state.** `898d1757` … `8604594a`. Gates green: mobile 7375, ui 255, translations 187, web 103, plus typecheck. The art is generated, not yet dropped in (T-13).
- **iOS never bundles the art** (Apple 4.3(b)). The seven images are required only from `common/lib/astro-art/astro-art-sources.android.ts`. `index.ts` re-exports the default `astro-art-sources.ts`, which imports no image and reports `available: false`. `astro-art-gating.spec.ts` walks the tree to keep it that way. The copy stays in the shared catalogs; rendering is gated by `astrologyOn` and the platform feature.
- **`AstroArt`** is the one slot for every astrology image. With `available: false` it renders nothing. With a null source it paints the neutral slot. Otherwise it draws the image hidden from accessibility, with an optional canvas fade that matches `CellCover` (50 % dark, 38 % light), drawn over the image and never over text.
- **The surfaces.**
  - The Ecos offer card: `oferta` art, «Si te interesa», «Omitir». It never shows zodiac or moon art. Its once-only logic and `Ecos.view.tsx` are untouched, because Ecos has a pending review (TODO).
  - El cielo: the `cielo` art sits in flow with the title below it, so «El cielo» reads in both themes. Then «Hoy en tu cielo», and «Tu carta» opening the natal story in place. `AstroArt` with `ownsStatusBar` sets the status bar to suit the art: light icons on `cielo`, dark on `natal`.
  - The weekly horoscope card shows a 2:1 art crop and a 2-line opening (`sizes.text.horoscopeLeadLines` went from 5 to 2). It has no share action at rest. **The card, the page and the share card all show the weekly sky art** (see the Ecos review below). No surface shows anything derived from the person's chart.
  - The horoscope page keeps the `PopupSheet`. The weekly sky art takes the emblem slot, clamped to 26 % of the window and shrinking with font scale; below 112 pt it falls back to the sign ring, so only the body scrolls. `useNatalSunElement` was deleted once no surface used the natal element.
  - **The natal story is one system: section headers and identical plates** (Tiago rejected the first build on 2026-11-05: *«dejaste la carta astral antigua suelta, luego pusiste en cards unas cosas y otras no»*). The first build left the old story (the wheel with a loose caption, planet groups and ruler as loose prose) under the new chapters.
    - The order: the `natal` header; «Tu carta», one plate with the wheel, the three sign chips as its legend and the caption; «Sol, Luna y Ascendente», three chapters; each planet group under its own header, one chapter per planet; «El regente de tu carta», one chapter. The closing line signs off the page.
    - Every chapter is the same `NatalChapter` plate. It takes a string eyebrow (the factor or planet), has the sign's name as its title, and wears an SVG sign-glyph tile, **never a planet glyph and never the moon**. An outer-planet ruler wears the Ascendant's sign.
    - The body clamps to 3 lines, or 5 above font scale 1.5. A hidden twin measures it, so it never flashes unclamped, and «Seguir leyendo» appears only when the body is really cut.
    - `NatalPlanetGroups`, `NatalChartRuler` and `NatalPlacementRubric` are deleted. A structural spec keeps any content text from rendering outside a plate.
  - Settings › Astrología: the state in words, glyph tiles (`calendar`, `clock`, `place`) and `lock` on a set date and place. The switch logic and the 2026-09-10 completeness contract are byte-identical.
- **The share card carries art that says nothing about the person.** It shows the weekly sky art, the same for everyone that week; a natal-derived image on an outward card would hint at the person's sign, which is past the "share the sky" edge. The week's sky sign (`deriveHoroscopeConstellation`) is the sign of that week's new or full moon, else the Sun's season sign, else the Sun's sign at the horoscope's `weekStart` computed on device with `getSky` from `@tides/astro`, so a horoscope without lunation data still has a sky. The art takes the top of the card at full opacity and the text band sits below it, clear of Instagram's reply bar, measured at 5.1:1 or better. The capture waits for the image to load. The moon and constellations left the card; `DeepField` stays when there is no art. `share-sky-only.spec.ts` guards H4: no analytics, Sentry, fetch or http client, and only sky props on the canvas.
- **The art** (`.claude/design/familiar-claro-imagenes/astro-set/`, local) is the same soft-form world as the covers. The cielo ring and the natal wheel carry engraved tick marks instead of zodiac glyphs, because image models garble glyphs.
- **The Ecos imagery review (Tiago, 2026-11-05):** *«"Lo que te cuenta el cielo" debería tener una imagen astrológica, mística… faltan imágenes en Ecos, está pobre y triste.»* The element dunes read as landscape, not astrology.
  - Four night-sky images, `cielo-semana-1…4` (brass constellation lines, an armillary, orbit arcs, a pool of stars; no moon, glyph, text or person), replace the four `elemento-*` images, which are deleted. `weeklySkyArtKey(weekStart)` picks one by ISO week mod 4, the same for everyone, never by the person's sign. They sit behind the Android-only gate like the rest of the astrology art. They shipped in `c38362ff` (gpt-image-2 edits with three style references).
  - **Weekly AI sky image (in build, 2026-11-05).** Tiago approved one AI image a week, the same for everyone, drawn from that week's real sky.
    - A server job generates it behind `WEEKLY_SKY_IMAGE` (`off`/`admins`/`all`) on `gpt-image-2` at high quality, about $0.25 a week, and a vision call screens it.
    - It is served from a public immutable route. On Android, the horoscope card, the horoscope page and the El cielo row fade it in over the static `cielo-semana` image, which stays as the fallback.
    - The share card keeps the static art, so H4 stays literal.
    - `tides-astrologer`'s `SKY_MOTIF_TABLE` (`0c3d814e`) maps each sign to its light, landform and abstract constellation, and each lunation, aspect and Mercury station to how the lines behave. It contains no moon, glyph or text.
    - Built so far:
      - the `WeeklySkyImage` table, its repository and the flag (`9fdbb7db`);
      - `buildWeeklySkySnapshot` in `@tides/insights` (`a92e2fa3`);
      - on the client, `WeeklySkyArt` with `useWeeklySkyImageSource` (`f9c6f80f`). It renders the static `AstroArt` first, then fades a canvas-backed layer holding the remote image in over it once it has loaded. RN `Image` (Fresco disk cache) caches it. It returns null on iOS.
    - `WEEKLY_SKY_IMAGE` goes to `all` only after the privacy version that describes it. That disclosure is logged in PENDING_LEGAL.
  - Elsewhere on Ecos only the weekly letter gets a picture, the existing `cover-{band}-bien` by hour band, safe on iOS. Every section title gets a one-line plain hint, the horoscope row gets an `OpenMark`, and plate gaps are evened.
  - From the same phone pass: «Retomarlo / Soltarlo» are two compact `CommitButton`s on one row (primary and secondary), and an open thread's title shows a locale-aware first-letter capital without changing the stored value. The natal page lost its duplicate «Tu carta» header.
  - Phone pass of 2026-11-06:
    - «Retomarlo» was wired, but after `2b659afa` a tap showed nothing. It now keeps the thread, shows `day.thread.kept` once kept (`6bd1f270`), and since `8d57f5c5` it opens the check-in composer carrying the thread. That is the same `resuming` path Today's kept-thread line uses, routed from Ecos through `authed-app`. The kept state still shows if the person comes back without writing. The two buttons sit in a wrapping row (`rowGap` `spacing[2]`, `3338c013`). At 320 px or at large type, the second one drops below the first instead of spilling out of the card.
    - The opened weekly letter's cover is a full-bleed banner (`CellCover` and `useCoverScroll`, with the DayPage cover's height and fade). Its back button is `SurfaceTopBar` `glyph="back"` over the image (`3e669ef7`). The weekly horoscope stays a popup.

### DS v9, slice S3: the image system

- **One fixed image per day: the hour band × the chosen word.** The images are bundled, picked on the device and never generated at runtime, so there is no AI spend and no server work. They are static art Codex made once at design time, in style D3 «Formas suaves» ([[Direction 2026-11-03 — Familiar and Clear]]).
- **Assets.**
  - **Where:** `apps/mobile/assets/images/cells/`, 40 WebP files, 562 KB.
  - **What:** 18 covers and 18 128-px thumbs, for día / tarde / noche × radiante, a gusto, bien, inquieto, triste and sin palabra. Also 3 `entrar-*` portraits for S4's A.1 and `notar` for S5.
  - **Loading:** the app's `Image` renders WebP on iOS 14+ and on Android, so `expo-image` isn't needed. Literal imports feed total `Record` maps, so tsc proves every key resolves, and a spec matches the directory to the keys exactly.
- **The picker** (`common/lib/image-cell/`):
  - **Bands:** día is 06:00–13:59, tarde 14:00–20:59, noche otherwise, by the device clock.
  - **The word:** it comes from the chosen mood's colour index, the same one the dot uses. It is never read from the text, and no mood is ever inferred.
  - **The hour:** a day's hour is its `capturedAt`, not `createdAt`, because outbox entries sync late.
  - **When it changes:** editing the text never changes the image. Choosing another word does, so the image always agrees with the word beside it.
  - **Tú:** the banner uses the most-chosen word over the last 30 local days, with ties going to the latest. Its data is already on the client.
- **The widgets** (`common/components/cell-image/`):
  - **`CellCover`:** 0.85 opacity in the dark theme and 1.0 in the light theme.
    - **Its lower share fades out:** 50 % in dark, 38 % in light, on the scroll-edge ramp reversed (1 / 0.8 / 0.35 / 0).
    - **It fades with a `MaskedView`, not a gradient overlay.** A gradient to an opaque `background.base` left a visible seam over the atmosphere (the designer measured ΔE 4–8 at rest). Fading the image's own alpha lets the atmosphere show through.
    - **Its status bar is conditional.** It sets the bar for the band only while it is visible at the top of the surface that is on top. It has no animation and is hidden from accessibility.
  - **`CellThumb`:** 64 px, radius 14, never dimmed. Lists decode only thumbs.
  - **`CellFrame`:** the cover at cover opacity with no fade. It takes an explicit `height` or an `aspectRatio`, and a radius that can round the top corners only (`topOnly`). It is used for the 16:9 empty-state figures and the 132-px «Hace un mes» crop.
  - **`useNowBand`:** recomputes only when the app returns to the foreground, never on a timer.
- **Where the images show:**
  - **Diario day card:** a 64 thumb at the left, with padding 12 and a gap of 14. The spoken label is unchanged.
  - **«Hace una semana / un mes»:** the plate opens with a 132-px centre crop, clipped to its top corners.
  - **The empty Diario:** a 16:9 frame for now × sin palabra, at most 300 wide, and never wider than the screen minus its gutters.
  - **No image:** an entry whose hour can't be read shows none.
  - **D.3:** the cover is width × 2/3. It bleeds from y = 0 under the status bar, with only the back or close `IconButton` (`onImage`) over it. A support day has no cover.
  - **The empty Ecos (H.1):** the same 16:9 now × sin palabra frame as the empty Diario.
  - **Tú:** a 220 banner for now × the most-chosen word over 30 days.
    - Its slot is reserved before the field paints, so nothing shifts.
    - The back and settings buttons switch to `onImage` while the banner shows.
    - A slot is converted to its word through the same helper the entries use, because slot order is not word order.
- **Status bar.** `ThemeHost` always mounts the theme's status bar, pinned or not. A cover's own bar sits on top of it and is restored when the cover goes.
- **Scroll and status bar over a cover.**
  - **`ScrollEdgeMask` takes `restUntil`**: cover height − fade end. The scroll veil holds until the cover has scrolled past, so the cover slides off instead of dissolving.
  - **`CellCover` takes `ownsStatusBar`.** It is true only while the scroll is above `restUntil` and the surface is the one on top. `DayPage` gets `surfaceActive`, and `YouScreenHost` passes `ownsSurface` so Settings, Natal Sky and Awareness on top release the bar.
  - **Scroll tracking stays cheap.** The crossing flag is JS state that flips only at the threshold, and the scroll offset stays a shared value.
- **The top bar over a cover is `pointerEvents="box-none"`,** so a drag that starts on the image scrolls.
- **The Tú banner on error:** when the field fails, the banner shows now × sin palabra. While it is loading, the slot stays blank.
- **Bundle:** the Android and iOS exports each ship the 40 WebP files, 562,052 B. That WebP decodes on iOS is still to check on a device.
- **Today gets no image.** A static spec guards it.

### DS v9, slice S2: the day page, the Diario and Ecos

- **The floor is enforced** (`63e5355e`, `322ab5b9`).
  - **Retired tokens:** `offerNote`, `contactDate`, `captionEyebrow`, `arrivalCue`, `quietAction`, `reflectionCardTitle`, `editPrompt`, `birthHint`, `destructiveArmLabel`, `toggleStateNote`, `actionArmLabel`, `emptyInvitationAside`, `opacity.arrival.cue*` and `sizes.labelKindColumn`.
  - **Retuned to the floor (13 tokens),** per the designer's signed table, which was measured on the real fonts:
    - System text that had been set in Cormorant moved to DM Sans: `hazeBody`, `noticeHint`, `settingsFeltSm`, `settingsAside`.
    - Titles became upright Cormorant 500: `sectionRubric` 17/24, `settingsDetailTitle`, `settingsSurfaceTitle`, the last two no longer derived from `sheetHeadingItalic`.
    - `oracleBody` and `youCloser` went from weight 300 to 400 with no change in metrics.
  - **The global haze host shows up to 5 lines** (`sizes.haze.maxLines`) with a 1.3 font cap. It used to cut real messages at 2.
- **The `type-floor.spec.ts` allowlist holds exactly 13 tokens,** each tied to the slice that rebuilds its surface:
  - onboarding ×4 → S4;
  - affect-map labels ×3 → S5;
  - `almanacLine` and `cardMicro` → S6;
  - `dialPrompt` and `skyNoteCompact` → Today;
  - `paywallPromise` → dormant;
  - `intensityLabel` → the check-in redesign, because at the floor the five intensity words overlap on a 320 phone.
- **No budget spec was loosened.**

- **New tokens:**
  - `dayMoodWord`: Cormorant italic 24/30.
  - `rowTitle`: Cormorant 500 18/24.
  - `rowQuote`: 17/25.
  - `miniLabel`: DM Sans 13/18.
  - `voiceNote`: Cormorant italic 17/24, the Tides-voice lines that used to be `offerNote`.
  - The `eyebrow` declares no tabular figures. No bundled DM Sans weight has `tnum`, so the declaration would do nothing.
- **Words falloff:** `opacity.wordsFalloff` is now 1 / 1 / 0.55 / 0.2, which also moves the kept-words and dream plates.
- **`LabelChip`:** takes an optional `kind` (`theme` / `person` / `place`, exported as `LabelKind`). It draws a 14-pt type glyph before the upright text and reads «label, kind». With no `kind` it renders as before.
- **`Well`:** its date is an `eyebrow`.
- **`IconButton`:**
  - It replaces every `ChromeButton` caller with the same glyph and label: You, NatalSky, AwarenessReview, the settings detail shell, Sky, Paywall, the questions flow and email sign-in.
  - It has no `align` prop, so placement belongs to the caller's layout.
  - `ChromeButton` is deleted (`63e5355e`), along with its export.
- **`TidesSignature`:**
  - **What it is:** the header of anything Tides wrote, such as «LA LECTURA DE TIDES» on a reading, «TIDES» in the reply well, and the weekly letter with its range.
  - **How it looks:** a 22 × 10 `TideLineMark` in secondary ink, then an eyebrow in tertiary-on-card ink.
  - **For a screen reader:** it is one `header` element, so it is read once.
  - **While a reading is being written:** the mark breathes, the same breath the old 1-px rule had. It is frozen under reduce-motion.
  - **`TideLineMark`:** gained optional `height` and `color` props, which crop the square viewBox around its middle. Existing callers are unchanged.
- **The `offerNote` sweep:** each site follows the designer's call-site map, which came from measuring the real fonts.
  - **Where each site goes:**
    - tappable text → `QuietAction` / `textAction`;
    - a one-line aside → `sectionSub`;
    - aside prose → `bodyHelp`;
    - Tides' voice → `voiceNote`;
    - a date → `eyebrow`.
  - **The two-line clamp is gone from the week recap.** It cut real copy at font scale 1.6.
  - **The essay opener stops growing at 1.45×** (`sizes.you.essay.openerScaleCeiling`). `voiceNote` at 17 pt pushed openers past their three-line budget. Of the 18 essays served, none exceed 3 lines at 1.45, one does at 1.5 and six at 1.6, so 1.45 is the highest value that holds the budget. The ceiling applies only to the opener. The other You and awareness prose keeps `proseScaleCeiling` at 1.6, and the impression-card eyebrow uses the eyebrow ceiling of 1.3.
- **Day words:** collapse at 4 lines, with a per-line falloff of 1 / 1 / 0.55 / 0.2. «Ver todo el texto» unfolds them in place in 260 ms, decelerating, or instantly under reduce-motion.
- **Kit pieces in `@tides/ui`:**
  - `OpenMark`: a 32 circle with an «open» glyph. It is never a target of its own.
  - `MiniLabel`: a 12 type glyph plus DM Sans 13/18. Its font scale is capped at the chrome ceiling, because `packages/ui` can't use the mobile line-height hook.
  - `ExplainRow`: a 40 glyph box, a `rowTitle` and a `sectionSub` line, read as one element.
  - `EmptyState`: an optional figure slot, title, body and one action slot, with a maximum width of 300.
- **Day labels:** every chip sits in one wrapping row, 8 apart and 12 between rows, with no per-kind column. Each chip carries its type glyph and reads its kind in the singular.
- **Night band:** a radius-16 plate on `band.night`, with «ANOCHE» on the left and «Anotar un sueño» plus the write glyph on the right. It has no rail and no moon.
- **The reading is one column, top to bottom:**
  - `TidesSignature` «LA LECTURA DE TIDES»;
  - the earlier-day well: the shipped `reading.echo`, with its lead above and its date as an eyebrow;
  - the idea, shown whole up to 10 lines (`sizes.dayPage.ideaLines`), with the per-line falloff past that. A 3-line clamp showed only the restated fact and hid the insight behind a tap, which is the paraphrase failure of 2026-11-02. Revisit when `relation` lands;
  - «Ver la lectura entera», which expands the rest in place;
  - «PARA PENSAR» and the question;
  - a compact «Responder».
  The well area takes a `RelationSlot` of one or two wells and an optional `'down'` / `'join'` connector. For now `relationSlotOf` returns at most one well and no connector: a quote from today would need the deferred `relation` field, which is a wire change.
- **«Tu respuesta»** is one raised plate per reply turn.
  - The reply is set in `youReading`.
  - Tides' answer sits in a well on `surface.well`: cream, never sage. The well shows the «TIDES» signature, the echo, and a compact «Añadir algo más».
  - Well text reaches at least 4.5:1 in both themes. The waiting line uses secondary ink; the arrived answer uses primary. Both measure at least 6.7:1 on the well over the raised plate (13.0 / 7.7 dark, 12.5 / 6.7 light).
- **The thread card** is one plate with no heading. It shows the thread glyph, the phrase, «¿Lo retomamos la próxima vez?», a compact «Sí, lo retomamos» and «Dejarlo estar».
- **`QuietAction`** takes an optional `trailing` node, so a glyph such as the unfold glyph shares its tap target.
- **Diario day card:** a date eyebrow, then a 10-pt dot (`sizes.diary.moodDot`) and the mood word, then a `cardTitle` 500 (at most 2 lines), then one line of `MiniLabel`s, 12 apart, where only the last one shrinks to an ellipsis. It has no excerpt, no rail and no node. The whole card opens the day, and its spoken label carries no excerpt. The Diario rail (`JourneyRailSegment`) is gone.
- **«Hace una semana / un mes»:** a raised plate with the same eyebrow and word, the title, and an `OpenMark` on the right.
- **The Diario with no entries (F.1):** «Diario» and «Tus días, uno detrás de otro.», then an `EmptyState` that says what the Diario holds, then a compact «Ir a Hoy» with the write glyph. The button only switches to the Today tab and never opens the composer. S3 adds its figure.
- **Ecos with no entries (H.1):** an `EmptyState` with the title and lead, centred in the 300 measure. Below it, three `ExplainRow`s for themes, threads and the weekly letter sit as a full-width sibling, 28 below the lead and 24 apart. They are not in the action slot, which holds one button at most. There are no cadence words. A regression spec keeps the El cielo door hidden while astrology is not in effect.

## One shared button shape (owner override, 2026-09-15)

`CommitButton` now uses the existing `radius.xl` (16) rounded rectangle for every variant instead
of `radius.full`. The Tú questions offer — the surface whose soft rectangle prompted the decision —
now uses the shared component too: compact `filled` accept and `quiet` decline actions on equal
horizontal measures. Its one-use `QuietChoice` primitive and export were retired. `HoldButton`,
tabs, radio dots, share controls and other semantically circular controls remain unchanged.

Historical passages below that call `CommitButton` a pill or describe `QuietChoice` as a live
fourth rung record the superseded decisions; this owner override is the current rule. Fill,
interaction, loading/disabled behavior, accessibility, copy and questionnaire consent semantics
did not change.

### The consolidation that finishes it — ruled 2026-09-17, **shipping in eight rows**

The 09-15 override changed the *shape* but left the *inventory*: Tiago's fourth device pass found the
delete control still drawing `radius.full`, and gave the order in caps — *find all the buttons in the
app and ensure they are using the same component, just keep the variant primary, secondary and link…
we can't afford to have different versions of the same component around the app.* The ruling is
`.claude/design/button-register-and-detail-fixes-2026-09-17.md`; the eight ordered implementation rows
are `WORKING_IN_PROGRESS.md` §3 WS10. Tiago's instruction to dispatch Codex was overtaken — there is no
`codex` CLI on the machine and that session was idle, so on his *"do it yourself"* the rows went to
`tides-fullstack` agents instead. **All eight landed 2026-09-17**: `aa70d91b` the feedback leaf,
`631af8e3` the horoscope slot, `69840687` the register + the four retirements, `b41aad8e` the two
location surfaces, `7ca59dc0` the dormant trial modals. 489 test files / 4,883 tests and all 15
workspaces green, plus `50ed2810` restoring the rest underline §8 ruled back (see [[Onboarding Flow]]).

**Emulator pass, 2026-09-17** (`02897cd5`, `screenshots/button-register-2026-09-17/`) — release APK,
signed in against the local server, bundle forced to rebuild because a styleguide edit would otherwise
have shipped stale JS silently (Gradle marks the bundle task up-to-date for edits under `packages/*`, so it must be forced with `--rerun`). **Three of the
four verdicts confirmed by eye**: the feedback leaf centres and its pill is intrinsic, the delete
control is the shared rounded rectangle with its clay intact, and the settled city shares the corner and
height of the button above it. **The horoscope gap was not seen** — the only onboarded local account has
astrology off, where the slot is correctly *absent* rather than empty, and reaching the hero needs birth
data plus a generated weekly reading. It rests on measurement: 192pt floor → 102pt at a two-line lead,
133 at three, re-pinned across 34 `composition-stack` tests. No fatal or error lines in logcat.
**This was an emulator, not Tiago's phone**, which was not tethered.

**Two components, three names.** `CommitButton` is the pill and takes `primary` (today's `filled`) and
`secondary` (today's `quiet`); `QuietAction` *is* the link. The ruling **declines** a `variant="link"`
prop on the pill and says why: the link's modifiers (`tone`, `scale`, per-scale hit-slop) and the
pill's (`compact`, `leadingGlyph`, `loading`, `labelInk`, `ChoicePairContext`) are disjoint sets, and
one component wearing both is the duplication Tiago named, relocated rather than removed. A one-line
shim is written out in the spec if the single import is wanted anyway.

**`destructive` retires as a variant.** Sign-out drops to `secondary` — a sign-out is reversible, and
clay on it over-claimed. The clay survives on the press-and-hold delete surface alone, on the argument
that **the sweep, not the colour, is what says irreversible**: the finger has to stay for
`duration.holdCommit`. `colors.destructive.*` stays in `palette.ts` with `HoldToDelete` as its only
owner.

**Retired outright:** `GoldButton` and `PrimarySageButton` (already thin wrappers over `CommitButton`),
`HoldButton` (**zero call sites** — the 09-15 passage above listing it among controls that "remain
unchanged" is superseded; `sizes.button.height.hero` stays, `choice-pair-layout.ts` measures against
it), `TrialContinueButton` (dormant modals, but they must be in the register when [[Tides Plus|Tides+]]
reactivates), `LocationOptionRow` (folds to `secondary` + `leadingGlyph`), and `OnbGhost` (folds to
`QuietAction scale="chrome"` at nine sites — see [[Onboarding Flow]], whose *footer's demoted action*
passage describes the primitive this fold removes). `LocationSelectedPill` keeps its file for its two
type roles and `acknowledging` state but takes the register's four geometry tokens; a second geometry
is not allowed. `HoldToDelete` composes an extracted `commitShell` rather than restating the tokens.

**The horoscope hero's gap is a floor, not a missing ceiling** (shipped `631af8e3`). Tiago asked for a max height; the
ruling goes the other way on evidence. `ReadingSlotFrame` carried `minHeight:
sizes.specialCarousel.faceMinHeight` (192) so the moon would not move when the reading arrived, which
left ~60–90pt of void under a two- or three-line lead. The floor goes. **No `maxHeight`, no
`numberOfLines`, no clip** — the lead is already bounded at the source to its first sentence, and a
pixel clip would restore the mid-word cut that bound exists to prevent. The four-line ceiling is
enforced as an **assertion** in `reading-voice-width-budget.spec.ts` (`DESIGN_LINE_CEILING` 8 → 4).
The moon now moves on arrival — accepted, with an eased `LinearTransition` so it does not snap, and
omitted under reduce-motion. See [[Motion]]. **What the slot measures now**, re-pinned in
`echoes/composition-stack.spec.ts` from the tokens: a 2-line lead 102pt (was 192, so 90pt of void
removed), a 3-line lead 133pt, the 4-line ceiling 164pt, the pending holder 22pt, the invitation 160pt.
The ruling's §7 claimed no spec asserted the frame's floor; five assertions did, one named for the
retired promise, and the correction is recorded in the spec file.

**And one alignment fix in the same pass** (shipped `aa70d91b`): Settings → Support → feedback centres its title, aside and
button, mirroring the resources leaf exactly — the 2026-09-15 correction recorded in
[[Design Specs Index]] gave resources that treatment alone, and Tiago's pass asked for the same on its
sibling.

## The cardinal rule — no hardcoded design values
Colors, fonts, radii, spacing, and motion **must come from the theme / styleguide tokens — never inlined**. This is both a consistency guarantee and the groundwork for the **v1.1 light theme** (v1.0 shipped dark-only). A hardcoded hex or px is a bug.

**Light theme — v1.1, switches live (2026-10-08).** `packages/styleguide` exports
`palettes` (`darkColors` / `lightColors`, one `ColorPalette` type, isomorphic keys).
The module-level `colors` stays Dark for web. On mobile, `ThemeProvider` / `useTheme()` /
`byScheme()` from `@tides/ui/theme` resolve the palette at runtime, and styles are memoized
once per scheme. Settings → Appearance → **Theme** (Dark / Light) applies instantly and
persists on the device only, never on the backend. Dark is the default and keeps main's values
byte for byte. `module-theme-reads.spec.ts` fails on any module-level palette import. Widgets and
the share canvas stay Dark by design. The 2026-10-07 dev sample gallery (`LightPreview.view`)
was retired once the real app took over.

Light-only rulings (designer spec, 2026-10-08):
- The moon has **no outline at any size** (Tiago, 2026-10-08, overriding the designer's engraved-limb rulings): no limb stroke, rim or new-moon ring. The phase reads through fills alone, a deeper warm-gold lit part over a pale-stone unlit part, with a minimum crescent width. It is never an opaque brown disc.
- The orb core is solid with a six-stop shade.
- Switches use a ring when off and a sage disc when on. Choices use a dot against a ring.
- Placeholder ink is `#6A645D` in DM Sans Light.
- An unset birth time recedes to 0.56 ink.
- There are no stars in Light.
- `ScrollEdgeMask` (masked-view) fades content under the status bar and top chrome, in Light only.
- Round 2 (QA):
  - The orb keeps the preview's mood-coloured aura: in Light, its halo, mist and glow use the Dark mood values (Tiago, 2026-10-08). That reverses the round-2 near-white ruling, which made the aura vanish on sandstone. Only the separate `wisp` key, which carries the seam fix, differs.
    - *2026-11-09:* the flat ORB ([[Direction 2026-11-03 — Familiar and Clear]]) drops the halo, mist and wisp layers from `MoodOrb`. Only the glow and the disc read the mood palette now, and the `wisp`/`mist` keys are gone from `palette.ts`.
  - The dial beads rest in secondary ink. The aimed bead takes its mood's deep colour with no halo.
  - A disabled switch keeps the shape of its value.
  - The no-blur Settings fallback casts no shadow, and Settings reads `blurBy[scheme]`.
  - The splash fade runs in Light only, so Dark is unchanged.
  - Dial-word, toast and Tides+ dot shadows are dropped.

The ring/dot language in Dark, the Dark placeholder (2.6:1) and the brown edge on cool-mood orbs
are follow-ups. Sources: `.claude/design/light-theme-v1.1-plan-2026-10-07.md`,
`light-theme-preprod-plan-2026-10-08.md`, `light-theme-v1.1-open-decisions-2026-10-08.md`.
See [[Mobile App]] and [[Public Site]]. #light-theme #design-tokens

**Component ownership (2026-10-07).** The styleguide owns visual tokens, and
`@tides/ui` owns public, reusable React Native building blocks. Mobile screens
import those primitives through the package. A composition that combines them
with product state is a widget inside the app, not a package primitive. The web
uses its own DOM components and the shared styleguide tokens. Before adding a
control, inspect `packages/ui/src/index.ts`; its typecheck guards package/app
import boundaries. See [[Mobile App]] and [[Public Site]]. #ui-architecture

Dimension tokens added 2026-07-22 ([[Engagement Mission]] P1 design QA): `sizes.wheel.hourColumnWidth` (120), `sizes.text.narrowMeasure` (280 — also dedupes hairline-field), `sizes.touchTarget.min` (44). Same pass: the shared `DateWheelColumn` primitive gained increment/decrement accessibility actions — every wheel (DOB, birth-time, hour) is now screen-reader adjustable; the `adjustable` role is no longer inert. ⚠️ **Only DOB is still a wheel — see *Times are stepped, dates are turned* below.**

**Times are stepped, dates are turned (owner ruling, Tiago 2026-08-26).** Tiago, on device: *"time picker must always use the stepper instead of the wheel, I want you to standarise."* The rule: **any value that is a time (`HH:MM` or `HH`) is set with `Stepper`; any value that is a date is set with `DateWheelColumn`. A time control labels its units when it has more than one.** Time had been picked **four** different ways — birth time was a 2-column wheel in onboarding but two `Stepper`s in Settings, and the reminder hour was a 1-column wheel in onboarding but a 24-cell `HourGrid` in Settings — so the *same value* was picked by a different control depending on the surface. The designer first ruled the opposite way (wheel everywhere) on the grounds that *"1440 minutes has no tap-grid form"*; that is decisive against `HourGrid` but was **never tested against `Stepper`**, which handles 24 and 60 with the same two controls. Two unifications were viable, not one, and the tie was the owner's to break. **`DOB` keeps its wheel and is not an oversight**: a date is three units of unequal, interdependent cardinality whose day-max changes with the month, and whose month column renders *words* (`MONTH_KEYS` → "Mar") — a ± stepper cannot express "Mar" without 12 taps. Do not "finish the job" by converting it. `Stepper` moved to `common/components/stepper/` (onboarding must never import from `settings-list/`), gained a required `accessibilityLabel` (its numeral was an `adjustable` with **no name** — VoiceOver said *"0 to 23, 20"*), press feedback (its arrows had **none**), and `sizes.stepper`. `HourGrid` retired. **Two live bugs were found while specifying and fixed in the same round:** the shipped side-by-side Settings steppers **overflowed the screen at every scale** (320pt needed against 312 available at 100%, 366 at 130% — `flexShrink: 0` plus a numeral `minWidth` means nothing shrinks, so part of the left `−` target sat off-screen and unreachable; the units were **stacked vertically** to fix it — ⚠️ **reversed hours later, and the reversal is the more useful lesson.** Tiago, re-testing: *"it should be flex-row, one besides the other, not one over another."* The axis was never the problem. `ARROW_TARGET = 44` was doing **two jobs — the drawn box *and* the touch target** — so at normal font scale each arrow was a 44×44 box around an **8.2pt glyph, 81% empty**, and `useControlScale` inflated that chrome further with Dynamic Type while the digits themselves stop growing at the 1.3 `maxFontSizeMultiplier` ceiling. **The row overflowed because the chrome scaled and the ink did not.** Drawing the arrow at 28 and restoring the 44×44 touch with `hitSlop: {left:8,right:8}` frees 32pt per unit at zero accessibility cost, and dropping `ctl` from stepper chrome entirely makes the pair *flat* above fontScale 1.3 — worst case 9.5pt spare on 320dp, and 200% costs nothing over 130%. **The rule worth keeping: scale the ink, not the padding.** The two safety numbers that must not be traded away are the 12pt of clear air between adjacent touch regions (`unitGap − 2×hitSlop`, floor 8 — this binds *before* width does) and the 20.7pt the outermost hitSlop sits inside the screen edge. **Shipped 2026-08-26** (`c5254555`, `eca6d088`), device-verified: every measured value reproduced A4's table exactly, and a tap **18.3dp from the glyph centre — outside the 28dp drawn box, inside the 44dp target — stepped the value**, so the `hitSlop` is doing real work rather than decorating a number. Same round restored the **eased return on Clear** (`use-dim-settle.ts`): the guard that stopped the unset dim multiplying to 0.25 had cost the fade-back, and the row rewrite let it become structural — the wrapper is now the sole owner of opacity, so the multiplication is impossible **by construction rather than by guard**.), and an unset birth time rendered as an opaque `00`/`00` — indistinguishable from *born at midnight* (`input.hour ?? 0`), the `project_dob_default_placeholder_bug` class, display-only because `normalizedValue` stayed `null`. Spec: `.claude/design/time-picker-standardisation-spec.md`. See [[Motion]] and [[Onboarding Flow]].

**Two new token modules, deliberately import-free (2026-08-07).** `packages/styleguide/src/widget.ts` and `share-card.ts` hold the numeric spec for the [[Widget & Share Card|home-screen widget and the horoscope share card]] — plain, JSON-serializable objects with no imports, on purpose, because native Swift/Kotlin constants mirror them value-for-value and must change in the same PR as any edit. `colors.moon.rimWidget` is additive — the dark-moon ring at new-moon on a widget, dimmer than the in-app disc.

**The dial is reachable by screen reader (2026-08-07).** The app's one irreplaceable gesture — the MoonDial's scrub-and-hold — was previously invisible to TalkBack/VoiceOver: the beads carried a bare `button` role with no label, and the orb had nothing at all, so a screen-reader user could reach Today and find no way to check in. Now each bead names its mood word and reports `accessibilityState.selected`, and the orb (`hooks/use-orb-accessibility.ts`) carries the prompt as its label, the idle/chosen hint, and an **activate action** that commits the check-in without requiring the hold gesture — a hold is a physical affordance a screen reader cannot mediate, so the action is the accessible equivalent of the commit, not a shortcut around it. While the dial is not `ready` the orb is hidden from the reader outright (`accessibilityElementsHidden` + `no-hide-descendants`) rather than announced in a state it cannot honour.

## 60-30-10 spatial distribution
- **60% — the canvas:** Deep Eixample Slate (`#0e1417` / `#151F33`) in dark. The dominant field. Never decorated. (Light mode: Mediterranean Sandstone `#F2F1EF` — v1.1.)
- **30% — content surfaces:** warm paper cards (`material.*`), receded text, supporting elements.
- **10% — the accent:** **Mediterranean Sage** `#8a9a91`. One accent, one screen, never more. See [[Color & Sage Discipline]].

## Component conventions
- Every component is a **kebab-case folder** with `index.ts` + `component.tsx` + `hooks/` — never a flat `.tsx`.
- Settings rows consume **shared hooks** (e.g. `useBirthTimeInput`); presentation is **never** shared with the onboarding wizard.
- **Birth-data precision:** capture full fidelity (minutes 0–59, never stepped) — it feeds the [[Astrology Engine]].
- **400-line file-size ceiling** (`tides-fullstack` §5.8, added 2026-07-16) — any view/component/hook/use-case/handler/repository file over ~400 lines is a hard trigger to split, not a target. Added after `settings-wheel.view.tsx` grew past 1400 lines unnoticed; that file and 7 others over the ceiling (`App.tsx`, `Notice.view.tsx`, `notify-scheduler.ts`, `derive-eco-card-meta.ts`, and three `apps/server` use-cases/scripts) were split the same session — pure structural moves, no behavior change, verified on-device where the file was on a live screen.

## Equal geometry is a property of the pair, never of either half (2026-09-01)

`apps/mobile/src/common/components/choice-pair/` + `packages/styleguide/src/choice-pair-layout.ts`.

> [!caution] `ChoicePair` is **not** the home of `QuietChoice` — and the near-collision is why it was renamed
> The [[Design Specs Index|Coherence Pass]] first shipped its new primitive as `Choice`, one folder
> away from this one. It was renamed to **`QuietChoice`** (`common/components/quiet-choice/`) on
> 2026-09-09 for exactly that reason. The two are **near-opposites**: `QuietChoice` is horizontal,
> unfilled, on a resting page, and deliberately **off** the sage commit ladder; `ChoicePair` here is
> vertical, filled `CommitButton`s inside the questionnaire's consent flow, driven by a
> `ChoicePairContext` that `CommitButton` reads to override its own height and clamp.
>
> **The predictable mistake was wiring the new component into `ChoicePairContext`** — it would look
> like a tidy-up and would put an ignorable offer straight back onto the commit gesture (rest 0.34 →
> press 0.46 → sending 0.62) that the pass removed it from. That mistake is now **caught by a test,
> not by a comment**: `quiet-choice.spec.tsx` asserts no commit-ladder value (`sage.emph`, 0.46,
> 0.62) and no `usePressAnimation` / `ChoicePairContext` reference appears in the component or its
> hook. It was verified by deliberately introducing each breakage and confirming the suite goes red.
>
> The equal-geometry principle stated in this section *does* apply to both; the implementation does
> not transfer. Filed and not done: **`ChoicePair` is the worse name of the two** — it is a
> height-harmonising layout wrapper for stacked commit buttons, not a choice semantic. `CommitPair`
> would be honest. It belongs to the questionnaire flow's own PR.

The Phase 7 consent footer promises its two pills are *identical geometry* — the accept and the
refusal must never be visually weighted against each other, because a taller accept pill is a nudge
at the moment of Art. 9 consent. It was built as a column with `alignItems: 'stretch'`, which
equalises **width, not height**, while `CommitButton` centred a single `Text` with
`maxFontSizeMultiplier={1.3}` and **no `numberOfLines`**. So the longer label wrapped, its pill grew,
and the pair broke.

Measured against the shipped `DMSans_500Medium.ttf`: **three of the four locales broke, on both
footers** — ES at 320dp, CA and PT-BR at 360dp, PT-BR also at 390dp, all at **76 pt against 52, a
1.46× ratio**. PT-BR consent at 320dp already broke at **fontScale 1.0**. After: every locale, screen
and scale renders **56/56**, or **68/68** at the cap. Ratio 1.00.

**The fix is structural, and the wrong fix was available and tempting.** Shortening the Portuguese
copy would have passed the screenshot and left Catalan broken, re-broken the moment any locale was
re-authored, and turned a design defect into a copy decision nobody had authority to make.
`choicePairMeasure(fontScale)` computes one reserved box; `ChoicePair` provides it through context;
`CommitButton` consumes it **only when a pair is present**, so the other twelve call sites are
byte-identical. Because the box is exactly `2×padV + allowance × scaledLineHeight`, both halves
resolve to *the same number* rather than merely close to it.

⚠️ **Gate on measure, never on a character ceiling** — the standing rule, and the reason the test
parses the shipped TTF (`share-row-length.spec.ts` / `time-stepper-fit.spec.ts` are the precedent).
152 cases across 4 locales × 3 screen widths × 3 type scales. It carries **teeth**: a hypothetical
three-line label must *fail*, and the same two labels rendered *outside* a pair must still come out
unequal — so the test notices if the pair stops being the thing that fixes this.

**A surviving character ceiling is also a merge hazard, not just an imprecision (2026-09-16).**
`select-sky-eyebrow.spec.ts` still carried `EYEBROW_BUDGET_CHARS = 14` long after the rule above was
written. Two faults in one constant: it stood in for a width budget the shipped TTFs can measure
properly, *and* it was a latent branch-order bug — a concurrent Spanish copy pass had rewritten that
eyebrow to `CAMBIO DE RUMBO`, **15 characters**, so the ceiling would have failed the day that branch
merged, on a string that is perfectly fine by measure. Deleted; the eyebrow's real budget is asserted
per locale from advance widths in `contact-card-width-budget.spec.ts`. **When you find a character
ceiling, check what it would do to copy already written on another branch.**

**Report the finding; pin only the constraint.** The same pass replaced two brittle pins — *"67 of 183
sentences run past the clamp"* and *"the worst sets 7 lines"* — which flip on every copy pass in
either direction and say nothing when they do. They now assert the **properties** (the overflow is
real, and stays a minority) while printing the count, the total, the clamp, the type scale, the device
width and the longest line in the failure message. A pinned number that moves with unrelated copy is a
tripwire, not a budget; the finding still has to be *visible*, which is what the message is for.

Two by-products worth knowing: `maxFontSizeMultiplier={1.3}` means **200% Dynamic Type renders
identically to 130%**, so the worst case is bounded and fully computable from the font; and pairs now
land on `sizes.button.height.hero` (56) rather than 64, because keeping the old padding would have
made these pills 23% taller than every other pill in the app — a visible rhythm break.

🔴 **Still open, deliberately out of that lane's scope:** `CommitButton` labels *outside* a pair still
have no `numberOfLines` and no `flexShrink`. With a `leadingGlyph` sibling in the row that is a latent
horizontal-overflow path at large type. Worth its own pass.

## Final filter
**A third component-scoped token module, and the line that decides what goes in one (2026-08-28).**
`packages/styleguide/src/affect-map.ts` joins `widget.ts` and `share-card.ts`, holding the
[[Eco Substance Roadmap|affect map]]'s drawing values — the alpha ladder, dot radii, jitter spans, haze
coefficients, halo timings. It exists because half the object's geometry was already tokenised
(`fieldRadius`, `bleedCeiling`) and half was not, and **a reader could not predict which** — a split
worse than either pure position.

The objection to fixing it by adding keys to `sizes` was sound and the answer was a sibling module:
*alphas are not sizes*. The precedent is exact — `share-card.ts` already holds one component's internal
values for a surface no other component can ever use, and "these are one component's internals" did not
exempt it.

> **The styleguide holds what is *drawn*; the component holds what is *said*.**

So the affect map's editorial thresholds — the frequency shares and count floors that choose which
sentence appears — **stay in the component**. They are copy-selection rules, theme-invariant, and
tokenising them would turn the token file into the component. The drawn values move because a **v1.1
light theme genuinely has to re-derive them**: every one is a cream mark on near-black, and on cream they
become ink on light, where a 1.0-unit dot at 0.13 alpha simply disappears. A theme pass that must open a
component's `lib/` to find them is the exact debt the no-hardcoded-values rule exists to prevent.

Two naming rules came with it: tokens are named by **meaning, not by value** — the halo's 420/900 may not
reuse `duration.stage` / `dailySettle` despite being identical, because a halo timed off `dailySettle` is
one rename from breaking silently. And a token carrying a count **names its unit**: `recentWindow` became
`recentEntries` after the absent unit let the spec disagree with itself about whether 30 meant entries or
days.

Run every change through the four questions in [[Product Promise]] and the visceral / behavioral / reflective tests.

Related: [[Color & Sage Discipline]] · [[Typography]] · [[Motion]] · [[Philosophy — Three Pillars]]
Source: `.claude/context/philosophy.md`, `.claude/agents/designer.md`, `packages/styleguide`

## The action ladder — which rung an affordance sits on (2026-09-06)

Three rungs, and the choice between them is a statement about what the app is asking of the reader.

| rung | form | belongs to |
|---|---|---|
| `QuietAction` | DS v9: DM Sans `textAction` 500 15/20, never italic, no fill (before v9: Cormorant italic `chrome` 16/22); one line, 1.3 ceiling, 44 pt hit area | dismissals, "not now", tertiary exits |
| `IconButton` | DS v9: a 44 circle with a v9 glyph and a required a11y label (it replaced `ChromeButton`, retired in S2) | back, close, secondary navigation |
| `CommitButton` | sage rounded rectangle (`radius.xl`) on the transient ladder — rest `0.34`, press `0.46`, sending `0.62`; `sizes.button.height.standard` = 52 | the gesture that commits |

> 📎 **Amended 2026-09-17 (`69840687`).** This table still reads true, but the rungs are now the whole
> inventory rather than three among several. `CommitButton` takes `primary` / `secondary` (no
> `destructive`), `QuietAction` is the link, and `HoldToDelete` is the one hold surface — it composes
> `commitShell` from `commit-button/styles.ts`, so its geometry cannot drift from the pill's again.
> `GoldButton`, `PrimarySageButton`, `HoldButton`, `TrialContinueButton`, `LocationOptionRow` and
> `OnbGhost` no longer exist. Anything below that names one is archaeology.

> 📎 **Amended 2026-10-26 (`18267cea`).** `QuietAction` has one register, Cormorant italic, at every scale, and no underline at rest: the boards win over the 2026-08-25 resting rule (Tiago). The `chrome` scale is `typography.quietAction` 16/22 on one line, capped at `sizes.fontScaleCeiling.chrome`.

> 📎 **Amended 2026-11-03 (`1b6d5d89`, `b2d6c0bb`, branch `claude/familiar-claro`).**
> - **Inside a plate, a `QuietAction` takes the cream on-card ink, never sage.** Use `tone="secondary"`, or `tone="tertiary" surface="plate"` for a dismissal. `surface="plate"` alone only shifts the tertiary tone, so a sage action inside a plate stayed sage. «Añadir algo más» measured 4.07:1. Fixed at `reply-block`, `reading-slip`, `open-threads` and `astrology-offer-card`.
> - **Diario and Ecos draw `SkyCanvas` with `showStars={false}`.** The star field's dots landed on header and card text and read as typos. The horizon glow stays, and Sky keeps its stars.
> - **The `QuietAction` register is under revision** in [[Direction 2026-11-03 — Familiar and Clear]]: the next action on a screen becomes a real button.

**The questions offer was promoted from the first rung to the third.** It had been a `QuietAction`:
Cormorant italic with an underline, and a 12pt hitSlop around the text's own box. An invitation the
reader has to *find* cannot be a link that thin. It is now a `CommitButton` sized to its label — a
compact pill, never a full-width CTA bar, so it still reads as an offered gesture rather than a
banner.

**And it gained a decline, one rung down.** A `QuietAction` beneath the button at `spacing[3]` — the
same escapable pairing, and the same interval, that Settings' sign-out leaf uses. The decline is
deliberately the quieter of the two: it is an exit, not a rival choice. **An invitation the user
cannot decline is a demand**, and that is the rule this pairing encodes.

The legally load-bearing part, recorded so nobody "simplifies" it later: that decline is a **cadence**
act, never a **consent** act. It spends the current offer cycle through the same on-disk record an
accept writes; it never touches `standing`. Writing `standing: 'refused'` for someone who meant
*not today* would opt them out permanently, since a refusal is never re-solicited. See the consent
constraints in `CLAUDE.md`.

## The retired fourth rung — an offer that can be ignored (2026-09-09)

`apps/mobile/src/common/components/quiet-choice/`. Added by the [[Design Specs Index|Coherence Pass]],
which **reverses the promotion recorded above**: the questions offer went `QuietAction` →
`CommitButton` (2026-09-06) → `QuietChoice` (2026-09-09).

Tiago's brief named the pill as the defect, in these words: it is *"the only filled pill button on
any resting page in the app"* and it *"lands like a call-to-action in a product that never asks
anything of the user."* So the ladder gains a rung between the first and the third:

| rung | form | belongs to |
|---|---|---|
| `QuietChoice` | **two identical shapes, only the ink differs** — `minHeight` 48, `radius.xl` 16, `flex: 1`, fill `material.hazeWashWhisper`, **no border in any state**; `tone` changes ink only (`text.primary` / `text.secondary`) | a symmetric offer where **both answers are equally available** and neither commits |

**Why it is not `CommitButton` with a different fill.** `usePressAnimation`'s `fill: true` path
hard-wires the sage *commit* ladder. An offer that can be ignored does not commit, so `QuietChoice`
carries a local `useQuietChoiceWash` — rest `hazeWashWhisper`, press `sage.soft` (0.16), decaying to zero
on lift. **Sage at rest is zero.** See [[Color & Sage Discipline#The Coherence Pass comp went under the floor twice (2026-09-09)|the sage note]].

**The design principle worth carrying to the next symmetric pair:** the accept and the decline differ
by **one property only** — ink. A spec asserts the two tones' flattened box styles are `toEqual`, so
shape, size and fill cannot drift apart later. This is the [[#Equal geometry is a property of the pair, never of either half (2026-09-01)|equal-geometry rule]] enforced by construction rather than by measurement.

**The copy carries the same symmetry, and for a stated reason.** `Go ahead` / `Adelante` / `Endavant`
/ `Pode ser` against the unchanged `Not now` / `Ahora no` / `Ara no` / `Agora não`. `Answer` was
rejected on two grounds: the decline is *the user's* voice answering an offer, so an accept in the
app's instructing voice makes the asymmetry audible; and the button opens the **intro**, not a
question, so a label saying `Answer` would contradict its own a11y string (*"Read what these
questions are before answering anything."*).

**The binding width case, measured against the shipped TTF** — worth recording because the comp's own
number failed: label measure is **96pt** at `paddingHorizontal: spacing[4]` on a 320dp screen, and
`Agora não` at the 1.3 ceiling is **91.3pt (4.7pt of slack)**. At the comp's 24pt inset the measure
drops to 80pt and three of eight labels break, including `Endavant` at 84.4 — a single unbreakable
word. **Catalan is the locale that decides this row**, not the longest-by-characters one.

**The haptic fires on press completion, and the audit behind that is worth keeping.** It first shipped
on press-**in** per the spec, meaning a press dragged off and cancelled still tapped — the
confirmation of a choice the reader explicitly abandoned. An audit of every `Haptics.impactAsync` in
`apps/mobile/src` settled it: of ~55 call sites, **exactly two** fired on press-in, and both were
anomalies (an OS share-sheet handoff, and this). Everything else fires in `handlePress` — including
`use-option-press`, the questionnaire's own option rows, this primitive's nearest sibling.

🔴 **The rule, stated once so it is not re-litigated:** *"haptics are always paired with a visual
change, **never alone**"* bans a haptic without a visual — **not** a visual without a haptic. The
wash and the 0.97 scale inside 120ms are the whole of *"the interface responds immediately"*; the
haptic belongs to the state change. **A cancelled press must be silent.** The same spec error had
been made for `ReadingVoice` and `ContactCard`; all three now fire on completion.

## Fixed-top chrome floats; it never occupies a row (2026-09-09)

Tiago, three times: *"the navigation bar under Tú… should be transparent"*, *"the name is hiding
under the navbar because it's not transparent"*, *"if this component is position fixed-top it should
have no bgcolor, and the icons sit on flex space-between."*

**The chrome already had no `backgroundColor` and already used `space-between`.** Setting
`transparent` would have been a no-op — which is why reading the stylesheet made it look innocent and
sent the first attempt after the [[Color & Sage Discipline|settings glyph]] instead. That glyph was
genuinely opaque and worth fixing, but it was not the complaint.

**The bar was a blade, not a fill.** The chrome was a flex *sibling above* the `ScrollView`, so it
consumed a row and the scroll area began beneath it — content was clipped at that boundary. Measured
on device: the name's pixels began abruptly at y=300 at full brightness (235) with nothing above, and
a clean background column ran smoothly `rgb(23,25,36)` → `rgb(22,24,33)` with **no step**, proving
there was nothing painted over the name. ⚠️ **A hard clip and an opaque overlay look identical on a
screenshot and are opposite bugs** — one is a colour to delete, the other a layout to restructure.
The way to tell them apart is a pixel column, not a stylesheet.

**The pattern.** `position: absolute` / `top,left,right: 0` / `zIndex: 1`, **kept first in the source
tree** — source order is VoiceOver's reading order, so moving it after the scroll would read the back
button last — with `pointerEvents="box-none"` so only the two 44pt buttons take touches and drags
pass through. Without that, fixing the clip trades it for a dead strip that swallows scroll gestures.
The ScrollView becomes the only flex child; its content padding reserves `insets.top + spacing[2] +
sizes.touchTarget.min` plus the old chrome→content gap, so **scroll-0 is pixel-identical to before**.
`zIndex`, never Android `elevation`, which would add an unasked-for shadow.

**No ground, and it is measured rather than assumed.** `ChromeGlyph` at `text.tertiary` (0.52) against
`atmosphere.evening.a`, under everything that can pass beneath it: bare 4.57 · rings 4.28 · plate 4.30
· haze 4.19 · door card 4.09 · affect-map halo worst case 3.03 — all clear the 3:1 WCAG 1.4.11
graphical floor. That evidence is what makes "no background" viable rather than merely tidy.

**Text fades, drawings do not.** The falloff reuses `readingLineOpacity` / `useReadingFadesMulti` /
`FadingLine` with two additive defaulted args (`topInset`, `bottomFade: false`) so no shipped caller
moves, and the ramp depth is **each block's own line-height**, which scales with Dynamic Type for
free. Only measurable non-interactive `Text` fades: a letterform cut horizontally reads as *sliced*,
whereas a ring arc has no silhouette to destroy, and fading a 288pt portrait by its top edge would
dim content 250pt clear of the band — a scrim by another name. ⚠️ The ghost measuring `Text` and every
`FadingLine` it produces must carry an **identical `maxFontSizeMultiplier`**, or measured and rendered
lines diverge. Spec: `.claude/design/coherence-pass-2026-09-09/tu-chrome-over-scroll-2026-09-09.md`.

## Form primitives — Tides' first real text entry (2026-09-15)

Email + password auth (see [[Auth & Sessions]]) forced a gap nobody had hit: **before this, Tides had
no password field, and barely any text entry at all.** Five primitives, specced in
`.claude/design/email-auth-flow-2026-09-15.md`:

- **`FormField`** (`common/components/form-field`) — label row → `HairlineField` → optional hint. The
  single source of field geometry for the flow, so spacing is not re-derived per screen.
- **`SecretField`** — `FormField` + `secureTextEntry` + `RevealWord`.
- **`RevealWord`** (`form-field/reveal-word`) — `show`/`hide` as a DM Sans micro-word on the **label
  row**, right-aligned, `accessibilityRole="switch"`. ⚠️ **Not an eye icon** — Tides has no icon family
  containing one, and inside the field it would collide with a long password and read as a button
  lodged in the input rather than a property of it.
- **`CodeField`** — **one field, not six boxes.** Six boxes is six containers (Pillar II), clips at
  200% Dynamic Type, and fights paste. One line of six tracked numerals over a single hairline is both
  calmer and more robust. New token `typography.codeEntry` — DM Sans Light 30/40, `letterSpacing: 10`,
  `tabular-nums`, with a compensating left pad because **RN applies letter-spacing after the final
  glyph too**, which otherwise pushes the string visibly off-centre.
- **`ResendSlot`** (`modules/auth/components`) — fixed-height slot crossfading ghost ↔ sentence, so the
  layout does not jump when the resend window closes.

`ChromeButton` / `ChromeGlyph` moved up to `common/components` — two modules use them now. (`ChromeButton` was retired in DS v9 S2; `IconButton` replaces it.)

**Two rules from this pass worth reusing.**

**A requirement is not an error.** The password floor (ten characters, and *no* composition rules —
NIST 800-63B bans those and strength meters, while explicitly endorsing the blocklist checks the
server does run) renders as a standing line that simply *says more* on a short submit. No ink change,
no red, nothing louder. Grading a user's password is the opposite of [[Philosophy — Three Pillars|
micro-anxiety mitigation]].

**State a standing property of the app, never an event that happened to the user.** The cold-start
fallback asks for the password again; the copy is *"${appName} never keeps a password waiting, so it
asks for it again here."* — not "your session expired". An event implies a fault and leaves the reader
wondering whose; a rule cannot have gone wrong, so nothing needs apologising for. Directly reusable
anywhere Tides has to re-ask.

**Also:** the entry point is one `OnbGhost` line below the provider buttons, giving iOS a four-rung
recession ladder — filled pill (Apple) → quiet pill (Google) → bare word (email) → fine print — so
"least prominent" is a measurable fact, not a claim. ⚠️ **≤26 characters in ES/PT-BR** or it ellipsizes
at the 1.3 ceiling on a 375pt device. And labels/hints use `inkSecondary`, **not** `inkTertiary`,
which measures ≈3.2:1 on light-mode sandstone and would fail AA.

⚠️ **Keyboard avoidance is unverified.** `KeyboardAvoidingView` was refused (`behavior="padding"`
double-pads on Android under `edgeToEdgeEnabled`) for one deterministic mechanism on both platforms:
`cushion = max(0, keyboardHeight - insets.bottom)`. The arithmetic is unit-covered at the seams, which
proves the numbers propagate and **nothing** about whether the pill is reachable. Device pass at 100%
and 200% is a merge gate.

### One form-field register — 2026-09-16 (`4a100bc3`)

Tiago on device: the sign-in fields were visibly narrower than the button under them. **The cause was
a token category error, not a stray number.** `sizes.text.narrowMeasure` (280) is a *reading measure* —
a line-length constant for prose — and it was capping **controls**. On a 412dp screen the button
reached 364dp and the field rule stopped at 280: 42dp of inset per side, from a number that describes
how long a line of text should be.

Worse, the cap was applied **three times nested** — the auth column, `FormField`'s root, and
`HairlineField`'s root — so two of the three were already dead weight.

**The rule, now locked: a reading measure constrains prose; a control follows the screen gutter.**
The gutter is `layout.screenGutter` (24) — already what `PairedFooter`, `SignInFooter`,
`PlaceSearch.cluster`, `detail-field` and `DetailShell.header` used. Field rule and button edge now
land on the same vertical line at every width, and `email-auth-screen.spec.tsx` renders the **real**
footer inside the screen to assert the two gutters are equal, so they cannot drift apart again.
After the sweep `narrowMeasure` has exactly four consumers left, all prose.

**The gutter lives on the container, never on the input.** Input `paddingHorizontal` is `0` always —
load-bearing, because `CodeField` compensates DM Sans's trailing letter-spacing with a left pad and
any other horizontal padding breaks that centring.

**`FormField` is now the only form text input in the app**, not just in the auth flow — the sentence
above about "the single source of field geometry *for the flow*" has outgrown itself. Three bespoke
inputs were folded in or deleted: `PlaceSearch`'s local `SearchField`, `settings-list/detail-field/`
(deleted outright — one consumer), and the 280-capped auth column. There were **ten different
horizontal gutter values** across form inputs before this. The daily-entry reflection input stays
exempt by instruction and by nature: it is a writing surface, not a control.

**A philosophy violation found in passing.** `PlaceSearch`'s field rule was **permanently lit sage at
0.34** on an *unfocused* field, on a screen that already carries a sage-filled commit button — two
sustained sage anchors on one screen, against *One accent. One screen.* The rule now rests at
`th.underlineRest` and rises to sage only on focus. Caret and selection moved from `colors.sage.hue`
(**alpha 1.0**, above the 0.85 ceiling) to `colors.sage.ink`.

**Two accessibility deviations accepted in the open, rather than passed silently.** The focus rule is
1.7:1 against the rest rule and **cannot** reach 3:1 without breaking the sustained-sage cap — raising
sage was refused. It ships with three mitigations: the caret at `sage.ink` is 4.9:1, the indicator
changes *weight* as well as hue (1dp cream → 2dp sage), and focus here is always established by the
user's own tap. The placeholder at 2.67:1 is mitigated by a mandatory-label rule and filed separately.

**The error state does not recolour the rule, deliberately** — and must not be "improved" later.
`colors.destructive` stays reserved for irreversible actions; borrowing it for a mistyped address
puts a typo in the register of account deletion. See [[Philosophy — Three Pillars]], Pillar I.

### The keyboard-avoidance gate, partly resolved (2026-09-16)

The warning above stands for the **device pass**, but the arithmetic is no longer in doubt: the
reserve is `max(248, H + 28 + 40) + cushion` against an occlusion depth of `28 + cushion + H`,
clearing by **≥40dp for every footer height**. `resolve-footer-reserve.ts` is correct and was left
untouched.

The occlusion Tiago photographed was **compositional**. `auth.email.signin.forgot` was not in the
footer at all — it was the last child of the scrolling column, and `centerBlock`'s `auto` margins
collapse to 0 when the column overflows, top-anchoring the content with the ScrollView at offset 0 and
the last child under the opaque footer. `showsVerticalScrollIndicator={false}` meant nothing said
scrolling would reveal it. Any one of `failed`, `showPendingBlock` or `justReset` is enough to
overflow at default font scale — a failed Spanish sign-in wrapping to two lines did it.

Fixed two ways: the column tail became a `QuietAction` (20dp, reaching 44 via `hitSlop`) instead of a
52dp `OnbGhost` pill, deleting a `marginLeft: -spacing[6]` hack; and both footers gained a
`FooterEdgeFalloff` so anything sliding under recedes instead of being cut mid-word.

**Rule established: inside a form column a secondary action is a `QuietAction`. `OnbGhost` is a footer
object only.**

⚠️ **The falloff is a gradient, and the popup rule bans gradients — read why this is not that.**
`CLAUDE.md`'s *"never an overlay, scrim, or gradient of any colour"* governs a **popup's scrolling text
body**, where the content is a known block of lines and per-line alpha falloff is available. This is a
mixed control column passing under a floating footer with no line geometry to address, and the footer
**already painted an opaque canvas band there**. The change replaces a hard edge with a soft one.
It must use `expo-linear-gradient`, **never `react-native-svg`** — rn-svg drops alpha from `stopColor`
and would paint the band opaque, making the defect worse (see [[Known Issues & Fixes]]).

**Still unverified, and still a device gate:** on Android, Fabric caps `fontSize` but not `lineHeight`,
so *the box grows rather than the glyphs colliding* at 200% can only be confirmed on hardware. Most
visible on the settings name field, which drops 22/30 → 17/22 in this pass.

### The other half of it — the resting floor is wrong while the keyboard is up (2026-09-18)

The section above says `resolve-footer-reserve.ts` "is correct and was left untouched." **That is no
longer true, and the reasoning that produced it was half the picture.** The arithmetic *is* right —
the reserve clears the occlusion by ≥40dp for every footer height. What it does not say is that
`max(248, H + 28 + 40)` means the **floor wins whenever the footer is short**, and it keeps winning
while the keyboard is lifted.

On the email-auth code screens the footer measures ~72dp, so `248 − 28 − 72 = 148dp` of canvas exists
by construction, and `centerBlock`'s symmetric `marginTop:'auto' / marginBottom:'auto'` splits the
surplus for ~87dp more. ≈235dp of dead air on a ~645dp visible canvas — Tiago photographed it as
*"a huge space when keyboard are open."* The floor's own comment names its real job: a **first-frame
guard**, for before `onLayout` has reported anything.

Fixed by suppressing the floor while lifted (kept for `measured === 0`) and flipping the column's
gravity to bottom while lifted — with the keyboard up, eye and thumb are both at the bottom, so the
field belongs beside the keys and the surplus belongs under the heading. Commits `c18dd605`,
`762daa54`, `f6b1b6b0`, `89f56fc1`.

**The keyboard cushion was *not* double-counted**, though it looks like it: `PairedFooter` takes it as
screen-relative `bottom`, outside the SafeAreaView; `ScreenScaffold` takes it as `marginBottom`,
inside. Both are correct because the window is not IME-resized (`edgeToEdgeEnabled`, targetSdk 35) —
RN emits the event but does not pad. The tell is that the commit button sits *just above* the keys; a
resized window would have floated it a full keyboard-height higher.

**`HeadEdgeFalloff` — the falloff grammar now has a top edge.** The head band mirrors the shipped
`FooterEdgeFalloff` so no glyph is ever sheared by the viewport edge.

⚠️ **Corrected same day — 52dp did not do what this paragraph first claimed.** It read *"so text can
never be read through the back glyph"*, at `onboardingHeadFalloff = 52`. That was false in strength,
not in principle: a single ramp from full canvas at `y=0` to zero alpha at `y=52` expires **at the
chrome row's own bottom edge**, so at the back glyph's vertical centre (~`y=30`) coverage is only
~42% and text behind it stays ~58% legible. Tiago photographed exactly that — the "E" of *Email*
showing through the chevron. The band was applied and correctly anchored; the ramp was simply too
weak, and no scroll offset made it worse (at offset 0 the heading starts at `topInset` 56, below the
chrome row's `[8, 52]`, so there is nothing to cover there). Now two tokens:
`onboardingHeadChrome = 52` (held at **full** canvas) and `onboardingHeadFalloff = 52 + spacing[5]`
(72), with a three-stop gradient solid to `52/72` then fading. `63e62e56`. Opacity
is driven by **scroll offset, not a timer** — nothing to ease, nothing to freeze for reduced motion,
invisible at rest. Same `expo-linear-gradient` constraint as the footer band: **never
`react-native-svg`**, which drops alpha from `stopColor`. It lives in `ScreenScaffold` because a shear
is a scaffold property, not a screen's.

**Also landed:** `sizes.field.codeMeasure = 240`; `CodeField` gained a real label and six resting
placeholder dots (digit-cell boxes were rejected — *boxes are containers*, and sections separate by
breathing room). Spec: `.claude/design/email-auth-keyboard-fixes-2026-09-18.md`.

⚠️ **Two open items, verified on an emulator and not yet ruled.** (1) The six-dot placeholder parks
the Android caret at the **right edge of the rule while the field is empty and focused** — measured
552px centred with no placeholder or a one-character one, 852px with six. It is the exact state a
person lands in after a rejected code. The fix is a mechanism change (drop `placeholder`, render the
dots as a sibling `Text` behind the input), so it is the designer's call. (2) **Pre-existing, not
caused by this pass:** a screen that *mounts while the keyboard is already open* gets `cushion === 0`,
so the footer never lifts and the commit button sits behind the keys — `useKeyboardHeight` listens only
for `keyboardDidShow`/`Hide` and carries no initial value.

### The lifted footer holds the commit, and nothing it can spare (owner ruling, 2026-09-18)

`PairedFooter` lifts its **entire** children block as one unit and reports that whole block through
`onFooterLayout` → `FooterLayoutContext` → `resolveFooterReserve`. On `SignIn` the block was
`CommitButton` + a `create an account` `QuietAction` + `TermsLine` ≈ **184dp**, so the content column
surrendered ~112dp to reserve room for two things that have no business above the keyboard. The
post-password-reset message was squeezed to the single fragment *"set."* at the top edge.

**This is why the reserve-floor fix above did nothing for `SignIn`:** the 248 floor was never binding
there, because the measured footer already exceeded it. Same screen family, two unrelated causes.

**Rule:** while `cushion > 0`, only the commit control belongs in the lifted footer. Measured height
drops ~184 → ~72dp, reserve 252 → 140. At rest the composition is exactly what it was.
`onFooterLayout` must wrap **exactly what renders** — a measurement that disagrees with the render is
the original bug with new numbers.

This **overrules** the spec's own rejection of *"hiding `create an account` or the terms line while
typing"*. Tiago ruled it on a device; the legal half is settled separately and narrowly —
see [[Legal & Privacy]]. `TermsLine` gained `compact` (drops its `marginTop: spacing[5]`), and
`showLegalLine: boolean` became `legalLine: 'none' | 'courtesy' | 'disclosure'`.

### An edge band wears the atmosphere's colour at *its own* end of the screen (2026-09-18)

Tiago, on a device: *"the top of the page is showing a dark gradient that makes a weird effect with
the status bar."* The geometry was right and the **colour was wrong**.

`OnboardingAtmosphere` paints a full-screen gradient — `atmosphere.evening.a` (`#2a1f15`, warm) at the
top through to `background.base` (`#0f1519`, cold) at the bottom. `HeadEdgeFalloff` was painted
`th.canvas` = `#0f1519`: the atmosphere's colour at the **bottom** of the screen. Correct for
`FooterEdgeFalloff`, which it was copied from; wrong at the head, where it laid a cold slab over warm
ground starting exactly at `insets.top`. Measured on device, column x=20, before:

```
y=132  (39,30,21)   warm atmosphere
y=144  (15,21,25)   hard jump — #0f1519, on the status bar's lower edge
       (15,21,25)   flat for 50dp (the chrome row held at full canvas)
y=288  (21,23,23)   the 20dp fade rejoining
```

ΔR of 24 plus a warm→cold hue flip. Fix: one prop — `color={th.canvasGradient}` — Δ3, no seam.
Geometry untouched, so the chevron occlusion still holds. `43811559`.

**Rule: a falloff band is the ink the screen already has at that edge.** Before reusing an edge
component at the opposite edge, check which end of the atmosphere its colour token names. `canvas` is
the bottom; `canvasGradient` is the top. Light mode inherits — its atmosphere is
`[canvasGradient, canvas]` at `[0, 0.65]` — though no email-auth screen uses light mode today.

**The clearance is now per-state.** `resolve-footer-clearance.ts`:
`keyboardLift > 0 ? onboardingFooterClearanceLifted (spacing[2], 8) : onboardingFooterClearance
(spacing[10], 40)`. Both `resolveFooterReserve` and `resolveScrollOcclusion` read it, so the invariant
*the scroll viewport ends exactly at the footer's top edge* still holds — previously each hardcoded 40
independently. Measured gap on `SignIn` with the keyboard up: **60dp → 29dp**. Every resting
composition still uses 40, and `extraReserve` has exactly one caller (`email-auth-screen.tsx`), so no
onboarding wizard screen can reach the lifted branch.

**`auth.email.signin.sub` is deleted** in all three locales (owner: *"the message 'with the address and
password…' is not needed"*). It was also the culprit behind the sheared `set.` at the top edge — that
fragment was the subhead's second line, **not** the `justReset` ack, which is a separate block in the
column and still renders. With it gone, `SignIn` no longer overflows on a 914dp viewport at 100% or
200%, so the head band is not drawn there at all — the band had to be reproduced on `Create`.

⚠️ **Screen-size dependent:** on a shorter device, at a larger font scale, or with the reset-ack or
pending-confirmation block present, `SignIn` may still scroll and the band will appear — correctly
coloured now. Verified on `emulator-5554` (1080×2400 @420dpi) only; not on hardware, not on iOS.
