---
tags: [architecture, decision]
---

# Translation Pipeline

## The mechanism — custom, not react-i18next
The real i18n is `packages/translations/src/translator.ts` with **custom `${var}` interpolation**. The `react-i18next` dependency in `package.json` is **unused** — ignore it. Always use **`${var}`** syntax for new interpolated keys (never `{{var}}`).

Language files: `en.ts`, `es.ts`, `pt-br.ts`. Keys are flat dotted strings (e.g. `auth.welcome.continue`, `onboarding.google.cta`).

## Catalan was retired as a shipped locale (2026-09-10)
`68a37735` ("retire Catalan locale") deleted `ca.ts`, `apps/mobile/locales/ca.json`, the three `.claude/legal/ca/` documents, and dropped `ca` from `app.json`. **Three locales ship: EN, ES, PT-BR.** Catalan survives only as a *device preference* — `pick-locale.ts` falls a Catalan device back to Spanish — so the `ca` string still appearing in `pick-locale.ts`, `language-storage.ts` and `persisted-cache-core.ts` is that fallback, not a fourth catalog. The `translator-ca-central` agent was deleted with the sweep of 2026-09-16. **Never author `ca` copy, and never add a fourth locale row to a parity spec.** Everything below this line dated before 2026-09-10 is a record of the four-locale era and is kept as history, not as instruction.

## The authoring pipeline — psychologist re-authors per language (locked 2026-05-09)
Translations are **not literal**. The [[Agent Roster & Routing|tides-psychologist]] agent **re-authors** insights in EN/ES/PT-BR *per language*, preserving the psychological register — not line-by-line mapping. This **supersedes** the old direct EN→target mapping for new insights and re-audits. See [[Insight Voice & Multilingual Pipeline]].

Native-register ownership per language sits with the translator agents:
- `translator-es-castilian` — peninsular (Madrid/centro), informal *tú*, zero anglicisms
- `translator-pt-br` — urban Brazil (SP/Rio), never European Portuguese

Reference register (Tiago-vetted): `Adelante` / `Entre`; `Acogido.` / `Acolhido.` — cálido, suave, invitacional, never imperative or exclamatory.

## The English imperative does not survive translation (2026-07-28)
Auditing the [[Public Site]]'s copy, **all three native voice owners independently rejected the same construction** — the promise's imperative verb (*Entiende* / *Entén* / *Entenda*, mapped verb-for-verb from English *"Understand what today feels like"*). None saw the others' work.

**The general lesson, reusable beyond this string:** English absorbs a marketing imperative as the product describing itself; **Spanish, Catalan, and Portuguese cannot** — a bare second-person imperative reads as one person instructing another. Worse, *entender* is not a commandable verb (you cannot order someone to comprehend), so the line lands between a lecture and an exasperated *entiéndelo de una vez*. Each locale replaced it with a construction that **names the activity instead of ordering it** — pt-BR and ES with the bare infinitive (*Notar…*), CA with `per` + infinitive, because a bare Catalan infinitive is the register of signage (*No fumar*) and would smuggle the command back in.

Two corollaries worth keeping:
- **Check the verb against the philosophy, not just the dictionary.** *Understand* promises comprehension — a result. `philosophy.md`: *"There is no goal. There is only noticing."* All three reached for *notar*, which is the verb Tiago's own store copy already uses. The English was the outlier, and its own `meta.description` already said "notice".
- **A locale file written by mapping another locale line-by-line carries that locale's interference.** `ca.ts` was structurally a map of `es.ts`, which produced `Ànim` for "mood" — bare *ànim* means encouragement (*Ànim!* = "chin up"), so the noun list read as *"Cheer up, weather and moon."* Also bare `temps` (unambiguous in Castilian where *tiempo* is both weather and time; ambiguous in Catalan) and `ves` for the imperative of *anar* (the form is `vés`). The fix is per-language re-authoring from the vetted sources, never from a sibling locale.

Also: **`Legal` is not a usable nav label in pt-BR** — *legal* is the everyday adjective for "nice/cool", so a screen reader announcing *"navegação Legal"* is ambiguous and faintly comic. Name the links instead. Fine in ES/CA.

**Where the vetted register actually lives** for cross-surface consistency: `.claude/launch/description-{es,ca,pt-br}.txt` and `listing-fields-*.txt` (local-only, untracked) carry Tiago-approved renderings of the product promise. Check them before authoring new display copy — the phrase *"cómo se siente hoy"* / *"com se sent avui"* / *"como hoje se sente"* now runs unbroken across dial hint, screenshot captions, store listing, and site.

## A character ceiling is an English fact, and a banned word is a banned *predication* (2026-09-01)

Three findings from the Phase 7 continuum copy round, all of which would have degraded the copy if
the brief had been followed literally.

- 🔴 **Never hand a native lane an English character count as a budget.** The English `offer.line` is
  83 chars; the Spanish one ships at **102**. A brief that said *"keep it near 92, under ~95"* was
  quoting an English ceiling, and honouring it would have cost the *referent* — the phrase that ties
  the offer to the surface it opens — rather than a line of wrapping. **The constraint is lines on
  the shipped font at the shipped scale, not characters**, which is the same lesson as *gate on
  measure, never on a character ceiling* ([[Design System]]) arriving from the copy side.
- **Quote the catalog, never a plausible rendering of it, when writing a brief.** The brief quoted
  `offer.line` as *si te apetecen*; `es.ts` ships *si las quieres*. The lane caught it. ⚠️ A
  paraphrase in a brief is indistinguishable from an instruction to change the string.
- **The Q9 word ban is on *predicating*, not on the words.** *"…not a test, a screening, an
  assessment or a diagnosis"* predicates their **negation** — the disclosure the ban exists to make
  possible. See [[Legal & Privacy]]; a future sweep must not flag it.

- 🔴 **The catalogs do not share a punctuation convention, and "normalising" them is a defect.**
  Counted 2026-09-01: `ca.ts` holds **383 typographic apostrophes (`’`) against 11 escaped ASCII**;
  `en.ts` holds **61 escaped ASCII and zero curly**; `es.ts` and `pt-br.ts` hold neither. So *"ASCII
  apostrophes only"* is an `en.ts` fact, and a briefing that states it as a repo rule tells three
  native lanes to make their own catalogs inconsistent. ⚠️ **A landing agent harmonising the four
  files on the English convention would make Catalan the odd one out in its own catalog** — verify
  the target file's own convention before touching punctuation in any of them.

**And the shape a locale defect usually has.** All three locales shipped the *wrong* verb for
*pass* in one string while shipping the **right** one a screen away (`esta la paso` / `passar esta
pergunta`). That asymmetry is the tell: **a string written from the English sentence rather than
from the feature.** The fix is never a synonym — Spanish declines a turn by fronting the object with
a clitic, which its own `intro.body.3` already did — and the register cost is real: *saltarse* names
an omission with a faint transgression on top (a queue, a red light), which levies a small debt at
the exact moment the feature promises none, and a user who feels that answers the item they would
have passed. On Article 9 data that is a coerced answer.

⚠️ **And it will also be in the published documents.** The same `passar de` was found in
`.claude/legal/ca/privacy.md` — §3.2-bis *and* the §12 changelog entry describing it — which
[[Public Site]] serves at `tidesjournal.app/ca/privacy`. **A locale defect in a catalog string is a
reason to grep the policy in that language**, and the repair belongs to the native lane: handing a
precise re-authoring to an agent that does not read the language is how a good fix degrades in
transit.

## Parallel native lanes cannot see each other, and that is a structural blind spot (2026-09-01, L28)

Four lanes re-authored `legal.notice.terms.questions`, one per locale, each against **its own**
corrected `terms.md` §5. Read side by side afterwards — *the first time they had been* — the four
promise **materially different things about the same paragraph**: EN and PT-BR state the licence
bound only, ES names the email **channel**, CA keeps the **delete-rather-than-hide** contrast and
names no channel. Each is defensible alone, none is false, and none could see the other three.

⚠️ **This is the mirror of the [[Legal & Privacy|pt-BR §3.2-bis]] finding, not a different problem.**
There, one paragraph had *no sibling* and so was never checked. Here, four siblings exist and *nobody
compared them*. Original-authoring-per-locale is the right model and is not in question — the gap is
that it has **no convergence step**. Register may diverge; **the set of promises may not**.

**The cheap fix, when a round re-authors one key across four locales:** a final read-across before
landing, on *what each value commits to* rather than on how it reads. Not a diff — the values are
supposed to differ.

## Landing four catalogs: extract, do not retype (2026-09-01)

The commit that landed 16 authored values did it by **extracting them programmatically from the
authoring documents' code fences**, then verifying with a second script that re-imported the built
catalogs and compared. Two things that only surfaced because of it:

- **Five keys appear twice in their own authoring docs** — a recommended value and a drop-in
  alternative (a short variant, a two-line variant). Retyping picks whichever the eye lands on;
  extraction forced the choice to be *stated*.
- **One value was authored as a blockquote rather than a fence** and needed reconstructing and
  cross-checking against the document's own stated character count.

⚠️ **A per-locale character count in the authoring doc is a checksum** — it caught the blockquote
case. Ask native lanes for it, and verify against it at landing.

## A string can become false by *reference* when its surface moves (2026-09-01)

`you.questions.terms.3` shipped, in all four locales, as a sentence naming the affect map by
**definite reference** — EN *"the drawing of you"*, ES *"tu dibujo"*, CA *"el dibuix que et retrata"*,
PT-BR *"o desenho da sua página"*. On the You screen that definite article does real work: the
drawing is one scroll above the reader. The consent block then moved to **minute three of onboarding**,
where the drawing **does not exist and has never been rendered** — so all four locales point at
nothing, on the one line that says what the answers are *for*.

⚠️ **The content did not change and the sentence stayed grammatical — only the surface moved.** No
grep finds this, no test fails, and a four-locale review passes it because every locale is
*internally* fine. **When a string changes surface, re-read every definite reference and every
pronoun in it against the new context**, in each locale, and ask: *has the reader met this yet?*

The fix introduces the referent before leaning on it (*"${appName} makes a drawing of you over
time"* — an **indefinite** first mention, which is the grammatical form for a thing not yet met) and
keeps the purpose-limitation clause **byte-identical**, because that half had no paraphrase budget.

**It also exposed a rule the block already had and had not kept.** `phase-7-consent-block-en.md`
§4.2 item 7 had ruled that line 3 must be **antecedent-free and name the thing itself**, precisely
because the framing above it is authored per locale and a demonstrative can dangle. The English had
shipped a definite reference leaning on the surface instead of on itself. **The move did not create
the defect; it exposed one that was already there** — which is the usual relationship between a
refactor and the bug it surfaces.

**And a second, structural consequence worth knowing:** where the fix lands is constrained by the
fingerprint. The six terms lines are hashed by `questions-versions.spec.ts`, a seventh element is
banned, and `QUESTION_CONSENT_VERSION` bumps are now a **blocked action** — so a *new* fact (that the
questions come later) could not go into a term line at all without inviting a material-change reading
that demands a forbidden bump. It went in the screen's `sub`, which sits outside the hash. **A
versioned-copy guard decides not only whether you may edit a string, but which slot a new fact may
occupy.**

## A ban stated as *tests* travels across languages; a ban stated as *words* does not (2026-09-01)

From the trial-ending copy (T3), where the constraint was **no countdown, no urgency, no loss** — and the distance between a calm statement of a fact and a ticking clock is about one word. The spec did not ship a banned-word list as its primary instrument. It shipped **three tests**, and any failure is a rejection:

1. **Tense** — past or present-perfect only; nothing may point forward at a deadline.
2. **Arithmetic** — no subtractable number, nothing that re-renders as time passes.
3. **Loss** — name what the person **has**, never what they lost.

**Why that shape mattered:** each of the four languages failed a *different* test first, and a word list built from English would have caught none of them, because in each case **the offending phrase is the most natural sentence the language offers.**

| locale | test it failed first | the natural phrase that fails it |
|---|---|---|
| **ES** | loss | *"se te han acabado los catorce días"* |
| **CA** | loss | *"se t'han acabat els catorze dies"* |
| **PT-BR** | tense | the *"antes que você perca…"* family |
| **EN** | loss | *"you can still…"* |

**The dative is the mechanism in ES and CA.** *Se **te** han acabado* / *se **t'**han acabat* put the depletion **on the reader** — the days ran out *on you*, a supply exhausted rather than a span completed. Both lanes independently rejected the whole *acabarse / acabar-se / caducar* family and chose a completion with an endpoint instead. PT-BR's failure is worse in kind: *"antes que você perca"* fails **all three tests at once** — it points at a deadline, implies a countdown, and names a loss in one breath — and it is one comfortable step from the natural Brazilian register.

🔴 **The generalisable finding: every locale has its own *"still"*, and it is always a concession.** English *still*, Spanish *todavía*, Catalan *encara*, Portuguese *ainda* all mean *despite what you lost* — so a sentence built on one **smuggles the subtraction in while sounding like reassurance.** All four lanes rejected it independently, which is the strongest available signal that the property is in the semantics and not in one language's vocabulary. Related and same family: *"Nothing has been taken from you"* was rejected because **naming the fear plants it.**

**Two calibration cases, worth reusing whenever a "gentle" ban is being specified:** *"expired"* passes the tense test and **fails the loss test** — a thing that *broke* versus a thing that *finished*. *"as promised"* passes all three.

**Operational, and it will bite a compliance grep:** pt-BR spells fourteen **both ways** — `catorze` in the trial strings, **`quatorze`** in `notice.gathering.count.14`. A single-spelling grep for the trial number misses a string. And `legal.notice.terms.withdrawal` carries a **different** fourteen (the EU right of withdrawal) that must never be "reconciled" with `TRIAL_DAYS`.

**Measurement, and how to trust a harness:** all four lanes measured with `packages/utils/src/cormorant-italic-advances.ts` + `cormorantItalicLineCount` (which reproduces Android's greedy `StaticLayout` break) rather than counting characters. The Catalan lane **calibrated against the English lane's published rag and reproduced it exactly before trusting its own numbers** — the right order of operations. All four landed **2 / 4 / 2 lines and 284pt of prose**. Two things that only measurement catches: a variant may fit while splitting a shipped echo phrase (*"Sencer i gratuït"*, *"Inteiro e gratuito"*) across a line break, which defeats the recognition the phrase exists for; and `letterSpacing: 0` must be verified on the token or every number is wrong.

## Some bans cannot be linted, because the banned word inflects into the catalog's own key noun (2026-09-02)

Landing the four-locale `notice.moon.cycle.*` catalog produced two guards and one honest failure.

**The failure, which is the useful part.** pt-BR's catalog **banishes the verb *voltar*** — it is the
ordinary verb for "come back", and every use would muddy **`a volta`**, the catalog's key noun for
the round. The obvious guard is a regex. **It cannot be written:** `volta` is simultaneously the key
noun *and* the 3sg present of the banned verb, so no pattern separates *"a volta recomeça"* (correct,
the round begins again) from *"a lua volta"* (banned, the moon comes back). The shipped spec matches
only unambiguous inflections (`voltar`, `voltando`, `voltou`, …) and **leaves `volta`/`voltas`
unguarded, stated plainly rather than papered over**. A lint that silently under-matches is worse
than a documented gap: the next agent extending that catalog needs to know the guard does not cover
the case they are most likely to break.

> **General rule: before writing a lint for a copy ban, check whether the banned form collides with
> the catalog's own vocabulary. If it does, ship the partial guard *and say so* — do not widen the
> pattern until it passes, and do not let a green suite imply coverage it does not have.**

**Two guards that did land**, both worth copying for future catalogs:
- `locale-key-parity.spec.ts` — asserts the four key sets are **identical** and no value is empty.
  The `Record<TranslationKey, string>` annotation already catches this at compile time for
  es/ca/pt-br, but **a key missing from `en` is invisible to it**, and a missing key is a silent
  runtime fallback. ⚠️ **One named exception (2026-10-09, PR #191):** the PT-BR
  `you.sky.location.aside` was authored without `${appName}` while EN and ES name the app, so the
  spec lets that one key omit `appName` in pt-br only — the variable is app-filled, so nothing can
  leak, and every caller variable is still checked. The 60-prompt journaling catalog
  (`journal-prompt-catalog.spec.ts`) adds its own guard: no orphan `entry.prompt.*` keys, the
  authored family balance, and the rain opening in every locale. See [[Daily Journaling Prompts]].
- `moon-cycle-catalog.spec.ts` — asserts the 36-key space is complete in all four, interpolates
  nothing, and **contains no light-word in any locale**. That last one is the catalog's only reliable
  firewall against Today's `moon-glow`, so it is a lint rather than a convention.

**A shipped grammar contract was scoped, not overridden.** `moon-statement.grammar-contract.spec.ts`
bans plural station nouns across all `notice.moon.*`; ten cycle lines trip it, including three
possessives the copy doc calls load-bearing and Catalan's grammatically-locked *els dos quarts*. The
lint now skips `notice.moon.cycle.` — correctly, because the assertion's own name states its purpose
(*"a sentence that survives the substitution is a claim about the moon"*) and that guard exists for
the **recurrence** card, which recaps the user's own record. The cycle catalog makes **no claim about
the user at all** and has no mood clause, so a claim about the moon is exactly what it legitimately
is. Every other moon key keeps the ban. **The implementer flagged rather than decided** — scoping a
shipped contract is not an implementer's call, and rewording signed-off copy would have been worse.

## The full-corpus sweep (2026-07-29)

Every user-facing ES/CA/PT-BR string in the product was audited — all 689 translation keys plus ~600 prose groups across `packages/insights`, `packages/patterns`, and the server AI fallbacks. Findings and the full defect catalogue: `.claude/design/i18n-sweep-2026-07-29.md`.

**Mechanical health was perfect and told us nothing.** Zero interpolation mismatches, zero missing keys across the entire corpus. Every defect found was a judgment defect — including three that render *ungrammatical text on device*. Do not read a green `value-divergence` run as evidence the copy is sound.

### The defect class no mechanical check can see: interpolated gender

Three separate instances, all invisible to every existing guard because interpolation counts, lengths and punctuation all matched:

- `sky-note/sky-aspect.ts` froze a **feminine numeral** (`una` / `uma`) for English's genderless *"briefly one"*. Planet names interpolate at runtime and are mostly masculine → *"Hoy Marte roza Júpiter — por un momento, una."*
- `notice.frame.transit.*` hardcoded a **masculine article+possessive** around `${natal}`, but `readNatalTargetPlanet` accepts the Moon → *"Saturn s'acosta al teu Lluna."* / *"Saturno se aproxima do seu Lua."* ES escaped only because `tu` is gender-invariant.
- `title-fragments.ts :: movingFromIntoPhrase` couldn't **apostrophize** — `de Àries` instead of `d'Àries`, firing in every ingress title while a body was in Àries, Escorpí or Aquari.

**A fourth instance — and this one was introduced while fixing the other three** (`527fefd`, 2026-07-29). The `tarda`→`vespre` rewrite flipped the counted noun from feminine to masculine, and `${count}` in those strings is **not a numeral** — `count-word.ts :: countWordKey` resolves it to a *translated word*, and nine of those words are gendered (`dues`, `unes trenta`…`unes cent`). Correct while the noun was `tardes`; wrong the instant it became `vespres`. Shipped as `Gota a gota — aquest racó ja guarda **dues vespres**` across eight strings.

The native-speaker research that specified the rewrite enumerated six agreements — including the subtle one, that `la seva llum` must *not* change because `llum` is feminine — but traced only agreements **visible inside the string**. Nobody followed `${count}` out into the code that fills it. ES and PT were unaffected precisely because their nouns stayed feminine.

**The rule:** any English string with an interpolated value is a gender hazard in all three Romance languages — and the hazard is on **both sides of the interpolation**. Gender must live in code, never baked into the string (`possessivePlanetPhrase` / `possessiveDeterminer` in `packages/insights/src/title-fragments.ts` is the single source of truth — reuse it, never build a second map). And when a change flips a noun's gender, **grep the interpolations too**: `${count}`, `${natal}`, `${sign}` may each resolve to a gendered word from another table.

**Why the suite stayed green:** the guard on this family was `expect(rendered).not.toMatch(/\d/)` — it checks whether a digit leaked into prose and is structurally blind to agreement. Literal full-sentence assertions per locale are the only test class here that catches gender drift; `select-gathering.spec.ts` now carries them at count 2 and in the `around` band, across all four languages. They still only cover the templates they name.

### Catalan is the structurally exposed language

Catalan was the worst column in 5 of 11 batches, and its defects are **additive**: whatever ES got wrong, *plus* its own Castilianisms (`Ajustos`, transitive `gaudir`, `sentar`, `més del normal`). Two reviewers reached this unprompted — it confirms `ca.ts` was routed through `es.ts` rather than authored, exactly as the 2026-07-28 entry above predicted.

**Why user feedback will not catch this.** Every Catalan speaker in Spain is fluent in Castilian, so a Castilianism is fully comprehensible — it never blocks anyone and never generates a support email. But Catalan has a strong normative culture (*interferències del castellà* is mainstream discourse), so it *is* noticed, and reads as "not made for us" — against the app's own `Quatre idiomes, cap de segona`. Smallest audience of the four, so lowest volume too. **For Catalan, feedback is the worst detection channel of the four; enforcement must be mechanical plus a native pass.**

A **similarity detector does not work** — tested and rejected. Confirmed Castilianisms rank from 48th to 604th of 633 on CA↔ES string similarity, because a Castilianism is *one wrong word inside an otherwise well-authored sentence* and median CA↔ES similarity is already 0.695. The defect is lexical; measuring it structurally is pure noise. Use word-level ban lists.

### `tarda` → `vespre`: the deepest form of the defect

The gathering copy counted `tardes` while naming the moon in the same sentence — incoherent, because a Catalan *tarda* has no moon in it. The fix is `vespre`, the word for the pre-sleep stretch that **Spanish and English both lack**.

The finding that generalises: **`tarda` is itself probably a hispanism** (Bibiloni; Alcover dates it to the 16th c.), which entered Catalan *because Spanish has no equivalent of `vespre`*. So `ca.ts` had inherited not just Spanish words but **Spanish's conceptual division of the day**, onto which the English source — which divides the day a fourth way — was then mapped. Three layers of drift ending in a moon inside an afternoon.

Note the discipline in the fix: `tarda` is fully normative, and the argument for changing it was **semantic**, not puritan. Stepping off a contested hispanism was a bonus, not the reason. Future Catalan passes should keep that bar.

### Threshold register cannot be a counted noun

Sought after Tiago's steer toward pt-BR *"no cair da noite"*. Reference research in all three languages converged: **every day→night threshold expression is an adverbial locution** (`al caer la noche`, `o cair da noite`, `a entrada de fosc`, `entre dos llustres`) and cannot take a numeral. Where copy counts, the threshold lives in the verbs and adverbials or not at all.

Also settled: ES `noches` and PT `noites` are **not** escalations from "evening". DLE starts *noche* at *la puesta del sol*; Portuguese divides the day in three where English divides it in four, so Aulete's *noite* **is** English "evening".

### ⚠️ Open tension with the 2026-07-28 entry above

The website audit recommended replacing the site's CA promise `Per notar com se sent avui` with the **bare infinitive** (`Notar…`), calling `Per` a hanging purpose clause. That directly contradicts the decision recorded above, where the native voice owners chose `per` + infinitive *because a bare Catalan infinitive is signage register* (`No fumar`) and would smuggle the imperative back in. The reviewer did not know that reasoning existed. **Unresolved — do not change the site promise without Tiago re-deciding.** Recorded here so the earlier reasoning isn't lost.

### Interpolated noun phrases and the contraction trap (2026-08-26)

Found authoring `notice.week.*`, the first family whose slots carry **noun phrases with their own
article** (`the cold`, `the heat` — never bare adjectives). Two rules came out of it, and they bind
every Romance locale, not just the one that found them:

- **No string may start with an interpolation.** Held deliberately in EN so no locale has to solve
  sentence-initial capitalisation of a lowercase band word or a lowercase Romance weekday.
- **No frame may place `de` or `a` — or anything ending in them (`dentro de`, `cerca de`) —
  immediately before an interpolation slot.** Spanish contracts `de + el → del` and `a + el → al`,
  and the band table deliberately mixes genders and neuters (`el frío`, `lo templado`, `el calor`),
  so a frame that contracts renders *de el frío* for three of five bands. The elegant part of the
  fix is that it costs nothing: `desde` / `hasta` / `entre` / `en` do not contract **and are the
  more literary choice anyway** — *desde el frío hasta el calor* is better Spanish than *del frío
  al calor*. Catalan additionally apostrophates before a vowel (`l'aire`), and Portuguese contracts
  far more aggressively (`de+o → do`, `em+a → na`, `a+a → à`), so the same rule is stricter there.

The spec pre-approved an escape hatch — bake the band into five separate variants and spend keys
rather than accept a wrong contraction or an overrun. **Spanish did not need it**, having designed
the contraction out of the frames instead. Record which locales end up spending keys: a locale that
needs the hatch is telling you its band vocabulary is fighting its prepositions.

**A word can be disqualified by its second sense.** The design spec illustrated the hot band with
`el bochorno`; the native pass refused it — in Madrid it names specifically *muggy, oppressive*
heat (false on a dry 27° afternoon), and it carries a live sense of shame (*qué bochorno*), which is
mood-adjacent vocabulary on the one card forbidden to touch mood. The same instinct that rejected
`mengua`/`minva`/`míngua` for *ebbs*: **check what else the word already means in this app and in
the street.**

### A band label is calibrated to the reader's climate, not to the threshold (2026-08-26)

`notice.week.*` puts five temperature bands behind five interpolated nouns. The **thresholds are
fixed and Barcelona-shaped**; the **labels are not**, and pt-BR deliberately shifted its ladder one
notch — a felt 6–13 °C is not "cool" anywhere in Brazil, it is simply `o frio`. So the same reading
renders as `el fresco` to a Madrid user and `o frio` to a Brazilian one, and **both sentences are
true of how that temperature is lived where the reader is**. This is the multilingual principle
working as intended (re-authoring, not translation) rather than a drift to fix — but it means the
band tables are **not** a five-way alignment across locales, and a future agent "harmonising" them
would make three of the four dictionaries wrong.

Second-sense disqualification struck in every locale independently, which is the tell that it is a
real rule and not a preference: ES refused `el bochorno` (muggy-specific, and *qué bochorno* =
shame), CA refused `un cel serè` and `un cel carregat` (both live **mood** words on the same page —
`serè` renders one chapter above in `notice.noticing.recap.steadiest-stretch`), PT-BR refused
`o fresco` (BR slang for a fussy person) and `o mormaço` (humid-still-sunless, false on a dry 34°).
**Grep the locale file before choosing a weather word** — CA caught both of its collisions that way
and neither would have been audible by ear.

One grammar correction worth keeping: `${weekday}` takes its article **inside the sentence, never
inside the slot**, and the right form differs by what the sentence is about. `noticing.heaviest-day`
says *"va ser **el** ${weekday}"* correctly because it describes a **recurring** day across a month
(`el dilluns` = *Mondays*); a single dated day inside a trailing week goes **bare** in central
Catalan (*va ploure dimecres*). PT-BR goes bare too, but for a different reason — its weekday table
splits gender (`a terça-feira`, `o sábado`), so an article in the frame cannot be right for both.

### The measure gate can under-measure a two-slot string

`page-statement.copy-budget.spec.ts` resolves `${low}` and `${high}` with the *same* widest band
value, so it measures `the heat … the heat`. That is the true worst case only where the widest band
noun is also short. In a locale whose two widest band nouns differ, the widest genuine pair can
exceed what the gate substitutes. It cannot under-measure by much, but the gate would be exactly
right taking the two widest **distinct** values. Related: [[Char ceilings are not width budgets]] —
the standing rule that copy gates must measure ink, never count characters.

## Guards
- `value-divergence.spec.ts` checks the language files don't drift. **Narrow** — it only catches values identical to EN.
  - 🔴 **Narrower than that sentence reads, and proved by mutation 2026-09-01.** It compares each target locale **against EN only** — never ES against CA, CA against PT-BR, or any other non-EN pair. So setting `ca.sub` to the **ES** value passes **74/74**, and a distinct wrong-language string in a non-EN catalog passes everything. Key *parity* is enforced (that is `TS2741`, from `Record<TranslationKey, string>`); key *language* is enforced **for no locale but EN**. It bites hardest where it is least affordable: `QUESTION_CONSENT_FINGERPRINT` is EN-only **by design** (hashing four locales would make every translator pass falsely claim the item set changed), so a corrupted non-EN `you.questions.terms.*` value — an **Article 9 consent string** — is invisible to every guard in the repo. This is the failure `feedback_parallel_agents_share_one_scratchpad` predicted; nothing was ever changed to catch it, and the three parallel native lanes on 2026-09-01 dodged it only by writing to three separate filenames on purpose. Filed in `TODO.md`. ⚠️ **Do not "fix" it by widening the fingerprint to four locales** — that would re-ask every consenting user, which spec §5.8 makes a blocked action.
- A **catalog-completeness gate** guards locale leaks (an insight once rendered EN on a Spanish account — two root causes: day-cache locale key + EN-only composer stitch).
- `packages/patterns/src/catalog/copy-lint.ts` holds per-language `banned` / `modalMarkers` / `lunarHedge` rules — the right shape, but today it guards only ~60 pattern groups and lints *philosophy* (causal claims, urgency), not language. **The durable fix is to promote it and point it at `packages/translations` + `packages/insights`, with a Castilianism ban list for CA.** Proposed lists are in the sweep doc.
- Feedback email now carries `${locale}` (`you.support.feedback.mail.body`, all four dictionaries). Before this, a translation report arrived with version/platform/OS but no way to tell which dictionary the user read — and since the mail body is itself localized, a Catalan user may well write in Spanish.

- **The first shipped copy-lint over `packages/translations` exists (2026-08-28):**
  `affect-map-line-tense.spec.ts` scans the four [[Eco Substance Roadmap|affect-map]] sentence keys in
  **all four dictionaries** against a per-locale adverb list, and fails with the offending string in the
  message. It is narrow, but it is the shape the bullet above asks for — proof the pattern works outside
  `packages/patterns`, and the place to widen from.

  Worth noting *why* it needed a machine guard rather than a review note: the banned words (`lately`,
  `últimamente`, `darrerament`, `ultimamente`) are **warm, natural, and exactly what a native translator
  would reach for**. The line's window is thirty *entries*, which for a sparse user spans many months, so
  a temporal adverb is simply false there — but nothing about the string looks wrong in isolation, in any
  of the four languages. A locale round would re-add it in good faith. **A ban a translator would
  naturally violate needs a test, not a comment.**

### The second gender defect class: the frame's *subject*, not the interpolation (2026-08-31)

Everything above is about a gendered value flowing **into** a string. This is the mirror: a frozen
dictionary word flowing into a frame whose **subject** decides what it must agree with. Found by all
three native translators working in parallel on `today.mood.*`, each against their own locale, with no
shared working — and all three overturned the same received belief.

**The belief was that the dial word "reads as a citation"** — a dictionary lemma, masculine the way a
headword is, addressing nobody. **It is false.** `moon-dial.tsx` renders `DialPrompt` → orb → `DialWord`
as one composition, and `today-held-view.tsx:137` joins them into a single accessibility string. The word
is a **predicative adjective of the prompt's subject**. So the prompts already misagreed in production,
independently of who was reading: ES and pt-BR at three time windows of four, CA at one.

**The mechanism, stated precisely, because the obvious reading of it is wrong.** `hoy se siente` is
correct **not because `hoy` is masculine** — it is an adverb with no gender to contribute — but because
**nothing occupies subject position**, and Spanish resolves a subject-less `se` construction to
**masculine singular**, which is exactly what a frozen dictionary adjective is. `esta mañana se siente`
breaks because `esta mañana` *is* a bare NP in preverbal position, which Spanish reads as the subject.

> **The rule: vacate the subject, don't masculinise it.** `por la mañana`, `al caer la tarde`, `ya de
> noche` all contain feminine nouns and none is a subject. The concord is fixed and the time-of-day sense
> is kept — no meaning is traded for grammar.

**Three locales, three different levers, and they must never be harmonised.** Reconciling them would
import one locale's exposure into another.

- **Catalan — the lever is the frame.** `matí` and `vespre` are masculine where Spanish's nouns are
  feminine, so CA was exposed at one prompt. Fixing that one string takes its dial exposure to **zero** —
  no archive relabelling, no legacy-map entry, no width risk. Its lexicon *cannot* close: Latin *tristis*
  was one-ending, Castilian kept the `-e` and got invariability free, Catalan apocopated to `trist` and
  rebuilt a feminine. The only invariable candidate is `infeliç`, which colloquially means *a poor
  wretch* — worse than the defect, at the rung most likely to be read by someone low.
- **pt-BR — the lever is the lexicon.** It *can* close, and closing it fixes the concord for free, since
  an adverb and an invariable idiom agree with nothing.
- **Spanish — the word stays, the frame moves.** Its unsettled-arousal band is almost entirely `-o/-a`;
  every candidate bought grammar with meaning.

⚠️ **The "the authors were reaching for invariable forms and missed" reading is falsified** — on the
inventory's own evidence: pt-BR chose `tranquilo` when `bem` was available and invariable. Invariability
was never the constraint they were working under.

**A shipped instance of the same class, fixed in the same round.** `journey.special.anniversary.fallback`
carried *"you said you were feeling ${mood}"* in all three Romance locales — a **second-person controller**
on a frozen adjective, reachable on a first-class path (any anniversary entry with no body), and
concatenated into the card's `accessibilityLabel`, so it was **heard as well as read**. Diagnosed
identically by two translators: a line-by-line rendering of `en.ts:182`, carrying English's **accidental**
gender-safety into languages that have none.

The proof that this was drift rather than a disagreement with the rule is decisive, and it is the part
worth remembering: **`en.ts:517` is also user-predicating, and every locale's re-author refused it** —
landing `has guardado como ${word}`, `Només quan el dia s'ha sentit ${word}`, `os dias que você guardou
como ${word}`. Same file, same voice, same dictionary: the frame refused at one key and accepted at
another. The anniversary strings simply **predate the rule and were never swept**. So the remedy is a
sweep of older strings, not a re-education of the voice.

**The positive form of the rule, which is what a new surface actually needs** — the standing ban is
*never predicate a mood word of the user*, and all three locales converged on the same licence: a mood
word may follow a copula only when subject position is **empty**, or occupied by a **masculine singular
noun the copy itself supplies** — `el día` / `el dia` / `o dia`. Never a plural (it freezes number too,
and yields the unspeakable `bés` / `a gusts`). Never a feminine-noun subject. Never the reader. Catalan's
phrasing is the one to keep: *in Catalan, the day feels the word — you never do.*

**What shipped, and the one guard that could not be written.** Landed 2026-08-31: ES vacates subject
position in three prompts (`hoy por la mañana` / `al caer la tarde` / `ya de noche`), CA fixes its one
(`avui, ja de nit, se sent`), pt-BR closes at the lexicon (`bem`, `a mil`), and all three anniversary
frames stop predicating the reader — each natively, ES and CA on a day-subject, pt-BR on the citation
route it already used at `you.map.word.isolated`.

- ⚠️ **A time window that spans midnight cannot carry a day-reference.** Night is **22:00–04:59**, so
  *"hoy por la noche"* at 02:00 points at the *coming* night. This killed the obvious candidate in two
  locales and is the detail most likely to be missed by the next author.
- **The guards are per-locale postures, not pinned literals** (`dial-prompt-subject-position.spec.ts`):
  `es`/`ca` declare `'vacated'`, pt-BR declares `'lexically-safe'` — meaning its feminine prompt subjects
  are harmless *only while* its two words cannot agree, so those two words are pinned instead. ⚠️ `en`
  declares `'no-inflection'` and therefore generates **no test at all**: English dial copy is inspected
  by nothing here. That is correct — English cannot misagree — but it means the guard's coverage is
  three locales, not four, and the EN strings rest on review alone. Confirmed by running the spec and
  reading the generated test list, which is how a posture should be checked; reading the branch would
  not have shown that one locale produces zero tests. A second
  guard generalises the `leve` trap: if any locale ever re-adopts a **retired** word at a *different*
  slot, it fails — because `backfill-mood-slot.ts` would otherwise write that misreading to the database
  **permanently**.
- 🔴 **The anniversary fix is not test-guarded, and could not be.** The invariant is per-locale by
  construction — EN's *"you said you were feeling ${mood}"* is **correct** and must stay — so a uniform
  never-predicate assertion goes red on English, and a per-locale grammar allowlist would be the same
  hand-maintained inventory that got this wrong in the first place. Recorded as a real gap.
- **A copy ruling moved a layout.** pt-BR was the only locale whose four-word mood ladder wrapped at
  320 dp, because `tranquilo` (9) and `agitado` (7) are long; `bem` (3) and `a mil` (5) unwrap it. Calmer,
  but it is a design-visible consequence of a linguistic decision — worth expecting, not discovering.

**The English half of the same defect, and the two lessons in it.** ES was not alone: `.evening` and
`.night` were **one string** in EN (`'tonight feels'`) and pt-BR (`'esta noite se sente'`) too, so at
19:00 an English reader was asked how *tonight* feels.

- ⚠️ **The shipped string was correct for the *wrong key*.** *Tonight* is the natural English phrase for
  19:00–21:59; it was authored for evening and then copied onto night, where it fails for a reason
  unrelated to grammar: *tonight* is **forward-looking deixis** — it means the night belonging to the
  coming evening — so at 02:30 it asks about a night nineteen hours away. The same window broke Spanish
  on a different mechanism (the calendar day) and English on this one. **Two languages, two unrelated
  failure modes, one boundary.** The passing shape in both names the night without locating it against a
  day at all.
- 🔴 **A prompt string cannot be judged in isolation from what renders above it.** The greeting sits
  directly over the dial (`Today.view.tsx:107`) and is driven by the **same** `TimeOfDay` value
  (`authed-app.tsx:76-77`). That killed an otherwise-strong night candidate — *"this late hour feels"*
  would have sat three lines under `greeting.night: 'A late hour.'`, repeating a *descriptive* phrase
  twice. A salutation echo (*"Good evening."* over *"this evening feels"*) reads fine and already ships
  in the morning pair; a description echoed twice does not. **Read the composition, not the key.**

**And pt-BR found that the same window splits on a different axis again — plus a vacuous test.**

- **Portuguese has no word for "evening," and Brazil has no long dusk to name.** At Rio/São Paulo
  latitudes the sun sets between ~17:20 and ~18:50 *all year*; there is no daylight-until-21:30 summer.
  So Spanish's `al caer la tarde` is not merely hard to render — **its referent does not exist there**,
  and any pt-BR string built on *tarde* at 19:00 would be false. pt-BR splits `noite` from `noite` **by
  depth** instead, which means the *evening* string was never wrong and only the night key changes. Three
  locales, three different axes for one boundary: calendar day (ES), deixis (EN), depth (pt-BR).
- 🔴 **A posture flip would have bought a test that asserts nothing.** `FEMININE_DETERMINERS` has no
  `pt-br` entry, so `opensWithAFeminineSubject('pt-br', …)` reads `?? []` and can **never** return true —
  declaring pt-BR `'vacated'` today yields a green check with no content, while the `'lexically-safe'`
  branch still asserts something real (that slots 2 and 3 remain invariable). An honest flip is a
  three-part slice: re-author `morning`, add a `pt-br` determiner list so the check has teeth, *then*
  move the posture. **Naming a stricter posture is not the same as being held to it.**
- **Why the duplicate survived in EN and pt-BR but not in ES and CA:** ES and CA broke it when they
  re-authored; pt-BR carried it across line by line — the same translated-from-English signature as the
  anniversary frame. ⚠️ **A within-locale duplicate check does not exist**: `value-divergence.spec.ts`
  compares *across* locales only, so two keys sharing one value inside a file are invisible to it.
- ⚠️ **Recorded disagreement, unresolved by evidence.** The pt-BR author judged EN's duplicate
  *defensible* (*tonight* genuinely spanning 19:00–04:59); the EN author judged it a defect on the 02:30
  deixis test and changed both keys. The English owner's ruling is what ships. Noted because a future
  round will meet the same question and should know it was contested, not overlooked.

🔴 **Catalan does not have the failure, and the parallelism that would "fix" it is false.** CA is the one
locale whose night prompt carries a day-word, and a later round will see that beside `ya de noche` and
`the night feels` and reach for consistency. **It must not.** ES's `por la noche` is a *scheduling*
adverbial and EN's `tonight` is lexically *forward-deictic*; **`ja` is retrospective-aspectual**, marking
a transition already completed, so it cannot on its own denote a night still to come. The one route to a
forward reading — a forward *predicate* (*"avui, ja de nit, **tenim** sopar"*) — is closed by the
present-tense stative `se sent`, which anchors the adverbial to now.

**The wobble Catalan does have is its own, and it is instructive about the data model.** `localDayKeyOf`
(`packages/astro/src/local-civil-day.ts:37`) is the plain local civil day — **it flips at midnight, with
no 04:00 rollover** — so at 02:00 an entry files under the date that began two hours ago, and `avui` is
referentially correct *against the row being written*. But `ja` presupposes progression, a day that has
*reached* night, and a calendar `avui` at 02:00 has been nothing but night. The reader resolves it by
demoting `avui` from referent to frame-setter. It holds — and it was dropped anyway, on the ground that
**`avui` earns nothing**: `ja de nit` already locates the moment, so the day-word only creates a reading
the reader then discards.

**The cross-locale agreement that is real** — and the only kind worth having here: *name the night, never
locate it against a day.* Four locales, four native realisations, one principle. Shape-copying would have
produced the opposite.

## 🔴 A spec that stubs `t` cannot see a translation defect (2026-09-03)

Most component specs pass an **identity stub** for `t` — it returns the key, which is enough to assert
wiring and keeps the spec independent of copy. The cost is invisible until it bites: **such a spec
cannot tell a real string from a missing key**, because both come back as something truthy.

THE SKY row shipped with eight passing specs while `astro.aspect.{conjunction,opposition,trine,square,sextile}`
**did not exist in any locale**. `sky-glyph-format.ts` forward-cast them with
`as unknown as Record<AspectGlyph, TranslationKey>` — so the compiler could not object either, and a
comment recorded them as "pending" and was then forgotten. The row's accessibility label — a Phase 2
acceptance item stating the group *"names planet, aspect, target, caption"* — would have spoken a raw
key to a screen reader.

**What found it:** a spec (`sky-row-accessibility-label.spec.tsx`) that uses the **real `translate()`**
rather than the stub, renders the actual component, and asserts on the **composed** `accessibilityLabel`
across all four locales. Assert on the sentence, not the pieces — the pieces were all individually
green.

The same spec then caught a second, older defect the aspect work had nothing to do with: the
Mercury-retrograde branch of `buildSkyValue` puts the **`℞` glyph into the spoken text**, so a blind
user hears *"Mercury"* with no indication the planet is retrograde — the whole content of that card —
against `almanac-row.types.ts`'s own contract that `text` is *"always the plain spoken form."*

**The rules:**
- **Any user-facing composed string — especially an `accessibilityLabel` — needs at least one spec
  running the real `translate()` in all four locales.** Identity-stub specs stay useful for wiring;
  they are not evidence that copy exists.
- **A forward-cast to `TranslationKey` is a promise nobody is holding.** Once the keys exist, delete
  the cast — the plain typed literal then checks on its own, and the compiler starts guarding what the
  comment used to merely claim.
- **Glyphs are not words.** A vector mark is correct in the visual value and wrong in the spoken one;
  the two forms need separate sources.
- `value-divergence.spec.ts` compares each locale **against EN only**, never against each other — so
  identical values across ES/CA/PT-BR (`sextil`) do not trip it. Never distort a correct term to
  satisfy a spec that was not going to object.

Related: [[The User]] · [[Insight Voice & Multilingual Pipeline]] · [[QA Crew]] (linguistic)
Source: `packages/translations`, project memory (custom pipeline, multilingual psychologist, locale routing bug)

## A per-locale fallback that ends in `?? en` is a leak class, not a safety net (2026-09-04)

A selector shaped `field?.[lang] ?? field?.en` only protects a reader when the field is missing
**entirely** — the moment it exists but is merely partial, the fallback resolves to English instead
of a still-available localized alternative. THE MOON caption hit exactly this: `cancer.ts` and
`gemini.ts` carried partial `captionLine` objects and leaked English to PT-BR/CA readers, while
`sagittarius.ts` and `virgo.ts` happened to have no `en` key at all and fell through to
`composerOpener` safely — protection by accident of which key was missing, not by design. Full
account: [[Known Issues & Fixes]], memory
[[reference_locale_fallback_to_en_is_a_leak_class]]. The durable guard is never a smarter fallback
order alone — it is a **parity spec over the catalog** that fails the build on any partial cell:
`apps/mobile/src/modules/tides/echoes/lib/moon-caption-locale-parity.spec.ts`, mutation-checked.

## A month word is a word plus a connective, and Catalan is where that shows (2026-09-09)

Catalan elides *de* before a vowel — `de gener`, but `d'abril`, `d'agost`, `d'octubre`. A template
that writes its own connective and interpolates a bare month name (`Guardat des de ${month}` +
`abril`) produces `de abril`, the classic marker of Catalan translated from Castilian. **It shipped
twice**: the Tú birth scene (`tu.natal.scene`, pre-existing) and the Journey presence whisper
(`journey.presence.since.month/monthYear`, shipped the same day the Coherence Pass added it) —
both because two long-month families existed and each implementer reached for the wrong one.

The resolution is not a smarter template; a static template cannot elide. It is that **the month
token carries its own connective** and the sentence writes none. Two families now ship, and the
choice between them is grammatical, encoded in `apps/mobile/src/modules/tides/lib/month-key.ts`:

- `bareMonthKey` → `tu.natal.scene.month.0..11` — a month standing **alone** (Journey chapter
  rubric, almanac week label). The almanac's Catalan needs it: *entre setembre i octubre* would
  double a carried connective.
- `monthWithConnectiveKey` → `you.natal.sky.month.0..11` — a month **inside a sentence**
  (birth scene, birth moment, Journey presence). ca: `d'abril`; es: `de abril`; pt-br: `de abril`;
  en: `April`.

Two consequences worth carrying: the Catalan year in these sentences is the modern **`del 1992`**,
not `de 1992`; and where the language fuses the preposition (es/pt `desde`), the template splices
it — `'Guardado des${month}.'` renders `Guardado desde abril.` That splice is the one deliberately
odd string in the four dictionaries, and it is pinned by
`packages/translations/src/month-connective.spec.ts`, which assembles every month × every locale ×
every sentence that names a month and is mutation-checked against the `de abril` shape.

**And the trap that hid inside the same commit: a case transform that is a no-op in three of four
locales.** The Journey presence line also carried a `.toLowerCase()` on the month word. Spanish,
Catalan and Portuguese write months lowercase already, so it changed nothing in three dictionaries
and silently produced **`Kept since april.`** in the fourth. It survived review, four locale files
and a green suite because *the majority of locales made it invisible* — the same reason the missing
connective survived twice. **Generalise it: any string transform applied uniformly across locales
must be justified per locale, because the ones where it is inert offer no evidence either way.**
Capitalisation, casing, truncation and punctuation stripping are all this shape.

## The four locales stopped saying one thing, on purpose (2026-09-09)

`notice.horoscope.read-whole` — the Echoes reading's action line — is **`leer más`** in Spanish by
Tiago's direct instruction, while EN, CA and PT-BR still say *read it whole* / *llegir-la sencera* /
*ler inteira*. The key name still says `read-whole`.

This is a **semantic** split, not just register: *read it whole* promises the popup holds more than
the canvas shows, which is literally true — the canvas renders only `firstSentence(...)` of the
reading. *Leer más* says the same thing more plainly. Neither is wrong; they are simply no longer one
voice, and whether the other three follow is an open decision, not a defect to be tidied.

⚠️ **Do not find-and-replace the phrase.** *leerla entera* survives in Spanish at
`journey.special.seam.hint.open.memory` (*"toca para leerla entera"*), where it is correct and
unrelated. A sweep on the wording would silently change a different surface.

**The general rule this is an instance of:** a key name describes the *slot*, never the sentence in
it. When copy diverges from its key's name, the key is not thereby stale — renaming it would touch
four locales and every call site to record a fact that belongs in a note.
