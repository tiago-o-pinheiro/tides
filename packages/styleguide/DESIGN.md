# Tides design system (DS v9)

This file is the canonical design source for Tides. It describes the code that ships, not a plan.

- Tokens live in `packages/styleguide/src`. Reusable components live in `packages/ui/src/components`. App widgets live in `apps/mobile/src`.
- Where this file and the code disagree, the code is right and this file is fixed in the same change.
- Where this file and older prose disagree (`.claude/context/philosophy.md`, `.claude/agents/designer.md`, the DS artifact), this file is right.
- Every token table below sits between a `<!-- tokens:NAME:start -->` and `<!-- tokens:NAME:end -->` pair. A generator fills those tables from `@tides/styleguide`, and a test fails when they drift. Do not edit a table by hand. Edit the token.

Last full pass: 2026-11-13, branch `claude/design-audit`.

---

## 1. Principles

Tides is a private mood journal. A person writes what they carry, Tides gives back a reading that connects it to their other days, and their days are remembered. The design has one job: make that clear, and keep it calm.

### The three pillars

**I. Slow UX.** One focus per screen. Few choices at a time. No streaks, no progress bars, no urgency, no "you haven't written today". Nothing in the interface suggests the person is doing it wrong.

**II. Grouping makes meaning.** The mind groups what is close, alike, or inside the same region. So related content goes together inside a visible container, and unrelated content sits clearly apart. The older rule, "separate by space alone, never by containers", is retired (2026-10-20). Space still matters inside a group and between groups, but it does not replace structure. Containers stay quiet: warm fills, soft radii, a light top edge. Never a hard border, never a heavy shadow.

**III. Mediterranean warmth.** The palette comes from a place: warm stone, weathered sage, the dark of a clear night. Colour is spread 60 / 30 / 10: canvas, surfaces, one accent. Two typefaces carry two registers. Cormorant Garamond carries what is felt. DM Sans carries what is done.

### Familiar and clear (2026-11-03)

Where a singular form and a familiar form conflict on something the eye must parse, the familiar form wins. That covers type, buttons, labels, navigation and icons. The calm stays in the pace, the palette and the motion.

The test for every surface: would someone who has never seen Tides know in three seconds what this screen is for and where to tap?

### Rules that never move

- **Today never scrolls.** Today is one fixed viewport. Variable text is clamped, and large text is held by font-scale ceilings. A scroll container on Today is a regression.
- **Popups never scroll whole.** The chrome of a popup is fixed. If the text is longer than the space, only the text body scrolls, and its lines lose opacity as they reach the edge. Never a gradient overlay, never a hard cut.
- **The ORB on Today is locked.** It is the one moon in view.
- **One sustained accent.** Sage is the only accent, and one sustained sage per screen.
- **No red error banners, no green success marks, no gold.** Errors are a soft sentence in place.
- **No engagement tricks.** No streaks, counters, meters, badges, comparisons, or anything whose pull is fear of loss.

---

## 2. Type

The type table is called v9 in code (`apps/mobile/src/common/lib/type-floor.spec.ts`). That spec holds two closed lists: the set of tokens, and the set of italic tokens. Adding a token or an italic fails the suite until this file and the spec agree.

### Roles

<!-- tokens:type-roles:start -->
| Role | Family | Weight | Size / line height | Style | Letter spacing | Transform |
|---|---|---|---|---|---|---|
| `display` | Cormorant Garamond | 400 | `36 / 44` | upright | `-0.36` | `none` |
| `title1` | Cormorant Garamond | 500 | `32 / 38` | upright | `-0.32` | `none` |
| `title2` | Cormorant Garamond | 500 | `28 / 34` | upright | `-0.28` | `none` |
| `title3` | Cormorant Garamond | 500 | `22 / 28` | upright | `0` | `none` |
| `title4` | Cormorant Garamond | 500 | `20 / 26` | upright | `0` | `none` |
| `reading` | Cormorant Garamond | 400 | `20 / 30` | upright | `0` | `none` |
| `readingSmall` | Cormorant Garamond | 400 | `17 / 26` | upright | `0` | `none` |
| `voice` | Cormorant Garamond | 400 | `20 / 30` | italic | `0` | `none` |
| `voiceSmall` | Cormorant Garamond | 400 | `18 / 26` | italic | `0` | `none` |
| `moodWord` | Cormorant Garamond | 400 | `34 / 40` | italic | `-0.34` | `none` |
| `dayMoodWord` | Cormorant Garamond | 400 | `24 / 30` | italic | `0` | `none` |
| `journeyMoodWord` | Cormorant Garamond | 400 | `17 / 22` | italic | `0` | `none` |
| `body` | DM Sans | 400 | `16 / 24` | upright | `0` | `none` |
| `bodySmall` | DM Sans | 400 | `14 / 20` | upright | `0` | `none` |
| `label` | DM Sans | 400 | `13 / 18` | upright | `0` | `none` |
| `eyebrow` | DM Sans | 500 | `13 / 18` | upright | `0` | `none` |
| `eyebrowDate` | DM Sans | 500 | `13 / 18` | upright | `1.2` | `uppercase` |
| `action` | DM Sans | 500 | `15 / 20` | upright | `0` | `none` |
| `tabLabel` | DM Sans | 500 | `14 / 20` | upright | `0` | `none` |
| `tabLabelActive` | DM Sans | 700 | `14 / 20` | upright | `0` | `none` |
| `fieldInput` | DM Sans | 400 | `17 / 22` | upright | `0` | `none` |
<!-- tokens:type-roles:end -->

What each role is for:

| Role | Use |
|---|---|
| `display` | The greeting on Today and the question in the composer. |
| `title1` | A screen title: Journal, Echoes. One line. |
| `title2` | A page title or a sheet heading. |
| `title3` | A box title, a section title, an empty-state title. |
| `title4` | A title inside a plate or a row. |
| `reading`, `readingSmall` | Long text to read: the person's entry, a finding, a quote, legal clauses. Roman. |
| `voice`, `voiceSmall` | Tides speaking to the person in a short line. Italic. |
| `moodWord`, `dayMoodWord`, `journeyMoodWord` | The mood word the person chose, at three sizes. Italic. |
| `body` | A DM Sans sentence that can wrap. |
| `bodySmall` | One line of value or metadata. |
| `label` | Metadata, captions and fine print, three lines at most. |
| `eyebrow` | A small heading above something. Sentence case, no tracking. |
| `eyebrowDate` | A date. The only tracked capitals in the app. |
| `action` | Anything you tap that is text: buttons, chips, text actions. |
| `tabLabel`, `tabLabelActive` | The navbar. |
| `fieldInput` | Text typed into a field. |

### Named exceptions

These are not roles. Each exists for one place and is not reused.

<!-- tokens:type-exceptions:start -->
| Name | Family | Weight | Size / line height | Style |
|---|---|---|---|---|
| `dialWord` | Cormorant Garamond | 400 | `40 / 48` | italic |
| `dialPrompt` | Cormorant Garamond | 400 | `17 / 22` | italic |
| `skyNoteCompact` | Cormorant Garamond | 400 | `14 / 19` | italic |
| `intensityLabel` | Cormorant Garamond | 400 | `14 / 20` | italic |
| `codeEntry` | DM Sans | 400 | `30 / 40` | upright |
| `settingsNumeral` | DM Sans | 400 | `34 / 42` | upright |
| `settingsBigValue` | DM Sans | 400 | `22 / 30` | upright |
| `cardEllipsis` | DM Sans | 400 | `18 / 18` | upright |
| `onbWordmark` | Cormorant Garamond | 400 | `30 / 36` | upright |
| `onbWordmarkHero` | Cormorant Garamond | 400 | `40 / 46` | upright |
| `signinBrand` | Cormorant Garamond | 400 | `26 / 32` | upright |
| `signinPromise` | Cormorant Garamond | 500 | `34 / 40` | upright |
| `paywallPromise` | Cormorant Garamond | 300 | `28 / 38` | italic |
| `paywallPrice` | DM Sans | 500 | `17 / 22` | upright |
| `onbGhost` | DM Sans | 400 | `14 / 20` | upright |
<!-- tokens:type-exceptions:end -->

- `dialWord`, `dialPrompt`: the Today dial. Locked.
- `skyNoteCompact`, `intensityLabel`: the only Cormorant below the floor. Allowed only on Today's compact day line and on the unchosen words of the check-in scale.
- `codeEntry`, `settingsNumeral`, `settingsBigValue`, `cardEllipsis`: numerals and a glyph.
- `onbWordmark`, `onbWordmarkHero`, `signinBrand`, `signinPromise`: the wordmark and the sign-in line.
- `paywallPromise`, `paywallPrice`, `onbGhost`: dormant with Tides+. Not polished, not reused.

### Rules

1. **Floor.** No text is smaller than 13 px. Cormorant is never smaller than 17 px, apart from the two exceptions above.
2. **Italic has two jobs.** The voice of Tides, and the mood word. "The voice of Tides" means a short line where Tides speaks to the person: the lead line of a reading, a wait line, a saved line, the settled line on Today. Titles, buttons, chips, findings and the person's own text are roman.
3. **Cormorant for what is felt, DM Sans for what is done.** A label that Tides made (a theme, a person, a place) is done, not felt, so it is DM Sans.
4. **Weights as they render.** Cormorant 400 and 500. DM Sans 400, 500 and 700. The family key `secondarySemiBold` loads DM Sans Bold 700; it is used only for the active tab. Never bold Cormorant past 500. For more emphasis, go up a size before going up a weight.
5. **Weight 300 is retired from live surfaces.** The one remaining consumer is the dormant `paywallPromise`.
6. **Sentence case everywhere.** Eyebrows are sentence case with no tracking. Tracked capitals are for dates only, in one format: `TUE 3 NOV`.
7. **Tracking.** Cormorant at 28 px or more tracks −0.01em. Nothing else is tracked, apart from `eyebrowDate` and the named exceptions.
8. **Running text.** A DM Sans sentence that can wrap is `body`. `bodySmall` is for a single line. `label` is for metadata.
7. **No tabular figures.** No bundled DM Sans weight has them. `fontVariant: tabular-nums` stays on date and numeral tokens for a future font build. Width budgets must not rely on it.

### Text size from the system (Dynamic Type)

The app's responsive axis is the person's text size, not breakpoints. Every `Text` carries a ceiling from `sizes.fontScaleCeiling`.

<!-- tokens:font-scale-ceilings:start -->
| Name | Multiplier |
|---|---|
| `sizes.fontScaleCeiling.eyebrow` | `1.6` |
| `sizes.fontScaleCeiling.chrome` | `1.6` |
| `sizes.fontScaleCeiling.fixed` | `1.3` |
| `sizes.fontScaleCeiling.display` | `1.3` |
| `sizes.fontScaleCeiling.title` | `1.6` |
| `sizes.fontScaleCeiling.body` | `2` |
| `sizes.fontScaleCeiling.instrument` | `1.1` |
| `sizes.fontScaleCeiling.todayGreeting` | `1.3` |
| `sizes.button.labelFontScaleCeiling` | `1.3` |
| `sizes.tabBar.labelFontScaleCeiling` | `1.3` |
<!-- tokens:font-scale-ceilings:end -->

- `body` text may double. Titles stop at 1.6. `display` stops at 1.3.
- `eyebrow` and `chrome` are 1.6 on pages that scroll.
- **`fixed` (1.3)** is the ceiling for small text on a surface that cannot scroll: everything on Today, fixed top bars, the composer chrome, popup chrome and the navbar.
- A button label stops at 1.3 everywhere.
- Android applies the ceiling to the font size but not to the line height. Any text whose ceiling is below 2.0 and whose height matters uses `cappedLineHeight` (`packages/styleguide/src/font-scale.ts`) or the app hook `useCappedLineHeight`.
- Every new surface with text is checked at 200% text size, on a 320 dp wide screen.

---

## 3. Colour

Two schemes ship in the app: dark (the default) and light. They are designed together, not inverted. The values are in `packages/styleguide/src/palette.ts` (`darkColors`, `lightColors`).

### The 60 / 30 / 10 rule

- **60, the canvas.** `background.base` plus the atmosphere of the hour. Never decorated.
- **30, surfaces and their text.** The ladder below.
- **10, sage.** One sustained sage per screen.

<!-- tokens:canvas:start -->
| Token | Dark | Light |
|---|---|---|
| `background.base` | `#0f1519` | `#F2F1EF` |
| `background.gradientStart` | `#182127` | `#E4E6E2` |
| `atmosphere.morning.a` | `#1a2230` | `#E4E6E2` |
| `atmosphere.morning.b` | `#0f1519` | `#F2F1EF` |
| `atmosphere.noon.a` | `#1f1d18` | `#F4F0E8` |
| `atmosphere.noon.b` | `#0f1519` | `#F2F1EF` |
| `atmosphere.evening.a` | `#2a1f15` | `#EBE3D9` |
| `atmosphere.evening.b` | `#0f1519` | `#F2F1EF` |
| `atmosphere.eveningFade` | `rgba(42,31,21,0)` | `rgba(235,227,217,0)` |
| `atmosphere.night.a` | `#181a26` | `#E2E5E6` |
| `atmosphere.night.b` | `#0f1519` | `#F2F1EF` |
<!-- tokens:canvas:end -->

The dark canvas is `#0f1519`. Older prose gives other hex values; they are not in the code.

### Text

<!-- tokens:text:start -->
| Token | Dark | Light |
|---|---|---|
| `text.primary` | `#ece8df` | `#332C24` |
| `text.onImage` | `#ece8df` | `#ece8df` |
| `text.secondary` | `rgba(236,232,223,0.74)` | `#5B554E` |
| `text.tertiary` | `rgba(236,232,223,0.58)` | `#5B554E` |
| `text.placeholder` | `rgba(236,232,223,0.32)` | `#6A645D` |
| `text.measure` | `rgba(236,232,223,0.86)` | `#453D35` |
| `text.tertiaryOnSurface` | `rgba(236,232,223,0.66)` | `#5B554E` |
<!-- tokens:text:end -->

- Text uses `text.primary`, `text.secondary` or `text.tertiary`. On a plate, small metadata uses `text.tertiaryOnSurface`.
- `text.tertiary` is the contrast floor. It is the dimmest ink that still passes 4.5:1 on the canvas and on every atmosphere. Do not go under it.
- `text.placeholder` is only for the hint in an empty field.
- `text.onImage` is for text and glyphs drawn over a cover image.

### The surface ladder

Six steps. A new surface picks a step. It does not invent a fill.

<!-- tokens:surfaces:start -->
| Step | Token | Dark | Light |
|---|---|---|---|
| canvas | `background.base` | `#0f1519` | `#F2F1EF` |
| band | `band.night` | `#1c2031` | `#E2E5E6` |
| plate | `surface.card` | `rgba(250,245,237,0.07)` | `rgba(255,253,248,0.78)` |
| plate edge | `surface.edge` | `rgba(236,232,223,0.10)` | `rgba(255,255,255,0)` |
| raised | `surface.raised` | `rgba(250,245,237,0.10)` | `rgba(255,253,248,0.96)` |
| well | `surface.well` | `rgba(8,12,18,0.28)` | `rgba(51,44,36,0.04)` |
| sheet | `material.sheetGlass` | `rgba(250,245,237,0.06)` | `rgba(251,248,242,0.72)` |
| control | `surface.chip` | `rgba(236,232,223,0.07)` | `rgba(51,44,36,0.06)` |
| control | `surface.chipOpen` | `rgba(138,154,145,0.16)` | `rgba(138,154,145,0.16)` |
| control | `surface.button` | `rgba(236,232,223,0.12)` | `rgba(51,44,36,0.07)` |
| control | `surface.buttonEdge` | `rgba(236,232,223,0.14)` | `rgba(255,255,255,0)` |
| control | `surface.buttonOnImage` | `rgba(15,21,25,0.56)` | `rgba(15,21,25,0.56)` |
| control | `surface.buttonFloating` | `#323739` | `#FBF8F2` |
| control | `surface.divider` | `rgba(236,232,223,0.08)` | `rgba(51,44,36,0.10)` |
<!-- tokens:surfaces:end -->

| Step | Token | Rule |
|---|---|---|
| canvas | `background.base` | The screen. Sage sits here, not on plates. |
| band | `band.night` | A full-width strip that sets a stretch of time apart. No radius. |
| plate | `surface.card` | The default box. Radius `radius['2xl']`, padding `layout.group.pad`. In dark it separates by its fill and a 1 px top edge (`surface.edge`). In light it separates by its shadow (`elevationBy.light.card`). |
| raised | `surface.raised` | The figure of the screen. At most one per screen. |
| well | `surface.well` | Only inside a plate: an input or a quoted block. Carved, never lifted. |
| sheet | `material.sheetGlass` over blur | Sheets and popups. |

Control fills are not steps: `surface.chip`, `surface.chipOpen`, `surface.button`, `surface.buttonEdge`, `surface.buttonOnImage`, `surface.buttonFloating`, `surface.divider`.

Never a plate inside a plate. Never a section painted with nothing in it.

### Ink roles

Five roles for marks that are not text.

<!-- tokens:ink:start -->
| Token | Dark | Light |
|---|---|---|
| `ink.wash` | `rgba(236,232,223,0.06)` | `rgba(51,44,36,0.05)` |
| `ink.hairline` | `rgba(236,232,223,0.12)` | `rgba(51,44,36,0.14)` |
| `ink.rule` | `rgba(236,232,223,0.22)` | `rgba(51,44,36,0.30)` |
| `ink.faint` | `rgba(236,232,223,0.34)` | `rgba(51,44,36,0.54)` |
| `destructive.inkMuted` | `rgba(231,201,201,0.82)` | `#8C5458` |
<!-- tokens:ink:end -->

| Role | Use |
|---|---|
| `ink.wash` | Quiet fills: list grounds, a disabled channel, a disabled secondary button. |
| `ink.hairline` | 1 px separators and field underlines at rest. |
| `ink.rule` | Stronger lines: the sheet grabber, value underlines, top edges, the bars of a skeleton. |
| `ink.faint` | Marks only: the pressed underline of a text action, a disabled knob. |
| `destructive.inkMuted` | The label and chevron of a destructive row at rest. |

**Text never uses an ink role.** Text uses a `text.*` token. A mark that is the only sign a row can be tapped (the chevron) uses `text.tertiary`, because it has to be seen.

No raw hex and no literal alpha in a component. If a value is missing, add a token.

### Sage

<!-- tokens:sage:start -->
| Token | Dark | Light |
|---|---|---|
| `sage.hue` | `#8a9a91` | `#8A9A91` |
| `sage.ink` | `rgba(138,154,145,0.85)` | `#4B6657` |
| `sage.emph` | `rgba(138,154,145,0.34)` | `rgba(138,154,145,0.34)` |
| `sage.soft` | `rgba(138,154,145,0.16)` | `rgba(138,154,145,0.16)` |
| `sage.press` | `rgba(138,154,145,0.46)` | `rgba(138,154,145,0.46)` |
| `sage.sending` | `rgba(138,154,145,0.62)` | `rgba(138,154,145,0.62)` |
<!-- tokens:sage:end -->

- **Sustained sage never goes above 0.34 alpha** (`sage.emph`). That covers anything that holds its place while nobody is touching it: a button at rest, the active tab bar, an open chip.
- `sage.ink` is the text and focus-ring form of sage. One anchor per screen at most.
- **The press ladder** is the only place sage rises above 0.34, and only for a moment:

| State | Token | Nature |
|---|---|---|
| disabled | `sage.soft` | sustained |
| rest | `sage.emph` | sustained, the ceiling |
| pressed | `sage.press` | only under the finger |
| sending | `sage.sending` | only while a save is in flight |

Press wins over sending. No static surface sits at the press or sending value.

### Mood colour

<!-- tokens:mood:start -->
| Mood | Mark dark | Mark light | Ink dark | Ink light | Orb core dark | Orb core light |
|---|---|---|---|---|---|---|
| `tide` | `rgba(168, 122, 92, 0.65)` | `rgba(168, 122, 92, 0.65)` | `#e7d5c6` | `#76513E` | `#b07d57` | `#CBA58A` |
| `low` | `rgba(120,135,150, 0.60)` | `rgba(120,135,150, 0.60)` | `#dad8de` | `#555E68` | `#7b8a9a` | `#AEBFC8` |
| `neutral` | `rgba(170,180,190, 0.55)` | `rgba(170,180,190, 0.55)` | `#dededb` | `#5B554E` | `#a8b1b9` | `#C3CDCF` |
| `good` | `rgba( 90,150,130, 0.60)` | `rgba( 90,150,130, 0.60)` | `#d6dfd9` | `#3F6454` | `#7da691` | `#A8C6B1` |
| `great` | `rgba(170,150, 80, 0.65)` | `rgba(170,150, 80, 0.65)` | `#e3dac9` | `#715B31` | `#caa45e` | `#DDC186` |
<!-- tokens:mood:end -->

- **`colors.mood` is live.** It has six consumers: the entry card, the atmosphere background, the atmosphere mood tint, the dream word row, the day card and the day dots. It is not dead code.
- The mood comes from the word the person chose. Tides never colours by a mood it inferred.
- Mood is a mark, not a ground: dots, nodes and a tint in the atmosphere. Never a plate filled with a mood colour. `journey.moodInk.*` colours the mood word as text.

### Destructive

There is no red. A destructive row uses `destructive.inkMuted` at rest and `destructive.ink` when armed, on `destructive.soft` or `destructive.emph`. A destructive commit is a hold gesture, not a button.

---

## 4. Space, radius, elevation

<!-- tokens:spacing:start -->
| Token | Value |
|---|---|
| `spacing[1]` | `4` |
| `spacing[2]` | `8` |
| `spacing[3]` | `12` |
| `spacing[4]` | `16` |
| `spacing[5]` | `20` |
| `spacing[6]` | `24` |
| `spacing[7]` | `28` |
| `spacing[8]` | `32` |
| `spacing[9]` | `36` |
| `spacing[10]` | `40` |
| `spacing[11]` | `44` |
| `spacing[12]` | `48` |
| `spacing[13]` | `56` |
| `spacing[14]` | `64` |
| `layout.group.pad` | `20` |
| `layout.group.padRaised` | `24` |
| `layout.group.inner` | `8` |
| `layout.group.part` | `16` |
| `layout.group.cardGap` | `12` |
| `layout.group.section` | `48` |
| `layout.screenGutter` | `24` |
<!-- tokens:spacing:end -->

- 4 pt scale. Screen gutter is `layout.screenGutter`.
- Inside a group the gap is at most half the gap between groups: `layout.group.inner` between lines of one thing, `layout.group.part` between parts, `layout.group.cardGap` between plates, `layout.group.section` between sections.
- Touch targets are 44 pt at least (`sizes.touchTarget.min`). A row in a group is `sizes.plateRow.minHeight`.

<!-- tokens:radius:start -->
| Token | Value |
|---|---|
| `radius['xs']` | `2` |
| `radius['sm']` | `8` |
| `radius['md']` | `10` |
| `radius['lg']` | `12` |
| `radius['xl']` | `16` |
| `radius['2xl']` | `20` |
| `radius['full']` | `9999` |
<!-- tokens:radius:end -->

Chip `md`, well `lg`, button `xl`, plate `2xl`, dots and discs `full`. A chip is a soft rectangle, never a pill.

<!-- tokens:elevation:start -->
| Level | Dark | Light |
|---|---|---|
| `card` | `none` | `0 1px 2px rgba(59,49,38,0.05), 0 6px 18px rgba(59,49,38,0.05)` |
| `raised` | `none` | `0 2px 4px rgba(59,49,38,0.05), 0 12px 28px rgba(59,49,38,0.07)` |
<!-- tokens:elevation:end -->

Dark casts no shadow. Blur goes only where something passes underneath: sheets, popups, the navbar veil.

---

## 5. Components

Build a screen from `@tides/ui` first. Search its exports (`packages/ui/src/index.ts`) before making anything new.

<!-- tokens:sizes-controls:start -->
| Token path | Value |
|---|---|
| `sizes.touchTarget.min` | `44` |
| `sizes.touchTarget.comfortable` | `48` |
| `sizes.rowChevron` | `14` |
| `sizes.openMark.diameter` | `32` |
| `sizes.openMark.glyph` | `16` |
| `sizes.labelChip.height` | `32` |
| `sizes.labelChip.hitSlopVertical` | `6` |
| `sizes.labelChip.hitSlopHorizontal` | `6` |
| `sizes.labelChip.paddingHorizontal` | `12` |
| `sizes.labelChip.glyph` | `14` |
| `sizes.miniLabel.glyph` | `12` |
| `sizes.miniLabel.gap` | `12` |
| `sizes.boxHeader.glyph` | `20` |
| `sizes.boxHeader.mark` | `28` |
| `sizes.plateRow.minHeight` | `56` |
| `sizes.composer.topBar` | `44` |
| `sizes.chrome.glyph` | `20` |
| `sizes.chrome.pillMaxWidth` | `60%` |
| `sizes.skeleton.barShare` | `0.4` |
| `sizes.skeleton.proseWidths` | `100%, 94%, 98%` |
| `sizes.skeleton.lastLineWidth` | `62%` |
| `sizes.skeleton.titleWidth` | `70%` |
| `sizes.skeleton.dateWidth` | `38%` |
| `sizes.skeleton.moodWidth` | `45%` |
| `sizes.skeleton.readingLines` | `3` |
| `sizes.skeleton.pageLines` | `4` |
| `sizes.skeleton.dreamLines` | `5` |
<!-- tokens:sizes-controls:end -->

### Button

`packages/ui/src/components/button`. It replaced `CommitButton`.

```ts
type ButtonProps = {
  label: string
  onPress: () => void
  variant?: 'primary' | 'secondary'   // default 'primary'
  size?: 'standard' | 'compact'       // default 'standard'
  leadingGlyph?: ReactNode
  trailingGlyph?: ReactNode
  disabled?: boolean
  loading?: boolean
  selected?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
  testID?: string
}
```

- **primary**: the one commit of a screen or sheet. At most one per screen.
- **secondary**: the other choice beside a primary, or a next step that is not a commit.
- **compact** is a size, not a third look. It is the 44 pt button inside a box or a row ("Read the letter").
- A dismiss or an undo is a `QuietAction`. A destructive commit is the hold gesture.

<!-- tokens:sizes-button:start -->
| Key | Value |
|---|---|
| `height.hero` | `56` |
| `height.standard` | `52` |
| `compactHeight` | `44` |
| `compactGlyph` | `18` |
| `minLabelFontSize` | `13` |
| `pillPaddingHorizontal` | `28` |
| `pillPaddingVertical` | `12` |
| `labelFontScaleCeiling` | `1.3` |
| `chipPaddingHorizontal` | `22` |
| `chipPaddingVertical` | `12` |
| `rowGap` | `10` |
| `dot` | `6` |
| `focusRingWidth` | `2` |
| `focusRingGap` | `2` |
<!-- tokens:sizes-button:end -->

Geometry: standard is a 52 pt minimum height with the pill paddings. Compact is exactly 44 pt high with `spacing[4]` at the sides and one line. Both use `radius.xl`. The label is `action` with the button ceiling. Where the label has a line limit (compact, or inside a pair) it may shrink to fit, never below 13 px.

State matrix:

| State | primary fill | secondary fill | Label ink | Other |
|---|---|---|---|---|
| rest | `sage.emph` | `surface.button` | `text.primary` | |
| pressed | `sage.press` | `material.quietWashPress` | `text.primary` | Scale to `pressScale.default` over `duration.fast`; fill over `duration.normal`; `easing.gentle`. |
| sending (`loading`) | `sage.sending` | `sage.sending` | `text.primary` | A breathing dot before the label, 8 pt gap. `accessibilityState.busy`. Presses are ignored. |
| disabled | `sage.soft` | `ink.wash` | `text.tertiary` | No press feedback, no haptic. |
| selected | as primary rest | as primary rest | `text.primary` | `accessibilityState.selected`. Crossfades over `duration.gentle`. |
| keyboard focus | rest fill | rest fill | `text.primary` | A 2 pt ring in `sage.ink`, 2 pt outside the shell. Touch never shows it. |

- The label ink is the same in both variants. Hierarchy comes from the fill.
- A Light haptic fires with the press that commits. A disabled or sending button gives none.
- Under Reduce Motion the scale is skipped, fills change at once, and the dot is still.
- **A pair of choices** (`ChoicePair`, `apps/mobile/src/common/widgets/choice-pair`) stacks two buttons at the same height through `ButtonPairContext`. Where the pair is a consent or a keep-or-discard choice, both buttons are secondary, so they look equal. Tides does not weight a consent answer.
- `buttonShell` is exported for the few places that draw the same shell around something else.

### QuietAction

A text action: `action` type, no fill, no border. On press a 1 px underline fades in under the label over `duration.normal`. Tones: `secondary` (default), `tertiary`, `sage`. On a plate the tertiary tone uses `text.tertiaryOnSurface`. Scales: `default`, `chrome` (one line, for bars) and `whisper`. Use it for dismiss, undo, "not now", and navigation that is not a commit. It is roman DM Sans, not an italic link.

### RowChevron and OpenMark (the arrow rule)

Three cases, one rule each.

1. **A row inside a box gets a `RowChevron`.** A small chevron at the right edge in `text.tertiary`. The whole row is the target and shows the press wash. Used by Settings rows, the Echoes theme rows, the sky reading row, the natal row and the essay rows.
2. **A plate that is one door gets an `OpenMark`.** A 32 pt disc with an arrow. At most one per plate. Used by the resurfaced day in the Journal ("A year ago today") and the reading-voice card in Echoes.
3. **A list of cards of the same kind gets no arrow.** The day cards in the Journal and the dream rows. A list of dated cards reads as tappable without help.

A box that leads to one piece of writing uses a compact `Button`, not an arrow.

Both marks are hidden from screen readers. The row or plate carries the role.

### BoxHeader

The header of a box: an optional glyph and a `title3` title on one row, then an optional `sub` line in `body` / `text.secondary`, full width. The subtitle says what is in the box and what a tap does. A box never renders its subtitle twice.

`SectionHeader` is the same idea on the canvas: an optional `eyebrow`, a title (`title3`, or `title1` for a page), and an optional `sub`.

### Plate, PlateGroup, PlateRow, Well

- `Plate`: the box. `variant="card"` or `"raised"`.
- `PlateGroup`: several things of one kind, one `PlateRow` each, divided by `surface.divider` with a left inset.
- `PlateRow`: a label in `body`, an optional sub line, an optional leading glyph, and either a trailing mark or a switch. `subRole="date"` draws the sub line as `eyebrowDate`. The date always sits under the label, at every text size.
- `Well`: a quoted block inside a plate, in `reading`, with its date in `eyebrowDate`.

### Labels: LabelChip and MiniLabel

Themes, people and places are labels Tides made from the person's own words. They are always DM Sans.

| | `LabelChip` (you can tap it) | `MiniLabel` (you cannot) |
|---|---|---|
| Type | `action` | `label` |
| Ink | `text.primary` | `text.secondary` |
| Glyph | one per kind (theme, person, place) | one per kind, smaller |
| Fill | `surface.chip`, `surface.chipOpen` when open | none |
| Hit area | 44 pt through `hitSlop` | none |

The weight tells the two apart: Medium is a control, Regular is information. A label that cannot be tapped is never drawn as a chip. The person's own word for a dream is not a label; it uses the mood-word role.

### IconButton

A 44 pt disc with one glyph: back, close, settings. Three fills. Plain, inside a fixed bar. `onImage`, over a cover. `floating`, over scrolling content: an opaque fill, so text never shows through the disc. When the fill changes, the disc, its top edge and its glyph ink crossfade over `duration.normal`.

### BackPill

The labelled back control: the back glyph and a one-line label in `action`, 44 pt high, fully rounded. Two fills, `onImage` and `floating`, the same as the disc's, and the same crossfade. The label names where back goes: Journal, Echoes, Today, or Back when the page was pushed on top of another. Its text ceiling is `fixed`.

### The floating disc

A page you read scrolls under its disc. A page you fill in keeps its bar.

On a reading page the scroll view fills the screen and the back or close control floats over the content at the top inset (`PageChromeRow`). Nothing solid is painted behind it or behind the status bar. At the top edge, lines lose alpha as they near the status bar (`ScrollEdgeMask` with `statusBarEdgeBand`), in every scheme. At rest the first line sits below the control.

The control is a `BackPill` where the page names where back goes (a reopened day, the sky page, a dream, a label's page), and an `IconButton` disc for a close and for pages with no label (the weekly letter, Natal, You, the Noticed review). No bare text floats over content.

Over a cover the control is `onImage`. It changes to `floating` one disc height before the cover's lower edge reaches it (`coverChromeGeometry` in `apps/mobile/src/modules/tides/lib/scroll-edge-bands.ts`). Its width does not change.

Reading pages: the day page, the weekly letter, Natal, You, the Noticed review, the sky page, a label's page, a dream. Task pages keep a fixed bar: the composer, the reply, Settings, the paywall, sign-in, onboarding.

### Navbar

Three text tabs: Today, Journal, Echoes. No icons. The label is `tabLabel`, and `tabLabelActive` when selected. A short bar in `sage.emph` sits under the active label. The veil under the bar is opaque canvas behind the labels.

### Empty states

`EmptyState`: an optional figure, a `title3` title, a `body` line, an optional action. One per screen. It says plainly what the screen will hold and how to start.

### Skeleton

`Skeleton`, `SkeletonLine`, `SkeletonText`, `SkeletonBlock`. Bars in `ink.rule` on the real line height of the text they stand for; a plate is the real `Plate`. The group breathes with the signature's breath (`opacity.wait`, `duration.breath`); it never sweeps. Static under Reduce Motion. A skeleton stands only for content on its way, and never appears on Today or in a popup.

### Popups and sheets

A popup is a fixed composition. Its figure, title, date and actions do not move. See "Rules that never move".

---

## 6. Motion

<!-- tokens:motion-duration:start -->
| Token | ms |
|---|---|
| `duration.instant` | `80` |
| `duration.fast` | `120` |
| `duration.normal` | `180` |
| `duration.gentle` | `220` |
| `duration.slow` | `260` |
| `duration.unfold` | `260` |
| `duration.background` | `320` |
| `duration.curtain` | `320` |
| `duration.breath` | `4500` |
| `duration.breathSkyDot` | `5000` |
| `duration.breathSkyDotStep` | `400` |
| `duration.expand` | `400` |
| `duration.echoDotCycle` | `6000` |
| `duration.overlayFade` | `280` |
| `duration.breeze` | `520` |
| `duration.stage` | `420` |
| `duration.holdCommit` | `1200` |
| `duration.holdIntent` | `200` |
| `duration.stepperRepeatStart` | `220` |
| `duration.stepperRepeatFloor` | `90` |
| `duration.stepperRepeatRamp` | `1200` |
| `duration.holdingDelay` | `700` |
| `duration.breathDot` | `800` |
| `duration.dailySettle` | `900` |
| `duration.arrivalHalo` | `420` |
| `duration.arrivalHaloDecay` | `900` |
| `duration.settingsToggleBreath` | `1400` |
| `duration.bloomIn` | `380` |
| `duration.bloomOut` | `520` |
| `duration.sweepPass` | `2380` |
| `duration.sweepDwell` | `1020` |
| `duration.waitSlow` | `8000` |
| `duration.waitLong` | `25000` |
| `duration.waitRest` | `120000` |
| `duration.arrivalRule` | `520` |
| `duration.arrivalLine` | `620` |
| `duration.arrivalCue` | `520` |
| `duration.orbYield` | `1500` |
| `duration.tabBar` | `220` |
| `duration.tabLabelInk` | `140` |
| `duration.essayDeclineHold` | `6000` |
| `duration.labelUndoHold` | `4000` |
| `duration.threadUndoHold` | `6000` |
<!-- tokens:motion-duration:end -->

<!-- tokens:motion-easing:start -->
| Token | Bezier control points |
|---|---|
| `easing.standard` | `0.2, 0.9, 0.25, 1` |
| `easing.gentle` | `0.22, 0.61, 0.36, 1` |
| `easing.exit` | `0.4, 0, 1, 1` |
| `easing.easeInOut` | `0.4, 0, 0.2, 1` |
| `easing.silk` | `0.22, 1, 0.36, 1` |
| `easing.glide` | `0.25, 0.46, 0.45, 0.94` |
| `easing.sweep` | `0.45, 0, 0.55, 1` |
<!-- tokens:motion-easing:end -->

<!-- tokens:motion-press:start -->
| Token | Value |
|---|---|
| `pressScale.default` | `0.97` |
| `pressScale.subtle` | `0.985` |
| `revealTranslateY` | `6` |
| `recede.opacity` | `0.55` |
| `recede.scale` | `0.985` |
| `stagger.list` | `60` |
| `delay.tick` | `100` |
| `delay.beat` | `120` |
| `delay.step` | `160` |
| `delay.block` | `200` |
| `delay.reveal` | `240` |
| `delay.settle` | `360` |
| `delay.ambient` | `600` |
| `delay.arrival.rule` | `0` |
| `delay.arrival.title` | `140` |
| `delay.arrival.lineBase` | `300` |
| `delay.arrival.lineStep` | `90` |
| `delay.arrival.cue` | `760` |
<!-- tokens:motion-press:end -->

- **Things arrive and settle by slowing down.** The working curve is `easing.gentle`. No spring, no bounce, no elastic, no overshoot.
- Two kinds of motion are not decelerations, on purpose: `easing.exit` for something leaving, and the sine-shaped loops of ambient breathing (`easing.sweep`, the breathing dot, the ORB).
- **Press.** Buttons and chips scale to `pressScale.default`; plates and rows to `pressScale.subtle` or a wash. `duration.fast` for the scale.
- **Haptics** are Light, and always paired with a visible change.
- **Reveal.** Content rises `revealTranslateY` and fades in.
- **Reduce Motion.** Decorative motion stops. State changes happen at once or as a short fade. A pressable shows a wash instead of a scale.
- Ambient loops in the app pause when their surface is covered or the app is in the background (`useAmbientMotion`). A loading dot in a button is not ambient: it lives only while a request is in flight.

---

## 7. Words

One noun for each thing, in the app, on the website and in the store.

| Thing | Noun | Never |
|---|---|---|
| What the person writes | **entry** | reflection, note, check-in |
| What Tides writes back about one entry | **reading** | reflection, insight, analysis |
| The piece Tides writes once a week | **letter** ("This week's letter") | weekly reflection, digest |
| The astrology text of the opt-in layer | **sky reading** | reading on its own |

- "Reflection" is retired as a noun. It used to mean three different things.
- Tides names itself a **private mood journal**. Use those words where Tides says what it is: the store title, the first caption, the website title and h1. After that, "journal" is enough. Never "mood tracker". The noun never stands alone: the claim beside it carries the reading ("...that connects your days").
- Voice: invitations, not commands. No exclamation marks, no emoji, no urgency, no guilt. Never a number that measures the person.
- Every visible string has a translation key in English, Spanish and Brazilian Portuguese.

---

## 8. Decisions

These are decisions, not gaps. Do not reopen them without Tiago.

1. **The website is dark-only.** No light variables in production, no `prefers-color-scheme` branch. The app has both schemes; the website does not.
2. **Never say "free"** on the website or in the store. Tides will be paid some day. The hard fact on the first screen is the three languages.
3. **The website and the store never mention astrology, the moon, planets or horoscopes.** The ORB may appear as a picture; it is described as mood.
4. **`colors.mood` is live** and must not be deleted.
5. **Labels are DM Sans**, everywhere.
6. **The two Echoes boxes stay separate.** "What you write about" is a list of doors into days. "Patterns in your mood" is a finding with its evidence. Each has a subtitle.
7. **The category noun is "private mood journal".**
8. **One noun each**: entry, reading, letter, sky reading.
9. **The arrow rule**: chevron in a row, disc on a door, nothing on a list of cards.
10. **No tab icons and no search.**

### The website

`apps/web` shares colour, spacing and type tokens with the app through `@tides/styleguide` (`apps/web/src/core/theme/token-style.tsx`).

- Layout: one left edge. Feature rows are text left, screen right, and stack below 900 px (56.25em) with the text first. Max width 1160 px.
- Hover vocabulary, and nothing else: a text link goes to `text.primary` with a 1 px `ink.faint` underline; `ButtonLink` goes from `sage.emph` to `sage.press`; a store badge brightens slightly. Active adds the press scale on the button and the badge. Focus on the button is a 2 px `sage.ink` outline. The website has one button, the primary; there is no secondary `ButtonLink`.
- Nothing lifts, glows or changes shadow on hover. Under `prefers-reduced-motion` the scale is dropped.
- One language switch, in the header, as codes with `lang` and `hreflang`.

---

## 9. Still open

Known gaps after the 2026-11-13 pass. None is hidden by this document.

1. **Today at large text.** The height model (`today-height-budget.spec.ts`) still records overflow in its `BASELINE_OVERFLOW_DP` ratchet. This pass reduced every row and removed none. The fix is harder clamps or shorter copy, never a scroll container.
2. **`onboardingLight.*` is reachable.** It is the light-scheme ink set of the form primitives, through `useOnbTheme` (fields, place search, the date wheel, sign-in). It duplicates `text.*` and `ink.*` and should fold into them.
3. **`scheme === 'light'` branches remain in 15 files**: the theme host and provider, the dial word and hint, the bead dot, the arrival block, the haze host, the rail node, two Settings style files, the entry flow, the paywall package line, the onboarding theme, the switch motion and the avatar monogram. Those that only choose between two inks should become tokens.
4. **Literal alphas remain** in the switch motion, the rail node, the chapter rubric and the entry-flow scrim. A few raw numbers remain in `@tides/ui` (the breathing dot's opacity range, the `QuietAction` hit slop and underline offset).
5. **Line tokens overlap.** `surface.divider`, `surface.edge`, `material.hairlineCream`, `ink.hairline`, `surface.buttonEdge`, `material.hairlineCreamStrong`, `ink.rule` and `crumbSeparator` cover a narrow range of alphas. `quietUnderline.*` is used only by the onboarding theme.
6. **Dead or stale in the styleguide.** `motion.breath`, `motion.tap` and `motion.reveal` have no consumer. The comment on `journey.timelineDot` names tokens that were deleted. `sizes.bottomActionHeight` and `sizes.orb.weeklyCard` are marked deprecated.
7. **No tabular figures** in the bundled DM Sans.
8. **Weight 300** is still loaded for one dormant token.
9. **"AI reflections"** remains on the Settings switch, the consent line and the iOS permission until the next privacy and terms version names them "AI readings" (`PENDING_LEGAL.md`).
12. **Copy that the type floor made longer**: the moon caption guard and the essay opener guard (`PENDING_COPY.md`).
13. **The website** still has a light variable block that is emitted only in development.
14. **Older prose is stale**: `philosophy.md` (canvas hex, gold) and `designer.md` (component names, the superseded reforms). This file wins until they are rewritten.
