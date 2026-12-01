---
tags: [design, decision, echoes]
---

# Card Register

The composition rules for the **Echoes almanac** — the ledger plate and the objects inside it. One
page, so the next person building a row does not re-derive geometry that three rulings already
settled, and does not "improve" a value whose reason is written down here.

**Scope:** `AlmanacPlate`, `AlmanacHero`, and the four `AlmanacRow` rows (LIGHT / WARMTH / ROOM /
SKY). The top slot, the finding and the closing count are *outside* the plate and are governed by
the same rulings but are not cards — see [[#Inside and outside]].

> [!warning] The one-plate model is superseded — [[Design Specs Index|the Coherence Pass]] (2026-09-09)
> Tiago approved a comp that **breaks the single `AlmanacPlate` into four**, one per instrument. The
> governing rule becomes *cada objeto en su propio charco de luz* — **a plate holds one measured or
> kept thing, and what separates things is air.** The astrology contacts likewise stop sharing a
> plate and become one card each, 16 apart.
>
> 🔴 **The caption clause below was wrong for one day, and the error is instructive.** The first
> reading of this comp said the pass moved *every caption out of its plate onto the canvas*, on the
> strength of the second half of the governing sentence (*cada frase, fuera de él*). It shipped that
> way and Tiago rejected it on device: a caption on the canvas sits between two plates and reads as
> belonging to **the card below it**, not the one above — *"Bajo la lluvia ya has escrito muchas
> veces"* (WARMTH's caption) appeared to describe THE ROOM. The caption belongs **inside** its own
> plate, bound at 16 under the measure it explains. The governing sentence's *fuera de él* governs
> the page's **voice** — title, whisper, rubrics, closing count — not an instrument's caption, which
> is part of the object it describes. See [[#Caption placement — settled 2026-09-09]].
>
> **The stale-spec trap this came from:** `.claude/design/coherence-pass-2026-09-09/tides-coherence.js`
> in the repo is an **earlier revision** of the comp than the one in Claude Design. It has no
> `voiceCard()`, no run dots, an `instrument()` with no caption slot, and only one rubric. An agent
> reading it as the contract will rebuild exactly the three defects this pass fixed. Re-export before
> trusting it.
>
> **What survives unchanged:** the governing sentence below (*the graphic is the world, the caption is
> you*) — it is in fact what the new grammar enforces more strictly, by giving the caption its own
> ground. The graphic slot stays `sizes.almanac.slot` 96×42 (the comp asked for 112 and it fails the
> light instrument by 2pt at 320dp). Silence stays a shipped state everywhere.
>
> **What changes:** the plate's four axes at once — fill `reflection.surface` → a new cream
> `material.plate`, radius 12 → 20, gutter **12 → 24** (plates finally share the prose gutter, which is
> the coherence fix), padding 12/8/12 → 20/24. Row-to-row `spacing[5]` (20) is replaced by object-to-
> object 32 with the caption bound at 16 **inside** the plate — which makes the gap from one plate to
> the next **16**, not 32, because nothing floats between them any more. `AlmanacHero` stops being a
> hero and becomes an instrument like the other three, its station row carried as that plate's
> `extra`, with the caption last.
>
> Read `TOKEN-SPEC.md` §6 and §7 before changing any geometry on this page. The figures below still
> describe what is *shipped*; they stop describing what is *intended* the moment the surface PRs land.

The governing sentence, and the reason the shape is legible rather than arbitrary:

> **The graphic is the world. The caption is you.**

The world is drawn, lit, measured and bounded. You are not. And the rule that keeps the page an
almanac rather than a dashboard: *a dashboard answers "what are all my metrics?" — every value gets
a tile, the tiles are uniform, the reader compares. An almanac answers "what was remarkable?" — a
few singular facts, each drawn as its own object, the reader remembers.*

Enforceable consequences: **one subject numeral per card**; **one column, never a grid**; **every
graphic a different shape family** (disc, arc, curve, glyph, ring); **a card with no data is
absent** — never a placeholder, never a dash, never a zero.

---

## Plate geometry (rewritten 2026-09-09 by [[Design Specs Index|the Coherence Pass]])

`AlmanacPlate` is a bare `View` — no press handling, no accessibility node, no entrance animation.
It now holds **one** measured thing; the four instruments each have their own.

| property | value | token |
|---|---|---|
| fill | `rgba(250,245,237,0.045)` | `colors.material.plate` |
| border | **none, in any state** | — |
| radius | `20` | `radius['2xl']` |
| `overflow` | `hidden` | — |
| `marginHorizontal` | `24` | `layout.screenGutter` |
| `paddingHorizontal` | `24` | `spacing[6]` |
| `paddingVertical` | `20` | `spacing[5]` |

**The fill changed hue family, and that is the point.** `reflection.surface` is *sage-tinted*; the
pass removes sustained sage from this page entirely, so the plate moved to a cream wash. The only
sage left on Eco at rest is the tab dot; `REFRESH_TINT` is a transient platform control.

**The gutter change resolves an inconsistency, it does not create one.** Plates used to sit at 12
while the header, foot and reading sat at 24, and `ReadingInvitation` had no gutter at all. Everything
is now on **24** — one left edge down the whole page.

> [!warning] The three paragraphs that used to live here are **retired**, and are recorded rather than
> deleted so nobody restores them from memory:
> - *"The column-width identity is load-bearing"* — `marginHorizontal (12) + paddingHorizontal (12) =
>   24`. Dead: the plate now pays the full 24 as margin and 24 more as padding, so the content column
>   **does narrow**, to 224pt at the 320pt width. That is the measure every new width budget is
>   written against.
> - *"Corner clearance"* — the old note leaned on `paddingHorizontal = 12 = radius.lg`. At radius 20
>   with 24 of padding the clearance is satisfied with room to spare on both axes.
> - *"The 12pt bleed is intentional"* — the argument was that a plate flush with the header reads as a
>   background tint while one bleeding past it reads as a held object. **The pass overrules it:**
>   under *a plate holds one measured thing*, objecthood is carried by the plate being **alone with
>   its subject**, not by bleeding past the text column. Four plates each bleeding 12pt past the
>   prose would read as four tints, not four objects.
>
> `AlmanacHero`'s `disc (72) + gap (20) + rightColumn (220) = 312` identity is also gone — that
> component no longer exists; the moon is an ordinary `Instrument`.

## Inside and outside

**Inside the plate:** `AlmanacHero`, then whichever rows the registry gates present, in fixed order
— `light`, `warmth`, `room`, `sky`. Nothing else: no title, no eyebrow of its own, no chrome.

**Outside:** `NoticeHeader` above; then the foot — **finding → weekly reading → closing count**.

> [!warning] Superseded the same evening — the reading is **plateless again**, and the plate was never the fix
> Tiago, on device, hours after the block below shipped: *"the weekly horoscope card can be displayed
> without a card, and it's missing on the top the date."* The plate came off. **Read the block below
> as the record of a wrong diagnosis, not as current geometry** — spec:
> `.claude/design/coherence-pass-2026-09-09/reading-date-and-plateless-2026-09-09.md`.
>
> **What the affordance was actually failing on: a typography violation, present in every plateless
> version and never once fixed.** The action line (`leerla entera`) was set in **Cormorant** — a
> *control* wearing the face reserved for what is *felt*, at prose size, in prose ink, immediately
> beneath prose. It read as prose because it **was** prose, by every rule this design system has. The
> plate was compensation for that, which is why adding a container appeared to work and why removing
> it appeared to break it again. The fix is the rule the page already had: **DM Sans Medium 14,
> sentence case — the only sans sentence on Echoes.** With the lead brightened to `text.measure`
> 21/31 (the largest, brightest prose on the page) and a sage-0.16 press wash inset 16 at
> `radius['2xl']`, there are three signals at rest and one under the finger. **The plate is not gone;
> it is asleep, and it wakes when touched.**
>
> **`RunDots` is retired.** Journey's dots are `SeamDots` — *two selectable pagination dots*. Five
> static dots borrow the shape with none of the meaning and promise pages that do not exist; centred
> under a left-ragged block they are orphaned besides. §4.6 of the spec carries an ordered fallback if
> touchability still fails on device, so there is a next move that is not "put the container back".
>
> **The durable lesson: when a fix works, check it is not compensating for a rule you already broke.**
> A raised plate did make the reading look tappable — and it worked *because* it added the object-hood
> the mis-typeset control had thrown away. Shipping it would have locked a violation in behind a
> container, on a page whose whole grammar is that voice does not sit on plates.
>
> **The block is CENTRED (`5ba19c60`, Tiago on device).** Dateline, lead and action line are all
> `textAlign: 'center'`, in all three top-slot states. The spec had argued the dateline belongs
> left-aligned on rail A so it reads as owned by the reading rather than by the rubric; Tiago
> overruled it directly. **The rubric stays left-aligned with its rule** — he did not ask for it to
> move. Centring is `textAlign` only, no `maxWidth` and no `alignSelf`, so every node still stretches
> to rail A and wraps inside it: the 200% and CA/PT-BR analysis is unaffected and the two width-budget
> specs are alignment-agnostic. The spec file carries a dated override block rather than an edited
> argument, so the reasoning survives without the next agent re-left-aligning it in good faith.
>
> **What shipped (`4f9dbac7`).** `ReadingSlotFrame`, `minHeight` 192 (`sizes.specialCarousel.faceMinHeight`),
> mounted by **all three** top-slot states so the slot is one height always and the moon cannot move on
> arrival — pending under-fills to 48 and stays that way, deliberately. Inside: dateline → 12 → body,
> all on rail A. `typography.readingLink` is redefined in place to `DMSans-Medium 14/20` — it had
> exactly one consumer, which is what made a token redefinition safe rather than a sweep, and
> `ReadingModal` is untouched. The press is **wash only**, `pressScale` removed.
>
> **The week is named once.** `selectEcoWhisper` returns `string | null` and the view passes
> `whisper={null}` rather than an empty 8pt box; when the reading is mounted it owns the week and the
> masthead falls through to the Finding. **Layer-off keeps the whisper's two-rung ladder**, so the week
> never leaves the page in any state.
>
> ⚠️ **A guard stopped biting, and was moved rather than deleted.** `composition-stack.spec.ts`'s
> *"the retired paragraph lead breaches the ceiling"* no longer breaches: plateless, the lead sits on
> the wider rail and wraps to **6 lines instead of 8**. It was re-pinned at its new figure and the
> guard it carried moved to where it now bites — a paragraph lead outgrowing the frame's 192 reserve,
> which is the shift the reserve exists to prevent. **A test that can no longer fail for its own defect
> is worse than no test**; this page has already been bitten by that once (the worklet-boundary spec,
> see [[Known Issues & Fixes]]). Two further specs moved because they measured a plate that no longer
> exists (`invitation-width-budget.spec.ts` and its `constants.ts` comment) — leaving them pointed at
> `plateStyles.plateRaised` would have left an orphaned guard passing on a measure nothing renders into.

> [!important] The superseded ruling — the reading was briefly **on a plate** (2026-09-09, earlier)
> *"Prose never sits on a plate"* held while plates were inert. The Coherence Pass ends that: the
> reading is the page's one tappable object, and **on this page a raised plate is what marks a thing
> as touchable.** Set as bare canvas prose with a small `leerla entera` beneath it, Tiago could not
> tell it was interactive at all — the defect that reopened this.
>
> The resolution is a **second plate rank**, not an exception. `material.plate` (0.045) is a resting
> ledger surface; `material.plateRaised` (0.055) is a *touchable* surface, one step above it, and it
> carries a press wash (`sage.soft` + `pressScale.subtle`) that an inert plate never has. So the
> ledger and the reading are still distinguishable — by rank and by press response, not by presence
> or absence of a container. The three top-slot states (`ReadingVoice`, `ReadingHolder`,
> `ReadingInvitation`) all sit on the raised plate so the slot cannot jump between them.
>
> Under the card, 20 down, sits the **run-dot row** — five dots at `.16 / .3 / .68 / .3 / .16`,
> centre 4pt and edges 3pt (`sizes.almanac.runDot`). It is Journey's *this opens* gesture, borrowed
> deliberately: the affordance is carried by a shape the reader has already learned elsewhere in the
> app rather than by a word or an arrow.

The reading moved down from the head of the page under the *second reading* principle: astrology
straddles the plate's seam, its **fact** inside (THE SKY row) and its **voice** outside (the
reading). Scroll order alone then says "second", with no eyebrow, ink or container announcing it —
and every account state opens on moon, light, warmth, room, which is the walk-through answer to
Apple 4.3(b). The component is still named `TopSlot`; the name is a holdover, not a position.

**It moved once more, on 2026-09-06 (`02629664`), and this is where it stops:** below the plate was
not far enough, because the finding is the reader's *own* record. The order is now *what your record
says*, then *what the sky says about the same week*, then the book closes. **The count stays the last
ink in every state** — it is the page's colophon, not its last content, and the designer refused the
tempting "reading after the whole foot": that would put a **paywall invitation** on the last line of
Echoes for every free layer-on account on reactivation day, which the composition verdict's Movement 3
already forbids, and it would read as an appendix — *exiled*, not *subordinate*. Second is a place in
a sequence; after the signature is outside the sequence.

`ClosingLine` split into `Finding` and `ClosingCount` to make room. 🔴 **Consequence for the next
reader: `closing-line/` no longer contains a component named after it** — it is the container folder
for both halves plus the shared `styles.ts`, `constants.ts` and the width-budget spec.

**Superseded 2026-09-09 for the `Finding` half.** The [[Design Specs Index|Coherence Pass]] retired
`Finding` into `echoes/eco-whisper/`, because the masthead's whisper became a **two-rung precedence
ladder** rather than one optional line:

```
1. the Finding        — when useFinding() returns non-null
2. the almanac's week  — always available; never fails
```

**The slot is therefore never empty**, which is the improvement: previously an absent Finding left the
masthead a line short and the page shifted. The direction is quoted, not invented — G11's published
precedence reads *the user's own words > the earned finding > the kept week > the world's instrument >
the room*, and the week range is the kept week at its most factual, one rung below the earned finding.

Both rungs are **astrology-independent** (`useFinding` reads pattern rows, noticing, leaning and
pressure; the week is computed on-device from the clock), so the whisper survives layer-off unchanged
in position — part of the no-hole acceptance test.

🔴 **The one information trade in the pass, stated rather than made quietly:** on a day the Finding
speaks, the week is **not** named on the Eco canvas. It remains reachable only in the reading's popup,
so **`ReadingModal`'s eyebrow must not be removed** — it becomes the sole surface naming the week on
those days.

**Outside, below:** the finding and the closing count, free-floating on canvas. Every row is a
*measured fact from the sky or the room*; the finding and count are *the page speaking about the
reader*. The plate's edge is the boundary between those two registers — the almanac, then the
signature.

The row order is a **tuple type**, not a convention: a fifth entry is a type error. A retired row
keeps its entry with `presentWhen: () => false` rather than being deleted, so it can return without
re-deriving its gate.

## The second reading — astrology's rule on this page (2026-09-05)

> An instrument says what the sky **is** and reads the same in every account state. Astrology only
> ever **reads** the instruments, only ever **adds**, and only ever speaks **after** them — one named
> row at the end of the plate, one reading just past its edge.

**The classification test:** if the sentence needs zodiac vocabulary to be true — a sign, a planet as
an agent, an aspect, a house, the word *natal* — it is astrology. If it can be checked against a
window, it is an instrument. *Moon in Pisces* is astrology by this test even though it is a position,
because vocabulary is what a reader sees, and what a reviewer sees.

**Add, never substitute.** THE MOON's caption used to be *replaced* by a zodiac line when the layer
was on, forking the page at its first sentence — an on user and an off user read different almanacs.
It is now `moonFinding ?? cycleBody` for everyone. The precedent is Settings: turning on *Daily
reminder* reveals the hour row beneath it; turning on *Astrology* un-dims the birth rows beneath it.
**A toggle in Tides adds rows below; it never rewrites a row that was already there.** A substitution
has no marker — it sits in the instrument's slot, in the instrument's type, and the reader cannot
tell a fact from a reading. An addition marks itself by position.

**The world is measured; the reading is named.** Instruments carry one falsifiable numeral (`68 %`,
`20:41`, `24°`) or a weather glyph. Astrology objects carry **no numeral** — a named contact with a
glyph, and a sigil on the reading. An orb in degrees stays banned: the reader cannot falsify it.

**Rejected, and why:** sage ink for astrology eyebrows — on a page carrying no sustained sage, that
would make astrology the only coloured thing, i.e. the 10% accent, i.e. the highlight. The opposite
of second. Also rejected: a marker on the hero substitution (a container by other means), an
astrology section with its own rubric (a chapter, i.e. a place, i.e. a fork), and a sign-keyed
closing count (reintroduces the fork at the page's last line).

**Always exactly one row.** THE SKY gained a `moon-in-sign` floor, so the layer's effect on the plate
is constant. It is a fallback *outside* the scored pool, computed from the ephemeris rather than the
insights array — so it resolves with no network, and no future change to the scoring formula can let
it outrank a real event. The astrologer's grounds: every ephemeris and farmer's almanac prints the
Moon's sign daily whether or not anything else is happening; it is the genre's own floor, not filler.

**This reverses `echoes-phase-2-sky-spec.md` §2.3** (*"an absent sky on a quiet day is honest"*),
recorded here so it does not later read as an oversight. That ruling held while the hero always
carried a cycle caption as astrology's other voice. With the hero closed to astrology, the balance is
gone, and one constant row replaces it.

**The sky no longer yields to the reading.** They are different cadences — the row is *the day's*
contact, the reading is *the week's* — and they no longer share a slot. `sky.presentWhen` is
`layerOn && contactPresent`. A reading that is not ready is **absent**, never announced.

## The ink ladder

| element | ink | alpha |
|---|---|---|
| hero numeral, row value | `colors.text.measure` | 0.86 |
| every eyebrow, line, micro, unit, caption | `colors.text.secondary` | 0.68 |
| plate fill | `colors.reflection.surface` | 0.06 |
| graphic marks | cream | 0.14 – 0.62 |

**No 1.0 ink anywhere in this component.** The plate introduces no ink of its own beyond the fill —
no title, no border, no shadow.

**The 0.06 fill is exempt from the 0.34 sustained-sage cap by category, not by special case.** That
ceiling governs `colors.sage.*` as the app's one 10%-rule accent; `reflection.surface` is a
separately-named structural wash. See [[Color & Sage Discipline]].

**There is no 0.85 sage anchor on Echoes and there never was one in shipped code.** `sage.ink` is
reachable only through `tone="sage"`, which nothing on this page uses; the header's `Tides+`
word-link is `QuietAction tone="secondary"`. The only sage present is the share pill's transient
press-ladder state. **Do not add one "back."**

**The plate is not the loudest element, by construction** — the hero disc (72pt) and the hero
numeral (30pt at 0.86) stay the largest and brightest objects. The fill sits roughly ΔE 3–4 above
the canvas: a faint held breath, not a card face. Named risk, honestly flagged: if 0.06 proves
imperceptible on device the bounded fallback is **0.10–0.12** — a floor against total invisibility,
not an invitation to keep raising it.

## The rhythm

| gap | value | token |
|---|---|---|
| plate → first foot block | 32 | `spacing[8]` (12 plate padding + 20 `foot.marginTop`) |
| finding → reading | 32 | `spacing[8]` (12 `finding.marginBottom` + 20 `readingAfterFinding.marginTop`) |
| reading → count | 32 | `spacing[8]` (`reading.marginBottom`) |
| plate `paddingTop` → hero | 8 | `spacing[2]` |
| hero → first row (`heroToLedger`) | 32 | `spacing[8]` |
| row → row | 20 | `spacing[5]` |
| eyebrow → value / numeral | 2 | local literal |
| value → line | 4 | `spacing[1]` |
| finding → closing count (no reading) | 12 | `spacing[3]` |

**One rule governs the foot: 32 separates voices, 12 binds within a voice.** There are three voices
below the plate — the measured world (ends at the plate's edge), the page speaking about the reader
(finding *and* count: one voice, two lines, one face, one ink), and the sky's second reading. The
two shortcuts to refuse: **12** between reading and count would glue a centred Cormorant colophon to
the reading's DM Sans date micro; **20** would import the plate's *interior* row rhythm onto open
canvas, where this page has only ever spent 32 and 12.

The pre-plate top-slot gap was a redistribution rather than an addition. The 2026-09-06 move is
**not** — it spends a genuine **+20**, disclosed, and only on the stacks carrying both a reading and
a finding.

**The tight interior rhythm is correct, not leftover.** It was originally justified as making the
rows read as one group against a shifting background — a job the plate now does more directly with
an actual edge. It stays because *tight, considered spacing inside a bounded region reads as
intentional density (a ledger's own tightly-set rows), while the identical spacing on open canvas
read as "not enough room to tell these apart from the background."* The two fix different halves of
the same complaint and compose without conflict.

**The double-indent does not occur.** The plate's `paddingHorizontal (12)` is the only new
horizontal inset in the chain, fully offset by the matching reduction in `marginHorizontal`. One
inset, correctly budgeted — not two stacked.

## The eyebrow ceiling

`typography.eyebrow` — DM Sans Medium **11 / 14**, `letterSpacing 1.98`, uppercase, at
`text.secondary`. Every eyebrow on the page uses it: the hero's and all four rows'.

Eyebrows are **localised strings with keys and a budget**, never hardcoded English. They scale under
`CAPTION_SCALE_CEILING = 1.6`.

## Numeral rules

**One subject numeral per card.** A number never appears in Cormorant; a felt sentence never appears
in DM Sans. See [[Typography]].

| role | token | face | size |
|---|---|---|---|
| hero numeral | `typography.almanacHero` | DM Sans Medium | 30 / 34, `letterSpacing -0.6` |
| row value | `typography.almanacValue` | DM Sans | 22 / 26, `letterSpacing -0.2` |
| unit, micro, station date | `cardUnit` 16/20 · `cardMicro` 11/14 | DM Sans | — |

Numerals and their units/micros sit on a shared **baseline-aligned row**, and scale under
`MEASURE_SCALE_CEILING = 1.3` — a tighter ceiling than captions, because a numeral that grows breaks
the fixed graphic column beside it.

**The one exception — THE SKY row with an angle target (2026-09-04).** When the contact's target is
an angle (`MC`, `Asc`), the angle is spelled out in full — Midheaven / Medio Cielo / Mig Cel /
Meio-Céu — and the shared row cannot hold it: the word plus its weekday micro measures 219–264dp at
the 1.3 ceiling against a **176dp** floor at 320dp, failing in every locale (pt-BR fails even at
rest). So the target word drops to its **own line** below the planet + aspect-glyph line, and the
micro drops to a **third** line. The angle word and the micro never share a line.

This is a **restack, not a geometry change**: the plate, `sizes.almanac.slot`, `STATION_COLUMN_WIDTH`
and `RIGHT_COLUMN_WIDTH` are all untouched, and LIGHT / WARMTH / ROOM never set `continuation` and
render byte-identical. Both frozen guard specs stayed at zero diff. Tiago chose the spelled-out
register over the bare abbreviation (2026-09-04), against the designer's and astrologer's
recommendation to keep it bare; `Asc` was spelled out in the same pass so the two match.

## Caption placement — settled 2026-09-09

**A caption lives inside its own plate, last, bound at 16 under the measure it explains.** Not on the
canvas between plates.

The reason is not taste, it is proximity: a caption set on the canvas has a plate above it and a
plate below it, and Gestalt proximity hands it to whichever is nearer — which on this page was the
one *below*, because plate-to-plate air was symmetric. WARMTH's caption read as THE ROOM's. Putting
it inside makes ownership structural rather than a matter of measured air, and it survives every
font scale, locale length and future row insertion without re-tuning.

**What this cost, and what paid for it.** Inside the plate the caption loses the plate's own 24pt
horizontal padding on both sides — measure drops **272 → 224** at 320dp. Fifteen of the 48 moon-sign
captions reach a fifth line at the 160% ceiling, so `ALMANAC_LINE_MAX_LINES` went 4 → 5 rather than
clip mid-word. **That raised ceiling is a debt, not a fix** — the real fix is shortening those cells,
and it is a content job for [[tides-astrologer]]. `select-moon-sign-caption-width-budget.spec.ts`
pins the count (17 cells over the 2-line design target at 360dp) so the debt stays visible instead of
quietly becoming the norm.

## The three rubrics

The page is three announced movements, not a stack: **tu horóscopo semanal** → **el contexto a tu
alrededor** → **los planetas sobre ti**. A rubric is a 32×1 rule at `ink 0.12`, 12 across, then
Cormorant Italic 15/20 at tertiary. Rhythm is identical for all three — **56 above, 24 below**.

Each rubric is **mounted with the movement it announces**, never independently: the horoscope rubric
is inside the top-slot's conditional, the planets rubric inside the contacts'. That is what makes
layer-off leave no hole — an empty rubric is impossible to render because there is no code path that
renders one. `Echoes.view.spec.tsx` asserts 2 rubrics with astrology on, 1 off, by key.

> [!caution] `notice.horoscope.rubric` names *horoscope* on the almanac's primary surface
> Tiago asked for that wording explicitly. Flagged once because it runs against the
> [[Direction Memo|2026-09-03 direction]] (*astrology is a second reading, never the identity*) and
> the Apple 4.3(b) framing, both of which turn on what Eco says it primarily is. `tu lectura de la
> semana` is the one-line alternative if the store position ever needs it back.

## Caption register

Captions carry what is *felt*, so they are Cormorant Italic Light throughout.

| role | token | size | clamp |
|---|---|---|---|
| hero caption | `typography.hazeBody` | 16 / 22 | **≤ 2 lines** |
| row line | `typography.almanacLine` | 15 / 20 | **≤ 4 lines** (ROOM: ≤ 2) |
| finding, closing count | `hazeBody` | 16 / 22 | ≤ 2 lines; count centred, measure 280 |

> 🔴 **The moon caption's `≤ 2 lines / ≤ 96 chars` is a *precedence* rule, not a wrapping rule** —
> it picks *one* of finding / lunation / cycle. Misreading it as a wrapping rule once inflated a
> work estimate sevenfold.

Captions scale under `CAPTION_SCALE_CEILING = 1.6`. The closing count is the **only centred line on
the page** — the colophon. One finding per page; the row it concerns keeps its own *descriptive*
line, so nothing is stated twice: the row says the week, the foot says you.

## The mark rule

Every row's graphic lives in a fixed **96 × 42** slot (`sizes.almanac.slot`), and each is a
different shape family:

| row | graphic |
|---|---|
| THE LIGHT | arc 96 × 24 — chord 96, height `24 × min(daylight/16h, 1)`; stroke 1 lit at 0.30; feet r 2.5 at 0.45; **no horizon line** |
| THE WARMTH | curve 96 × 20 — stroke 0.7 at 0.28, calendar-true x Mon–Sun, one mark (the high) r 3 at 0.62; **no baseline, nothing at unkept days** |
| THE ROOM | `WeatherGlyph` 24 at 0.38 |
| THE SKY | ring-and-chord 24 — ring 0.7 at 0.14, bodies r 2.5 at 0.62, chord 0.7 at 0.28, 0° Aries top |

**The envelope: every mark is r ≥ 2.5 *or* ≥ 0.45 alpha; strokes are lines.** Below that a mark
reads as dust, not data — and **nothing decorative renders behind a measurement** (an ambient star
once landed inside the warmth band, at dot size and dot alpha, in the empty third where Tuesday
would have been).

The hero moon disc is 72pt at 0.16 / 0.28 ink; stations use a fixed **18pt glyph slot** so the
outer/inner size alternation never shifts the date baseline, in **52pt** columns. The next station
is marked by **scale *and* name — never colour alone**.

## Motion timings

`AlmanacPlate` itself has **no entrance animation, no `LinearTransition`, no `layout` prop.** Its
size is deterministic at mount — `rowIds` is computed synchronously from the gates before first
paint — so there is nothing to animate into. It is background chrome, like `SkyCanvas`, not a
staggered content slot.

The page's own choreography (`notice-enter-choreography.ts`) staggers title → hero → each
row → finding → reading → count (reordered 2026-09-05, and again 2026-09-06, to follow the visual
order — the stagger walks the page's own order and no delay value has ever moved to achieve it):

| value | token |
|---|---|
| first beat | `delay.beat` = 120ms |
| per-row stagger | `stagger.list` = 60ms |
| fade duration | `duration.gentle` = 220ms (rows: `duration.breeze` = 520ms) |
| reduce-motion | `duration.normal` = 180ms, no stagger |

**Deceleration only** — no spring, no bounce, no elastic, no looping. Decorative motion is a failure
state, not a flourish. See [[Motion]].

## Height budget

The measured page stack, confirmed against the real StyleSheets by `composition-stack.spec.ts`:

| state | height |
|---|---|
| S1 | 512 |
| **S2** | **654** (≤ 662 — 8 to spare; the one load-bearing figure) |
| S3 | 918 |
| S3 + a spelled-out angle | 946 (+28) |
| S3 + a spelled-out angle with a weekday micro | 964 (+46) |
| S4 | 950 |
| S4 + a two-line reading title | 982 |

Only **S3** carries the SKY row, so the angle-continuation restack (see *Numeral rules*) is the only
thing those two conditional figures describe; S1 and S2 are unaffected and their numbers are
unchanged. Echoes is a `ScrollView`, so neither conditional figure is a hard ceiling.

**This table was wrong twice, so read it against the spec, not against memory.** It carried
S3 890 / S4 922 while the shipped spec asserted 898 / 930 — **stale by 8**, the plate's own
`paddingTop` on the stacks with no top slot, recorded in the spec's header and never copied here.
The figures above fold in both that correction *and* the 2026-09-06 **+20**, and every one was
re-measured by `composition-stack.spec.ts` at `02629664` rather than arithmetic'd. **S1 and S2 did
not move by a point**, which is the whole reason the founder-signed 662 pill clearance survives the
move. The signed §10.3 table in `echoes-almanac-composition-verdict.md` is deliberately *not*
updated: drift is recorded, never applied.

The earlier 506 / 652 / 900 / 928 / 960 figures are **descriptive history, not a target to re-hit**.
The plate contributes a fixed, scale-independent 20pt (8 top + 12 bottom) regardless of how tall its
content grows; Echoes is a `ScrollView` and absorbs the rest — unlike [[Screens|Today]], which never
scrolls.

---

Related: [[Design System]] · [[Typography]] · [[Color & Sage Discipline]] · [[Motion]] ·
[[Echoes Almanac Roadmap]] · [[QA Crew]]

Source: `.claude/design/echoes-ledger-plate-ruling.md` ·
`.claude/design/echoes-almanac-composition-verdict.md` (§8.1, §10, §11) ·
`.claude/design/eco-card-component-handoff.md` · `.claude/design/eco-cards-spec.md` §2.6 ·
`.claude/design/echoes-hero-moon-and-stations-ruling.md` · `.claude/design/echoes-sky-row-line-budget.md`

---

## The contact card — one plate per contact (2026-09-09, `e98c5e9c`)

`apps/mobile/src/modules/tides/echoes/contact-card/` + `lib/build-contact-identity.ts`.

The [[Design Specs Index|Coherence Pass]]'s answer to Tiago's brief: *"I want these to feel like
individual cards — separate objects, each one a single contact between a moving planet and my birth
chart."* Contacts stopped sharing one plate. Each is its own, **16 apart** — grouped as a set by air
rather than enclosed in a box.

**Composition**, top to bottom inside the plate:

| part | token | note |
|---|---|---|
| eyebrow ⟷ date | `typography.eyebrow` / `contactDate`, one baseline, `space-between` | the *species* of contact (`UN CONTACTO` / `UN PASO` / `UNA TENSIÓN`) — DM Sans, because it is a label |
| the two bodies | `typography.contactName` + three `Glyph`s | planet glyph · name · **middle glyph** · target |
| the sentence | `typography.contactBody` (Cormorant roman 19/28) | **the largest thing on the card** — this is what lifts it out of the instrument register |

**The middle glyph is the real aspect, not a middot — and this was nearly an information loss.** The
comp drew `Sol · Medio Cielo` with a typographic middot, because the design environment had no glyph
font. Shipping it literally would have **deleted the aspect from every card**, which the brief's
*"fix the coherence, not the content"* forbids. `buildContactIdentity` emits the actual glyph on all
five families — an aspect for `transit-aspect-to-natal` and `lunar-event-on-natal`, the sign for
`inner-planet-in-sign` and `moon-in-sign`, the retrograde mark for `mercury-retrograde`.

**🔴 The a11y consequence, and the reason `ContactIdentity.spoken` exists.** A `Glyph` is an SVG; it
**never reaches an `accessibilityLabel`**. So a card whose meaning lives in its middle glyph would
read to a screen reader as *"Sol. Medio Cielo"* — two names and no relationship, which is the whole
content of the card. `buildContactIdentity` therefore returns a parallel `spoken` string carrying the
glyph's own word (*conjunción*, *retrógrado*, the sign name), and the card's label is assembled
`[eyebrow, date, spoken, body]`. **Any future glyph added to this card needs its word added to
`spoken` in the same commit**, or the card goes silent on the thing it is about.

**Silence, as everywhere on this page.** The card returns `null` when its eyebrow key, identity or
body is absent. Up to three cards, often one, sometimes none — and at zero the rubric leaves with
them: no empty state, no placeholder, no dash. Frame 4b of the comp draws the one-card case
deliberately, to show the block does not change shape.

> [!note] The cap is moving to 5–6 (Tiago, 2026-09-09) — not yet implemented
> On device, two weak rows made the block look like it was ignoring a full natal chart: *"what's the
> point of only showing Mercury in Virgo?"* Tiago chose a middle over the comp's three and over
> uncapped. **Raising `SKY_PLATE_MAX_ROWS` alone is the wrong change** — the question is which
> contacts earn slots 4–6, and that is [[tides-astrologer]]'s ladder to extend, not a number to
> bump. Uncapped was refused for the reason this whole pass exists: a ten-card sky is an instrument
> panel again.

### The contact's reading rises as a sheet — a second popup register (2026-09-16, `e9e3a0fa`)

Tiago, using the app: *"it's opening the card in full screen; the popup for this should not be full
screen, but in a glassmorphism style — once touched it should open from the bottom to middle of
screen, and make the background blur."* Spec:
[[Design Specs Index|`echoes-contact-card-three-rulings-2026-09-16.md`]] §3.

**Scoped to this card on purpose, and Tiago made that call knowing the cost.** `PopupScaffold` is
shared with the reflection, anniversary and weekly-reading modals; those keep the full-screen
register. Tides now has **two popup registers**, which is a deliberate exception to *consistency is
emotional safety*, not a drift into one.

**The architecture is what keeps it an exception rather than a fork.** `PopupBody` was extracted —
emblem · identity · title · reading · foot · close — and `PopupScaffold` and the new `PopupSheet`
both render it. So the two registers differ in their **outermost container only** and cannot diverge
in behaviour: the per-line falloff physics, the close contract (`lib/close-with-haptic.ts`) and the
reading's scroll law are one implementation. **`popup-scaffold.spec.tsx` passing byte-unchanged is
the proof the other three modals did not move** — if a future change makes that file need editing,
the public API has moved and the extraction has failed.

**Height is a clamp, not arithmetic:** `clamp(content, 0.42H, min(0.86H, max(0.66H, chrome + 5-line
floor)))`, chrome **measured** (`content height − reading height`, both from `onLayout`) rather than
estimated. ⚠️ **The reading container is `flexShrink: 1`, never `flex: 1`** — `flex: 1` sets
`flexBasis: 0`, the zone pins at its floor forever, and "shrink to content" silently cannot happen.
That trap had to be fixed at *two* levels: the wrapper and the inner `Animated.ScrollView`.

**Glass is the plate, raised** — `material.sheetGlass` cream at 0.06, one step above `plateRaised`,
`radius['2xl']` on the top corners only, one hairline where glass meets air, `blur.sheet` 40/44
(**lower** than `blur.modal`, because it stacks on an already-blurred backdrop). The backdrop keeps
`blur.modal` + the warm tint at ~22%, below the generic 40–60% scrim guidance and justified by
measured ~8:1 foreground contrast: a 40–60% black scrim would turn the backdrop into a wall and
destroy the *you are still here* reading that motivates a sheet at all. **The `StarField` does not
survive** — stars are the reading chamber's interior atmosphere, not an effect laid over an app you
can still see.

`identityEstimate` / `usePopupOrbSize` are **not** ported: they size the mood orb, and this popup
passes an `emblem`, so the value was already being discarded. `usePopupOrbSize` stays alive for the
three full-screen popups that do use the orb.

⚠️ **Never seen on a device.** The first-frame rise (the sheet's `onLayout` races the entrance and
falls back to `softMax` until it measures), Yoga's auto-height for the shrink register, two stacked
blurs not going milky, the hairline against the `2xl` radius, drag-vs-scroll at 40 dp, and the 200%
font-scale case where `hardMax` takes over are all unconfirmed.

### 🔴 Two ways a contact's date goes missing, both shipped at once

Fixed 2026-09-09; both are the kind that read as cosmetic and are not.

**The weekday with no day number** (`sábado`, not `sábado 12`). `selectSkyMicro` returned
`t(weekdayLongKey(…)).toLowerCase()` and stopped. A bare weekday is ambiguous across a 31-day
window — it names *a* Saturday, not *the* Saturday — so the card silently understated its own
precision.

**The passage row with no date at all** (`UN PASO / Mercurio · Virgo`). `contactOf`'s
`inner-planet-in-sign` branch hardcodes `exactAt: null`, and correctly so: **a passage has no
instant.** The date slot was therefore not empty by accident but empty by structure, and no amount of
formatting would have filled it. The fix names the day the sign window *closes* (`hasta el 21`) from
`contextJson.windowEnd` — a field the wire has always carried and `encodeEcoInsightContext` already
whitelists, so this is a client-side read, **not a contract change**. It stays silent when the end is
more than 31 days out, since a bare numeral is only unambiguous inside one month's reach.

**The knock-on that nearly shipped:** adding the day numeral pushed 8 of 16 eyebrow+date rows past
224dp at the ×1.3 ceiling (was 3). Neither half may truncate — the eyebrow is the card's species and
the date is its whole precision — so the head row wraps (`flexWrap`, both children `flexShrink: 0`,
date `marginLeft: 'auto'`) and the spec pins each half fitting alone at ×1.3 **and** ×1.6 in all four
locales. Worst case is pt-BR: eyebrow 161.1, date 152.4, against 224.

**Dynamic type:** the name row and the eyebrow⟷date row take **×1.3**, not the ×1.6 the prose takes.
The pass's §9.4 records why: at 1.6 the eyebrow-and-date baseline has *zero* slack on the narrowest
device, so the ceiling departs from the brief's blanket figure precisely to keep the brief's own named
tight case truthful.

### The 31-day silence is lifted, and the head row dissolves with it (2026-09-16, `6cc05197`)

Tiago, on device: *"not all of them is showing the date — I have venus retro on scorpio and no date is
showing."* Reproduced exactly: Venus ingressed Scorpio 6.2 days earlier and leaves **2026-10-25,
38.8 days out** — just past the 31-day reach the entry above set. **The rule was right and the format
was the limit.** A bare numeral (`hasta el 25`) cannot reach past one month, so the silence was the
honest answer *for that format*. Ruling 2 changes the format instead of the rule: past 31 days the day
takes its month (`hasta el 25 de octubre`), and the window opens 31 → **365**, which is where the same
ambiguity returns one unit up. The instant form moves 6 → 365 the same way, the near forms unchanged.

**Reuse, not a second month list:** `${month}` is `you.natal.sky.month.*`, which already carries its
own connective — the machinery that exists because Catalan elided *de* before a vowel, and which
still governs how the connective is stored now that [[Translation Pipeline|Catalan is retired]].
`month-connective.spec.ts` is the guard that nothing doubles it, and both new keys were added to it.

**🔴 The head row could not hold the longer date, and not marginally.** Spanish `hasta el 28 de
septiembre` beside its eyebrow needs **363.1 dp of a 304 dp measure** at the ×1.3 ceiling — it
overflows at *ordinary* reading size on every phone ≤360 dp. The `flexWrap` fallback the entry above
introduced would therefore have become the **normal** state in the most important locale, which is not
a fallback. So the eyebrow⟷date row is deleted: **the date leaves for its own left-aligned line under
the name**, near and far alike, one datum one slot — the order the reading modal already used. It
drops to `text.tertiary`, takes `marginTop: spacing[2]`, and carries no `numberOfLines`, because the
widest far date at the ceiling is 189.0 against 224 and can no longer wrap or truncate. The a11y label
reorders to `[eyebrow, spoken, date, body]` to follow the eye.

### The constellation returns to the plate's corner (2026-09-16, `fbe75398`)

Tiago: *"previous versions of this card show the constellation in the background — check git looking
back for changes and recover it."* It was never removed on purpose: it lived on `EcoCard`, which the
almanac plate superseded, and died with it in `b4202861` ("remove the dead eco-card component"). The
component survived — the share card still uses it — so this was re-wiring, not resurrection.

⚠️ **The values that shipped were drift from the values that were authored.** The authoring commit
(`4fcadc05`) specifies hero `96 / 0.32 / 0.10`; the live code carried `104 / 0.5 / 0.16`. The plate
takes the *authored* register and one step quieter again — `lead 84/0.30/0.09`, `ambient
64/0.20/0.06` — because the plate's fill is **cream** where the old card's was sage, the body grew to
Cormorant 19/28, and up to six plates stack. Lead 84 is not taste: it is the largest value for which
`24 + widestEyebrow@1.3 + size ≤ 272` holds with zero overlap on a 320 dp device.

**Anchored `{top: 0, right: 0}`, i.e. flush**, so `AlmanacPlate`'s existing `overflow: hidden` +
`radius['2xl']` shaves the outermost dots and the asterism reads as *printed on the page* rather than
placed on it. Cascade is positional: `index === 0` is lead, every other row ambient, no promotion.

**A signless row gets no figure at all — not `'default'`.** `transit-aspect-to-natal`,
`lunar-event-on-natal` and a null-sign Mercury Rx render nothing. Here the figure's job is to picture
the sign the row already names, so where there is no sign there is no picture; the share card's
`'default'` stays correct because there it is ambience, not a datum. (`moon-in-sign` appears in the
ruling's table but never reaches this card — `selectSkyEyebrowKey` returns `null` for it and the card
early-returns. Pinned as a test rather than written as an unreachable branch.)

⚠️ **Never seen on a device.** The tightest number in the whole spec is the lead figure's clearance
over the Spanish eyebrow band: **2.0 dp** on a 320 dp device. Also unconfirmed: whether the clipped
dots read as printed or as a rendering bug, and whether one lead plus five ambient figures reads as a
page rather than a texture.

### 🔴 Two branches that shared no files were still entangled, through tests (2026-09-16)

Worth carrying beyond this card. Rulings 1–2 were implemented while the checkout sat on an unrelated
**Codex Spanish plain-language branch**, so the specs written alongside them pinned *Codex's* Spanish
as literal expectations — the width budget asserted the widest eyebrow was `es` / `CAMBIO DE RUMBO` /
162.0 dp, and three a11y cases asserted whole Spanish sentences. The two workstreams had **zero file
overlap** (verified with `comm` over their commit file lists, which is why every cherry-pick applied
cleanly), and they were still coupled: separating them onto independent branches turned 5 specs red
on `main`'s Spanish, where the widest eyebrow is `pt-br` and es is `UN GIRO`.

**This is a branch-order bug, and re-pinning is not the fix** — it only moves the breakage to the day
the other branch merges. The specs now assert the **geometric constraint** (the lead figure clears the
widest eyebrow, whichever locale supplies it, measured from TTF advances) and the **label
composition** (`[eyebrow, spoken, date, body]` in order), both invariant to which copy pass is in the
tree. **Lesson: a file-overlap check does not prove two branches are independent — a spec that pins a
copy string couples them through the catalog.**
