---
tags: [product, design]
---

# Daily Journaling Prompts

**One quiet, sky-aware invitation a day, in the reflection field's placeholder.** It makes Tides read as a journal, lowers the cost of a blank page, and leans on the best-supported evidence in the area: affect labelling, i.e. naming the feeling. Built in PR #191 (branch `claude/prompts-light-place-2026-10-09`, 2026-10-09), feature 01 Part A of the v1.1 cycle. Zero AI, zero server work: a canned catalog and a pure client selector.

Spec: `.claude/new-features/01-journaling-prompts-and-light.md` (Part A), with copy in `specs/copy.md` §8 and the UI in `specs/design.md`. **The code wins over the spec where they differ** — the differences are called out below.

## Where it shows, and where it never does

- **Only in the moment step's note field** (EntryFlow step 2). The prompt *is* the placeholder: it replaces `entry.note.placeholder` and vanishes on the first keystroke. An empty save is exactly as valid and silent as before, and still takes the empty-reflection insight path.
- **Never on Today.** Today never scrolls and gets no new element ([[Screens]]). Never in the dream field — dreams have their own copy ([[Dream Journal]]). No notification, no reminder.
- Ink is `text.tertiary` (AA). `entry.note.a11y` ("A few words about today") is the field's label and the prompt is its hint. Font-scale ceiling 1.4 with a capped line height; a width-budget spec holds all 183 strings (180 prompts + 3 fallbacks) to ≤ 3 lines at 30.8 pt on 272 dp, so a long prompt clamps and never grows the sheet.
- ES ride-along: `entry.step2.title` now reads *"Unas palabras, si te apetece."*

## The catalog

`packages/translations/src/journal-prompt-catalog.ts` — `JOURNAL_PROMPTS`, keyed `entry.prompt.<id>`, **60 prompts per locale**, each authored natively in EN, ES-ES and PT-BR (never translated). Every prompt carries metadata:

| field | values |
|---|---|
| `family` | `body` (13) · `surroundings` (12) · `naming` (12) · `memory` (12) · `contact` (11) |
| `lowIntensitySafe` | 24 prompts are gentle-safe (17 of them context-free) |
| `requires` | `none` (48) · `rain` (4) · `daylight:shortening` (4) · `daylight:lengthening` (4) |

`journal-prompt-catalog.spec.ts` pins that authored balance, the rain opening in each locale, and that no orphan keys exist. The locale parity spec guarantees every id exists in all three locales — no `?? en` fallback, the leak class named in project memory.

A prompt states only facts Tides **observed** ("It's raining"), never an inferred trait — no Barnum.

## Selection — `selectDailyPrompt`

`apps/mobile/src/modules/tides/lib/select-daily-prompt.ts`, pure and deterministic. Inputs: a per-user salt (`fnv1a(userId)`), the local day key, the mood slot, a weather reading, the daylight trend, and the history of shown prompts.

1. **Eligibility.** A prompt qualifies when its `requires` holds; on a gentle day, only `lowIntensitySafe` prompts qualify.
2. **No-repeat window.** Prompts shown in the last `min(30, eligible − 1)` days are excluded.
3. **No family twice in a row**, when another family is available.
4. **Pick.** A seeded RNG keyed on `userSalt:localDayKey` (`createSeededRng` from `@tides/patterns`) chooses from the remaining pool. Same user, same day, same inputs → same prompt; different users → different prompts.
5. **Fallback.** If nothing qualifies, the field shows the shipped `entry.note.placeholder`. The selector never throws.

**Held, not re-chosen.** `use-daily-prompt.ts` chooses in the render that first shows the field and holds it until the field closes, so a late fix or a weather read can never swap the words under the reader.

### Gentle prompts on restless or sad days

On **restless (slot 3) or sad (slot 4)**, at **any** intensity, only gentle prompts are eligible. All 24 gentle prompts are body or surroundings (12 of each), so a low day never meets memory, naming, contact, meaning or "best part of today". The spec gated on *low intensity + negative word*; the code drops intensity from the selector entirely, because copy §8.1 made the gate mood-based at any intensity. Bright, at-ease and okay days can draw from every family. Gratitude-only prompts were excluded on purpose: they invalidate low days.

### The adaptive no-repeat window

The spec asked for 30 days, which needs at least 60 prompts — but a gentle, light-gated day has far fewer than 60 eligible. A fixed 30-day window would empty the pool and silently fall back to the generic placeholder on exactly the low days the prompts were written for. So the window **shrinks to `eligible − 1`**: it never excludes every candidate, and with the full catalog eligible it is 30.

**The history is device-local.** Tiago decided the shown prompt id is **not** stored on the entry. The no-repeat rule reads `promptHistoryCache` (`tides.cache.promptHistory.v1`, per user, encrypted like every persisted cache), which keeps 30 days of `{ dayKey, promptId }`, is never sent anywhere, and is cleared at sign-out. Consequence: a second device or a reinstall starts with an empty history, so it can repeat within the window. Accepted — the alternative was storing an answer-tracking field, which the spec bans.

### Light prompts follow the sky, never the calendar

`daylight:*` prompts depend on `daylightTrend` at the **live fix's latitude** if the compose-time read already has one, else the saved profile latitude — never on the month. That makes the southern hemisphere come out right (São Paulo's days lengthen in October), and the equator and the north of Brazil read `flat` all year, so no "the days are getting shorter" there. Both cases are unit-tested. The trend now comes from the single solar model — see [[Written Light & Place]] and [[Astrology Engine]].

### Rain prompts are wired but inert — and why

The four `rain` prompts are authored, gated and tested: `requires: 'rain'` holds only for a **live** reading no more than 30 minutes old (`PROMPT_RAIN_READING_MAX_AGE_MS`) whose `weatherFamily` is rain or storm (copy §8.8). **But the wiring passes `weather: null`, so they are unreachable today.** The client holds no weather before an entry exists: weather is fetched **server-side at create** ([[Weather Anchoring]]). Making rain reachable would need a pre-save weather read — an extra fetch on every compose open, against a third-party API, with its own scalability and data-provider questions. That is a separate decision, not a bug. Device QA expects the app to **never** say "It's raining".

## What is deliberately absent

No shuffle or "show me another" (that is a variable reward — the slot-machine line in [[Engagement Mission]]). No AI-generated prompts. No "unanswered prompt" state, no counter, no tracking of answers. No prompt id on the entry.

## Scalability posture

Pure client compute from a canned catalog. No server work, no AI call, no batch. Flat at 1,000+ users.

Related: [[Dream Journal]] · [[Written Light & Place]] · [[Translation Pipeline]] · [[Engagement Mission]] · [[Screens]]
Source: `.claude/new-features/01-journaling-prompts-and-light.md`, PR #191, `apps/mobile/src/modules/tides/lib/select-daily-prompt.ts`, `packages/translations/src/journal-prompt-catalog.ts`
