---
tags: [product, design, architecture]
---

# Dream Journal

**An opt-in place to write down a dream, next to your days.** Gestalt, not interpretation (Tiago): it does not matter whether the dream is from last night or last week, or remembered exactly — *what surfaces now is the material*. Tides gives **no meanings**. A dream is kept and shown back beside the person's days. Hito 3B adds server support for literal labels shared with days; `DREAM_MEMORY` remains off. The original mobile flow was built in PR #192 (2026-10-09) and is unchanged by this server task.

## Hito 3B server (2026-10-29)

The server accepts 5,000 characters. Clients older than 1.3.0 (including undeclared versions) cannot replace a stored long dream with a short cut; word and slot edits still apply. The shipped mobile composer remains at its current limit until its own release.

Eligible new or changed text is screened in full only when `DREAM_MEMORY=off|admins|all` reaches the account, AI reflections are enabled and the dream journal is enabled. Unknown/unset is off. A null verdict remains unknown and retains a prior true flag. Flagged dreams stay readable with support and no surfaced labels. There is no later catch-up for a save made with the gates off.

Literal labels use the shared `UserLabel` registry and separate cascading `DreamLabelMention` rows. Dreams never become waking facts, affect, Awareness, patterns, weekly inputs, replies or thread offers. Extraction uses the existing drop-only dispatch queue, configured light effort and at most four claimed text hashes per dream. `memoryPromptVersion` holds a bounded version/hash marker for restart-safe A→B→A idempotency; exported provenance strips the operational hashes. Corrections preserve removal tombstones and edits refresh exact spans.

New server reads: optional labels and keyset paging on the existing dreams array; `/dreams/:id/page` with persisted civil D−1/D day links; `/labels/:id/sources` with separate day/dream rows; batched optional `diaryCard` summaries on the unchanged mood-entry array. Ecos includes live dream mentions. Export version 2 keeps every prior key and adds nullable dream safety, provenance and dream corrections. See [[Memory Foundation]] and [[Server]].

The remaining mobile-flow notes describe PR #192. Their former unconditional no-screening/no-memory statements are superseded by the gated server behavior above. The flag has not been activated.


Spec: `.claude/new-features/02-dreams.md`, with the entry flow in `specs/design-02-revision.md` (which supersedes `design.md` §6–§7 for the sheet) and every word in `specs/copy.md` §13 — local, untracked files in the main checkout. **The code wins over the spec where they differ.**

> [!danger] Release blocker
> The privacy-policy dreams paragraph (`.claude/legal/privacy-dreams-draft.md`, Privacy **1.11**) must be published **in the same release** as this client (H3). See [[Legal & Privacy]].

## The switch

- **Settings › Your data › Dream journal** (`you.data.dreams.*`), placed after *Entries that return*, using the existing row-and-detail toggle pattern. **Off by default**; stored on the server as `User.dreamJournalEnabled Boolean @default(false)` via `PATCH /me`, so it follows the user across devices. **Nobody is migrated.**
- Its handler lives in its own hook (`use-dream-journal-toggle.ts`), so `useSettingsTogglePrefs` keeps four returns. Switching on shows one acknowledged haze (*"On. When you hold the orb, you can bring a dream."*); switching off says nothing; it uses `patchMe`, not the outbox, so offline it fails gently with the shared unmet haze.
- **Off means nothing changes** — the sheet opens straight on the shipped moment steps at 92%, and the 18 shipped `EntryFlow` cases pass unchanged. **Turning it off keeps existing dreams**, still visible on Journey and still in the export.
- The feature is also gated by the build-time [[Platform Feature Matrix]]: `dreamJournalOn(user, usePlatformFeature('dreams'))` is true only when the platform carries dreams **and** the user switched it on.
- The legal-gated Settings aside (*"…never sent to an AI"*, copy §8.5) is **not shipped**: it is a negative claim that waits for the policy. The detail uses the row prompt as its aside until legal clears it.

## The flow

With the journal on, holding the orb on Today raises a **choice face** — *"What are you bringing today?"* — with two doors: **A moment** · **A dream**. **Both doors always show.** A door the day already has shows its *kept* form (*"Today's moment"* / *"Today's dream"*) and opens that item for editing.

| Today's state | Entry point | Moment door | Dream door |
|---|---|---|---|
| Nothing kept | hold the dial | → step 1 (intensity) | → dream step, with the dial's word |
| Moment kept | **re-hold the held orb** | → edit today's moment | → dream dial (unseeded) → dream step |
| Dream kept | hold the dial | → step 1 | → dream dial (seeded) → edit the dream |
| Both kept | re-hold the held orb | → edit the moment | → dream dial (seeded) → edit the dream |

- **A moment and a dream coexist on the same day, in either order.** One dream per day (Tiago's decision). Same-day editing mirrors moments (`PATCH /dreams/:id` 403s `PAST_ENTRY_LOCKED` once the day has passed).
- **The dream step** holds the dial's word plus the text (≤ 500): no intensity, no place, no daily prompt ([[Daily Journaling Prompts]]), no light. *"The dream, as it comes back."* / *"Whatever you remember, even a little…"* — the Gestalt register, present tense, authored natively in three locales. Save stays disabled until there is non-whitespace text.
- **Today stays itself.** Nothing visible changes on Today; only the held orb's `accessibilityHint` names the dream when the journal is on. A dream save **never** reaches `TodayHeldView`, `markHeldReachedBySave`, `markFirstCheckinSaved`, `cancelTodayDailyReminder`, the commit pulse, the WaitLine, the holding line or the insight poll — the dial simply returns to idle as the sheet leaves, and the evening reminder still fires.

## Design — one sheet, sized to its face (`design-02-revision.md`)

Tiago's review of the first build found the choice face a full-height sheet that was ~70% empty, the chosen orb missing, and a dream save with no AI reply too quiet to be sure of. The revision answers each:

- **The sheet is as tall as its face.** Compact faces (choice, dream step with the keyboard down, saved) are content-sized — the choice face is **≈ 452 dp** on a 390×844 phone, down from 776; full faces (the moment steps, the dream dial, the dream step with the keyboard up) keep the shipped `SHEET_MAX` = 92% of the window. **Between faces the top edge glides** to the new height — `duration.slow` 260 ms, `easing.silk`, transforms only (`use-sheet-edge.ts`: a fixed-height box translated, with a counter-translated body layer; animating `height` per frame drops frames on low-end Android). Bodies never move during a glide; they crossfade in place. Under reduced motion the edge still glides (180 ms, gentle) — a snap is the jump Tiago rejected. **Nothing on these faces scrolls**; the only scroll is the dream `TextInput`'s own, once a dream outgrows it. The moment steps are unchanged.
- **The held orb rides the edge.** The orb the user just held sits at the top of the choice face in its mood colour, with its word, and travels with the sheet into the dream step and the saved face. It shrinks **88 → 56** when the keyboard is up (a transform, never a re-render at a new size), and a pure compaction ladder, `dreamFaceLayout`, drops the orb, then the word, to keep the field ≥ 3 lines on small phones at 200% — it never truncates copy and never adds a scroll. The designer's six device cases are specs, as is a height budget for the choice face (`choice-face-height-budget.spec.ts`, down to 320×568 at 200%).
- **Two new glyphs, `EntryKindGlyph`** (`@tides/ui`): **the orb in line** (moment) and **a closed eye** (dream). Every existing candidate for "dream" was a moon or a star, and in Tides those mean the real sky, so they were excluded. Drawn into the Echoes-eyebrow family — 24-unit viewBox, 1.25 stroke, round caps, no fill — in `text.secondary`, never sage. They are **decorative** inside rows whose words already name them, so the planned `entry.bring.*.glyph.a11y` keys were deliberately **not** added (a labelled glyph inside a labelled control is read twice). The doors are `chip` 20/28 rows with a press fade (1 → 0.7, 120 ms) and a Light haptic — no fill, border, pill or sage.
- **The saved face** replaces the haze. On success (a 2xx, or queued in the outbox — queued counts as saved) the sheet folds down, **the orb's word crossfades to the closed eye**, and *"Your dream is saved in Journey."* appears in `stepTitle` — the same voice as the question that opened the flow. It holds for reading time, `clamp(1800 + 28 × length, 2200, 4800)` ms (`common/lib/reading-dwell.ts`, extracted from the haze host so both share it; ~2.7 s in EN), then the sheet descends on its own. A Light haptic plays unless the Save press fired one within 240 ms. With a screen reader on it is announced once on both platforms and **never auto-closes**. No tap target, no "View in Journey", and nothing borrowed from the insight arrival.

## Journey: one card per day

- **A day with both** shows one card: the moment first, then the dream, separated by space only (`DreamSection` on `EntryCard`). The dream's word gets **no tint and no dot** — a dream's feeling is not the day's mood.
- **A dream-only day** gets its own card with no moon, sky or light line and a plain node; if every day is a dream, the empty state does not show.
- Dreams are merged by `localDayKey` (`journey-dream-view.ts`), fetched with **one ranged query per page window** (`GET /dreams?from&to`, inclusive day keys), and cached encrypted per user (`tides.cache.dreams.v1`). A new client against an old server: `GET /dreams` 404s quietly and Journey is unaffected.

## Server and data

- **A separate, additive `DreamEntry` table** — `{ id, userId, localDayKey, capturedAt, moodSlot, descriptor, text, createdAt, updatedAt }`, `@@unique([userId, localDayKey])`, FK to `User` **`ON DELETE CASCADE`**. Migration `20261009160000_add_dream_journal` adds the table and the `User` column only; its spec asserts no DROP, RENAME or ALTER COLUMN and that `MoodEntry` is untouched. **`MoodEntry` and its one-per-day rule do not change.**
- **Routes**, all additive, schemas in `@tides/models`: `POST /dreams`, `PATCH /dreams/:id` (same day only), `GET /dreams?from&to`. The day is derived with the same `dayKeyFromRange` as mood entries, and create reuses `assertCreateWindowBounds` (the 7-day replay horizon). A second dream on one day is `DREAM_ALREADY_EXISTS` (409).
- **GDPR**: dreams are in `GET /me/export` (with `dreamJournalEnabled`), even with the journal off, and cascade on account deletion.
- **Backward compatibility (Android 1.1 is live)**: 1.1 clients never call `/dreams`. `/me` keeps every 1.1 key at its 1.1 type and adds only `dreamJournalEnabled`, optional on the wire so a cached 1.1 payload still decodes; a 1.1 `PATCH /me` never touches the switch; the moment export shape is unchanged.
- **Offline**: a new outbox kind, `dream-create` — see [[Offline Outbox & Sync]].

## Boundaries

Dreams have no daily reading, interpretation, meaning, prediction, intensity, reply or thread offer. Literal label evidence may join days through the registry; it never enters `UserMemoryFact` or downstream waking-life inference. Sharing remains forbidden. The server isolation specs guard these boundaries and the finite set of allowed readers.

## Logs and Sentry never carry what someone wrote

Ride-along, required here because dream text is Art. 9-adjacent free text that must not leave the product by the side door:

- **Mobile (`core/app/sentry-scrub.ts`, wired in `index.ts`).** `beforeBreadcrumb` **drops console breadcrumbs entirely** and strips `body` / `data` / `request_body` / `response_body` from HTTP breadcrumbs. `beforeSend` drops `request.data` and removes any `text`, `reflection` or `dream` key anywhere in the event (case-insensitive, cycle-safe). This covers moments as much as dreams, and it costs debugging context — accepted.
- **Server (`api-logger.ts`).** Pino redacts `text` at up to four levels deep (`'[redacted]'`) in every environment. ⚠️ It redacts the key `text` only — a mood entry's `reflection` field is not on that list; Fastify does not log request bodies by default, which is what actually keeps it out.

## Deliberately absent

Symbol dictionaries, "your dream means…", Jungian archetypes (the fortune-telling neighbourhood behind the 4.3(b) rejection), intensity on dreams, tags (lucid, recurring, nightmare), more than one dream a day, search, dream reminders, sleep data, dream patterns ("you remember more around the full moon"). Those are later decisions, not omissions.

## Scalability posture

One small row per dream, written at the user's own pace — demand-spread, never a batch. With the processing flag off, no AI or third-party call. Eligible saves after a separately authorized activation would add one full-text moderation and at most one configured light extraction per claimed version. Diary summaries batch insights and mentions, and mixed sources merge two bounded keyset queries. No archive-wide inference or catch-up batch.

Related: [[Platform Feature Matrix]] · [[Offline Outbox & Sync]] · [[Daily Journaling Prompts]] · [[Legal & Privacy]] · [[Screens]] · [[Motion]] · [[Not in v1]] · [[Security Review (OWASP)]]
Source: PR #192, `apps/server/src/modules/dream-entry/`, `apps/mobile/src/modules/tides/components/entry-flow/`, `packages/ui/src/components/entry-kind-glyph/`, `apps/mobile/src/core/app/sentry-scrub.ts`
