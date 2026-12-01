---
tags: [architecture]
---

# Awareness Engine

## Session and erasure ordering (2026-10-18 review fixes)

Awareness answers belong to an auth session: sign-out, replacement sign-in and eviction cancel its queue and in-flight claim requests, preventing queued work or late cache writes from crossing into another session. Server refresh, Clear, on/off, claims and GET cadence writes run under the same PostgreSQL user-row lock and transaction, so completed erasure cannot be undone by an earlier writer. Refresh can recreate its bookkeeping after Clear without a page read. The Terms-decline sweep rechecks eligibility in the atomic delete and revokes Apple tokens only for an account actually deleted. These restore existing guarantees without changing the response contract or adding compute families. Verification: `.claude/qa-reports/awareness-bugfix-review-2026-10-18.md`; related context: [[Legal & Privacy]].

`@tides/awareness-engine` (`packages/awareness-engine`) is **the core of Tides from 2026-10-17**. It moves the app from "stores how you feel" to "is aware of how your experience is changing". Tiago's ruling: where the engine conflicts with an older product or philosophy rule, the engine wins. Legal still applies as a **ship gate**, a ledger row per new kind of processing, not as a design gate.

## What it is
- **A generic package with no runtime dependencies.** It is pure, deterministic and seeded, and the caller always injects `asOf`; the engine never reads the clock. It is written to be extractable to its own repository (and later npm) once two Tides consumers use it unchanged.
- **The reasoning chain is observation → hypothesis → confidence → optional question.** It never diagnoses.
- **Every observation carries `evidence`:** the ids of the events it was computed from, each with a role. That is how "why do you think this?" gets answered without generating an explanation.
- **One result vocabulary (slice 2, step 3).** `Observation = ShiftObservation | AssociationObservation`. An association observation carries `confidence.basis: 'statistical'` (`effectKind` ρ / ε² / r², `p`, `q`, `n`, `halfSplit`) and one `{ kind: 'day', role: 'sample' }` evidence ref per row actually used, so `confidence.n === evidence.length`. `@tides/patterns` maps these observations to its unchanged `PatternVerdict` envelope. `analyze()` still returns shift observations only.
- **`confidence.basis: 'heuristic'` is a strength, not a probability.**
  - The **gates** are what control false claims. In simulation, noise that clears the gates has a median strength of about 0.8, the same as a real shift.
  - Consumers threshold on `level` (`low`, `moderate`, `strong`) through `meetsLevel`, never on the raw strength.
- **What Tides keeps outside the engine:** the adapters (`MoodEntry` → `AwarenessEvent`), placement (device or server), copy, persistence and every UI decision.

## How it relates to [[Pattern Detection (v1.5)|`@tides/patterns`]]
`@tides/patterns` is now the **Tides layer on top of the engine**: the frozen weather and moon manifest, the canned copy and the audit envelope.

- **Already moved into the engine (slice 1):** the generic statistics, which are seeded RNG, ranks, Spearman and partial Spearman, OLS, block resampling, the moving-block bootstrap, the one-way permutation, the circular test and BH-FDR. `local-day` and the simulation helpers moved too.
- **Patterns' public API is unchanged:** it re-exports the moved names.
- **Moved in slice 2:** the association pipeline (`detectAssociations`), the generic window assessment (`assessDayWindow`, which `assessWindow` wraps) and the leaning arm comparison (`tertileArmGap`, which `detectLeaning` calls). Besides the golden spec, an old-vs-new differential run gave **0 mismatches** over 1,600 `detectPatterns` cases (default and loosened tuning, 12 of 14 manifest tests exercised), 200 leanings and 200 windows.
- **A golden-output spec pins byte-identical `detectPatterns` / `detectLeaning` results** across the move. Wire contracts (`eventKey`, `templateId`, the `${seed}:${templateId}` RNG streams) must never change.

## Detectors
| Detector | Status | Cost class |
|---|---|---|
| `shift`: recent 14 days against the user's own preceding 16 | **built (slice 1)** | light |
| association (`detectAssociations`) | **moved (slice 2, step 1)**: the generic pipeline (per-test seeded RNG, Spearman / one-way / circular, BH-FDR, floors, season partial, split-half replication, one survivor per group, ranking). `@tides/patterns` builds rows from its manifest and maps findings to its envelope. **Rank fast path landed (step 2):** `spearmanBlockBootstrap` ranks each surrogate by counting over the predictor's sort order and reuses typed arrays — byte-identical to `movingBlockBootstrap(…, spearman, …)` (540-case equality spec, 0 differential mismatches). `detectPatterns` went 133 → 19 ms on Bun and 1,066 → 205 ms on desktop Hermes (≈5×). | resampling |
| themes: `detectThemes` (recurring labels, descriptive), `detectLabelShift` (a label more or less frequent lately; Fisher exact + BH-FDR across every label seen), `detectLabelAssociations` (label ↔ measure through `detectAssociations`) | **built (slice 2, step 4), unwired** | light / resampling |
| trend (Mann-Kendall), change point (Pettitt), gap, deviation | planned | light |

**The `shift` gates:**
- at least 3 points in both the recent and the baseline window;
- the mean moves by at least `meaningfulDelta`;
- Cliff's δ is at least 0.40;
- **the newest week on its own still clears the full delta**, so newer data that contradicts the shift silences it.

**First consumer: the "carrying more" recap** on Journey and Echoes (`apps/mobile/src/modules/tides/awareness/`). It replaced a rule that fired on two entries against two. In simulation it fires on noise 3–6% of the time where the old rule fired 9–18%, with about the same power for regular loggers (≈57–65% for a +1.35-step shift under realistic noise — conservative by design; gate tuning is Tiago's call). One `analyze` call costs ≈25 µs on Hermes. The recap copy was corrected the same day: every line now claims the **word's weight**, never "intensity", and the this-week facts say *this week* even on Echoes (`.claude/design/light-layer-spec.md` §IS.5 truth rule). When the heaviest or lightest check-in is today's, Journey, Echoes and the dormant gathering lane use the `*-today` keys rather than naming today's weekday.

> [!important] Branch rule (Tiago, 2026-10-17)
> All Awareness Engine work lives on `claude/awareness-engine-2026-10-17` and **does not merge to `main` until every gate is finished** (all slices plus their legal ledger rows). Later slices continue on the same branch.

**Themes are never hardcoded.** They are label families an adapter supplies. Tides' server adapter (`apps/server/src/modules/awareness/`) maps three families: the mood word, `UserMemoryFact` themes and keywords. It drops safety-flagged entries and never reads reflection text. Nothing calls it yet: it is the Tides side of slice 4, and legal rows **L58 / L59** gate it.

## Consolidation (done 2026-10-18)
A survey found 12 history heuristics scattered across the server and mobile. Several of them implement the same generic idea two or three times. The generic cores now live in the engine as **history primitives** (`src/history/`), each matching the original's ordering, tie and stop rules exactly:

| Primitive | What it does | Replaces |
|---|---|---|
| `newestWithin` / `findPrevious` | newest items inside an age band, stopping at the first one too old | the server's "since last" lookups and the mobile pressure-turn pair |
| `unanimousSide` | every value strictly beyond a reference by at least a gap | the moon clause's mood side and the server's intensity trend |
| `attachToInstants` | one event per externally supplied instant, within a reach | moon-recurrence station attachment |
| `clusterByLabelOverlap` | greedy, never-merging clustering by shared labels | open-thread grouping |
| `rankCategories` | count, recency and order ranking of a categorical series | the You affect map's slot ranking |

**Tides output must stay byte-identical.** Golden guards hash each heuristic's current output before anything is rewired. There are five `*.golden.spec.ts` files: `_daily-context`, `_moon-recurrence` and `assemble-memory-context` on the server, and `select-pressure-turn` and `read-affect-frequency` on mobile. Each runs 600 seeded cases and asserts that its own grid reaches every branch. A mutation pass on the original code confirmed they catch threshold, tie-order and window changes.

**What stays where it is, on purpose:**
- **Sky echo:** a persisted state machine, which belongs with slice 4 opportunities.
- **`monthKeyword`:** it reads reflection text.
- **Light-reflection recap/invite, gathering, weather-held, week weather, anniversary:** Tides-specific thresholds over tiny generic cores.

**Three weather taxonomies that disagree about thunder are left alone,** because unifying them would change behaviour.

Spec: `.claude/design/awareness-engine-consolidation-spec.md`.

**First emulator pass (2026-10-18), on the demo account `awareness@tides.test`, which `seed:awareness` builds.** Every consolidated surface rendered: the since-last clause in the daily insight, the moon finding, THE WARMTH, the pattern card, "carrying more" and the affect map.

The dev-only `awareness:report` replays 60 days through the detectors and `deriveHypotheses`. It found 10 hypotheses:
- two stable theme associations: work → heavier words, closeness → lighter;
- a recent rise in sleep;
- shift hypotheses that flip about every two weeks on a moon-driven mood. That is the first open question for the UI discussion.

Reports: `.claude/qa-reports/awareness-engine-demo-2026-10-18.md` and `awareness-engine-emulator-pass-2026-10-18.md`.

## UI direction (Tiago, 2026-10-18)
Conclusions become visible in two places:
- **"What Tides has noticed" on You:** a review list of the engine's conclusions in plain sentences, each with "sounds like me" / "not really".
- **Echoes "patterns in your days":** one conclusion at a time. **Never on Today.**

**Rules:**
- Only moderate-or-stronger conclusions appear.
- A heavier/lighter shift appears only after it has held for about two weeks.
- Same-meaning duplicates merge into one sentence.
- "Not really" folds the item away quietly. It never returns on its own, but it can be restored from a "set aside" list.
- Each item names its evidence plainly ("from 12 check-ins since 3 Oct").
- The list holds conclusions, never raw memory themes.

Legal (L58 / L59) is still the ship gate. Brief: `.claude/design/awareness-ui-brief-2026-10-18.md`.

**The sentences** are drafted in `.claude/design/awareness-ui-copy-2026-10-18.md`: `awareness.*` keys in EN, ES and PT-BR. Codex reviews the language.
- **How they read:** invitation, not verdict. No numbers inside a sentence; counts appear only in the evidence line.
- **Theme values carry their own preposition in ES and PT-BR,** so they can't be reused as bare theme names.
- **Canvas:** https://claude.ai/artifact/R9VyKmCgPuChJBLR8fafKF. Spec: `.claude/design/awareness-ui-design-2026-10-18.md`. **Tiago picked B (2026-10-18), amended and redrawn the same day:**
  - **Echoes:** an impression card on the almanac plate, under A PATTERN, with the sentence in pencil. Tapping it opens a `PopupSheet` with the evidence line and "Sounds like me" / "Not really" in its fixed foot, so the answers never scroll.
    - "Sounds like me" inks the sentence, and the card stays inked for the rest of the day.
    - "Not really" folds the card away.
    - There is no "What else" link.
  - **You:** a door that is a twin of the natal-chart door, sitting above it. It carries a new SVG icon, the **tide-line mark**, and the one-line sub "from your days". It shows from the first check-in and opens the review page.
  - **The review page** (redrawn per Tiago's TODO note, canvas v30):
    - the title, then the tide-line mark as a hero on a plate, sized by the natal page's own formula (about 40% of the screen), with the intro as its caption;
    - one impression card per conclusion with no eyebrow, in two groups (shifting, then holding);
    - each card opens the **same popup** as Echoes. On the page a confirmed card stays changeable: the given answer is inked, tapping the other changes it, and tapping the inked one takes it back;
    - set-aside items are quiet lines with "Bring it back".
  - **Journey and Echoes:** the "carrying more" recap stands back while a heavier conclusion is surfaced.

## Slice 4: conclusions reach the user (spec 2026-10-18)
Spec: `.claude/design/awareness-engine-slice4-spec.md`. It's built in two parts: **4a** (engine + wire types + server; **built 2026-10-18, `f1d1cdd1`**), then **4b** (client). Wire types live in `@tides/models` (`AwarenessView`, `AwarenessImpression`, `MemoryTheme`); the server code lives in `apps/server/src/modules/awareness/` (`observe-awareness.ts`, `build-awareness-view.ts`, `adapters/to-impression.ts`, the refresh, view and claim use cases).
- **Pipeline:**
  - It runs on every check-in, at the end of the insight dispatch, and also on the AI-off path.
  - It loads up to 180 days of the user's own entries, runs the detectors (associations once every 7 local days), derives hypotheses, and saves only the changed records.
  - The replay script and the pipeline share one `observeAwareness`.
- **Surfacing:** the engine's `selectSurfaced` applies the rules.
  - Moderate or stronger.
  - Shifts must have held 14 days.
  - A confirmed conclusion stays while the engine holds it.
  - A rejected one goes to set-aside.
  - The engine's `pickDaily` chooses one Echoes impression per local day, stored in the new `AwarenessState` table, rotating away from yesterday's pick.
- **Routes:** `GET /awareness?localDay=` returns the impressions, the set-aside list and today's pick. `POST /awareness/claims` takes confirm / reject / undo; a repeat of the current verdict is a no-op. Restore is an undo.
- **Mood words are stored as dial slots** (0–4), so a user who changes language doesn't split one word into two, and the sentence prints the current locale's word.
- **Never shown:** the feeling-strength shift. It moves with the weight shift, and only heavier/lighter has copy.

## Product decisions for the remaining slices (PO, 2026-10-18)
Tiago set a working mode on 2026-10-18: Fable acts as product owner, Opus takes the engineering decisions, and Sonnet builds. Decisions: `.claude/design/awareness-po-decisions-2026-10-18.md`. Slice 4c spec: `.claude/design/awareness-engine-slice4c-spec.md`. **4c-server built 2026-10-18** (`f1790cbd`, `0cb8b2c9`): migration `20261018180000_add_awareness_switch_and_opportunity` (`User.awarenessEnabled`, `AwarenessOpportunity`), `services/awareness/config.ts` flags, `DELETE /awareness`, `reading-mention.ts` (eligibility judged on the evidence-only score), and `CONFIRMED_PATTERN_RULE` appended only when the clause is present, so the base prompt stays byte-identical.
- **Honest frame:** the engine works from week 3 onward, because the first conclusion needs about 14 days held. It strengthens return through *feeling heard* and *visible stored value*, and is not a day-2 fix.
- **Kill switch:** the server flag `AWARENESS_ENABLED` defaults off. `AwarenessView.enabled` tells the client whether to show the door at all.
- **User switch:** `awarenessEnabled` sits in Settings › Your data and defaults on for every account. Turning it off **stops and hides** everything and keeps the data (PO §8.1). Erasing is a separate press-and-hold, *Clear what Tides noticed*, in the detail screen, backed by `DELETE /awareness`. It works whether the switch is on or off. Ledger row L60 covers both.
- **The review page** is redrawn per Tiago's TODO note: a hero tide-line mark, the intro line, one impression card per conclusion, and the same popup as Echoes. The You door shows from the first check-in.
- **The daily-reading mention was tried and removed (PO §8.5–8.6, 2026-10-18).** A confirmed conclusion was briefly a fourth pattern-line fact. The first harness run found topic repetition: heaviness 18–27% → 42%, and theme clauses injecting "work". The narrowed re-run (shift and word clauses only, a dial gate, 14-day rest) still failed: +7.8 points against a 5-point band, and "this one felt barely bright" recast a bright day. The pre-agreed kill condition removed it. The daily reading is byte-identical to before S4c. Conclusions speak only on the review page and the Echoes card. Reports: `awareness-reading-repetition-2026-10.md` and `-rerun-2026-10.md`.
- **Cadence ledger:** `AwarenessOpportunity` records the Echoes shows. An Echoes impression shown on 3 days without an answer rests for 14.
- **Retention:** closed records are pruned 180 days after closing. Claims are kept.
- **Sleep power check (B0, 2026-10-18):** `.claude/qa-reports/awareness-sleep-power-2026-10.md`, script `packages/patterns/src/simulation/run-sleep-power-simulation.ts`, synthetic data only.
  - At the shipped floor (|ρ| ≥ 0.4 plus replication), a sleep finding almost never surfaces: 6–16% even at a true r of 0.35. Verdict: **no-go**.
  - At 0.3, an r of 0.35 surfaces 24–52% of the time with ≥ 90 days and ≥ 70% of nights recorded.
  - False positives stay ≤ 2% at both floors.
  - The floor is the methodology owner's decision.
- **What the engine reads from the memory record:** only its themes. Keywords were dropped (2026-10-18), because no detector used them.
- **Not in this branch:** HealthKit/Health Connect sleep (only the B0 power simulation and the engine groundwork ride), dream data (the event model only; privacy §3.2-ter promises that nothing is derived from a dream, ledger L61), check-in questions, and a second insight item.
- **Definition of done:** S4a → S4b → S4c → S5-lite → the anti-repetition harness run → closing. The device pass, the legal clearance (L58–L61) and the merge stay Tiago's.

## Status: engineering closed (2026-10-18)
Every slice in the PO's definition of done is built and committed on `claude/awareness-engine-2026-10-17`, unpushed and unmerged.
- **Final check:**
  - engine 435, patterns 140 (golden unchanged), models 31, ui 129, translations 167;
  - server and mobile green apart from pre-existing failures;
  - root typecheck clean, Docker build OK, Bun = Hermes engine hash.
- **What remains is Tiago's gate checklist** in the handoff's "Resume here":
  - the two pre-existing failures to fix;
  - legal L58–L61 with the lawyer, plus the owed "beside your entry" correction on `main`;
  - the Codex review of the strings;
  - the device pass;
  - the Railway flag `AWARENESS_ENABLED` on the server service;
  - his open decisions: the sleep floor, dreams, cadence constants.
- **Device pass seed:** `SEED_EMAIL=awareness@tides.test SEED_AWARENESS_CONFIRM=1 bun run seed:awareness` (`48e21230`) persists Inês's replayed history and state row, so conclusions surface immediately.
- **4c-mobile** (`6d0a6fdf`):
  - the Settings › Your data row *What Tides notices*, with a press-and-hold Clear;
  - an answer change now replaces the earlier verdict (undo, then the new one), so a take-back leaves the sentence unanswered;
  - `use-answer-machine` split into `use-answer-state` and `use-answer-claims` (the 4-value hook rule).

## Device pass (2026-10-18)
**Android emulator: PASS.** It ran 21 checks; 2 were not run (a new account, PT-BR). Report: `.claude/qa-reports/awareness-android-pass-2026-10-18.md`, with screenshots in `awareness-device-pass-2026-10-18/`.
- **Bug it caught:** association evidence is keyed `day:<YYYY-MM-DD>`, and the evidence line counted only `event:` references. So every theme↔mood conclusion was silently dropped. Fixed in `bf420f51` (day references count directly).
- **Environment traps:**
  - a Metro instance in CI mode serves a stale bundle (the app made zero `/api/awareness` calls);
  - `docker restart` doesn't re-read `env_file`; use `docker compose up -d --no-deps server`.
- **iOS: PASS**, all five steps (`.claude/qa-reports/awareness-ios-pass-2026-10-18.md`), on a local debug dev client built onto the iPhone 16 Pro simulator.
- **First open after updating** (the showcase account Mara): the door shows, paired with the natal door; the page shows the empty state. **PT-BR** renders fully.
- **Defect it caught:** the page title reused on the door wrapped in PT-BR and ES, and at the font ceiling in EN, which broke the equal-height door pair. The door now has its own `awareness.door.title`:
  - "Noticed by Tides" / "Lo que Tides notó" / "O que Tides notou";
  - measured against the shipped DM Sans at 1.0 and at the 1.3 ceiling;
  - guarded by a width-budget spec.

## PO acceptance (§9, 2026-10-18)
**Accepted:** S4a, S4b, S4c, S5-lite (dream event model checked in the code) and the rider. Closing waited on the mutation results being reported in the handoff, plus removing the `readingMention` residue.
**Closing decisions:**
- **Sleep:** not this cycle. The floor is methodology's. There is a written revisit trigger.
- **Dreams:** stay event-model only.
- **Echoes cadence:** 3 shows, then 14 days' rest. Re-look at day 30.
- **Detectors:** stay conservative ("when in doubt, quieter").
- **Back chevron:** fixed on the review page in this branch. The chevron row is an in-flow header band that paints nothing, and scroll content is clipped 12pt below it (the Settings `detail-shell` precedent). A chevron that scrolls away was rejected: the page is an overlay with no iOS edge-swipe.
- **Natal and You pages:** they share the hidden overlap, because `ScrollEdgeMask` fades in Light only. They're in TODO for the same per-page pattern; the gradient mask was ruled out.

**Production gate added (legal, L60/L62):** `AWARENESS_ENABLED` stays off until a transfer basis exists for special-category inferences stored in the `us-west2` Postgres, or the data moves to an EU region.

**Legal ruling (2026-10-18):** the conclusions are Art. 9 health data by inference, so the feature needs **explicit consent**. That means a consent record instead of the default-on `awarenessEnabled`, plus withdrawal, retention and export changes. See [[Legal & Privacy]].

**Simplified consent (PO §11, 2026-10-18 late; supersedes the §10 mechanics below):** Tiago fixed the model as Terms at sign-in plus one accept popup after a policy change ([[Legal & Privacy]]).
- **One release on this branch;** the journal-consent branch is retired.
- **S1 (server):**
  - effective = flag, granted and not under 16, with no version lapse;
  - off erases in the request, even with the flag off;
  - `awarenessIntroShownAt` and a `shown` decision for *Skip*;
  - `termsAcceptedVersion/At` and `termsDeclinedAt` with `POST /me/terms`, new accounts stamped at creation, and `LEGAL_DOCUMENTS_VERSION` in `@tides/models`;
  - an hourly `terms-decline-sweep` deletes accounts that declined more than 30 days ago.
- **S1 built (`7095a1bf`):** the consent machinery is deleted, `PruneAwarenessUseCase` keeps the prunes, and withdraw erases in the request. `LEGAL_DOCUMENTS_VERSION` lives in `@tides/models` (mobile re-exports it as `LEGAL_NOTICE_VERSION`). New accounts are stamped in the Google, Apple and email creation paths (`new-account-terms-stamp.ts`), and `POST /me/terms` records the decision. `services/terms-decline-sweep` (`TERMS_DECLINE_DELETE_DAYS = 30`) was proven on a throwaway Postgres: of seven planted accounts it deleted exactly the two due. Server 3,080/3,080.
- **The branch carries privacy 1.11.1** (PR #222, merged locally as `d87b0242`), so 1.12 builds on it.
- **Consent popup copy (`b0416bd2`, `.claude/design/consent-popups-copy-2026-10-18.md`):** the awareness intro reads *"What your entries can show you"*: four lines, *Turn it on* / *Skip*. The Terms sheet gets Accept / *Not now*, and a one-time exit haze names the 30 days and that the journal and account are deleted (the haze needs the multi-line variant, S2). The off toast says what it noticed and your answers are gone.
- **Consent popups design (`7e47e24d`, canvas T1–T8 and I1–I4):**
  - Read-only Today uses the dial's **settled** state: the orb stays, the prompt and dots leave, and one line says "Reading only, for now. Touch the orb to see what changed". A touch on the orb reopens the sheet.
  - The exit haze lives inside the sheet, not in the two-line toast.
  - Any way out of the intro counts as *Skip*.
  - Specs: `consent-s2-client-terms-spec.md` and `consent-s3-client-awareness-intro-spec.md`.
- **Hardening from Codex's review thread (`c0f6ddcb`):**
  - Awareness erasure is serialised against concurrent refresh and claim writes (`awareness-transaction.repository.ts`, `awareness-concurrency.spec.ts`).
  - The decline sweep deletes through `DeleteMeUseCase.executeIfStillDue`, which re-applies the due condition inside the delete. An account that accepts the Terms between selection and deletion is not deleted.
  - Server 3,093/3,093.
- **S2 built (`fcc7c8a9`):**
  - `LegalNoticeModal` gains Accept and *Not now*, which post `POST /me/terms`. A backdrop or Back records nothing, and opening a document link no longer acknowledges.
  - An in-sheet decline haze names the 30 days and that the journal and account are deleted.
  - Read-only Today uses the dial's settled state, and a touch on the orb reopens the sheet.
  - Settings shows a reopen line.
  - The sheet never shows when the server holds the current version.
- **Documents drafted (`c71e9de6`):** Privacy 1.12 and Terms 1.7 in EN/ES/PT-BR (see [[Legal & Privacy]]). Codex review pending.
- **S4 wiring and S3 built (`80890395`):**
  - `LEGAL_DOCUMENTS_VERSION` is `privacy:1.12|terms:1.7`, with the What-changed blocks (the age line now 16). `LEGAL_NOTICE_PUBLISHED_AT` is untouched until the post-deploy commit.
  - **Offerable needs the current Terms:** `isAwarenessOfferable` takes the birth date and `termsAcceptedVersion`, and a grant without them is a 422. Effective (`isConsentEffective`) checks age only, so an account already granted keeps working on stale Terms. That is a default choice; Tiago may reverse it.
  - **Age 16 on both wheels:** `latestBirthDate` / `clampToLatestBirthDate` in `common/lib/latest-birth-date.ts` cap the onboarding and Settings wheels at the sixteenth birthday.
  - One `RecordTermsInput`, the `@tides/models` type.
  - **S3:** `AwarenessIntroPopup` over Today. Its rule is `isAwarenessIntroDue`, latched once per launch; the check-in fact is read at hydration, so a fresh sign-in sees it on the next launch. Turn it on posts `granted`; Skip and any other way out post `shown`. Clear and its strings are deleted.
  - **Mutation:** intro rule 9/9; offerable/effective 3/3; latest-birth-date 2/6, with four equivalent survivors.
- **Codex browser checks (`1099baae`):** the prompt is `.claude/legal/codex-browser-checks-prompt-2026-10-18.md`. It covers the Railway region and DPA, the DPF listing, ANPD 19/2024 and 32/2026, the citations still marked "(verify)", the Play/App Store forms (health, target audience 16+) and the live-document baseline. It is read-only, and its report goes to `tides-legal` for the ledger.
- **First device round on Tiago's Xiaomi (2026-10-18, debug build against the local server):**
  - Mara's account showed Accept → intro → Turn it on working end to end.
  - The demo `demo@tides.test` was re-seeded with the awareness story: 5 impressions, and the Echoes card is "work goes with heavier days".
  - **The local DB drift is repaired:** the pre-rewrite columns `awarenessEnabled` and `awarenessDisabledAt` were dropped and the current migrations applied. Any other local database needs the same repair.
  - **Tiago's five asks, built (`f5b97ee0`):**
    - Sources: the designer spec `awareness-device-feedback-2026-10-18.md` (canvas https://claude.ai/artifact/6FNUM3tkASXTSbx7bPwjoB) and the psychologist's copy `awareness-device-feedback-copy-2026-10-18.md`.
    - Tiago picked the section titles *Para leer sin prisa* (essays) and *Espejos* (doors).
    - `PopupSheet` gained an opt-in `fit="content"`, used only by the impression popup.
    - The evidence line reads "from N check-ins, across M moons", where M = floor(elapsed days / `SYNODIC_MONTH_DAYS`), with tonight's `MoonPhase` glyph.
    - `CommitButton` gained `accessibilityHint`.
    - The designer's "found, not asked" list is not built and waits for Tiago's opt-in: the same button pair on the intro popup, fit-content for the other popups, and the gathering's local moon constant.
    - **Console audit (2026-10-18 evening):** Claude's independent audit of Codex's checks (`.claude/legal/claude-findings-audit-2026-10-18.md`, verified in Tiago's Brave session) and Codex's console follow-up found:
      - **production Postgres has no backups** (Hobby plan);
      - **2 real granted `consent:4` questionnaire consents with 2 responses** (so `QUESTIONS_ENABLED` was on in production);
      - a staged, unapplied change on `tides-mobile`.
      **Parked the same night (Tiago, under 20 active users):** the reconciliation was cancelled, and every legal and ops item, backups included, now lives in `TODO.md` → "⏸ Parked until Tides has users". Backups wait until Tides has several users. The only legal work that still happens is fixing a document sentence that a shipping change would make false. #legal #ops
    - The asks:
    1. You page order: questionnaire, then a titled essays section, then a titled section with the awareness and natal doors.
    2. The review page's intro becomes a plain "how this works" line.
    3. The gap between the review groups goes.
    4. The impression popup's height follows its content, and the evidence line counts moons with a glyph. The count is entries, never elapsed days.
    5. The Terms sheet uses the questionnaire's active/ghost button pair.
- **Second Xiaomi round (2026-10-18 night), all on PR #221:** #design #awareness
  - **Today held view (`96614aa6`):**
    - `MoodOrb`'s layout box is the glow, twice the orb's size. Light had compensated with a negative margin that Dark lacked, so the orb sat in different places.
    - Now the `Pressable` is exactly orb-sized and the glow overflows it visibly. The held block is centred between the header and the tab bar, the same in both themes.
  - **Impression text matches the Echoes pattern card (`f4f8b0d7`, `26a548f1`):** `contactBody` roman in `text.measure`. Pencil and ink now differ by colour only, and the mood word stays italic. The review intro spans the full gutter width.
  - **Undo (`c0a26953`):**
    - The ack row is a column, with Deshacer below the phrase.
    - The review page's restore releases its frozen view when the claim settles, not after the 6 s `essayDeclineHold`; `use-restore-hold.ts` is deleted.
    - The popup's Undo sends the verdict that restores `before` (`confirm` / `reject` / `undo`). The server's auto-undo on a replaced verdict (`6d0a6fdf`) stays, because take-back must still leave an impression unanswered.
  - **Ship prep:** `AWARENESS_ENABLED=true` is set on Railway `tides-mobile` production with `--skip-deploys`; no other variable is missing. On merge, `start:prod` runs `prisma migrate deploy` (4 additive migrations). PR #221 is marked ready, and the deploy order is in its description. #ops
- **Fix from Codex's review thread (`323a0f98`):** awareness claims are bound to the auth session they were made in, so a queued answer cannot replay under another account after a sign-out or sign-in.
- **S2:** the Terms popup (Accept / *Not now*, client-only read-only mode).
- **S3:** the awareness intro popup (`PopupSheet` + `TideLineMark`, *Skip*, once per account after the first check-in; the inline Settings switch stays, *Clear* is removed).
- **S4:** Terms 1.7 and Privacy 1.12.
- **S5:** the gate.

**PO consent decisions (§10, 2026-10-18):**
- **Shape B:** consent happens in the Settings detail. The page behind the You door shows one invitation with every consent element listed, an affirmative button and *Not now*. *Not now* writes nothing, and the invitation reads the same on every visit. It never appears on Echoes, Today or a notification.
- **Withdrawal W1:** switching off is withdrawal. A time-driven server sweep erases what was noticed 30 days later unless it is switched back on. *Clear* erases at once and leaves the consent standing.
- **Nothing cut:** all four families stay. The strength shift is no longer observed.
- **Consent record:** columns `awarenessConsentGrantedAt` / `Version` / `Locale` / `WithdrawnAt` on `User`, with per-locale versions in `AWARENESS_CONSENT_VERSIONS`.
- **Effective check:** flag on, consent granted, and the version current for the stored locale.
- **Under 16:** an account whose stored birth date shows under 16 is never offered it (`offerable`).
- **Re-look:** at 60 days, under 1 in 5 granted means the copy is re-read; under 1 in 10 at 90 days means the flag goes off.
- **Slices:** C1 the consent record, C2 the sweep and prune order, C3 the surfaces, C4 erasure and export, C5 privacy 1.12 and the notice, C6 the gate run. Specs live in `.claude/design/awareness-consent-*`.
- **C1 built (`577ef62c`):**
  - `POST /awareness/consent` grants (refusing an outdated version or an under-16 account, and creating `AwarenessState` in the same transaction) or withdraws (keeping the grant fields).
  - `/me` carries `awarenessConsent` and `awarenessOfferable`. `AwarenessView` gains `consent` and `offerable`, and `enabled` now means effective.
  - The `awarenessEnabled` / `awarenessDisabledAt` columns are gone. They were never shipped; the unmerged migrations were rewritten with no `DEFAULT true`.
  - The Settings toggle calls the new route. The real consent surfaces are C3.
- **C2 built (`8a590486`):**
  - `SweepWithdrawnAwarenessUseCase` runs per user, before any flag check, at the top of the refresh and in `GET /awareness`. It erases 30 days after a withdrawal, or 30 days after a newer consent version was published. Otherwise it prunes closed records older than 180 days and orphaned claims.
  - `services/awareness-sweep` runs hourly and interval-locked: one selection query, at most 50 erasures per tick, regardless of `AWARENESS_ENABLED`.
  - The strength signal is gone, with the shown view byte-identical. A dreams-guard spec is added.
- **C2b committed (`238f77c5`):** stop reading intensity (E1); a re-grant runs the erase first (E2). **The theme families stay**: Tiago reversed the PO's §10.9 cut ([[Direction 2026-10 — Extension of the Person]], PO §10.10). **E3** (themes kept only under consent, and emptied on Clear and erasure) waits on legal's ruling on the stored themes and on the journal-consent PO pass.
- **The consent copy and C3 design are committed (`78386ea9`).** The copy is legal-checked (L67). The canvas has frames K1–K11b: the Settings row reads On/Off with no inline switch; the page ends with a way to switch off.
- **Codex copy review committed (`e89d37d3`):** 22 strings changed, among them tentative wording for the theme-shift and word-shift conclusions and the ES carrying-more recap. Report: `.claude/qa-reports/awareness-copy-review-2026-10-18.md`.

## Slice 4b: the client, built 2026-10-18 (`75d13265`)
- **Data:** `apps/mobile/src/modules/tides/awareness/` holds the API (`awareness.api.ts`), the view, claim and answer-machine hooks, a claim queue with quiet rollback, and the pure renderer (`render-impression.ts`). The mood word is the current locale's `today.mood.<slot>`. The evidence uses the day form (≤ 31 days, `awareness.month.day.*`) or the month form (`tu.natal.scene.month.*`).
- **Shared components:** one impression card and one popup (`ImpressionCard`, `ImpressionPopup`, `ImpressionFoot`), used by Echoes (`echoes/impression-card/`) and by the page. `PopupBody` gained an `ink` register. `QuietAction` (`@tides/ui`) gained `selected`.
- **You:** `AwarenessDoor` shows from the first check-in when `view.enabled`. `AwarenessReview.view.tsx` is hosted like `NatalSky`, with the hero, the groups and the set-aside lines.
- **Recap:** `selectLightReflection` / `selectEcoNoticing` take `carryingMoreStandsBack`, which is true while a `shift.heavier` impression is surfaced.
- **The tide-line mark:** `modules/tides/components/tide-line-mark/`.

## Built after 4c (2026-10-18)
- **The old-build gate (PO §8.4):** the refresh runs only for accounts whose `AwarenessState` row exists. The first `GET /awareness`, from a build that carries the feature, creates it. Nobody is processed on an old build that has no switch and no notice.
- **Retention while off:** `User.awarenessDisabledAt` (migration `20261018200000_add_awareness_disabled_at`). 180 days after switch-off, `sweep-disabled-awareness` erases everything Clear would. It runs at the top of the refresh and on `GET /awareness`, never on a cron.
- **Stored context:** on mention days `contextJson` stores the pattern as sent (`monthKeyword: null`, never the confirmed clause). This is corrective only, and the wire shape is unchanged.
- **S5-lite engine** (`f5064287`):
  - `SignalSpec.optional { minCoverage }` with `signalCoverage` (in `src/signal-coverage/`; a folder named `coverage/` is gitignored);
  - the `SleepEvent` and `DreamEvent` types; `dreamEvent()` and `isAiEligible`, which always reject dreams;
  - a test-only lagged cross-kind association.
  - Nothing reads health or dream data.
- **The anti-repetition run** (`.claude/qa-reports/awareness-reading-repetition-2026-10.md`): form repetition is unchanged with the clause on, but topic repetition rose (heaviness 18–27% → 42%). The theme→mood clause put "work" into readings where the sentence never mentioned it. The fix is with the PO (§8.5). `AWARENESS_IN_READING_ENABLED` stays off.

## Placement on mid-level devices
| Detector class | Measured or estimated cost on a mid-range phone | Runs on |
|---|---|---|
| light | under 10 ms | device or server, same code |
| resampling over server data | about 6–8 s on Hermes before the fast path; ≈0.6–0.8 s on a phone after it (205 ms desktop Hermes × 3–4) | **server**, during check-in dispatch (≈19 ms per evaluation, no longer blocking the event loop for ~230 ms) |
| resampling over device-only data (sleep, dreams later) | about 0.3–0.5 s per test after the fast path | device, once a day, time-sliced, cached |

Plan B, in this order:
1. sequential early-stopping p-values;
2. stay silent on that class of device;
3. **never** quietly upload health data as a workaround.

Bun and Hermes produce matching output hashes.

## Hypotheses (slice 3, engine side built 2026-10-17)
`deriveHypotheses` turns observations into hypotheses. It's pure: the host passes `asOf`, the user's local `asOfDay`, the days they checked in, and which detector families ran this time (`evaluatedKinds`), so a weekly association run never decays the daily shift records. Exact formulas: `.claude/design/awareness-engine-slice3-spec.md`.
- **A readable, period-free key.** For example `shift:mood.weight:higher` or `label-shift:memory.theme:work:more`. The *subject* is the key without its direction.
- **Two clocks, Graphiti-style:**
  - `validFrom` / `invalidAt` say when the claim held in the user's life;
  - `recordedAt` / `expiredAt` say when the engine believed it.
  - **Contradiction is a mutually exclusive observation of the same subject** at moderate or above (any statistical one counts). It closes the interval and keeps the record; it never deletes. A `low` opposite observation is noise. The split-half route already lives inside the detectors, so at this layer a failing recent window shows up as absence.
- **User feedback is append-only claims** (`confirm`, `reject`, `undo`), and status is the fold over them.
  - A rejection silences its key for good, until the user undoes it. It is a different status from `expired`, and it wins over it.
  - A confirmation covers only records recorded at or before it, doubles the support half-life (13 → 26 active days) and adds `ln 9` to the log-odds.
- **Support is an EWMA that freezes on days with no check-in:** no evidence is not counter-evidence. Below 0.15 support, or 180 days unseen, the record expires.
- **Confidence is log-odds** (prior 0.3, a per-run likelihood ratio by level, minus contradiction and age). A fresh strong shift becomes only a *moderate* hypothesis: an observation is not yet a belief.
- **Evidence is weighted per id,** so overlapping runs never double-count and `removeEvidence` re-scores exactly what a deleted entry contributed.
- **Storage: server Postgres** (Tiago, 2026-10-17), behind the `AwarenessRepository` port. Device-only sources may get a device-side store later.
  - The additive migration `20261017120000_add_awareness_hypotheses` adds three tables: `AwarenessHypothesis`, `AwarenessEvidence` (weighted, saved as a diff, indexed by user and evidence id) and append-only `AwarenessClaim`. All three cascade from `User`.
  - `PrismaAwarenessRepository` lives in `apps/server/src/modules/awareness/repositories/`.
  - The export ([[Legal & Privacy]]) carries `awarenessHypotheses` and `awarenessClaims`.
  - **Slice 4 wires the writes** (see above). A fourth table, `AwarenessState` (migration `20261018120000_add_awareness_state`), holds the association run day and the daily Echoes pick; it cascades from `User` and is in the export. Legal rows L58 / L59 still gate users seeing it.

## Planned domain model (later slices)
- **Events can arrive from any source:**
  - **Dreams** are `kind: 'dream'` on the same `localDay`, `aiEligible: false` for good. A lag-1 dream → day association is planned.
  - **HealthKit sleep** is optional. Missing data means no event, never a zero, and coverage gates keep a sparse source silent.

Related: [[Packages]] · [[Pattern Detection (v1.5)]] · [[Memory Foundation]] · [[Mobile App]]
**Resuming work:** `.claude/design/awareness-engine-handoff.md` is the living handoff, updated each session. It holds the standing rules, what's done, the next slice and the open decisions. The differential harness is `.claude/qa-harness/awareness-differential/`.

Source: `.claude/design/awareness-engine-2026-10-17.md`, `.claude/design/awareness-engine-oss-research-2026-10-17.md`, `.claude/design/awareness-engine-handoff.md`
