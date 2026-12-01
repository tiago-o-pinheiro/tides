---
tags: [design, decision]
---

# Typography

Two typefaces, two emotional registers. **They never mix roles.**

> [!note] DS v9 final (2026-11-13)
> The type scale collapsed to 21 roles plus named exceptions, with a 13 px floor and italic for two roles only (Tides' voice and the mood word). Labels (themes, people, places) are DM Sans everywhere. Eyebrows are sentence case, and only dates are tracked capitals. The role table is generated into `packages/styleguide/DESIGN.md`. See [[Design Audit 2026-11-13]].

| Typeface | Carries | Used for |
|---|---|---|
| **Cormorant Garamond** | what is **felt** | the reflection, the greeting, the insight prose, Eco cards (18/26) |
| **DM Sans** | what is **done** | the button, the tab label, the form field |

A button rendered in Cormorant, or an insight rendered in DM Sans, is a role-mixing bug — the kind [[QA Crew|qa-design]] catches.

## Hito 2 screen hierarchy (2026-10-29)

The label page uses `screenTitle` (Cormorant italic 36/42), with a capped line height and its existing title ceiling, between an `eyebrow` and an `offerNote`. Its day rows put the tracked, uppercase date with tabular numerals opposite the primary-ink mood word. On the reply composer, the last reading paragraph recedes to `tertiaryOnSurface`; the question and turn-2 answer stay primary. Empty context has no Plate.

The labels and open-thread sections gain wrapping `offerNote` sub-lines (`day.labels.sub`, `day.thread.sub`). ES follows the board verbatim; PT-BR and EN are logged in `PENDING_COPY.md` as Codex drafts. Label kinds sit in `sizes.labelKindColumn` (96) beside their chips through `sizes.labelKindInlineMaxFontScale` (1.3), then stack. Reduced motion omits chip and row exits and makes the notice fade instant, keeping the four-second undo hold. Thread notes use `tertiaryOnSurface`; composer context uses `tertiary`. See [[Desenredar Build]] and `.claude/design/hito2-design-fixes-2026-10-29.md`. #design

## Consistency sweep, Wave B — role-swaps corrected (2026-07-25, `claude/engagement-phase0`)
The sweep audit found the role rule broken on two main surfaces; both fixed:
- **Reflection modal**: the full-insight body rendered in DM Sans Light 16/26 (`reflectionModalBody`, now `@deprecated`) while its own card and 12 sibling surfaces used Cormorant — tapping to read *changed the typeface and shrank the type*. Now `oracleBody`, and all reflection prose shares **one content measure** (`sizes.text.contentMeasure = 320`; the 340/320 split that made the same paragraph reflow on tap is gone). Trial-modal closing line likewise.
- **Journey mood word**: rendered in the *same* DM Sans 11 style object as the sky line — the user's voice indistinguishable from the weather. Now the purpose-built (previously dead) `journeyMoodWord` token (Cormorant Italic Light 16/22) with `colors.journey.moodInk` mood-tinted ink.
- Pill labels tokenized (`pillLabel` 14 / `pillLabelHero` 16; `onbButton`/`bottomAction`/`holdButtonLabel` are deprecated aliases). `editLeafLabel` dropped its inert `fontWeight '500'` (only the 400 Cormorant face is registered).
Rulings: `.claude/design/consistency-sweep-2026-07-25.md` §15–§16, §22.

## Font scale — what the 1.3 clamp actually does (2026-07-30, PR #78)
The settings module was audited across four locales × font scale 1.0 / 1.3 / 1.5 / 2.0, cold-started at every step. Three findings change how the ceilings should be read:

- **`maxFontSizeMultiplier={1.3}` rarely binds on the Cormorant wheel rows at all.** Android 14's *non-linear* font scaling maps 30sp → 30sp at both 1.3 and 1.5, so a centre row is byte-identical across those three settings and only grows at 2.0. The clamp binds cleanly on the **DM Sans** footer label (exactly 18.2sp from 1.3 up). Flat 1.0→1.5 rows are OS behaviour, not a bug.
- **Character-count font ladders don't work.** `sizes.wheelRow.centerSizeByLength` stepped size on `label.length` alone — blind to device width *and* to font scale — so ES `¿Necesitas hablar con alguien?` needed **322.9dp of a 312dp row** at the 1.3 clamp on a 360dp phone, cold, with no native bug involved. Replaced by **fit-to-width** (`adjustsFontSizeToFit` + a **15pt** floor derived from the longest shipped label on the narrowest supported phone), one system for centre and off-centre rows. Autosize was the spec's one medium-risk item — Android implements it via `setAutoSizeTextTypeUniformWithConfiguration`, historically unreliable with custom families — and it **engages on both Cormorant and DM Sans** on-device.
## 🔴 A `maxFontSizeMultiplier` ceiling **cannot** fix a fixed-height row (2026-09-01)

**The most reusable finding in the font-scale work, and it overturned the fix that had been filed.**
The date/time wheels clip every row through the middle at 200% — and a ceiling alone would only have
moved the clipping point, not removed it.

**Why — and this was recorded wrongly here first, so read the correction, not the claim.** The
sentence originally written in this note said RN scales `lineHeight` by the same effective multiplier
as `fontSize`, citing `PixelUtil.toPixelFromSP(lineHeight, maxFontSizeMultiplier)`. **That is the
old-architecture path** (`TextAttributes.kt:83`), and Tides runs **Fabric**.

**What Fabric actually does**, verified in the pinned `react-native@0.81.5`:

| | Fabric (`TextAttributeProps.java`) |
|---|---|
| `fontSize` | `:439` — `toPixelFromSP(fontSize, mMaxFontSizeMultiplier)` — **ceiling passed** |
| `lineHeight` | `:381` — `toPixelFromSP(lineHeight)` — **ceiling NOT passed** |

`toPixelFromSP(value, maxFontScale)` clamps only when `maxFontScale >= 1`; the default `NaN` returns
the fully-scaled value. **iOS caps both** (`RCTAttributedTextUtils.mm:225`). So this is an
**Android-only Fabric regression**: glyphs stop at the ceiling while the line box keeps growing at the
raw OS scale, `CustomLineHeightSpan` centres the capped glyphs inside the oversized box, and the
`Text` clips its own drawing (`PreparedLayoutTextView.kt:68`, `Overflow.HIDDEN`).

⚠️ **The divergence begins *exactly at* the ceiling value** — below it, capped and raw agree. That is
why these defects are invisible at 1.3 and appear at 1.5+. **QA at 1.5/2.0 or you will not see them.**

💡 **The tell that distinguishes this from a truncation: there is no ellipsis.** `numberOfLines` is
never violated, so nothing truncates — the view clips. `ellipsizeMode` is structurally incapable of
firing.

**The fix, and it took two passes to get right.** Carrying the *unscaled base* as `lineHeight` was
the first answer and is **also wrong** — Fabric renders `56 × 2.0 = 112` inside a 79 dp row regardless.
The governing rule, which now covers both defects:

> **Compensate** a `lineHeight` that expresses leading between wrapped lines or a deliberate optical
> pairing. **Delete** a `lineHeight` that only restates a layout height around a single line.

- **The wheels delete it** — it merely restated `rowHeight`, which the `Pressable` declares and
  `useWheelScroll` already consumes as `itemHeight`. A single centred line has no leading to express.
  ⚠️ **Deletion alone shifts the ink down ~3 dp**, because a spanned box centres on hhea (924/−287,
  0.3185 em above baseline) and an unspanned one on win (1118/283, 0.4175 em). Pair it with
  **`includeFontPadding: false`** to restore the hhea pair. **Neither change alone is correct.**
- **The sky note compensates** — pre-divide the style `lineHeight` by `raw / ceiling` on Android only.
  Leading stays 1.50 at every scale and the vertical budget moves ~2 dp instead of 33.6.

🔴 **Read the scale from `useWindowDimensions().fontScale`, never `PixelRatio.getFontScale()`** — the
July 2026 relayout fix exists because RN does not re-measure on an OS font-scale change.

⚠️ **The binding constraint on the wheel turned out to be horizontal, not vertical.** `Març` — the
widest of the 48 month labels across four locales — measures **85.9 dp at 42 px in a 92 dp column**
against the shipped `CormorantGaramond_500Medium.ttf`; at ×1.5 it needs 92.0 dp and clips **on its own
accent**. That is what sets the ceilings at `fill 1.4 / compact 1.3`, not the row height.
`compact` sits at 1.3 for parity with the collapsed hour line it expands from — a value that changes
size when you open it reads as instability.

## ~~Cormorant's line box is 0.194 em taller than its `hhea` ascender says~~ — **withdrawn (2026-09-01)**

> [!warning] **This was the first diagnosis of the sky-note defect and it is wrong. Kept because the metric is real and the reasoning error is instructive.**
> The `usWinAscent 1118` vs `hhea` 924 discrepancy **is** a genuine property of the face — but it is not
> what dropped the line, and it cannot be: the deficit is **33.6 dp** at 200%, and a 0.2 em allowance is
> ~4 dp. `CustomLineHeightSpan.kt:48-51` sets `fm.top = fm.ascent` / `fm.bottom = fm.descent` at
> paragraph edges, so **`includeFontPadding` contributes nothing to a block that declares a
> `lineHeight`** — the allowance was aimed at padding that is not there. The real cause is the Fabric
> asymmetry above. What survives is a **1 dp per line** rounding slack for the span's per-line `ceil`.
>
> ⚠️ The `hhea`/win split does still matter — but for the **wheels**, where it is why deleting a
> `lineHeight` shifts ink ~3 dp and must be paired with `includeFontPadding: false`.

**The withdrawn reasoning:**

`CormorantGaramond` declares **`usWinAscent 1118`** against an `hhea` ascender of **924**. Any vertical
reserve computed from the nominal ascender under-reserves by ~**0.2 em** per line. This is what made
Today's sky note drop its **second** line — `numberOfLines` was 2, but the container height only ever
admitted one, so the text ended on a bare Catalan `i` with no ellipsis (an ellipsis never appeared
because the cut happened at a **line break**, not mid-line).

**Reuse this whenever reserving vertical space for Cormorant**, and note the general lesson: a **width**
budget is structurally blind to this class of defect. `sky-note-width-budget.spec.ts` was green
throughout and is *correct* — it gates the horizontal fit, and the failure was vertical.

Ruling: `.claude/design/font-scale-defects-ruling-2026-09-01.md`.

**The rule is now enforced in code** — `packages/styleguide/src/font-scale.ts` (`4d467392`), whose
doc-comment is deliberately load-bearing: *any explicit `lineHeight` on scalable text must go through
`cappedLineHeight`, or state why it does not need to.*

| export | what it is for |
|---|---|
| `scalesLineHeightRaw(platform)` | the asymmetry itself, stated once — `true` only on Android |
| `renderedLineHeightScale(platform, raw, ceiling)` | what the **platform** will actually apply |
| `cappedLineHeight(lh, raw, ceiling, scalesRaw)` | the **pre-division** — `lh × ceiling / raw` on Android above the ceiling, identity elsewhere |
| `renderedLineHeight(...)` | the composition, for budgets and tests |

The two branches meet at the capped intent: on Android at raw 2.0 / ceiling 1.3 the style carries
`0.65 × lh`, which Fabric scales by 2.0 → `1.3 × lh`; iOS carries `lh` and caps to `1.3 × lh`. **Same
rendered value by opposite routes**, which is why iOS must show *no visible change* — a shift there
means the compensation was applied to the wrong platform.

✅ **All three shipped** — ruling 3 (`4d467392`) sky note / `moon-dial` / `today-held-view` /
`use-capped-line-height.ts`; ruling 1 (`ce2ea488`) the wheels; ruling 2 (`f2e2dee6`) the scaffold.

### The tab bar was a fourth instance — and the bug report named the wrong cause (2026-09-03)

Filed as *"the Notice tab is unreachable at 200%"*, with a `uiautomator` reading of a **5px-tall hit
target on the display's last row** and a stated cause of Today's fixed viewport pushing the bar into
the gesture band. **Measured on ink, all of that was wrong.** At 200% the chip sat at **766.5–823.3dp
on an 851dp screen with 27.7dp of clear space below it** — correctly positioned, exactly its designed
height. Today's content cannot reach it in any case: `tabBarWrap` is `position:'absolute', bottom:0`
on the shell, mounted outside `TabContentHost`.

The real defect was this note's own rule, unapplied: `segmentHeight`, `chipHeight` and the dot's
`top` were **`StyleSheet.create`-time constants baked from the unscaled `typography.tabLabel.lineHeight`**,
inside a chip with `overflow: 'hidden'`. The labels clipped to roughly the **top 40% of their glyphs**
and the sage dot landed on the text. The tab was **unreadable, not unreachable** — a whole tab lost at
200%, but for the opposite reason to the one filed.

Fix (`393ae68a`): new `sizes.tabBar.labelFontScaleCeiling = 1.3` — the house ceiling already held by
`sizes.button.labelFontScaleCeiling` and `sizes.settings.wheelFontScaleCeiling`, not a new register —
plus the geometry moved to **render time** via `renderedLineHeight` / `useCappedLineHeight`, as
exported pure functions (`segmentHeightFor`, `chipHeightFor`, `dotTopFor`) locked by
`tab-bar-geometry.spec.ts`. 100% stays pixel-identical; 130% and 200% are frozen at the ceiling.
Ruling: `.claude/design/tab-bar-large-type-ruling.md`.

⚠️ **A ceiling alone would still not have fixed it** — the whole point of the 2026-09-01 finding
above. The dot mattered as much as the chip: a wayfinding mark derived from a stale constant drifts
off the word it marks, which is a correctness signal breaking, not a comfort one.

🔴 **Open, and pre-existing:** measured against the shipped TTF, the full three-word bar composition
in **English** needs **≈330dp** at the 1.3 ceiling — about 10dp over a 320dp device. ES/CA/PT-BR all
clear it (≤303dp). Recorded as a ratchet baseline in the spec rather than asserted away. The fix is a
design call: a shorter nav word, or tightening `chipRow`'s horizontal padding.

⚠️ **Two measurement traps on this screen, both of which cost a full agent budget:** the Expo dev
client pins a **LogBox toast directly over the tab bar** (very likely what produced the phantom
`[781,2335][887,2340]` reading in the original ticket), and **`uiautomator dump` cannot settle on
Today at all** — the ambient breathing animation never lets the window go idle, so the dump times out.
**This screen must be measured on ink**, by the chip's own border colour, never from the a11y tree.

**The wheels took the *delete* branch of the rule**, paired with `includeFontPadding: false` — the two
go together and neither alone is correct. `ROW_HEIGHT_BY_VARIANT` / `VISIBLE_ROWS` / `BAND_INDEX`
moved into `sizes.wheelRow.*`. The settings wheel's sublabelled rows took the *compensate* branch,
because `effectiveFontSize + 2` is a deliberate optical pairing rather than a restated layout height.

**The measurement was confirmed independently by the implementation:** at a 1.5 ceiling the spec
reports `ca fill :: "Març" :: 92.1 dp of 92 dp` against a prediction of 92.0 — it clips on its own
cedilla, exactly as ruled.

> [!success] ✅ **Ruled 2026-09-01: DOB moves to `fill`, and `flex` is deleted.** The variant was never chosen — `edit-date` passes `fill` three times, `edit-time` passes `fill`, `edit-reminder-hour` passes `compact`, and **DOB is the only call site in the app that passes nothing.** It did not lose an argument; it never had one.
> 🔴 **The deciding difference is the opacity curve, not the size.** `compact` is `[1, 0.70, 0.25, 0]` — it marks the selection **by erasing its neighbours**. Right for the reminder hour, which expands out of a settled Settings line and must not shout over the row it came from. Wrong for the first wheel a user ever meets: **a column whose third neighbour is at zero does not look like something you turn, it looks like a value that has been printed.** `fill` is `[1, 1, 1, 0.35]` and marks the centre by size and weight, so the neighbouring years stay in full ink.
> **This is the same sentence as the DOB default-placeholder bug** — whose precondition is a user who cannot see the column *has* other values. Ruling 1 made the **selected** row legible; the variant makes the **unselected** rows legible, and those are the ones that say *this can move*. On a blocking step with `lockWhen: 'when-set'`, the cost is a wrong birth date for the life of the account, silently into the natal chart.
> Accepts a deliberate 100% change — rows 42→56, type 24→30, ceiling 1.3→1.4 — and ships in **its own commit**, the only intentional 100% move on the branch. It also makes ruling 1's horizontal argument *true rather than vacuous*: at `compact`/1.3 the 92 dp column bound nothing (63.9 dp); at `fill`/1.4 it binds exactly (85.9 dp).
> **`flex` is deleted:** it measures a parent height no onboarding screen gives it, so wiring it yields `measuredHeight = 0`, `flexReady` never flips, and no band appears. **A variant that cannot work where it would be reached is a convincing wrong answer sitting in an enum** — it is exactly how the ruling's own table got the DOB row wrong.
> ✅ **Shipped `6957a221`, alone in its own commit.** `DOB.view.spec.tsx` had asserted the defect (`[undefined, undefined, undefined]`); it now asserts the prop is **present** before asserting its value, because the defect was an *unset* prop. `sizes.wheelRow.compactOpacityByDist` / `compactFontSizeByDist` join the shared curves; the month-column TTF assertion now governs onboarding, where it was passing vacuously.

> [!warning] ⚠️ What deleting `flex` nearly took with it — the mount-time `scrollTo`
> The effect that scrolls the resting value into the band was guarded by `flexReady`, so it read as
> flex machinery. **`flexReady` is constant `true` for the other two variants**, so it ran for them
> too — and it is the only thing positioning the wheel on **Android, which ignores `contentOffset` on
> `ScrollView`**. Deleting it would have opened every wheel in the app on its first value with no test
> failing. Kept, without the guard. The general shape: *a dead branch's guard can be load-bearing for
> the live branches, and reading the guard's name is not reading its value.*

> [!note] The superseded reading, kept because the error is instructive
> `DOB.view.tsx` passes **no `variant`**, so it takes the **`compact`** default — **42 dp rows, 24 px
> selected type, ceiling 1.3**, not `flex`/56/1.4. **`flex` has no consumer anywhere in the app.**
> The horizontal argument for that screen is therefore much slacker than ruled (`Març` needs 63.9 dp
> of 92 at 31.2 px, not 85.9), and the "DOB row floor is where rulings 1 and 2 meet" note is **moot** —
> the wheel is fixed-height and never measures its parent. Not migrated, because 42→56 and 24→30 px
> would change 100%. **`designer` is deciding whether DOB should have been `flex` all along, or
> whether `flex` should be deleted as a trap.** — ✅ answered above: neither `flex` nor the default.
> `fill`, and `flex` deleted.

**Still over at 200%, filed not built:** the settings wheel's centre row by **3.8 dp**. Closing it
needs row growth, which drags `WHEEL_FIXED_HEIGHT`'s unaudited consumers — deliberately scoped out.

- **A wheel row may never ellipsise.** A row is *the name of the thing you are about to choose*; `Cat…` removes the only route out of a UI the user cannot read. A **breadcrumb** may, on the parent crumb — it's a trail, not a control. That control-vs-trail split is the rule; `wheel-label-budget.spec.ts` gates it at build time.

> [!note] The PT-BR circumflex is Cormorant, not a bug
> `Você` / `Português` / `diário` render their accent visibly high and detached at **every** scale. Cormorant Garamond sets its accents **85 units above the x-height and 106 above its own cap height** (DM Sans: 41 and 27) — roughly twice the distance. The precomposed `ê`/`à`/`á` are *simple* glyphs whose outlines top out at exactly the standalone accent height, so nothing is mis-attached, nothing falls back, and the source is NFC. Metrics are **identical across all ten weights**, so "use a different weight" is an empty lever. It isn't PT-BR-specific either — PT-BR copy just has the most accented display words. Closed: the only remaining lever is changing the display face, which costs [[Design Philosophy Shift|Pillar III]] entirely.

> [!warning] `fontVariant: ['tabular-nums']` is inert
> **No bundled DM Sans weight carries a `tnum` feature** (GSUB tags: `aalt ccmp frac liga locl ordn salt ss01–ss04 sups`). The token appears in ~20 places and does nothing. Nothing is visibly broken — alignment is bought by fixed-width slots where it matters — but the standing *"tabular numerals on any column of numbers"* instruction is currently unachievable with the shipped fonts. Either strip all twenty or source a DM Sans build with `tnum`. Open for Tiago.

## The `tnum` finding, measured — and the two places it actually bites (2026-09-02)

**Re-verified independently** (raw GSUB/GPOS FeatureList parse of all six bundled TTFs, no
fontTools): the note above is **correct, not phantom**. Every bundled DM Sans weight exposes
`aalt ccmp frac kern liga locl mark ordn salt ss01–ss04 sups` — **no `tnum`, no `lnum`.**

What the earlier note did not measure is **how far from tabular the digits actually are**, which
is what decides whether it matters. Advance widths, `DMSans_400Regular`, 1000 upem:

| glyph | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| units | **693** | **302** | 572 | 588 | 605 | 612 | 630 | 533 | 610 | 630 |

**`0` is 2.29× the width of `1`.** These are not near-tabular digits that `tnum` would merely
tidy — the spread is enormous, and DM Sans's geometric `1` is a bare stem.

**Where this is harmless:** any *single, centred* value. `68 %`, `24 °`, `20:41` — each centres
in its own slot with nothing to align against, so varying width is invisible. That covers most
of the [[Eco Substance Roadmap|Eco card]] numerals.

**Where it bites, and it is a real composition defect:** any **two numbers side by side**. THE
AIR's pressure range is the shipped case — `1021 → 1004`, same digit count, but

- `1021` = 302 + 693 + 302 + 572 = **1869 units**
- `1004` = 302 + 693 + 693 + 605 = **2293 units**

a **23% width difference between two four-digit numbers**, which puts the chevron visibly
off-centre and makes the pair read as lopsided by accident. `fontVariant: ['tabular-nums']`
will **not** fix it, because the feature is not in the font.

**The fix is the house workaround the earlier note already named** — "alignment is bought by
fixed-width slots where it matters": give each numeral in a pair a `minWidth` derived from the
widest string it can hold, so the slots are equal and the chevron centres. Do not reach for
`tnum`; it is inert.

**Standing consequence:** the `fontVariant: ['tabular-nums']` declaration is a **statement of
intent, not a working style**, in all ~23 places it now appears (20 pre-existing + the three
`cardNumeral`/`cardUnit`/`cardMicro` tokens). It costs nothing and upgrades for free the day a
`tnum`-carrying build is sourced — but **no layout may depend on it.** Still open for Tiago:
strip them all, or source a DM Sans with `tnum`.

## 🔴 `secondaryLight` is not Light — it is Regular (2026-09-02)

`FONT_FAMILIES.secondaryLight` = `'DMSans-Light'` is registered, so there is **no silent system
fallback** — but `useAppFonts.ts:19` maps it to **`DMSans_400Regular`**, and the installed
`@expo-google-fonts/dm-sans@0.2.3` ships **only 400 / 500 / 700**. There is no 300 TTF in the
package at all, so `secondaryLight` and `secondary` are **the same font**, and six existing
typography tokens have always believed otherwise.

Surfaced by the [[Eco Substance Roadmap|Eco card round]], whose spec asserts *"DM Sans **Light**
at 36 — this single typographic decision carries the register"* for `cardNumeral`. **The app
cannot currently draw that weight.**

**The fix exists and is a version bump, not a new dependency:** `@expo-google-fonts/dm-sans@0.4.2`
ships the full range (200ExtraLight upward). It restructures into per-weight subpaths, so the
import surface and `useAppFonts.ts` both need checking, and font loading is startup-critical —
see the `expo-doctor → EAS regen` chain. Cormorant already loads a real 300
(`primaryItalicLight`), so the pattern exists; DM Sans just never got it. **Tiago's call**,
since it is a dependency change.

> **Resolved 2026-09-02 for the Eco round — the bump was REFUSED and the spec changed instead.**
> Designer's verdict: weight was the wrong lever. On a dark canvas large cream type **optically
> bolds** (irradiation — bright-on-dark spreads perceptually), and what fights that is **ink**, not
> weight: a 400→300 step in DM Sans is subtle at 36pt, an alpha step is not. The original spec put
> the numeral at `text.primary` — the only element on the page at 1.0 — then tried to quiet it with
> a weight the package does not ship. Backwards.
>
> `cardNumeral` is therefore **`DMSans` regular**, tracking **−0.8**, ink **`colors.text.measure`**
> = `rgba(236,232,223,0.86)` (new token; composites to ≈`#CDCAC3` on `#0f1519` → **11.2:1**, above
> AAA where large text needs 3:1). Refusing a dependency bump on the startup font path — in an app
> with a documented `expo-doctor → EAS regen` chain and a Sentry-splash-crash history — to buy a
> 100-unit step that is subtle in this typeface was judged a bad trade. **If it is ever taken it is
> a refinement, not a fix**, and the spec no longer asks for a weight the app lacks.
>
> **The side effect was the real win: the Eco card ink ladder.**
> **numeral `text.measure` 0.86 · eyebrow / window / unit / micro / caption `text.secondary` 0.68 ·
> graphic cream 0.06–0.34 — and nothing on an Eco card uses `text.primary`.** The numeral is the
> brightest thing on its card without being the brightest thing that exists. The 1.0 numeral had
> been collapsing that ladder into flatness.
>
> **🔴 The `secondaryLight` bug is separate and still open.** Five tokens —
> `reflectionCardBody`, `onbFinePrint`, `onbInlineNote`, `stepSub`, `reflectionModalBody`
> (deprecated) — plus the family constant itself are **silently rendering Regular** across
> onboarding and reflection surfaces. That is a live design-integrity defect independent of any Eco
> work, and it is **the prerequisite for any future bump**: fix or honestly rename those tokens
> first, so a bump improves five surfaces rather than accidentally changing five nobody was
> auditing.


## Accessibility (onboarding pass, 2026-06-09)
- Subtitle 16/24; per-role `maxFontSizeMultiplier` ceilings — subhead `1.6` / CTA `1.3` / wordmark `1.15`
- `minHeight` on CTAs; light `inkSecondary → 0.70`
- Open follow-up: 200%-font footer-reserve check

Related: [[Design System]] · [[Color & Sage Discipline]] · [[Insight Voice & Multilingual Pipeline]]
Source: `.claude/context/philosophy.md`, `.claude/qa-reports/accessibility-onboarding-2026-06-09.md`


## 🔴 `alignItems: 'baseline'` clips descenders on Android (2026-09-04)

Found by Tiago on his own phone, reading his own name in Settings: **"Tiago Oliver Pinheiro
Oliveira"** rendered with the **'g' sheared flat** — the tail cut horizontally, not merely
anti-aliased. Confirmed by cropping and enlarging the device screenshot rather than squinting at a
downscaled one.

**It is not a Dynamic Type problem, and that is the useful part.** His `font_scale` was **0.9** —
*smaller* than default. The instinct here is to reach for the [[#🔴 A `maxFontSizeMultiplier` ceiling
**cannot** fix a fixed-height row (2026-09-01)|Fabric `lineHeight` divergence]] recorded above, but it
does not apply: below the 1.3 cap both `fontSize` and `lineHeight` scale by the same raw factor, so
the 14/22 token was never the constraint.

**The cause:** `settings-row/styles.ts`'s `valueRow` used `alignItems: 'baseline'`. On Android that
sizes the row to the text's **ascent**, leaving no box below the baseline — so every descender
(g, j, p, q, y) is clipped, at any font scale, even with a single `Text` child and no sibling to
align to. Fixed by moving the row to `alignItems: 'center'`, with the value-dot's compensating
`translateY` nudged `-3` → `-1` (`5a60478a`).

**How to apply:** baseline alignment is for *aligning two things whose baselines must agree* — a
numeral and its unit, a value and its dot. It is not a default. If a row has one text child, it does
not need baseline alignment, and using it there silently costs you the descenders. Descender-bearing
glyphs are unavoidable in every language Tides ships (and Spanish, Catalan and Portuguese add
accented caps that stress the ascent side too), so this is never a cosmetic edge case.

⚠️ **No unit test can see this.** `react-test-renderer` has no layout engine, so the added spec
asserts the *structural* property — that this row is not baseline-aligned — rather than the glyph.
The defect itself is only visible on a real render. See [[Known Issues & Fixes]].

## The nav label stops changing weight (2026-09-18)
`typography.tabLabel` was DM Sans **Regular** 12/16 at `letterSpacing` 0.24, and `TabBarLabel` flipped `secondary` → `secondarySemiBold` at the 50% progress mark on selection. The Claude Design canvas rules both states at **weight 500**, and says why in one line: *shifting weight reflows the row by a pixel on every tab change*. The token is now `secondaryMedium` **13/18 at `letterSpacing` 0.26** (the canvas's `.02em` at 13px; 18 is 13 × 1.333, the same ratio the old token carried, on the 2pt grid), and the weight swap is deleted. Selection is now a two-channel change — ink 0.60 → 1.0, plus the 22×1 sage rule — and neither channel touches layout.

Two consequences worth recording. `FONT_FAMILIES.secondarySemiBold` and its `DMSans_700Bold` load in `useAppFonts.ts` now have **zero consumers** — classified *orphaned, not dead*: removing a loaded font is an app-boot and bundle change with its own device verification, so it is a filed follow-up rather than part of a nav edit (the three-way rule, see [[Agent Roster & Routing]]). And the row's width budget got **easier**: with the chip's own padding and the bold weight both gone, the TTF-measured worst case is English at **303.6dp of the 320dp reference**, so `BASELINE_OVERAGE_DP` is empty for the first time — a ratchet that closed rather than one that had to be widened.
