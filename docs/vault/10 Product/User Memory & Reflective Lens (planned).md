---
tags: [product, tides-plus, ai, planned]
---

# User Memory & Reflective Lens (planned)

Planned direction, decided in the essentials by Tiago on **2026-08-18**. Canonical
source: `.claude/plans/user-memory-lens-and-depth.md` (plus the Phase 1 prompt
spec `.claude/design/daily-insight-depth-brief.md`). When this note and those
files disagree, the source files win.

Three requests, one thread: Tides has no memory of the person, so each AI
insight can only mirror a single day back. Memory (what the user has been
carrying), a lens (a stance to reflect from), and prompt depth (something to
say beyond paraphrase) are one feature seen from three sides.

## Decided

- **User memory is the Tides+ core.** Extraction, injection, and callbacks run
  only for premium/trial users — memory is the named difference from the free
  tier, the heart of [[Tides+ Monetization]] conversion. Framing: a Tides+
  companion that knows what the user has been carrying — felt through the
  existing surfaces (daily insight, weekly reflection, callbacks), **not** a
  chat box or new tab. "Our own model trained on entries" stays a direction,
  not a build.
- **No second OpenAI call.** Extraction rides the existing daily/mindset call
  (JSON response widened with a `memory` block: keywords, mood signal, themes,
  optional open thread). Facts land in a new `UserMemoryFact` table; a pure
  `assembleMemoryContext` builds prompt context at call time — no stored
  AI-authored profile prose. Backfill over existing entries at trial
  start/conversion (sweep-paced) so the companion "already knows" a converter.
- **Callbacks** ("a week ago you wrote about being let go…") inherit Sky Echo
  discipline: Journey carousel only, `resurfacingEnabled` gates them, safety-
  flagged entries never surface, invitation register — see
  [[Engagement Mission]] (this unparks Phase 4's "then vs now").
- **Every AI insight carries the lens** (`User.reflectionLens`:
  gestalt · psychoanalysis · cbt · neo-spiritual; default `gestalt`, chosen in
  Settings via the wheel `choice` pattern). Free tier included — lens is
  prompt-only, zero marginal cost. **Canned content never gets the lens**: the
  Eco catalog stays Gestalt for now, later rewritten toward lens-neutral
  generic language (separate backlog item). See
  [[Insight Voice & Multilingual Pipeline]].
- **Model by tier.** Free stays `gpt-4o-mini`; Tides+ surfaces use a more
  expensive model via `OPENAI_MODEL` / `OPENAI_MODEL_PREMIUM` env config;
  `ai_cogs` logs the actual model per call.
- **Weather is GPS-anchored or absent.** Weather enters insights only with a
  real GPS fix; location off or unavailable → null, no softened phrasing. This
  ratifies the existing gate — see [[Weather Anchoring]].

## Phases

1. Depth now — prompt rework per the depth brief + model-by-tier config rail.
   **Shipped** (PR #103, merged 2026-08-19).
2. Memory foundation (the focus) — facts table, assembly, injection, paywall
   stanza ×4. **Built 2026-08-19** — see [[Memory Foundation]] for the shipped
   architecture; the controlled vocabularies, language split, and cosmology
   guard live in `.claude/design/memory-vocabularies.md`.
3. Lens — column, settings row, per-lens system blocks. **Built 2026-08-19**
   (branch `claude/phase-3-lens`, stacked on Phase 2). Three decisive rulings,
   all ratified in the plan's §5 Decided list: **gestalt appends no stance
   block** (the baseline system text *is* the gestalt stance; only a chosen
   non-default lens appends its depth-brief §11 block, so the default path
   stays byte-identical and Phase 5's validator risk is proportional to lens
   opt-in); **one shared themes vocabulary across lenses** (the lens is
   provenance on each `UserMemoryFact`, never applied to extraction — per-lens
   vocabularies would fragment recurrence); composition order is
   **baseline → lens → memory** (memory last because it restates the OUTPUT
   shape). Settings: own `reflection` section (index 3), names-only wheel, the
   current lens as the root row's sublabel; the four stance names are the
   descriptions ("What's here now" / "What repeats" / "The thought
   underneath" / "The day, listened to"); the leaf prompt carries the
   reassurance ("Only the writing changes."). Copy + rationale:
   `.claude/design/lens-voices.md`; stance blocks: depth brief §11.
4. Callbacks + conversion/trial backfill. **Built 2026-08-19** (branch
   `claude/phase-4-callbacks`): the thread card as the third memory face on
   the Journey carousel (anniversary > echo > thread, tap opens the source
   day), and the extraction-only backfill on trial start AND conversion
   (plan §5.8 closed as "both") — cheap model, ~$0.007/conversion worst
   case, sweep-paced. See [[Memory Foundation]] §"The companion is felt";
   card copy + rulings in `.claude/design/callback-card-copy.md`, the
   extraction prompt in depth brief §12. Also 2026-08-19: **the Ollama
   local-dev AI provider was removed entirely** (Tiago's call — dev tests
   against real OpenAI when needed; canned fallback covers the rest).
5. Recall everywhere — weekly, horoscope, natal story; lens on the
   validate-loop surfaces.

Open: backfill trigger (trial start vs conversion vs both — decision parked to
Phase 4). The premium model is decided: `gpt-4.1` won the 2026-08-19 four-locale
eval and is live via `OPENAI_MODEL_PREMIUM`. The legal workstream (privacy docs,
DPIA, disclosure copy for stored memory) was **parked by Tiago's call,
2026-08-18** — but Phase 2 is the phase that creates the new stored personal
data, so it un-parks before memory ships to real users; see [[Legal & Privacy]].

## Settings copy re-authored for clarity (2026-08-24)

Founder review found the lens row's copy ("La mirada de ${appName}", options like
"El día, escuchado") incomprehensible in the field — Tiago himself could not
tell it controlled the post-entry AI reflection. All `you.reflection.lens.*`
and `you.data.resurfacing.*` strings were re-authored in the four locales
(commit `81a57283`): the row now states the mechanism (a short reflection
arrives after each entry; this picks what it attends to), each option carries a
concrete one-line note, and the resurfacing aside no longer overclaims — it
names that anniversary returns are ungated by the toggle (only sky-echo and
memory threads are). This applied a new standing voice rule from Tiago,
2026-08-24: **"a direct message with a poetic touch," never "a poem with a
message"** — a label's first job is to say what the thing does; poetry rides on
top of that clarity. The rule governs all future user-facing copy, settings
especially. See [[Philosophy — Three Pillars]] for the register it refines.
