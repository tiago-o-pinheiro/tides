---
tags: [product, decision, design, engagement, architecture]
---

# Echoes Almanac Roadmap

The plan for the **Echoes** tab (route key `notice`) after the card round: what a user sees in each of four states, how the data is organised, how the code is shaped, how the look is standardised, and in what order it ships. Written 2026-09-02 by the orchestrator, the same day as the `designer` verdict it is built around. Sources of truth: `.claude/design/echoes-almanac-roadmap.md` (the plan) and `.claude/design/echoes-almanac-composition-verdict.md` (the ruling on the screen) — this note is the synthesis; **the source files win on any disagreement.** It grows out of [[Eco Substance Roadmap]], whose card round (2026-09-02) it extends from the layer-off page to the layer-on one.

**The brief it answers** (Tiago, 2026-09-02): with the astrology layer off, Echoes is a few lines dropped on a screen; bring a little of Journey into it, without a card feed; when the layer is on, patterns and astrology must live together; think as a new joiner, then as the P.O.

> [!note] 2026-09-02b — founder override on density
> Tiago judged the first canvas *"cards are too big"*. The designer re-ruled in verdict §8: **no plates**. Echoes is one hero (moon 72 pt beside `68 %` and four dated stations) and a ledger of rows — eyebrow, DM Sans 22 value, one Cormorant 15/20 line, drawn world in a 96×42 right-margin slot. S2 fits one viewport (ink 652 < 662). `EchoCard` retires on Echoes; `AlmanacHero` + `AlmanacRow`; row registry with the same ids and gates. Eight locked rules relaxed under the founder's authority (verdict §8.6). Source of truth: `.claude/design/echoes-almanac-composition-verdict.md` §8 and the roadmap §0.

> [!note] 2026-09-02c — founder override on subject: context, not weather
> Tiago: *"tides is not a weather app, the weather is only the context."* Verdict §9 supersedes §8: the subject is **the user's days and what echoes back from them**. Objects, fixed order: moon line (disc 32 + one sentence) → context line (glyph 16 + one DM Sans 11 line of ≤16-char weather clauses, dropped from the right until it fits) → contact (ON) → the **finding** (lead, `noticeBody` 22/32 at 0.86) → the **echo** (the user's own past entry: resonance, first sentence in `oracleBody`, signature) → invitation / reading → closing count. One grammar: Cormorant sentence above, DM Sans signature below; **no numeral on the page**; sunset leaves; light/warmth/room retire as objects. S2 typical ink 520, hard-worst 628 < 662. **Open for Tiago (§9.6):** move Journey's memory face (anniversary → sky-echo → thread) to Echoes, or keep it on Journey and accept a page that ends at y 346 most days. Source: verdict §9, roadmap §0b.

> [!important] 2026-09-02d — founder decision: the ledger, reading at the top
> Tiago chose the ledger (§8 / roadmap §0) as *"the right approach"* and moved the weekly astrology reading to the **top of the page**, above the hero moon; free users meet the honest invitation in that same top slot; layer off, the slot is absent and the moon leads. The 2026-09-02c "context, not weather" amendment (§9 / §0b) is **withdrawn in full** — no context line, no echo move, Journey keeps its memory face. THE SKY row still yields when the reading is ready. Code delta versus the ledger: none in the rows; `selectReadingSlot` keeps its values and only its mount point moves. Source: verdict §10, roadmap §0c.

## The governing sentence

> **The graphic is the world. The caption is you.**

Echoes is the almanac of the user's own environment. Astrology deepens captions and adds at most **one** drawn object; it never adds a chapter. Mood is never drawn here. The card law from the card round — *one card, one graphic, one number, one caption; every card a different shape family; absent, never a placeholder* — now binds with the layer **on** as well as off. What carries over from Journey and You is the self **as a sentence**: a finding that replaces a caption, the days THE WARMTH's curve runs through, and the count in the closing line.

## Four states, top to bottom

| state | plates | objects, top → bottom |
|---|---|---|
| **S1** layer OFF · 0 entries · located | 3 | header → THE MOON → THE LIGHT → THE ROOM → closing line |
| **S2** layer OFF · ~15 entries | 4 | + THE WARMTH between LIGHT and ROOM; one caption may be a finding; the closing line counts |
| **S3** layer ON · free · ~15 entries | 5 | S2 + **THE SKY** (one drawn contact) → 56 → the honest Tides+ invitation → 56 → closing line |
| **S4** layer ON · Tides+ · reading ready | 4 | S2 → 56 → **the reading** (weekly horoscope, on canvas, left-aligned) → 56 → closing line. THE SKY yields |

**Ceilings — fixed in the registry, not by convention:** plates **≤ 5**, objects **≤ 7**; never two objects in the reading register, never a tail, never a second invitation, never a grid. A family that wants a place goes into a caption. Sixth registry entry is a type error.

> **Re-based 2026-09-10 (Tiago).** The raw counts were written when a chapter *was* one plate holding rows. `d63a00f6` recomposed Echoes into chapters and the shipped page has stood at **7 plates / 9 objects** ever since — over the written ceiling, with nobody reading the page as crowded, which is the tell that the metric rather than the page was wrong. The ceiling is now **chapters ≤ 4, plates per chapter ≤ 4** (horoscope · context 4 · your days ≤ 2 · planets 3). The intent — **no rack, no grid, no feed** — is unchanged and is carried by the chapter structure instead of a raw count; every prohibition in the sentence above survives untouched. Not adopted, recorded so it is not re-proposed as new: keeping a hard object cap and spending it on the planets chapter (contacts 3 → 2), offered by the designer as an opinion rather than a ruling. Canonical: `.claude/design/echoes-almanac-roadmap.md`.

**Rhythm (pt):** header → first plate 8 · plate → caption 16 · caption → next plate 36 · movement interval 56 · caption → closing line 32 · closing line → bottom 64. **Ink ladder:** numerals 0.86, all text 0.68, drawn marks 0.06–0.62, nothing at 1.0.

Day one is S1 — three drawn things and a room that is ready, no count, no placeholder, no *"start writing to see patterns"*. What returns them is that the illumination number, the sunset time, the weather glyph and (from the first Monday with kept days) the warmth curve are **new every morning without a check-in** — [[Engagement Mission]]'s *predictable daily reveal* as three numbers and a shape rather than a message; the count in the closing line is *visible stored value*, the only self-number on the page. Deliberately absent: *"N days until your first pattern"*, a warming meter, a greyed future card.

## When the layer turns on

Nothing moves. Every ON family gets a **holder**; the tail is retired rather than given a second card costume (*cards replace the floating statements — they never coexist* binds equally against prose-on-plate EcoCards under a `there is more`):

| family | holder |
|---|---|
| `current-moon-*` | THE MOON's caption (precedence: a `noticing` finding → a lunation on a natal point → the sign-aware cycle caption; never two lines) |
| `seasonal-sun-*` | THE LIGHT's caption — the season on the solar arc |
| `inner-planet-*`, `mercury-retrograde`, `transit-aspect-*`, non-moon `lunar-event-*` | **THE SKY** — first of the astrologer's existing order, one only |
| the week's contacts | the reading |

**THE SKY** is an `EchoCard` plate, not an EcoCard: eyebrow, a **96pt ring-and-chord** (cream ring 0.10, the two bodies as discs at 0.62, the aspect as a chord at 0.28; counter-clockwise, 0° Aries at top — the phase 6 natal-band grammar), **no subject numeral** (an orb in degrees fails *a number the user can falsify*), caption naming the contact and its timing. Its a11y label names planet, aspect, target and caption.

> [!warning] The visible cost, stated for Tiago
> Free astrology on Echoes goes from up to four prose EcoCards plus a *there is more* tail to **one drawn contact plus deepened captions**. It is *depth arrives in the sentence* applied where it had not been — and it is a cut. The competitor pass's loudest lesson is *never remove what was once free* (Co–Star's transit tiers, Moonly's meditations), which is exactly why this ships on a decision (below, #1) and never quietly.

> 2026-09-03 — **Signed by Tiago.** Implementation plan: `.claude/design/echoes-implementation-plan.md`.

## The AffectMap stays on You — four rules, each sufficient

Tiago asked whether the current-status wheel on You belongs here. `designer`: **no.** (1) **Mood, placed** — the locked cards spec puts mood on Today (orb), Journey (word + wash) and You (map) by name; on Echoes the graphic would be *you*, inverting the governing sentence. (2) **Motion** — nothing on Echoes loops or breathes; the map breathes at 4500 ms, and a frozen copy is a different object from the one on You. (3) **Ink** — Echoes draws in cream 0.06–0.62; the map is polychrome to 0.82 and would dethrone the 112pt moon. (4) **You would be hollowed for exactly the layer-off users this round serves** — remove the map and You collapses back into an astrology surface, undoing the detach ([[Astrology Layer]]). **You is the self — polychrome, breathing. Echoes is the world — monochrome, still.** A separate "in your days" movement was rejected on the same ground: the self is already placed, and a finding line beside a finding caption is a second holder.

## The reading — after the almanac, before the closing line

The premium weekly horoscope sits **after THE ROOM and before the closing line**, on the canvas (its `reflection.surface` shed — *prose on a plate* is banned here), left-aligned, in the reading register: eyebrow · title at 0.86 · five-line lead at 0.68 · tap to expand · sigil · date at `cardMicro`/`text.secondary` (the spec's 0.52 sat below the AA floor). It is the page's **one tappable object**. Not at the top because a 22pt title loses to a 112pt lit disc, and a week-static head on a nightly-changing page teaches *Echoes looks the same*. **One slot, one voice:** THE SKY yields when the reading is ready; pending shows beneath THE SKY.

For a free user with the layer on the same slot holds the **honest invitation** (veiled-preview spec §14): title, one soft line, one `QuietAction` in **`tone="secondary"`** — the header's Tides+ word-link already spends the page's single sage anchor. It sits **above** the closing line, never below: *a page that ends on an offer has lost its ending*. The glimpse mechanism is unchanged. See [[Tides+ Monetization]]: depth is gated, never access — every plate, the finding caption and the astrology contact are free, and the tail cut is a design cut, **never to be described as a paywall move** in copy or release notes.

## Data and code, in brief

- **No new endpoint, field or per-user job** for S1–S4. The wire stays byte-identical; the `leaning` slot never returns to `items`; THE WARMTH and THE SKY read the same `items` array old clients read. Everything computable on the device is computed there (`@tides/astro`, `solarEventsFor`, `select-week-series`, cached journey entries); the server contributes only the envelope it already serves and the horoscope it already composes.
- **Selection is pure and lives in `lib/`**, tested without React: `selectMoonCaption`, `selectLightCaption`, `selectSkyContact`, `selectReadingSlot` → `'reading' | 'sky' | 'invitation' | 'none'`. `select-notice-statement`, `derive-eco-card-meta` and `horoscope-suppression` retire with the tail, not adapted.
- **`use-notice-view` is a mega-hook by the four-value rule** (~31 returns) and is the first thing to go: three view hooks (scroll, refresh, reading slot) plus a hook per card, each called where its values are used. `Notice.view` is renamed `Echoes.view`; the route key stays `notice`.
- **The registry** — `ECHO_CARDS`, a readonly tuple, max 5, fixed order never data-ordered; a card not present renders nothing; a cut card stays registered with `presentWhen: never` (how THE AIR comes back if reopened).
- **One client flag, `echoesAlmanac`**, default off in production, deleted in Phase 5. No server switch because there is no server change.
- **Scalability:** one `/insights/active` read per open (already true) plus, for Tides+, one week-cached horoscope read. Zero marginal server cost at 1,000+ users; it removes some, since the tail's card decorations and the invite/gathering branches stop being evaluated.
- **Tests enforce the ceilings:** one composition spec per state S1–S4 asserting the object list top to bottom; a registry spec for order and the five-card cap; table-driven selector specs across OFF/ON × free/premium × pending/ready/absent × glimpse.

## Standardising the look

The almanac round established a register the rest of the app does not yet share. The work is to write it down once as `20 Design/Card Register.md` (plate, ink ladder, rhythm, caption register, the 14-char eyebrow ceiling, the numeral rules, the mark envelope, the motion), name its tokens in [[Design System]] (`spacing.movement` 56, `layout.echoes.plateInset` 64, the four plate stops moved into `packages/styleguide`), and then bring three sibling surfaces to it **after Echoes ships** — the Journey weekly reflection card, the carousel faces, the popups — one `designer` verdict and one PR per surface, after a `qa-design` sage-anchor audit. Copy: every Echoes string is a caption or a closing line; the `notice.moon.cycle.*` grammar is the template; new families `echoes.light.*`, `echoes.room.*`, `echoes.sky.*` (astrologer → psychologist → three translators), `echoes.presence.*`.

## The phased plan

| # | phase | size | note |
|---|---|---|---|
| 0 | **Reconcile** — import the Claude Design file, diff it against the verdict; answer `eco-cards-spec.md` §10 (two heroes, `EmptyMoonInvitation` collision, weather coverage via one SQL query over `MoodEntry`, `WARMTH_MIN_DAYS`); Tiago's decisions | 2 days | orchestrator + designer; exit = verdict marked *build-ready* |
| 1 | **The almanac floor for everyone** — S1 + S2 behind `echoesAlmanac`; MOON/LIGHT/WARMTH/ROOM + closing line through the registry; floating statements, patterns block and placeholders deleted with their keys; `use-notice-view` split. Layer-ON keeps hero + tail until Phase 2 gives them holders | 5 days | risk: weather coverage lower than assumed → THE WARMTH absent; the page is complete without it |
| 2 | **The layer on** — the three caption/contact selectors, THE SKY card, the astrologer's fixed order, captions in four languages | 5 days | `qa-astro` confirms the order and the *one only* rule |
| 3 | **The reading slot** — `selectReadingSlot`; reading shed of its surface, after THE ROOM; invitation in `tone="secondary"`; SKY yields; glimpse verified; `NoticeHero` retired | 3 days | paywall stanza unchanged, confirmed not assumed |
| 4 | **Retire the tail** — `NoticeSkyChapter`, `NoticeTail`, `useEcoMoreReveal`, the statement selectors and keys; `EcoCard` unregistered (stays a component) | 2 days | **ships only on decision #1**; S3 before/after screenshot on the PR |
| 5 | **Flag off, standardise, device passes** — flag default on then deleted; Card Register note; tokens; three QA passes; four locales × three font scales on the Xiaomi and the emulator | 4 days | zero high findings; `.last-sync` bumped |
| 6 | **Bring the siblings in line** — weekly reflection card, carousel faces, popups | 3 × 1–2 days | separable; each its own verdict + PR |

**~21 working days across seven PR sets, two of which (4 and 6) are optional.** Any phase after 1 can be dropped without leaving a half-built object on the page. Routing per [[Agent Roster & Routing]]: `tides-fullstack` implements, `designer` rules on every pixel, `tides-astrologer` owns THE SKY's order and content, `tides-psychologist` the captions, the three translators re-author.

## Phase 1 is built (2026-09-03, `claude/echoes-phase-1`)

Five commits stacked on `claude/eco-cards-wip-fixed-week`, per Tiago's call that Phase 1 delete the superseded 2026-09-02 card work **in place** rather than off a clean base: the almanac styleguide tokens and a tonable `WeatherGlyph`; the pure selectors (`selectMoonCycleKey`, `selectMoonStations`, `selectMoonCaption`, `selectLightLine`, `formatClockTime`); `AlmanacHero` + `AlmanacRow` + `LightRow` / `WarmthRow` / `RoomRow` + `ClosingLine` + `registry.ts`; `Echoes.view.tsx` with its view hooks; the five row eyebrows in four locales, retiring `notice.loading` / `notice.empty`. Mobile typecheck clean, 4142 mobile + 103 translation tests green with four-locale key parity. `week-warmth-card/`, `NoticePatternsBlock`, `use-notice-view.ts` and `EmptyMoonInvitation`'s Notice usage are gone; **`echo-card/` survives** for the other surfaces, and Journey keeps its own `EmptyMoonInvitation` empty state.

**The `echoesAlmanac` flag is withdrawn — decision 5 below is closed, "no flag."** Two premises were false. There is **no remote-config or feature-flag mechanism anywhere in `apps/mobile`** (the plan asserted "the existing remote-config path used elsewhere in the app"; the only server-controlled client boolean is `paywallEnabled` on `/me`, which would be a server change). And the flag had **nothing behind it**: Phase 1 deletes the chapter-era page in the same phase, so an off flag rendered the hero and the closing count with **no rows at all** — a visible regression that only a build could undo. What replaces it: **Phases 1–5 stack on one branch and merge to `main` once, after Phase 5's device pass.** The rows render whenever their own `presentWhen` says so; gating is the registry's job. If a runtime switch is ever genuinely needed, the honest shape is an additive `echoesAlmanac` boolean on `/me` following the `paywallEnabled` pattern — a decision on its own, never a default.

**The emulator pass found two defects no test could see** (2026-09-03, `tides_android12`, live account with ~30 kept days, four locales at 100/160/200%, force-stopped between scales). First, `ClosingLine` carried a `numberOfLines={2}` cap no spec named, and RN was **silently ellipsising the shipped `presence.held.moons.v1` sentence mid-word** — *"…and the moon has grown full once since the first …"*, the rest gone with no indication. Cap removed; the foot sits inside the page's own scroll. Second, `AlmanacHero`'s station row and its wrapper had **fixed pixel heights sized for 100%**, so at 160% and 200% the Portuguese and Catalan day/month forms overflowed the box and collided with the caption below; the dates now clamp to one line via `adjustsFontSizeToFit` (`minimumFontScale` 0.8) and the containers size to their content. Measured, not computed: S2 content ends at ≈600pt against a tab pill at ≈673pt — ≈74pt clear, inside the ≤662 ceiling, equivalent in EN and PT-BR. **S1 was never driven on device** — only a real 30-day account existed, so the empty state rests on a passing composition spec, which is not the same as having seen it.

**Three places the plan drifted from the real code**, recorded in `echoes-implementation-plan.md`'s Corrections section rather than fixed silently: `select-notice-statement.ts` is **not** deletable (`lib/select-room-sky.ts` imports `variantRotationSeed`, `rotation-reachability.spec.ts` imports two selectors, and the plan's own §5 keeps its ladder); `sizes.echoCard` is **not** deletable (`echo-card/lib/card-content-width.ts` reads `sizes.echoCard.margin` for its own layout); and the registry ships as `{ id, presentWhen }` tuples rather than `{ id, Row: ComponentType<any>, presentWhen }`, because the three rows have genuinely different prop needs and a uniform `any` would erase real type safety for nothing.

**One composition decision taken mid-build, for the designer's first-render review:** `useFinding`'s ladder drops `'week'` (pattern → moon → noticing → leaning). Tracing the old `week-warmth-card` caption back to `useWeekWeather` shows THE WARMTH and the old foot candidate are the **same sentence source**, and one fact in two holders is the defect `eco-screen-handoff.md` forbids. Also deferred: the hero caption does not yet eat an earned moon-finding — full ON-precedence goes to Phase 2 with the sign-aware work it couples to.

### 🔴 The stack branch cannot merge yet — layer-ON loses the astrology surface

Phase 1 merged into `claude/eco-cards-wip-fixed-week` (**PR #147**); that branch is now the stack branch and carries Phases 2–5. **PR #148 (branch → `main`) is a DRAFT and must stay one until Phases 2 and 3 land.**

`Echoes.view.tsx` mounts hero → three rows → closing line: **S1/S2 only, the layer-OFF states**. `NoticeSkyChapter`, `NoticeTail` and `NoticeHero` still exist on disk but are **referenced from nowhere** — `grep` over `apps/mobile/src` returns only their own folders. They were never on Phase 1's delete list (they are Phase 3/4); they stopped rendering as a **side effect** of deleting `use-notice-view.ts`, the hook that fed them. The roadmap's own Phase 1 line promised *"Layer-ON keeps hero + tail until Phase 2 gives them holders"* — the code does not do that.

Merging today would remove, for every layer-ON user: the sky cards (transit aspects, occupancies, Mercury Rx, lunar events — the layer's whole surface on this screen), the weekly reading, and the tail. THE SKY row replaces the first in **Phase 2**; the top slot replaces the second in **Phase 3**. **Nothing needs fixing now — but the three orphaned components are the layer-ON page until their replacements exist, so they must not be tidied away as dead code.** Next-session handoff: `.claude/design/ECHOES-PHASE-2-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)*.

**The designer's render verdict closed Phase 1** (`echoes-phase-1-render-verdict.md`, device-driven on the real S2 page). Four things shipped from it: the foot's clamp resolved by measuring the shipped TTF rather than guessing (**`numberOfLines={5}`**, and composition-verdict §8.3's char budgets are stale — they were authored for the two-line chapter this ledger replaced), guarded by a **build-time width-budget spec** so future copy fails a test instead of clipping silently; the row rhythm tightened `spacing[6]` → `spacing[5]` **between rows only**, isolated in one commit so it reverts in one line; the moon-finding wiring into the hero promoted to an explicit **Phase 2 acceptance item**, since a deferral that survives by omission is how `useMoonHero(null)` becomes permanent; and the station-column **reflow** named as a tracked follow-up, because `adjustsFontSizeToFit` treats pt-BR and ca users worse than en/es under the same accessibility setting.

**Tiago's mid-round proposal — the whole ledger inside an `EcoCard`, expanded by default with a "show less" — was declined on both halves, with reasoning stated for override.** The plate: he is right that one surface around everything is not the two-languages failure of §3.2 (that was plates *above* still-floating prose), but a plate would silence the *graphic is the world, the caption is you* grammar — the caption reads as reflective **because** it sits outside the bound — and at 550–900pt the four-stop dissolve either bands against the moving gradient or becomes an opaque fill, which is the canvas again with the sky tints and star field stripped of their reason to exist. "Show less": there is no honest collapsed state, because every object on the page passed a `presentWhen` gate to be there. The counter-diagnosis is **rhythm read as absence of bound**, which is what the tighten tests; if it fails on Tiago's own device the plate returns as a live disagreement rather than a settled decline, and the smaller proposal is a bound on **the hero alone**, where the height problem does not apply.

**S1 finally rendered on device** (pt-BR, 100% and 160%, cold-launched between): hero + `presence.zero.core`, matching composition-verdict §10.3. Getting there exposed something worth its own ticket — clearing an account's `MoodEntry` rows and location did **not** produce a zero state, because a device-side `gatheringHighWater` record and a server-side `moon-recurrence` `InsightItem` row both outlive the entries they were derived from and kept feeding the foot an earned sentence at n = 0. Filed in `TODO.md`: on an emulator that is test friction, but if any shipped path reaches it the page claims *around thirty evenings* over an empty archive, which is a false statement rather than a cosmetic one.

## Five decisions for Tiago

1. ~~**The free-astrology cut.**~~ **Resolved yes, 2026-09-04** — Tiago's directive to finish Phase 4 was taken as the yes on this decision. Accept one drawn contact plus deepened captions in place of up to four prose EcoCards and a tail? Phase 4 shipped, merged as PR #149 into the stack branch — see "Phase 4 is built and merged" above.
2. **The reading below the almanac**, against the current top-of-page hero.
3. **The affect map stays on You** — confirm; the alternative was rejected on the four rules above.
4. ~~**`WARMTH_MIN_DAYS`**~~ — **closed 2026-09-03: 1**, the shipped value.
5. ~~**Flag or no flag**~~ — **closed 2026-09-03: no flag**, and the reason is in the Phase 1 section above: the flag's premise did not survive contact with the code.

## What this session could not do

The Claude Design project *Echoes – Almanac* could not be read: the design connector needs `/design-login`, which only Tiago can run, and the public URL returns 403. Everything above is derived from the brief that produced that design (`eco-screen-handoff.md`) and from the code on `claude/eco-cards-wip-fixed-week`. **Phase 0 starts by reconciling this plan against the imported file**, and any disagreement is ruled by `designer` in an amendment to the verdict, never silently absorbed.

## Phase 2 is built (2026-09-03, same stack branch)

Eleven commits: the `℞` vector mark on `Glyph` and inline glyph segments in `AlmanacRow`'s value
string; the pure selectors (`selectSkyContact`, `buildSkyValue`, `selectSkyLine`, `selectSkyMicro`,
`selectSkyRing`, `selectMoonSignCaption`), each with its own spec and no React; `SkyRing` and the
sky row; the registry's `sky` gate live; the sign-aware moon caption; and the view wiring.

**The moon finding reached the hero, and the foot's repeat was closed structurally rather than by a
table.** `useMoonHero(null)` is gone. `useFinding` no longer *takes* `moonRecurrence` at all and
hardcodes `moonPinned: false` with a load-bearing comment — so the foot cannot repeat the hero's
line even if a future refactor rewires the ladder, which a precedence table could not have
guaranteed. A `moon-finding-single-holder.spec.ts` guards it as well.

**`useEchoesGates` grew to six returned values mid-build and was split.** Tiago's ≤4 hook cap is the
rule; the fix was a **separately-called `sky-gate.ts`**, not a wrapper composing the two — a wrapper
would have traded the cap violation for the "never re-export other hooks" one.

### The content round: 576 strings that were never needed

The astrologer's first spec proposed a **144-key** sign×station matrix — 576 strings at four
languages, inside a five-day phase. **Tiago rejected the premise** (*"why can't we use what we
already have?"*), and he was right: `packages/insights/src/catalog/` already holds four-language,
psychologist-authored prose for **every** family involved. The spec's duplicate check was real but
searched `packages/translations` for *key collisions*, and a collision check cannot find content it
is not keyed against. Full method and the per-family measurements:
[[Insight Voice & Multilingual Pipeline]].

Outcome: **14 new keys + 57 `captionLine` trims**, zero new astrological ideas outside
`transit-aspect-to-natal` (the one family measured to need them — 910 of 960 cells overflow).
`captionLine` is an **additive sibling field**; `composerOpener` was never mutated, because
`composer-contracts.spec.ts:173–198` asserts its exact shape for `stitchMoonMoodFullByNatalHouse`.

⚠️ **The caption cap is `≤ 2 lines / ≤ 96 chars`.** *"Never two lines"* in the verdict §1.1 and in
`select-moon-caption.ts` is a **precedence** rule (pick one of finding/lunation/cycle), **not** a
wrapping rule — misreading it inflated the trim estimate sevenfold. Three shipped lines now sit at
exactly 96 characters, so the build-time TTF width spec is the guarantee, not the count.

**All three locale audits ran** (`CLAUDE.md` routes linguistic authenticity to the locale agents even
when the psychologist authored the languages): **ES zero edits** — already native; **CA four**,
including two genuine Castilianisms; **PT-BR two**. Both CA and PT-BR **recovered the natal-Sun
contrast clause** the clamp had cost, by shortening a noun (`l'estat d'ànim` → `l'ànim`, 101 → 93)
and by a tense swap plus dropping the article before possessives (`está se encontrando` →
`se encontra`, 108 → 96, itself a Brazilian-vs-European authenticity gain). All four locales now
carry it.

### Open on the hero, found by Tiago on device

🔴 **The unlit limb is effectively invisible.** `MoonPhase` defaults to `unlitFillOpacity 0.10` /
`rimOpacity 0.16` and `AlmanacHero` passes neither, so at hero size on this ground a 57% moon reads
as a lopsided blob rather than a circle with 43% in shadow.

🔴 **The station dates do not share a baseline** — a *consequence* of the `adjustsFontSizeToFit` +
`minimumFontScale={0.8}` stopgap: each label shrinks independently to its own column, so unequal
labels settle at unequal font sizes. This is the **station-column reflow** follow-up, pulled into
Phase 2 because he hit it. 🔶 And `MoonPhase`'s **`mirrored`** prop is still unpassed — the
one-hemisphere limb, which must key off **latitude, never locale**. Ruling:
`.claude/design/echoes-hero-moon-and-stations-ruling.md`.

### 🔴 The row line was never converted from characters into a width

The width-budget spec written for THE SKY (`select-sky-line-width-budget.spec.ts`, `7fed2a23`)
**found a real defect rather than passing**. Measured against the shipped Cormorant TTF, at THE SKY
row's *actual* text column — device width minus two gutters minus the **96dp graphic slot the text
column sits beside** — the caption content needs **up to 6 rendered lines**. `AlmanacRow` clamps at
**`numberOfLines={2}`**, so most of THE SKY's captions would ship visibly truncated.

The premise was verified two ways before escalating: `almanac-row.tsx` renders the `line` `Text`
**inside `styles.textColumn`**, not full-bleed under the graphic; and on Tiago's own device
screenshot THE LIGHT's **51-character** caption *already wraps to two lines*, empirically fixing the
column at roughly **25 characters per line**. So the real budget is nearer **~50 characters than 96**,
before any font scaling.

**This is the *"char ceilings are not width budgets"* rule biting for real.** The content was
authored and trimmed against a `≤96-char / ≤2-line` target that was **never converted into a width**,
and the width was the binding constraint all along. It is the same class of error Phase 1 already
fixed one surface over — the render verdict resolved the *foot's* clamp by measuring the TTF
(`numberOfLines={5}`, guarded by `closing-line-width-budget.spec.ts`) and recorded that
composition-verdict §8.3's char budgets are **stale**, authored for the two-line chapter this ledger
replaced. **The row line never got that treatment.**

⚠️ **The general lesson, worth more than this instance:** a build-time width spec is only a guarantee
if its *column* matches the one the text actually renders into. A budget measured against full screen
width would have passed while the shipped row truncated — the spec earned its keep by modelling the
column beside the graphic. The hero caption is a *different* case and appears fine (it renders
full-width; the 48-char caption sits on one line).

Ruling in flight: `.claude/design/echoes-sky-row-line-budget.md`. The three moves all cost something —
re-trim the content to ~50 chars (a second four-language pass over reused catalog prose, expensive,
and CA/PT-BR run longest), widen `numberOfLines` for this row (but `AlmanacRow` is shared by all four
rows and the verdict fixes the ledger's rhythm), or accept truncation on the astrology layer's only
remaining prose surface. `SKY_LINE_MAX_LINES` is a truncation-safety regression guard only — it does
**not** assert the content fits the design intent.

### Resolved: the row line, and the hero Tiago fixed twice from his own screen

**The truncation was a layout bug, not a content problem** (`d1a7d5aa`). `AlmanacRow` nested the
`line` `Text` inside `styles.textColumn` (`flex: 1`), which shares a `flexDirection: 'row'` with the
fixed 96pt graphic slot — so the line measured ~**176dp** instead of the **~272–312dp** the verdict's
own row grammar specifies (§8.1: `line | 24 · 312`). `AlmanacHero`'s caption **already did it right**
(a full-width sibling below the disc block); `AlmanacRow` had diverged from both the spec and its
sibling component. Fixed structurally; `numberOfLines` 2 → 4 as a shared safety ceiling, and the
spec's `AVAILABLE_DP` corrected.

Re-measured on the corrected width across 236 cells: **235/236 fit ≤2 lines at 100%**. The ≤96-char
authoring target was sound all along — it had only ever been tested against the wrong column. **No
catalog prose was re-trimmed**, which matters because that content was itself the product of Tiago
rejecting a much larger authoring proposal. A 30/236 tail needs 4 lines at the 160% ceiling on 320dp
only; routed to `tides-psychologist` as non-blocking. Ruling:
`.claude/design/echoes-sky-row-line-budget.md`.

⚠️ **Two lessons, both cheap to repeat:** a width spec guarantees nothing unless **its column matches
the one the text renders into** — a full-width budget would have passed while the shipped row
truncated. And the earlier "6 lines" alarm was itself measured against the wrong column, so *a spec
finding is a hypothesis until its premise is checked*. It was checked against a device screenshot:
THE LIGHT's **51-character** caption already wrapped to two lines, which pinned the real column at
~25 characters per line.

**The hero was corrected twice from Tiago's own device** (`c0dd7300`). First: the unlit limb was
invisible (`MoonPhase` defaults `0.10`/`0.16`, and `AlmanacHero` passed neither), so a 57% moon read
as a lopsided blob rather than a circle with 43% in shadow — fixed with a **call-site override**
of `0.16`/`0.28`, the pair already shipped in Journey's `rail-node.tsx`, leaving the component
defaults correct for the five small inline glyph sites. The long-standing **`mirrored`** prop was
also finally wired, from `locationLat < 0` — **current location, never locale** (a PT-BR speaker in
Barcelona is northern). That closes the *"moon limb drawn for one hemisphere only"* item.

🔴 **Then Tiago overrode the designer's own fix.** The ruling had accepted CA/PT-BR wrapping the
station row to two lines as "honest"; on device it rendered as a **2×2 grid** and read as broken. His
call: one flex row, short numeric dates (`20/08`), and **reuse Journey's moon icon passing each
station's phase**. It is the better design *and* it removes the cause — `20/08` is roughly half the
width of `20 de ago.`, so the row fits without wrapping or shrinking type, and CA/PT-BR stop being
punished for a longer date format. The phase data already existed and was being discarded:
`selectMoonStations` returns `station: 'new' | 'firstQuarter' | 'full' | 'thirdQuarter'` per station,
which `stationLabelOf` threw away. `formatDayMonth` was **not** touched — it has eight-plus call
sites; a new `formatDayMonthNumeric` sits beside it, and `Intl` picks the locale's own field order
(`20/08` in ES/CA/PT-BR, `08/20` in EN) rather than hardcoding `dd/MM`.

**This supersedes defect 2 of `.claude/design/echoes-hero-moon-and-stations-ruling.md`.**

### The ledger plate — built, after the decline was re-examined rather than reversed

Tiago reaffirmed boxing the ledger in a card (*"consider box all the widgets in a same ecocard"*),
which render-verdict §6 had **declined** over a 550–900pt plate dissolving at that height. Rather than
overturn itself on authority, `designer` re-checked its own objections against the shipped code and
found **two of them no longer true**:

- The *"graphic bounded / caption free"* contrast the decline's strongest objection depended on **does
  not exist** — plates were retired page-wide in composition-verdict §8.6 *before* that decline was
  written, so nothing is bounded at row level to break.
- The *"moving gradient"* it expected to dissolve under a tall plate **is not there** — `SkyCanvas`'s
  horizon glow is fixed to the **viewport**, not the scroll content, and star parallax is `0.06`
  (~54pt of drift across a 900pt scroll).

**So the dissolve was real but its cause was misattributed.** It belongs to `EchoCard`'s four-stop
**gradient** dissolve, not to plates as such — and a **flat single-alpha fill holds an edge at any
height by construction**. Shipped as `echoes/ledger-plate/` (`0a7108b1`): a new primitive, deliberately
neither `EcoCard` nor the retired `EchoCard`, flat and borderless at `colors.reflection.surface` 0.06.

**What is inside, and what is not.** Hero + the four rows are in. The **finding and closing count stay
outside, below** — they are the page's ending, not the ledger. Phase 3's **`TopSlot` stays outside,
above**, because a locked rule bans prose on a plate; do not build a seam expecting it to move in.

⚠️ **The geometry identity is the load-bearing part:** margin `spacing[3]` + padding `spacing[3]` =
**24 = `layout.screenGutter`**, which preserves the content column at **exactly 312pt** (360 reference)
and 272pt (320 narrowest). That is what lets `select-sky-line-width-budget.spec.ts` and
`station-column-fit.spec.ts` keep passing **unmodified**. Stated as a rule for anyone touching this:
**if those specs need editing to accommodate a layout change, the layout is wrong** — a spec edited to
fit the code it guards has stopped being a guard. Vertical padding is carved out of already-budgeted
gaps rather than stacked on them, so the founder-signed **S2 ≤ 662** clearance holds at **660**.

**`EchoCard` was genuinely dead** (zero imports) and was deleted in its own commit (`87b9303c`) so it
reverts independently. 🔴 **That reasoning does not extend to `NoticeSkyChapter` / `NoticeTail` /
`NoticeHero`** — they are *also* referenced from nowhere and are **not** dead; they are the layer-ON
page until Phase 3. Two unreferenced components, opposite verdicts: the test is whether anything still
*depends on the behaviour*, never whether an import exists.

### The station baseline took two passes — and a test could never have caught it

Tiago's *"they are also not horizontal aligned"* was fixed once (dropping `adjustsFontSizeToFit`, one
common font size) and **was still wrong on the next device frame**. Pixel-measuring the capture:
`20/08` and `11/09` at rows 642–668, `28/08` and `04/09` at 653–679 — an **11px (≈4dp) stagger**.

The cause had moved. The labels were fine; the **glyphs above them** were not — outer stations
rendered ~26px tall against the inner pair's ~33–35px, the old `stationOuter` (14) / `stationInner`
(18) alternation from `STATION_DOT_STYLES` now carried onto the `MoonPhase` glyphs. `stationColumn`
stacks glyph → date, so unequal glyph heights pushed the labels to different baselines.

Fixed (`633f66f1`) with a fixed-height `stationGlyphSlot` (`sizes.almanac.stationGlyphSlot`, sized to
the taller glyph) so the date's position is independent of what the glyph renders. 🔴 **The
alternation was deliberately preserved** — the two middle stations straddle *now*, and the size
difference is how that emphasis is carried. Flattening all four to one size would have traded the
alignment complaint for a lost design signal.

⚠️ **`react-test-renderer` has no layout engine, so no unit test can see this class of defect.** It
was found on ink and verified on ink, at 100% *and* 160%. The corroborating detail worth reusing:
after the fix all four dates land at **653–679** — exactly where the *inner* pair already sat, which
is precisely what a slot sized to the taller glyph predicts. When a fix's measured result matches its
predicted mechanism, that is stronger evidence than the numbers alone.

### Next: Phase 3

**Handoff written:** `.claude/design/ECHOES-PHASE-3-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)* — self-contained, leading with
the layer-ON blocker and carrying what Phase 2 settled so Phase 3 cannot reopen it.

Tiago has **reaffirmed** boxing the ledger in one `EcoCard` — declined once in render-verdict §6 over
a 550–900pt plate dissolving at that height, and now his call. Being specified as *how*, not
*whether*, including whether the foot and Phase 3's `TopSlot` sit inside it:
`.claude/design/echoes-ledger-plate-ruling.md`. ⚠️ A Claude Design canvas *"Echoes Almanac"* (three
artboards) was referenced but **could not be read** — the artboards render inside the editor runtime
and text extraction returns only the editor's own code. Do not assume it was consulted.

**#148 stays a DRAFT** — Phase 3 has now closed the reading half of that debt (below); the tail is Phase 4's. *(Superseded 2026-09-04 — see "Phase 4 is built and merged" below: #148 is now ready for review.)*

## Phase 3 is built (2026-09-03, same stack branch)

Four commits. **The layer-ON blocker is closed: the weekly reading has a holder again.**

`echoes/top-slot/` holds `TopSlot` (the plan §4.4 union — `reading` / `invitation` / `none`, mounting
nothing for `none`), `WeeklyReading`, `ReadingInvitation` and `useTopSlot` (2 return values). The
reading is the old `WeeklyHoroscopeCard` with `reflection.surface` and `radius.lg` removed — text on
canvas, left, 312 wide, composition-verdict §8.1 exactly, and **the page's one tappable object**:
whole-column tap, Light haptic, `material.cardWashPress` 220 in / 320 out, expand on
`LinearTransition(duration.expand, easing.glide)`. `TopSlot` sits **outside `AlmanacPlate`, above it,
on canvas**, per [[Echoes Almanac Roadmap]]'s ledger-plate ruling §4 — the locked rule banning prose
on a plate. Pure `selectTopSlot` lives in `echoes/lib/`, three values; `'sky'` was **not**
reintroduced — it is the sky row's own registry predicate now.

**Deleted:** `notice-hero/`, `weekly-horoscope-card/`, `tides-plus-invite-card/` — a closed cluster
(only `notice-hero` imported the other two; nothing imported it). `notice-sky-chapter/` and
`notice-tail/` are **untouched**: they remain the layer-ON tail until Phase 4, and zero imports is
still not the test.

**`lunationOnNatal` is wired** (`selectLunationOnNatalMoon`), closing the middle rung of the hero
caption's precedence. It was folded into Phase 3 deliberately, because it was the same shape of
deferral that produced `useMoonHero(null)` in Phase 1 — a deferral that survives by omission twice
becomes permanent.

Suite **434 files / 4284 tests green**, typecheck clean. 🔴 `select-sky-line-width-budget.spec.ts`
and `station-column-fit.spec.ts` pass **unmodified** — verified by an empty `git diff --stat`.

### What Phase 3 found wrong in the signed specs

Recorded in `echoes-almanac-composition-verdict.md` §11, not silently applied — §10 is founder-signed.

- **§10.3's page totals are unreachable from the shipped tokens.** The top slot's own blocks land
  exactly (invitation 126, reading 244/276, gap 32); the page totals miss by −10…+6 (S3 **890** vs
  900, S4 **922** vs 928). Four pre-existing causes: the plate's `paddingTop` (+8), the blessed
  Phase 1 row tighten to `spacing[5]` (−4 per gap), ROOM's 42pt graphic floor (+4), the hero block
  summing to 94 not 96. §10.3 predates the tighten. **Row rhythm was not changed to make the number
  match** — that would be a design change to satisfy a stale table. S2's load-bearing figure still
  holds: **654 ≤ 662** under the pill.
- **§10.2's "0.85 sage anchor" does not exist.** The header `Tides+` link is
  `QuietAction tone="secondary"`, not sage; nothing on Echoes uses `tone="sage"`. The audit passes
  *more* strictly than written — nothing sustained above 0.34 — but a later reader "restoring" the
  0.85 anchor would be introducing one.
- **The moon-caption width budget measured the wrong column** — the caption is a sibling of the
  hero's block, so it renders at the full content column, not the 220dp right column. Its "no sign
  meets the ≤2-line target" finding was an artefact and its third test asserted a defect that does
  not exist. Fixed, with a real ≤2-line assertion at 360dp added. **Third occurrence of this trap**
  across Phases 2 and 3.
- **`notice.horoscope.pending` has no holder.** §10.1 puts it under THE SKY row; the row does not
  render it, so the key is now referenced nowhere. Not a regression — it only ever rendered inside
  `WeeklyHoroscopeCard` within `NoticeHero`, which the new page never mounted. Adding it to a row is
  a designer call.
- **`selectTopSlot`'s glimpse row cannot fire.** The server refuses a reading for a free account,
  and the glimpse event is written by *evaluate*, so calling it would spend the user's one glimpse
  per cooldown to render nothing. The row is implemented and tested; `useTopSlot` passes `false`
  behind a named constant. The glimpse has been unwired on this branch since Phase 1 deleted its
  only consumer — it needs a holder decision tied to the free-astrology cut, not a Phase 3 patch.

### Still owed before #148 can leave draft

**A device pass.** Everything above is spec- and measurement-based. The hero moves from y 144 to
302/420 in S3/S4, and the station-baseline follow-up is explicit that its four date baselines must be
re-checked **on ink** when hero spacing changes — `react-test-renderer` has no layout engine. Phase 4
(retiring the tail) still ships only on Tiago's free-astrology decision.

*(Both closed 2026-09-04 — see below. The device pass ran and Phase 4 shipped.)*

### Phase 3 finished (2026-09-04)

**The pending hint.** `.claude/design/echoes-pending-hint-ruling.md` ruled option **(a)**: while a
Tides+ user's weekly reading is `pending`, THE SKY row keeps its normal eyebrow, value and graphic —
today's real transit or lunar-event contact — and only its `line` swaps to
`notice.horoscope.pending`. Zero new objects on the row; the caption slot already existed and was
already typed for this register. `selectSkyRowLine` is the pure selector, lives in `lib/` with no
React; `useTopSlot` grows from two return values to **three** — `useWeeklyHoroscope`'s own status is
shared as a `readingPending` boolean rather than mounting a second `useWeeklyHoroscope` call. Shipped
in `f78070d3`.

**The device pass.** `.claude/qa-reports/echoes-phase-3-device-pass-2026-09-04.md` — Android 12
emulator, four states, two font scales. Station baselines hold at **0px variance** across all four
date labels, at both 1.0 and 1.6 scale, in both S3 and S4 — the Phase 2 `stationGlyphSlot` fix holds
under Phase 3's repositioned hero. The reading expands cleanly in place with no scroll jump; the
**share pill only appears after the reading is tapped open**, matching the share-the-sky ruling that
the affordance appears only once the user has read the thing. The sage audit on S3 found no sage
anchor at all (the header's `Tides+` link and the invitation's `QuietAction` both sampled as neutral
cream) — confirms §11's correction that no 0.85 sage anchor exists on this page. **S4 pending was
deliberately not forced**: this account already has a `ready` horoscope for the current window, and
forcing pending would mean deleting that row — which would trigger a real, billable OpenAI compose
call outside the one sanctioned per-check-in insight. Not done.

**The environment was silently broken going in.** `adb reverse tcp:8472 tcp:8472` was not set up on
the emulator; every screen the app showed for the whole session prior to the fix — including THE
MOON caption, THE SKY row, and account tier — was served from persisted React-Query/SecureStore
cache with **zero live network requests**, confirmed by `docker logs tides-server` showing no
matching request lines across three cold-restarts. Fixed and left in place. Memory:
[[reference_adb_reverse_missing_serves_stale_cache]].

Tracing a caption on-device found a real content gap the layout work sits above: THE MOON caption
leaked English on PT-BR/CA for some moon signs — cause and fix in [[Known Issues & Fixes]] and
[[reference_locale_fallback_to_en_is_a_leak_class]].

## Phase 4 is built and merged (2026-09-04, PR #149 → stack)

`NoticeSkyChapter` and `NoticeTail` — the layer-ON chapter page and its "there is more" reveal — are
deleted, now that Phase 2 (THE SKY row) and Phase 3 (the top slot) gave their content real holders.
**Tiago's directive to finish Phase 4 is the yes on decision 1** below (the free-astrology cut): free
layer-ON users now get one drawn contact plus deepened captions in place of up to four prose cards
and a tail — a visible reduction in volume, signed off rather than shipped quietly, per the
`echoes-almanac-composition-verdict.md` §8 warning about never removing what was once free.

**Deleted, confirmed zero imports outside their own folders:** `NoticeSkyChapter`, `NoticeTail`,
`use-eco-more-reveal.ts`, `horoscope-suppression.ts` (+ spec), and `derive-eco-card-meta.ts`'s
`deriveEcoCardMeta` function and its private template-matching helpers (+ spec).

**Three-way classification, the same discipline as the Phase 1 `EchoCard` precedent** (an
unreferenced component is not automatically dead — the test is whether anything still depends on the
*behaviour*):

| item | class | disposition |
|---|---|---|
| `NoticeSkyChapter`, `NoticeTail`, `use-eco-more-reveal.ts`, `horoscope-suppression.ts`, `deriveEcoCardMeta` | dead | deleted |
| `derive-eco-card-meta.ts`'s `EcoCardMeta` **type** | false positive | extracted to a new `eco-card-meta.types.ts`; `eco-card/` and Journey's `use-special-pages` repointed |
| `eco-card/`, `page-statement/`, `lib/natal-target-phrase.ts` | orphaned-for-Phase-5 | left in place; `eco-card/` stays registered for Journey's possible future use, the other two newly lost their only reader and are named for the Phase 5 sweep |

**Translation keys retired, all four locales, same commit:** 14 keys — `notice.section.sky`,
`notice.more`, six `notice.label.*` cells, `notice.frame.transit.applying`/`.separating`,
`notice.frame.lunar.meets`, and `patterns.invite`/`.layerOff`/`.hint` (already unreachable since
`tides-plus-invite-card` retired in Phase 3, swept now rather than left a second orphan).
`notice.frame.closest` and `notice.horoscope.pending` are untouched — the first is still read by the
top slot's own date line, the second is still Phase 3's open item, not this PR's to resolve.

**The Tides+ glimpse mechanism on this slot stays dormant by decision, not broken** — the server
refuses a reading for a free account and the glimpse event fires on evaluate, so wiring it now would
spend a user's glimpse to render nothing. Tides+ is a flag, never a removal, per the current
direction (root `CLAUDE.md`).

Before/after S3 screenshots (the old tail's stacked prose cards vs. THE SKY row's single drawn
contact) are attached to PR #149. Suite: 430 files / 4268 tests green in `apps/mobile` (down from
434/4284 — 4 spec files retired with their subjects), 10 files / 103 tests green in
`packages/translations`; typecheck clean.

**#148 is now ready for review** — `feat(echoes): the almanac — Phases 1–4`, head `3dcd61a6`.
Merging it to `main` is Tiago's. Phase 5 (the device matrix across all four states, the three QA
passes, and the `20 Design/Card Register.md` note) remains.

**#148 merged, 2026-09-04 (superseding the paragraph above).** Before the merge, `main` was merged
into the stack branch first (merge commit `3e1adc52`), resolving two files: `authed-app.tsx`
auto-merged cleanly — main's `paywallEnabled` gate on `useTrialWelcomeModal` and the stack's
`NoticeView`→`EchoesView` rename touched disjoint lines — and `Tides+ Monetization.md` took main's
version, a strict superset of the stack's pre-implementation draft. GitHub then merged #148 into
`main` as `07164d2e`. Semantic check before merging: `isPremium` reads are already routed through
`effectiveIsPremium()` on `/me`, so the free-while-small OR-condition that landed via `main` and the
Echoes work that landed via the stack branch don't fight over the same field.

### Phase 5 — done on `claude/echoes-phase-5` (2026-09-04), unmerged

Branched fresh off `main` `6ee70696`. Handoff: `.claude/design/ECHOES-PHASE-5-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)*.

**The device matrix ran for real, and it earned its keep.** Four locales × three font scales (1.0 /
1.3 / 1.6), cold-started each time, every capture taken with the network tunnel **proven live for
that boot** — see `.claude/qa-reports/echoes-phase-5-device-matrix-2026-09-04.md`. THE WARMTH and
THE ROOM were seen for the first time: the fixture was built (232 weather snapshots; 35 located users
across 4 cells, **clearing** the locked `MIN_LOCATED_USERS = 30` floor rather than lowering it) and
is left in place for future passes.

🔴 **Two defects that only a device could show:**
1. **The server was returning HTTP 500 on `/insights/active` and the app displayed nothing wrong** —
   a stale generated Prisma client in the container's `node_modules` volume didn't know the
   `foundingMember` column. The page rendered complete and plausible, entirely from cache. An
   environment defect, but the exact failure class §1 warns about.
2. **THE ROOM was silently absent on every cold boot with a populated cache** — and the cause was a
   race in the **shared** `@tides/react-kit` query store, not in Echoes: `setData` (behind
   `PersistedCache.seedQuery`) bumped the same `inflight` counter `fetch()` tickets against, so an
   async cache hydration landing mid-flight made the real network response discard itself as stale.
   It affects **every persisted-cache + query pair**; Echoes was just where it showed, because
   `roomSky`/`leaning`/`moonRecurrence` live outside the `items` array the cache persisted. Fixed in
   `de441fbb`, mutation-checked, verified on device. Invisible to tests by construction — mocked
   fetches resolve before hydration can race them.

**QA crew, all four passes:** zero HIGH findings remain. Design 0 high / 2 medium. Astro 0 high /
2 medium. Functional found 1 high — a `?? .en` locale leak in `captionLineOf`, a *sibling* of the
selector fixed in Phase 4 that the parity guard never covered — fixed with a guard extended to
`mercury-retrograde`, `inner-planet-in-sign` and `lunar-event-on-natal`. Linguistic independently
found the same leak plus a hardcoded `"Tides"` in the share disclosure (now `${appName}`) and a
PT-BR capitalization defect whose own spec had baked the bug in as the expected value. All fixed and
mutation-checked.

**Orphan sweep**, three-way classified, one commit each: `eco-card/` **dead**;
`lib/natal-target-phrase.ts` **dead**; `sizes.echoCard` **dead** (grepped the whole monorepo, not
just `apps/mobile`); `page-statement/` **split** — the component dead, but its two specs a false
positive, asserting grammar and copy-budget properties directly against the live translation tables,
so they were relocated to `lib/` rather than deleted with it. `Notice.view.tsx` verified fully gone.

**Two design calls, decided by Tiago:** the English tab bar's ≈330dp overage at the 1.3 ceiling on
320dp — **left as-is, revisit later**. The bare `MC` — **spelled out** (Midheaven / Medio Cielo /
Mig Cel / Meio-Céu), against both the designer's and the astrologer's recommendation to keep it
bare; `Asc` spelled out in the same pass to match. The designer found a solution that needs **no
geometry change**: a restack confined to THE SKY row, both frozen guard specs at zero diff and the
existing S1–S4 stack numbers byte-identical. See [[Card Register]].

**Not reached, deliberately:** S3 (free invitation) is unreachable by construction while
free-while-small is on — `effective-premium.ts` ORs `freeWhileSmall()` into every premium check, and
Settings reads "Yours for now" on device. S4-pending was not forced, because forcing it triggers a
real billable OpenAI call.

## Non-negotiables carried through

Today never scrolls (untouched). Popups never scroll their whole surface (the reading modal is unchanged). No streak, counter, meter or placeholder on Echoes. No sharing of anything on this page beyond what the share card already carries. Notification defaults untouched. No new AI call reachable by a free user. Wire contract additive only — `items`, the `leaning` slot, `roomSky` and `moonRecurrence` keep their shapes. Pattern findings arrive as the foot **finding**, on the engine's own gates ([[Pattern Detection (v1.5)]]) — and until 2026-09-04 they arrived nowhere at all; see below.

Related: [[Eco Substance Roadmap]] · [[Screens]] · [[Engagement Mission]] · [[Tides+ Monetization]] · [[Pattern Detection (v1.5)]] · [[Design System]] · [[Astrology Layer]] · [[Design Specs Index]]
Source: `.claude/design/echoes-almanac-roadmap.md`, `.claude/design/echoes-almanac-composition-verdict.md`, `.claude/design/eco-cards-spec.md`, `.claude/design/eco-screen-handoff.md`


### First real-device round on Tiago's own phone (2026-09-04, after Phase 5)

A debug build against the local server, on the Xiaomi 17 Ultra. Six issues, **five of them real**; the
sixth (the Tides+ header link) shared a root cause with one of the five.

- 🔴 **The Eco tab took 17 s to render** — `useMoonHero` ran the moon-station lunation search
  synchronously in `useMemo`, blocking React's commit while the Reanimated tab bar flipped instantly.
  Full measurements, and the `findLunationInstant` follow-up **closed 2026-09-04** (`7c8dc218`,
  725 ms → 0.05 ms): [[Known Issues & Fixes]].
- 🔴 **Tides+ stayed visible** with free-while-small on — `paywallEnabled` was an independent env var
  defaulting `true`. Now coupled: [[Tides+ Monetization]].
- **THE ROOM read as a category error.** *"A esta hora la mayor parte de **Tides** tiene el cielo
  abierto encima"* — the subject was the *product*, which cannot have a sky above it. Re-authored so
  the subject is the **people**, per language, across **all 14 keys** in the `notice.room.*` family
  (every one carried the same error, not just the line Tiago read). It stays non-comparative — no
  counts, no headcount — which is what keeps the ambient co-presence mechanism legitimate under
  [[Engagement Mission]].
- Settings: the name's descenders were clipped ([[Typography]]) and the questionnaire had no entry
  point ([[Screens]]).

**What the round says about the Phase 5 matrix:** every one of these was invisible to 4302 green tests
and to the emulator pass, and four of the five needed *Tiago's own account and his own eyes* — the
matrix account is layer-off and premium-free by fixture, so it never rendered the surfaces he hit.
A device matrix is necessary and is not sufficient.

## The finding gets a plate — a fourth chapter, *your days* (2026-09-10)

Between `d63a00f6` and this change **there was no pattern card**: `PatternCard` was deleted in that
commit and the pattern-detection finding rendered as the **masthead whisper**, `hazeBody` 16/22
Cormorant italic light at `text.tertiary` **0.52**, in the slot that otherwise holds the week
dateline — which it silently displaced, costing layer-off readers their dateline entirely. Ninety
days of replicated evidence was the dimmest text on the page, sitting above a weekly horoscope set
larger and brighter. Tiago's *"is this the only pattern discovered? this small notice"* was an
accurate description of the **composition** before it was a complaint about the count.

The whisper also broke G1's ≤2-line contract at 3 lines, and `CLOSING_LINE_MAX_LINES` had been
raised to 5 to stop pattern bodies truncating in it — a five-line whisper.

**Now:** a fourth chapter, **`your days`** (`notice.patterns.rubric`, already authored in all four
locales and previously unconsumed — zero new copy), holding one `AlmanacPlate variant="raised"`,
that variant's first consumer, placed between the world instruments and the planets. Spacing is
`SkyPlate`'s arithmetic verbatim: wrapper `spacing[8]` + `ChapterRubric`'s own `spacing[6]` = 56,
then `spacing[3]` to the plate. Layer-off, it closes the page.

Anatomy: eyebrow `A RETURN` / `UN RETORNO` / `UN RETORN` / `UM RETORNO` (`typography.eyebrow`,
`text.secondary`); body at **`typography.contactBody` 19/28 roman on `text.measure` 0.86**; 32/32
internal air; `plateRaised.paddingHorizontal` 28 → 24 so the plate joins the page's 48pt text
column. **No graphic** — a mark beside a statistical finding is a chart in all but name. **Not
tappable** — nothing is authored behind it. **No title** — see [[Pattern Detection (v1.5)]].

⚠️ **The body's register is load-bearing, not a preference.** With the title suppressed the body is
the sole payload and takes the register this page reserves for a sole payload (the contact card's
sentence). Shipped at `almanacLine` italic light on `text.secondary` instead, the plate reads as a
fifth world instrument with an odd label — *worse than the whisper it replaced*. The two-part plate
is not half-built: `THE ROOM` already ships as eyebrow + caption with no value slot.

**Why it keeps a rubric even at one card.** A plate with no rubric between two labelled chapters is
an orphan and no gap value saves it: at 16 it reads as a fifth world instrument, at 56 as an
unlabelled interruption. The rubric also means the second card, when it comes, is a pure addition of
one plate at 16 rather than a recomposition.

**Two things the move surfaced**, both in [[Pattern Detection (v1.5)]]: `roomEchoesStatement` was
gated on a whisper slot the pattern no longer holds, which would have had THE ROOM repeat the
plate's own sentence; and `CLOSING_LINE_MAX_LINES` stays at **5** despite looking inflated for
patterns — measured, its binding cases are `presence.held.*` and `noticing.recap.varied-range :: ca`.

**Resolved 2026-09-15:** G1's ≤2-line whisper violation from `noticing.recap`
disappears with the holder correction below. The longer observation now uses
the Pattern plate's measured body register instead of being forced into the
masthead's two-line slot.

**Corrected on device 2026-09-15:** the plate originally received only the
server `pattern` row. Client-computed noticing, provisional leaning, and the
pressure-turn fallback still occupied the masthead whisper, so the same kind of
observation changed hierarchy according to where it was computed. The Pattern
chapter is now the sole holder for all non-moon findings
(`patternRow?.body ?? finding`, with the mature server pattern winning). The
masthead carries only the kept-week fallback and is silent when the weekly
reading already names that week. Existing room/weather de-duplication keeps the
same source inputs, so moving the holder cannot make the page repeat a condition.

## The planets block becomes continuous and complete-on-tap (2026-09-15)

The shipped 1–2-row block was a supply failure, not a cap decision. The server's
14-day recent-surface ledger suppressed a valid transit after its first day,
even though the geometry remained in orb. All six current live-sky families are
now cooldown-exempt and the context schema is 14, so existing day caches refresh
once and every live phase remains eligible on consecutive days. The binary
full-chart gate is unchanged; historical partial tiers remain decode-only.

The plate keeps its calm three-row head, then admits only dated/live material to
slots 4–6. Non-Moon transiting planets may contribute at most three rows; the
transiting Moon at most one. Fresh ingresses may enter the tail, while standing
occupancies cannot pad it. The six-card page-entry sequence caps at the previous
720ms ceiling.

Cards are no longer inert. The whole card is pressable and opens the unchanged
server title/body through `PopupScaffold`, with the same cream press wash,
completion haptic, reduced-motion behavior, and accessibility semantics as the
surrounding system. Six catalog pairs are still absent pending 108 newly authored
and reviewed EN/ES/PT-BR strings; existing pair copy must not be aliased because
it would make false planet/action claims. See [[Insights & Tiers]].


## Ecos archive continuity (2026-10-29)

The person-first Ecos view refreshes its overview and bounded open threads on opening and when it becomes the active root again. Entry saves, outbox reconciliation and thread resumption invalidate both reads through the existing helpers; offline refresh retains the last successful content. A replaced kept thread returns as open when its source is within fourteen days and no decline, drop or resume tombstone exists. An active keep retains its separate chosen-date expiry.

Covered label pages stay mounted in the account-scoped surface stack, preserving their loaded evidence, pagination cursor and native scroll position through a day visit. Popping releases a page; an account switch releases the whole stack. Day-dot accessibility uses the same localized civil-date formatter as its caption. These repairs preserve the archive's stored value without new inference or AI work. Related: [[Offline Outbox & Sync]] · [[Astrology Layer]].
