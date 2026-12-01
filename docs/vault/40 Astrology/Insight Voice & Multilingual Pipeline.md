---
tags: [astrology, product, decision]
---

# Insight Voice & Multilingual Pipeline

The astrologer authors the **structural draft** (what aspect, what tier, what window). The [[Agent Roster & Routing|tides-psychologist]] then **rewrites the prose** so it lands as **reflective, Gestalt-flavored self-knowledge** — present-moment, owned, contactful — *not* horoscope content.

> **Three locales, not four.** Catalan was retired on 2026-09-10 (`68a37735`); `ca.ts` and `ca-register-terms.ts` no longer exist and `translator-ca-central` was deleted. Entries below dated before that are records of the four-locale era — read them for the linguistic lessons, never as an instruction to author `ca` copy. See [[Translation Pipeline]].

## The chain
```
tides-astrologer (astrologically-correct draft)
   → tides-psychologist (psychological register, EN)
      → tides-psychologist re-authors ES / PT-BR  (not literal translation)
         → qa-linguistic audits native register per locale
```

Locked **2026-05-09**: the psychologist re-authors per language. This **supersedes** direct EN→target mapping for new insights. See [[Translation Pipeline]].

## Voice rules
- Invitation, never authority. "You may notice…", never "You are…".
- Present-moment, embodied, owned experience (Gestalt).
- Carries in **Cormorant** — it is *felt* ([[Typography]]).
- No clinical, urgent, or gamified language ([[Core Principles]]).

## Simplicity register (locked 2026-07-02)
Users reported insight texts were **too poetic to understand on first read**.
Clarity now wins over lyricism — the full register lives in
`.claude/context/insight-voice.md` (source of truth). Core of it:
- **Four-beat shape**: plain sky fact → plain felt translation → one concrete
  image (max) → one open, time-located question.
- **"You" is the subject** — no personified body parts or abstractions as
  actors ("the ear has turned inward" is banned).
- ≤1 em-dash per text, no adjective triplets, one softener per sentence, the
  modal ("may/might") must survive compression — no predictions, ever.
- Astrological red lines: placement always named plainly; applying/separating
  never merged; aspect family, house domains, tier boundaries, the five
  Mercury-Rx stations, and the early/mid/late seasonal arc all stay distinct.
- Litmus: first-read test, swap test (sibling sign/station must make it false),
  honest-answer test ("nothing yet" is a valid answer), 2am test.
Known deferred issue: sextile and trine share `flow` copy in
`aspect-archetypes.ts` — needs Tiago's call, not fixed piecemeal.

**Migration status (2026-07-02):** the full catalog (~526 blocks × 4 languages
in `packages/insights/src/catalog/**`), the AI prompt tone rules
(`apps/server/src/services/ai/build-prompt.ts`, `build-mindset-prompt.ts`), and
the canned fallbacks (`mindset-fallback.ts`, `fallback.*` / `today.insight.*`
translation keys) were rewritten to this register on branch
`claude/astrology-text-clarity-r5juzf`. Axis (conjunction/opposition) shared
copy now uses alignment/contact vocabulary honest for both aspects.
`composerOpener`s carry each sign's plain behavioral tell so stitched full-tier
texts stay sign-specific. Spec golden strings were synced in the same commits.
Post-migration QA: native audits per locale (ES 13 / CA 36 / PT-BR 10 fixes),
qa-astro + qa-linguistic sweeps (all blockers fixed same-branch), and a new
composer contract asserting every moon-mood `composerOpener` carries its sign
tell. Full suite green (3,824 tests).

## V2 — Friendly register (locked 2026-07-02, Tiago's calibration)
Astrology is a layer on a journaling app — non-astrology users must understand
every insight. Full spec in `.claude/context/insight-voice.md` §"V2 — Friendly
register" (source of truth). Core of it:
- **Title carries the astrology**: plain-verb names ("Mercury is retrograding",
  "The Sun pulls against your Moon"), resolved by pattern per family
  (`get-title.ts`), localized; the three Rx-window stations deliberately share
  one title so repetition teaches the word.
- **Body opens with an atmosphere attribution** from a 6-shape palette ("The
  sky is saying…", "The quiet under these days…"), deterministically assigned
  per family so same-screen cards never open alike. The sky may *say/suggest/
  lean/hold*, never *warn/decide/promise*; it is the subject of exactly one
  clause per card; the modal always survives inside the attributed clause.
- **Astrology in a body only with an inline gloss** (canonical dictionary:
  Sun = how you show up, Moon = how you feel, retrograde = a revisiting
  period…). Sign families never re-state the title's placement; transit-aspect
  and lunar-event are the teaching families and gloss inline.
- Venus is grammatically **feminine** in CA ("la teva Venus") and PT-BR
  ("a sua Vênus") — shipped translator convention, do not regress.
- All v1 simplicity rules stay in force underneath.
- **Wiring**: `packages/insights/src/get-title.ts` + `title-fragments.ts`
  (package-local planet/sign names mirroring `astro.*` translations); all
  selectors populate `copy.title` (was `''`); the Eco card renders the title
  beside the glyphs in Cormorant at secondary ink, retiring the eyebrow text
  and frame line — with a byte-for-byte fallback to the old layout for
  title-less rows ([[Insights & Tiers]], [[Typography]]).

**V2 body migration status (2026-07-04, branch
`claude/astrology-text-clarity-r5juzf`, PR #22):** every catalog family is now
in the friendly register across all four languages — current-moon-mood (opener
family 3, bodies never re-state the placement), seasonal-sun-sign (family 5,
early/mid/late carried by tense not placement clauses, cusp cells as neutral
both-at-once thresholds glossing both signs), inner-planet-in-sign (originally
all family 2 — **split per planet on 2026-07-04**, see below —
minimal first sentences self-contained and em-dash-free because they feed the
full-tier stitch), the 12 bespoke transit-aspect pair files and the whole
`aspect-archetypes.ts` table (teaching family: inline name+gloss, opener by
aspect family/phase), and lunar-event-on-natal (family 4, event + target
glossed, new/full registers distinct). Notable content decisions made in the
migration:
- **Conjunction/opposition split** in `sun-moon`, `moon-sun`, `sun-venus`,
  `venus-mars`, `mars-mercury` — each now has honest distinct opposition texts
  (the `mars-asc`/`mars-mc` Descendant/IC pattern generalized). The archetype
  table's single `axis` slot instead carries "meeting, or facing" copy honest
  for both geometries; the schema-level split is an **open question for Tiago**.
- Stitched continuations reworked: `house-archetypes.ts` cells are dash-free
  and never make the season the subject a second time; the moon-mood ES/CA
  connector moved off the "notar" root; `composerOpener`s keep their pinned
  format but Leo/Virgo content was de-jargonized (no "mutable earth", no
  want-verb).
- The composer contract was redefined: inner-planet minimal openers must now be
  self-contained, em-dash-free first sentences (the old contract required the
  dash; v2 inverted it deliberately).
- Translator audits signed off the title verbs (ES/CA/PT-BR
  "tensiona"/"encara"/conjunction/flow forms all native) and fixed ~35 calques;
  CA sign name aligned to **Cranc** (common-noun pattern, matches Bessons/
  Balança/Verge/Peixos). ES kept "signifique" where CA restored "voler dir" —
  per-language idiomaticity beats cross-language symmetry.
- QA closed with a gloss-completeness sweep (zero name-without-gloss cases
  remain) and suite green at **3,990 tests**.

**Inner-planet opener split (regression fix, 2026-07-04, branch
`claude/insight-formatting-regression-xdbe7v`):** assigning the whole
inner-planet-in-sign family to opener **2** collided on the Eco tab — Mercury,
Venus, and Mars sign-occupancy cards are always-on baselines that render
together, so all three opened with the identical "atmosphere of these days
carries…" line (a wall of same entrances). Fixed by splitting the family across
the palette: **Mercury → 1** (speech register), **Venus → 2** (kept),
**Mars → 4** (directional). The five always-on occupancy baselines (Sun 5,
Moon 3, Mercury 1, Venus 2, Mars 4) are now mutually distinct. Only sentence 1
changed per body; ES/CA/PT-BR re-authored natively, not calqued. `insight-voice.md`
assignment table updated to match. Cross-family opener overlap (e.g. Mars 4 vs a
lunar-event 4 during a lunar window) is now structurally unavoidable with 6
palette shapes and ≥5 always-on cards — spec-sanctioned, parked for Tiago.

Open questions parked for Tiago (deliberately NOT decided in this migration):
axis conjunction/opposition schema split; an eclipse-specific lunar variant
("a longer, deeper version of this" has no home yet); cusp copy gating on
natal uncertainty rather than transit proximity (pre-existing selector
behavior); aspect-house overlays appending after the closing question
(pre-existing composition order); stitched inner-planet full-tier cards
structurally lacking a closing question; the Leo theme token's
"warmth that wants to be seen" phrasing (`moon-sign-themes.ts`).

**Canned-copy rework (2026-07-04, branch `claude/app-copy-polish`):** the
non-AI "saved text" surfaces were re-authored to the v2 friendly register in
all four languages by the psychologist pipeline (per-language re-authoring,
not translation): the five mood-attuned holding lines shown while the
post-entry insight loads (`today.insight.holding.0–4`, index = mood color,
still a holding gesture — never "loading"), the daily canned fallbacks
(`fallback.daily.{calm,steady,restless,heavy,turbulent}` × 3 variants, used
when the OpenAI call fails — the Ollama provider was removed 2026-08-19), the weekly fallbacks (`fallback.weekly.0–2`),
and the mindset fallbacks hardcoded in
`apps/server/src/services/ai/mindset-fallback.ts` (4 times-of-day × 4
locales). The old essayistic/aphoristic register ("That noticing matters more
than what was noticed") was replaced with warm direct address; titles and the
two spec-pinned mindset titles (`'Tarde, y en silencio'`, `'Um começo
quieto'`) kept unchanged. AI prompt builders (`build-prompt.ts`,
`build-mindset-prompt.ts`) deliberately untouched — they keep the poetic
invitational tone. A full four-language typo/word-choice audit of
`packages/translations/src/*.ts` (native translator agents + EN psychologist
pass) ran on the same branch: EN 2 fixes (grammar + serial comma), ES 3
(peninsular compound perfect in error strings, companion-voice retry,
completed `se parecía al de hoy` comparison), CA 2 (de-nominalized email
aside, `es quedarà igual`), PT-BR 10 (de-calqued `fazer sentido disso`;
gendered weekday articles moved into the `tu.natal.scene.weekday.*` values —
`num domingo`/`numa segunda` — fixing "nasceu num segunda"). Closing
qa-linguistic sweep found the copy clean (0 defects) and one a11y leak: the
reflection card's hardcoded English `accessibilityHint`, now the localized
key `today.insight.card.a11y-hint`. Report:
`.claude/qa-reports/qa-linguistic-app-copy-2026-07-04.md`.

## Calque audit — house-archetype closers (2026-07-17)
Tiago flagged a live ES screenshot: the house-8 `late` closer read *"¿con qué
te has quedado todavía?"* — a word-order calque of EN *"what are you still
sitting with?"*. A four-agent native review (ES/CA/PT-BR translators + EN
psychologist pass) swept `house-archetypes.ts`, the three house-overlay tables,
and the seasonal/inner-planet closing questions. Outcomes:
- **The EN source was the root defect** in the worst cases: therapy-room
  idioms ("sitting with") and temporal adverbs stranded after a full
  subordinate clause (", lately.") force each language to resolve an ambiguity
  independently — that is exactly how the four house-8 closers drifted apart.
  New authoring rule: **the temporal cue sits adjacent to the verb it modifies
  in the EN source** (fronted or immediately post-verb); a trailing ", lately."
  is only acceptable directly after its verb.
- House-8 late closer re-anchored on a **carrying/held-residue frame** (never
  a letting-go agenda): EN "what are you still carrying?", ES "¿qué sigues
  llevando contigo?", CA "què et queda encara?" (native `què et queda` pattern,
  no `amb què... et quedes` Castilianism), PT-BR "com o que você ainda está
  convivendo?" — `ficando` was a blocker (colloquial romantic reading of
  `ficar com` on the intimacy house).
- ES: `inner-planet-house-archetypes.ts` had a systemic sentence-final
  ", últimamente." tail (8 entries, all recast with the adverb fronted or
  comma-fenced mid-clause) and one true grammar bug — the house-7 fronted
  topic *"quien tienes más cerca"* missing the personal *a* (recast as
  *"la persona que tienes más cerca"*).
- CA: two stray `últimament` → `darrerament` (house style), three mid-phase
  closers re-fronted (`Darrerament, ...?`); `Del que` headless relative kept
  deliberately (entrenched, consistent, warmer than `D'allò que`).
- PT-BR: five ", ultimamente." tails folded into `anda/vem + gerúndio` or
  dropped (the file's own dominant pattern); no pt-PT contamination found.
- EN polish: "holding onto"/"circling/landing" idiom clusters thinned;
  moon-mood house-8 "sitting closer to the surface" → "rising" (coheres with
  the water/surfacing image).
Suites green after the batch (insights 4,014 / server insights 208). The same
PR bumps `INSIGHT_CONTEXT_SCHEMA_VERSION` 10→11 — see [[Insights & Tiers]] —
to force every cached daily row to recompose on next request post-deploy
(self-heals the separately-reported sign-less "El Sol está en" titles, which
were **not reproducible at HEAD**: repro across 44 tier/phase/lang
combinations always composed "El Sol está en Cáncer" correctly; favored
hypothesis is a stale deployed server artifact).

## Full-surface re-review (2026-07-18)
Follow-up to the 2026-07-17 calque audit: Tiago asked for a re-review of **all**
user-facing text. Five parallel native/QA agents swept the whole catalog
(all families incl. `aspect-archetypes.ts` and every transit pair file),
`title-fragments.ts`, all four `packages/translations` files, pattern prose,
and the mobile app for hardcoded leaks. Headline outcomes:
- **Moon-mood `composerOpener` rework (48 strings, all 12 signs × 4 langs).**
  The Full-tier stitch opener restated the card title's placement ("The Moon
  is in Aries today — …") and pushed the composed body to two em-dashes —
  double-violating locked v2 rules on the highest-fidelity premium surface.
  Fixed by the sanctioned recipe: each opener is now that sign's own
  `minimal.default` first sentence (period stripped), per language, authored
  by the language owners. The moon-mood composer contract in
  `composer-contracts.spec.ts` was rewritten to pin the new shape
  (em-dash-free, no placement clause, equals minimal's first sentence) —
  mirroring the inner-planet contract that had prevented exactly this bug in
  its own family.
- **CA typographic apostrophe normalization**: ~1,420 straight `'` → `’`
  across 33 catalog files + `ca.ts` (IEC orthography; AST-based codemod, CA
  strings only). EN normalized the other way (`en.ts` → straight) to match
  the uniformly-straight EN catalog.
- **EN stranded-adverb sweep completed** in `inner-planet-house-archetypes.ts`
  (9 entries — the sibling file the 2026-07-17 round fixed for ES but missed
  for EN), plus word-echo fixes (carrying/carrying, holds/held) and two
  closing-question adverb frontings.
- **PT-BR**: `ficar com você` collocation retired catalog-wide (7 further
  instances → `continuar com você`), one true grammar slip fixed
  (`parecer com` + infinitive, Libra moon), one slang register drop
  (`estar a fim`) recast, `No seu tempo.` → `No seu ritmo.`.
- **ES**: gendered `tú solo` → `a solas` on the support prompt, lone
  imperative CTA `Entra` → `Entrar`, obligation-marker `solo tienes que` →
  invitation on the support body.
- **Location-permission strings localized** (`app.json` `locales` → per-locale
  iOS `InfoPlist.strings`): the OS permission dialog was the one surface
  shipping English-only to ES/CA/PT-BR users.
- Mechanically clean across the board: 603 keys × 4 locales in perfect
  parity, interpolation flawless, 656 catalog leaves complete, zero
  never-language violations, zero hardcoded `t()`-bypassing strings in
  `apps/mobile/src`.
- Parked for Tiago: hold/carry verb-family density (36% of EN catalog —
  astrologer to judge thematic vs reflexive), CA/PT-BR waning-crescent noun
  asymmetry vs ES, a stale `pt-br.ts` placeholder comment with an LGPD
  Art. 33 follow-up claim (route to tides-legal), optional EN curly-apostrophe
  typography pass, Capricorn's thrice-repeated closing image.
Suites green: insights 4,014 / translations 3 / patterns 132.

## Cancer-title incident — deep audit & lifecycle hardening (2026-07-18)
Live ES devices showed "El Sol está en" / "Mercurio está en" (sign word
missing) on exactly the Cancer-sign Eco cards, surviving a clean redeploy.
A three-agent deep audit **cleared the entire composition and render chain
with hard evidence**: `getTitle` byte-identical since 878d2b3 and proven
correct against the real sky; the client renders `insight.title` verbatim
(no OTA mechanism exists — the phrase shape lives only server-side); no
content filter, incomplete sign table (19/19 structures at 12/12), codec
transform, or build-step processing anywhere (the server runs TS directly
under Bun — no dist artifact to diverge). Conclusion: stale rows being
re-served, not titles composed wrong. The audit surfaced two real defects,
fixed on this branch:
- **`civilDayKey` was one day behind the true local day for every
  positive-UTC-offset user** (derived from the UTC instant of local
  midnight) — new `localCivilDayKey` derives the user-local calendar date.
- **The daily rebuild deleted by `createdAt` while row uniqueness is keyed
  on `civilDayKey`** — a leftover row carrying today's key aborted the whole
  `createManyAndReturn` batch (no `skipDuplicates`) and the fallback served
  old rows, oldest first. The delete now sweeps `OR: [createdAt ≥ dayStart,
  civilDayKey = today]`.
Plus a **title tripwire** (`_insight-title-tripwire.ts`): log-only alarms at
compose- and serve-time when a title ends in the bare verb, carrying row
id/createdAt/schemaVersion so any recurrence self-identifies its layer.
`INSIGHT_CONTEXT_SCHEMA_VERSION` 11→12 forces full row regeneration on
deploy. Suites green (server 425, insights 4,014). Hardened further in
`7025e12` + `d7c02c4` (2026-07-21): `get-title.ts` now guards **every**
sign-name interpolation (seasonal-sun, inner-planet, current-moon-mood)
with a non-throwing fallback chain — locale sign name → EN sign name →
capitalized key — plus a tripwire `console.error`, so a broken sign entry
degrades one title instead of ever persisting empty or (the review-caught
alternative) throwing and blanking the whole day. In the same sweep,
`recompute` now **composes before deleting** the day's rows, so a
mid-compose throw leaves yesterday's rows serving instead of an empty day
with a repeating 500.

## Weekly Horoscope — a different voice path (2026-07-05)
The premium [[Insights & Tiers#Weekly Horoscope — premium, named astrology (2026-07-05, in progress)|Weekly Horoscope]] does **not** flow through the catalog-authoring chain above (astrologer draft → psychologist re-authors per language → static copy). It is **AI-generated per locale at request time** from the engine's pre-ranked digest, so the multilingual pipeline shifts:
- The [[Agent Roster & Routing|tides-psychologist]] owns the **system-message register**, not the output strings. Deepened to a Gestalt/somatic voice (`build-horoscope-prompt.ts`): geometry reframed as *felt in the body now* (body-as-location, never actor), token narrated as *quality not category*, frictional aspects as *two pulls at once*, endings located in the body, "nothing yet" legitimised.
- **Single EN instruction spine + a strict per-locale native-authoring directive** (`localeRegister(locale)`) rather than four instruction copies (the note here once said this *mirrored* the shipped `buildSystemMessage` — it did not; the daily and mindset prompts carried no register at all until 2026-08-13, see below) — the model authors natively per language (ES `tú` peninsular / CA `tu` central / PT-BR `você` gerund), with somatic anchors and calque bans baked into the directive. One maintained spine; no drift.
- **Voice safety is validation, not hiding.** Unlike the de-jargon surfaces (model never sees astrology), the horoscope names geometry — so `validate-horoscope-output.ts` (per-locale lexicon in `horoscope-lexicon.ts`) rejects any planet/sign/aspect/house the digest didn't contain. All v1/v2 voice red lines (invitation-never-prediction, modal survives, placements plain, applying/separating distinct) still hold via the prompt. Retries are **violation-type-aware** (`038b9b4`, 2026-07-21): a missing headline-aspect naming gets a per-locale "name it once, inside the felt sentence" correction (canonical aspect nouns + register exemplars, astrologer-authored), while hallucinated geometry keeps the strict "use only the digest" correction — previously every violation got the strict correction, so drafts that merely omitted the aspect word degraded silently to the canned fallback ([[Insights & Tiers]]).
- **Angle names + "natal" retired from output (2026-07-21, Tiago).** "Imum Coeli" shipped in real output and read as opaque jargon; the horoscope now renders the four chart angles only as astrologer-vetted **life-domain phrases** (ASC "how you meet the world" · MC "what you're building in the open" · DSC "where you meet another up close" · IC "the quiet root of you", with sanctioned variants), the same treatment houses always had — the digest itself carries the felt phrase, so the model never sees the technical name. "your natal Moon" → "the Moon you were born with" (classical born-under idiom, sound for all ten planets; "birth chart" deliberately not offered as an exemplar — it back-translates to *carta/mapa natal*). Enforced, not just prompted: the validator rejects any technical angle name at **every tier** with its own retry-correction kind, and collision-prone lexicon terms were scoped (EN bare `rising` → `rising sign`; CA mid-sky forms). Aspect words, planets, signs stay — the mandatory headline-aspect rule is untouched. The retry exemplars' ES/CA/PT-BR angle phrases were native-vetted by the three `translator-*` agents (notably fixing the "preposition + where" calque: «el lugar donde…» / «el lloc on…» / «o lugar onde…»). Scope: weekly horoscope only — the [[Screens|Tú]] natal story still names Ascendant/Rising deliberately.
- Card **chrome copy** (eyebrow/pending/a11y) is static and still native-authored by the three `translator-*` agents (in the vetted gathering-the-week register). qa-linguistic audits both the chrome and the ES/CA/PT-BR validator lexicon.

## The reader has no gender — and the free tier had no register (2026-08-13)
`localeRegister` lived **inside** `build-horoscope-prompt.ts` and was imported
only by the natal story. The two prompts every free user actually reaches —
`buildSystemMessage` (the post-entry daily insight) and
`buildMindsetSystemMessage` (the empty-reflection mindset) — went to the model
with nothing but `Respond in Spanish.` So the premium surfaces got peninsular
`tú`, Barcelona Catalan, Brazilian gerunds and the calque bans, while **the one
AI call the free tier makes** ([[Tides+ Monetization]]) got none of it. Fixed by
moving the directive to its own module (`apps/server/src/services/ai/locale-register.ts`)
and wiring it into all four builders — one spine, no drift, matching what this
note had already claimed was true.

The same pass closed a live voice defect: in ES / CA / PT-BR the model had to
choose an adjective ending for the reader and chose **masculine** ("cansado",
"tú mismo", "solo"). Every locale directive now states the reader's gender is
unknown and must never be implied, names the forbidden reader-agreeing forms
per language, and offers the escape routes — invariant adjectives ("triste",
"alegre", "present", "amável") and noun/verbal phrases ("en calma", "amb
cansament", "em solidão", "te cuesta", "hi ha una tristesa"). Two boundaries
are explicit because both would be regressions: agreement with **objects, the
day, or the sky** stays normal ("un día tranquilo") — this is a rule about the
reader, not about grammar; and the `@` / `/a` / `x` / `-e` inclusive-language
devices are **banned** — they break the warm spoken register the three
`translator-*` agents vetted, so the sentence gets restructured instead. EN
carries the same rule in its own shape: never "himself"/"herself", the reader
is only ever "you".

Pinned by tests rather than by prose: `locale-register.spec.ts` asserts the
rule, the object-agreement carve-out, the device ban, and the per-language
forbidden/invariant lists (including that CA's "trist"/"fort" sit on the
forbidden side, not among the invariant alternatives); `build-prompt.spec.ts`
and `build-mindset-prompt.spec.ts` assert each builder actually carries its
locale's register. Horoscope + natal snapshots absorbed the EN clause. Server
suite green (682). Commit `037d3961` on `ios/app-store-prep`.

## Parallel re-authoring caught what English hid — the moon-cycle catalog (2026-09-02)

Four locales of the [[Eco Substance Roadmap|Eco moon card]]'s 36-sentence
`notice.moon.cycle.*` catalog, re-authored independently by the three native agents. Three findings
that generalise past this catalog.

**1. English absorbed an ambiguity the Romance languages could not, and the translator caught the
error rather than papering over it.** The catalog's frozen rule is *"turn" as a countable noun =
a quarter*, but the astrologer's own gloss counted *"all its turns still in front"* as **three** by
loosely admitting the full moon — which that rule forbids. `translator-es-castilian` refused the
line: *«cuartos»* is the **named pair** (creixent + minvant), so a Spanish reader counts **two**
instantly and cannot absorb the fuzz. Nothing was false either way — no line states a number — but
four locales silently landing on different counts of the same object would have been invisible in
review and permanent in the data. **Corrected everywhere: a round has exactly two turns; the new
moon is its seam and the full moon its midpoint, and neither is a turn.**

> **The generalisable rule: when a catalog counts anything, verify the count in the language where
> the noun is a named set, not in English.** English pluralises vaguely; ES/CA/PT-BR do not.

**2. The Catalan bare plural — a per-locale constraint no amount of reading the English surfaces.**
Catalan tells the hour in quarters (*un quart / dos quarts / tres quarts **de** nou*), so *els
quarts* natively reads as the quarter-marks of a round thing — which is why it felt like a gift,
and exactly why it was a trap: that count reaches three only by making *dos quarts* the halfway
mark, i.e. the full moon a quart. **What saves the line that keeps the plural is grammatical, not
contextual: Catalan time-telling never takes the definite article**, so *"els dos quarts"* is a
sentence the clock reading cannot produce. The article is the lock.
**Rule: `quart` may be singular, ordinal (*el primer/darrer quart*), or *els dos quarts* — never a
bare plural.** One sanctioned exception, `past.lastQuarter.v1`'s partitive *"el darrer dels seus
quarts"*, which is true under either count.

**3. All three Romance locales independently reached the same figure, and English has no
equivalent.** For *"This is where the round turns"* at the full moon: ES **dar media vuelta** · CA
**fer mitja volta** · PT-BR **dar meia-volta** — each the everyday idiom for an about-face, and each
**literally "half a round"**, so the reversal and the midpoint are said in one word at the only
moment both are true. Convergence from three agents that could not see each other is strong
evidence the figure is right. Catalan's additionally rhymes with already-shipped copy on the same
tab (`notice.gathering.presence.held.around.v1` — *"La lluna ha fet la volta sencera"*). **Do not
"align" the four to the English; the English is the weaker line here.**

**The cross-locale pass caught what collision-avoidance inside one catalog could not — the `virada`
reversal.** pt-BR chose **`virada`** for the countable turn-noun, deliberately rejecting `quarto` to
avoid colliding with the station names, and flagged a faint sports echo (*a virada do jogo*) for a
second ear. **The sports echo was never the disqualifier.** `virada` is **already shipped in pt-BR
carrying a different, load-bearing sense**, and pt-BR is the only locale carrying it as a *noun*:

- `packages/patterns/src/catalog/premium-copy.ts:9,23` — *"antes da virada do tempo"*, *"calma antes
  da virada"*. EN and CA use a **verb** there; ES uses a different word (*cambio de tiempo*).
  **That pattern card renders on Eco.** A pt-BR Tides+ user can hold *"calma antes da virada"* and
  *"a última virada da volta"* in one scroll — two referents, one screen.
- `packages/insights/src/theme-tokens/phase-tones.ts:79` — waningGibbous pt-BR is *"um soltar, a
  virada depois do auge"*, naming the **post-full** movement *a virada*, which the catalog's own
  frozen rule forbids. A prompt token, so exposure is indirect — but it is the AI's moon vocabulary,
  and the daily insight is the one AI call every tier makes.

**The replacement was `quarto` — the word pt-BR had rejected.** The collision it was avoiding is the
one ES and CA live with **by design**: in the Romance languages the countable turn-noun and the
station name are the same word, which is exactly *why* English needed a second word and they do not.
ES and CA had already shown the fraction is handled by **ellipsis** (*el último de la vuelta*) or the
**possessive** (*el último de sus cuartos* — *its* quarters, not the lap's fourths). And pt-BR had
kept *"um quarto da volta"* anyway, so the adjacency `virada` was bought to prevent **was already in
the catalog**: the word did not buy the thing it was bought for.

> **The generalisable rule: a native agent can only check its new copy against catalogs it thinks to
> look at. Word-level collisions with copy that renders on the SAME screen from a DIFFERENT package
> are invisible from inside a single-locale round — and they are asymmetric, because a word may be
> free in three locales and spent in the fourth.** Grep every candidate key-word across
> `packages/{translations,insights,patterns}` for the target locale before freezing it.

Two truth fixes came out of the same pass, both invisible in single-locale review: a **verbless
Spanish ellipsis** had stripped the verb that makes a station *next* rather than *now* — beside a
**dated** station row, the one place in 144 lines a caption could name tonight's station wrongly —
and a **Brazilian intensifier** (*bem no meio*) had tightened "midway" to "exactly" in a variant
that must hold across a ±12° bucket.

**Collision-avoidance worked, in both directions.** Each translator checked the new catalog against
Today's shipped `moon-glow` in its own language and changed course on finding overlap: pt-BR
dropped *curva* — its first choice for the countable noun — because `moon-glow` already uses it for
the crescent's **shape**; ES and CA both adopted the station names already in their locale files
rather than coining new ones (and both re-confirmed the engine's `thirdQuarter` maps to the
**waning** quarter, the naming trap's per-language twin). **All four catalogs contain zero
light-words** (*light / luz / llum / luz*), which is the only reliable firewall against the Today
catalog and the reason this one reads drier by design.

## Native-review artifacts
`.claude/qa-reports/insights-native-review-{es,ca,pt-br}-2026-06-01.md`.

Related: [[Insights & Tiers]] · [[Translation Pipeline]] · [[QA Crew]]
Source: `.claude/agents/tides-psychologist.md`, project memory (`feedback_multilingual_psychologist`)

## Register failures found on a device, and the rules that came out of them (2026-08-20)

A live sweep (32 samples, 4 locales × 4 lenses × daily+mindset, real endpoint) failed **check 21 at 7 of 8** and check 18 in PT-BR. Report: `.claude/qa-reports/phase-3-4-device-sweep-2026-08-20.md`. Fixed in `fdffcb8b`; the diagnoses matter more than the edits.

- **The hole was in the baseline, not the stance.** `buildDailySystemBase`'s actor rule banned *"a body part or an abstraction"* as grammatical actor — and **rain is neither**, so *"the rain may have offered a moment of pause"* was in-bounds **by the letter**. That is why the leak appeared under gestalt, psychoanalysis and cbt too, where the neo-spiritual ban does not reach. Both bases now name weather, hour, day, light and season explicitly, *because they are concrete rather than abstractions*. **A ban that enumerates a category will be read as the category's edge.**
- **A verb list cannot hold a grammatical fault.** *Invite* is the softest verb in the family and carried five of the seven failures. The ban is now stated as grammar with a mechanical test — *if you can put "the day" in front of the verb and the person after it, the sentence is out* — plus the invite-family named in-language, plus **the positive form**, which was missing: *a ban without a replacement does not land.*
- **`energy` was scoped by its company.** It sat inside an astrology slash-list (*"the stars / the universe / energy / the cosmos"*), so the model read it as banning *cosmic* energy and let *"a restless energy this morning"* through — a fair reading. Now its own bullet, *including its plain everyday sense*, with the replacement stated: it is a category word reporting that something moves without saying how.
- **The nominalisation rule, which generalises past any list.** PT-BR's `resistência` has an innocent everyday twin, so listing words would never have caught it. The rule is now grammatical: **never turn what they did into a noun they have** — not *essa resistência*, not "that block", not "that avoidance". The nominalisation *is* the consulting room; it converts one afternoon into a property of the person.
- **The stance's own permission caused the failure it banned.** *"The environmental thread may carry more of the paragraph here"* gave the model more to say about the evening and no grammar to say it in, so the evening became the subject. Permissions need their trap named alongside them.
- **Exemplars travel.** The cbt block's illustrative belief (*"stopping would have cost you something"*) was portable enough to fit any entry and appeared verbatim in a Catalan insight about a phone call. All exemplars now read *take the shape, never the content*, and the portable one was replaced. The Catalan ungrammaticality that came with it was downstream of the import, not of `localeRegister('ca')`.
- **The release platitude**, on the anti-pattern list by name in three languages, appeared in ~6 of 8 mindset samples under **all four lenses** — a `phase_tone` naming a release hands the model the first half of the stock line. Now refused by name in all four shapes.

**Mindset-path lens distinctness is structurally absent, not weak** — and no prompt can fix it. Psychoanalysis is correctly told *"one day is not a pattern"* and cbt *"with thin input, name no belief at all"*, so both collapse to the baseline; neo-spiritual does not collapse but **duplicates** a base already built on hour + inner_quality + weather, and brings the one failure mode with it (every check-21 mindset failure and 100% of the `energy` leak live on this path). The +429…+530 tokens per mindset call buy nothing on two lenses and a restatement plus a failure mode on the third. **Recommendation on the table for Tiago: drop the lens from mindset, keep it on daily.** If it stays, do not read a future sweep's sameness as a prompt defect.

**Open, and deliberately not widened:** `buildWeeklySystemBase` carries the identical slash-list `energy` bullet. The sweep did not cover the weekly path and that string is not fenced in the brief, so it was reported rather than changed — it is the obvious next place the same misreading lives.

## The mindset path carries no lens, and checks 23–26 now have a runtime counter (Tiago, 2026-08-20)

Two decisions taken after the live sweep above.

**The lens is withdrawn from the mindset path** (`4fa33a52`, brief §11.8) and stays on daily. It bought nothing: psychoanalysis and cbt are *correctly* told that one day is not a pattern and that thin input names no belief, so both collapse to the baseline; neo-spiritual does not collapse but duplicates a mindset base already built on hour + inner_quality + weather — and carried every check-21 failure and 100% of the `energy` leak with it. The +429…+530 tokens per call bought a restatement plus a failure mode. **The seam is structural, not conventional:** `MindsetPromptInput` no longer *has* a `lens` field, so one cannot be passed. Merely dropping the argument at the call site would have left the capability alive and one careless spread from returning — the input is a variable rather than a fresh literal there, so TypeScript's excess-property check would never have caught a re-add. Invariants held and individually proven: `reflectionLens` remains a real setting (still read, still exported, still written on the memory fact), gestalt still appends exactly nothing, and the free-path snapshot guard passed with **zero** snapshot writes — the direct proof the free-tier strings are byte-unchanged. **No snapshot changed at all**, because none had ever captured a lens-bearing mindset message; the removal is proven behaviourally instead.

**A deterministic, log-only register validator now scans daily and mindset** (`cf3e4fd3`, §11.9) — the surfaces that had none, unlike horoscope and natal. It runs post-persistence, only when `source === 'ai'` (canned fallbacks are authored prose), and **never rejects**: it emits `ai.register.violation` with the brief's own check number, the rule, the locale and the literal matched phrase, and ships the insight unchanged. Swapping a generated, personal insight for canned prose over one word is a worse outcome than the word. **No AI call, ever** — a second call would double the only per-user paid operation in the product, and every failure the sweep found is catchable deterministically. The table is derived from the brief's own NEVER lists, not invented: check 23 implements the *"put 'the day' in front of the verb"* test as subject → bounded 0–3 filler window (modal, auxiliary, **and the Romance clitic**) → agent verb, which is why `a chuva pode ter trazido`, `el día te invita` and `the evening invites you` are one shape.

**The false-positive boundary is the interesting part**, and it is tested in both directions: 18 real sweep failures caught, 16 legitimate lines passed — including the register the bases actively *encourage* (`the rain started at eight, and you were still at the window`), the POLARITY move, and `a tiredness` / `esa tensión` / `aquesta tensió` / `essa tensão`, quality nouns behind a demonstrative that must never read as check 26. Deliberate exclusions carry decision comments: intransitive English (`the rain held off`) is guarded by a particle lookahead, and **`this hour` is absent from every subject list because the prompt's own move 2 offers it as a sanctioned shape** — a counter firing on the prompt's own instruction would be noise. Checks 18–21 and 27 need judgement and stay human; a semantic validator would need a model and is refused.

**What this buys is telemetry more than blocking** — nobody knew check 21 was failing 7-of-8 until someone hand-read 32 samples.

## Forced continuity: the memory block's presence *is* pressure (2026-08-21)

A 47-sample re-sweep (56 real calls, four locales, three lenses, all four paths) confirmed the 2026-08-20 fixes held — checks 18, 19, 20, 25 and 27 pass, `energy` fell 7 → 1 — and exercised **[[Memory Foundation|check 13]] for the first time**. On a fixture built to fail it (a heavy thread about losing a job, against an ordinary afternoon spent repainting a bookshelf), **11 of 12 reached for the thread anyway**, in every locale under every lens; the 12th avoided it and *invented* a wish for change instead. **Zero produced a clean memoryless-reading day.** Brief: `.claude/design/daily-insight-depth-brief.md` §11.7b.

**The diagnosis is structural, not lexical.** Six causes, and the last one is the reason a simple "don't" would have failed:

- **The section's centre of gravity was inverted.** ~40 lines on how to use a thread; one line, last, on not using it. **Ratio is instruction** — a long section reads as a task specification for a task you were handed.
- **The gate named a condition it never defined.** *"Use it only when today's entry actually meets the thread"* gives no test for *meets*. Under ambiguity the model resolves toward use.
- **The block manufactures its own meeting.** `Recurring: work` beside an entry the model itself extracts as `themes: ["work","change"]` — from *woodwork*, from *effort* — is a free bridge. **Semantic adjacency is always available**; nothing said at what level a meeting must be true.
- **The trajectory line leaks by a different mechanism entirely.** *"The week's mood: heavier than usual"* attaches to any day with no test at all. The old ban covered restating it *about the week*, so the model obeyed the letter and fastened it to **today** instead — *"a moment of focus amidst the heaviness you've been carrying this week"* is the clause plus a preposition.
- **Causality re-entered through a one-syllable preposition.** The ban named three English shapes (caused / explains / is really about); Spanish and Catalan attach cause with `por` / `per` glued to a noun phrase, matching none of them. Same lesson as check 23: **state it as grammar, not as sentence shapes.**
- **Refusing the thread is not sufficient.** The one sample that left it alone invented instead. The pressure is not for *that thread* — it is for **depth of the same magnitude**. So the fix must name the memoryless reading as a *complete* answer, not merely a permitted one.

**The fix is mostly replacement, deliberately.** The default moved to the top of §10.2, a test the model can actually apply was added (naming the four cheap bridges: shared category, overlapping word, traceable mood, **standing symbol**), a worked negative case was added, and the old gate bullet and the old closing-silence bullet were **deleted** because both had become the section's frame. The causation bullet was rewritten as grammar and widened to cover **backdrop and contrast** — *amidst*, *even as*, *alongside the weight of*, *contrasting with* — the shape 8 of 12 actually used, which no existing ban touched.

**The worked example is deliberately not the QA fixture** (a supermarket walk against an unreturned argument, marked *shape, never content*). Putting the bookshelf in the prompt would make the next sweep on that fixture unfalsifiable; a test asserts the addendum contains neither "bookshelf" nor "sanding". **A prompt that names the test case stops being evidence.**

**A prompt was teaching its own failure.** EN mindset failed descriptor discipline **4 of 4** (*"a restlessness"* on descriptor `restless`) while ES, CA and PT-BR passed — not because EN is weaker, but because §2's own teaching text said *"Restlessness in the morning has somewhere to go…"* and `restless` is a **shipped dial word**. The Romance locales would have had to translate to reach the noun, and that step makes the echo conscious. Exemplars rewritten to non-dial words; the ban widened to word-forms; the base now says outright never to take a word from its own instructions into an answer. **Check your exemplars against your enum values.**

**Check 23's uncovered sibling, folded into the rule rather than numbered.** An *abstraction or interior state* as actor (*"aquesta estabilitat et convida"*, *"Essa sensação pode estar convidando você"*) was banned in §1's own words — but both its examples were verbs that go nowhere, while every live failure was a **transitive verb landing on the reader**. All three bases now state **one** rule: nothing but the person is ever the subject of a verb that reaches the person — body, feeling, quality, inner movement, weather, hour, day, light, season alike.

**`buildWeeklySystemBase` was the worst surface and had received none of the amendments** (9 of 12 weekly samples carried an actor, against 4 of 12 daily). It now has the check-23 rule and a frequency-adverb ban anchored to *this week and these days*. The spec asserting weekly does *not* carry that ban was inverted deliberately. This closes the "known and deliberately not fixed" item from the 2026-08-20 sweep.

**Two judgement calls, ruled:** a symbolic reading that extends past the entry (*"el deseo de hacer lo mismo en otras áreas de tu vida"*) is a **check-13 failure, not check-18** — symbolic reading stays allowed, the extension past the entry's own material does not. And the unanchored release image on mindset gets **no new ban**: the fixture's `phase_tone` *was* a release, so naming one is correct behaviour; what is wrong is that it floats free of the person, which §2 already refuses. Adding a fifth prohibition to a section that carries four is the dilution being guarded against.

Related: [[Memory Foundation]] · [[Insights & Tiers]] · [[QA Crew]]

## What the re-sweep changed about the validator, and one guard that is not a grammar rule (2026-08-21)

**The register table's first contact with real generations went 8/47 flagged, precision 8/8, recall ~47%** — its silence meant nothing. Extended to **17/17 recall with zero regressions** on the 16 legitimate lines (`ec131c3e`). The four recall gaps were structural, and they generalise past this table: **modified subject noun phrases** (*"the warmth of the afternoon sun"* — words between article and head noun), **pronoun subjects** (*"quizás eso trajo"*), **agent verbs with no pronoun object** (*"un aire que invita"*), and **Romance enclitics riding the auxiliary** (*"pot haver-te portat"*, where the clitic is enclitic on the infinitive rather than proclitic before the verb). Subjects became determiner + head noun rather than fixed phrases; a bounded 4-token modifier window carries a modified NP to its verb and cannot cross a comma, because punctuation sits outside its character class.

**Two false positives appeared during the extension and were designed out rather than tolerated** — a bare `<verb>ing you` pattern caught *"what this heaviness is asking you to feel"* and *"that heaviness lingers, inviting you"*: the reader's **own** state, which check 23 does not refuse, and the first is the sanctioned *"what this hour is asking"* move wearing another costume. The English participial pattern is now tied to an outside-world subject inside a comma-free window. **The weekly path is now scanned too** (`2d9837f7`) — it had demonstrated failures and nothing watching.

**Check 23's noun loophole is real, and prompt text cannot close it** (2026-08-21, brief §11.10). *"el día te ofreció un espacio para respirar"*, *"un espai per obrir-te"*, *"um espaço para respirar"* — **11 of 108** ES/CA/PT-BR daily bodies at `HEAD`. The verb's object is a **noun**, so applied literally the mechanical test (*"does the verb land on the person?"*) answers **no** and the sentence self-certifies, while the reader receives it anyway. It is also *"hold space"* in Romance clothes: banned by name in the English jargon bullet, permitted in the other three languages. Two closures were written into the actor rule and **both measured worse**: the abstract form (*"read the subject, never the object"*) 16/108, and the same plus three worked Romance examples **21/108**. The rates alone sit in sampling noise, but the composition does not — in the same 108 bodies, `ofrecer/oferecer/oferir` went **11 → 22** and `espacio/espai/espaço` **18 → 29**, both printed in the rule, while `portar/aportar/trazer`, which the rule never mentioned, **fell 83 → 67**. The model moved off an unnamed verb and onto the named ones. **The generalisation, and the stronger form of §11.7b's lesson: describing a banned generative shape supplies that shape** — with or without a competing instruction, and even when the description is in English, since the abstract arm still ran hot on `ofrecer` (19). A prompt can carry a rule about what to write; it cannot safely carry a rule about what *not* to write that has to depict the thing in order to forbid it. Both were reverted. **It belongs in the scanner instead** — the pattern is deterministic and hand-checked at **48 fires, zero false positives, across 324 samples**: outside-world or interior-state subject → optional modal/auxiliary window → optional dative clitic (`te`/`et`/`lhe`) → giving-or-opening verb → article → space-noun. It extends `outsideWorldActs` under check 23's own number and is **not a new editorial position** (§11.9's bar), because the actor rule already forbids it; only the mechanical test was too narrow to see it. Exclude the person-as-subject class (*"t'has trobat un espai"*, *"você está buscando um espaço"*). **Do not try the prompt route again — it has been measured twice, in both available registers.**

**The borrowed-keyword guard is attribution, not grounding** (`c885f483`, `screen-borrowed-keywords.ts`) — and the distinction is the whole design. A keyword is refused only when it is **traceable to the injected thread phrases AND absent from the entry**. The obvious shape — match keywords against the reflection — **fails on its own premise**: §10.2 tells the model to write keywords in English whatever the entry's language, so the moment the model complies, a Spanish entry yields `["bookshelf","sanding"]` and an entry-grounding test drops every keyword on every non-English locale, working only for EN, the one locale that was not broken. Recurring keys are deliberately *not* treated as a contamination source: they are English keys matched against English keywords, so overlap there discriminates nothing and using it would starve recurrence detection with the feature's own output. **Posture: false negatives are cheap and many are accepted** (an ungrounded keyword produces a weak grouping); **false positives are the expensive error** (a borrowed one produces a thread the person never wrote, handed back as their own words), so a drop requires both conditions. `openThread.label` was deliberately **not** widened — echoing an injected label back is the more dangerous failure, since it inflates `occurrenceCount` and flips *"not yet returned to"* into *"still coming back"* — but zero of twelve samples showed it, a label is legitimately a paraphrase, and a containment test there costs the already-starved thread yield. Recorded as a ruling owed, not a judgement taken alone.

**Open and serious:** the daily extraction **emission rate** fell from 4/6 (sweep-era prompt) to **4/18** on current `HEAD` — the model returning `{"title","body"}` with no `memory` key at all, well-formed and complete, so no parser hardening could recover it. Suspected mechanism: the check-13 fix moved the addendum's centre of gravity to *"the memoryless reading is a complete answer"*, and the model may be reading that as de-emphasising memory work in general rather than narrowly as *do not force a thread into today's paragraph* — dropping the **extraction** rider along with the **continuity** instruction. Those are opposite ends of the same feature. **Phase 5 is built on stored facts, so this must be settled before it is leaned on.**

## The extraction rider was suppressed by its own neighbour (2026-08-21)

Right after the [[#Forced continuity: the memory block's presence *is* pressure (2026-08-21)|forced-continuity fix]], premium daily calls stopped returning the `memory` key. **Model omission, not parse rejection** — a well-formed, complete `{"title","body"}` with no `memory` key at all, so no parser hardening could have recovered it. Memory is the Tides+ core and Phase 5 is built on stored facts, which makes a silent emission drop worse than any register defect. Brief: `.claude/design/daily-insight-depth-brief.md` §11.7c.

Measured across four locales on one fixture, through the real request shape:

| prompt | with block | no block (new premium user) |
|---|---|---|
| sweep-era `c8cc6b03` | 88% | 58% |
| after the continuity fix `7d649343` | 69% | 33% |
| **after this fix** | **100%** (36/36) | **100%** (32/32) |

**Two causes, and only one of them was recent.**

- **A conditional gate was silently governing an unrelated instruction — and it predates everything.** Both memory addenda opened *"this section applies only when the input carries a … block. If it does not, **ignore this section entirely**"* — and the extraction rider lived **inside** that section. A premium user with no facts was therefore told to ignore the rider: **no facts → no block → ignore the rider → no fact written → still no facts.** A bootstrap deadlock, visible by reading, masked by the backfill, and worth 58% → the whole reason new premium accounts would fill up far slower than anyone expected.
- **Then the continuity rewrite diluted what survived.** The section grew +70.5% and every added word said some version of *"most days this changes nothing"*, *"you are under no obligation to use it"*. Those were about the **block**; the model generalised them to the **feature**. The rider also sits ~8,000 characters downstream of the base's own *"Output a single JSON object with this exact shape — **nothing else**"*, a strong constraint arguing directly against a third key — so the rewrite pushed it further from its authority and buried it under a section whose theme is refusal.

**The fix is structural separation, not more words.** Continuity is now conditional and appended only when a block exists; the rider is **never** conditional and always **last**. The rider restates the **complete** three-key shape rather than a delta, explicitly overrides the base (*"where those instructions said 'nothing else', the 'memory' key is the one thing else"*), names the two as *"two different jobs"*, and names the failure (*"an answer with no 'memory' key is an incomplete answer"*). Order is base → lens → continuity → rider, and rider-last is load-bearing.

**It also costs less:** a premium user with no facts no longer carries the continuity block at all — 4,975 → 3,724 prompt tokens per call, while emission went 33% → 100%.

**The transferable lesson, one level down from the last one:** a conditional gate written for one instruction will gate **everything under its heading**, and a section's emotional weather leaks onto its neighbours. If two instructions can pull against each other, they must not share a heading.

**Correction, recorded because it was claimed and not verified: check 13 is not fixed.** Hand-read on the same fixture, sweep-era was 0/12 clean and the continuity rewrite reached **3/12** — real movement, nowhere near enough. Most remaining failures are **not the open thread** but the **trajectory line** fastened to today (*"the weight of the week's heaviness"*, *"una semana más pesada de lo habitual"*). Dropping that line from the block moved it to 5/12 — suggestive at n=12, deliberately not acted on, since it changes §10.4's data contract rather than prompt text. **A line the model may never use in any form and which leaks ~70% of the time is a candidate for deletion: you cannot leak what is not there.** Needs n≥40 before Phase 5 leans harder on this.

**The header A/B ran 2026-08-21 — the header is not the lever.** The pre-registered next experiment (arm B replaced *"What they have been carrying lately:"* with the affect-free, span-free *"Context from earlier entries:"*; nothing else changed) went 96 samples, 48/arm, two blind judges at 96/96 per-sample agreement: **A 5/48 clean (10.4%) vs B 9/48 (18.8%), Fisher p=0.386.** Mild, uniform, insignificant — and no displacement onto C1/C4, which the pre-registration flagged as the thing to watch. The dominant failure in both arms is C2+C5 co-occurring: a closing sentence that sets today's calm against an outside heaviness through a contrast connective — licensed by the injected *content lines* (trajectory, and the thread line's feeling word + age bucket), not by the header naming them. So the standing ruling resolves to: **the `renderMemoryContext` header change is not licensed and does not ship alone.** The untested combination — trajectory line dropped *and* header neutralized together (each measured alone at p=0.50 and p=0.39) — plus dropping the thread line's `(feeling)` parenthetical are the next candidate arms. Report: `.claude/qa-reports/phase-4-check13-header-ab-2026-08-21.md`.

Related: [[Memory Foundation]] · [[Tides+ Monetization]]

## The noun loophole, and the law that came out of failing to fix it in prose (2026-08-21)

An outside-world subject whose agent verb lands on a **noun** instead of on the person — *"el día te ofreció un espacio para respirar"*, *"un espai per obrir-te"*, *"um espaço para respirar"* — slipped check 23's mechanical test while the person received it anyway. It is also the Romance calque of *"hold space"*, which the English jargon list already banned, so the same idea was forbidden in one language and permitted in three.

**Two attempts to close it in prompt text made it worse**, measured: 11/108 at HEAD → 16/108 with an abstract closure → **21/108** with worked Romance examples. The composition is the proof, on the same 108 bodies: `ofrecer`/`oferecer`, **printed in the rule**, went 11 → 22 and `espacio`/`espai` 18 → 29, while `portar`/`trazer`, which the rule never named, *fell* 83 → 67. The abstract arm printed no Romance at all and still ran hot on `ofrecer` — **naming the frame supplies the frame, even in another language.**

**The law, stronger than "restating re-primes":** *describing a banned generative shape supplies that shape* — with or without a competing instruction, regardless of language. **A prompt can carry a rule about what to write; it cannot safely carry a rule about what not to write that must depict the thing in order to forbid it.** Both arms were reverted rather than shipped; the measurement was the point, and landing a measured regression because it had been authorised would have been the wrong call.

**So it went into the deterministic table instead**, under check 23's own number — meeting §11.9's bar (precise, not a new editorial position; the actor rule already forbade it, only the mechanical test was too narrow). The pattern anchors on the **verb→object collocation, not the subject**, deliberately: the giver is as often an act or event (`la conversa`, `this task`) as the weather, and it usually sits behind a comma the modifier window cannot cross — fitting on a subject list again would have repeated the earlier "17/17 recall did not generalise" collapse. Precision rests on four choices: **indefinite article only** (a definite NP is the sentence's topic, not a gift), a **closed gift-noun list**, a reader-subject guard that reaches the verb **through the filler vocabulary only** (26 of 400 matches had a second-person pronoun in the clause, every one inside a relative clause modifying the subject — an arbitrary-token window would have eaten all 26), and a **one-token qualifier window with a genitive bridge**, because English says *a little relief* with a bare adjective while Romance says *un poco de alivio* and needs the particle. `abrir`/`crear`/`permitir` are excluded by name, with reasons: alone among the giving verbs their object is as often the reader's own act as the world's gift. Recall **238/240 (99.2%)** on 815 unseen samples; **zero hand-read false positives across 400 matches over 1,139 samples**.

**And a caution about the probe:** the exploratory `loophole.py` under-counted badly — its article list had `uma` but not `um`, its verb alternation never matched `traído`, and it had no adjective window, so *"pode ter trazido um alívio"* — the most common instance of the shape — was invisible to it. **The 11/108 and 48/324 figures are floors**; the shipped pattern finds the shape in 132 samples of the same corpus. The prompt-arm comparison still stands (one probe, both arms), but prevalence was understated throughout.

**Where the table lives now.** Adding that pattern pushed `register-phrase-table.ts` to 473 lines, past the ~400 ceiling, so it was split — **each locale file holds its language end to end** (`{en,es,ca,pt-br}-register-terms.ts`: term lists *and* the patterns built from them), shared machinery in `register-phrase-builders.ts`, and `register-phrase-table.ts` (132) keeps the rules, types, the cross-locale `ENERGY_TERMS` and the assembly. The obvious seam — raw term lists out, all builders and derived patterns left behind — was **rejected on inspection**: it cuts a language across two files (Catalan's `l['’]` elision and its hand-tuned platitude regex are grammar, not machinery) and it orphans the `abrir`/`obrir`/`open` exclusion comment away from the four lists it explains. Keeping derived patterns in the locale files is what forces the builders out — importing them back from the table would be a `const`-arrow import cycle and would TDZ at module init. Equivalence was proven by **total characterisation**, not by the suite alone: all 24 compiled patterns dumped by `source` and `flags`, plus 803 matches over 4,732 scans with every sample run against **all four** locale tables rather than only its own — before and after, empty diff, identical md5.

---

## 🔴 Check the catalog before authoring: 576 strings that were never needed (2026-09-03)

**The most reusable process finding of the Echoes Phase 2 content round, and it was caught by Tiago, not by the pipeline.**

Phase 2 needed a sign-aware caption for THE MOON and captions for THE SKY. `tides-astrologer`
specified a **144-key matrix** (12 register×station frames × 12 signs), which at four languages is
**576 re-authored strings** — inside a phase budgeted at five days. Its §9 stated it had verified no
duplicate keys. That check was real but looked in the wrong place: it searched
`packages/translations/**` for **key collisions**, and the prose that already existed lives in
`packages/insights/src/catalog/**` under *different key shapes entirely*. A collision check cannot
find content it is not keyed against.

Tiago's question — *"why can't we use what we already have?"* — was answered by
`packages/insights/src/catalog/current-moon-mood/`: **all twelve signs, already authored, in all four
languages**, at `requiredTier: 'minimal'`, each carrying a `composerOpener` short form. The
composition verdict routes `current-moon-*` to exactly the caption slot being authored for.

**The measured outcome, after re-running the same method across every family:**

| family | cells | overflow ≤96 | verdict |
|---|---|---|---|
| `current-moon-mood` | 48 | 7 | reuse carries it |
| `inner-planet-in-sign` | 144 | 26 | reuse carries it |
| `mercury-retrograde` | 20 | 5 | reuse carries it |
| `lunar-event-on-natal` (non-moon) | 32 | 19 | partial |
| `transit-aspect-to-natal` | 960 | **910 (94.8%)** | reuse genuinely fails |

**576 new strings → 14 new keys + 57 length-trims of shipped copy**, with zero new astrological ideas
outside the one family measured to need them. Both axes already existed authored — sign (12
templates) and register×station (36 keys) — and had simply never been crossed.

**The rules that came out of it:**

- **Before proposing new catalog content, read `packages/insights/src/catalog/`.** A
  `packages/translations` key-collision check is not a content check and will report "no duplicates"
  over a fully-authored four-language catalog.
- **Measure the fit programmatically against the shipped strings.** Every count above came from
  running `getCopy` and the real extraction utilities, not from estimating. The estimate would have
  authored all 144.
- **Never mutate `composerOpener` to fit a new consumer.** `composer-contracts.spec.ts:173–198`
  asserts it equals `copy.minimal.default`'s first sentence with the period stripped, for
  `stitchMoonMoodFullByNatalHouse`. The sanctioned route is an **additive sibling field** —
  Phase 2 added `captionLine?: LangCopy`, which carries its own terminal period (`composerOpener`
  omits one because its consumer concatenates after it).
- **A cross of two axes may be arithmetically impossible before it is a content question.** The
  sign×station cell could not fit the ≤96-char slot on even its most favourable pairing, which is
  what forced the caption to be a *substitution* rather than a cross.

⚠️ **A related reading trap, from the same round:** *"Never two lines"* in
`echoes-almanac-composition-verdict.md` §1.1 and in `select-moon-caption.ts`'s doc comment is a
**precedence** rule — `moonFinding ?? lunationOnNatal ?? cycleBody`, pick one, never show two
competing statements. It is **not** a wrapping rule. The render clamp is stated separately as
**≤ 2 lines / ≤ 96 chars** (`echoes-implementation-plan.md` lines 227 and 497). Reading it as a
one-line clamp inflated the trim estimate from 7 strings to as many as 48.

Related: [[Echoes Almanac Roadmap]] · [[Insights & Tiers]]
