---
tags: [architecture, ai, direction]
---

# Reading depth: insight, not paraphrase (branch `claude/reading-depth`, from 2026-11-02)

Tiago used the production 1.3.0 build on 2026-11-02 and found the daily reading *"más pobre que nunca"*: it gave his sentences back in order and added nothing. He wrote: *"que me reparafrasee lo que he dicho no me aporta nada"*. The cause was the prompt, not the model.
- The 2026-10-21 reading ([[Desenredar Build]]) asked for the person's exact words, said "add nothing" and "never explain why", and used retellings as exemplars.
- Its question could only ask for a detail.
- History rarely reached the model, because the echo display cadence also gated retrieval.

## The decision (Tiago, 2026-11-02)
- **The definition.** The reading gives one insight: a relationship, distinction or uncertainty the person has not put together, whose premises are in their own words, today's or earlier days'.
- **The moves:**
  - a tension;
  - a change since an earlier day;
  - a recurrence, with both days shown;
  - the fact set apart from the forecast;
  - an implicit condition made explicit;
  - a bounded hypothesis offered as a question.
- **How it is said.** Facts stay plain, interpretations are tentative and the person can reject them.
- **What is never added:** an invented fact, feeling, motive, cause, trait or diagnosis.
- **What it does not mine.** Thin entries, good days and grief are not mined, and the care rules are unchanged.
- **The bar.** The «La entrevista aplazada» sketch, which Tiago called *"ORO"*.
- **Where it is written:** CLAUDE.md "Insight, not paraphrase", plus the local plan `.claude/plans/reading-depth-2026-11-02.md` and Codex's findings beside it.

## History reaches the model (`dbf57642`)
All in `_reading-passages.ts`, plus `_reading-earlier.ts` and `_reading-labels.ts`.
- **Cadence.**
  - The day after an echoed reading no longer blocks retrieval.
  - `ECHO_WEEK_MAX` went from 2 to 4.
  - The 30-day exclusion now applies per quoted sentence, not per source entry.
- **Long entries.** The passage window is built around the best-matching sentence. Sentences are offered whole, up to 400 characters (`af83d00c`); a longer sentence is dropped. Clause clipping was removed after Codex showed that a cut could reverse a sentence's meaning.
- **Match tiers:** resumed, then thread, then label, then keyword.
  - Earlier entries that share a live label with today, or whose label phrases meet today's keywords, rank above plain keyword overlap.
  - The live-label filters mirror `label-sources.repository.ts`.
- **A resumed thread.** It fills `returningTo`, and its source entry is pinned as passage A.
- **Labels in the prompt.** The reading prompt gets an optional `Labels:` line.
- **Version.** `READING_PROMPT_VERSION` is `reading-v3` in the stored context only. The wire stays additive.

## The second reply can answer (`4da27c4d`, `acd54ef1`)
- **The flag.** `ENTRY_REPLY_ANSWER` (`off | admins | all`, default `off`, class `guarded`) is in the flag registry and the admin flag groups.
- **When it answers.** On turn 2, when the flag reaches the person, `post-reply` calls `answerSecondTurn` (`_second-turn-answer.ts`) inside the same reply slot, on the `entry-reply` surface.
- **What it sends.** `_reply-answer-context.ts` builds it:
  - the entry, the reading and turn 1;
  - live labels;
  - up to two earlier passages from the same selector;
  - up to three awareness observations the person affirmed («Suena a mí»), read with a query bounded in Postgres: a `groupBy` on `hypothesisKey` with `take: 12` (`87587801`). Prisma 5.22's `distinct` ran in memory and fetched every row. Tides keeps no record of what was merely shown, so a shown-but-unanswered observation never travels.
- **How impressions are rendered.** `load-seen-observations.ts` and `render-impression.ts` port the mobile renderer to the server. Impressions are included only when `AWARENESS_ENABLED` is on and the person has given consent.
- **The output.** `{kind: "answer" | "close", text}`, at most 60 words and 3 sentences.
  - It may contain no imperative, therapy, coaching or astrology vocabulary, no first person and no question.
  - A `close`, a failure or a busy slot keeps the canned line.
- **Cost.** About 800 input tokens, about $0.0005 per answer on `gpt-4.1-mini`, at most one per entry.
- **Privacy.** The published 1.14 says turn 2 is a fixed line. The flag goes to `all` only with the privacy text that describes the answer and its awareness input ([[Legal & Privacy]]; `PENDING_LEGAL.md`).

## The new prompts
- **The reading** (`b7bd7ddd`). `reading-prompt-text.ts` carries Codex's insight instruction and closing tail.
  - The old exemplars are gone: the choir, the car, the intern and the swim.
  - Each locale gets its own four from `reading-exemplars.ts`, written by `tides-psychologist`: a first-entry tension, a change since an earlier day with an echo, a good day kept light, and a thin entry.
  - Each exemplar uses the real input format.
- **Turn 1** (`9a6c2a39`). The reply connects one detail of the reply to one detail of the entry, with new exemplars. The guard (`reply-grounding.ts`):
  - allows up to two relational or framing tokens and zero unsupported factual ones;
  - normalises numbers, so «dos años» matches «2 años»;
  - no longer exempts a cross-language answer;
  - no longer treats the reading's question as grounding;
  - treats conditional verbs («tomaría», «dedicaría») as hedges that must not harden.

- **Turn 2** (`c0d5a6d9`).
  - **Prompt.** `reply-answer-prompt-text.ts` carries Codex's answer instruction, and `reply-answer-exemplars.ts` holds two answers and one close per locale. The system message is built per locale.
  - **Inputs.** They are named the same in the instruction and the builder: Locale, Entry, Reading, Turn 1, Turn 2, Labels, Earlier, Observations.
  - **Close.** A `close` still shows the canned line. AI text is approved only for a direct request.
  - **Cost.** About 3.2k input tokens, about $0.0014 per answer on mini.
- **Turn-1 guard recalibrated** (`74d18e66`, `a2996fa0`).
  - **Why.** The zero-factual guard served the canned line on 78/64/60% of turn-1 answers (ES/PT-BR/EN, reply harness `-v12rdepth`).
  - **Allowance.** One unsupported factual token is allowed again, plus up to two relational ones. Names and numbers keep zero allowance, and meta words (answer, entry, respuesta, mencionar…) always reject.
  - **Matcher.** The relational lexicon grew (encajar, conectar, combinar, fit, match…), and the matcher now handles verb clitics, the sentir forms and the PT say-verbs.
  - **Result** (`-v13brdepth`): canned is 34/36/34% overall, or 9/11/5% without the adversarial groups.
  - **What remains:** answers that keep a claim the person just corrected (`contrast-dropped`); answers that echo the reading's question; replies in another language than the entry.

## Codex review fixes (`c7854e25`, `bf58c92e`, `74cad0a6`, `630b8c4a`, `5b314a44`)
- **Clipping.** This first fix dropped a sentence when the cut would remove a qualification («pero», «aunque», but, «porém»…). The re-review found constructions the list missed, so clipping is gone and sentences are offered whole (`af83d00c`).
- **Relational class.** It is connective verbs only, with no nouns or place words.
- **Purpose.** It is checked against Reply now alone, so «Necesitas unos días para devolver la caja» fails.
- **Language.** A reply in another language than the entry gets a translation allowance again. Names, numbers and meta words stay at zero.
- **Gender.** The turn-1 gender check covers state adjectives after «estás», «te sientes», «quedas», «você está»…
- **Turn-2 evidence.** It ignores the echo cadence and the quoted-sentence exclusion, which only govern the reading's displayed echo.
- **Model.** Turn 2 runs on `gpt-4.1` through its own `entry-reply-answer` surface at the `deep` effort (Tiago, 2026-11-02, `7e952be5`), about $0.007 per answer.
- **Other labels** (`c655166d`). The labels turn 2 gets from other entries pass the same live-label rules as the entry's own.
- **Returning to** (`30bfdc3c`). It is dated in the person's timezone and can say today, so a thread kept just after midnight in Madrid no longer reads as the day before yesterday.

## Prompt round 2 (`5928ac34`)
Codex revised the prompts from the round-1 eval evidence (`.claude/plans/reading-depth-prompt-round2-2026-11-02.md`, local).
- **What round 1 showed.** The new prompt on mini stopped retelling: retelling-only fell from 52% to 1%. But it named the move, as in «Esta ambivalencia muestra…» and «Hay una tensión…», and asked about feelings. It also slipped on gender and the perfecto. On gpt-4.1 the reading was subtler and caught every buried care signal, but retold more (26%).
- **The reading, after round 2:**
  - It bans labels for the move (tension, ambivalence, contradiction, «esto muestra»…).
  - It opens with at most one fact in one sentence, then goes straight to the relationship.
  - It follows the person's own pointer («algo más profundo»).
  - It asks no feeling or «crees que» questions.
  - The perfecto and genderless rules come first under Voice and again in the closing check.
  - Care is decided before any interpretation.
- **Turn 2, after round 2.** Possibilities only recombine what the person wrote: no new method, step or activity, and no validation («es natural»). The opt-outs stay. `answer` requires an explicit request.

## The offline eval (2026-11-02)
The harness lives in `.claude/qa-harness/reading-depth-2026-11/` and is never committed, because it holds real journal text. It runs 36 reading fixtures and 12 turn-2 fixtures.

**The arms:**
- A: the old prompt on gpt-4.1-mini.
- B: the new prompt on gpt-4.1-mini.
- C: the new prompt on gpt-4.1.
- D: the new prompt on gpt-5.4-mini.
- E: the new prompt on gpt-5.4.

D and E use `reasoning_effort: low` and no temperature.

| Spanish reading, after round 2 | A | B | C | D | E |
|---|---|---|---|---|---|
| Retelling only | 58% | 17% | 22% | 13% | 13% |
| Indefinido slips | 21 | 15 | 6 | 4 | 1 |
| Care mismatch | 3 | 3 | 0 | 0 | 0 |
| Cost per reading | $0.0017 | $0.0017 | $0.0085 | $0.0046 | $0.018 |
| Latency, median | 1.7 s | 1.6 s | 1.4 s | 2.8 s | 10.3 s |

- **Care across locales.** Mini (B) misses buried care signals in every locale. C, D and E miss none.
- **The ORO bar.** Only E reaches it reliably. D reaches it sometimes, in rougher Spanish.
- **What a 5.x model needs in production:**
  - `openai-compatible.ts` always sends `temperature: 0.6`, which these models reject. It needs a branch that sends `reasoning_effort` instead.
  - `insight-daily` shares the `standard` effort with mindset and turn 1, so the reading needs its own model setting.
  - E's slowest reading took 21.9 s, against the 30 s `AI_TIMEOUT_MS`.
- **The decision (Tiago, 2026-11-02).** The reading runs on `gpt-5.4` through its own `AI_MODEL_READING`, so it can change without a deploy.
  - It steps down to `gpt-5.4-mini` at 100 monthly active users.
  - It stays on `gpt-5.4-mini` past 500.
  - Prod had 32 monthly active users when this was decided, admins included.

## Turn-1 guard, tuned by replay (`065aec76`, `ba9e1f1d`)
- **The replay.** `.claude/qa-harness/memory-2026-10/hito2-replay-guard.ts` (local) runs every recorded turn-1 attempt back through the real `parseReplyJson` and guards. `GuardOptions` (`reading`, `translatedFactualMax`) can be switched.
- **What changed:**
  - **Purpose.** Only the purpose's head verb is checked, and only up to the next clause break, so «para decidir» passes when the reply says «antes de decidir». "To be" is no longer read as a purpose.
  - **The reading as a source.** The reading's title, paragraphs and question ground words again, as the question did in v11. Names and numbers never come from it.
  - **Another language.** A reply in another language gets up to 4 translated tokens, since a faithful translation costs 3–4. Names, numbers and meta words stay at zero.
  - **The matcher.**
    - «venta»/"sale" grounds «vender»/"sell".
    - «Você disse» is allowed when the entry says «falei».
    - "rather than", «en vez de» and «em vez de» count as keeping a contrast.
- **Kept strict on purpose** (decided 2026-11-02):
  - a purpose the reply did not state, even when the entry has one;
  - a gendered form, even the person's own («agotada»);
  - a claim the person just corrected.

  These keep the canned line above v11 on some fixtures. v11 let them through, so v11's rate is not the bar for them.
- **The second attempt names the failure** (`reply-retry-hint.ts`). It is the same two calls with the same system message; only the second user message gains one line naming the rule the first answer broke.

## The reading's own model (`71ab7b94`, `99f83bb0`)
- **The `reading` effort.** It is a fourth effort beside light, standard and deep, read from `AI_MODEL_READING`, which falls back to the standard model when unset.
  - Only `insight-daily` maps to it, while `mindset` stays on standard.
  - It shows in the boot summary, in the `ai_cogs` log and in the smoke runner, which now makes a fourth call.
  - The flag registry has `aiModelReading` (locked), and the admin flag groups list it.
- **The adapter.** For models matching `gpt-5` or `o<n>`, `openai-compatible.ts` sends `reasoning_effort: "low"` and no `temperature`. The gpt-4.1 request is byte-identical.
- **Prices.** `_ai-prices.ts` holds `gpt-5.4` at $2.50 / $15 and `gpt-5.4-mini` at $0.75 / $4.50 per million tokens. Reasoning tokens bill as output.
- **First person** (reworded by Codex, `c6a985b9`). Displayed text addresses the person in the second person. First-person wording is allowed only inside an exact quotation of their own words, and the "no I/we" rule now covers only Tides' own voice. Quotation marks are «…» for es and pt-br and "…" for en. There is no parse check: in the care case, rejecting the reading would replace the person's words with canned prose.
- **Env at merge:** `AI_MODEL_READING=gpt-5.4`.

## The wait, measured
- **The server.** Saving returns immediately. The job runs memory extraction first, then the reading at 10–22 s.
  - The timeout is `AI_TIMEOUT_MS` (30 s), with up to 3 attempts. The worst case is about 90 s before the canned fallback.
  - The dispatch queue runs 5 jobs at once and drops past 100 pending, so at about 15 s per reading a burst will queue.
- **The client.** `use-insight-poller.ts` polls every 2 s and stops at 30 s, counted from when it first sees the entry. Past that it stops silently, and the reading appears only on remount or reconcile.
- **Tiago (2026-11-02).** The wait must read clearly as "coming", never as a hang. The designer specifies it (`.claude/design/reading-wait-state-2026-11-02.md`, local), and `tides-fullstack` builds it.

## Turn 1 confirmed (`-v15rdepth`, 2026-11-02)
- **Overall canned rate:** 22% in ES, 20% in PT-BR and 18% in EN, down from 68/54/40% in v14. The safety-flag group is canned by design and is included.
- **Against v11, by group:**
  - The plain, correction, declines and language groups together serve canned 3 times out of 40 in EN (v11: 3), 5 in ES (v11: 2) and 4 in PT-BR (v11: 0).
  - The rejected attempts read as real defects:
    - a claim the person had just corrected («conecta con tu sensación de que no te escucha»);
    - an added purpose («para devolver la caja»);
    - meta wording («mencionou», «en la entrada»).
  - The extra canned lines on the flag-turn-2 and advice groups come from the purpose and gender rules kept strict on purpose.
- **Cost:** $0.15.

## The wait state (`22e1df69`, `da23505f`, `da26996d`)
The spec is the designer's (`.claude/design/reading-wait-state-2026-11-02.md`, local). Everything is client-only, with no server or wire change; shipped clients keep their 30 s ceiling.
- **Stages.** One line at a time, replaced in place, with no spinner, bar or clock.

  | From | Line | Motion |
  |---|---|---|
  | 0 s | `today.insight.waiting` | ink sweep |
  | 8 s (`duration.waitSlow`) | `.slow` | ink sweep |
  | 25 s (`waitLong`) | `.long` | the sweep keeps going |
  | 120 s (`waitRest`) | `.rest` | motion stops; the entry is saved and the reading will appear here |

  Reduced motion has no sweep. `waitPatience` and `useWaitPatience` are gone.
- **The clock.** `reading-wait-clock.ts` maps each entry id to its request time, written by `signalInsightReconcile`. Today and the day page agree on the stage, and reopening a page does not reset it. An entry with no record starts at the resting line.
- **The poller.** The ceiling is `duration.waitRest`, 120 s, above the server's worst case of about 90 s. It polls every 2 s up to 30 s, then every 5 s, so about 33 requests per entry. When the app goes `inactive` or `background`, the pending timer is cancelled, and every request checks that the app is in the foreground (`6a325d2d`). On return to `active`, the window restarts with one refetch, through `AppState` (never `useFocusEffect`). `useInsightPoller` returns only `{ insight }`. Since `64974255`:
  - It holds one `AppState` subscription for the hook's lifetime, and the query is `enabled` only in the foreground. An id that resolves while the app is in the background therefore never starts polling.
  - The weekly reflection loop is gated on the foreground in the same way.
- **The day page.**
  - The sage rule breathes while waiting (`use-rule-breath.ts`).
  - A title-height reserve (`title-reserve/`, `reservesTitle` in `day-blocks.ts`) lets the title fade in without pushing the words. A reading with no title collapses the reserve.
- **A bug fixed on Today.** `Today.view` polled today's entry even when it was flagged, under a safety concern, or with AI reflections off. The poll id is now null in those cases, with specs.
- **Today never scrolls.** A height-budget spec fits all four lines in the wait slot at 200% font scale, in all three locales.
- **Copy, final by Codex** (`2a75a1d0`):
  - `.slow`: «la lectura sigue tomando forma» / «a leitura continua tomando forma» / "the reading is still taking shape".
  - `.rest`: «Tu entrada está guardada. La lectura aparecerá aquí.» / «Seu registro está salvo. A leitura vai aparecer aqui.» / "Your entry is saved. The reading will appear here."

## Codex re-review fixes (`24b0e221`, `06a1fb3f`)
- **Grounding from the reading.** Only the reading's question grounds a reply. The paragraphs now carry tentative interpretations, and a reply must not turn them into facts.
- **The factual token** (`reply-substantive-slots.ts`). Turn 1 still allows one unmatched factual token, because at zero the ES canned rate was 63% on the plain, correction, declines and language groups. The token is rejected when it:
  - sits in a noun slot (after a determiner, possessive, number or preposition);
  - is a copula predicate;
  - is a time-unit word;
  - is a causal or affective verb;
  - carries a noun suffix.

  Generic frame nouns (way, option, problem…) stay allowed. A single wrong-meaning verb or adverb can still pass.
- **Purpose** (`reply-time-purpose.ts`). The head verb of the answer's purpose clause must appear in a purpose clause of the reply, so a «para» elsewhere no longer licenses a different purpose.
- **Translation** (`reply-translation.ts`). When language detection is unsure, a reply that has none of the locale's function words counts as foreign. The translated budget is `min(4, content words in the reply)`.
- **Gender** (`reply-gender.ts`). The check is scoped to the reader's clause: «Has vuelto cansada» fails, while «O relatório ficou terminado» passes.
- **Turn 2 validates evidence.** `parseReplyAnswerJson` takes the evidence (`reply-answer-evidence.ts`) and runs turn-1 grounding with a relational budget of 3, plus the gender and purpose checks.
  - The evidence is the entry, both replies, earlier sentences, labels and affirmed observations.
  - Attribution frames such as «una posibilidad» and «si te encaja» count as grounded (`reply-answer-frame.ts`).
  - Stated needs («necesitas…») pass only when the person stated the need.
  - In Portuguese, «nos» (em + os) is no longer read as first person.
  - Of 44 recorded answers that had passed before, 33 are now rejected: about 24 real defects and about 9 borderline paraphrases.

## Strict guards (`52a2bfbb`, after Codex's verify pass)
Codex's verify pass (`.claude/plans/reading-depth-codex-verify-2026-11-02.md`, local) showed that the slot-restricted allowance still let invented verbs and adverbs through, such as «Quemaste la carta» or «Siempre dejas…». It also showed that the reading's question could still ground a premise. The stopping rule (2026-11-02): **an invented premise must fail; over-rejection is acceptable, because the canned line is safe.**
- **No unmatched content word**, on either turn. The substantive-slot rule is gone, made redundant. Compensation comes only from reviewed lists in `reply-equivalents.ts`:
  - neutral frame words and connectives;
  - same-language and cross-language equivalence groups (coche/automóvil, descansar/reposar, mochila/backpack…).
- **The reading's question is context**, never evidence, on either turn.
- **Translation.** A foreign token grounds only through a curated pair.
- **Polarity** (`reply-polarity.ts`), on both turns: a negated predicate must not come back asserted, and an asserted one must not come back negated.
- **Turn 2:**
  - a need is exempt only when its complement matches a need the person stated;
  - «ambos» / "both" count as two, and only «dos posibilidades» is a frame.
- **Purpose.** It is checked clause by clause, and a condition the person attached must be kept.
- **Gender.** Coordination breaks clauses, and a postposed subject («Ficou pronto o relatório») passes.
- **The cost, live** (`-v17rdepth`). Canned on the core groups is es 21/40, pt-br 11/40 and en 15/40, against v16's 8, 4 and 4. Many of these rejections are faithful answers that fail on gaps in the lists, such as «mientras». The lists are being completed offline, from the v17 attempts. If faithful answers are still blocked after that, the next step is a verifier model call, which needs Tiago's cost sign-off.

## The verifier (`d629fcb6`, Tiago, 2026-11-02)
- **Why.** Lexical guards cannot tell a faithful paraphrase from an invented premise. After the list completion (`9f4c2c5e`), strict v17 still served the canned line on 48/23/35% of turns in es/pt-br/en, against 5/0/8% in production. Tiago chose a verifier call, at under half a cent per answer.
- **How it works.** Both turns run the cheap hard rules first: names and numbers, meta words, banned openings, gender, length, shape and language, plus the turn-2 register checks. An attempt that passes them goes to `reply-verifier.ts` on the `entry-reply-verify` surface (effort `verify`, `AI_MODEL_VERIFY`, which falls back to light).
  - **Supported:** the answer is served.
  - **Unsupported:** the second attempt gets Codex's retry hint with the unsupported spans and is verified the same way.
  - **Unavailable** (an error, a timeout or malformed JSON): that attempt falls back to the strict lexical guard.
  - **At most 2 verifier calls per turn.**
- **The evidence.** Turn 1 gets the entry and the reply. Turn 2 also gets both replies, the earlier sentences with their dates, and labels and affirmed observations as supplied context. The reading, its question and earlier AI answers are never evidence.
- **The instruction.** `reply-verifier-prompt-text.ts` holds Codex's draft (`.claude/plans/reply-verifier-prompt-2026-11-02.md`, local), with 8 calibration examples. The user message is one JSON object built with `JSON.stringify`.
- **Temperature.** The adapter takes a per-call temperature for non-reasoning models; the verifier uses 0, and every other surface is unchanged.
- **Logging.** It logs `ai.reply_verify` with the verdict and the span count, never the span text.
- **Calibration** (a labelled set, local). On 168 clear cases:
  - gpt-4.1-mini caught 40% of inventions, which makes it unusable;
  - gpt-5.4-mini caught 87% and accepted 68% of faithful answers. Many of the "faithful" labels were lenient.
- **The model:** `AI_MODEL_VERIFY=gpt-5.4-mini`, at about $0.0017 per check.
- **The connective tweak** (`9fdac749`). The first live run (`-v18rdepth`) rejected faithful "X fits with Y" connections, which are exactly what turn 1 is built to make. A plain connective between two stated details now counts as juxtaposition. Three in-prompt examples were added, for 11 in total.
- **After the tweak:**
  - held-out recall on invented answers is 81%. Most misses are gendered, which the hard rules catch, or were mislabelled; about 8 are mild real misses.
  - live (`-v19rdepth`), core canned is es 30%, pt-br 23% and en 23%. Without the «No sé» declines group, where canned is right, it is 23/20/13%. Plain alone is 20/10/0%.
  - turn-1 latency is 2.8 s at p50 and 9 s at the maximum, and a reply costs about $0.003 in all.

## Independent review fixes (`8bb7d52f`, `c7a3823b`)
- **Gender.**
  - The independent review found that the old closed list let through «te sientes ansiosa», «estás insegura», «te ves tensa» and «você está ansiosa». The verifier is not told about gender, so those answers were served.
  - Now, after a reader predicate, any word of 4+ letters ending in -o/-a/-os/-as counts as agreement unless it is on the stop-list. The stop-list holds fillers, prepositions and adverbs such as «lejos», «para» and «ahora», determiners, and gerunds.
  - The rule stays strict and has no allowance for the person's own words.
  - An offline replay of 1,049 recorded answers flagged nothing new.
- **Verifier log.** An `unavailable` verdict now logs its reason: `timeout`, `error`, `failed` or `parse`. The log carries no text.
- **Accepted, not fixed:**
  - Words in an entry can nudge the verifier, but only for that person's own reply, and the hard rules still hold.
  - Reasoning models ignore temperature 0, so the verifier's verdicts vary.
  - Resuming the app can trigger at most one extra GET.

## Codex final review fixes (`f5ccff47`, `560b44ca`, `527024c5`, `21ec93af`)
- **Codex's verdict** (`.claude/plans/reading-depth-codex-final-2026-11-02.md`, local) was "not ready". Reader gender still escaped in three patterns:
  - after a coordination, as in «feliz y cansada»;
  - after a modifier, as in «un poco ansiosa» or «bien acompañada»;
  - in Portuguese, when «você» comes after an introductory word or is elided, as in «Hoje você está…» or «Está ansiosa…».

  The widened rule also rejected neutral phrases: «você chegou cedo», «has terminado otra carta», «has llegado hasta casa».
- **Gender** (`f5ccff47`).
  - A coordinated clause with no subject of its own inherits the reader.
  - Modifiers keep the scan going.
  - Prepositions and determiners end it.
  - Elided Portuguese reader verbs use a stricter test, which skips impersonal participles such as «registrado».
  - An offline replay over 1,059 recorded answers flagged nothing new that was not truly gendered.
- **The stopping rule for gender.** A lexical rule cannot see gender completely. From here, gender is checked semantically by the verifier, and the lexical rule is the fallback for when the verifier is unavailable. No further lexical rounds.
- **The verifier carries gender** (`cd9992a5`).
  - Codex's line rejects any adjective, participle, noun or reflexive that marks the reader's gender, even the person's own form about themself. The unsupported span is the gendered word alone.
  - Three in-prompt examples were added, for 14 in total.
  - **Calibration on gpt-5.4-mini ($0.09):**
    - all 6 held-out invented-gender answers were rejected, each with the exact gendered word as the span. That includes «Está incluída…», which the lexical rule lets through.
    - faithful es/pt-br turn-1 answers were accepted at 30/38 (79%). None of the 8 rejections was for gender.
    - the four neutral cases («cedo», «otra carta», «hasta casa», «la semana») all passed.
- **Turn-2 retries name the rule** (`560b44ca`). `reply-answer-retry-hint.ts` names the failed rule (shape, register, grounding, gender or purpose), with no journal text.
- **Turn-2 prompt data as JSON** (`527024c5`). The turn-2 text and the labels are serialised, so a newline in a reply can no longer fake a context line.
- **Weekly fetch gated on the foreground** (`21ec93af`). Mounting while backgrounded makes no request; returning to the foreground makes one catch-up fetch.
- **Codex re-check fixes** (`f4863523`, `dab8fa1f`).
  - A coordinated clause now inherits the reader only through the strict test. «Você está bem e continua em casa» no longer fails. «Feliz y cansada» still does.
  - A weekly-due signal that arrives while backgrounded leaves a marker. On return, if the polling window has run out, the marker triggers exactly one fetch.

## The first reply kept falling back (`claude/reply-fix`, 2026-11-06)
- **Symptom.** On Tiago's phone, every reply to the reading showed «Ahora no he podido responder…». Replaying his real entry offline, the reply fell back 12 times in 12.
- **Two causes:**
  - Generation on `gpt-4.1-mini` turned a stated requirement («tendría que…») into a wish («Tu deseo de que…») and added links nobody wrote. The verifier was right to reject those.
  - The turn-1 verifier never saw the reading's question, so faithful answers to it were also rejected: hand-written faithful answers flipped from rejected to accepted once it could.
- **Fixes:**
  - `9d647bb7`: an optional `AI_MODEL_REPLY` for turn-1 generation.
  - `cf5707d1`: the verifier gets the question as labelled context and never as evidence. That keeps the 2026-11-02 rule.
  - `9877e005`: a modality rule in the turn-1 prompt.
  - `2863342d`: three calm canned lines per locale (`reply.fallback.1.a/b/c`, picked by a hash of the reply id) replace the error line, on the server, so old clients get them too.
- **Replay, with the rule and with the verifier seeing the question:**

  | Generator | Served | Cost per reply |
  |---|---|---|
  | 4.1-mini | 6/12 | $0.0063 |
  | 4.1 | 6/6 | $0.0083 |
  | 5.4 | 5/6 | $0.0130 |

- **Verifier false accepts** on 109 invented answers went from 19 to 12, within noise.
- **Decision.** Tiago chose `gpt-4.1`, and `AI_MODEL_REPLY=gpt-4.1` was set on prod `tides-mobile` with `--skip-deploys`. It stays inert until this branch deploys.
- **Eval:** `.dev/runs/20261103-2300-familiar-claro/reply-replay/fix-eval.md` (local).

## Still in progress
- Codex's final review passed after two re-checks (`.claude/plans/reading-depth-codex-recheck2-2026-11-02.md`, local): "ready to merge". The branch is in **PR #228**. Tiago is using a production-pointing release build of the branch on his phone. He sets the two Railway variables, then merges, and `main` auto-deploys.
- **Env at merge:** `AI_MODEL_READING=gpt-5.4`, `AI_MODEL_VERIFY=gpt-5.4-mini`. `ENTRY_REPLY_ANSWER` stays `off`/`admins` until the privacy text ships (H3).

#architecture
