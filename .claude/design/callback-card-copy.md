# Thread card — callback copy (Phase 4)

**Author:** `tides-psychologist`, 2026-08-19.
**Plan:** `.claude/plans/user-memory-lens-and-depth.md` §1.4.
**Surfaces:** the Journey special carousel (`use-special-pages.ts`, `SpecialPage`).
**Related:** `memory-vocabularies.md` (what a thread is, §3 storage ruling),
`daily-insight-depth-brief.md` §10.4 (age buckets, `not yet returned to`).

The card says one thing: *this was here, and if it still is, there is room for
it.* It is an invitation, never a question, never a summary, and never a
record read back.

---

## 1. What the card is, next to its two siblings

| | Anniversary | Sky Echo | **Thread (new)** |
|---|---|---|---|
| body is | the user's own reflection | the user's own reflection | **our sentence, built from a label** |
| seam title | `Last week, you added…` | `A moon like tonight's — you wrote…` | **none** |
| gate | none | `resurfacingEnabled` | `resurfacingEnabled` + premium/trial |

**No seam title *ending in an ellipsis*.** Both siblings use the seam title to hand
over to a verbatim quote — the "…" is a colon before the user's own words. This
card's body is *ours*, so a seam ending in *you wrote…* would be a small lie
about what follows.

> **Designer amendment, 2026-08-20** (`.claude/design/thread-card-press-ruling.md`,
> second sitting, §MED-1; composition is designer's per §8 of this document).
> The implementation read the paragraph above as *draw no title at all*
> (`seamTitle: undefined`, `phase-4-implementation-spec.md` §R-J). That goes further
> than the argument supports, and further than this document's own §7, whose five
> worked examples all print `journey.special.thread.title` above the body.
> **The thread face renders `journey.special.thread.title` as its `seamTitle`.**
> It ends in no ellipsis, claims nothing about a quote, and sits in exactly the
> register of `journey.special.echo.title`. The objection above is preserved intact
> and is now scoped to what it actually argues: no handover ellipsis on this face,
> ever. Rendering the title restores the card grammar the face was missing, closes a
> ~44 pt slice of the height deficit with copy that already exists rather than with
> air, and makes the a11y label — which has always announced this title — a
> description of something on screen.

**The card never quotes a reflection.** Quoting is Sky Echo's job and stays
there (plan §1.4). What this card interpolates is the stored `openThread.label`
— a 2-to-6-word phrase in the person's own words, extracted, not transcribed.

---

## 2. Ruling — `feeling` is not rendered

The stored thread carries `{label, feeling}`, and **only `label` reaches the
card.** `feeling` stays server-side, for selecting and ordering threads.

Two reasons, and the first is not negotiable. Printing *"being let go from work
(sadness)"* tells a person what they felt — the one move this app never makes;
they are the authority on their own experience and the card exists to open a
door, not to hand them a verdict on what is behind it. Second, a feeling
attached to a date goes stale: what landed as sadness three weeks ago may be
anger now, or nothing much, and printing the old word quietly asks them to still
feel it. The plan's own register example (§1.4) names the event and not the
feeling, which is the same ruling arrived at from the other end.

---

## 3. Age buckets — four, against the designer's eligibility window

`memory-vocabularies.md` / brief §10.4 defines five coarse buckets for the
prompt block. The card inherits Sky Echo's minimum age, so `yesterday` and
`a few days ago` can never reach it.

**Designer's eligibility window (2026-08-19): 7–60 days**, on the principle that
*anniversary owns the far past; thread owns the near past*. That is right, and it
extends the card past the ~31-day horizon the prompt block uses — which changes
the copy, because the phrase at the top of the range stops being true.

**Ruling: four buckets, not three. `a few weeks ago` cannot carry day 55.** At 60
days a person says *a couple of months*; at 45 they say *over a month*. "A few
weeks" means three to five in all four languages, and stretching it to eight is
not coarseness, it is a false claim about their own life made by an app whose
only asset here is being right about it. The split lands at **42 days — six
weeks** — which is where ordinary speech stops counting in weeks and starts
counting in months, in EN, ES, CA and PT-BR alike:

| bucket | days | phrase |
|---|---|---|
| `.lead.week` | 7–13 | about a week ago |
| `.lead.two-weeks` | 14–27 | about two weeks ago |
| `.lead.weeks` | 28–41 | a few weeks ago |
| `.lead.month` | 42–60 | over a month ago |

`over a month ago` is deliberately understated rather than precise: it is true at
42 days and still true at 60. Where the app cannot verify how a memory has aged,
understating is the safe direction — *over a month* invites the person to place
it themselves, where *two months ago* would tell them something the record might
not support.

The client's fallback for an unrecognised bucket derives from `ageInDays` so it
can only ever understate — the same direction this table leans, for the same
reason. A fallback that could overstate would be the one bug in this card that
the person is guaranteed to notice.

Ages are never counted at the reader — no "23 days ago", no dates. That is the
same rule the insight prose lives under, and for the same reason: a person holds
time coarsely, and a precise count reads as a ledger being kept on them.

**One string per bucket, not an interpolated `${age}`.** The opening clause is
the only part that changes and it inflects differently in each language (*Fa
cosa d'una setmana* / *Fa unes setmanes*); an `${age}` fragment dropped into a
sentence start invites capitalisation and preposition bugs in four locales at
once. Four keys is cheaper than that class of bug.

---

## 4. The copy

### 4.1 Title

Lowercase fragment, no terminal punctuation — matching
`journey.special.echo.title` (*the last time the sky felt like this*) and the
anniversary titles.

| key | en | es | ca | pt-br |
|---|---|---|---|---|
| `journey.special.thread.title` | `something you wrote about before` | `algo que llevabas contigo` | `alguna cosa que portaves amb tu` | `um tema que você escreveu antes` |

### 4.2 Body — lead line, one per bucket (`${label}` interpolated)

| key | en | es | ca | pt-br |
|---|---|---|---|---|
| `journey.special.thread.lead.week` | `About a week ago, you wrote about ${label}.` | `Hace cosa de una semana, escribiste sobre ${label}.` | `Fa cosa d’una setmana, vas escriure sobre ${label}.` | `Faz mais ou menos uma semana, você escreveu sobre ${label}.` |
| `journey.special.thread.lead.two-weeks` | `About two weeks ago, you wrote about ${label}.` | `Hace unas dos semanas, escribiste sobre ${label}.` | `Fa unes dues setmanes, vas escriure sobre ${label}.` | `Faz umas duas semanas, você escreveu sobre ${label}.` |
| `journey.special.thread.lead.weeks` | `A few weeks ago, you wrote about ${label}.` | `Hace unas semanas, escribiste sobre ${label}.` | `Fa unes setmanes, vas escriure sobre ${label}.` | `Faz algumas semanas, você escreveu sobre ${label}.` |
| `journey.special.thread.lead.month` | `Over a month ago, you wrote about ${label}.` | `Hace más de un mes, escribiste sobre ${label}.` | `Fa més d’un mes, vas escriure sobre ${label}.` | `Faz mais de um mês, você escreveu sobre ${label}.` |

### 4.3 Body — the invitation, shared by all four buckets

| key | en | es | ca | pt-br |
|---|---|---|---|---|
| `journey.special.thread.invite` | `This may still be on your mind today.` | `Si sigue contigo, hoy hay sitio para eso.` | `Si encara hi és, avui hi ha lloc.` | `Se esse tema ainda importa para você, ele tem lugar aqui.` |

The rendered body is `lead + " " + invite`. Two strings rather than four full
sentences per bucket, so the invitation — the line carrying the whole register —
exists once per language and cannot drift between buckets.

**Composed lengths, against the measured budget of ≤130 characters excluding the
label** (lead with `${label}` removed, plus one space, plus the invite). Worst
case per locale: **EN 76 · ES 85 · CA 77 · PT-BR 109.** The widest single line in
the set is PT-BR `.lead.week` at 109, leaving 21 characters of headroom; nothing
is trimmed. (ES and CA each gained one character when the fronted-time comma was
restored — see §4.6.) The `.lead.month` variant added above is the shortest bucket in three
of the four locales, so it widens nothing.

### 4.4 Seam whispers

Lowercase, no terminal punctuation, `tap for…` / `tap to…` — the register of the
existing `journey.special.seam.hint.*` keys, which these sit beside.

| key | en | es | ca | pt-br |
|---|---|---|---|---|
| `journey.special.seam.hint.toThread` | `tap to revisit this topic` (25) | `toca para lo que llevabas contigo` (33) | `toca per allò que portaves amb tu` (33) | `toque para o que você carregava` (31) |
| `journey.special.seam.hint.open.thread` | `tap to read that day` (20) | `toca para leer ese día` (22) | `toca per llegir aquell dia` (26) | `toque para ler esse dia` (23) |

Two notes on the authoring:

- **`toThread` points back to a past topic**, matching the card title it previews
  (*something you wrote about before* / *algo que llevabas contigo*). The tempting
  present-tense version — *tap for what you're carrying* — reads well, but it is
  wrong: it asserts the thing is still here, which is precisely
  what the card itself refuses to assert. The whisper cannot claim more than the
  card it opens. For the same reason nothing in this pair says *stayed*.
- **`open.thread` names the day, not the writing.** Its sibling
  `open.memory` says *tap to read it whole* because a reflection is already on
  screen and the tap expands it; here the tap leaves the card for the source
  day, so the whisper says *that day*. It must not say *tap to read what you
  wrote* — the card body was never their words, and the whisper is where a user
  would first infer that it was.
- **ES and CA now carry their disambiguator** (sweep items 3 and 4).
  ~~`toca para lo que llevabas`~~ → `toca para lo que llevabas contigo`: bare
  *llevar* reads first as *wearing*, and the whisper is read **before** the card
  that would resolve it — the one place in the family where the ambiguity has
  nothing downstream to fix it. ~~`alguna cosa que portaves`~~ →
  `alguna cosa que portaves amb tu` for the same reason and one degree worse:
  Catalan *portar* is bring, carry **and** wear, and until now nothing in the
  card family disambiguated it at all — only the paywall's `portes amb tu` did,
  a surface a user may never have seen. Both land at 33 characters, inside the
  sibling range (`toca per veure aquesta setmana`, 30) and with no measured
  clamp against them. EN and PT-BR were already unambiguous (*carrying*,
  *carregava*) and are unchanged.
- EN `toThread` at 30 characters is longer than any existing EN whisper (the
  current longest is 21). If the seam clamps tighter than the measurement
  assumed, the trim is *tap for what you carried* (24) — same tense discipline,
  one clause shorter. Flagged rather than pre-trimmed, since nothing has
  measured it yet.

### 4.6 The fronted-time comma (sweep item 5)

ES and CA now take the comma their carousel siblings already use —
`La semana pasada, añadiste…` and `La setmana passada, vas afegir…` — so all
four locales share one rhythm: a fronted time phrase, a breath, then the
sentence. It was missing only in the new ES/CA leads, which meant the same card
breathed differently depending on the language it was read in. Both languages
permit the comma after a short fronted adverbial and the siblings had already
chosen it; matching them costs one character per string and buys the card its
place in a family that already had a cadence.

### 4.5 Accessibility

`SpecialPage` requires both fields. The label is composed at runtime from title
and body, as the siblings' are; only the hint needs authoring, and only if the
designer makes the card pressable.

| key | en | es | ca | pt-br |
|---|---|---|---|---|
| `journey.special.thread.a11y-hint` | `Opens that day in your journey` | `Abre ese día en tu Viaje` | `Obre aquell dia al teu Camí` | `Abre esse dia no seu Caminho` |

If the card is not pressable, the hint is omitted rather than replaced with
*"Expands the reflection"* — there is no reflection here to expand.

**Amended after the sweep:** ~~`Abre ese día en tu recorrido`~~ ·
~~`Obre aquell dia al teu recorregut`~~ · ~~`Abre esse dia no seu percurso`~~.
*Recorrido / recorregut / percurso* were invented nouns — the surface the tap
lands on is called `Viaje` / `Camí` / `Caminho` everywhere else in the app
(`nav.journey`, `journey.heading`). A hint that names the destination with a word
the destination does not use is worse than no hint: the person who depends on
this string is the one person who cannot check where they landed. The verb form
follows the sibling hints (`Abre la reflexión completa`, `Obre la reflexió
completa`, `Abre a reflexão completa`) — third person, no full stop. Lengths: ES
24 · CA 27 · PT-BR 28.

---

## 5. Ruling — the mixed-language case

The label is stored verbatim in the language the person wrote in
(`memory-vocabularies.md` §3); the card renders in the app's current locale.
Normally these agree. A user who has since switched app language will see their
own Spanish phrase inside a Catalan sentence.

**Ruling: the template holds unchanged, and the label is never touched.** Not
translated, not re-cased, not quoted, not italicised, not marked as foreign.
Translating it at render would be the app correcting a person's own words —
exactly the position the astrologer's ruling rejects for astrological language
(`memory-vocabularies.md` §6), and it would also cost a call and risk a
mistranslation of the most personal string in the product. A person reading
their own sentence recognises it instantly, whatever frame it sits in; that
recognition is the whole feature.

Three binding consequences for whoever edits these strings later:

1. **`${label}` sits at the end of the sentence in all four locales.** This is
   not a style preference. A foreign-language phrase mid-clause collides with
   agreement, articles, and word order; at the end it can only be what it is.
   Any future template that moves it into the middle is wrong in the language it
   is written in *and* in the language it may carry.
2. **No quotation marks.** Quotes would claim the phrase is a sentence they
   wrote. It is a phrase extracted from one — close, but not the same claim, and
   Sky Echo is what exists for the real thing.
3. **Trailing punctuation is stripped before interpolation** (code-side): a
   label ending in `.` would otherwise produce `…sobre perder el trabajo..`.

---

## 6. Register rules for the card

- **Invitation, never interrogation.** The card may say there is room; it may
  never ask how they are, whether it is resolved, or what has changed. *"How are
  you feeling about it now?"* is a demand wearing a soft voice.
- **One thread, one card, and only if it is still open.** Never two labels,
  never a list, never "you've also been carrying…".
- **Never a summary of their week or their patterns.** The card knows one thing
  and says one thing.
- **Never bookkeeping.** No *we noticed*, *we remembered*, *Tides has been
  keeping track*, *based on your entries*. Nothing was kept; something was
  carried.
- **Never a count.** No dates, no day counts, no "the third time this month".
- **No urgency, no follow-up, no CTA.** The card does not ask them to write.
  If they want to, the composer is where it always is.
- **It must survive being wrong.** The thread may have closed weeks ago and the
  app has no way to know. Every line is conditional (*if it's still with you*)
  so that a closed thread reads as a door quietly offered and not taken — never
  as the app insisting on something that is over.

---

## 7. Worked examples

Real stored label, interpolated as-is.

**ES user, ES app** — label `perder el trabajo`, bucket `week`:

> *algo que llevabas contigo*
> Hace cosa de una semana, escribiste sobre perder el trabajo. Si sigue contigo,
> hoy hay sitio para eso.

**EN user, EN app** — label `being let go from work`, bucket `two-weeks`:

> *something you wrote about before*
> About two weeks ago, you wrote about being let go from work. This may still
> be on your mind today.

**PT-BR user, PT-BR app** — label `a mudança de cidade`, bucket `weeks`:

> *um tema que você escreveu antes*
> Faz algumas semanas, você escreveu sobre a mudança de cidade. Se esse tema ainda
> importa para você, ele tem lugar aqui.

**EN user, EN app, far edge of the window** — label `the move to Lisbon`, bucket
`month` (day 55):

> *something you wrote about before*
> Over a month ago, you wrote about the move to Lisbon. This may still be on
> your mind today.

**Mixed language — ES label, CA app** (the §5 case, rendered exactly as it would
ship):

> *alguna cosa que portaves amb tu*
> Fa cosa d’una setmana, vas escriure sobre perder el trabajo. Si encara hi és,
> avui hi ha lloc.

The seam holds because the label lands at the end and carries no grammar of its
own into the sentence.

---

## 8. What this needs from other owners

- **`designer`** — the card's composition inside the carousel, whether it is
  pressable, and where it sits in the anniversary > echo > thread precedence
  (plan §1.4 sets the order; the visual weight is the designer's).
- **`tides-fullstack`** — nine keys per locale (title, four leads, invite, two
  seam whispers, and the a11y hint if pressable); `${label}` interpolation through the existing
  `translator.ts` pipeline; trailing-punctuation strip before interpolation;
  premium/trial + `resurfacingEnabled` gating; one card per day maximum.
- **Translators-QA** — audit ES/CA/PT-BR for register (peninsular `tú`, central
  Catalan `tu`, BR `você`) and confirm no lead line reads as a question in its
  own language.
