---
tags: [design, decision]
---

# Color & Sage Discipline

Color derives from **place** — Barcelona's Eixample sandstone, weathered olive sage, deep Catalan night — not from trend. See [[Philosophy — Three Pillars|Pillar III]].

> [!note] Surfaces and ink roles (2026-11-13)
> A six-step surface ladder (canvas, band, plate, raised, well, sheet) and five ink roles (`ink.wash`, `ink.hairline`, `ink.rule`, `ink.faint`, `destructive.inkMuted`) replace literal alphas. Text never uses an ink role; `text.tertiary` is the contrast floor. The sage ladder is unchanged. See [[Design Audit 2026-11-13]].

## Mediterranean Sage is the only sustained accent
`#8a9a91`. **Never above `0.34` alpha on sustained surfaces** (chip selection, slider track, focus halo, hold-button rest, echo dots). Sage at full saturation is too cold; the discipline is restraint.

- The **`0.85` register** is reserved for a *single* anchor moment per screen — the active tab dot, the wordmark glyph, the primary CTA's resting fill.
- Anything above `0.85` is a **violation**.

## On gold (retired 2026-05-08)
Modernista Gold `#EDBC00` was the old 10% accent. Too loud against the warm cream-on-slate canvas — it shifted the register from *unhurried afternoon* toward *brand presence*. **Gold is retired across the post-onboarding shell.** The legacy `GoldButton` name in onboarding primitives was a **code-level holdover**, not a visual claim (it rendered sage) — **the component was deleted 2026-09-17 (`69840687`), so the holdover is gone with it.** See [[Design Philosophy Shift]].

## Sustained vs. transient — the press ladder (locked 2026-06-01)
The `0.34` cap governs *sustained* surfaces. A *transient* fill — the wash present only while a finger is down or a save is in flight, decaying back to ≤0.34 the instant touch lifts — is exempt. Shared by `HoldButton` and onboarding commit primitives (`GoldButton`/`PrimarySageButton`) — **all three retired 2026-09-17 (`69840687`); the ladder is now `CommitButton`'s alone, and `HoldToDelete` carries the clay. See [[Design System]] *The consolidation that finishes it*.**:

| state | alpha | nature |
|---|---|---|
| disabled | `0.16` (`sage.soft`) | sustained — recedes without disappearing |
| rest | `0.34` (`sage.emph`) | sustained — the ceiling |
| press (active touch) | `0.46` | transient — rises only under the finger |
| sending / loading | `0.62` | transient — rises only in flight |

These four are the **only** sage values that may exceed `0.34`, and only on a momentary, self-decaying interaction. No static surface sits at `0.46`/`0.62`. **Press wins over sending** — the active touch is the louder signal.

> Onboarding may use sage in a slightly higher register (`0.34–0.85`) for the wordmark, primary CTA, and date-wheel selection — still sage values.

## Consistency sweep, Wave B — discipline enforced + anchor budget codified (2026-07-25, `claude/engagement-phase0`)
- **Three sage-1.0 violations fixed** (date-wheel selected row, birth-time colon, entry-flow note ellipsis — all sat at bare `#8a9a91`, above the 0.85 ceiling). Wheels now share **one selection language** (ink, not full sage).
- **`sage.emph` was being used as *text ink*** in two Settings spots (~1.5:1 on the canvas — unreadable). The 0.34 register governs surfaces; sage *ink* is `sage.ink`. Fixed to text tokens.
- **Anchor budget codified** (spec §19, so it stops being re-litigated): sage *fills* get one anchor per content area (the tab dot is chrome, not content); sage *text ink* is exempt on legibility grounds but capped at **two `QuietAction`s per screen**. The glimpse-note's paragraph+link double anchor was resolved under this rule.
- **BottomAction's ladder violation fixed**: it rested at 0.16 and pressed to 0.34 — the disabled→rest pair used as rest→press. Now rest 0.34 / press 0.46 / sending 0.62 per the locked ladder, border removed (pills are borderless; §22).
- **Warm-paper brown hairlines on dark surfaces** (entry-sheet drag handle, note underline, reflection-modal separator — all near-invisible) → cream family; the separator line was deleted outright (Pillar II: no lines). The note underline now rests cream and warms to `sage.emph` on focus.
- Paywall's bordered cards/radios/rim were **deliberately left untouched** — they are a Tiago-approved exception (2026-07-12, `paywall-spec.md` §19–§44); the sweep spec's §21 de-bordering proposal is held for Tiago's call.
Rulings: `.claude/design/consistency-sweep-2026-07-25.md` §17–§22.

## The settings toggle: authored anchors vs. state marks (2026-08-24, `claude/settings-toggle-and-motion`)
Tiago: *"the switch buttons are design off, not looking good."* Device measurement found three things at once, and the fix sharpened the anchor rule rather than bending it.

**What was measured** (Xiaomi, `font_scale` 0.9, canvas `rgb(21,23,26)`):
- The ON track sat at `sage.emph` (0.34) and composited to **`rgb(63,69,67)` — channel spread 6/255, perceptually neutral grey.** ON and OFF differed only by knob position and lightness, never hue: a stock Android switch.
- The ON knob was `alpha(text.primary, 0.86)` = `rgb(212,209,202)`, **the brightest mass in the row — brighter than the row's own title.** A hierarchy inversion.
- The knob was **not vertically centred**: `styles.knobPosition` was `{ position:'absolute', top: 0 }` and the 3dp `inset` was consumed only by `translateX`, so all 6dp of slack sat below the knob and it bulged out of the top of the pill. The defect **scaled with `useControlScale()`** — 6dp off-centre at default, 8dp at 200% font. An accessibility setting made it worse.

**The physics, recorded so it is not relitigated:** `#8a9a91` has a chroma of ~6. Composited at the 0.34 cap over near-black there is **no legal alpha at which a large sage fill becomes chromatic**. Confirmed independently: the "Guardar" primary CTA samples `rgb(65,72,69)` — the same neutral tone as the toggle track, from the same token. The accent is currently visible only on **small, high-alpha marks** (the choice-list selected dot, and now the toggle knob). Whether that is the intended reading of Pillar III is a palette-level question, flagged for Tiago and **not** actioned — the 0.34 cap and every sage token are unchanged.

**The ruling — the boundary on "a single anchor moment per screen":**
> The single-anchor clause governs **authored** anchors — elements the *design* places to declare "this is the subject": the wordmark, the active tab dot, a screen's one primary commit. **A switch knob is not authored. It is the user's own answer, rendered.** Six ON toggles are not six competing anchors; they are one repeated *state mark* in one vocabulary, and how many appear is the user's decision, not the designer's.

Bound so it cannot be stretched: the 0.85 register may appear only on an element **≤18dp** representing **a state the user switched on** — never a fill, track, background, or border. The **0.34 sustained cap is untouched** and still governs every fill in the control, including its channel. No *second authored* anchor is licensed; the primary `CommitButton` (`GoldButton` until its 2026-09-17 deletion) and the active tab dot keep their existing one-per-screen budget (§ Wave B above).

**Consequence: the `anchor` prop is deleted** and its behaviour became the default, which also fixed a row-vs-detail mismatch — the same switch for the same setting had been cream in the list row and sage in its own detail. `toggleSmall` was deleted too (one control, one size; a 9% delta encoded nothing).

**The form changed, and the accessibility argument is why.** The pill is retired for a **4dp channel with an 18dp knob overhanging it by 7dp** — a stone on a line. In a pill the knob's entire surround is the track (2.65:1 — a genuine WCAG 1.4.11 failure); with a channel its surround is the canvas. Measured on the shipped pixels: **knob ON vs canvas 5.15:1, knob OFF vs canvas 4.10:1**, both clearing the 3:1 non-text minimum. *Retiring the pill is what makes this control pass.* Vertical centring is now **flexbox, not arithmetic** (`knobLane` at `top:0/bottom:0/justifyContent:'center'`) — measured offset after the fix is 0.5px at default scale, and it cannot drift at any `ctl` because no rounding is involved.

Colour after: knob ON `sage.ink` → `rgb(129,140,133)` (spread 11, sage); knob OFF `alpha(text.primary, 0.40)` → `rgb(120,121,117)` (neutral). `KNOB_OFF` dropped 0.46→0.40 specifically so on/off differ in **lightness as well as hue** — at 0.46 both sat near L\* 54, a deuteranopia failure. Measured L\* separation is **6.6 points** (57.2 vs 50.6), less than the 10 the spec predicted because the row carries a subtle wash rather than sitting on bare canvas; acceptable because 26dp of knob travel, not colour, is the dominant state cue, with `accessibilityState.checked` behind it.

New governing rule, reusable beyond this control:
> **A control reports a value; it never outranks the label it belongs to. The brightest mass in a settings row is the row's own title.** Brightness belongs to the label; **hue** belongs to the state.

Spec: `.claude/design/settings-toggle-and-transition-spec.md` Part 1.

## `text.tertiary` is a floor, not a taste (2026-08-28)

Dark `colors.text.tertiary` was raised **0.48 → 0.52** (`rgba(236,232,223,0.52)`, `palette.ts`). It was
below the WCAG AA 4.5:1 text minimum at 0.48 — **4.34:1** — and `tertiary` is not decoration: it carries
label text across Journey, Eco and Settings, and it carries three of the five mood-word labels on the
Phase 6 affect map, which are a **load-bearing position channel** read at arm's length.

**The binding case is not the canvas.** Measured against the `atmosphere` gradient tops as well as
`background.base`, the tightest surface is **`morning.a` at 4.55:1** — so 0.52 clears AA everywhere by a
margin of 0.05, and there is no headroom below it. Lowering this token again puts shipped label text
under AA on the lightest atmosphere. The value now carries a comment in `palette.ts` saying so.

The light-mode sibling (`0.54`) is **unchanged** — v1.0 is dark-only and there is no shipped light
palette. But the v1.1 round should know what it inherits: `textWarm.tertiary` at 0.54 measures
**3.10:1**, worse than the dark token ever was, and clearing AA needs **~0.70**. That **collides with
`textWarm.secondary` at 0.72** — ΔL\* ~1.5, the ramp gone. **Light parity is not reachable by moving
tertiary alone; the whole warm ramp must be re-derived.** A coherent target is **1.00 / 0.85 / 0.70**
(ΔL\* 12.6 / 11.8), which is also more evenly spaced than the current warm ramp's lopsided 22.8 / 13.5.

> A token that three surfaces read as their third text step is an accessibility constraint wearing a
> palette's clothes. Contrast-check `text.*` against the **gradient tops**, never only against
> `background.base`.

Shipped ahead of the affect map as its own commit, because it changes every surface that uses the token
and should not arrive buried inside a feature.

### The tab-bar leftover was measured against the wrong backdrop (2026-08-31)

The sweep left four flags, and the tab-bar one carried a recommendation that turns out to be **wrong**:
*"the cheapest fix is lowering `tabBar.veil.fill` (cream 0.14), not touching a text token again — the
deficit comes from the composited chip, not the ink."* The first clause is refused; the second is right
and is what makes the actual fix legitimate.

**The original figures modelled the wrong backdrop set.** The chip renders at the screen bottom and
`authed-app.tsx:258` passes a non-null `moodIdx` whenever the user has checked in — so a **mood gradient
sits behind the chip at full strength all day, on all three tabs**, and that state was missing from the
measurement. The real worst case is **3.43:1** (morning + neutral), not the 4.03 recorded.

**The proposed lever cannot reach the floor.** Across its entire travel `veil.fill` 0.14 → 0.00 buys
**≤ +0.59**, topping out at **4.02** — and spending all of it costs the chip its glass read. Deepening
`sageWash` fails differently: at 0.40 the pill's luminance ratio against the mood tint falls 1.18 → 1.08
and the pill starts vanishing into the tint it sits on.

**The fix is a new token, `tabBar.labelRest` (cream 0.66)** — all 30 atmosphere × mood combinations clear
AA, worst 4.51. ⚠️ This is **not** "touching a text token again": the label's floor is a property of the
**chip stack**, so it needs the chip's own token rather than the body-text ramp. The active/inactive ink
step narrows 2.71 → 1.95:1, which is acceptable only because colour is never the sole indicator here —
the sage dot, the `secondarySemiBold` family swap and primary ink at 13.1:1 are three redundant signals.

**The general rule that came out of the same round**, and it is the one to carry: **emphasis is a colour
token, recession is a colour token, an `opacity` multiplier is neither.** It stacks multiplicatively, is
invisible to a token sweep, and walks text under the floor without throwing — which is exactly how
`historyDot`'s effective ≈0.26 survived a 90-call-site audit. Two sanctioned exceptions, named so this
does not read as a ban: **animated** opacity (no resting value to tokenise), and a whole **disabled**
component dimmed uniformly (inactive components are contrast-exempt).

Full arithmetic: `.claude/design/phase-7-wave-0-token-rulings.md`.

### The Coherence Pass comp went under the floor twice (2026-09-09)

The design Tiago approved verbatim ([[Design Specs Index|the Coherence Pass]]) **breaches this floor
in two places**, and both were clamped rather than shipped — recorded here because the comp is
otherwise the contract, and a future reader comparing code to comp will find the difference.

| comp | ships | why |
|---|---|---|
| `.whisper` · `.rubric` · `.closing` · `.invnote` at ink **.48** | `colors.text.tertiary` (**.52**) | measures **4.09:1** on the binding `atmosphere.morning.a` ground. 0.04 alpha is invisible; a documented floor is not. |
| `.micro` · `.cdate` at ink **.50** | `colors.text.secondary` (**.68**) | both sit **on a plate**, and the plate *lightens the ground*: `text.tertiary` measures **4.27:1** over `morning.a` there, i.e. the plate pushes even the floor under AA. Small data on a plate takes `secondary`. |

**The generalisable rule, which is the part worth remembering:** `text.tertiary` is the floor *on the
canvas*. It is **not** a floor on a raised surface — a plate raises the ground beneath the ink and
eats the margin. Anything on a plate starts at `secondary`.

**Sage on the recomposed Eco is zero at rest.** The comp spends the page's single 0.85 anchor on the
active tab dot and nothing else, and the `.rubric`'s chapter mark loses its sage for a cream
`alpha(text.primary, 0.12)` — carried by a new `markTone` prop that **defaults to `'sage'`, so Journey
does not move.** The only sage anywhere in the pass is the transient press wash `colors.sage.soft`
(0.16) under a finger, which is inside the [[#Sustained vs. transient — the press ladder (locked 2026-06-01)|sanctioned ladder]].

The new `Choice` button is deliberately **not** on the commit ladder: `usePressAnimation`'s `fill: true`
path hard-wires `sage.emph → 0.46 → 0.62`, which is the *commit* gesture. An offer that can be ignored
does not commit, so it gets a local six-line wash from `hazeWashWhisper` to `sage.soft` instead. After
that change **no page-level surface in the app carries a filled pill.**

Full arithmetic: `.claude/design/coherence-pass-2026-09-09/TOKEN-SPEC.md` §1.

Related: [[Design System]] · [[Motion]] · [[Design Philosophy Shift]]
Source: `.claude/context/philosophy.md`

## An opaque disc is not a knockout — it is a colour match waiting to be wrong (2026-09-09)

Tiago, on device: *"The navigation bar under Tú, where it holds the back button and the settings
icon — it should be transparent."* The bar had no background. **The settings glyph did.**

Its two slider knobs were `<Circle fill={colors.background.base}>`, painted solid to hide the rule
passing behind them — a **fake knockout**, carried faithfully from the Claude Design comp, which
hardcoded `fill="#141a1d"`. It works only on a flat canvas of exactly that colour, and Tú is not
flat: `AtmosphereBackground` paints `[tint.a, tint.b, colors.background.base]` at
`locations={[0, 0.6, 1]}`, so `background.base` is true **only at the bottom of the screen**. The
chrome sits at the top, in `tint.a` — `#2a1f15` for evening. Two cold discs on a warm tint.

**The fix is to make the gap real:** each rule is two `Line` segments with a break, every element
`fill: 'none'`. A mask, `ClipPath` or blend mode was refused on purpose — `react-native-svg` has
produced device-only rendering failures on this very surface twice in one week (see
[[Known Issues & Fixes]] on `stopColor` dropping alpha), and two line segments have no such failure
mode. The break is **0.6 viewBox units measured from the knob's *painted* edge** (`r + halfStroke`),
not its radius, plus a round cap's own overhang — the one new judgment, isolated as
`RULE_BREATHING_GAP`.

**The rule, and it generalises past SVG: a shape that hides something by matching the colour behind
it is not correct, it is coincidentally right.** It encodes an assumption about its ground that
nothing checks and no test can see. A sweep of every `fill=` in the tree found this was the **only**
place binding an SVG fill to a background token — but it also found [[Known Issues & Fixes|`FooterApron`]],
an opaque `View` that is right today purely because every caller sits where the gradient has already
resolved to the colour it paints. It must occlude, so a real knockout is not available to it; a
gradient-to-transparent apron is the fix if it ever bites. Filed in `TODO.md`, not fixed.

The guard is a **render-tree walk** asserting no element in `ChromeGlyph` carries a `fill` other than
`'none'` — a walk rather than a source regex, so it evaluates the props spread and catches a `fill`
reintroduced after it. Mutation-checked both ways: restoring the fill fails it, and a zero gap fails
its companion.

## The nav's container was carrying its own contrast floor (2026-09-18)
`colors.tabBar.labelRest` shipped at cream **0.66** with a comment deriving it from *the composited chip* — cream veil over neutral seat wash over mood-tinted backdrop — and warning that lowering it puts global navigation under AA. The Claude Design canvas deletes the chip: three labels now sit over a 150dp opaque veil in `colors.background.base`, directly on the canvas.

So the floor had to be **re-derived, not inherited**. Against the new stack (base → atmosphere gradient, all four of which bottom out at `#0f1519` at the screen edge → `AtmosphereBackground`'s mood overlay, which is at full strength right under the nav and is live while held → optionally a Journey card at cream 0.04 → the veil), cream **0.60** measures **5.92:1** worst realistic and **4.72:1** even against a hypothetical pure-white backdrop under the thinnest veil the label band ever sees (0.86; the band never actually sees thinner than 0.893). 0.60 is ruled in, and the comment now records *how* it was derived rather than only its number — so the deferred v1.1 light pass can re-derive it instead of guessing.

**The generalisable half:** a contrast floor derived from a composite is only valid while that composite exists. Deleting a surface silently invalidates every floor measured against it, and nothing fails — the number just quietly stops meaning what its comment says. The guard is a geometry test asserting the label's **absolute** offset inside the veil (58.6dp, and 88dp of glyph-band depth) holds at every inset, because that offset is what the veil-alpha table, and therefore the whole derivation, rests on. (The build sheet originally asked for the *ratio* `navBottomPad / navVeilHeight` to be constant; it cannot be — veil and pad grow by the same dp, so the ratio necessarily drifts 0.213 → 0.280. Corrected in §14.)

## Two sage rungs, and a hairline that sat between them (2026-09-18)
The canvas drew the reflection's object boundary as a 26×1 rule at sage **0.55** — between the 0.34 sustained cap and the 0.85 anchor, so not a shippable value either way. Ruled to **`colors.sage.ink` (0.85)**: at the capped 0.34 rung it measures **1.75:1** on the mood-tinted lower canvas, which is an invisible boundary, and an invisible boundary is a failed one now that the card behind it is deleted.

That spends Today's one full-saturation anchor on the hairline — which is correct, because the nav's 22×1 rule is **persistent app chrome, not the screen's accent budget**. The two do not compete for the same allowance.

## Contrast ratio is the wrong instrument near black (2026-09-18)
The You map's intensity rings shipped at `affectMap.rings.alpha` **0.05** and Tiago reported the wheel as simply absent. It was rendering the whole time — at 0.05, cream `#ece8df` over `#0f1519` composites about **11 code values** above the canvas, which no phone displays at anything under full brightness. The dots had been carrying the drawing, which is why the defect only surfaced once [[Design Specs Index|his ruling]] put the wheel on screen with nothing on it.

Raised to **0.16**, one value at every entry count. Composited stroke `rgb(50,55,57)`; measured **1.52:1** on `#0f1519` and **1.56:1** on the brightest atmosphere band the map actually occupies (You passes no `moodIdx`, so there is no mood overlay — the backdrop is the plain gradient at ~24% of the viewport).

**The lesson is the instrument, not the number.** 1.11 → 1.52 *reads* like a rounding error and is a **3.2× change in the real pixel step** (11 → 35 code values). Near black, the ratio compresses exactly where the eye is most sensitive to absolute difference, so judging a dark-on-dark element by its contrast *ratio* will tell you a visible change is negligible and an invisible one is fine. Measure the composited step when the ground is this dark.

The rings are ruled **exempt from WCAG 1.4.11's 3:1**, two ways: they carry no value, label or state — every informational element on the map clears its own bar independently — and an ink budget showing that 3:1 (α 0.36) would put ~479 alpha-units into five outline circles against the dot cloud's 204, turning a field of days into a dial face. 0.16 sits deliberately **below `crumbSeparator` (0.22**, the app's own "hairline that must be seen") and 2.1× below the faintest dot.

Two corrections to the 2026-09-17 note were found in the same pass and are recorded rather than silently fixed: the worst dot hue is **`tide` `#b07d57`**, not `low`, and the true dot floor is **3.65:1** against the brightest backdrop rather than 3.98:1 against the canvas. All five hues still clear 3:1.
