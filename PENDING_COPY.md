# Pending copy

Reviewed in full by Codex on 2026-10-31, under Tiago’s delegated copy ownership. Final lines below are ordered **ES / PT-BR / EN**. An unchanged line is a final approval, not an outstanding native-review request. Keys, locale parity and `${var}` interpolation are preserved. Copy choices serve Pillar I (the person’s pace and clear choices) and Pillar III (warm, plain language). Existing Tiago decisions and resolved entries remain recorded as they were.

## Design audit build (2026-11-13, branch `claude/design-audit`)

Open. Found while building DS v9 and copy pass 2. None blocks the release.

| Where | What ships now | What it should be |
|---|---|---|
| Echoes contact card sentence (the sky-line catalog it reads; `contact-card-width-budget.spec.ts`) | A known finding, recounted under DS v9: 69 of 244 catalog lines run past `CONTACT_BODY_MAX_LINES` (5) at 1.6× on a 320 dp screen. At ordinary size all fit in 4. | Shorter catalog lines in three locales, never a smaller `contactBody` or a wider clamp. Owner: `tides-astrologer` and `tides-psychologist`. |
| Moon caption (`MOON_CAPTION_MAX_LINES`) | The guard was raised from 5 to 6 lines, because Capricorn in EN needs 6 at 1.6×. | The Capricorn caption shortened, then the guard back to 5. |
| You page essay opener (`sizes.you.essay.openerLines`) | Raised from 3 to 4 lines for the 13 px floor. | Resolved (Fable, 2026-11-13): the designer accepts 4 lines as final. |
| `paywall.stanza.1` (dormant) | "Daily sky readings". | Reconciled with the real cadence before Tides+ reactivation, with the trial strings checked against `TRIAL_DAYS` (Codex note, copy pass 2). |
| `voice.overflow` (ES / PT-BR / EN) | No longer shown. A dictation that runs past the page now goes into the page whole, and the page's own `entry.note.over-limit` line says it does not fit, so the voice line would repeat it. The key stays in all three locales. | Remove the key, or keep it for a later use. A copy decision; no code waits on it. |
| Echoes notification copy | The Echoes trigger is generic, so one line covers both a new reading and the weekly letter. | "A new reading" and "Your weekly letter" only if the existing event routing can tell them apart; never a new notification stream (Codex note, copy pass 2). |

## Day page back label (2026-11-04, branch `claude/familiar-claro`)

Open. Draft for Codex review: PT-BR and EN are drafts; the ES line follows the plan.

| Key | Draft ES / PT-BR / EN | Status |
|---|---|---|
| `day.back.a11y` | Volver al Diario / Voltar ao Diário / Back to Diary | Resolved (Codex 2026-11-09): final copy applied. |

## Reading title is a cut fragment (2026-11-03, device pass against Tellself)

Open. Seen on Tiago's phone (Tides 1.3.0, admin reading): the reading title on Hoy and on the day page is a lowercase fragment lifted from the person's text ("no pudiera marchar del trabajo"), and the reading's question quotes the same fragment. What ships now: the model's title as written. What it should be: a 2–5 word noun phrase in sentence case that names the day's matter in the person's own words, never a cut fragment. Same call, no added cost. Owner: the reading prompt (`tides-psychologist` for the rule, `tides-fullstack` for the prompt), checked in the reading-depth eval before it changes. Source: `.claude/plans/plan-visual-tellself-2026-11-03.md` §2.

## Reading wait state (2026-11-02, branch `claude/reading-depth`)

Resolved (Codex, 2026-11-02): both new keys are final and applied. The first three wait lines already existed.

| Key | Superseded draft ES / PT-BR / EN | Status |
|---|---|---|
| `today.insight.waiting.slow` | se está escribiendo despacio / está sendo escrita devagar / it's being written slowly | Resolved (Codex, 2026-11-02): final copy la lectura sigue tomando forma / a leitura continua tomando forma / the reading is still taking shape. Shows from 8 s of waiting; no urgency, no promise of an end. |
| `today.insight.waiting.rest` | Tu entrada está guardada. La lectura estará aquí cuando llegue. / Seu registro foi guardado. A leitura estará aqui quando chegar. / Your entry is saved. The reading will be here when it arrives. | Resolved (Codex, 2026-11-02): final copy Tu entrada está guardada. La lectura aparecerá aquí. / Seu registro está salvo. A leitura vai aparecer aqui. / Your entry is saved. The reading will appear here. Shows once the poll ceiling (120 s) passes; a full sentence, like `today.insight.off`. |

## Hito 2 design review sub-lines (2026-10-29)

Resolved (Codex, 2026-10-31): PT-BR and EN reviewed; the approved ES board lines are retained. The thread line describes something left open without assigning fault.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `day.labels.sub` | Toca una etiqueta para ver los otros días que hablan de eso. / Um toque numa etiqueta mostra outros dias que falam disso. / A tap on a label shows other days about the same thing. | Resolved (Codex, 2026-10-31): final copy above. |
| `day.thread.sub` | Algo que dejaste a medias en este día. / Algo que ficou em aberto naquele dia. / Something that was still open that day. | Resolved (Codex, 2026-10-31): final copy above. |

## Onboarding A.1–A.11 (`9eccba6b`, branch `claude/desenredar`)

- `onboarding.ai-permission.body` only gained a paragraph break; its words are unchanged on purpose (legal disclosure).

Resolved (Codex, 2026-10-31): the AI-permission disclosure remains unchanged; the notification-consent wording is final in the notification section below.

## Drafts kept on background (device pass, 2026-10-25)

Resolved (Codex, 2026-10-31): the C.9 question was already decided on 2026-10-27. `entry.compose.draft` remains neutral about whether the person left deliberately or Android closed the app: Lo que has escrito sigue aquí. / O que você escreveu continua aqui. / What you wrote is still here.

## Hito 1 QA linguistic pass (2026-10-25, `5d88b9ca`)

Resolved (Codex, 2026-10-31): the suggested polish of `day.saved` and the four dial hints is closed by retaining Tiago’s 2026-10-26 decisions. The Diario rename does not reopen those decisions in this pass; no tab name or interpolation is reintroduced.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `day.saved` | Queda guardado. / Guardado. / Saved. | Resolved (Codex, 2026-10-31): final copy above. |
| `today.dial.hint-chosen` | mantén pulsado el círculo para seguir / segure o orbe para continuar / hold the orb to go on | Resolved (Codex, 2026-10-31): final copy above. |
| `entry.step0.dial-hint-chosen` | mantén pulsado el círculo para seguir / segure o orbe para continuar / hold the orb to go on | Resolved (Codex, 2026-10-31): final copy above. |
| `today.dial.hint-holding` | mantén pulsado… / continue segurando… / keep holding… | Resolved (Codex, 2026-10-31): final copy above. |
| `entry.step0.dial-hint-holding` | mantén pulsado… / continue segurando… / keep holding… | Resolved (Codex, 2026-10-31): final copy above. |

Resolved (Codex, 2026-10-31): onboarding and Settings now use the same names for each notification switch; see the final notification section. The obsolete `TODO(copy)` ownership comments are removed; EN has been reviewed in this pass.

## Decided by Tiago (2026-10-26)

- `day.saved` now ships a short line with no tab name until the Viaje → Diario rename lands: ES «Queda guardado.», EN "Saved.", PT-BR «Guardado.». The `${journal}` interpolation and the tab-name argument at the day page are gone; when the tab is renamed the line can take a name again. The psychologist may still polish the words.
- The dial hints now say the hold goes on, not that it saves. `today.dial.hint-chosen` / `entry.step0.dial-hint-chosen` ship ES «mantén pulsado el círculo para seguir», EN "hold the orb to go on", PT-BR «mantenha o orbe pressionado para continuar»; `today.dial.hint-holding` / `entry.step0.dial-hint-holding` ship ES «mantén pulsado…», EN "keep holding…", PT-BR «continue segurando…». The same keys serve the onboarding dial, the edit dial and the dream dial. `tides-psychologist` and the translators may still polish them; `day-saved-and-dial-hold.spec.ts` keeps the saved line free of a tab name and the hold hints free of "save".

## A day kept with no mood (Hito 1 wave 4, W4.3, 2026-10-26)

Resolved (Codex, 2026-10-31): `journey.special.anniversary.fallback` and `journey.special.anniversary.fallback-no-sky` both still exist. No new fallback or key is needed: a day with neither mood nor words is excluded by `findAnniversary`. The no-empty-day-fallback decision was already settled on 2026-10-27. Existing mood-bearing fallback lines are retained.

## The canned reading for a day kept with no mood (server, W4.3, 2026-10-26)

Resolved (Codex, 2026-10-31): the existing `moodLessFallback` copy is final in all three locales. It preserves the person’s words without inventing a feeling, degree or interpretation. No server change or AI call is needed.

| Locale | Final title | Final body |
|---|---|---|
| ES | Con tus palabras. | Lo que has escrito hoy se queda aquí, tal como lo has dejado. |
| PT-BR | Com suas palavras. | O que você escreveu hoje fica aqui, do jeito que você deixou. |
| EN | In your own words | What you wrote today stays here, just as you left it. |

## Daily reading prompt and spec (reading fixes, 2026-10-26, `873f3c07` … `f34a88f7`)

No prompt, model, harness fixture or reading specification is changed in this pass. The remaining decisions need output evidence from the same multilingual sample set; each is parked below with the measure owed.

- **New prompt lines / locale voice review — needs a harness run (AI cost): parked.** Measure language leaks, grammatical-gender invention, number of returned strands, repeated openings, ES tense for today and meta-connection sentences in ES/PT-BR/EN.
- **Size buckets / spec §1.2 — needs a harness run (AI cost): parked.** Compare the 20- and 35-word boundaries against the short-entry word/paragraph caps and count misclassified fixtures (the last run had three mismatches at 35 words); then reconcile the specification and fixtures together.
- **Echo rate / spec §4.3 — needs a harness run (AI cost): parked.** Measure echoed written days against the 10–35% gate, scripted-thread recall and bland-day false connections; use personas with enough genuine continuations before changing the floor.
- **2026-10-21 fixture/spec corrections — needs a harness run (AI cost): parked.** Audit short-fixture word counts, own-word versus invented-language hits (PT-11 / ES-11), day-7 temporal-label overlap and day-after versus consecutive-reading denominators on the same samples.
- **Hand reading of days 1–10 and 36–45 — needs a harness run (AI cost): parked.** Read those ranges per locale from the next repetition run for fidelity, specificity, tone and unsupported interpretation; this pass does not claim that sample review happened.
- **Repeated question openings — needs a harness run (AI cost): parked.** Measure the share with identical first three words (previously 46–51%, gate ≤15%), separating grammatical prefixes from substantive repetition.
- **Long-entry retelling / excess strands — needs a harness run (AI cost): parked.** Measure content-word overlap (previously ES/PT/EN 41/52/45%, references about 25%) and returned strand counts (previously 5–9) against the one-or-two-strand rule.
- **ES tense for today — needs a harness run (AI cost): parked.** Count indefinido versus pretérito perfecto for same-day events (previously 23–33 of 38 days used the indefinido), while distinguishing earlier events the person actually described.
- **Bland titles — needs a harness run (AI cost): parked.** Count generic «Un día» / «Um dia» titles on bland fixtures and judge their fidelity alongside the reading.
- **Gender / R7 / spec §3.6 contradiction — needs a harness run (AI cost): parked.** Separate invented gender from faithful return of the person’s own gendered words and compare both policies on the same ES/PT-BR samples; no prompt or spec rule is changed here.

The previous run’s recorded passes (zero language leaks, zero meta-connection lines, continuations in every locale and no bland-day connections) remain historical results, not new gates passed today.

## Codex copy pass (2026-10-27) — decided

Decided 2026-10-27 (delegated by Tiago, Codex + Fable): C.9 neutral line on `entry.compose.draft`; new-insight cadence names Ecos and the shared two-a-week cap; `day.read-mine` «Leer lo que has escrito» (it shows only right after composing, `day-page.tsx:136`); no anniversary fallback for empty days.

## Reply prompt board lines (Hito 2, Codex P2 v2, 2026-10-27)

The bounded reply's turn-2 register example is now per locale (`REPLY_BOARD_LINE` in `apps/server/src/services/ai/reply/build-reply-prompt.ts`); before, the Spanish line reached every locale and the model copied «Queda escrito.» into PT and EN replies.

| Locale | Ships now | Note |
|---|---|---|
| ES | Entonces es Marta, y antes de la reunión. Queda escrito. | unchanged |
| PT-BR | Então é a Marta, e antes da reunião. Fica registrado. | Decided 2026-10-27: keep «Fica registrado.» (Codex proposed «Fica escrito.»; «Fica registrado.» is what the model wrote on its own in the harness and reads as the natural phrase) |
| EN | So it's Marta, and before the meeting. It's written down. | Codex's line; "Noted." is the shorter alternative if the psychologist prefers it |

Resolved (Codex, 2026-10-31): the EN “Noted.” alternative is obsolete: bounded reply v3 already chose the fixed `reply.close.2` line in every locale. The board example is historical and the prompt remains unchanged.

## Bounded reply v3 (Tiago, 2026-10-27)

Turn 2 is now a fixed line, `reply.close.2`: ES «Queda escrito.», PT-BR «Fica registrado.», EN "It's written down." (Codex's first choices; alternatives «Queda aquí por escrito.» / «Fica escrito aqui.» / "It's here in writing."). This supersedes the board-line table above, which only reached the model.

The turn-1 prompt exemplars are Codex's, except the first one per locale, where Codex fronted the object to dodge the banned openings («A Nuria quizá le escribas por las llaves.», «O atlas você acha que vai devolver pra Débora.», "On Thursday, you think you'll go back…"). The prompt now uses plain word order: «Crees que le escribirás a Nuria por las llaves.», «Você acha que vai devolver o atlas pra Débora.», "You think you'll go back to the pottery studio on Thursday." The fronted order would have taught the model that syntax. Decided 2026-10-27: keep the plain order. The psychologist may polish either.

Resolved (Codex, 2026-10-31): no further polish is owed for the decided closing lines or plain-order examples. The alternatives remain historical; `reply.close.2` stays Queda escrito. / Fica registrado. / It's written down.

## Hito 2 UI strings (M10, 2026-10-27)

Resolved (Codex, 2026-10-31): all 48 existing keys from the Hito 2 board and all 15 `label.theme.*` names are reviewed in ES/PT-BR/EN. The approved board wording, contraction behavior and `chip: false` exclusions are retained. Conventional action names and accessibility result hints describe the control; they do not pressure the person. Final values are listed below.

- Resolved (designer + Codex, 2026-10-27): `day.reply.more`, `reply.compose.send.2`, `reply.compose.placeholder`, `reply.fallback.1` and `entry.compose.discard.a11y` are decided in all three locales. `reply.fallback.2` is removed; turn 2 uses `reply.close.2`.

Resolved (Codex, 2026-10-31): `day.label.see` and `day.label.remove` retain their approved exception to the two-word chip limit; no new naming rule is introduced. The onboarding notification consent line is refined in the dedicated section below under Tiago’s explicit 2026-10-31 instruction.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `today.line.open` | Lo que quedó abierto: «${thread}». / O que ficou aberto: “${thread}”. / What was left open: “${thread}”. | Resolved (Codex, 2026-10-31): final copy above. |
| `today.line.kept` | Para la próxima vez: «${thread}». / Para a próxima vez: “${thread}”. / For next time: “${thread}”. | Resolved (Codex, 2026-10-31): final copy above. |
| `today.line.open.drop` | soltar / soltar / let go | Resolved (Codex, 2026-10-31): final copy above. |
| `today.line.open.drop.a11y` | Soltar lo que quedó abierto: ${thread} / Soltar o que ficou aberto: ${thread} / Let go of what was left open: ${thread} | Resolved (Codex, 2026-10-31): final copy above. |
| `today.dial.hint-resume` | mantén pulsado para retomarlo / segure para retomar / hold to pick it up again | Resolved (Codex, 2026-10-31): final copy above. |
| `today.thread.failed.haze` | No se ha podido soltar ahora. ¿Lo intentamos otra vez? / Não deu para soltar agora. Tentar de novo? / Couldn't let it go just now. Try again? | Resolved (Codex, 2026-10-31): final copy above. |
| `entry.compose.resuming` | Retomando: ${thread} / Retomando: ${thread} / Picking up: ${thread} | Resolved (Codex, 2026-10-31): final copy above. |
| `entry.compose.resuming.detach` | quitar / tirar / remove | Resolved (Codex, 2026-10-31): final copy above. |
| `entry.compose.resuming.detach.a11y` | Quitar el hilo de esta página / Tirar o fio desta página / Remove the thread from this page | Resolved (Codex, 2026-10-31): final copy above. |
| `entry.compose.resuming.detach.a11y-hint` | Quita el hilo de esta página sin borrar lo que has escrito. / Tira o fio desta página sem apagar o que você escreveu. / Removes the thread from this page and keeps what you've written. | Resolved (Codex, 2026-10-31): final copy above. |
| `day.reading.echo.a11y` | Lo que escribiste el ${date}: ${quote} / O que você escreveu em ${date}: ${quote} / What you wrote on ${date}: ${quote} | Resolved (Codex, 2026-10-31): final copy above. |
| `day.reply.action` | Responder / Responder / Reply | Resolved (Codex, 2026-10-31): final copy above. |
| `day.reply.waiting` | Leyendo lo que has respondido… / Lendo o que você respondeu… / Reading your reply… | Resolved (Codex, 2026-10-31): final copy above. |
| `day.reply.yours.a11y` | Tu respuesta / Sua resposta / Your reply | Resolved (Codex, 2026-10-31): final copy above. |
| `day.reply.tides.a11y` | ${appName} / ${appName} / ${appName} | Resolved (Codex, 2026-10-31): final copy above. |
| `reply.compose.send` | Responder / Responder / Reply | Resolved (Codex, 2026-10-31): final copy above. |
| `reply.compose.cancel` | Cancelar / Cancelar / Cancel | Resolved (Codex, 2026-10-31): final copy above. |
| `reply.compose.placeholder` | Lo que quieras añadir. / O que você quiser acrescentar. / Anything you'd like to add. | Resolved (Codex, 2026-10-31): final copy above. |
| `reply.compose.cap.near` | Queda poco espacio. / Resta pouco espaço. / There's little room left. | Resolved (Codex, 2026-10-31): final copy above. |
| `reply.compose.cap.full` | Ya no cabe más. / Não cabe mais. / There's no more room. | Resolved (Codex, 2026-10-31): final copy above. |
| `reply.compose.offline` | Para responder hace falta conexión. Lo que has escrito sigue aquí. / Para responder, é preciso ter conexão. O que você escreveu continua aqui. / Replying needs a connection. What you've written is still here. | Resolved (Codex, 2026-10-31): final copy above. |
| `reply.compose.failed.haze` | No se ha podido enviar. Tu respuesta sigue aquí. / Não deu para enviar. Sua resposta continua aqui. / Couldn't send it. Your reply is still here. | Resolved (Codex, 2026-10-31): final copy above. |
| `day.labels.title` | De qué habla este día / Do que este dia fala / What this day is about | Resolved (Codex, 2026-10-31): final copy above. |
| `day.labels.kind.theme` | Temas / Temas / Themes | Resolved (Codex, 2026-10-31): final copy above. |
| `day.labels.kind.person` | Personas / Pessoas / People | Resolved (Codex, 2026-10-31): final copy above. |
| `day.labels.kind.place` | Lugares / Lugares / Places | Resolved (Codex, 2026-10-31): final copy above. |
| `day.label.see` | Ver los días de ${word} / Ver os dias de ${word} / See days about ${word} | Resolved (Codex, 2026-10-31): final copy above. |
| `day.label.remove` | No va de esto / Não é sobre isso / Not about this | Resolved (Codex, 2026-10-31): final copy above. |
| `day.label.a11y-hint` | Muestra las opciones para esta etiqueta. / Mostra as opções desta etiqueta. / Shows the options for this label. | Resolved (Codex, 2026-10-31): final copy above. |
| `day.label.removed` | Quitado de este día / Tirado deste dia / Removed from this day | Resolved (Codex, 2026-10-31): final copy above. |
| `day.label.undo` | Deshacer / Desfazer / Undo | Resolved (Codex, 2026-10-31): final copy above. |
| `day.label.undo.a11y` | Volver a poner ${word} en este día / Colocar ${word} de volta neste dia / Restore ${word} to this day | Resolved (Codex, 2026-10-31): final copy above. |
| `day.label.failed.haze` | No se ha podido cambiar. ¿Lo intentamos otra vez? / Não deu para mudar. Tentar de novo? / Couldn't change it. Try again? | Resolved (Codex, 2026-10-31): final copy above. |
| `day.thread.title` | Lo que quedó abierto / O que ficou aberto / What was left open | Resolved (Codex, 2026-10-31): final copy above. |
| `day.thread.ask` | ¿Lo retomamos la próxima vez? / Vamos retomar na próxima vez? / Shall we pick this up next time? | Resolved (Codex, 2026-10-31): final copy above. |
| `day.thread.yes` | Sí / Sim / Yes | Resolved (Codex, 2026-10-31): final copy above. |
| `day.thread.not-now` | Ahora no / Agora não / Not now | Resolved (Codex, 2026-10-31): final copy above. |
| `day.thread.kept` | Para la próxima vez. / Para a próxima vez. / For next time. | Resolved (Codex, 2026-10-31): final copy above. |
| `day.thread.failed.haze` | No se ha podido guardar ahora. ¿Lo intentamos otra vez? / Não deu para guardar agora. Tentar de novo? / Couldn't keep it just now. Try again? | Resolved (Codex, 2026-10-31): final copy above. |
| `theme.page.eyebrow.theme` | Tema / Tema / Theme | Resolved (Codex, 2026-10-31): final copy above. |
| `theme.page.eyebrow.person` | Persona / Pessoa / Person | Resolved (Codex, 2026-10-31): final copy above. |
| `theme.page.eyebrow.place` | Lugar / Lugar / Place | Resolved (Codex, 2026-10-31): final copy above. |
| `theme.page.sub` | Los días que hablan de esto, con tus palabras. / Os dias que falam disso, com suas palavras. / Days about this, in your words. | Resolved (Codex, 2026-10-31): final copy above. |
| `theme.page.back` | Volver / Voltar / Back | Resolved (Codex, 2026-10-31): final copy above. |
| `theme.page.row.a11y` | ${date}, ${mood}: ${quote} / ${date}, ${mood}: ${quote} / ${date}, ${mood}: ${quote} | Resolved (Codex, 2026-10-31): final copy above. |
| `theme.page.row.a11y.no-mood` | ${date}: ${quote} / ${date}: ${quote} / ${date}: ${quote} | Resolved (Codex, 2026-10-31): final copy above. |
| `theme.page.empty` | Ya no queda ningún día con esta etiqueta. / Não há mais dias com esta etiqueta. / No days have this label now. | Resolved (Codex, 2026-10-31): final copy above. |
| `theme.page.error` | No se han podido mostrar estos días. ¿Lo intentamos otra vez? / Não deu para mostrar estes dias. Tentar de novo? / Couldn't show these days. Try again? | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.conflict` | los conflictos / os conflitos / conflicts | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.care-of-others` | cuidar de otros / cuidar dos outros / caring for others | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.body` | el cuerpo / o corpo / the body | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.sleep` | el sueño / o sono / sleep | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.work` | el trabajo / o trabalho / work | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.money` | el dinero / o dinheiro / money | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.home` | la casa / a casa / home | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.time-and-pace` | el tiempo / o tempo / time | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.responsibility` | las responsabilidades / as responsabilidades / responsibilities | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.change` | los cambios / as mudanças / changes | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.endings` | lo que termina / o que termina / endings | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.beginnings` | los comienzos / os começos / beginnings | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.uncertainty` | las dudas / as dúvidas / doubts | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.solitude` | estar a solas / estar sem companhia / being alone | Resolved (Codex, 2026-10-31): final copy above. |
| `label.theme.pleasure` | disfrutar / aproveitar / enjoyment | Resolved (Codex, 2026-10-31): final copy above. |

## Hito 3A mobile foundation (2026-10-29)

Resolved (Codex, 2026-10-31): all existing copy in this section is final in ES/PT-BR/EN, as listed below.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `echoes.sub` | Lo que vuelve de lo que cuentas. / O que volta do que você conta. / What comes back from what you write. | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.talked.title` | De lo que has hablado / Do que você tem falado / What you've talked about | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.talked.sub` | Los temas, las personas y los lugares que vuelven. / Os assuntos, as pessoas e os lugares que reaparecem. / The themes, people and places that come up again. | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.talked.also` | También / Também / Also | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.talked.from-day` | Del ${weekday} ${day} / De ${weekday}, dia ${day} / From ${weekday}, ${day} | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.talked.first-hint` | Lo que vayas contando irá apareciendo aquí. / O que você conta vai ganhando lugar aqui. / What you write finds a place here. | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.open.title` | Lo que quedó abierto / O que ficou em aberto / Still open | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.sky.sub` | Una lectura de tu semana, a la luz de tu carta. / Uma leitura da sua semana, à luz do seu mapa. / A reading of your week, in light of your chart. | Resolved (Codex 2026-11-09): final copy applied. |
| `echoes.open.sub` | Lo que dejaste a medias, por si quieres volver. / O que ficou pela metade, caso você queira voltar. / Things left unfinished, if you feel like coming back. | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.open.take` | Retomarlo / Retomar / For next time | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.open.drop` | Soltarlo / Soltar / Letting this go | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.noticed.title` | Lo que Tides ha notado / O que o Tides percebeu / What Tides has noticed | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.noticed.sub` | Lo que Tides cree ver en tus días. Tú decides. / O que o Tides talvez veja nos seus dias. Você decide. / What Tides may be seeing in your days. You have the last word. | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.noticed.ask` | ¿Te reconoces? / Você se reconhece? / Does this feel like you? | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.letter.title` | La carta de la semana / A carta da semana / This week's letter | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.letter.sub` | Tu semana, leída de una vez. / Sua semana numa só leitura. / Your week, read as a whole. | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.letter.read` | Leer la carta / Ler a carta / The full letter | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.repeats.title` | Lo que se repite / O que se repete / What keeps returning | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.repeats.sub` | Lo que vuelve a aparecer entre tus días. / O que reaparece ao longo dos seus dias. / Things that come up again across your days. | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.repeats.caption` | Cada punto es uno de tus días, de ${from} a ${to}. / Cada ponto é um dos seus dias, de ${from} a ${to}. / Each dot is a day of yours, from ${from} to ${to}. | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.astro.title` | Una segunda lectura del mismo cielo / Outra leitura do mesmo céu / Another reading of the same sky | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.astro.body` | Si te interesa la astrología, puedes añadir tus datos para leer también el cielo junto a tu carta natal. / Se a astrologia faz sentido para você, seus dados de nascimento permitem uma leitura do céu junto ao seu mapa natal. / If astrology interests you, your birth details allow a reading of the sky alongside your birth chart. | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.astro.add` | Añadir mis datos / Adicionar meus dados / My birth details | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.astro.not-now` | Ahora no / Agora não / Not now | Resolved (Codex, 2026-10-31): final copy above. |
| `sky.page.title` | El cielo / O céu / The sky | Resolved (Codex, 2026-10-31): final copy above. |
| `sky.page.sub` | Tu carta, bajo el cielo de hoy. / Seu mapa, sob o céu de hoje. / Your chart, under today's sky. | Resolved (Codex, 2026-10-31): final copy above. |
| `sky.page.back.a11y` | Volver a Ecos / Voltar a Ecos / Back to Echoes | Resolved (Codex, 2026-10-31): final copy above. |
| `sky.horoscope.read` | Leer más / Ler mais / Full reading | Resolved (Codex, 2026-10-31): final copy above. |
| `you.birth.not-added` | Sin añadir / Ainda sem dados / Not added | Resolved (Codex, 2026-10-31): final copy above. |
| `you.birth.astrology.prompt` | Tu carta natal acompaña las lecturas en Ecos y tiene su lugar en tu página Tú. / Seu mapa natal acompanha as leituras nos Ecos e tem um lugar na sua página. / Your birth chart is part of the readings in Echoes and has a place on your You page. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.daily-reminder.sub` | Como máximo un aviso al día, a la hora que elijas. Se omite si ya has guardado el día o hay otro aviso. / No máximo um aviso por dia, na hora que você escolher. Sem aviso se você já salvou o dia ou houver outro aviso. / At most once a day, at your chosen time. Skipped if you've saved the day or there's another notice. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.birth.astrology.aside.on` | Tu carta natal se usa en Ecos, en la lectura semanal y en la información de tu página Tú. / Seu mapa natal aparece nos Ecos, na leitura semanal e na sua página. / Your birth chart is used for readings in Echoes, the weekly reading and the information on your You page. | Resolved (Codex, 2026-10-31): final copy above. |

Resolved (Codex, 2026-10-31): obsolete — `echoes.sky.door`, `echoes.sky.door.sub`, `sky.astrology.title` were deleted on 2026-10-30; there is no line to translate or restore.

Resolved (Codex, 2026-10-31): `sky.page.sub` uses the 2026-10-30 astrology-only line; the earlier sky-instruments draft is obsolete. `settings.saved.haze` is reused; no duplicate saved key is needed. Notification rows are final in the dedicated consent section. Birth-chart wording distinguishes readings in Ecos from the chart’s place on Tú/You.

Still open — weekly-letter day/provenance wording waits for Hito 5 under R3: no key or implemented date/source contract is specified here, so a final claim cannot yet be authored. Dream/legal release disclosures belong to the separate legal pass and are not changed here.

## Hito 3B mobile, part A (2026-10-29)

Resolved (Codex, 2026-10-31): all existing copy in this section is final in ES/PT-BR/EN, as listed below.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `journey.sub` | Tus días, uno detrás de otro. / Seus dias, um depois do outro. / Your days, one after another. | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.back.eyebrow.week` | Hace una semana · ${weekday} ${day} / Há uma semana · ${weekday}, dia ${day} / A week ago · ${weekday} ${day} | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.back.eyebrow.month` | Hace un mes · ${weekday} ${day} / Há um mês · ${weekday}, dia ${day} / A month ago · ${weekday} ${day} | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.back.eyebrow.year` | Hace un año · ${weekday} ${day} / Há um ano · ${weekday}, dia ${day} / A year ago · ${weekday} ${day} | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.day.open.a11y` | Abrir el día del ${date} / Abrir o dia de ${date} / Open ${date}'s page | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.last` | Anoche / Ontem à noite / Last night | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.eyebrow` | La noche del ${weekday} / A noite de ${weekday} / The night of ${weekday} | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.door` | Anotar un sueño / Anotar um sonho / Note a dream | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.before` | La noche antes / A noite anterior / The night before | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.open.a11y` | Abrir el sueño de la noche del ${date} / Abrir o sonho da noite de ${date} / Open the dream from the night of ${date} | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.door.a11y` | Anotar el sueño de la noche del ${date} / Anotar o sonho da noite de ${date} / Note the dream from the night of ${date} | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.intro.title` | Las noches, ahora también / As noites, agora também / Nights, too | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.intro.body` | Si alguna mañana te acuerdas de un sueño, puedes anotarlo entre tus días. / Se lembrar de um sonho de manhã, você pode anotá-lo entre os seus dias. / If you remember a dream one morning, you can write it between your days. | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.intro.yes` | Anotar sueños / Anotar sonhos / Keep dreams | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.night.intro.not-now` | Ahora no / Agora não / Not now | Resolved (Codex, 2026-10-31): final copy above. |
| `dream.compose.eyebrow` | Anoche / Ontem à noite / Last night | Resolved (Codex, 2026-10-31): final copy above. |
| `dream.word-row.a11y` | Palabra para este sueño / Palavra para este sonho / A word for this dream | Resolved (Codex, 2026-10-31): final copy above. |
| `dream.page.title` | La noche del ${before} al ${after} / A noite de ${before} para ${after} / The night from ${before} to ${after} | Resolved (Codex, 2026-10-31): final copy above. |
| `dream.page.between.title` | Entre dos días / Entre dois dias / Between two days | Resolved (Codex, 2026-10-31): final copy above. |
| `dream.page.between.sub` | El día que viviste y el que empezaba. / O dia que você viveu e o que começava. / The day you lived and the one beginning. | Resolved (Codex, 2026-10-31): final copy above. |
| `dream.page.before` | El día de antes · ${date} / O dia anterior · ${date} / The day before · ${date} | Resolved (Codex, 2026-10-31): final copy above. |
| `dream.page.after` | El día de después · ${date} / O dia seguinte · ${date} / The day after · ${date} | Resolved (Codex, 2026-10-31): final copy above. |
| `nav.journey` | Diario / Diário / Journal | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.heading` | Diario / Diário / Journal | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.empty.line1` | Aquí irán quedando tus días. / Aqui vão ficando os seus dias. / Your days will gather here. | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.empty.line2` | Cada día que escribas se queda en esta línea. / Cada dia que você escrever fica nesta linha. / Each day you write stays on this line. | Resolved (Codex, 2026-10-31): final copy above. |
| `entry.dream.saved.haze` | Tu sueño queda guardado en tu Diario. / Seu sonho fica salvo no seu Diário. / Your dream is kept in your Journal. | Resolved (Codex, 2026-10-31): final copy above. |
| `journey.special.thread.a11y-hint` | Abre ese día en tu Diario / Abre esse dia no seu Diário / Opens that day in your Journal | Resolved (Codex, 2026-10-31): final copy above. |
| `you.data.resurfacing.prompt` | Algunos días pasados vuelven a aparecer en tu Diario. / Alguns dias passados reaparecem no seu Diário. / Past days can return in your Journal. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.data.dreams.label` | Sueños / Sonhos / Dreams | Resolved (Codex, 2026-10-31): final copy above. |
| `you.data.dreams.prompt` | Un sitio en el Diario para anotar los sueños, entre tus días. / Um lugar no Diário para anotar seus sonhos, entre os seus dias. / A place in the Journal to note dreams, between your days. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.data.dreams.a11y-hint` | Añade al Diario una puerta para anotar el sueño de anoche, entre dos días. / Adiciona ao Diário uma porta para anotar o sonho de ontem à noite, entre dois dias. / Adds a door to the Journal for noting last night's dream, between two days. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.data.dreams.toast.on` | Activado. Puedes anotar el sueño de anoche desde el Diario. / Ativado. Você pode anotar o sonho de ontem à noite no Diário. / On. You can note last night's dream in your Journal. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.data.resurfacing.aside` | Pueden volver días de hace una semana, un mes o un año, y entradas que conectan con el presente. Si lo desactivas, dejan de aparecer estos recuerdos. Tus entradas siguen en el Diario. / Podem voltar dias de uma semana, um mês ou um ano atrás, e registros que se conectam com o presente. Se você desligar, essas lembranças deixam de aparecer. Seus registros continuam no Diário. / Days from a week, month or year ago can return, as can entries connected to the present. Turning this off stops these memories from appearing. Your entries stay in your Journal. | Resolved (Codex, 2026-10-31): final copy above. |

Resolved (Codex, 2026-10-31): K.4 is covered by the final `you.data.dreams.toast.on` line above.

Dream tagging remains parked by Tiago’s 2026-10-29 decision: no dream-label, AI, screening or memory claim is added. `dream.page.themes.title`, `dream.page.label.*`, `theme.page.row.dream.a11y` and `legal.notice.privacy.dream-memory` remain absent.

Resolved (Codex, 2026-10-31): obsolete — `today.held.orb.a11y-hint.dreams` and `today.held.orb.a11y-hint.dreams-kept` are absent because Today no longer offers the dream choice. `you.data.resurfacing.prompt` describes past days returning, without promising a similarity calculation; the toggle also gates calendar anniversaries, so `you.data.resurfacing.aside` no longer promises those will keep appearing when it is off. Calendar and connected-entry memories stop; entries remain in the Journal.

## Hito 3B mobile, part B (2026-10-29)

Resolved (Codex, 2026-10-31): all existing copy in this section is final in ES/PT-BR/EN, as listed below.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `dream.page.edit` | Editar el sueño / Editar o sonho / Edit the dream | Resolved (Codex, 2026-10-31): final copy above. |
| `dream.page.error` | No se ha podido mostrar este sueño. ¿Lo intentamos otra vez? / Não foi possível mostrar este sonho. Tentamos de novo? / Couldn't show this dream. Try again? | Resolved (Codex, 2026-10-31): final copy above. |

Resolved (Codex, 2026-10-31): the edit action names editing the recorded dream; neither line claims dream interpretation or processing. Existing Journal back labels and night-slot keys are reused.

## Diario/Ecos design pass (2026-10-30)

Resolved (Codex, 2026-10-31): all existing copy in this section is final in ES/PT-BR/EN, as listed below.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `echoes.loading` | Reuniendo lo que vuelve… / Reunindo o que volta… / Gathering what comes back… | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.empty` | Todavía no ha vuelto nada. / Ainda não voltou nada. / Nothing has come back yet. | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.error` | No se ha podido mostrar ahora. / Não foi possível mostrar agora. / Couldn't show this just now. | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.retry` | Probar de nuevo / Tentar de novo / Try again | Resolved (Codex, 2026-10-31): final copy above. |
| `echoes.sky.horoscope` | Tu horóscopo de la semana / Seu horóscopo da semana / This week's horoscope | Resolved (Codex, 2026-10-31): final copy above. |

Resolved (Codex, 2026-10-31): obsolete — `echoes.sky.horoscope.sub` was deleted on 2026-10-30; there is no line to translate or restore.

**Resolved (Tiago, 2026-10-30): the "returning" recap variant is removed.** `journey.light.recap.returning` ("You have checked in several times lately.") and `notice.noticing.recap.returning` ("...several times this month.") described how often the person used Tides, the counter family. When it was all the recap could say, the Diario recap and the Ecos noticing now say nothing. Both keys are deleted from en, es and pt-br. A "returning" line persisted before this change is discarded by the selector.

## Dream conflict words (2026-10-30)

Resolved (Codex, 2026-10-31): all existing copy in this section is final in ES/PT-BR/EN, as listed below.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `dream.kept.line` | Estas palabras están guardadas solo en este teléfono. No forman parte de este sueño. / Estas palavras estão guardadas só neste celular. Não fazem parte deste sonho. / These words are kept only on this phone. They aren't part of this dream. | Resolved (Codex, 2026-10-31): final copy above. |
| `dream.kept.removed` | Soltadas / Deixadas ir / Let go | Resolved (Codex, 2026-10-31): final copy above. |

Resolved (Codex, 2026-10-31): the local-only status and undoable removal language are retained. The reused actions (`day.kept.continue`, `day.kept.discard`, `day.kept.discard.a11y`, `day.read-all`, `day.label.undo`) need no new copy; nothing claims AI processing.

## El cielo without the instruments (2026-10-30)

Resolved (Codex, 2026-10-31): all existing copy in this section is final in ES/PT-BR/EN, as listed below.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `sky.page.sub` | Tu carta, bajo el cielo de hoy. / Seu mapa, sob o céu de hoje. / Your chart, under today's sky. | Resolved (Codex, 2026-10-31): final copy above. |

Resolved (Codex, 2026-10-31): obsolete — the older instruments sub-line and `sky.astrology.title`, `echoes.sky.door.sub`, `echoes.sky.horoscope.sub` were removed on 2026-10-30. `sky.page.settling` remains absent; existing error/retry keys are reused.

## Ecos: Lo que te cuenta el cielo (2026-10-30)

Resolved (Codex, 2026-10-31): all existing copy in this section is final in ES/PT-BR/EN, as listed below.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `echoes.sky.title` | Lo que te cuenta el cielo / O que o céu te conta / What the sky tells you | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.sky.cold` | Puedes abrirlo cuando quieras. / Você pode abrir quando quiser. / You can open it whenever you like. | Resolved (Codex, 2026-10-31): final copy above. |

Resolved (Codex, 2026-10-31): the horoscope label is retained as the permanent row label. The cold line is an invitation rather than a command. `echoes.sky.door` is obsolete and remains deleted. `eco.preview.horoscope.title` still exists and remains unused for this row because its ES and PT-BR wording would repeat the row label; no change is needed.

## Notification consent — final (Codex, 2026-10-31)

Resolved (Codex, 2026-10-31): verified against `apps/mobile/src/modules/notifications/notify-cadence.ts`, `use-new-insight-trigger.ts`, `notify-scheduler/triggers.ts` and `daily-reminder-planner.ts` before authoring. A fresh pattern card from the person’s days, or a sky reading when astrology is in effect, triggers the insight notice; awareness items are not in the active insights list. The first batch only seeds seen IDs and `leaning-*` items are excluded. Onboarding describes patterns only; the shared Settings subtitle and unused prompt make sky readings conditional on the person switching them on, while the detail aside follows the effective layer. `MAX_PER_WEEK = 2` is shared by `newInsight` and `moonPhase`; `moonSign` and `dailyReminder` are exempt from that weekly budget. Moon phase means new, full and the two quarter moons (about four per month). Moon sign changes about every two or three days. Daily reminders skip saved days, including mood-only entries, and days with another notice; copy therefore says at most once a day rather than promising delivery every day. No consent default, OS-permission guard, stored choice or scheduling behavior changed.

| Key | Final ES / PT-BR / EN | Status |
|---|---|---|
| `onboarding.ritual.row.daily` | Un momento para escribir / Um momento para escrever / A moment to write | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.daily-reminder.label` | Un momento para escribir / Um momento para escrever / A moment to write | Resolved (Codex, 2026-10-31): final copy above. |
| `onboarding.ritual.row.insight` | Novedades en Ecos / Novidades nos Ecos / New in Echoes | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.new-insight.label` | Novedades en Ecos / Novidades nos Ecos / New in Echoes | Resolved (Codex, 2026-10-31): final copy above. |
| `onboarding.ritual.row.phase` | Fase lunar / Fase lunar / Moon phase | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.moon-phase.label` | Fase lunar / Fase lunar / Moon phase | Resolved (Codex, 2026-10-31): final copy above. |
| `onboarding.ritual.new-insight-cadence` | Cuando aparece en Ecos un nuevo patrón en tus días. Como máximo dos avisos por semana entre Ecos y la fase lunar. / Quando aparece nos Ecos um novo padrão nos seus dias. No máximo dois avisos por semana, somando Ecos e fase lunar. / When a new pattern in your days appears in Echoes. At most two notices a week in total for Echoes and the moon phase. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.new-insight.sub` | Cuando aparece en Ecos un nuevo patrón en tus días o una lectura de tu cielo, si has activado esa opción. Como máximo dos avisos por semana entre Ecos y la fase lunar. / Quando aparece nos Ecos um novo padrão nos seus dias ou uma leitura do seu céu, se você ativou essa opção. No máximo dois avisos por semana, somando Ecos e fase lunar. / When a new pattern in your days appears in Echoes, or a reading of your sky if you’ve turned that option on. At most two notices a week in total for Echoes and the moon phase. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.new-insight.prompt` | Cuando aparece en Ecos un nuevo patrón en tus días o una lectura de tu cielo, si has activado esa opción. / Quando aparece nos Ecos um novo padrão nos seus dias ou uma leitura do seu céu, se você ativou essa opção. / When a new pattern in your days appears in Echoes, or a reading of your sky if you’ve turned that option on. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.new-insight.aside` | Cuando aparece en Ecos un nuevo patrón en tus días o una lectura de tu cielo. Como máximo dos avisos por semana entre Ecos y la fase lunar. / Quando aparece nos Ecos um novo padrão nos seus dias ou uma leitura do seu céu. No máximo dois avisos por semana, somando Ecos e fase lunar. / When a new pattern in your days or a reading of your sky appears in Echoes. At most two notices a week in total for Echoes and the moon phase. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.new-insight.layerOff.aside` | Cuando aparece en Ecos un nuevo patrón en tus días. Como máximo dos avisos por semana entre Ecos y la fase lunar. / Quando aparece nos Ecos um novo padrão nos seus dias. No máximo dois avisos por semana, somando Ecos e fase lunar. / When a new pattern in your days appears in Echoes. At most two notices a week in total for Echoes and the moon phase. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.new-insight.layerOff.sub` | Cuando aparece en Ecos un nuevo patrón en tus días. Como máximo dos avisos por semana entre Ecos y la fase lunar. / Quando aparece nos Ecos um novo padrão nos seus dias. No máximo dois avisos por semana, somando Ecos e fase lunar. / When a new pattern in your days appears in Echoes. At most two notices a week in total for Echoes and the moon phase. | Resolved (2026-10-31): same as the layerOff aside; shown when astrology is not in effect, including all of iOS. `you.notifications.new-insight.sub` now equals the regular aside. |
| `notify.new-insight.body` | Hay un nuevo patrón en tus días o una lectura de tu cielo en Ecos. Puedes verlo cuando quieras. / Tem um novo padrão nos seus dias ou uma leitura do seu céu nos Ecos. Você pode ver quando quiser. / There's a new pattern in your days or a reading of your sky in Echoes. You can take a look whenever you like. | Resolved (Codex, 2026-10-31): final copy above. |
| `onboarding.ritual.moon-phase-cadence` | Con la luna nueva, llena o en cuarto, unas cuatro veces al mes. Como máximo dos avisos por semana entre la fase lunar y Ecos. / Na lua nova, cheia, crescente ou minguante, cerca de quatro vezes por mês. No máximo dois avisos por semana, somando fase lunar e Ecos. / At a new, quarter or full moon, about four times a month. At most two notices a week in total for the moon phase and Echoes. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.moon-phase.sub` | Con la luna nueva, llena o en cuarto, unas cuatro veces al mes. Como máximo dos avisos por semana entre la fase lunar y Ecos. / Na lua nova, cheia, crescente ou minguante, cerca de quatro vezes por mês. No máximo dois avisos por semana, somando fase lunar e Ecos. / At a new, quarter or full moon, about four times a month. At most two notices a week in total for the moon phase and Echoes. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.moon-phase.aside` | Un aviso cuando haya luna nueva, llena o cuarto creciente o menguante. / Um aviso quando chega a lua nova, o quarto crescente, a lua cheia ou o quarto minguante. / One notification when a new, quarter, or full moon arrives. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.moon-sign.label` | Signo lunar / Signo da lua / Moon sign | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.moon-sign.sub` | Cuando la luna entra en un signo nuevo: cada dos o tres días. / Quando a lua entra num signo novo: a cada dois ou três dias. / When the moon moves into a new sign — roughly every couple of days. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.moon-sign.prompt` | Cuando la luna entra en un signo nuevo. / Quando a lua entra em um novo signo. / When the moon moves into a new sign. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.moon-sign.aside` | Un aviso cuando la Luna cambie de signo, cada dos o tres días aproximadamente. / Uma palavra tranquila quando a lua passa de um signo para o outro — mais ou menos a cada dois dias. / One notification when the moon enters a new sign, roughly every couple of days. | Resolved (Codex, 2026-10-31): final copy above. |
| `onboarding.ritual.daily-reminder-cadence` | Como máximo un aviso al día a las ${hour}, si aún no has guardado el día y no hay otro aviso. / No máximo um aviso por dia às ${hour}, se você ainda não salvou o dia e não houver outro aviso. / At most once a day at ${hour}, if you haven't saved the day and there's no other notice. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.daily-reminder.sub` | Como máximo un aviso al día, a la hora que elijas. Se omite si ya has guardado el día o hay otro aviso. / No máximo um aviso por dia, na hora que você escolher. Sem aviso se você já salvou o dia ou houver outro aviso. / At most once a day, at your chosen time. Skipped if you've saved the day or there's another notice. | Resolved (Codex, 2026-10-31): final copy above. |
| `you.notifications.daily-reminder.aside` | Un recordatorio a la hora que elijas, como máximo una vez al día. No llega si ya has guardado el día o hay otro aviso. / Um lembrete na hora que você escolher, no máximo uma vez por dia. Não chega se você já salvou o dia ou houver outro aviso. / A reminder at your chosen time, at most once a day. It stays quiet if you've saved the day or there's another notice. | Resolved (Codex, 2026-10-31): final copy above. |

## Obsolete sky-instrument copy (2026-10-30 removal)

Resolved (Codex, 2026-10-31): obsolete — `echoes.sky.door`, `echoes.sky.door.sub`, `sky.astrology.title`, `echoes.sky.horoscope.sub` and the complete `notice.moon.*`, `notice.light.*`, `notice.room.*`, `notice.warmth.*`, `notice.week.*` families are absent in all three dictionaries. Their removed instruments need no review and no key is restored. `journey.light.recap.returning` and `notice.noticing.recap.returning` remain deleted by the existing Tiago decision.

## Day page D.3 keys outside copia-final (2026-11-04, branch `claude/familiar-claro`, slice S2 T-3)

Resolved (Codex 2026-11-09): kept as drafted. Both keys reuse the shipped value of an existing key; no new wording was invented. ES / PT-BR / EN are identical across the pair of each row.

| Key | Shipped now ES / PT-BR / EN | Status |
|---|---|---|
| `day.reply.title` | Tu respuesta / Sua resposta / Your reply | Resolved (Codex 2026-11-09): final copy applied. |
| `day.reply.signature` | ${appName} / ${appName} / ${appName} | Resolved (Codex 2026-11-09): final copy applied. |

## Signature stutter on D.3 and the weekly letter (2026-11-04, branch `claude/familiar-claro`, S2 designer review)

Resolved (Codex 2026-11-09): the proposal is applied (`${appName}` and `${appName} · ${range}`; both allowlisted in `value-divergence.spec.ts`). Each plate now has a section title and a TidesSignature directly under it, and the two say the same thing. Sighted readers see the repeat, and the screen reader reads two headers in a row. The designer's proposal: the signature names only the author.

| Key | Shipped now ES / PT-BR / EN | Proposed |
|---|---|---|
| `day.reading.signature` | La lectura de ${appName} / A leitura do ${appName} / A reading from ${appName} (under the «La lectura» header) | `${appName}` in all three, the same as `day.reply.signature` |
| `letter.signature` | Una carta de ${appName} · ${range} / Uma carta do ${appName} · ${range} / A letter from ${appName} · ${range} (under «La carta de la semana») | `${appName} · ${range}` in all three |

## Sign-in why sheet keys (2026-11-04, branch `claude/familiar-claro`, slice S4 T-1)

Resolved (Codex 2026-11-09); the PT-BR phrase is now «as respostas do app». `copia-final.json` has no copy for the address button, so the coder drafted three keys. One pt-BR body also changed to keep locale parity.

| Key | Shipped now ES / PT-BR / EN | Status |
|---|---|---|
| `signin.why.copy` | Copiar dirección / Copiar endereço / Copy address | Resolved (Codex 2026-11-09): final copy applied. |
| `signin.why.copy.a11y` | Copiar la dirección de correo / Copiar o endereço de email / Copy the email address | Resolved (Codex 2026-11-09): final copy applied. |
| `signin.why.copied` | Dirección copiada / Endereço copiado / Address copied | Resolved (Codex 2026-11-09): final copy applied. |
| `signin.why.ai.body` + `.ios` (pt-BR only) | «… as respostas às suas respostas …» | Resolved (Codex 2026-11-09): final copy applied. |

## Tú redesign (2026-11-04, branch `claude/familiar-claro`)

Resolved (Codex 2026-11-09), with changes applied to `you.header.sub`, `you.essay.minutes`, `you.empty.title`, `you.empty.body`, `awareness.evidence.since`, `you.natal.chapter.close`, `you.natal.section.big3` and the three `you.natal.sky.movement.*` keys. Originally: `copia-final.json` supplied `you.words.*` and `you.data.awareness.off.*`; the rest are drafts for Codex. Order ES / PT-BR / EN.

| Key | Draft | Status |
|---|---|---|
| `you.data.awareness.off.body` | Uses `${appName}` instead of the literal «Tides» in copia | Resolved (Codex 2026-11-09): final copy applied. |
| `you.header.fallback` | Tú / Você / You | Resolved (Codex 2026-11-09): final copy applied. |
| `you.header.sub` | Lo que ${appName} va sabiendo de ti, a partir de lo que escribes. / O que o ${appName} vai sabendo de você, a partir do que você escreve. / What ${appName} is coming to know about you, from what you write. | Resolved (Codex 2026-11-12): final copy applied. |
| `you.words.unavailable` | No se han podido cargar tus palabras ahora. / Não foi possível carregar suas palavras agora. / Your words couldn't be loaded right now. | Resolved (Codex 2026-11-09): final copy applied. |
| `you.noticed.all` | Ver todo lo que ha notado / Ver tudo o que ele notou / See everything it has noticed | Resolved (Codex 2026-11-09): final copy applied. |
| `you.essay.minutes` / `.minutes.one` | ${count} minutos de lectura, Un minuto de lectura / ${count} minutos de leitura, Um minuto de leitura / ${count} minutes' read, One minute's read | Resolved (Codex 2026-11-09): final copy applied. |
| `you.natal.row` | Tu carta natal / Seu mapa natal / Your natal chart | Resolved (Codex 2026-11-09): final copy applied. |
| `you.empty.title`, `you.empty.body` | Aquí irá lo que ${appName} sabe de ti, etc. | Resolved (Codex 2026-11-12): final copy applied. |
| `awareness.evidence.since`, `.since.year` | A partir de lo que registraste desde ${month}[ de ${year}]. / A partir do que você registrou desde ${month}[ de ${year}]. / From what you've logged since ${month}[ ${year}]. | Resolved (Codex 2026-11-09): final copy applied. |
| `you.noticed.invite.sub`, `.open`, `.dismiss` | ${appName} puede ir notando cosas en tus días y enseñarte de dónde las saca. / Saber más / Ahora no (and PT-BR, EN) | Resolved (Codex 2026-11-09): final copy applied. |
| `common.month.long.jan` … `.dec` | enero … diciembre / janeiro … dezembro / January … December | Resolved (Codex 2026-11-09): obsolete proposal. These keys do not exist; `bareMonthKey` reuses `tu.natal.scene.month.0` to `.11`, whose values stay. |
| `you.natal.chapter.open`, `.close` | Seguir leyendo / Leer menos; Continuar lendo / Ler menos; Keep reading / Show less | Resolved (Codex 2026-11-09): final copy applied. |
| `you.birth.remove.keep` | Quedarme con mis datos de nacimiento (unchanged) | Resolved (Codex 2026-11-09): final copy applied. |
| `you.natal.chapter.*` per-sign titles | Chapter titles ship as the shipped `movement.rubric` | Resolved (Codex 2026-11-09): not added. The existing `you.natal.sky.movement.*` rubrics stay, sentence-cased (El Sol en ${sign}, La Luna en ${sign}, El ascendente en ${sign}). |
| `you.natal.section.big3` | Sol, Luna y Ascendente / Sol, Lua e Ascendente / Sun, Moon and Rising | Resolved (Codex 2026-11-09): final copy applied. |
| `you.natal.sky.ruler.title`, `.planets.personal`, `.planets.social` | Values now sentence-cased because they are section headers: El regente de tu carta / O regente do seu mapa / Your chart ruler; Los planetas personales / sociales (and PT-BR, EN) | Resolved (Codex 2026-11-09): final copy applied. |
| `ios.NSMicrophoneUsageDescription` (`apps/mobile/locales/*.json`, plugin defaults in `app.json`) | EN (final, tides-legal): Tides uses the microphone so you can speak your entry instead of typing it. If your phone cannot write it out itself, the recording is sent to OpenAI to be written out. Tides doesn't keep it on its servers. / ES: Tides usa el micrófono para que puedas decir tu entrada en voz alta en lugar de escribirla. Si tu teléfono no puede pasarla a texto por sí mismo, la grabación se envía a OpenAI para pasarla a texto. Tides no la guarda en sus servidores. / PT-BR: O Tides usa o microfone para você poder falar o seu registro em vez de digitá-lo. Se o seu celular não conseguir passar para texto por conta própria, a gravação é enviada à OpenAI para ser transcrita. O Tides não a guarda nos servidores dele. | Resolved (Codex 2026-11-12): final copy applied. |
| `ios.NSSpeechRecognitionUsageDescription` (same files) | EN (final, tides-legal): Tides writes out what you say on this phone, without sending the audio to Apple. / ES: Tides pasa a texto lo que dices en este teléfono, sin enviar el audio a Apple. / PT-BR: O Tides passa para texto o que você diz neste celular, sem enviar o áudio para a Apple. | Resolved (Codex 2026-11-12): final copy applied. |
| `legal.notice.privacy.voice` (`packages/translations/src/*.ts`) | EN (final, ledger): You can speak an entry. If your phone cannot write it out itself, the recording is sent to OpenAI to be written out; Tides does not keep it, and OpenAI may keep it up to 30 days to monitor abuse. Writing instead, or switching AI reflections off, avoids this. / ES: Puedes hablar una entrada. Si tu teléfono no puede pasarla a texto por sí mismo, la grabación se envía a OpenAI para pasarla a texto; Tides no la guarda, y OpenAI puede conservarla hasta 30 días para vigilar abusos. Escribir en su lugar, o desactivar las reflexiones con IA, lo evita. / PT-BR: Você pode falar um registro. Se o seu celular não conseguir passar para texto por conta própria, a gravação é enviada à OpenAI para ser transcrita; o Tides não a guarda, e a OpenAI pode guardá-la por até 30 dias para monitorar abusos. Escrever em vez disso, ou desligar as reflexões com IA, evita isso. | Resolved (Codex 2026-11-12): final copy applied. |

## Web clarity pass: orb demo and "What Tides has noticed" (draft, Codex to finalise)

Keys in `apps/web/src/content/{en,es,pt-br}.ts`: `site.hero.orb.{label,legend,caption,preview}` and `site.noticed.{title,body,example.label,example.impression,facts[0..2]}`. EN is Tiago's text; ES and PT-BR are drafts. Words, "Today feels", the evidence line and the two answers are lifted from the app dictionary. `site.hero.shotAlt` is removed (no hero screenshot).

## Clarity 1.4.0 phases 1-2: reading first, Echoes in six boxes (draft, Codex to finalise)

Source: the designer's spec section 2.11 and Codex's copy cuts (clarity-last.md section 1). Values changed, no key deleted or renamed. Order EN / ES / PT-BR. Skipped on purpose: every Today row, `signin.promise.sub`, `onboarding.ai.benefit`, `you.data.health.aside` (consent surfaces, `tides-legal`), `onboarding.orb.sub` and `day.question.eyebrow` (cuts, not value changes, belong to the onboarding and reading passes), `day.text.more` (the spec keeps "Show full entry"), `journey.sub` (cut on a populated Journal needs logic).

| Key | Draft | Status |
|---|---|---|
| `entry.compose.title` | Today's entry / La entrada de hoy / A entrada de hoje | Resolved (Codex 2026-11-12): final copy applied. |
| `entry.compose.placeholder.first` | What's on your mind? / ¿Qué tienes en la cabeza? / O que está na sua cabeça? | Resolved (Codex 2026-11-12): final copy applied. |
| `entry.action.keep-draft` | Keep draft / Guardar borrador / Guardar rascunho | Resolved (Codex 2026-11-12): final copy applied. |
| `entry.compose.draft` | Draft on this phone / Borrador en este teléfono / Rascunho neste celular | Resolved (Codex 2026-11-12): final copy applied. |
| `entry.place.ask`, `.a11y` | Location: ${place} (a11y adds ". Change.") / Ubicación: ${place} / Local: ${place} | Resolved (Codex 2026-11-12): final copy applied. |
| `day.text.title` | Your entry / Tu entrada / Sua entrada | Resolved (Codex 2026-11-12): final copy applied. |
| `day.reading.title` | ${appName}' reading / La lectura de ${appName} / A leitura do ${appName} | Resolved (Codex 2026-11-12): final copy applied. |
| `reply.compose.send.2` | Save reply / Guardar respuesta / Salvar resposta | Resolved (Codex 2026-11-12): final copy applied. |
| `journey.empty.body` | Find your saved entries here. / Aquí encontrarás tus entradas guardadas. / Aqui você encontra seus registros salvos. (the "readings stay here too" suffix when AI is on needs a second key, not added) | Resolved (Codex 2026-11-12): final copy applied. |
| `journey.error` | Couldn't load your journal. / No se ha podido cargar tu diario. / Não conseguimos carregar seu diário. (no "Try again" button added) | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.sub` | Connections across your entries. / Conexiones entre tus entradas. / Conexões entre as suas entradas. | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.noticed.sub` | ${appName} looks across your days and tells you what it notices. You decide if it fits. / ${appName} mira tus días y te cuenta lo que nota. Tú decides si te encaja. / O ${appName} olha para os seus dias e conta o que percebe. Você decide se faz sentido. | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.noticed.switch-on` (NEW) | Switch on / Activar / Ativar | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.letter.eyebrow` (NEW) | This week's letter · ${range} / La carta de la semana · ${range} / A carta da semana · ${range} | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.letter.read` | Read the letter / Leer la carta / Ler a carta | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.talked.title` | What you write about / Sobre lo que escribes / Sobre o que você escreve | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.open.take` | Continue writing / Seguir escribiendo / Continuar escrevendo | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.open.drop` | Let it go / Dejarlo ir / Deixar pra lá | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.open.dropped` (NEW) | Let go: ${label} / Dejado ir: ${label} / Deixado pra lá: ${label} | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.open.undo` (NEW) | Undo / Deshacer / Desfazer | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.open.undo.a11y` (NEW) | Bring back ${label} / Recuperar ${label} / Trazer de volta ${label} | Resolved (Codex 2026-11-12): final copy applied. |
| `echoes.sky.title` | Your sky / Tu cielo / Seu céu | Resolved (Codex 2026-11-12): final copy applied. |
| `day.reading.echo.open` (NEW) | Open that day / Abrir ese día / Abrir esse dia | Resolved (Codex 2026-11-12): final copy applied. |
| `day.echo.gone` (NEW) | That day is no longer here. / Ese día ya no está aquí. / Esse dia não está mais aqui. | Resolved (Codex 2026-11-12): final copy applied. |
| `day.add-words` | (EN, ES unchanged) Add a few words / Añadir unas palabras / Acrescentar palavras: pt-BR shortened from «Acrescentar algumas palavras» because the button now holds one line at the 130% ceiling (width-budget spec) | Resolved (Codex 2026-11-12): final copy applied. |
| `day.edit` (NEW) | Edit today's entry / Editar la entrada de hoy / Editar a entrada de hoje | Resolved (Codex 2026-11-12): final copy applied. |
| `day.edit.a11y-hint` (NEW) | Opens today's entry for writing. / Abre la entrada de hoy para escribir. / Abre a entrada de hoje para escrever. | Resolved (Codex 2026-11-12): final copy applied. |
| `you.header.sub` | Your mood words and observations. / Tus palabras de ánimo y lo que se observa. / Suas palavras de humor e observações. | Resolved (Codex 2026-11-12): final copy applied. |
| `you.empty.body` | Your mood words appear here as you save entries. / Tus palabras de ánimo aparecerán aquí a medida que guardes entradas. / Suas palavras de humor aparecem aqui conforme você salva registros. | Resolved (Codex 2026-11-12): final copy applied. |
| `you.words.title` | Your mood words / Tus palabras de ánimo / Suas palavras de humor | Resolved (Codex 2026-11-12): final copy applied. |

## Clarity 1.4.0: navbar B (draft, Codex to finalise)

| Key | Ships now | Note |
|---|---|---|
| `nav.a11y` (new) | Sections / Secciones / Seções | Resolved (Codex 2026-11-12): final copy applied. |

| `voice.*` (26 keys in `packages/translations/src/{en,es,pt-br}.ts`: mode, idle, asking, listening, writing, done, cap.hint, overflow, where.device, where.cloud, denied, error.*, offline, orb) | Spec drafts from `clarity-1-4-spec-nav-voice.md` §3.11. `voice.error.daily` is not in the spec: EN "That's all the speaking for today. You can write instead, or speak again tomorrow." / ES "Por hoy ya no se puede hablar más. Puedes escribir, o volver a hablar mañana." / PT-BR "Por hoje não dá mais para falar. Você pode escrever, ou falar de novo amanhã." (shown on the daily cap). The two where-lines go to tides-legal with privacy 1.16. | Draft, Codex to finalise. |
| `voice.where.cloud` | EN (final, legal): Written out by OpenAI. Tides doesn't keep the recording on its servers. / ES: Lo pasa a texto OpenAI. Tides no guarda la grabación en sus servidores. / PT-BR: Quem passa para texto é a OpenAI. O Tides não guarda a gravação nos servidores dele. | Resolved (Codex 2026-11-12): final copy applied. |

### Codex 2026-11-12: rows left untouched

- Today rows, `onboarding.orb.sub`, `day.question.eyebrow`, `day.text.more`, `journey.sub`: excluded by the ledger; some need rendering changes, not only a value.
- Reading-title and reading-prompt drafts outside the keys above: need prompt work and evaluation.
- `site.features.write.body`: checked, already names "Keep draft" / "Guardar borrador" / "Guardar rascunho" in all three languages; no change needed.

| `day.load.failed` (NEW) | Couldn't open that day. / No se ha podido abrir ese día. / Não foi possível abrir esse dia. (retry reuses `echoes.retry`) | draft, Codex to finalise |

## DS v9 type scale: eyebrow-fed values capitalised (Codex to confirm)

The eyebrow token no longer uppercases. First letter capitalised in EN, ES and PT-BR, values only, keys unchanged:

| Key | Ships now (EN) | Note |
|---|---|---|
| `today.dial.hint-idle`, `today.dial.hint-idle-first`, `today.dial.hint-chosen`, `today.dial.hint-holding`, `today.dial.hint-resume` | How does today feel? / Tap a dot / Hold the orb to go on / Keep holding… / Hold to pick it up again | Sentence case only. The S6 intents (plain action, no "orb") are still for Codex. |
| `entry.step0.dial-hint-idle`, `entry.step0.dial-hint-chosen`, `entry.step0.dial-hint-holding` | Whichever comes closest / Hold the orb to go on / Keep holding… | Same dial hint component. |
| `notice.horoscope.eyebrow` | This week · ${range} | Reading modal eyebrow. |

Width findings from the type scale (content, not type size), for the astrologer / copy pass: the contact-card sentence is now `reading` 20/30 (was 19/28), so 69 of the catalog's sky lines run past 5 lines at 1.6x type on a 320dp device (43 before). The longest is 8 lines.

## Voice: words kept after an on-device error (2026-11-13)

| Key | Ships now | Note |
|---|---|---|
| `voice.error.device` | Couldn’t catch that. Tap to speak again. / No se ha entendido. Toca para hablar otra vez. / Não deu para entender. Toque para falar de novo. | The recognizer can now fail after it has heard words, and those words stay in the page (spec §3.11: "error on-device (words kept)"). "Couldn't catch that" reads as nothing was kept. It may want a variant for when words were kept, for example "The phone stopped listening. What it heard is in your entry." Codex to decide. |

## Loading skeletons: screen-reader labels (2026-11-13)

Read by screen readers only. No visible string is added or changed.

| Key | EN | ES | PT-BR | Note |
|---|---|---|---|---|
| `day.loading` (NEW) | Loading this day | Cargando este día | Carregando este dia | Label of the day page skeleton. Draft, Codex to finalise. |
| `dream.loading` (NEW) | Loading this dream | Cargando este sueño | Carregando este sonho | Label of the dream page skeleton. Dream copy never mentions AI. Draft, Codex to finalise. |
