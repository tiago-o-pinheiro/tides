# Pending from the refactor

Features from the Desenredar refactor (branch `claude/desenredar`) that Tiago has parked. Nothing here blocks the release. Each item says what is already built, what is missing, and what it would take to turn it on.

## Dream tagging: parked, possibly a Tides+ depth later (Tiago, 2026-10-29)

Tiago: *"No dream tagging for now, we may have it later for premium users."*

**What it is.** Each new dream is screened for self-harm (OpenAI Moderations) and sent for one extraction that tags it with the themes, people and places it mentions, so the dream links to days that share them. There are no meanings and no predictions. Plan: `.claude/plans/hito3-plan-2026-10-29.md` §2–§4 (local).

**State: built on the server, switched off.**
- Commit `9b764ace`.
- **Code:**
  - `DREAM_MEMORY=off|admins|all`, which is off when unset, in `apps/server/src/services/day-page/dream-memory-config.ts`;
  - screening in `modules/dream-entry/use-cases/_screen-dream.ts`;
  - extraction in `dispatch-dream-memory.ts` and `record-dream-labels.ts`;
  - the `DreamLabelMention` table;
  - the `memory-dream` surface at the `light` effort.
- **Gates:** the flag reaches the user, AI reflections are on, dreams are on, and there is no safety flag. With the flag off, no dream text goes anywhere.
- **Reads that already handle dream labels:** `GET /labels/:id/sources`, `PUT /dreams/:id/labels/:labelId`, dream sources in `/echoes/overview`, and dream mentions in the export. With the flag off they simply return no dream labels.
- **Leave it in place: it is a flag, not a removal.** Don't delete it as dead code.

**Not built (deliberately, while parked):**
- dream label chips and corrections on the dream page;
- the extraction poll;
- dream rows on label pages;
- the mobile handling of Ecos dream sources.

The mobile dream copy says nothing about AI.

**To turn it on:**
1. **Tides+ reactivation:** 500 monthly active users or 2027-03-01 (CLAUDE.md, §A.8). Decide then whether it is a Tides+ depth; the gate would go next to the existing tier checks.
2. **Cost sign-off from Tiago.** The planning estimate, never measured: about $0.0017 per dream at 1,000 characters and $0.0022 at 5,000, on `AI_MODEL_LIGHT` (gpt-4.1-mini). At 1,000 monthly users with 20% writing 4 dreams a month, that is about $1.34/month. Moderations is free. Re-measure on the synthetic harness before the sign-off: `.claude/qa-harness/memory-2026-10/hito3-dream-*`, offline today.
3. **Legal (H3), before the flag moves:** the dream block in `PENDING_LEGAL.md` (Hito 3 → "3B"). §3.2-ter, §3.7-bis, §6.4, Terms §5, `legal.notice.privacy.dream-memory`, `you.data.dreams.prompt` and the store disclosures must say dreams go to OpenAI.
4. **Mobile:** build the four missing pieces listed above.
5. **Rollout:** `admins` on Tiago's account with the updated documents accepted, then his live check, then `all`. There is no backfill of earlier dreams.

## Reply quality: fine-tuning the answer to a reply on Today's entry (Tiago, 2026-10-29)

Tiago, after real use of v11 on the phone: *"Sigue dando un feedback de mierda, pero lo dejamos y seguimos, esto es solo ir haciendo un fine tuning del modelo luego."* Don't iterate on it now. The harness bar passes (canned 12/4/6%, invented pairs 1/0/0) and still misses what he wants.

The real case, local DB 2026-10-29:
- **Entry:** a collective layoff at work, «si me echan o me voy, cobro una indemnización y tengo 2 años de paro para descansar y reorganizar mi vida», and worry about keeping the same salary.
- **Turn 1:** his reply «Tomaría tiempo para encontrar un trabajo que me guste… dedicaría más tiempo a mis proyectos personales… una economía que dependa más de mí» got back «Dedicarías más tiempo a tus proyectos personales y a crear una economía que dependa más de ti.» It is a shortened mirror with no link to the entry. The obvious link was right there: the two years of paro are the time for exactly this.
- **Turn 2:** «Si, que sugieres con lo que ya me conoces» got «Queda escrito.» He asked Tides to use what it knows about him, but the design forbids both advice and an AI turn 2. That is a product decision for Tiago, not a tuning task: the 2026-10-18 "extension of the person" direction pulls against the no-advice and fixed-turn-2 rules.

**When resumed:**
- [ ] Build fixtures from real entries like this one: long, with several threads, and a reply that elaborates a plan. The 33 harness fixtures are short, single-thread and cooperative, which is why it passes there and fails here.
- [ ] Consider gpt-4.1 or a fine-tune on the `entry-reply` surface. Either is a cost sign-off.
- [ ] Decide whether turn 2 may answer a direct request.

Code: `apps/server/src/services/ai/reply/*` (`f8f7fcfe`). Harness: `.claude/qa-harness/memory-2026-10/`.

## Tides+ veils: the redesign removed two of their surfaces (2026-10-29)

CLAUDE.md keeps the paywall, trial, stanza and veils dormant in the code until reactivation. The approved redesign removed two surfaces the veils lived on:
- **Journey weekly invite** (the carousel's `weekly-invite-face`): deleted with the special-cards carousel in Hito 3B mobile part A. The Journey carousel is gone, and the weekly letter now lives on Ecos.
- **Old Eco hero veil:** deleted with `Echoes.view` in 3A M6 (`184049d9`).

**Still in the code, dormant:**
- the gating logic, `apps/mobile/src/modules/tides/lib/tides-plus-invite-gating.ts` (restored with its spec);
- the paywall module;
- the glimpse note;
- the Ecos top-slot reading invitation.

**At reactivation:** design where a quiet veil sits on the new surfaces (the Ecos weekly letter card, El cielo's horoscope) with `designer`. The old faces are in git history, before part A's commit.

## Tú redesign: questions door and evidence rows (2026-11-04, branch `claude/familiar-claro`)

- **D1: re-offering the questions.** Tú no longer composes `QuestionsOffer`. Showing it again needs a new placement and new copy, decided with `designer`. The component, hook, flow, answers, export and deletion stay in the code; the server `questionsEnabled` flag is still the gate.
- **D6: `evidence.entries` wire request.** Additive and deferred: the awareness view would carry, per impression, the entry ids (or local dates, chosen word and label) it rests on. Tú and the review show one evidence line in months, with no count, until then. It goes to Tiago with the next additive server batch. It unlocks R6-4 rows and «Ver los N días».
- **Dead keys left in place** (no key removal): `you.map.*`, `you.section.doors.title`, `awareness.door.*`, and the `affectMap` styleguide token. Remove them in one later catalog and styleguide task.
