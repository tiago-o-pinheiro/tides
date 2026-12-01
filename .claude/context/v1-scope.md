# Tides v1 — Scope

The purpose of v1 is to validate one question:
**Do users return on day 2, day 7, and day 30?**

Every scope decision serves that validation. Features that do not directly
support it are out. See `not-in-v1.md`.

---

## How to read this document (reconciled 2026-08-17)

This is the **original scope contract**, and it still governs scope discipline —
when a new idea arrives, the test at the bottom of `not-in-v1.md` is the one that
answers it. But v1.0 grew past this list before it shipped, by explicit decision
(`project_ship_commitment`, 2026-05-06), and the sections below have been corrected
so the document no longer states things that are false.

**Where the two disagree, the shipped code wins.** Anything this file says about a
feature "not being in v1" that `not-in-v1.md`'s *"Shipped in v1.0"* section lists as
shipped is settled by that section — it was reconciled first and this file lagged it.

What shipped beyond the original three screens: the **astrology layer**, **AI
post-entry insight**, **pattern detection**, **Tides+ and monetization**,
**notifications**, **home-screen widgets**, the **engagement mechanisms**, the
**share card**, and **Sign in with Apple / Google**. Each is documented in
`CLAUDE.md` (root) — which, for anything decided after 2026-05, is now the more
current source than these context files.

---

## The shipped surface map (corrected 2026-08-17)

The original framing was *"three screens: Today, Journey, Settings."* That no longer
maps onto the navigation code, and an agent trying to follow it will not find what it
is looking for. What actually ships:

- **Three tabs** — `today | journey | notice` (`TabKey`,
  `apps/mobile/src/common/components/tab-bar/tab-bar.tsx:12`). The third tab is
  **Notice** (titled *Echoes*), the astrology and patterns surface. It is not in the
  original list at all.
- **You** — a separate surface reached from outside the tab bar, holding the natal
  narrative and **Settings**. Settings is not a tab and never was one.

The one-question-per-screen rule from `philosophy.md` still holds; there are simply
four surfaces answering four questions, not three.

---

## Today

The primary screen. Answers: *"How am I right now?"*

- One mood check-in (intensity + descriptor)
- One sentence of free-text reflection
- Auto-captured context visible on the screen:
  - Moon phase
  - Weather (current, based on location)
  - Date
- Single primary action: save and close

No tags. No multiple moods per day. No media attachments.

**Corrected 2026-08-17** — this section used to end *"No AI prompts."* That is false:
the **post-entry daily insight is one OpenAI call**, made for every tier, on both its
paths (`dispatchDaily` when a reflection was written, `dispatchMindset` when it was
left empty). Tier changes the prompt depth, never whether the call happens. It is the
only per-user paid operation in the product — see the AI-spend rules in `CLAUDE.md`.
Today also now carries the daily sky note and the engagement reveal, and is still
governed by the golden rule: **Today never scrolls.**

---

## Journey

The reflective screen. Answers: *"How have things flowed over time?"*

- Reverse-chronological timeline of past check-ins
- Each entry shows:
  - Date
  - Mood
  - Reflection sentence
  - Sky context as it was at the time (moon phase, weather)
- **Anniversary surfacing**: if today matches a past date
  (1 week, 1 month, 1 year ago), that entry appears at the top with
  gentle framing — e.g.
  *"A year ago today, the sky was similar. You wrote…"*

Read-only. No editing past entries in v1. No search, no filter.

Journey also carries the pinned **weekly reflection** card, a Tides+ surface, and
the special-cards carousel. The plain timeline is unchanged.

---

## Settings

Answers: *"How do I want to engage?"* Reached through the **You** surface, not a tab.

The real section list, from `apps/mobile/src/modules/tides/settings-wheel/tree/settings-tree.ts`:

| Section | Holds |
|---|---|
| `tides-plus` | subscription state and the paywall route |
| `account` | name, email |
| `appearance` | language (EN / ES / PT-BR) — **this is the only row here** |
| `notifications` | master toggle plus four individually operable triggers: moon phase, moon sign, new insight, daily reminder |
| `sky` | location |
| `birth` | date, time, place |
| `data` | AI reflections, resurfacing, export, delete account |
| `support` | resources, feedback |
| `legal` | the documents leaf — Terms of Use + Privacy Policy |
| `session` | sign out |

- **Theme: dark-only for v1.0** (locked 2026-06-01) — still accurate and verified
  2026-08-17. There is no theme row in `settings-tree.ts` and no light palette. The
  token discipline (no hardcoded design values) is the groundwork; the light theme and
  its toggle remain deferred to **v1.1**.
- **Birth data is live, not reserved.** The original text called it *"an optional
  field reserved for a future astrology layer, not used in v1."* That is false: it
  drives the natal chart, and the date/place fields are deliberately
  `lockWhen: 'when-set'` **because** live chart computation depends on them.
- The four notification triggers are each individually operable with their own
  plain-language line, by legal requirement — see the consent constraints in
  `CLAUDE.md`, which are not negotiable for convenience.

---

## Authentication (added 2026-08-17 — previously undocumented)

Never described in this file despite being substantial and security-sensitive:

- **Sign in with Apple** and **Google Sign-In**. There are no password accounts.
- `POST /auth/apple` verifies the identity token against Apple's **JWKS**; the nonce
  claim is required to be the digest.
- `appleId` and `appleRefreshToken` are nullable columns on `User`; Apple tokens are
  revoked when an account is deleted.
- Apple is offered **first** on iOS in onboarding.
- Revocation is **event-only** — never poll Apple's credential state; an errored
  AuthKit lookup resolves as `REVOKED` and will sign out every fresh sign-in.

---

## Platform

- **Expo** (iOS + Android). Both are real as of 2026-08: Android ships on Google Play,
  and iOS build 4 (`1.0.0 (4)`) was submitted to App Store review on **2026-08-17**.
  App Store release is set to **manual**. The operational detail lives in
  `CHECK-LIST.md` and `docs/vault/50 Ops & Launch/App Store & iOS.md`.
- Web later, or never — *for the app itself*, which is still mobile-only. `apps/web`
  exists but holds only the marketing landing pages and the legal documents; it is not
  the reflective app. Note that `apps/web` **serves the Privacy Policy and Terms
  directly from `.claude/legal/`**, which makes those files published documents rather
  than internal notes.

---

## Backend

- Minimum viable: auth + sync.
- Reuse what worked in Posición B. This is not a greenfield playground.
- No custom infrastructure before it's needed.

---

## Data sources

- **Weather**: **Open-Meteo**, fetched server-side
  (`apps/server/src/modules/weather/open-meteo.client.ts`), with its geocoding endpoint
  used for birth-place lookup. Open data — this is why Tides answers *No* to Apple's
  *"does your app contain, show, or access third-party content?"*
- **Moon phase**: calculated, no API. Lives in `@tides/astro` — never in helpers.
- **Astrology**: **shipped.** The original text here said *"not in v1; birth data is
  captured but not used"* and was false from 2026-05-06 onward. `packages/astro` is a
  full ephemeris and chart engine; birth data drives the natal chart, transits, sign
  occupancies, Mercury Rx station detection and eclipse near-node detection. Astrology
  is an optional binary layer: it is effective only with explicit opt-in plus a valid
  birth date, birth time, and persisted birthplace coordinates. Natal computation and
  copy use one full-chart path; partial birth-data tiers are retired.

---

## Languages

All three languages ship together. ES, PT-BR, and EN are first-class.
The multilingual audience is the wedge. Do not defer languages to v2.

---

## Ship target

**6–8 weeks** of real work from project start.

If week 4 feels behind schedule, cut features from this list.
**Do not extend the timeline.**

If a feature here feels impossible to ship in the timeline, it is too ambitious
for v1 and should be moved to `not-in-v1.md`.

---

## What "done" means

v1 is done when:
- Every surface works on iOS and Android
- All three supported languages are complete (EN, ES and PT-BR); Catalan device
  preferences fall back to Spanish.
- Data syncs and can be exported
- A real user (not you, not your partner) can use it for 7 days without hitting a broken flow

It is not done when:
- The design is perfect
- Every edge case is handled
- Analytics are sophisticated

Ship first. Refine after users arrive.

*(The original list also had "monetization is implemented" as a non-requirement. That
held until it didn't — Tides+ shipped inside v1.0, and conversion is now a documented
first-class concern in `CLAUDE.md`. Kept here as a record of what the bar originally
was, not as a live constraint.)*
