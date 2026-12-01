# Insight Voice — Simplicity Register (locked 2026-07-02)

> **V2 addendum below** (same date, after Tiago's calibration): titles carry the
> astrology, bodies open with an atmosphere attribution and teach astrology only
> through inline glosses. V2 supersedes beat 1 of the four-beat shape; every
> other rule in this document stays in force. See "V2 — Friendly register".

Why this exists: users reported the astrology insight texts were too poetic and
hard to understand at first read. Clarity now wins over lyricism. Depth stays;
the decode burden goes. Every insight text — canned catalog, AI-generated,
fallback — follows this register in all three languages (EN, ES, PT-BR).

The root cause being fixed: the old copy made metaphor do two jobs at once —
stating the sky fact *and* the felt translation — via personified subjects
("the ear has turned inward") stacked with em-dash appositive chains. The fix
is **sequencing**: the reader solves one thing at a time.

## The four-beat shape

1. **Fact, plain.** Sentence 1 names the placement in plain words — which body,
   which sign/aspect/station/house-domain. May include its plain psychological
   translation. No metaphor, no personified image standing in for the fact.
2. **Felt translation, plain.** What it can feel like, said directly.
3. **One image, optional.** A single concrete, everyday image. Never more.
4. **Question, open and located.** One closing invitational question, anchored
   in time ("today", "this week"), genuinely open.

## Voice rules

- **"You" is the subject.** Ban body parts and abstractions as grammatical
  actors ("words rise in the throat", "a held breath has entered", "the visit
  lands"). The body appears as *location*, not *actor*: "you may notice…",
  "something in your chest may tighten". Max one body-location phrase per text.
- **One image max** per text. Cut stacked examples to the strongest one.
- **Max one em-dash per text.** No adjective triplets ("quick, hot, ready…");
  one quality word, two at most, never in sentence 1. *Exemption:* a
  domain-naming list of up to three items is allowed in sentence 1 when it
  names a house or season domain ("what's shared, intimate, and hidden") —
  that's the astrological claim, not felt-quality stacking on the reader.
- **No nominalized abstractions as subjects** ("something in the listening has
  begun to take notes").
- **Invitation, never authority.** Approved softeners: "you may notice",
  "you might find yourself", "some people notice", "it can feel like". One
  softener per sentence — never stacked. No imperatives. No predictions —
  no "will". **Under compression, re-check the modal verb survived**: dropping
  "may" to save two words turns an invitation into a prediction.
- **Question discipline.** One question only. The honest answer "nothing yet" /
  "I'm not sure" must not contradict it ("What sentence has been waiting under
  your tongue?" presupposes; "Has anything felt like it's waiting to be said?"
  leaves room). Don't ask the reader to restate an image the text already gave.
- **Never a user deficit.** Incomplete birth data makes the astrology layer
  fail closed; factual dependency copy never frames completion as the user's
  failing or pressures them to provide it.

## Reading ease per language

Natural spoken register beats word-count minimalism — choppy reads worse than
slightly longer natural. Universal test: read aloud at conversational pace; if
you need an extra breath mid-sentence, split it.

- **EN**: avg 10–14 words/sentence, ceiling ~18. Max one subordinate clause.
  Active voice. Sounds like a calm friend speaking, not prose on a page.
- **ES (peninsular)**: avg 14–18, ceiling ~22. One softener per sentence
  ("puede que" / "a veces" / "quizás" — never two). Coordination ("y", "pero")
  over subordination. No colons/semicolons in body text.
- **PT-BR**: avg 10–14 — punchiest of the three; don't pad to match ES. Max one
  gerund clause. Keep "você" explicit as subject (ownership legibility). One
  softener per sentence.
- ES/PT-BR are **re-authored in their own spoken register**, not translated
  line-by-line. Vetted anchors: ES "Adelante"/"Acogido."; PT-BR
  "Entre"/"Acolhido.".

## Astrological red lines (what simplification must NOT do)

1. **Never omit which placement.** A sentence equally true of any transit is a
   failure. Sign copy that fits another sign of the same element/modality is a
   failure (an Aries Moon text usable for Leo = wrong).
2. **Never collapse applying/separating** into one variant. Applying =
   gathering, forward-leaning tense; separating = already-crossed, settling.
3. **Aspect family IS the claim.** Axis (conjunction/opposition) = meeting or
   mirroring; tension (square) = two true things not yet fitting — never
   re-skinned as ease; flow (sextile/trine) = ease.
4. **House domain does real work.** Full-chart house overlays must keep the
   twelve domains distinct — never "something in your life". Losing it makes
   the reading generic.
5. **One full-chart boundary.** Natal copy is authored only for a complete,
   reliable chart. Never write a sign-only, missing-time, cusp-uncertain, or
   collective fallback as astrology personalization; incomplete inputs stay
   silent.
6. **Mercury Rx: five stations, five genuinely distinct texts.** Pre-shadow =
   attention sharpening, nothing shifted yet; stationing-rx = threshold, held
   pause; mid-rx = review, old material resurfacing; stationing-direct =
   cautious resumption; post-shadow = same ground revisited, changed. Rx stays
   about re-/review content, never generic "communication may be tricky",
   never catastrophic.
7. **New moon ≠ full moon.** Beginning/seed/dark vs. culmination/illumination.
   Eclipse windows: longer-than-usual is nameable, never dramatized.
8. **Planet verb registers stay distinct.** Mercury = think/speak/notice;
   Venus = want/value/relate; Mars = act/push/assert; Sun = identity/vitality.
9. **No outer-planet or nodal flavor** added while simplifying; rulership
   references only when the sign itself is the subject.
10. **Seasonal window arc survives.** Early (threshold, "this week") / mid
    (established, "by now") / late (closing, "what's worth keeping") stay
    distinct in tense and content.

## Deliberately unchanged in this pass

- **Sextile vs. trine share `flow` copy** in `aspect-archetypes.ts` (trine
  currently inherits sextile's "small forward motion" nuance). Known issue,
  needs Tiago's decision — do NOT fix piecemeal during rewrites.
- **Theme tokens** (`house-area-themes.ts` canonical table; `moon-sign-themes`,
  `phase-tones` fragments) are already compact — light touch only. Stacking
  risk lives in the composer, not the tokens.

## Litmus checklist (apply to every rewritten text)

1. **First-read test** — meaning clear by end of sentence 1, zero decoding.
2. **Subject test** — "you" acts; no body part or abstraction as actor.
3. **One-image test** — more than one concrete image? Cut to the strongest.
4. **Dash/adjective test** — ≤1 em-dash; ≤2 adjectives on a noun, none in s1.
5. **Honest-answer test** — "nothing yet" is a valid answer to the question.
6. **Modal test** — "may"/"might" (or ES/CA/PT-BR equivalent) survived; no "will".
7. **Swap test** — swap in a sibling sign/station/aspect: text must turn false.
8. **2am test** — tired person, alone, no context: gets it immediately, feels
   met — not impressed, not confused, not sold to.

## Reference rewrite (register anchor)

Mercury retrograde, mid-rx, EN — before:
> "The ear has turned a little inward these days. Conversations from months ago
> come back uninvited, with their original tone and a slightly different
> meaning. A name you hadn't thought of arrives mid-shower. A voicemail you'd
> half-forgotten is suddenly audible again. Whose voice has been arriving,
> unasked, in the quiet?"

After:
> "Mercury is retrograde right now — this is the stretch where old
> conversations tend to resurface. You may find yourself replaying something
> someone said months ago, hearing it a little differently this time. A name
> you hadn't thought about in a while might come to mind out of nowhere. Whose
> voice keeps finding its way back to you these days?"

---

# V2 — Friendly register (locked 2026-07-02, Tiago's calibration)

Tides is a journaling app; astrology is a layer. Non-astrology users must
understand every insight on first read. The card model:

- **TITLE** — the transit's plain-verb name ("Mercury is retrograding",
  "The Moon is in Aries", "The Sun pulls against your Moon"). Localized,
  resolved by pattern (see Title patterns), shown on the card.
- **BODY** — plain language. Opens with a varied atmosphere attribution
  (Tiago-sanctioned; see Opener palette), then the felt translation, at most
  one image, one open located question. Astrology may be named in a body
  ONLY with an immediate inline plain gloss — Tides teaches subtly.

Tiago's reference card (register anchor):
> **Mercury is retrograding**
> The sky is saying that words may be harder to find these days. You may find
> yourself holding something back right before you say it. What words can't
> quite be said right now?

## Body shape v2 (supersedes v1 beat 1)

1. **Atmosphere opener + plain felt translation.** The assigned opener clause
   flows into what it can feel like — no bare astro naming here.
2. **Gloss beat (teaching families only).** Name + gloss inline, or gloss the
   title's word without renaming it (see per-family rules).
3. **One image, optional.**
4. **One open, time-located question.**
All v1 rules stay: modals mandatory (no predictions ever), one image max, ≤1
em-dash, "you" as subject everywhere outside the opener clause, honest-answer
question, per-language reading ease, the full-chart boundary, astrological red lines.

## Opener palette (authored deterministically, never randomized)

| # | EN | ES | PT-BR |
|---|---|---|---|
| 1 | The sky is saying that… | El cielo dice que… | O céu está dizendo que… |
| 2 | The atmosphere of these days carries… | El ambiente de estos días trae… | O clima destes dias está trazendo… |
| 3 | There's a breeze in this moment that… | Hay una brisa en este momento que… | Tem uma brisa nesse momento que… |
| 4 | Something in the air right now leans toward… | Algo en el aire de hoy apunta hacia… | Alguma coisa no ar de hoje está apontando para… |
| 5 | The season is turning, and with it… | La estación está cambiando, y con ella… | A estação está virando, e com ela… |
| 6 | The quiet under these days seems to hold… | El silencio de estos días parece guardar… | O silêncio desses dias parece guardar… |

These are *shapes*, not frozen strings — authors may inflect them to fit the
sentence, staying in the family. Assignments (so same-screen cards never open
alike; seasonal-sun + current-moon are always on screen and own 5 and 3):

- seasonal-sun-sign → **5** (always) · current-moon-mood → **3** (always)
- transit-aspect: tension-applying **1**, tension-separating **6**, flow **4**,
  axis **2**
- mercury-rx: pre-shadow **2**, stationing-rx **1**, mid-rx **6**,
  stationing-direct **1**, post-shadow **2**
- inner-planet-in-sign is **split per planet** so the three always-on
  occupancy cards never open alike alongside the Sun (**5**) and Moon (**3**):
  Mercury-in-sign → **1** (speech register, "the sky is saying that…"),
  Venus-in-sign → **2** ("the atmosphere of these days carries a wanting…"),
  Mars-in-sign → **4** (directional register, "something in the air right now
  leans toward…"). The five sign-occupancy baselines that are always co-present
  (Sun 5, Moon 3, Mercury 1, Venus 2, Mars 4) are therefore mutually distinct.
- lunar-event standard → **4**, eclipse → **1**

**Guardrails.** The sky may *say, suggest, point to, carry, lean toward, seem
to hold, hint at*. Banned sky verbs: *decide, warn, promise, demand, want,
know, tell you to, insist, command, guarantee*. The sky is the subject of
exactly ONE clause per card — the opener — then the subject hands back to
"you" for the rest of the body, image and question included. One atmosphere
device per card, never two. The modal lives inside the attributed clause
("the sky is saying that words MAY be…") — attribution never removes it.
(The astrologer flagged sky-personification as an authority risk; Tiago
explicitly sanctioned this device. The guardrails above are the resolution.)

## Gloss dictionary (canonical — repeat verbatim so users learn by repetition)

Planets: Sun = *how you show up, your vitality* / *cómo te muestras, tu
vitalidad* / *com et mostres, la teva vitalitat* / *como você se mostra, a sua
vitalidade*. Moon = *how you feel, your inner weather* / *cómo te sientes, tu
clima interior* / *com et sents, el teu clima interior* / *como você se sente,
o seu clima interior*. Mercury = *words, the way you think* / *las palabras,
tu manera de pensar* / *les paraules, la teva manera de pensar* / *as
palavras, o seu jeito de pensar*. Venus = *what you enjoy, what you value* /
*lo que disfrutas, lo que valoras* / *el que gaudeixes, el que valores* / *o
que você aproveita, o que você valoriza*. Mars = *your drive, how you push
forward* / *tu impulso, cómo empujas hacia delante* / *el teu impuls, com
empenys endavant* / *o seu impulso, como você empurra para frente*.

Events: retrograde = *a revisiting period* / *un período de repaso* / *un
període de repàs* / *um período de revisão*. New moon = *a quiet start* / *un
comienzo tranquilo* / *un començament tranquil* / *um começo tranquilo*. Full
moon = *things at their most visible* / *las cosas en su punto más visible* /
*les coses en el seu punt més visible* / *as coisas no seu ponto mais
visível*. Eclipse window = *a longer, deeper version of this* (never
dramatized).

Aspect families: axis = *meeting / facing* · tension = *pulling in different
directions* / *tirar cada uno hacia su lado* / *estirar cadascú cap al seu
costat* / *puxar cada um para um lado* · flow = *moving easily together*.

Sign tells: prefer the v1-shipped tell already in each sign's catalog copy
(e.g. Aries "acts before it thinks things through") — one canonical tell per
sign per language, reused verbatim across families.

Houses: the existing house-domain phrases (house-area-themes.ts and the
archetype tables) are the house glosses. "House" vocabulary never appears in
a body (v1 rule, enforced).

## Title patterns (resolver spec — patterned, not hand-authored per template)

Articles: Sun/Moon take the article (The Sun / El Sol / El Sol / O Sol; The
Moon / La Luna / La Lluna / A Lua); Mercury, Venus, Mars are bare names.
Possessive gender (natal targets): CA *el teu Sol/Mercuri/Mart*, **la teva
Lluna, la teva Venus**; PT-BR *o seu Sol/Mercúrio/Marte*, **a sua Lua, a sua
Vênus** (Venus is FEMININE per the shipped v1 translator convention — do not
regress). Sign locative: in / en / a / em.

- current-moon-mood: "The Moon is in {Sign}" / "La Luna está en {Sign}" /
  "La Lluna és a {Sign}" / "A Lua está em {Sign}"
- seasonal-sun-sign: "The Sun is in {Sign}" (no phase in title).
  Ingress threshold: "The Sun is moving from {A} into {B}" / "El Sol está pasando
  de {A} a {B}" / "El Sol està passant de {A} a {B}" / "O Sol está passando
  de {A} para {B}"
- inner-planet-in-sign: "{Planet} is in {Sign}"; cusp mirrors seasonal.
- mercury-retrograde: pre-shadow "Mercury is slowing down" / "Mercurio se
  está frenando" / "Mercuri s'està frenant" / "Mercúrio está desacelerando";
  stationing-rx + mid-rx + stationing-direct share "Mercury is retrograding" /
  "Mercurio está retrógrado" / "Mercuri està retrògrad" / "Mercúrio está
  retrógrado"; post-shadow "Mercury is picking up speed again" / "Mercurio
  está recuperando velocidad" / "Mercuri està recuperant velocitat" /
  "Mercúrio está recuperando velocidade". (Shared Rx title is deliberate —
  repetition teaches the word; station nuance lives in the body.)
- lunar-event-on-natal: "New moon on your {Planet}" / "Luna nueva sobre tu
  {P}" / "Lluna nova sobre {el teu/la teva} {P}" / "Lua nova sobre {o seu/a
  sua} {P}"; full moon likewise. Eclipse: same title, no eclipse wording.
- transit-aspect-to-natal: "The {Transit} {verb} your {Natal}", phase-agnostic.
  Verbs — conjunction *meets / se encuentra con / es troba amb / se encontra
  com*; opposition *faces / encara / encara / encara*; square *pulls against /
  tensiona / tensiona / tensiona*; sextile+trine *flows with / fluye con /
  flueix amb / flui com*. (ES/CA/PT-BR "tensiona"/"encara" need translator
  sign-off in the audit phase.) Asc/MC never appear bare: Ascendant → *your
  way of arriving* (tu manera de llegar / la teva manera d'arribar / o seu
  jeito de chegar); MC → *your direction in the world* (tu rumbo / el teu
  rumb / o seu rumo).

## Body-gloss rules per family

- **current-moon-mood, seasonal-sun-sign, inner-planet-in-sign** — the title
  names planet+sign; the body NEVER re-states the bare placement clause. The
  body opens with its atmosphere opener and carries the sign tell / planet
  gloss as the felt content itself.
- **transit-aspect-to-natal, lunar-event-on-natal** — the teaching families.
  The body names + glosses inline (Tiago's endorsed pattern: "The Sun is
  moving into line with your Moon — how you show up and how you feel may be
  in closer contact this period."), woven into the first two sentences after
  or within the opener. Asc/MC are glossed in the body too — never bare.
- **mercury-retrograde** — the body glosses the title's word without renaming
  it (e.g. opener + "this is a revisiting stretch — words may be harder to
  reach…"): terse gloss every station, never a paragraph re-teaching.
- Universal: naming without glossing is a violation; the body never repeats
  the title's bare name without adding the gloss.

## Out of scope for v2

transit-in-natal-house (no authored templates exist), house-number lunar
targets (unbuilt), the sextile/trine shared-flow-copy question (still
deferred), AI prompts and fallback.* texts (no astrology in them).
