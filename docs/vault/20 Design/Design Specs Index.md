---
tags: [design]
---

# Design Specs Index

The canonical design specs live in `.claude/design/`. The [[Agent Roster & Routing|designer]] agent specifies; `tides-fullstack` implements. This is a catalog — open the file for detail.

> **Local-only since 2026-10-18 (Tiago).** `.claude/design/`, `.claude/qa-reports/`, `.claude/plans/` and the legal working files are gitignored (`d702f4b1`). They are still on the working machine, but a fresh clone has only the three spec-read docs (`callback-card-copy.md`, `daily-insight-depth-brief.md`, `daily-insight-prompt-2026-10-07.md`) and the published legal documents. The paths below name files on that machine or in git history (`git log --all -- <path>`). This vault is the tracked record of what they decided. #housekeeping

> **Housekeeping 2026-10-07.** Session prompts, handoffs, recaps and state files (`*-SESSION-PROMPT.md`, `session-handoff-*`, `SESSION-RECAP-*`, `RECAP-*`, `PHASE-7-HANDOFF`), executed plans in `.claude/plans/`, shipped pattern-detection copy drafts, and every Catalan-only copy document were removed from the repo. Mentions below are kept and marked *(removed …, in git history)*; `git log --all -- <path>` recovers any of them.

## Screens & features
- `design-system-coherence-2026-09-08.md` — **The one grammar** (three passes; **A–E merged and device-verified 2026-09-08**, **5a/1 in build 2026-09-09**, on `claude/design-coherence-integration`). Commissioned after Tiago's device pass: *"the whole application needs a full design logic, pages are looking different. Journey and Today are in sintonía, but the rest looks off."* **The diagnosis:** Today and Journey share a script nobody had written down — *the page speaks before it shows*: a Cormorant title in `text.primary`, one receded whisper, then the canvas carries *voice* and a plate carries *a kept or measured thing*, in the order masthead → voice → plates → colophon. Eco inverted exactly that (it plated the world and floated the page's own speech below — literally what Tiago read as *"a weather card with floating texts"*); You had no title and changed axis mid-scroll across 56pt of bare air. Stated as **eleven checkable rules G1–G11** (§1.3), extended to every non-page surface by six sheet rules S1–S6 with a consolidated **exemption register (§4.9)** — onboarding gets six explicit exemptions rather than being forced into a shape it should not take, because *an unstated exemption is how the drift started*. **The measured cause of the drift** (§4.1) was small and concrete: five dismiss words in three type styles, three uppercase-tracked eyebrow tokens, two sheet grabbers, **five sizes for the app's first Cormorant line**, and 20/40pt values off the rhythm — PR E collapsed each to one. **G11 (no echo)** has a live defect behind it: `lib/room-echoes-statement.ts` was fully built, spec'd and multilingual-aware with **zero callers**, so Eco could state the same weather fact twice in one scroll; PR B wired it *and widened it* for a second echo pair nobody had seen (THE WARMTH's held line vs THE ROOM, both able to name rain or cloud on the same plate).
  **⚠︎ The third pass (2026-09-09) superseded the second pass's placement of the astrology cards**, on Tiago's device instruction — *"astrology shouldn't be inside there, it should be somewhere else. The Weekly horoscope should be at the top and then add the transit over natal chart in a block."* So **THE SKY row (`EL CIELO`) retires from the almanac** via the registry's own retired-row rule (`presentWhen: () => false`, never deleted, so it can return); **the weekly reading becomes a centred face at the TOP of Eco**, above the moon hero; and the transits become a **second `AlmanacPlate`** under the rubric **the planets over you**. **Updated 2026-09-15:** the block has a three-row head and a quality-gated tail up to six, with planet/Moon caps; every row opens the complete server-authored interpretation in `PopupScaffold`. The world's plate keeps moon, light, warmth, room only. **Ruling #4 is marked superseded in the document with Tiago's own words — do not re-argue it.** **G4 was amended rather than quietly broken:** astrology speaks either as the page's *voice* (before the plates) or as a *plate of its own* (after the world's plate); it never sits inside the world's plate.
  **§2.11 records a 4.3(b) exposure plainly rather than hiding it:** the layer is **on by default** (`astrologyEnabled ?? true`), so an App Review account on a fresh install sees a horoscope as the first thing under the title — the strongest reading of astrology-as-identity, against [[Direction 2026-09]]'s holding that astrology is *a second reading of the same sky, never a fork and never the identity*. Identity now rests on the almanac's **size** and the **layer-off composition** rather than on position, which is why **layer-off must stay byte-identical (stacks S1/S2)** — that page *is* the 4.3(b) answer and must not drift as a side effect. Tiago was told the risk and chose it.
  **PR 5a does not merge without `tides-astrologer` confirming §2.2's selection rule** — the shipped comparator was written to pick *one* contact, and taking its top three as an ordered list is not automatically defensible (verdict: `.claude/design/sky-plate-selection-verdict-2026-09-09.md`). §2.2 also records a pre-existing bug 5a closes: `candidatesOf` does not exclude natal-Moon lunar events, which belong to the moon hero.
  **Also ruled** (eight items Tiago declined to adjudicate — *"I just want the design to look the same across all pages"*): tab labels **`You` / `Sky`** (his plainer wording over the designer's *your days · your sky*), the weekly reading moving from inline expand to a `PopupScaffold` face, **no stars behind the Sky tab**, Eco keeping the count as its colophon while Journey's line becomes a *"Kept since <month>"* whisper. **Must not be bundled:** E into 2/3/4 (a token PR that also moves screens is not revertible). ⚠︎ **Device-verified 2026-09-08** (`.claude/qa-reports/device-verification-2026-09-08.md`, 13 screenshots, Android 16) — that pass found the open [[Known Issues & Fixes|ROOM row truncation]]. **Still unverified:** PR 1's Android <12 blur path, check-in step 2 with a real keyboard, and the You/Sky underline glide's smoothness. **Vault follow-up:** after PRs 2–4 land, §1.3 and §4.1 come into [[Design System]] verbatim and §4.9 becomes its own note. See [[Screens]], [[Motion]], [[Card Register]].
- `rulings-2026-09-17b.md` — **House cusps are drawn** (Tiago overruled "no cusps": *"the wheel is almost perfect, it's only missing the houses"*). In Placidus cusp 1 *is* the Ascendant and cusp 10 *is* the Midheaven, so the horizon and meridian chords already on screen are cusps 1↔7 and 10↔4 — only **eight spokes** are added (2,3,5,6,8,9,11,12), never over the chords. Tokens `radiusFraction.houseCusp = {inner 0.16, outer 0.80}`, `ink.houseCusp = 0.10`. Fail closed with no message when cusps are absent; **no min-gap culling, no equal-house fallback** (a wheel validated in Barcelona must not silently become a different house system in Reykjavík); no numerals. Aspect lines still out; the disc inside 0.30 is left free for them.
- `birth-place-single-edit-spec.md` + `birth-place-correction-list-surface-2026-09-17.md` — **⛔ BOTH CANCELLED 2026-09-17, kept for their reasoning.** The first is July's recovered original (PR #51, `feat/birth-place-single-edit`, marked MERGED and never an ancestor of `main` — TODO.md §T7); the second ports it to the settings **list**, since the July UI targets `settings-wheel/`, which users no longer see. The port's own findings survive the cancellation and are worth keeping: the date's `reanchor.confirm`/`.commit` keys were rewritten since July to name their field, so they could no longer be shared; and the July claim that settings `patchMe` never queues is false (`patch-me-optimistic.ts:37-49` enqueues on network failure). Tiago cancelled the feature the evening it was specced — **the natal story is AI-generated**, so re-anchoring the chart means paying to re-earn it. What shipped instead is §9 of the button-register ruling: one `QuietAction tone="tertiary"` to *Remove birth details* on the locked place leaf, reusing `you.birth.remove.label`, no new key, the date leaf untouched. See [[Astrology Layer]].
- `button-register-and-detail-fixes-2026-09-17.md` — **One button component, three names** (eight ordered rows in `WORKING_IN_PROGRESS.md` §3 WS10; **all 8 landed 2026-09-17** — `aa70d91b` feedback leaf, `631af8e3` horoscope slot, `69840687` register + four retirements, `b41aad8e` location surfaces, `7ca59dc0` dormant trial modals; 489 files / 4,883 tests and 15 workspaces green, **no device pass yet** and every verdict was visual. Queued for Codex, then built by `tides-fullstack` agents when Tiago said *do it yourself*: there is no `codex` CLI on the machine.) Tiago's fourth device pass, Android/ES: the delete control still drew `radius.full` after the 09-15 shape override, and the order came in caps — *find all the buttons in the app and ensure they are using the same component, just keep the variant primary, secondary and link*. The register becomes `CommitButton` (`primary`/`secondary`) plus `QuietAction` as the link; the ruling **declines** a `variant="link"` prop because the two prop sets are disjoint and one file wearing both is the same duplication relocated (a one-line shim is written out if overridden). `destructive` retires — sign-out drops to `secondary` (a sign-out is reversible) and the clay survives only on the hold surface, because **the sweep, not the colour, is what says irreversible**. Retired: `GoldButton`, `PrimarySageButton`, `HoldButton` (zero call sites), `TrialContinueButton` (dormant, but must be in the register at [[Tides Plus|Tides+]] reactivation), `LocationOptionRow`, `OnbGhost` (→ `QuietAction scale="chrome"`, nine sites). `LocationSelectedPill` keeps its file for two type roles but takes the register's geometry; `HoldToDelete` composes an extracted `commitShell`. **The Echoes horoscope gap is a floor, not a missing ceiling**: Tiago asked for a max height, the ruling refuses one — the 192 pt `minHeight` that kept the moon still goes, and the four-line ceiling is *asserted* in `reading-voice-width-budget.spec.ts` rather than drawn, because a pixel clip would restore the mid-word cut the one-sentence lead exists to prevent; the moon now moves on arrival under an eased `LinearTransition`, omitted under reduce-motion. Two claims in the ruling failed on contact with the code and are corrected in-file: §7 said no spec asserted the frame's floor (five did, in `composition-stack.spec.ts`, one named for the retired promise), and §3 said `HoldToDelete` would be the only reader of `colors.destructive.*` (the destructive settings row reads them too, so **no later cleanup may delete those tokens on that basis**). A third was found before implementation: the migration table missed `sign-in-footer.tsx:106`, where the variant is computed, not literal. Plus: the Support feedback leaf centres like its resources sibling. **§8, added after implementation**, resolves a collision the ruling had not seen: the `OnbGhost` fold silently dropped the rest-visible underline Tiago named on a device on 2026-08-25, so an owner ruling and a designer inference contradicted each other. The underline returns as `QuietAction`'s `underline="rest"` (default `press`) at the nine footer words only; the eight older chrome words stay press-only. The ghost's `opacity: 0.86` dimmer is **retired rather than restored** — it put the two muted sites near 0.447α, under the AA floor, so the fold recovered a margin the ghost had been spending. Three further defects fell out of the build: a double Light haptic on the trial-welcome close, a spec asserting the retired moon promise, and the destructive-token ownership claim. See [[Design System]] *The consolidation that finishes it*.
- `sheet-register-spec-2026-09-17.md` — **The glass sheet for the insight popups** (scope corrected by Tiago 2026-09-17: Eco astrology cards, today's insight, weekly reflection, weekly horoscope — not the birth-chart section). Originally written app-wide: Tiago's build-30 verdict on the contact card's bottom-up sheet: *smooth and beautiful*, wanted everywhere including today's reflection, the weekly reflection and the weekly horoscope. Six popups convert (natal placement → anniversary → reflection → weekly reflection → weekly horoscope, contact card the reference); the legal notice keeps its chrome (E-S6); paywall, Settings details, finding plate and sky note are not popups. Growth rule: content height up to the viewport minus `insets.top + spacing[6]` (≈10 % on an 852 pt phone — a fixed 42 px would sit under the Dynamic Island); past that only the body scrolls with per-line falloff, chrome fixed. The milk risk is accumulated tints, not stacked blur: the four shipped layers stay and no popup adds a fifth. Grabber replaces the top hairline; `unmeasuredRise` overshoots to the ceiling so frame one never shows a half-risen sheet; drag/scroll handoff via `atTop` at a 40 pt release; 200 % type concession order sheet grows → orb shrinks → body scrolls.
- `rulings-2026-09-17.md` — **Five rulings on ChatGPT's build of the 09-16 specs.** (1) The questionnaire's reduced-motion closing exit stays 180 ms; both spec passages had the precedence wrong (`closing` tested before `reduceMotion`) — folded. (2) Audit follow-ups: the tab chip's rim becomes exemption **E-S4**, the hold ring **E-S5** (never a wash), the legal notice keeps its own chrome (**E-S6**; its uncapped clause scale is an Art. 12(1) requirement `PopupScaffold` cannot express — the additive `blocks?` API is post-submission), F8 closed by `NatalDoor`'s deletion, F11 by adding `material.pillRest` at the same value. (3) Natal render faithful to the verdict with three drifts (the `℞` as a `Text` without `fontFamily` → the shipped vector glyph; a banned 40 pt masthead interval; a square press wash); **B-029 — stay radial, add a fourth ring at 0.315 with `ring: number`, innermost fallback, luminaries painted last**; tangential nudges, cluster counts and omitting a body refused. (4) The You/Sky pair matches every token and timing; one deviation, the underline anchored ≈15 pt under the baseline. (5) Coherence F1/F3/F4/F5/F6 closed in code; G3's fill/radius in the coherence spec amended to `material.plate` · `radius['2xl']` because `reflection.surface` now has zero consumers.
- `rulings-2026-09-16.md` — **Two rulings for the pre-submission cycle.** (1) Eco's masthead whisper is gone on purpose: the finding's move to its own plate is an intentional supersession, no substitute whisper is invented, and **G1 becomes conditional** — *a title carries a whisper only when the page holds a fact about the reader that no plate on the page carries* (Today: the sky over you; Journey: the evenings resting here; Eco: none). Folded into the coherence spec §1.3/§2.1, whose table row *"the finding stays in the masthead"* is void; the shipped Eco order is title → rubric+reading → rubric+moon → light → warmth → room → rubric+finding plate → rubric+sky plate → count. (2) **The crash fallback** for the root error boundary (B-011): one flat canvas, one centred Cormorant italic line, one `QuietAction` — RN core only (no Reanimated, SVG, blur or gradient inside the boundary), copy read straight from `dictionaries[locale]`, fade only, 236 dp against 440 at fontScale 2.0 on 320×568. Copy: *This didn't quite open.* / *Esto no llegó a abrirse.* / *Isto não chegou a abrir.*, way out *try again*; ban-list: error, crash, failed, sorry, oops, exclamation marks.
- `birth-chart-verdict-2026-09-16.md` — **WITHDRAWN 2026-09-17 except the wheel sections** (built, then reverted in `dea80cac` after Tiago's device pass: the brief was the wheel, not the page). Originally: **The You/Sky navbar and the Sky tab**, the designer's verdict for the pre-submission cycle (`WORKING_IN_PROGRESS.md` WS2). Headline: the 2026-09-08 navbar decision was never built; a `NatalDoor` pushes a separate ≈2,740 pt Sky page in which nine paragraphs repeat one object. The navbar replaces the door. Sky tab: whisper → unplated wheel at `min(297, width − 48)` → the three as prose → ruler → five placement rows opening `PopupScaffold`; the natal Moon drawn as `MoonPhase` at its natal illumination; glyphs de-collided (tick at true longitude, glyph nudged, hairline leader). Designer rules **no cusps, no aspect lines**; the astrologer's audit (`.claude/qa-reports/2026-09-16-natal-wheel-astrologer.md`) rules the opposite on cusps — **Tiago decides (board §6.11)**; Claude's recommendation is cusps as faint unequal spokes, no aspect lines this cycle. Layer off: no pair, no Sky tab, the word *sky* absent.
- `questionnaire-presentation-spec-2026-09-16.md` — **The questionnaire, lit only by the answer you give.** Presentation spec for the dark Phase 7 flow (still `QUESTIONS_ENABLED=false`, legal L1 open). Regression found: `bda71e5e` put `variant="filled"` back on the You offer after `46f1e6ea` and TOKEN-SPEC §8.1 had removed the app's only filled pill from a resting page — the flow now shows the canonical *commit* silhouette on its calmest composition. Selection dot measured at ≈1.78:1 (below 1.4.11's 3:1) → 6 pt at `sage.ink`. Four laws: no filled pill anywhere; ink is the only thing that says whether Tides has a preference (equal inks on the closing); everything that is not a record is a word; one lit thing and it is the user's. **Settings gets no row and no door** (§0.5/§18.20; erasure is `data → delete`, the withdrawal machinery was deleted in `eac4977f`). Round C's "unequal pills at ~106 % pt-BR" was measured against the shipped TTF and is **not reproducible**; the `pointerEvents` guard appears already closed. No key added or re-keyed → `QUESTION_CONSENT_FINGERPRINT` stays.
- `echoes-contact-card-three-rulings-2026-09-16.md` — **Three rulings on the astrology card**, commissioned after Tiago's device pass: *"not all of them is showing the date (I have venus retro on scorpio and no date is showing) · previous versions of this card show the constellation in the background · it's opening the card in full screen; the popup should not be full screen, but glassmorphism, opening from the bottom to middle of screen."* **Ship order R2 → R1 → R3 is load-bearing** — R2 empties the plate corner R1 needs. **R1 (the figure returns):** the authoring commit `4fcadc05` names a *quieter* register than what shipped (`96/0.32/0.10`, not the live `104/0.5/0.16` — that was drift), and the plate takes one step quieter again because its fill is cream where the old card's was sage; `lead 84/0.30/0.09`, `ambient 64/0.20/0.06`, anchored `{top:0,right:0}` so `AlmanacPlate`'s `overflow:hidden` clips the outer dots and the asterism reads as printed on the page. **Signless rows get no figure at all, not `'default'`** — the figure's job here is to picture the sign the row already names; the share card's `'default'` stays correct because there it is ambience, not a datum. **R2 (the far date):** see [[Card Register]] — the head row dissolves. **R3 (the sheet):** see [[Card Register]] — `PopupBody` extracted, `PopupSheet` added, `popup-scaffold.spec.tsx` unchanged as the proof. R3 shipped `e9e3a0fa`; R1/R2 followed.
- `coherence-pass-2026-09-09/` — **The Coherence Pass** (imported from claude.ai/design 2026-09-09; foundation in progress on `claude/design-coherence-integration`, commit `aada2302`). The comp Tiago approved verbatim — *"this is perfect and it is what i was looking for"* — plus the spec it becomes. Three files: `tides-coherence.js` (the composition source of truth, authored at 393pt), `SPEC.md` (the contract and the scope table), `TOKEN-SPEC.md` (the token-level ruling implementation follows). **The governing rule**, and the thing that separates it from the [[#Screens & features|second pass]] it extends: *cada objeto en su propio charco de luz; cada frase, fuera de él* — **a plate holds *one* measured or kept thing, the voice lives on the canvas, and what separates things is air** (16 binds a sentence to its plate, 12 a numeral to its eyebrow, 32 separates objects, 56 opens a movement). Eco's single `AlmanacPlate` holding four stacked rows becomes **four plates, one instrument each, with every caption outside its plate on the canvas**; the weekly reading leaves `TopSlot`'s centred, mid-word-truncated face to become left-aligned canvas voice plus a `leerla entera` link; the astrology contacts stop sharing one plate and become **one card each**, 16 apart, the sentence the largest thing on the card. **Scope excludes Settings and "Tu cielo natal"** by Tiago's instruction; the You/Sky tabs therefore stay until the Cielo screen has somewhere to land.
  **Eleven deviations from the comp are logged, not drifted into** (§0). Two are accessibility: the comp puts `.whisper`/`.rubric`/`.closing` at ink `.48` and `.micro`/`.cdate` at `.50`, both under the [[Color & Sage Discipline|documented AA floor]], and both are clamped (`.52` / `.68`) with measured contrast — *the floor had already been violated once*. **D9** replaces the comp's `·` between contact names with the real aspect `Glyph`: the comp's DOM had no glyph font, and shipping the middot would have silently deleted the aspect from every card, which the brief's *"fix the coherence, not the content"* forbids. **D8** holds the drawings at `sizes.almanac.slot` 96×42 rather than the comp's 112, which fails the light instrument by 2pt at 320dp.
  **The whisper was a two-rung ladder — Finding ▸ week range** (§3), quoting G11's published precedence (*earned finding > kept week*). **Superseded by Tiago's 2026-09-15 device correction:** every non-moon finding now belongs to the dedicated Pattern plate, whether it came from the server pattern row or the client noticing/leaning/pressure ladder. The masthead carries only the kept-week fallback and is silent when the weekly reading already names the week. An early reading that the comp's `El calor` caption was a relocated pattern finding was **wrong and is recorded as wrong** — it is `notice.warmth.held.rain.v1`, that instrument's own held-weather line; all four captions are their own instrument's sentence and nothing is displaced.
  **⚠︎ It breaks a founder-signed limit, and that needs Tiago's sign-off** (§10.1). `composition-stack.spec.ts:288–290` asserts state S2 — layer off — lands all its ink at **≤ 662**, the floating tab pill's top: *with astrology off, Eco fits one viewport and does not scroll*. The new grammar models at **≈938 astrology-off and ≈1,786 layer-on**, against 642 today. It is **intrinsic, not tuning** — four objects each in a 40pt-padded plate, each sentence outside it, cannot be shorter than four rows sharing one plate — and it appears deliberate in the comp, whose frame 3 is authored as an auto-height screen noting *"Sin ella, Eco es exactamente Viaje"*. Nothing is ever occluded (Eco is a `ScrollView` with tab-bar clearance). Proposed replacement, three assertions for one: **first movement ≤ 662** (modelled 410 — the honest descendant, *your first screen is title → whisper → one whole object, above the pill*), a structural occlusion guard, and growth ceilings at 1,100 / 1,900 so accretion is still caught. Two smaller items are also open for him: the reading's **title** leaves the canvas for the popup, and the whisper trade above.
- `settings-list-spec.md` — **Settings — a list, not a wheel** (2026-08-21, shipped and device-verified on Android 12). Replaces the settings-wheel presentation with an 11-section list surface rising over the app (blur ramp; Android <12 flat fallback), sideways-free detail views (vertical-breeze dialect per the [[Motion|2026-07-04 horizontal-transition ban]]), per-trigger notification details satisfying the [[Notifications|specific-and-informed consent]] bar, and 29 new four-language keys sourced from the Claude Design bundle. The unmounted legacy wheel module was deleted on 2026-09-15 after the app entrypoint and import graph proved that only twelve helpers/components were still shared; those live imports remain in `settings-list`. The deviation log (21 items) and two open questions (detail transition direction, birth-time steppers vs wheel) are Tiago's.
  **Support correction (2026-09-15, founder screenshot):** Resources alone opts into centred `DetailTitle` title/aside text, and its oversized full-width `HoldButton` is replaced by the intrinsic standard `CommitButton` already required by `settings-list-spec.md` §9.16. Every other Settings detail keeps the default left alignment; crisis-reviewed copy and link behavior are unchanged.
- `boot-waiting-state-spec.md` — **the boot gate speaks (2026-08-24, shipped `26d81522`)**: the auth-loading / `/me`-retry / cache-hydration branch no longer renders a bare canvas (founder-reported as a frozen, message-less dim). It continues the native splash's Wordmark, and after `delay.ambient` (600ms) a Cormorant `onbSubheadItalic` tertiary line fades in (`duration.gentle`/`easing.silk`) and sin-breathes (1↔0.62, `duration.breath`) — `app.boot.settling` normally, the honest `app.boot.holding` while `/me` is failing; no spinner, no retry button (retries are automatic), wrapped in `ShellBranch` for the standard enter/exit fades. The fonts-loading branch stays a bare canvas (no loaded faces to render). Flagged follow-up: `AuthedApp` mounts with no matching entrance fade.
- `paywall-spec.md` — the [[Tides+ Monetization|Tides+ paywall]] ("the threshold"; glimpse/silent-lock register for Phase 5). **Revised 2026-07-12** (§19–§44, on-device iteration): dead-space layout bug fixed; plan rows now sit in **bordered cards with radio-button selection** — a deliberate, Tiago-approved exception to the app's usual "no borders, breathing room" separation rule, scoped to this screen only (superseded the original sage-underline-stroke mechanic). Added a live-computed savings-% line and a value-prop caption per plan ("decide monthly" vs. "decide once a year"), natively authored in all four languages.
- `today-held-place-line.md` — **2026-08-03/04, revision 3**: the Today held state names the place the day's weather was read from — bare city when a live fix was used, a soft question (`¿aún en Barcelona?` / `encara a …?` / `${place}, ainda?`) when it fell back to the saved place, absent when nothing resolves (silence is a shipped state, never a mislabel). Cormorant italic light 14/20, one line, tail ellipsis, width-verified against the shipped TTF. Born from Tiago finding his holiday entries carrying home weather. **Revision 4** rules **one ink in every state** (`colors.text.secondary`, inert and interactive alike): copy keys to *source* and tap keys to *freshness*, so an ink varying with either would draw an invisible machine fact (a GPS timestamp crossing 30 min) — and `text.tertiary` measures 4.19–4.21:1 against the held state's *real* canvas (which paints `AtmosphereBackground`'s mood overlay), clearing 4.5:1 nowhere on that screen. Accepted cost: a stale and a fresh anchor look identical, one taps. Escalated, unfixed: `QuietAction tone="tertiary"` is interactive text at ~4.3:1 on two more surfaces (`birth-time-wheel.tsx:162`, `notice-tail.tsx:47`) — either they move to `secondary` or the tone retires as an interactive option. Two corrections are recorded in-file rather than rewritten: **§4.2 retracted** (the orb-glow-box "pixel-for-pixel no-op" that would have raised the disc 93dp — the padding is *above* the disc, not below) and **§7 amended** (the "no server change" claim did not survive the first on-device run). The line's 32dp is paid by clamping `ReflectionCard` 4 → 3 lines on Today only. Architecture in [[Weather Anchoring]].
- `tu-page-spec.md`, `tu-natal-content.md` — the [[Screens|Tú]] natal-narrative screen
- `avatar-no-birth-direct-settings-spec.md` — avatar → Settings when no birth data
- `sky-echo-matching-spec.md` + `sky-echo-surface-spec.md` — **in flight (2026-07-22, `claude/engagement-phase0`)**: [[Engagement Mission]] P4 — "the last time the sky felt like this, you wrote…". Five-tier lunar-gated similarity (phase 8-way/4-way × moon sign × weather family; phase+sign recurs only ~2-3×/yr — the rarity is the resonance), max one echo/day, 6-week per-entry cooldown, anniversary wins outright, mood adjacency ranks but is never named, `safetyFlag` entries never resurface, `resurfacingEnabled` pref. Client-side O(n) over cached Journey entries.
- `gathering-spec.md` + `gathering-copy.md` — **in flight (2026-07-22, `claude/engagement-phase0`)**: [[Engagement Mission]] P3 — the living record of presence replacing the static cold-start warming line on the Eco patterns block. Monotonic facts only (evenings held, signs crossed, full moons passed — gaps structurally unmentionable), counts as prose words never digits, two date-rotated lanes (presence / free one-fact noticing from ≥5 entries), premium keeps its deeper recap. Text-only, no meter grammar.
- `daily-sky-note-spec.md` + `daily-sky-note-placement-spec.md` + `daily-sky-note-copy-{moon,planets}.md` — **in flight (2026-07-22, `claude/engagement-phase0`)**: [[Engagement Mission]] P2 — the predictable daily reveal. Astrologer's 8-family priority ladder (lunation > mercury-station > sun-ingress > quarter-moon > inner-planet-ingress > moon-ingress > sky-aspect > moon-passage fallback; VoC cut; every local day yields exactly one line, deterministic variant rotation replaces cooldowns), client-side from `@tides/astro`, collective sky only (free, zero AI). Placement: "the sky's stanza" — third header line under the whisper, same slot turns to tomorrow's anticipation when held (ingresses/plain lunations only — never stations, tension aspects, or eclipse teases). Catalog ~600 strings ×4, psychologist-authored.
- `daily-sky-note-two-line-spec.md` — **2026-08-03**: revises the two specs above. Reverses the 07-24 one-line lock: the note is **two lines everywhere**, second line **always reserved** (fixed block, top-aligned — a content-sized block would make the orb's diameter a function of today's sentence). The `<640dp`-tall compact gate gains a **width** term (`measure < 210`) and no longer hardens the line count anywhere. Kills the 56-**character** catalog ceiling for a **rendered-width** guard. See [[Known Issues & Fixes]].
- `evening-ritual-reminder-spec.md` + `evening-ritual-reminder-copy.md` — **in flight (2026-07-22, `claude/engagement-phase0`)**: [[Engagement Mission]] P1 — the onboarding Notifications slot recomposed around a chosen wind-down hour (compact hour wheel, default 20:00, "Keep this hour" consent), Settings "Daily moment" leaf grows an inline hour editor, notification stays a default-priority invitation (copy envelope §5: no debt, no absence, no "reminder" as a word). Enables the shipped-but-dark `dailyReminder` planner.
- `edit-mood-picker-redesign.md` — mood picker
- `moon-sign-ingress-spec.md` — moon-sign ingress handling (see [[Known Issues & Fixes]])
- `ws5-dial-word-fix.md` — dial word fix
- `pattern-warming-noticing-brief.md` + `pattern-warming-noticing-spec.md` — **in flight (2026-07-13, `claude/pattern-warming-noticing`)**: the pre-maturity face of the Eco patterns surface — a warming state ("Tides is still learning your days") + a premium month-level "noticing" card (distinct eyebrow, reuses the light layer). Closes the cold-start/one-card monetization gaps of [[Pattern Detection (v1.5)]]; presentation + client-side content only, engine untouched.
- `eco-journey-visual-richness-brief.md` + `er-mock/` — **IMPLEMENTED on `design/eco-journey-visual-richness`, on-device verified 2026-07-13, pending Tiago review/merge**: the anti-fatigue pass for Eco + Viaje after Tiago's "plain, a lot of text, icons and images missing" feedback. The brief's diagnosis: flat 1.22:1 type band, ~92% text ink, the app's own `MoonPhase`/`Glyph`/`StarDust`/`weather-glyph`/mood-hue primitives unused on these surfaces. Tiago iterated the brief into an approved "Antes/Ahora" mock in Claude Design (project `f0f98a14`, `er/Ecos + Viaje - Visual Richness.html`), imported verbatim as `er-mock/` — the mock supersedes the brief where they differ (notably: constellation dot-figures *inside* the EcoCard, top-right + faded, instead of gutter medallions). Built: `sky-canvas/` (6-star field w/ −0.06× parallax + horizon glow, Ecos/Viaje only), `constellation-field/` (per-element alpha-falloff fade, all 12 signs in `constellation-figures.ts`), `chapter-rubric/` (spacing[9] pause + 40px sage-0.28 mark), `sky-band/`, `rail-node/` (MoonPhase disc 40/64px as the Journey rail bullet + mood wash + ringed mood dot + the screen's single sage today-glow), weather micro-glyph folded into the sky row's a11y label. EcoCard gained `hero`/`constellation` props — interior register untouched (locked). Copy byte-identical, Today untouched, zero net-new raster assets, 337 tests green. Before/after device captures in `screenshots/` at repo root. **Fidelity round (Tiago on-device review, same day):** mock-literal alphas were imperceptible on a real OLED — star/sky-band/constellation opacities and radii roughly doubled (stars 0.28–0.42 @ 1.2–2.2dp, constellation dots 0.5 hero / 0.38 ambient with a plateau-then-tail falloff, sky-band hairline sage 0.16); the ringed per-entry mood dot was REMOVED at Tiago's request (mood color lives in the wash + in-card word/dot only); rail moon fixed (`eb34f85`) with an opaque canvas-colored backing disc under `MoonPhase` so a near-new moon silhouettes against its glow instead of reading as a fuzzy orb — `MoonPhase` gained additive `unlitFillOpacity`/`rimOpacity` props (defaults = old literals, Today pixel-identical) and exports `MOON_DISC_RADIUS_RATIO`; both radial washes now fade on an eased five-stop falloff (no visible circle edge). All four of Tiago's bugs verified fixed on-device. **Round-3 polish (Tiago, same day, verified on-device):** background stars are crisp glow-less pinpoints (mock's rendered look; the added halo was wrong); ALL twinkle is opacity-only — the scale pulse across staggered phases read as dots "running in circles"; sky-band dots sit above the hairline with an 8dp gap, never on it; constellation fields inset 12dp from card edges (no bleed/clip); today-glow quieted to sage 0.10 @ 1.45×. **Round 4 (final, verified on-device):** sky-band twinkle synchronized to ONE shared phase — per-dot phase stagger in a tight cluster produced a phi-motion "running in circles" illusion even with opacity-only animation (sparse background stars keep their stagger safely); the hero TITLE size was retired at Tiago's request (all card titles render the locked 16/22 register; `hero` now drives only the brighter constellation field). **Round 5 (final, burst-verified on-device):** the residual "orbs appearing/disappearing, moving in circles" was twinkle DEPTH, not phase — a 0.35 floor ratio dropped dim dots below panel visibility at the trough, and full-depth blinking across a row reads as travel; floor raised to 0.78 of base + breath slowed (~7.8–9s) so nothing ever vanishes. Verified with 8-frame screenshot bursts: every dot visible in every frame. **Round 6 (`9229abc`):** Tiago still perceived travel, so the sky-band is now FULLY STATIC — plain Views at fixed 0.30/0.42 opacity, `twinkle-dot/` deleted, no animation of any kind (background star field keeps its shallow round-5 twinkle). Video-verified: 80 frames/8s, ≤0.5px position range, brightness range at compression-noise level. Open question handed off in `.claude/HANDOFF-sky-band-motion.md` *(removed 2026-10-07, in git history)*: Tiago's filmed motion matches the round-3 build's behavior — suspect a stale Metro bundle on-device (adb reverse drops on reconnect); a fresh session with his video resolves it. **Round 7 (2026-07-13):** Tiago brought a Claude-Design handoff spec re-introducing the twinkle deliberately — staggered per-dot phases (5.0–6.6s cycles, 0–2.4s delays), 0.55 opacity floor, AND a 0.9→1.08 scale pulse (all three previously-retired ingredients, now the explicit design intent). `useSkyTwinkle` gained opt-in `floorRatio`/`scaleRange` (defaults keep the star field byte-identical); dots became `band-dot/` Animated.Views; `SkyBand` takes `reduceMotion` from the Ecos view (reduced motion = fully static at base opacity). Device-corrected radii/opacities (r 1.0–1.6, 0.30/0.42) and the sage-0.16 hairline kept over the web-mock literals. Video-verified on a guaranteed-fresh Metro bundle: 79 frames/8s, all 5 dots ≤0.54px positional drift, brightness breathing out of phase (peaks f32–f66), area pulsing with the scale — animation live, zero translation. Tiago then asked for REAL left-right drift (the sensation was the point all along); designer specced radius-proportional translateX (`r × 1.25`dp, signed `+ − − + +` in x-order to kill any conveyor-belt read, derived from the same breath value so dim = authored position, no new clocks) via a new opt-in `driftX` on `useSkyTwinkle`. Video-verified: per-dot horizontal excursions 3.3–5.4px matching the spec's 3.4–5.5px prediction, phases staggered, no vertical wobble. Lesson: Metro fast-refresh cancels reanimated `withRepeat` loops without re-running unchanged effects — always verify motion on a cold restart, a frozen twinkle looks like a broken build. Lessons recorded: judge enrichment alphas on the phone panel, not the desktop mock; translucent SVG discs need opaque backing when anything glows behind them.
- `eco-page-composition-spec.md` — **IMPLEMENTED (2026-07-26, `claude/engagement-phase0`, pending on-device)**: the [[Screens|Eco]] three-chapter recomposition (rubric spine *esta semana / tus días / el cielo ahora*, `PatternNote` replaces the pattern/noticing EcoCard costume, `SeamFrame`s + `SkyBand` retired, header scrim, positional-cursor entering). Free tier keeps identical chapter architecture — only depth differs. Supersedes parts of four earlier Eco rulings (listed in its header).
- `popup-redesign-spec.md` — **IMPLEMENTED + on-device verified (2026-07-27, `claude/engagement-phase0`, §2.5 rev 3)**: one `PopupScaffold` primitive for all three popups (Today reflection · Journey anniversary/echo · Journey weekly) — fixed lit orb (Today only brightens, `glow.modalRest` 0.35) + fixed identity + scrolling reading zone + pips; ten mood-tinted `StarDust` points that never enter the reading column; drag-dismiss gated by an `atTop` guard so reading can't dismiss. **The reading fade is per-line text opacity (§2.5 rev 3, final)** — both scrim generations were rejected on-device (rev 1 canvas-hue *added* light on OLED; rev 2 pure black *boxed the text*, Tiago's verdict): no overlay can disappear into the variable blur+stars+glow backdrop, so the text itself fades — the Wheel's per-row alpha-falloff physics adapted to viewport-edge bands (1.5 lh top / 2 lh bottom, `clamp(d/B,0,1)^1.6`, tokens in `sizes.readingFade`), one opacity per measured `onTextLayout` line (ghost `Text` keeps layout + the a11y string), temporally continuous on the UI thread, no `withTiming` on the ramp; short text keeps the plain single-`Text` path. Designer-reviewed device captures: approved as-is. Two functional root-causes fixed the same night: the reading zone's dead real-finger scroll (tap-swallowing ancestor `Pressable` removed; backdrop close target is now a sibling *behind* the content) and modal-wide inert drag-dismiss (`GestureHandlerRootView` must live *inside* each RN `Modal` — Android Modals are separate native windows RNGH can't see from the App root; both popups + the trial modal wrapped). Journey cards clamp to 4 lines + quiet "tap to read" hint; weekly card gains psychologist-authored `seam-title` + compact date range (`13 – 19 JUL`; full range kept for screen readers). The **ghost close word** (§2.9 rev 2, 2026-07-27, on-device verified) sits at the **foot of the column, replacing the ‧‧‧ pips**: `typography.onbGhost` at `text.tertiary`, new `popup.action.close` key (close/cerrar/tanca/fechar), `usePressFade` press, the pips' old slot/margins/entrance step, single accessible close, natural a11y order identity → body → close. Rev 1 (Tiago-suggested top-right corner) was implemented then overturned by designer re-evaluation and Tiago's sign-off: the corner was the worst one-handed reach, the only off-axis element, and left the ambiguous pips as a second close — the labelled word at the foot is the composition's period, where the thumb rests and the drag already points. Anchors the CLAUDE.md "popups never scroll their whole surface" rule (2026-07-26, reworded 2026-07-27 to per-line falloff). The **title binds to its prose** (§2.10, 2026-07-27, `99b1b6c` — code-complete, **on-device check still owed**): Tiago reported the reflection title "way too separated from the main text". Cause was structural, not a spacing value — the title sat at the end of each caller's `identity` node while the body lived in a `flex: 1` reading zone whose content was `justifyContent: 'center'`, so short prose floated to the middle and the gap *grew as the text got shorter* (measured 139pt above the title vs 163pt below — the title read as bound to the sky line, not to its own text). Moving the title into the scrolling body was **rejected** on four independent grounds: the locked rule names the title among the fixed chrome; a scrolling title takes the subject away; the per-line falloff derives its band geometry from **one** measured body line-height, so a 22/32 Cormorant title crossing the top band would hard-cut; and `atTop` drag arbitration would start at a non-zero offset, killing drag-dismiss from rest. **Chosen instead: the title becomes a `PopupScaffold`-owned block** (all three popups had been duplicating a byte-identical title element — that duplication *is* why it drifted), staying inside the existing `anchor` `Pressable` so touch and a11y are unchanged, on an explicit **1 : 2 : 3 scale** — `titleBind` `spacing[3]`/`[2]` compact (title → first body line), `gapUnit` `spacing[6]`/`[4]` (inside the caption), `titleGap` `spacing[9]`/`[6]` (caption → title). `spacing[9]` is derived twice over: the first 4pt step that **exceeds the title's own 32pt line height** (a gap under the leading reads *as* leading, not as a break) and exactly `1.5 × gapUnit`. `titleBind` lives **inside** `readingContent` as `paddingTop`, not as a margin on the fixed title, so it travels away with the prose and the top falloff dissolves lines into the title's shadow instead of leaving a permanent shelf; `justifyContent` → `flex-start`. **The long-prose path is provably untouched**: with `flexGrow: 1` the container is `max(viewport, content)`, so once content overflows `justifyContent` has no effect and never had — this is a pure short-text fix. Ink-extent ratio above:below goes 0.86 : 1 → ≈ 2.1 : 1. Title entrance moves `delay.beat` → `delay.step` so it arrives with its prose; sequence still ends at 380ms. `use-reading-fades.ts` needed **zero** changes (it measures the body wrapper's `layout.y` rather than assuming padding). No new tokens, keys, or copy. Orb size proven unchanged by computation across H = 560…900 (orb is `ideal`-bound, never `fit`-bound, in that range). **Open:** the 200%-font-scale case — the title box grows 32 → ~42 while `titleGap` holds at 36, so the break gap stops exceeding the line height and the grouping rests on ratio alone; needs eyes on a 667pt viewport. `AnniversaryDetailModal` is the regression canary.
- `widget-and-share-card-spec.md` — **IMPLEMENTED (2026-08-07/08, `claude/widget-and-share-card`) — Android widget shipping-ready, iOS authored but never built**: two surfaces sharing one signature (the moon changes register with scale — a crisp mark small, an oversized dimmed presence large — drawn from the same true terminator everywhere, never a phase sprite). The **home-screen widget**: three sizes, the plate is the time-of-day atmosphere gradient (never a flat fill, never a scrim), a mood glow behind the moon that draws only when the stored day matches the day being rendered (the staleness guard). The **weekly-horoscope share card**: a 1080×1920 PNG carrying the week range, title, and first paragraph only, one `QuietAction` that appears only on card-expand. §17.2 and §3.3 were revised same-day (locked 2026-08-07) after review found the original moon crop kept the terminator's transition zone off-canvas for every waxing week — resized and repositioned rather than mirrored (mirroring the terminator was rejected outright as faking which side is lit). See [[Widget & Share Card]] for the architecture, the two rendering bugs found and fixed after this spec was written, and the open scope question this reopens against [[Not in v1|not-in-v1.md]]'s Never list.
- `onboarding-gesture-screen-redesign.md` — **SPEC (2026-08-08, in implementation)**: the last onboarding screen, where `onboardedAt` flips. Ten observed defects, the sharpest being that it **shows a control and then does not respond to touch** — `DialDemo` is a film of a dial, and C10 records that the whole check-in is unreachable by screen reader. Direction A ("The Rehearsal") replaces the film with the **real `MoonDial`**: the user actually chooses a mood and actually holds the orb, and that mood is handed to Today so their *next* hold is the first real check-in — one gesture taught, one gesture that counts, no repetition. Deliberately does **not** auto-open the composer (seven setup screens is already more than the user consented to). Adds a **State 3 — Settled**, the beat the screen has never had, with `markOnboardedLocally()` firing at t=0 so the transition can never stall on the network. Carries a correctness fix that ships on Today too: `longPress.onStart` fires no haptic while a visual change begins at 200ms — exactly when an uncertain first-timer lifts. See [[Onboarding Flow]].
- `onboarding-notifications-consent-spec.md` — **SPEC (2026-08-08)**: four visible, individually operable, pre-ticked toggles replacing one all-or-nothing CTA (see [[Notifications]] for why the current screen's consent is under-informed). Two rulings worth knowing: **C3 — `OnbGhost` does not read as a genuine second option**, and the defect is *shape* not size (unbounded text beside a filled pill), fixed by a screen-scoped `weight="anchored"` variant rather than changing the primitive everywhere — a legal requirement (rejection as easy as acceptance) resting on a design fix. And the **scroll ruling goes against instinct**: after every worthwhile trim the screen still overflows a small phone by ~237pt, so it scrolls, named as the least-bad answer with the footer pinned rather than allowed to overflow silently. Found a live bug in passing: `NotifyPrefs.master` is hardcoded `true` while `notify-cadence` hard-gates every fire on it. The four Settings asides already carry the required frequency lines in all four locales — reused, not re-authored.
- `day-zero-trial-moment-spec.md` — **SPEC (2026-08-08)**: began as "build the missing day-0 disclosure" and found it **already ships** — `TrialWelcomeModal` has fired once at first authed session since July, and the competitive analysis called it missing because nobody looked. What it adds: a **3200ms settle floor + `blockedByOtherSheet` gate**, because the modal is a native RN `<Modal>` on its own layer and the gesture-screen rehearsal's 2720ms cross-fade would have raced it on cold start (the gesture spec names that risk and declines to solve it). §13 rules the **trial-lapse note** in — one sentence on the first invitation card after a lapse, never repeated — on the strength of [[Tides+ Monetization|GlimpseNote]], a shipped precedent proving "no end-of-trial message" means *no interruptive ceremony*, not *never acknowledge premium receding*. Declines a paywall CTA on the day-0 surface, and says honestly that this leaves real conversion on the table with no funnel data at ~7 users to justify the trade.
- `free-tier-natal-depth-ruling.md` — **RULING (2026-08-08, astrologer)**: whether the two natal-contact families should reach free users at minimal depth (see [[Tides+ Monetization]] for the access-vs-depth drift). Caught a trap: the obvious one-line fix — deleting the `surfacesForFree` bail — **would have served free users the full paid prose**, because both selectors never call `effectiveCopyTier` at all and resolve the real data tier instead. Minimal copy does not exist for either family and the copy *types* have no field to hold it. Costed honestly: `lunar-event-on-natal` ≈40 strings (small), `transit-aspect-to-natal` ≈576–960 (multi-week). Only the first is being built; the Sun↔Moon axis is scoped and deferred so the split does not later read as an oversight.
- `share-card-disclaimer-framing.md` — **RULING (2026-08-08, astrologer)**: the two legally-required on-card lines. The lawyer's *"Not advice."* was a subjectless fragment landing as a second stacked negation — replaced with *"A reflective frame, not a prediction — an invitation, not advice."*, both fixed phrases intact. And bare *"composed with AI"* on a card of astrology would tell a stranger a machine invented the chart, which is false: the ephemeris computes the sky and only the prose is AI. Ships nested — *"The sky, calculated — the words, composed with AI."* If only one line fits, the disclaimer survives.
- `weekly-reflection-card-spec.md` — the pinned Journey weekly-reflection card (climate orb)
- `weekly-horoscope-card-spec.md` — the premium Weekly Horoscope hero card on Eco/Notice (sibling of the weekly-reflection card); see [[Insights & Tiers]]
- `ai-card-signature-spec-2026-07-07.md` — **IMPLEMENTED (`4ef52e5`, on-device 2026-07-07)**: a shared **premium-only** "oracle" signature — **borderless** surface (dropped the [[Insights & Tiers|EcoCard]]-style veil for the Journey-seam treatment) + Cormorant-italic voice (`oracleBody` token) + a sage ‧‧‧ mark — on the **Weekly Horoscope** (Notice/Echoes) and the **Journey weekly reflection** seam. Both cards now wrap a new shared **`SeamFrame`** primitive (`common/components/seam-frame/`, two cream hairlines) and share a promoted **`use-press-fade`** hook; the horoscope dropped its warm-glass veil + press-wash and its transit-glyph sigil row (kept the foot date). The mark is a11y-hidden and, on the seam, gated to the weekly page only (never anniversary). The free **Today daily insight** and the **AI natal-story reading** were excluded and left untouched. The mark reads as a *premium* tell (Today free = no mark, by Tiago's decision). Display-only, no wire-contract change. Verified on-device: the AI cards read as one family, distinct from the veiled + glyph-eyebrow + upright EcoCard register.

- `callback-card-copy.md` + `thread-card-press-ruling.md` — **Phase 4 (2026-08-19/20, `claude/phase-4-callbacks`)**: the **memory thread card**, the third memory face on Journey's carousel, handing a person back something they have written about more than once *in their own words* (see [[Memory Foundation]]). The copy doc holds nine keys ×4 locales, four honesty-bucketed leads split at 42 days, and the rule that the label is never truncated — over 40 chars the card stays silent, because *if we can't name it in their words, we say nothing*. The ruling doc (2026-08-20) settles two questions the build raised. **Q1, press honesty:** a face never offers a press it cannot honour — the invitation and the thing it opens are one object. The source entry now resolves at *selection* time; a card whose day cannot be opened is never offered. The rejected shape resolved on tap over the network (the likely path — the entry is 7–60 days old against `PAGE_SIZE` 15), so offline it printed *tap to read that day*, fired a confirming Light haptic, and did nothing, while VoiceOver announced an action that never fired. **Q2, "not this one": no per-card dismissal ships** — and the premise is corrected rather than accepted: the face carries *our* sentence with a 2–6 word label inside it, while Sky Echo puts a whole reflection on the face unbidden and ships with no dismissal, so the thread card is the *lightest* of the three memory faces at rest. The severe case is excluded structurally (`safetyFlag` never becomes a fact) rather than by a control a distressed person must operate, and there is no compliant middle — irreversible-and-silent, "are you sure?", and reversible-with-state (read/unread → counter → "show fewer like this") are each already banned. What ships instead is honesty in the **global** control: `you.data.resurfacing.aside` described only the sky-echo mechanism, and Phase 4 puts a second return path under the same toggle. Design QA: `.claude/qa-reports/phase-4-thread-card-design.md`.

  **Second sitting (2026-08-20), on the design QA sweep — three laws and a retired rule.** (1) **When the app writes the sentence, the conditional frame and the interpolated content do not share a clamp.** The card's body was `${lead} ${invite}` in one 4-line clamp, so the tail cut was always the invitation — and re-measurement against the *real* measure (312pt on 360dp, 272pt on 320dp; the margin binds, not `contentMeasure`) found PT-BR clamping from scale **1.15** and EN/ES losing a cap-length label at 1.3–1.4. Not a locale copy problem, and no copy route wins: the one PT-BR lead that would fit (`Há uma semana`) is forbidden because the bucket spans days 7–13 and must stay approximate — *buying pixels with a false claim about someone's life is the worst trade in the set*. The body became two blocks, lead / stanza break / invitation, the invitation structurally uncuttable; the `accessibilityLabel` composes byte-identically to before, deliberately. (2) **The strip never changes what is under the reader's eye.** Gating the thread fetch on the timeline existing (the guard `use-sky-echo.ts` already carried — the thread is the one memory hook that can act before the timeline exists) fixes the cold-start swap but *relocates* it: memory sits at index 0 and disclosure held a bare `activeIndex: 0`, so a late thread prepends and flips the face mid-read. Key-anchored disclosure closes it; memory-first ordering loses to never-displace, and the `toThread` whisper is how a late arrival announces itself. (3) **A floor, not a fixed height.** `journey-special-cards-carousel-spec.md` §3.1's equal-height rule is **retired** and `popup-redesign-spec.md` §5.1's "equal clamps keep the two faces the same height" is **withdrawn as never having been true** — a clamp caps a maximum, never a minimum, which nobody noticed until a face arrived *shorter* than its siblings. `sizes.specialCarousel.faceMinHeight` (192, the number the original spec already named) ships as a floor, because a fixed height clips and the first thing it would clip is law (1)'s invitation. Also: **the face renders its own title** — `journey.special.thread.title` was authored, translated, QA'd and announced to VoiceOver, and never drawn; drawing it closes the card-grammar and a11y findings together.

  **As built (2026-08-20).** `SpecialPage` gained `bodyInvite`, so the invitation is its own clamped `<Text>` — the `accessibilityLabel` still recomposes `${lead} ${invite}` and is asserted byte-identical, so the split is invisible to VoiceOver by design. `useSeamDisclosure` now holds an **`activeKey`** and derives the index (re-anchoring when the active key vanishes), which is what makes never-displace true rather than merely intended. `sizes.specialCarousel.faceMinHeight` (192) is applied to **every** face, not only the thread — so the mainline `[thread, weekly]` swipe measures **0pt**, better than the ≤16pt the ruling projected, which had assumed weekly kept its content height. Anniversary still sits ~28pt above the floor (it carries a sky line); that pair was never what the floor was for. One thing a static suite **cannot** assert: ellipsization is a native layout decision, so the tests lock the property that makes the finding unreachable (at the 40-char cap, in all four locales, the invitation is a separate `<Text>` with its own clamp and the lead never contains it) — **the real 160% cold-start gate is on-ink, on hardware, and still owed.**

  **Fourth sitting (2026-08-20), after the on-device pass — three acceptances and one new layout law.** (1) The PT-BR seam delta of **14dp measures against a published criterion of ≤16dp and is accepted**; `faceMinHeight` stays 192. *"Settles at 0pt" was a prediction about the mainline, not an acceptance criterion — a miss against a prediction is not a failure against a spec.* The device label was **exactly 40 characters**, on the cap; PT-BR's 58-char lead frame only crosses into a third line above ≈27, and the copy doc specifies 2–6-word labels, so **below that the delta is 0dp like its siblings** — a floor should not pay permanently for an intermittent worst case (192→208 would put 16dp of unrequested air on every face in every locale, including the weekly face measured at 190). And a floor **cannot** deliver 0 by construction: chasing it means chasing a ceiling, and the ceiling was rejected because it clips the invitation. Reopens on one measurement only — a >16dp delta at default scale with a label *inside* the cap. (2) **New layout law, for `EditShell` and any centred non-scrolling column:** *a leaf centres while its content fits and top-aligns the moment it does not; overflow is spent downward, into the reserve measured to hold it, never upward into the row that has 24dp.* The settings-leaf prompt drew through the crumb in **all four locales** because `justifyContent: 'center'` distributes negative free space **symmetrically into an asymmetric budget** — 24dp of clearance above against ~152dp of runway below. The fix is one property (`flex-start` plus a child wrapper on auto margins, which resolve to zero when free space is negative, so composition is byte-identical whenever the leaf fits); clipping was refused because it turns an overprint into a sliced glyph, and a line-clamp because it would cut the sentence stating what "off" means. **Pre-existing, byte-identical to the branch base, and it lands as its own PR** — `EditShell` renders every leaf in ten sections, so re-verification is 10 × 4 × 4. The harness had carried this exact deferral in a comment since 2026-07-30; the verdict is now discharged. (3) The PT-BR `ê` in Cormorant Italic is **accepted permanently**, and with it a binding rule: **no locale-conditional typeface, ever** — *"PT-BR is first-class" is the argument for the ruling, not against it*; a `Você` set in a different face from `Journey`, `Camí` and `Hoy` would be the most visible possible statement that the design was made for the other three and adjusted for this one. First-class does not mean accommodated.

- `settings-redesign-prompt.md` *(removed 2026-10-07, in git history)* — **brief only, nothing built (2026-08-21)**: a self-contained prompt written for **Claude Design** to replace the Settings **wheel** with a conventional grouped list over a blurred background. Tiago's reasoning: the wheel operates like a picker (centred selection band, per-row alpha falloff, spin into a sub-wheel) and someone changing a notification preference should not have to scroll a carousel to reach it. **What must survive is the register, not the mechanism** — it must not come back as stock iOS Settings. The brief carries the full content inventory (11 sections from `settings-tree.ts`; 14 row archetypes including place search, locked value, hour picker and toggle-with-dependent-children), exact tokens (sage 0.16/0.34/0.85 + the transient 0.46/0.62 ladder, blur intensity 88 iOS / 96 Android, scrim `rgba(14,20,23,0.42)`, the Cormorant-felt / DM-Sans-done split), and the four constraints most likely to be violated if left unstated: the **Android <12 blur crash** (so a non-blur fallback must be specified, not assumed), **notification consent as a legal requirement** (four individually operable toggles, each with its own frequency line, all defaulting off — this is exactly where a designer would propose one clean master switch and produce something unlawful), **ES/CA/PT-BR running 20–35% longer** at up to 200% font scale (so at least one comp must be in Catalan or Spanish), and the **top-align-under-pressure law** ruled the same week. **Open question for Tiago before the brief is sent:** whether the wheel disappears entirely or survives where it is genuinely the right control — it is also the DOB picker, where a wheel is correct.

### Astrology as an optional layer (2026-08-24/25, PRs #116–#119)
The specs behind `ASTROLOGY_DETACH.md`. See [[Astrology Layer]] for what shipped.
- `astrology-layer-settings-spec.md` + `astrology-layer-settings-copy.md` — the layer toggle as the first row of the Birth section; birth rows **dim, never hide**, and redirect taps to the toggle; the "Remove birth details" row is **exempt from dimming**, so consent withdrawal is never gated behind the switch. Copy ×4, later amended to name the natal story among what removal deletes (`birth-removal-body-amendment.md`).
- `onboarding-astrology-choice-spec.md` + `-copy.md` — the screen between Name and DOB. Two **equal-weight** filled pills, outcome-descriptive, never yes/no; the decline path is a respected identity, not a deferral. Decline label later reframed off subtraction-framing (see the linguistic fixes below). **The equal weight is superseded** — see the layer-choice spec below.
- `onboarding-layer-choice-and-place-picker-spec.md` — **IMPLEMENTED (2026-08-25, `claude/onboarding-layer-choice`, 6 commits, all 15 workspaces green)**: four defects Tiago found on device, and one diagnosis under them. Onboarding had only **two action registers** — a sage commitment and a shapeless field-skip — so anything that is neither got forced into the wrong one: the astrology *decline* was pushed up into the commitment rung (Tiago: *"it asks me to choose the moon, it's wrong"*), and the final screen's threshold was pushed down into the skip rung (*"too discreet to understand"*). The missing middle rung, `CommitButton variant="quiet"`, was **already built, already tested, zero call sites**. Both fixes are composition, not new code. Hierarchy is carried by **fill, not width** — 100%-stretched-and-sage against ~80%-intrinsic-and-wash — a correction the spec makes to its own §0 after measuring. Also: the `reversible` line moves out of the footer up under the subhead (it belongs to the question, not to the buttons); `OnbGhost weight="anchored"` is swept out as the middle rung in the wrong costume; the settings toggle presentation is promoted to `common/components/switch/` with **no `mode` prop** (light mode has zero call sites and v1.1's theme will be token-level, so a mode seam now is one v1.1 would remove); and `PlaceSearch` gets `alignSelf: 'stretch'` so it is immune to any parent's cross-axis rule rather than fixing the two call sites. §2.3 **overrode Tiago's own diagnosis** that the last screen is a tutorial — the mood chosen there is genuinely carried onto Today, so "practice" copy would be a lie; the real fault was the heading, the only onboarding heading that described rather than asked. **§1.6.1 carries a measured width budget** parsed from the shipped `DMSans-Medium.ttf`, after the spec proved on its own strings that a character ceiling is not a width budget (CA and EN declines are both 22 chars and differ by 8.3pt). See [[Onboarding Flow]] and [[Astrology Layer]]. Two things the spec did not anticipate, both recorded in `TODO.md`: **`@tides/styleguide`'s barrel is not dependency-free** — `motion.ts` imports `Easing` from reanimated and `index.ts` re-exports it, so every consumer transitively pulls reanimated → worklets → react-native, which is why removing a now-unneeded mock failed a suite with `No "TurboModuleRegistry" export`; and **`PlaceSearch` had no spec at all**, so the `alignSelf: 'stretch'` invariant — precisely the property a future tidy-up deletes silently — now has a mutation-checked regression guard. The spec's "cannot recur at a third call site" argument turned out to be **retrospective rather than preventative**: `settings-wheel/components/edit-place` was already that third site, and the fix repaired it for free. ⚠︎ **On-device verification is still open** — the device detached before the measure; the W − 48 picker width, the four-locale 130% wrap check and the visual identity of the onboarding vs. settings switches were established by parsing the shipped TTFs and tracing the layout chain, not by looking at a screen.
- `horoscope-pending-composition-spec.md` — **SPEC ONLY (2026-08-25)**: what a Tides+ user sees during the weekly horoscope's **2.4s p50 / 7.3s max** AI dispatch, which measurement identified as the real cause of Tiago's *"it gets stuck for a while"* (the save path it was blamed on runs at 10ms). Four findings, the first of them an accessibility failure: the pending line breathes `text.tertiary` from **4.25:1 down to 2.47:1**, so the only element on screen is near-invisible for half of every cycle — WCAG 1.4.3 on informational text, and most of what read as *stuck*. Also: a closed periodic loop is temporally ambiguous (indistinguishable from a hang after ~3s); the state flashes on the 23ms fast path; and arrival **pops** because `PendingCard`/`ReadyCard` are different component types at one position. **Ruled: the veiled-preview precedent does not apply** — a gated state is *terminal* and a pending state is *transitional*, and prose in a transitional slot reads as terminal and then gets swapped under the reader, which teaches that Tides' words are not stable. So **no canned seeding and no new AI call** (nothing needing Tiago's cost sign-off); streaming/typewriter and showing the known sky facts are rejected in the spec so they are not re-proposed. Adopted instead: a 700ms flash guard, a second line at a new `duration.patience: 4000` set **above** the measured p50 so only the tail sees it change, `text.secondary` + `opacity.breathText: 0.78` (7.02:1 / 4.83:1), and one shared `Animated.View layout` so the reading unfolds where the whisper was. Proposes a standing token rule: **ornament may breathe to `opacity.breath`; text may never breathe below `opacity.breathText`.** One copy key open for `tides-psychologist` (`notice.horoscope.pending.still`). The boot screen's `use-line-breath.ts` has the identical contrast defect and is flagged **separable**, in `TODO.md`.
- `sky-note-family-classification.md` — the astrologer's core/layer split of all 8 sky-note families (2 core, 6 layer), and the finding that family-level gating was **not** enough: every shipped `lunation`/`quarter-moon` variant embedded `${moonSign}`. Also records the natal-houses location-fallback problem (fixed; see [[Astrology Engine]]).
- `sky-note-sign-free-variants.md` + `-multilingual.md` — the parallel `*SignFree` pools, sized 1:1 so rotation and freshness parity hold.
- `eco-screen-handoff.md` — **HANDOFF, written 2026-09-02**: the whole layer-off Echoes *screen* for an outside tool, written because the component handoff answered a different question than the one Tiago asked — *"the current eco screen without astrology looks like shit"* is a complaint about the **page**, not the card. **Absorbs the component brief**, so one file travels rather than two. Leads with the honest diagnosis (two centred Cormorant statements floating in a large emptiness, no drawn object anywhere) and with **why the first card attempt was rejected** — plates above floating sentences read as two design languages with the loud one leading, and the card caption duplicated the page's own statement verbatim because they were one sentence resolved twice. Adds what the component brief has no reason to hold: header anatomy and scrim, the vertical rhythm as one table, top-anchoring, pull-to-refresh, the sky canvas with its tints and parallax, and `ECHOES_FLOOR` as a named constant. **Absent states get their own section** — the no-trace rule with its reason stated (*a skeleton is a completion bar in disguise*), and an explicit ask that the two-object page be designed rather than shrugged at. The deliverable list leads with the floor state and **refuses a hero mock of the fullest page**, which is the easy case and the one that lies. Names one open discrepancy for a device check: the page margin reads **20** in one place and **24** in another. Synthesis: [[Eco Substance Roadmap]].
- `eco-card-component-handoff.md` — **HANDOFF, written 2026-09-02**: a self-contained brief for an outside implementer building the `EchoCard` shell and its four cards, carrying every rule with its one-sentence reason because the reader has no access to this repo. Deliberately **not** a subset of `eco-cards-spec.md`: that document argues with its own history in-line (*"this section previously claimed X; the device falsified it"*), which is unreadable as a brief because a stranger cannot tell which sentence is live — every such passage is inverted into a positive statement of the target and the falsified claim dropped. Promotes two rules that bind every future card but were buried in post-mortems: the **falsifiability test** (*a number the user can falsify must be the number they would check*) and the **star-envelope arithmetic**. Rules that `EchoCard` renders **two surfaces** — plate plus canvas caption — as one component, without which an implementer hoists the caption to the page and the mandatory-caption type guarantee evaporates. Surfaced three defects in the source spec, all open: `plateTop` is **0.06** in one place and **0.055** in another with the shipped `palette.ts` at 0.055; the plate→caption gap is **16** in the authoritative rhythm block and **20** in all four per-card sketches and the shipped style; and the four card eyebrows (`THE MOON`, …) exist only inside ASCII art with **no translation keys anywhere**, still to be authored in four locales against the hard 14-character ceiling. Synthesis: [[Eco Substance Roadmap]].
- `eco-cards-spec.md` — **LOCKED 2026-09-02 (Tiago)**: the layer-off Eco page rebuilt as **five cards** with real numerals and prose demoted to captions, after *"I'm tired of TIDES full of texts and sentences."* Carries the almanac-not-dashboard rule (one subject numeral per card, one column never a grid, every card a different shape family, absent-never-placeholder, five-card cap), the `notice.moon.cycle.*` catalog spec (36 sentences; **Today = state, Eco = position**; "days until" banned as a countdown in costume), **findings-as-captions** (supersedes `EarnedCard`), the **no-mood-on-Eco** ruling, the switchable-block registry over `ECHOES_FLOOR`, and the deliberate Pillar II widening **bounded to Eco alone**. Retires the 2026-08-26b centring, the one-line composition law, and `eco-page-composition-spec.md` §9's outer-margin tier. Records two build blockers: `packages/astro` has **no solar-event math** for the sunset numeral, and `MoonPhase` draws northern-hemisphere geometry unconditionally (invisible at 40pt, obvious at 112pt to PT-BR users). Synthesis: [[Eco Substance Roadmap]].
- `echoes-almanac-composition-verdict.md` — **VERDICT (2026-09-02, designer, spec-only)**: rules on the orchestrator's four-movement spine for Echoes under *the graphic is the world; the caption is you*. Movement 1 accepted with three amendments (THE MOON's caption precedence when the layer is on; **THE SKY** as an `EchoCard` plate — a 96pt ring-and-chord with **no numeral**, since an orb in degrees fails the falsifiability test; **the tail retired**, every ON family routed to a caption or to THE SKY). Movement 2 *rejected as a movement* — the self is already placed, and a finding line beside a finding caption is a second holder. The reading moves **below the almanac, on canvas** (`WeeklyHoroscopeCard`'s surface is *prose on a plate*), with the free invitation in the same slot **above** the closing line and its action in `tone="secondary"` because the header's word-link already spends the page's one sage anchor. **The AffectMap does not move to Echoes**, on four sufficient rules (mood placement, no breathing, the monochrome ink ladder, You hollowed for layer-off users). Fixes the reading's date line from 0.52 to `text.secondary` (AA floor). Ceilings: plates ≤ 5, objects ≤ 7. Synthesis: [[Echoes Almanac Roadmap]].
- `echoes-almanac-roadmap.md` — **ROADMAP (2026-09-02, orchestrator, no code changed)**: the plan around the verdict — the four states S1–S4 as one table, the product answers (day 1 is carried by the sky, the return hook is three free objects that change nightly, turning the layer on moves nothing), the data organisation (**no new endpoint, field or per-user job**; every selection a pure `lib/` function; the `leaning` slot never back in `items`), the target file shape (`use-notice-view`'s ~31 returns split into ≤4-value hooks; `ECHO_CARDS` registry, max 5, a cut card stays registered), the look standardisation (a `Card Register` vault note, three tokens, three sibling surfaces after Echoes ships), a seven-phase build (~21 days, Phases 4 and 6 optional) behind an `echoesAlmanac` flag, and **five decisions for Tiago**, the first being the free-astrology cut. Records that the Claude Design *Echoes – Almanac* file could not be read (`/design-login`, 403) — Phase 0 reconciles against it. Synthesis: [[Echoes Almanac Roadmap]].
- `echoes-implementation-plan.md` — **BUILD-READY PLAN (2026-09-03, orchestrator, no code changed)**: signed off the verdict §8 ledger + §10 top slot. Turns the two ruling documents into a target file tree under `echoes/` (registry, `lib/` selectors, `hero/almanac-hero/`, `rows/{light,warmth,room,sky}-row/`, `top-slot/`, `closing-line/`, view hooks split), new tokens (`almanacHero` 30/34, `almanacValue` 22/26, `almanacLine` 15/20, `sizes.almanac`), prop contracts for `AlmanacHero`/`AlmanacRow`/the four row graphics/`TopSlot`/`ClosingLine`, ten ≤4-value hooks replacing `use-notice-view`, four selectors (`selectTopSlot`, `selectSkyContact`, `selectMoonCaption`, `selectLightLine`) with full decision tables, the row registry as a capped readonly tuple, the four-locale translation catalog with character caps, the `echoesAlmanac` flag and compatibility posture, the S1–S4 composition-spec + device-matrix test list, and a five-phase PR breakdown (19 days) with owner routing per phase. Footnotes three places the verdict overrides the roadmap's earlier text (the reading slot's value type, `NoticeHero`/`derive-hero-props` surviving rather than retiring, the translation namespace). **Phase 1 BUILT 2026-09-03** on `claude/echoes-phase-1` (5 commits, stacked on the eco-cards WIP so it deletes the superseded card work in place). Two amendments came out of building it: **§9's flag is withdrawn** — there is no remote-config path in `apps/mobile` at all, and with the chapter-era page deleted in the same phase an off flag rendered the hero and the count and no rows, so the phases stack on one branch and merge once instead; and a **Corrections section** now records three places the plan drifted from the real code (`select-notice-statement.ts` and `sizes.echoCard` are both un-deletable and still imported; the registry ships as `{ id, presentWhen }` because a uniform `ComponentType<any>` would erase the three rows' real prop types). Synthesis: [[Echoes Almanac Roadmap]].
- `direction-memo-2026-09-03.md` — **DIRECTION (2026-09-03, product-owner pass, decided by Tiago)**: why layer-off Tides reads as a dashboard (instruments kept, interpreter lost — six of eight sky-note rungs and every Eco family are zodiac), the one identity true in both worlds (*the almanac of you under the sky*, astrology a second reading of the same sky), the one build (a zero-cost sky-meaning family on the almanac's captions and Today's sky note), and the decision to **switch Tides+ off while Tides is small** on three conditions (flag not removal; founding members keep it forever; the reactivation trigger written now). Synthesis: [[Direction 2026-09]].
- `ECHOES-PHASE-2-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)* — **HANDOFF (2026-09-03)**: the next session's starting point, ordered **tab-bar defect first, then Phase 2** — not on severity, but because Phase 2 ends in a 200% device pass that currently cannot reach the tab it would be testing. Leads with why draft **PR #148** must stay a draft (the layer-ON regression above), carries the three-agent routing for Phase 2, the acceptance bar including the two additions the render verdict made (moon-finding wiring into the hero; a test that the foot never repeats the hero), the standing rules that bite on this particular work, the **free-astrology cut** as the one decision still blocking Phase 4, and the three items waiting on Tiago rather than on work. Synthesis: [[Echoes Almanac Roadmap]].
- `echoes-phase-1-render-verdict.md` — **VERDICT (2026-09-03, designer, device-driven)**: rules on the built Phase 1 ledger against composition-verdict §8/§10, from the real S2 page on `tides_android12`. Confirms `useFinding` dropping `'week'` (THE WARMTH and the old foot candidate are the *same sentence source*), accepts `useMoonHero(null)` as a **phase boundary and not a resting state** — for as long as Phase 1 ships alone, a mature user's earned moon-finding lands at the foot instead of the hero where §7.3 stages the *"the card quietly starts saying something about you"* promise — and accepts `adjustsFontSizeToFit` on the station dates as an honest stopgap while ruling the real fix is **reflow, not shrink**, because shrinking treats pt-BR and ca users worse than en/es ones under the same accessibility setting. **The clamp finding is the one to read:** `ClosingLine`'s `numberOfLines={2}` was silently cutting the shipped closing sentence mid-word, and the first fix — remove the cap — left a foot that trailed off over five lines. Resolved by **measuring** rather than guessing: every `presence.*` and `notice.noticing.recap.*` template, four locales, longest variable substituted, against the shipped `CormorantGaramond_300Light_Italic.ttf` via the repo's own `createTextWidth` / `createGreedyLineCount` — worst case 119–120 chars, so **`numberOfLines={5}`**, and composition-verdict §8.3's 44/90-char budgets are **stale**, authored for the two-line chapter this ledger replaced. The guarantee is a build-time `closing-line-width-budget.spec.ts` (sibling to `sky-note-width-budget.spec.ts`) that reads candidates from `@tides/translations` so new rotation variants are measured automatically; its header states what it **cannot** see — server-authored `leaning` / pattern bodies are composed prose with no bound at the source. **Founder input declined, twice, with reasoning stated for override** (§6): one plate around the whole ledger would silence the *graphic-is-the-world / caption-is-you* grammar and, at 550–900pt, force the four-stop dissolve into an opaque fill that is the canvas again; *"show less"* has no honest collapsed state, since every object passed a `presentWhen` gate to be there. Counter-diagnosis: **rhythm read as absence of bound**, so `spacing[6]` → `spacing[5]` between rows only. Synthesis: [[Echoes Almanac Roadmap]].
- `direction-implementation-plan-2026-09-03.md` — **BUILD-READY PLAN (2026-09-03, orchestrator, no code changed)**: five workstreams. **A** Tides+ off — `TIDES_PLUS_FREE_WHILE_SMALL` inside `effectiveIsPremium` (fourteen callers, one function), the `foundingMember` column, the day-0 welcome gated on `paywallEnabled`, the Railway env set, the store/legal/copy checks, the reactivation slot §A.8. **B** the almanac, unchanged (`echoes-implementation-plan.md`), with the top slot's invitation state dormant. **C** the sky-meaning family — what the data allows today (pressure and wind speed yes; wind direction, solstice instants and a day-by-day weather history no), five phase-1 families with ladder rank and homes (THE ROOM caption, Today ladder), named winds as phase 2 behind one additive field, authorship routing and tests. **D** positioning, **E** the P0 cohort report as the only retention instrument. Synthesis: [[Direction 2026-09]].
- `notice-layer-off-composition-spec.md` — the Notice tab with the hero and sky cards gone: patterns lead. Carries an orchestrator correction (the pattern card rides the route independently of the gated insights compute).
- `notice-gathering-sign-free-copy.md` — sign-free presence lines so the "room is never empty" mechanism doesn't leak a sign either.
- `paywall-stanza-layer-off-copy.md` — the 3-line stanza for layer-off users. The stanza rule is absolute: Tides+ never advertises what a given user's subscription doesn't hold.
- `astrology-layer-qa-design-rulings.md` — **the two QA HIGH findings.** (1) The Moon-sign notification row stayed operable while gated → dim + redirect, `disabled` doing the real work; Settings and onboarding may legitimately diverge (persistent map vs first-run moment). (2) Today's fixed-height sky-note block sat **empty ~26 days in 30** for layer-off users → ruled in favour of a ninth always-non-null family over collapsing the block, keeping the reserved-height architecture and the golden rule intact.
- `sky-note-ambient-fallback-drafts.md` + `-multilingual.md` — that ninth family (`moon-glow`): 8 `feltLightBucket` × waxing/waning buckets × 3 variants ×4 locales, no interpolation, unreachable when the layer is on. §9 carries the astrologer's ruling that "its highest point" describes the moon's **position, not its light**, and misstates ~85% of the `full` bucket's span — 11 strings re-anchored on light magnitude.
- `astrology-layer-linguistic-fixes.md` — QA-linguistic's four findings resolved, including two reasoned **refusals** (the EN Delete/Remove split is meaningful; no valid Catalan possessive fits the 16-char pill).
- `new-insight-layer-off-copy.md` — pattern-framed notification copy for layer-off users, selected on the user's **current setting**, never on the triggering item. See [[Notifications]].

## Motion & surfaces
- `consistency-sweep-2026-07-25.md` — **in flight (2026-07-25, `claude/engagement-phase0`)**: designer rulings for the three-lens consistency sweep (motion / static / engagement); Wave A (interaction-layer unification, see [[Motion]]) implemented first, Waves B (typography/sage) and C (engagement moments) follow. Six copy keys marked NEEDS-PSYCHOLOGIST. ⚠︎ Its §21 paywall de-bordering conflicts with the **Tiago-approved bordered-card exception** in `paywall-spec.md` §19–§44 — held for Tiago's call, not implemented.
- `breeze-motion-audit.md` — see [[Motion]]
- `arrival-and-nav-v3-2026-09-18.md` — **the current tab bar, and Today's wait + arrival** (2026-09-18, `feat/ios-resubmission-2026-09`). Build sheet for a settled Claude Design canvas, written as an implementation contract: every token, curve, delay, deletion and contrast derivation decided so `tides-fullstack` makes no design call. Three surfaces — the wait line's travelling alpha ridge, the reflection's 1.38s stagger with the orb yielding to 0.78, and a nav with **no container**: three labels over a 150dp opaque veil, the sage dot replaced by a 22×1 rule. **Supersedes both tab-bar specs below.** Four rulings deviate from the canvas on measured grounds (§1): the sweep floor 0.26 → **0.55** (0.26 measures 2.13:1 and the cycle *rests* there for a full second every 3.4s), the cue 0.52 → **0.56** (under AA at the block's real vertical band), the hairline sage 0.55 → **0.85** (0.34 measures 1.75:1 — an invisible object boundary), and the inactive label floor **re-derived** rather than inherited from the deleted chip. §14 records five further corrections found during implementation. ⚠︎ **Not device-verified**: the composition grows **+27.4dp (+47.4 on iPhone SE)** on a screen that never scrolls, and a cold-started 100/130/200% font-scale pass is the merge gate.
- ~~`tab-bar-lozenge-spec.md`~~ — Hoy/Viaje/Eco tab bar; §5 co-arrival fix. **Superseded 2026-09-18** — the dot and the label weight-swap it fixed are both deleted.
- ~~`tab-bar-glassmorphism-ios-android-spec.md`~~ — glass-shell revision (blur→veil→sage-wash→border). **Superseded 2026-09-18** — the chip is gone, `expo-blur` is off this surface, and `colors.tabBar.veil`/`sageWash`/`border` are deleted.
- `frosted-toast-spec.md` — frosted toast
- `feedback-round-spec.md` — feedback row/modal

## Web
- `web-full-design-brief.md` — **BRIEF, not a spec (2026-07-28)**: the prompt handed to **Claude Design** to design the full [[Public Site]]. Tiago's call — the shipped one-pager stays as a simple placeholder; the real site gets designed externally, then implemented from that design onto the existing scaffold (routing, four locales, legal render pipeline, Docker/Railway all survive a redesign untouched). Carries the exact tokens, the sage discipline, the Cormorant/DM Sans role split, the five signature elements (mood orb · StarDust · moon dial · constellation figures · the five-dot horizon), an eight-section order weighted so *"the day comes back"* — anniversaries + sky echoes — gets the most room as the one differentiator no mood tracker has, and screenshot placeholders boxed at the app's real **391×800** capture size so device PNGs drop in without reflow. Reference is **moonly.app**, with an explicit reject list: its testimonial wall, influencer section, "Next-Gen" positioning, and funnel shape. **Invented social proof is banned outright** — Tides has a handful of real users, so a testimonial section could only be fabricated. Notes the standing tension: "mostly show the features" vs. the app's own one-focus minimalism, resolved by letting the philosophy govern the *register* while allowing a genuine multi-section page, since a marketing site is not Today.
- `web-landing-spec.md` — **IMPLEMENTED (2026-07-28, `claude/web-landing-site`, PR #72)**: the public landing page at tidesjournal.app (see [[Public Site]]). Follows the **Play feature graphic's grammar, not the app screen's** — editorial-left column, the [[Product Promise|promise]] set as *two clauses* (present at full ink, memory one alpha step back, breaking at the caesura in all four locales) and a **five-dot sage horizon**: the divider [[Philosophy — Three Pillars|Pillar II]] forbids drawing, drawn as five breathing points, reusing the store banner's dot language. The empty right ~40% of desktop is named in §2.3 as *the design*, so nobody later "fixes" it with a features section. Self-hosted WOFF2 subsets (54 KB preloaded, metric-matched fallbacks measured with fontTools), non-harmonic dot-breath periods (7/8/9/11/13s) so it can never read as a loading indicator, full stop under `prefers-reduced-motion`. Legal pages get their own register — DM Sans 16/17px, line-height 1.7, cream @ 0.86, 68ch measure, `<hr>` as pure space, hierarchy by weight/ink/space alone, print stylesheet — the one place in Tides where **clarity outranks elegance**.
  - Two contrast defects caught by the a11y pass and fixed *in the spec*: `text.tertiary` (cream @ 0.48) computes to **4.27:1** and fails AA (moved to `text.secondary`, 7.37:1); sage @ 0.34 as a focus ring is **1.78:1** and fails WCAG's 3:1 (resolved via the [[Color & Sage Discipline|transient carve-out]] — a focus ring is momentary, so sage @ 0.85 → 4.77:1). Net: one sustained sage element on the landing page, **zero** on the legal pages.
  - ⚠︎ Two spec defects found at implementation: the dot row's stated total width (200/264px) is **arithmetically inconsistent** with its own gap construction (which gives 168/234px — the construction rule won), and the claim that Google publishes no Catalan Play badge is **wrong** (it publishes "BAIXA A Google Play"; the real badge was used).
  - `ui-ux-pro-max` was run as instructed and its **style output largely rejected** with a documented rejection table: it returned "Vibrant & Block-based", `#2563EB`/`#F97316`, Lora + Raleway, and listed *"muted colours"* and *"low energy"* as anti-patterns — i.e. Tides' actual design goals. It earned its place as an **accessibility/performance checklist**, not a style source. `spring-physics` rejected ([[Motion|deceleration only]]); its landing patterns (social proof, feature sections, multiple CTAs) rejected wholesale.

## Launch assets
- `launch-icons-spec.md` — app/launch icons (Figma MCP work)
- `feature-graphic-spec.md` — Play feature graphic
- `notification-icon-spec.md` — notification icon
- `admin-dashboard-spec.md` — the [[Backend Deploy|admin analytics SPA]]

## A11y
- `onboarding-a11y-spec-2026-06-09.md` — see [[Typography]] / [[Onboarding Flow]]
- `font-scale-truncation-spec.md` — **IMPLEMENTED (2026-07-30, PR #78)**: the settings module at font scale 1.0–2.0. Notable as a spec that was **revised twice against its own evidence**. Rev 1 read the QA screenshots as "these surfaces are given boxes 5–9× too narrow" and proposed a 14-file *"a `Text` never sizes its own box"* sweep plus new tokens. Rev 2 withdrew most of it once the defect was traced to [[Known Issues & Fixes|a native RN relayout bug]] — including the designer's own best-fitting model (a `letterSpacing: 3.2` tracking-overshoot that matched one string to 3%), on the grounds that *"a 3% fit to one string doesn't earn a token"*. What survived ships on **permanent** evidence only: fit-to-width wheel rows with a 15pt floor (see [[Typography]]), `BottomAction` gaining the `numberOfLines`/`ellipsizeMode` it never had plus a 12pt floor, `alignSelf: 'stretch'` on **two** elements rather than fourteen, and a build-time budget test that **fails on `main`** — the gate is the justification, not taste. §10 tables everything dropped, with reasons, so it isn't resurrected. Rev 2.1 then corrected the leaf-height reserve to 168dp and *calibrated the model against real pixels* (522.2dp predicted vs 522.5dp measured). Ships nothing for the breadcrumb, and nothing for BUG C — a slice through glyph middles is *definitionally* paint-exceeding-layout, so it was the native bug. **Lesson recorded in §11: `settings put system font_scale` followed by a screenshot measures the native bug, not the app — cold-start between every scale, and treat the a11y tree and layout bounds as inadmissible** (both reported these strings as present and correctly sized while the pixels were broken, and bounds at 2.0 came back byte-identical to 1.3 because they were faithfully reporting the stale measurements).

## `eco-substance-roadmap.md` — filling Notice and You after the detach (2026-08-26)

Canonical multi-phase path, locked by Tiago. Owns the **composition law** for Notice (new content joins existing chapters by rotation; the page never gains a chapter) and the **register ladder** (environment → noticing → memory → *leaning* → pattern). Amends `eco-page-composition-spec.md` rather than replacing it, and **absorbs the queued natal-infographic redesign** (`TODO.md:332`) into its Phase 6 design round — same surface, same visual language, two drawn objects from one round. Phase 6 is also where the "no charts / no graphics" rule is deliberately broken, by Tiago's decision. Synthesis: [[Eco Substance Roadmap]].

## `light-chapter-spec.md` §16–§17 — the on-device revision (2026-08-26)

Tiago rejected two things on hardware and both had causes worth more than the fixes.

**§16 — the upright/italic signature is RETIRED.** `eco-page-composition-spec.md` §4.3 called it "the page's one typographic signature," but it claimed *one* axis (slant) while shipping *three* uncorrelated differences (face weight, leading, ink) — read as drift, not meaning. The styleguide already contradicted it: `journeyMoodWord` and `hazeBody` are byte-identical specs with opposite attributions. Nothing replaces it; `typography.reflection` is **deleted** so it cannot be re-split. New body law: **face and size encode role, ink encodes statement-vs-support, slant encodes nothing.**

**§16 — "dispersos" was the page's outer margin, not its inner gaps.** `scrollContent: { flexGrow: 1 }` (the default, never a decision) top-anchored a 234pt column in a 670pt viewport, leaving ~350pt of dead canvas. Proximity is relative, so the largest interval on screen was the void. Fix: `justifyContent: 'center'` — one property, no container. **Pillar II inverted: when something feels scattered, add space *around* it, not lines *between* it.** Inert when the layer is on (no free space), verified against the vendored Yoga and confirmed on device. ⚠️ That inertness holds *only* because the content height is content-derived — a `height`/`maxHeight`/`flexShrink` on `scrollContent` would clip overflow above y=0, unreachable by scroll, silent until it happens.

**§17 — the column re-frame, and it is an old bug.** Centring exposed a jump on cold cache; the designer killed all three candidate fixes on arithmetic (a presence conditional makes the layer-off page *worse*, 137pt vs 17pt). The real finding: `horoscope-pending-composition-spec.md` Move 4 already diagnosed *"half the column glides and half snaps"* in 2026-08-25 and **bullet 4 never shipped**. Top-anchoring hid it. §17 ships it, widened. Trap it names: `styles.cards`/`styles.cardsTail` are plain `View`s, and a card container without `layout` snaps its whole contents, because children move with the parent frame and their own `layout` never fires.


## Phase 6 — the map on You (2026-08-28)
- `.claude/design/phase-6-affect-map-spec.md` — both drawn objects in one visual language: the affect map and the natal ecliptic ring. Position is answered by **three redundant channels** (the sentence, the lit word, the centred hue), none load-bearing alone.
- `.claude/design/phase-6-affect-map-findings.md` — the data truth, including that `moodSlot` runs backwards from valence.
- `.claude/design/phase-6-natal-chart-semantics.md` — why the natal object is not a chart wheel.
- `.claude/design/phase-6-canvas/` — the drawn canvas: twelve `.dc.html` artboards + `canvas.json`, tracked since 2026-08-28 and byte-identical to the published page. **`annotations[id="chosen"]` is the decision of record.** See [[Eco Substance Roadmap]].
- 🔴 `.claude/design/PHASE-6-REDESIGN-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)* — **the affect-map spec describes a different object than the canvas Tiago chose** (found 2026-08-31, on the first device run). The spec was written in the *same commit* that recorded the choice. Wedges, the five intensity rings, the bright core and the outside word ladder were never specced; the trail that shipped is Direction D's, not Candidate G's. The spec's non-geometry work — rotation reasoning, mirror trap, null-valence, node budget, data contract, accessibility, the §18 amendments — is sound and stays.

### One wheel, always — Tiago's ruling (2026-09-18)

- `.claude/design/you-wheel-always-visible-2026-09-18.md` — **the map is now identical at every entry count.** Tiago, escalating over three messages: *"The wheel must show in the first entry"* → *"No wait, no moon icon, THE SAME WHEEL, BUT EMPTY!"* → *"THE SAME WHEEL WITH OR WITHOUT MOOD ENTRIES, THE ONLY THING THAT CHANGE IS THE COPY."* **Supersedes** `phase-6-affect-map-spec.md` §15 (*"Diffusion only… No dots, no trail"*), the whole prescription of `you-map-thin-state-2026-09-17.md` (its *measurements* survive and are reused; its plan is void), and `affect-map.spec.tsx:418`, which asserted the opposite.
- **What he was actually looking at.** Three independent gates hid the drawing: `affect-map.tsx` returned the caller's `empty` node at 0; `build-affect-field.ts:143` short-circuited before placing a dot at 1–4; and the intensity rings rendered only inside `{field.state === 'full' ? … : null}`. All three are deleted. `EmptyMoonInvitation` is unwired from You and **not** deleted — after this, `Journey.view.tsx:197` is its only consumer (an earlier claim that Notice used it was wrong, and was corrected by grep).
- **The one number.** `affectMap.rings.alpha` **0.05 → 0.16**, a single value at every count — see [[Color & Sage Discipline]] for the derivation, which is the reusable part.
- **The guard that holds the ruling**: a two-part test asserting **no file in the affect-map tree but the geometry builder and its type may read `field.state`**, plus a render census proving the wheel's skeleton (svg box, viewBox, ring count, group count, word count) is byte-identical at 0, 1, 3 and 60 entries. Mutation-checked: restoring the rings' `state === 'full'` gate turns it red. Without it, nothing stops a later round quietly reintroducing a state variant.
- ⚠︎ **The known exception, and it is Tiago's call (2026-09-18).** The build sheet's **§7** would have retired the mood ladder's frequency reordering and its lit word, on the grounds that a ladder which reshuffles at five entries *is* the wheel changing with data. It was written severable, surfaced as a decision, and **Tiago chose to keep the lit word**. So the rule in practice is *the same wheel, except the ladder*: the drawing never varies, the ladder still reorders and lights one word at 5+. §7 is unimplemented, not rejected on merit — the frequency reading also lives in the sentence, which §3.2 calls its primary carrier.

### The redesign round — resolved 2026-08-31, spec §18.2 (the **g** series)

`phase-6-affect-map-spec.md` §§0–17 are corrected **in geometry and composition only**; the rotation,
the mirror trap, the null-valence ruling, the node budget's method, the data contract, the empty and
thin states and all twelve (f) amendments are untouched.

**Tiago's narrowing of the chosen canvas governs the round:** no wedges · keep the trail · add the
five intensity rings · move the words below the drawing as a three-tier ladder.

- **The five intensity rings (g3)** — the round's main addition. Intensity is an integer 1–5, so the
  dots always sat at exactly five radii; the rings reveal structure that was already there. **Grid,
  not gauge: no value, no fill, no progress, no numeral, no label, no state** — that sentence *is*
  the specification, and it is in the document precisely so a later round cannot blur it. Cream at
  **0.05**, width 0.7, all five equal, above both hazes and below every dot, no motion and no dim.
  ⚠️ Radii are `radiusForIntensity(1…5)` **called, never a literal array** — a list is one refactor
  from a grid that lies about the dots beneath it.
- **The word ladder (g6)** — two fixed rows, not the canvas's free wrap: the lit word alone, then the
  rest in rank order. The layout draws the naming sentence's own structure; a single ragged row of
  five equal colour-dot pairs is legend grammar, and this object is a portrait, not an instrument.
  The mark beside each word is **a day at its true size**, not a swatch.
- **`viewRadius: 118` (g1) crops the viewBox; it does not rescale the geometry.** No coordinate
  moves. The drawing renders 1.22× larger inside the same box. ⚠️ Nothing may be scaled down to
  compensate — looking the same is the defect being fixed.
- **Five elements of the chosen design are not built** — one Tiago's, four the designer's — and all
  five are recorded at §14.8–§14.12 **with their reasons**. The previous pass dropped six chosen
  elements without recording one, which is the whole reason this round exists. **A refusal is a
  deliverable; a silent omission is a defect that survives review.** ⚠️ Restoring the wedges later is
  **not additive**: their removal is why the bright core had to go (rings + a bright centre is a
  bullseye) and is half the ground of the shimmer refusal.
- **The shimmer is refused (g8, §7.5)** — the dots are finished days, and permanent motion on them
  asserts the past is moving; it would cost the arrival halo its meaning; and it is unbuildable at
  the node budget without the worklet boundary that produced both device crashes. The offered trade
  is one number: `BREATH_SCALE_SPAN` / `BREATH_OPACITY_FLOOR` in `motion.constants.ts`.
- **One rule generalises out of g4 and g7 and applies to the next component that tiers text:**
  *emphasis is a colour token; recession is a colour token; an `opacity` multiplier is neither.*
  Opacity stacks multiplicatively, so it cannot be reasoned about locally, is invisible to a theme
  pass, and walks text under the contrast floor without anything throwing. When a dim must be deep,
  put it on a **graphic**.
- **`you.map.closer` (g13/g14)** — *"Every day you have held is in here somewhere."* Layer-OFF only,
  full state only. It is the only place the object says *nothing you kept is lost*. Register rulings
  from the three native re-authors are recorded with the key: Catalan predicates location with
  **`ser`** (`és aquí dins`; `està` is a Castilianism), and in pt-BR the **comma is load-bearing** —
  the unmarked order `está em algum lugar aqui dentro` is the *lost-keys* sentence, which sends the
  reader to look. See [[Translation Pipeline]].

- **The build round's own findings, ruled back into the spec (g19–g22).** Three of the four came from
  the *implementation* contradicting the document, which is the pattern worth keeping: **one
  comparator feeds both the sentence and the ladder** (a redundancy that can disagree is not
  redundancy, it is two claims twenty points apart); the rings are **suppressed below the field
  minimum** (an empty grid is the one form in which a grid unmistakably reads as an instrument); the
  ladder's row gap goes **24 → 28** because 24 was *unsafe*, not merely unstated — two adjacent
  `receded` rows need 26 pt of combined hit-slop, so a tap could open a word the user was not
  pointing at; and **`AffectMap` now clamps to `min(box, screenWidth − 2 × gutter)`**, a layout
  defect rather than a design choice, since the portrait was painting 8 pt outside its container on a
  320 pt device. ⚠️ The crop deliberately **does not compensate** for the clamp — one drawing scaled,
  never a second device-conditional geometry.
- ⚠️ **Open for Tiago (§14.16):** the crop narrows **C3**. The field renders at 268 pt on a 390 pt
  phone against a mood orb of 220, so *"the map is exactly the mood orb's size"* is now true of
  coordinates but not of glass. The assertion still passes and **must not be deleted or its comment
  reworded** — its eventual failure is the prompt for his decision. The lever is rendering at 236
  (one SVG unit = one point), at the cost of a noticeably smaller portrait.
- **Two measured facts the artboards get backwards**, both pinned in `ladder-fit.spec.ts`: the PT-BR
  row-2 wrap fires on **four** rank orders, not one (whenever `triste` leads, all four second-word
  variants exceed 272), and the **`.even` / `.thin` ladder always takes two lines** — five receded
  words measure 292–331 pt across the four locales, over every supported width. The artboard shows
  one centred row of five; it cannot draw that at any width. Two qualifiers that keep a later round
  from "fixing" either: **nothing wraps at 288**, so the PT-BR case exists *because* g22 clamps — it
  is what paying for the overflow fix costs, and the clamp is still right; and five receded words
  **do** fit on one line at 342 pt, so the no-leader wrap is a consequence of g6 constraining the
  ladder to `width: size`, **a ruling, not physics**. It stands: a key wider than the thing it keys
  floats free of it, and the two-line shape is the honest one where no word leads — five equal words
  spread over two centred lines read as *a spread*, which is what `you.map.line.even` says.

- **g24 — the identity block becomes a masthead above the portrait (2026-08-31).** Tiago's call after
  approving the redesign on device. It moves on **both** branches, not layer-OFF alone: a user who
  turns astrology off should not find their own name at the other end of the page, and forking one
  element into two placements is a shape this document has already refused twice. A **masthead, not a
  caption** — at 16–20 it would read as the drawing's title, above a plate that already carries a
  naming sentence and a ladder below it. Both `spacing[13]` (56) intervals now hang off **the
  sentence** rather than the identity block, so the interval marks one consistent handover from the
  portrait's voice to what follows instead of distance from an account fact. The opening interval
  unifies at 32 on both branches and **`spacing[4]` (16) leaves the composition entirely** — the
  rendered rhythm is 12 / 20 / 28 / 32 / 56.
- 🔴 **Open for Tiago — the masthead costs the sentence its Dynamic-Type headroom.** Named as a
  degradation rather than absorbed. At default scale it passes everywhere, but the sentence's ceiling
  falls to **1.53× (EN, short name) · 1.28× (PT-BR, short) · 1.25× (EN, Tiago's name) · 1.10× (PT-BR,
  Tiago's name)**, and on a **320 × 568 device the sentence sits 86 pt below the fold at default
  scale** — structural, not recoverable by interval tuning, and a device-conditional composition is
  refused on g22's precedent. ⚠️ `Tiago Oliver Pinheiro Oliveira` measures **312.16 pt against 312 pt**
  of content on a 360 pt device — a coin flip, so treat it as two lines; **it does not wrap on his
  Xiaomi, which is why the device he approved it on cannot show him the problem.** Three levers, none
  taken: drop the email row (30 pt, cheapest, removes DM Sans from the surface entirely — and after
  this move that removal is no longer an unrelated change riding along); render the portrait at 236
  (52 pt, the same lever §14.16 already offers for the orb equality, now with a second reason); open
  at 20 (12 pt, declined). **Capping or truncating the name is refused** (§14.18) — the failures start
  at 1.10× where a cap has not engaged.
- **There is no monogram on You**, checked in code rather than reasoned from the layout: its chrome
  row is two `ChromeButton`s (`IconButton`s since DS v9), and `AvatarMonogram` renders only via `AvatarButton` on Today. So the
  masthead creates no redundancy — a door marked *T* opening onto a page headed *Tiago* is a
  confirmation of arrival. Flagged for the day `AvatarButton` reaches this surface, when the answer
  reverses.
- **Verified on Tiago's Xiaomi 17 Ultra, 2026-08-31** — the redesign and the masthead both, against
  the local server with a 215-entry decorrelated field. Rings render and the dots land on them; the
  trail lines survive; the ladder reads below the drawing; the closer's non-breaking spaces work on
  glass (the rendered node carries `en\xa0alguna\xa0parte.` and the Spanish line wraps at the comma,
  exactly as measured); isolation-on-tap works; no crash. ⚠️ **`hitSlop` is invisible to
  `uiautomator`** — it extends the touch area without changing the view's layout box, so the ladder
  words report 16–24 dp tall and that is *not* a touch-target failure. The `minWidth: 44` floor **is**
  verifiable that way, and verified: `triste` and `bien` both measure exactly 44 dp.
- **The interval-ownership rule the masthead forced, worth reusing:** a component that may or may not
  draw **owns the interval below itself**. `AffectMap` carries the `spacing[13]` on both of its
  content returns, because it is the only object that knows whether it rendered — the alternative is
  the consumer guessing, or two components each contributing a margin and stacking to 112. `MapCloser`
  correspondingly carries none. Same one-owner standard as (f6/B1).

- **g25 — the fold cost is paid by removing the email row (2026-08-31).** Not by shrinking the
  portrait. The email's *only* recorded defence was that removing it would be "an unrelated change
  riding along on a layout round"; g24 moved it into the fold budget and that defence expired. §12.2
  had already concluded that **the discord is not the typeface — it is that a machine fact sits on a
  portrait surface at all, and only removal answers that.** The composition had wanted this since it
  was written and lacked a legitimate occasion. Four comparable products (Day One, Oura, Whoop,
  Stoic) all keep the address one tap away in account settings; none shows it at rest.
  **The "last DM Sans element" objection is a gain, not a loss:** the two-typeface rule allocates
  registers, it sets no quotas — the ladder is Cormorant italic, so after removal nothing on the page
  is in the *done* register **because nothing on it is done**. ⚠️ An arithmetic correction fell out:
  the 236 lever is worth **36 pt on a 320 device, not 52**, because the portrait already clamps to
  272 there — so the fold case for shrinking it collapses and what remains is aesthetic only.
  ⚠️ **The 200 % guarantee cannot be restored while the masthead stands.** That loss is g24's, not
  g25's.
- 🔴 **The build re-measured g25 and found two errors in the model the ruling rested on** (2026-08-31).
  It reproduced the pre-g25 table to three decimals first, so the method is validated and these are
  real, not a dispute about technique:
  1. **The model omits the ladder's own wrap, and PT-BR wraps before the sentence crosses** (from
     scale **1.061**; ES 1.233, CA 1.439, EN 1.454), adding `18·s + 28` pt it never counts. Re-run
     like-for-like *with* the wrap, the worst crossing goes **1.061× → 1.102×**, not 1.102× → 1.263×
     — so **removing the email buys roughly half what the wrap-blind model showed**, and EN-short
     gains nothing at all (the wrap step binds at 1.454 either side). ⚠️ This does not overturn g25,
     whose case rested on the expired defence and §12.2 point 4 rather than on the size of the win.
  2. **The 320 pt deficit is locale-dependent and the quoted figure is the wrong locale.** 87 → 57 pt
     is **EN**. In **PT-BR** — where the ladder already wraps at 272 at scale 1.0 — it is **133 → 103
     pt below the fold.** Since the whole 320 posture rests on *Brazilian Android* distribution, 103
     is the number that device class must be judged on.
  **The lesson worth carrying:** a Dynamic-Type model that measures one element in isolation will
  understate the problem whenever a *neighbouring* element wraps first — and the locale that wraps
  first is not the locale with the longest single string.
- **g26 — the field's breath doubles, and it is a bug fix rather than a concession** (2026-08-31):
  `BREATH_SCALE_SPAN` 0.018 → **0.036**, `BREATH_OPACITY_FLOOR` 0.94 → **0.88**. ⚠️ The deciding
  finding: **the breath's *scale* term decays with the haze's own condensation** — only the scale
  term. The opacity swing is `peakAlpha × (1 − floor)` and `peakAlpha` *rises* with confidence
  (0.12 → 0.28), so a mature account's opacity swing is the **largest**, not the smallest; a summary
  that says "the breath decays" flattens this and is wrong. It was tuned against
  the young 108-unit fog, so at a mature `hazeR` of 30 the scale excursion falls to ≈0.7 pt and the
  opacity swing to ≈0.017 alpha — at or below perception. **The user whose 200-dot field most risks
  reading as printed was receiving the least respiration.** At 2× the mature core swells ≈1.3 pt and
  dims ≈0.034 alpha per cycle, still 4×+ quieter than Today's orb breath in both terms, so the
  present keeps breathing loudest. WCAG 2.2.2 posture is unchanged — compliance is carried by the
  reduced-motion pin (`use-field-motion.ts:216`), which does not grade on amplitude. **The shimmer
  stays refused in full**; all five §7.5 grounds are amplitude-independent.
- 🔴 **g28 — reduced motion has been under-rendering the confidence channel since ship** (found
  2026-08-31 while ruling a g26 side effect; **not caused by g26**, which merely deepened it and made
  it visible). The haze pinned at its **trough** (`HIDDEN`), and `hazePeakA` is the map's *confidence*
  channel — so a reduced-motion user with a 90-day history saw a core reading as **≈71 days, a ≈21 %
  misread**, delivered to the least-exercised path in the app. It violates §7.4's own principle:
  **remove movement, not information.** Fix is one word — pin at `REST`, accepting a ≈1.3 pt radius
  oversize (≈1.4 % on the radius channel). ⚠️ **The token-exact alternative is refused on risk:** no
  single pin value neutralises both the scale and opacity terms, so exactness means re-entering the
  `field-canvas.tsx` worklet closure that produced **both** device crashes — for 1.3 pt.
- **The convention that resolves it, now in §7.4 and worth reusing:** *frozen motion shows the
  **designed still value**, not a mechanical frame.* The orb's midpoint pin (symmetric oscillation)
  and the haze's top pin (one-sided oscillation) are the **same rule** — the trough pin was the
  violation, not a difference in convention. ⚠️ This defect class is **invisible to a render test that
  does not assert the pinned value**: a reduced-motion user still sees *a* haze, and only its alpha is
  wrong, so "the haze renders under reduced motion" cannot fail for it. **Demonstrated, not asserted:**
  reintroducing the defect left **4 of 6 tests green — including both that assert the haze is gated and
  present under reduced motion.** Only assertions on the *derived alpha factor* fall over. Where a
  defect changes a value rather than a presence, assert the value.
- **Why no reduced-motion-conditional initialiser was added** (a trap avoided, worth knowing before
  someone "fixes" it): the haze group's opacity multiplies by `arrival.haze`, which **also** starts at
  `HIDDEN` and only reaches `REST` inside the same effect pass that pins the breath — so on any frame
  where the breath is un-pinned the whole group is multiplied by zero and **the bad frame is not
  renderable even in principle**. That reasoning is locked as a test rather than left in a commit
  message, so the gate cannot later be initialised visible without going red.
- **Two testing judgements from the g26 build worth reusing.** The amplitude assertion pins the
  *relationship*, and its floor is **the design-sanctioned fallback amplitude** (`0.027 / 0.91`)
  rather than an invented perceptual threshold — because a floor of "1 pt / 0.03 alpha" would have
  gone red on the sanctioned retreat itself, and **a test that fails a design-sanctioned fallback is
  a trap**. A third assertion (young fog swells more than the mature core) was written and then
  **deleted**: it is a structural truth of the haze model that no constant change can falsify, so it
  could never fail for its own defect.
- ⚠️ **Evidence gaps found while ruling these, worth knowing before re-opening either.** No published
  source addresses showing an email at rest in this product category (the shoulder-surfing literature
  is about passwords at shared workstations), so g25's support is convention plus the composition's
  own recorded reasoning, **not measured risk**. No JND study exists for UI opacity/scale pulses, so
  g26's 2× is a designed judgment evidence can neither validate nor invalidate. And **no wellness app
  was found applying continuous idle motion to a visualization of the user's own past** — this is
  underexplored territory, so the "finished days should not move" principle has neither precedent
  against it nor a source validating it.

## Phase 7 — the questionnaire on You (round C closed 2026-09-01; reworked as a continuum)

Twelve documents (seven of them the original set), ~3,400 lines in the originals. The seven spent two days **stranded on `claude/phase-6-map-on-you`** — not
on `main`, so a session grepping the working tree found nothing and could conclude Phase 7 had not
started. They lived on **`claude/phase-7-questionnaire`** until **PR #139 merged on 2026-09-01** (`1e5865e3`); everything is on **`main`** now.

- `.claude/design/phase-7-questionnaire-spec.md` — the surface spec. **§17 now opens with a decision
  block: round A closed on Tiago and all four answers took the spec's own recommendation**, so each
  §17 alternative is *refused*, not pending. §18 lists **twenty-seven things a build agent must not
  infer** — if an implementation seems to need one, the spec is wrong and comes back.
- `.claude/legal/phase-7-instrument-assessment.md` — the Art. 9 ruling, 13 settled points, **8 open
  lawyer questions (L1–L8)**, 10 verification gates. See [[Legal & Privacy]].
- `.claude/design/phase-7-instrument-research.md` — why WHO-5 and PHQ-9 cannot be used.
- `.claude/design/phase-7-items-en.md` — the six items, EN, in Tides voice.
- `.claude/design/phase-7-surface-map.md` — the code surface the build touches.
- `.claude/design/phase-7-monetization-ruling.md` — the questionnaire is **free, permanently**.
- `.claude/design/PHASE-7-SLICE-LIST.md` — round B, five waves.

**Five more, added 2026-09-01 when the consent act moved into onboarding** (Tiago: *"all the requests of permission and consent must be given when the user starts using the application"*). Moving a block does not move its copy intact — two strings were owed, and the second of them needed a design ruling that overturned the spec:

- `.claude/design/onboarding-consent-copy.md` — the EN authoring, with the repin argument, the precomputed fingerprint, and the per-locale brief in §5.
- `.claude/design/onboarding-consent-copy-{es,ca,pt-br}.md` — one file per native lane. **Three files, not one, because three same-shaped lanes ran in parallel and would otherwise have collided on a shared filename** (`feedback_parallel_agents_share_one_scratchpad`).
- `.claude/design/questions-consent-sub-face-ruling.md` — `designer` overturns spec §14's *italic* parenthetical, and finds two defects that exist only on the slot it creates. See [[Onboarding Flow]] *The sub's face*.
- `.claude/design/trial-ending-moment-spec.md` + `.claude/design/trial-ending-copy-en.md` — **T3**, the trial's missing ending. The day-0 half shipped in July; this is the moment that marks the end and offers a choice. See [[Tides+ Monetization]] *The ending becomes a moment*. Ledger **L37**.
- `.claude/design/consent-footer-legibility-ruling.md` — the transparent action footer, ruled after the defect was seen on a device. **Ten surfaces, not one**, and the fix is an opaque ground plus an apron. Spec **§5.4.1** added; **§5.6 item 5 corrected** — it claimed the reserve keeps the block clear of the pills, which is false and is the sentence that let this ship. See [[Onboarding Flow]] *The footer had no ground*.

**One more, added 2026-09-01 from a 200% device pass** — four defects found while driving the emulator, none of them the task at hand:

- `.claude/design/font-scale-defects-ruling-2026-09-01.md` — the date/time wheels, the onboarding footer collision, Today's sky note, and the Settings version line. 🔴 **It overturns the fix that had been filed for the wheels:** a `maxFontSizeMultiplier` ceiling *alone* cannot fix a fixed-height row, because RN scales `lineHeight` by the same multiplier — the box has to grow. Two findings reach well past these four screens: that scaling rule, and Cormorant's `usWinAscent`/`hhea` discrepancy of ~0.2 em per line box. See [[Typography]]. ⚠️ **Ruled, not yet implemented.**
  - Ruling 2 fixes the **scaffold**, not the screen — `justifyContent: 'center'` overflows *both* edges, so the fix lands on all eight onboarding steps and closes the previously-filed notifications-footer entry as the same defect.
  - Ruling 4 keeps the Settings colophon and **drops the number**: the build version already reaches support truthfully through `feedback-detail.tsx`, and a version string is the only thing on that page about the software rather than about the user.

**Three design rulings here reach past Phase 7.**

**The no-score rule is enforced by construction, not by discipline.** No two items share a response
set; the counts run `5 / 4 / 5 / 4 / 4 / 3`, three of them genuinely unordered. There is no common
unit, so a total is not merely banned — it is **undefined**. Since *"no score is ever computed"* is
what carries the health-app verdict, making it structurally unavailable beats trusting a future
implementer. The response control inherits it: it must **not imply a ladder where none exists**, or
the *control* asserts the ordering the items removed. ⚠️ This is why answers are stored by
**identifier, never index** — an index is a number, and a column of numbers is one `reduce` from a
total.

**A six-item flow shows its shape without a counter, and the mechanism turned out to be smaller than
expected.** Ten items would have needed a device; six needs a *rhythm* (an identical composition on
every item — **sameness is what makes a sequence feel finite**) and a *terminal* (the closing surface
is a different **kind** of surface: no question, no back, and the first pills since the consent
screen). 🔴 **The refusal worth carrying forward is the one the designer nearly shipped**: a haze in
the flow's chrome that condenses as items are answered. It fails three ways — a completion meter in
an analog costume, *a lie about the data* since nothing is written until the end, and it would make
the ending's *"nothing comes back"* false about the app's own behaviour.

**The emotional hole is solved at the opening, not the ending.** The framing says out loud, before
item 1, that nothing comes back — so the ending is a **kept promise, not a withheld answer**. The
same logic caps the length: the longer the flow, the more the user is owed at an ending that by law
gives nothing back.

Also settled: the flow is a **full-screen sibling overlay**, and the surface map's open question (may
a second `NavigationContainer` nest?) was **moot** — the authed app has no `NavigationContainer` at
all, so there was nothing to nest inside and the build carries no unknown.

**The copy traps, which are about the product's promise rather than about English** (authored
2026-08-31, `phase-7-shell-copy-en.md` §6):

- 🔴 **"the drawing" must never become *gráfico / gràfic / gráfico*.** A chart is a **data output**, so
  that carry would have the offer promising a *result* on the one surface built to promise none — the
  whole feature is designed to give nothing visible back. One word, three locales, and it is the single
  likeliest way a translator destroys the feature's premise while producing perfectly good Spanish.
- 🔴 **The conditional must survive re-authoring.** The offer says the drawing *would have* more to work
  with — nothing has been answered yet. An indicative (*el dibujo tiene más*) converts an offer into a
  **claim**.
- **"more to work with" will not calque**, and a bad carry gets ambiguous about *who* is working. **The
  drawing works, not the user.**
- **"above" is true in only one of the three appearances** — Settings says *"the drawing on You"*, so the
  surface name must be checked against `you.title` (*Tú / Tu / Você*), never against the English.

**Two authoring judgements worth reusing.** The offer's action label is *what they are*, not *see the
questions*: the draft was an **imperative** (§2.4 forbids a command) and named the wrong room — the press
opens a *description*, not the questions. And `back.a11y` deliberately avoids the word *question*,
because on item 1 the control leads back to the **consent surface**, so *"the previous question"* would
be false one sixth of the time; it also avoids *step*, which is form vocabulary implying a countable
sequence the flow refuses to have.

⚠️ **`remove.aside` is written as the confirmation step it legally is** — three flat sentences in a fixed
order: it deletes / it cannot be undone / what becomes of the drawing. The third exists because a user
told at consent that the answers help the drawing is owed the symmetric fact at withdrawal — **stated
flatly**, because *"the drawing will lose what it learned"* would be the app lobbying to keep Article 9
data on the one screen where it must not.

**Consent versioning, and three ideas in it that generalise** (`questions-versions.ts`, 2026-08-31).
A stored response carries `itemSetVersion` and `consentVersion` so it can say *which* items were answered
and *which* wording was agreed to — without them the consent record cannot be evidenced later, which is
the entire point of recording it.

- **Each string carries exactly one number — no dotted structure.** This is `LEGAL_NOTICE_VERSION`'s
  hard-won rule transplanted rather than copied: there, a *third* digit re-shows the notice to everyone
  under string equality. Here the value is equality-compared by Q10's re-consent check, so the same trap
  bites **one digit earlier**. Any dotted room invites a "small" bump that a reader still reads as a
  different item set. **Removing the room removes the mistake.**
- ⚠️ **The escape hatch is what makes the bump rule honest.** A typo fix repins the fingerprint *alone*
  and leaves the version still. Without somewhere for the non-material case to go, an author would face
  re-asking every existing user for a comma — and would simply not bump at all. **A rule with no cheap
  correct path gets ignored, not followed.**
- **The guard closes itself.** The fingerprints sit at a sentinel while the copy is unauthored, and an
  always-running coherence test asserts *sentinel iff the key set is empty* — so the moment the first
  `you.questions.item.*` key lands, it goes **red carrying the hash to paste**. The comparison itself is a
  named `skipIf`, a loud skip rather than a silent pass, and five always-running tests exercise the
  mechanism on synthetic entries so it is proven before any copy exists. **A guard written ahead of the
  thing it guards must fail loudly on arrival, or it is a guard that passes because it found nothing.**

The fingerprint pins **EN only** — a translator re-authoring ES does not change which items were asked,
so hashing four locales would assert a false claim every locale round. It also covers `intro.accept` and
`intro.decline`, one step wider than specified: §6.2 makes the affirmative label part of the consent act,
so relabelling *"Yes — keep my answers"* to *"Continue"* is a **different consent** that a terms-only pin
would not see. And a **runtime hash as the version itself was refused** — it cannot lie, but it makes a
comma a new item set.

**A surface name that is a pronoun cannot be a referent** (found authoring ES, 2026-08-31). EN carries
*three* phrasings of one referent — *the drawing above* on You, *the drawing on You* in Settings, *the
drawing of you* in the consent block. Spanish collapses two of them: **`el dibujo de Tú` and `el dibujo
en Tú` both read broken**, because the catalog's convention for naming a surface (*volver al Viaje*,
*está en Ajustes*) works only where the surface name is a **noun**, and `Tú` is a pronoun. ES ships
**two** phrasings instead — `el dibujo de aquí arriba` on You where the deixis is literally true, and
`tu dibujo` everywhere else, which carries both jobs at once (the drawing that is the reader's, and the
one on the surface called *Tú*). ⚠️ Worth expecting in CA (*Tu*) and pt-BR (*Você*), and worth **not**
forcing into parallel with EN: the count of phrasings is a property of the locale, not of the design.

**The non-parallelism of the six response sets is a set property, and it has to be verified as one.**
The ES round cost three rewrites to reach it: an early draft had one word working across items 2, 4 and 5
simultaneously and a shared closing formula ending both items 1 and 3. ⚠️ **A shared closing formula is
the beginning of a common unit** — and a common unit is exactly what makes a total *definable*, which is
the thing the item design removed and the health-app verdict rests on. Checking each item against EN in
isolation cannot catch it; the six axes have to be laid side by side (pace / relation to a load / shape
of change / depth / authorship / fit of a word) and read against each other.

🔴 **Brazilian Portuguese found the sharper version of the same problem: *o desenho em você* reads as
*the drawing **inside** you*** — a claim that Tides has drawn something within the person, on the surface
built to promise no result. The brief had explicitly instructed checking the surface name against
`you.title` (*Você*); the author **departed from the instruction and was right to**. Portuguese offers no
capital-letter defence either, since `Você` mid-sentence collides with the pronoun in every neighbouring
string. The replacement was not invented — the shipped catalog already names that surface **a sua
página**. ⚠️ So the rule generalises past pronouns: **a surface name has to be tested inside the
sentence, not looked up in a title key.**

**Two more failure modes that English structurally cannot have**, both caught in pt-BR:

- **An accessibility string leaking gender agreement.** *"Voltar para a anterior"* carries a feminine
  agreement that can only be agreeing with *pergunta* — but on item 1 the back control leads to the
  **consent surface**, so the string would have been false one sixth of the time. Same defect class as
  the mood-word round, arriving through an `a11y` key rather than through visible copy. English's
  *"the previous one"* cannot express the agreement and so cannot be wrong.
- **A cross-surface value collision invisible from the English.** An early option read *Um pouco de
  cada* — which is the **shipped value of `you.map.line.even`**, on the very surface this flow returns
  to. Checking an option against its English source could never surface that; only reading it against
  the locale's own catalog does.

**Two Catalan findings that are not about Catalan.** ⚠️ **`la ratxa` is refused permanently, not merely
in this feature** — it is Catalan for a **streak**, and a Never-list word can enter the product through
ordinary vocabulary rather than through a feature proposal, which is the harder route to police. And
Catalan meets spec §8.2's *equal-weight closing pills* requirement **by grammar**: `Guarda-les` /
`No les guardis` is one verb and one polarity switch, so the symmetry is structural rather than
compensated for. **A locale can satisfy a design constraint better than the source language can** —
worth not flattening on the way in.

**Wave 1 landed 2026-08-31: 256 strings, four locales, 64 keys each** (6 prompts + 25 options + 33
shell — spec §14's *"≈55"* under-counts the shell). Parity is **compiler-enforced** and was proved rather
than assumed: deleting one ES key turned `tsc` red with `TS2741`. Verbatim fidelity was checked
**mechanically**, not by eye — each source document whitespace-normalised, every landed value asserted as
an exact substring: **256/256**. The version fingerprints are pinned and the versions were **not** bumped
(`items:1` / `consent:1`): this is first authoring, not a change to an item set anyone has consented to.

- **The consent fingerprint was mutation-tested with the barred word itself** — `intro.accept` relabelled
  to *"Continue"*, the word spec §13 forbids because the accessible name must carry the consent rather
  than the flow verb. It went red. ⚠️ The claim *"the affirmative label is part of the consent act"* is
  only worth something if the guard can actually see the label; that is the test that proves it.
- **`${appName}` beat a literal in the source document.** `phase-7-items-en.md` §5 wrote the closing's
  last line with a hardcoded *"Tides"*. All three locale authors had **independently** reached for
  `${appName}` at that exact slot, so landing the literal would have made English the odd one out in its
  own feature — corroboration of the standing app-name rule from three directions at once. Rendering
  difference only; the rendered EN string is character-identical, and the slot sits outside both
  fingerprint scopes.
- **The un-harmonised surface referent survived the landing**, which is where it was most at risk: seeing
  all four files side by side makes the divergence look like an inconsistency to tidy. EN keeps three
  phrasings, ES two, CA `la teva pàgina`, pt-BR `a sua página`.

**Two lessons from building the flow's surfaces (2026-08-31), both about proving a negative.**

- ⚠️ **Grepping the source for a banned token proves nothing** — it passes on a value smuggled in through
  a variable, a token alias, or a composed child. The closing surface's *no accent anywhere* rule is
  instead proved by rendering the **real** `CommitButton`, flattening every style in the composed tree,
  and asserting no value is a sage colour **or contains the sage hue's RGB triple**. 🔴 And the assertion
  that makes it honest: **the collected colour list must be non-empty**, or a broken walker passes
  vacuously. The same shape applies to any "X appears nowhere" claim in this codebase.
- **A construction argument can hold while a stated promise breaks, and the two must be separated.** The
  C3 refusal-legibility standard turns on **shape, not size** — an unbounded dim label washes out under
  veiling glare where a filled silhouette survives — so two filled pills satisfy it *by construction*.
  But §5.2 also promises the pair is *"identical geometry"*, and at 200 % type the pt-BR accept label (34
  characters against English's 20) wraps inside its pill and grows it taller. **The legal standard is
  intact; the design promise is not.** Reporting *"C3 fails"* would have been wrong, and reporting nothing
  would have been worse.

🔴 **The round's most instructive defect was in the spec, and following it caused the thing it forbade.**
§2.2 warned that the offer must not let the identity block keep `styles.identityAboveNatal`, or 56 + 56
stack into 112. **That style had already been deleted** by the Phase 6 masthead round, which moved the
interval onto `AffectMap` itself. Implementing §2.2 as written gives the offer a `marginTop` on top of
one the portrait already owns — **the same 112 pt stack, and now visible in *both* layer states** rather
than only layer-ON. §18.25 is void for the same reason, and §2.1's diagram still shows the pre-masthead
order and an email row that was removed.

⚠️ **This is the second stale-document defect of the round** (the first: a `TODO.md` entry wrong about
both its importer count and the location of the symbol it named). **The rule earned:** a spec or TODO
section that warns about a *named symbol* must be re-checked against the tree once the round it was
written against has merged — **a warning naming a deleted symbol still reads as authoritative, and points
the wrong way.** Both were caught only because the build agent checked the tree instead of trusting its
brief.

**Two smaller decisions worth keeping:**

- **The flow's opener is a *required* prop, not an optional one** — because an optional opener is exactly
  how the flow sat unreachable on a device after the host slice landed. Required makes the omission a
  compile error rather than a silence.
- **The appearance budget counts openings that *had a drawing to show*, not raw mounts.** §2.3 says "once
  per mount" and §16 says a loading map costs an appearance "only if the surface actually painted it" —
  those are in tension, and §16's is the rule with a reason behind it. It also generalises to the case
  §16 leaves silent: a user whose first visits predate any check-in does not burn the budget on visits
  where the offer's own sentence would not have been true.

⚠️ **A gap deliberately left open, and handed on rather than closed badly:** the *"no prior interaction"*
check is **device-local**, so a reinstall or a second device could re-offer to someone who already
declined — the re-ask Q5 forbids. Closing it needs `GET /questions/state`, which exists server-side with
no mobile consumer yet. The offer slice declined to build a rival query hook for an endpoint three later
slices also need.

> 📍 **Resuming after 2026-09-01: read `.claude/design/SESSION-RECAP-2026-09-01-DEVICE-PASSES.md` *(removed 2026-10-07, in git history)*
> first** — it supersedes `SESSION-RECAP-2026-09-01-POST-139.md` *(removed 2026-10-07, in git history)*, which is spent.
>
> ✅ **DONE — Tiago's 2026-09-01 ruling: take the questions consent out of onboarding.** Implemented on
> `claude/post-139-followups` (5 commits). The act moved to the flow's `intro-surface` with the six
> `terms.*` lines; the gate is now `standing !== 'refused'`; `QUESTION_CONSENT_VERSION` → `consent:4`
> (free only while dark); the fingerprint **did not move**. **L34, L35 dissolved; L36 moot.** No legal
> document needed changing for the move itself — but the work surfaced a separate, pre-existing
> contradiction in published privacy **1.7** §3.2-bis (a refusal *is* recorded server-side; the policy
> says it is not). See [[Legal & Privacy]]. The original ruling as filed:
>
> 🔴 **Tiago ruled on 2026-09-01: take the questions consent out of onboarding.** *"Onboarding is
> endless."* New users get the text in the **T&C**; existing users get it on the **changelog** — and
> both already carry it, so the work is **code, not documents**. ⚠️ **It is not a deletion:**
> `use-questions-offer.ts` gates the offer on `consent.standing === 'granted'`, which only the
> onboarding screen can produce, so removing that screen without moving the act would switch the
> feature off permanently. The act returns to the flow's `intro-surface`, where its copy already
> lives. **It also dissolves L35** — lighting the flag would then reach everyone, including accounts
> created while it was dark. The consent-version bump this needs is only free **while the feature is
> dark**. Full spec in the recap.
>
> 📍 **(historical) `SESSION-RECAP-2026-09-01-POST-139.md` *(removed 2026-10-07, in git history)***
> **PR #139 is MERGED** (`1e5865e3`) — the questionnaire, its kill switch, the consent copy in four
> locales, the footer fix, the trial-ending moment and the shell's first spec are all on `main`.
> Follow-up work is on **`claude/post-139-followups`**. The recap carries the ordered next steps and
> the device traps; `SESSION-HANDOFF-2026-09-01.md` *(removed 2026-10-07, in git history)* is superseded but still holds Tiago's two standing
> rulings verbatim (legal fully deferred *including* the published documents; consent moved to
> onboarding).
>
> ✅ **The trial-ending moment has now been seen.** Device pass 2026-09-01 on `tides_android12` —
> record in `.claude/design/trial-ending-device-pass-2026-09-01.md`. The glyph, the 1600 ms settle and
> the **per-line falloff at both edges** all work, the chrome stays fixed at 200 %, and all four
> locales render clean. Three of the four gates pass, gate 4 (`paywallEnabled: false`) **with a paired
> control**. Nothing blocks the next EAS build.
> ⚠️ **One gate is not device-testable here:** the *former subscriber* case needs `hasStoreEntitlement`,
> which no emulator can produce — it is covered only by the hook-spec pair, and its live-store proof
> is still owed. The same live store decides whether a lapsed user is offered a further introductory
> offer (spec §724, §781); the copy is scoped to survive either answer.
>
> 🔴 **Four defects were found on the way, all filed in `TODO.md` with mechanisms, none yet fixed.**
> The **date wheels clip their own rows** at large font scales (fixed `rowHeight`/`lineHeight` against a
> scaling `fontSize`, no ceiling — four surfaces, one of them the onboarding DOB step); **Today's
> Catalan sky note drops its last clause** and ends on a bare *"i"* with no ellipsis; **"Esborra" runs
> under the Continue pill** on the onboarding birth-time screen; and the **Settings footer says
> `v0.1`** on a build that ships `1.0.0`, from a literal hardcoded in all four locales.
>
> ✅ **The consent screen's Catalan-at-200 % and astrology-accepted items are closed**
> (`.claude/design/consent-screen-device-pass-ca-2026-09-01.md` *(removed 2026-10-07, in git history)*); the footer ruling's *"verifying EN
> verifies all four"* geometry now has two data points. **C3 outdoors cannot be done on an emulator
> and stays Tiago's.** ⚠️ Reaching that screen needs a **sign-out** — `auth-bootstrap.ts:22` latches
> `onboardedAt` one way, so nulling it server-side does nothing.
>
> 🔴 **T7 found a lost feature, not housekeeping.** PR **#51** (birth place, one permitted correction)
> reads MERGED and **never reached `main`** — it was stacked on `fix/settings-polish` and merged there
> **three minutes after** that branch had already gone into `main`. Seven commits, a migration and a
> schema column are missing. No production drift and no false promise shipped; both checked. See
> `TODO.md`.
>
> **T5's missing convergence step is done** as analysis, no catalogs touched —
> `.claude/design/legal-notice-questions-read-across.md`. Catalan alone carries the sources'
> *"deletes them rather than hiding them"*; Spanish's email channel is real but sourced from
> **privacy §3.2-bis** while sitting in the value that answers for **terms §5**. **L22 is still
> Tiago's ruling.**
>
> 📍 **Phase 7 is built and merged. The task queue is `.claude/design/POST-PHASE-7-TASKS.md` *(removed 2026-10-07, in git history)*** —
> seven tasks, each self-contained enough to paste as a single goal alongside its §0 standing-context
> block. ~~T1 gates T2~~ — **T1 (the kill switch), T2 (the merge), T3 (the trial's ending) and T4 (the
> transparent footer) are all done.** T5–T7 remain. ⚠️ **The questionnaire merged *dark*: do not set
> `QUESTIONS_ENABLED=true` in production until L1 returns**, and see **L35** — lighting it later
> reaches nobody who onboarded while it was off.
> ⚠️ **All three Phase 7 session prompts are now spent** — `PHASE-7-REWORK-PROMPT.md` *(removed 2026-10-07, in git history)* was executed in
> full on 2026-09-01, and `PHASE-7-ROUND-C-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)* / `PHASE-7-SESSION-PROMPT.md` *(removed 2026-10-07, in git history)* were
> already spent before it. They survive as a record of what was asked, not as instructions.
> `PHASE-7-HANDOFF.md` *(removed 2026-10-07, in git history)* remains the wave-by-wave map of how the build got here.

### The consent screen becomes an explanation (Tiago, 2026-09-01)

Consent moves to onboarding; the flow's first screen becomes an **explanation** of what the questions
are, what they serve, and why Tides suggests them. `consent-surface/` → `intro-surface/`.

**What that costs structurally, and it is not small.** Spec §1 recorded the flow's signature as
*"bracketed by two pairs of pills and contains none in between"* — you entered through a pair
(agree / decline) and left through one (keep / do not keep). **Removing the opening pair breaks that
bracket.** A single `QuietAction` (*"the questions"*, in the register of the offer's own action) now
begins the flow, so the shape is one action in, a pair out. The six DM Sans legal lines leave with the
consent, so the surface turns **Cormorant-led — felt rather than done**, which is the opposite
register from what §5 was built for.

**Shown only the first time**, and it needs no new storage: `QuestionsState.holdsAnswers` already
crosses the wire and already means *has answered before*, so a returning user goes straight to item 1.

🔴 **The checkpoint state is worth understanding, because the suites lie about it.** With the consent
removed from the flow and the onboarding act not yet built, **nothing anywhere grants consent** — the
server gate refuses every write and the questionnaire cannot be completed end to end. Yet typecheck
was 15/15 and all 3859 mobile tests passed, because **each half is internally consistent and no test
spans the seam between them.** ⚠️ *A green suite proves each half; it says nothing about an empty
seam.* The same shape as the standing lesson that a green Reanimated suite does not prove a booting
app.

**The copy was mostly free.** `you.questions.terms.1`–`.6` are already authored and reviewed in four
locales and relocate to onboarding largely intact; only the begin label and its a11y sibling were new,
and those landed in all four catalogs together.

### The continuum shipped to a branch, and what it cost (2026-09-01, PR #139)

The rework ran in full: **195 commits, typecheck 15/15, mobile 3853 · server 1809 · translations 74 ·
web 95, verified on an Android 12 emulator.** The withdrawal machinery is deleted, staleness is
derived from `respondedAt` with **nothing added to the database**, answering replaces in one
transaction, and all five surviving 🔴 defects are fixed behind tests that were red first.

🔴 **It must not merge as-is.** The feature is mounted with **no kill switch** — verified, no flag
anywhere in the offer hook or the server module — while **L1 (*is this lawful to run at all?*) is an
unanswered hard gate** that can end the feature outright. Fable's verdict stands: merge dark, do not
light it until L1 returns. That is **T1** in `POST-PHASE-7-TASKS.md` *(removed 2026-10-07, in git history)*, and it blocks the merge.

**What the device pass proved that no suite could.** react-test-renderer fires `onPress` regardless of
ancestor `pointerEvents`, so the closing-surface guard was unfalsifiable in tests; two taps fired into
the 600 ms invisible window, landing exactly where *Keep these* appears, wrote **nothing**. And the
cadence itself was verified by **moving the emulator clock 16 days** — the only way to observe a
15-day recurrence, and possible only because the rework deleted the Settings door, leaving the offer
as the sole route in. Recipe and its two traps are in [[Known Issues & Fixes]].

**Two findings filed, neither a blocker, both in `TODO.md`:** the consent footer is transparent so the
body reads through the pills mid-scroll (pre-existing since round B, invisible in a screenshot of the
settled state — **T4**); and staleness compares a **server** timestamp against the **device** clock,
which is accepted rather than defective and is recorded so nobody "fixes" it with a server-computed
flag, putting a clock on a feature whose whole point is that there is no clock.

### Round C closed, and Tiago reversed Q5 (2026-09-01)

Round C ran in full — the diff checked against §0's eleven and §18's twenty-seven, the read-only QA
crew (`qa-functional` / `qa-design` / `qa-linguistic`), and the flow exercised on an Android 12
emulator against the local server. It found **~40 defects, 1 critical and 10 high, none of which the
5,567 passing tests can see.**

**Then Tiago changed the model, and it deleted most of them.** The questionnaire is now **a continuum,
not a one-time ask**: an answer set goes stale, the offer returns on roughly a **15-day** cadence, and
**the withdrawal UI is deleted entirely** — erasure is served by *Delete account*, which already
cascades. This **reverses Q5 / §0.4** (*"the offer never repeats and never becomes furniture"*) by his
explicit decision; do not defend the old rule.

The simplification is the point: **six of the eleven serious defects lived in the withdrawal
machinery and cease to exist**, along with the hardest legal problem — the consent screen owed a line
explaining that a refusal is recorded forever, and that record existed only to guarantee we would
never ask again. Staleness is **derived from `respondedAt`**, which already crosses the wire unused,
so nothing is added to the schema. `freshnessDays` becomes a token. ⚠️ The cadence may be explained
but **never counted** — no countdown, no "it has been N days"; that is a streak in costume and the
bans hold.

**Two spec defects the round exposed — ✅ both fixed 2026-09-01:** §18.25 stated the
`identityAboveNatal` rule verbatim although §2.2 declared it void and Phase 6 deleted the symbol, and
`PHASE-7-SLICE-LIST.md`'s B2.5 bullet carried the **inverted** original. Obeying that warning once
already produced the exact 112 pt stack it forbade. **Both struck.** And **§0.8 contradicted §2.4**:
its blanket "sage never above 0.34 sustained" forbade the offer's one sanctioned 0.85 anchor, which
§2.4 prescribes and `philosophy.md` sanctions. **Amended to *sustained surface fill***, naming the
transient press ladder and the single 0.85 anchor as the two exemptions — no code change. §0.9 was
scoped the same day to animations that translate, scale or transform a *surface*, so §12's two
"unchanged" rows stop reading as an omission.

**A third, found while fixing the other two: `PHASE-7-SLICE-LIST.md`'s open-questions section was a
corrupted merge.** The B3.3 and B3.2 blocks had each been appended twice by concurrent commits and the
numbering restarted mid-list, so *"item 12"* named two different findings — and **item 10 had been lost
entirely**, recovered from `7991cfc8`. De-duplicated and renumbered 1–23. ⚠️ **The general lesson,
now three-for-three this round:** a document assembled by parallel agents accretes duplicates in the
places nobody re-reads, and a duplicated list still looks authoritative.

🔴 **The consent screen named a route the rework deletes.** `you.questions.terms.5` ships *"until you
remove them in Settings, under Your data"* — the withdrawal leaf. Deferring that would have shipped a
false statement the user reads, so it was treated as a **correction, not deferred copy**: elements 5
(retention) and 7 (erasure route) re-authored, `QUESTION_CONSENT_VERSION` `consent:1` → `consent:2`,
fingerprint repinned. Nothing has shipped, so the bump re-asks nobody. **The lesson generalises past
the legal file:** the non-deferrable "a published document must never describe behaviour the code does
not have" rule has an in-app twin — a consent screen is read by a user the same way.

**How the continuum was actually built (2026-09-01), because three parts of it are counter-intuitive.**

- **Staleness is derived, never stored.** `respondedAt` was already on the wire and unused; the client
  compares it to `questions.freshnessDays` (15). **Nothing was added to the database.** The token lives
  in its own `packages/styleguide` module rather than in `sizes` — *a cadence in days is not a size*,
  the same argument that produced `affect-map.ts`.
- **`respondedAt` had to be re-pointed at the kept row.** It was the newest row of *any* outcome, so a
  stale legacy row could freshen a held set or make an absent one look answered. Now: the kept row's
  `createdAt`, `null` when there is none.
- **Answering replaces, in one transaction.** The old use-case *refused* the write when a kept row
  existed; it now deletes-and-creates inside `prisma.$transaction`, so there is never a window with
  zero rows and never a moment with two. One held set per user, always the current one.
- 🔴 **The `entered` boolean had to become a timestamp, and this is the trap.** A permanent `true`
  suppresses the offer forever and would have **silently defeated the whole rework** — the feature
  would look built and never appear. It is now `enteredAt`, suppressing for one cycle
  (`CYCLES_SPENT_BY_ENTERING = 1`, a named constant so two cycles is a one-line change, not a
  redesign). The cache key went to `v2` so a stale v1 blob is discarded deliberately rather than
  failing validation silently. **The general shape: when a one-time rule becomes a recurring one,
  every boolean that meant "done" is now a lie** — and the failing direction is invisible, because a
  suppressed offer looks exactly like a working one that is not due.
- **A decline is now device-local by construction** (ledger **L20**): it writes no server row, so the
  only thing holding the offer back is this device's `enteredAt`. A second device can therefore offer
  again inside the same cycle, and a reinstall clears the refusal. Accepted deliberately — a decline is
  a *cadence signal*, not a consent record, and there is no consent state left to synchronise.

**Fable's standing verdict, unchanged by the rework:** merge behind a kill switch defaulting off and
do not light it until L1 returns; do not deepen the payoff, because every payoff path is legally
load-bearing in its absence; and it still ranks **below** the trial moment and distribution. See
[[Legal & Privacy]] for the deferred-legal ruling that now governs how the fixes proceed.

🔴 **A marker that never fires reads as redundancy and is absence.** The guard holding the questionnaire
answers away from every AI/prompt path was described — in the DPIA and in the briefs — as **two** markers:
the repository class name and the Prisma delegate `.questionSetResponse`. **The delegate marker had never
matched a delegate.** There is no direct delegate access anywhere in the server, and every occurrence it
caught was a substring of `this.questionSetResponseRepository`, which the *other* marker already caught.
So the computed-access evasion was **not a side door past two defences — it was the only door, unwatched.**
The guard measured an 88-file transitive closure and looked thorough while half its detection was
decorative. ⚠️ **For any allowlist guard: confirm each marker matches something real**, and prefer a
marker that strengthens the existing directions over one that sits beside them.

⚠️ **And the search trap that nearly buried it:** verifying the claim with `grep --include=*.ts`
**unquoted** — zsh eats the glob, the command returns empty, **and empty looks exactly like
confirmation.** Quote the glob; a failed search and a clean result are indistinguishable otherwise.

**Open from that round:** the Settings **door state may be missing a control key** — sibling `data` leaves
render body + control (`export.confirm.arm`, `delete.confirm.cta`) and the removal state has
`remove.cta`, but the door state has no equivalent in spec §14. Either the row opens the flow directly or
a key is owed.

Related: [[Design MOC]] · [[QA Crew]] (design audits in `.claude/qa-reports/design-*`)
