---
tags: [product, design, architecture]
---

# Essays on You

**Short, evergreen, human-written essays shown as quiet cards at the foot of You, chosen on the device from how the user has been feeling lately.** Feature 03 of the v1.1 cycle, built 2026-10-10 on `claude/essays-03-server` and `claude/essays-03-client`. They deepen self-discovery at zero cost per user and show what kind of app Tides is, which also matters for the iOS release ([[App Store & iOS]]).

Spec: `.claude/new-features/03-essays-on-you.md` · design `.claude/new-features/specs/essays-03-design.md` · review `.claude/qa-reports/essays-03-review.md`.

## 🔴 Content is Tiago's, and it is not written yet

- **Human-written only.** AI-written or AI-personalised essays are banned, so the code ships with an **empty catalog** (`apps/server/content/essays/` holds only a README). With no essays, the block is absent and You is the page that shipped before.
- **Pipeline:** Tiago drafts → `tides-psychologist` refines → native ES and PT-BR → `qa-linguistic` → a light `tides-legal` pass (no clinical advice, no health claims).
- **Launch gate:** at least 4–6 essays in all three locales, covering general, sad, restless, and light and season.
- **Publishing needs no store release.** Add `<id>/{en,es,pt-br}.md` with `title:` / `tags:` front matter and deploy the server.
- **The server refuses** a file with an unknown tag, an empty title or body, or a bad id.
- **Budgets:** title ≤ 32 characters; the opening sentence (the card's line) ≤ 60; body 220–330 words.
- **Parity:** a missing locale or mismatched tags fails the parity spec, and there is no locale fallback anywhere.

## How a card is chosen (client, pure)

- `selectEssayCards` reads the existing "lately" reading (`read-affect-frequency`, last 30 check-ins).
- Tags: the five mood words, `light:shortening` / `light:lengthening`, and `general`. There is **no dream tag in v1**.
- Tier order, held in the one `ESSAY_TIER_ORDER` constant: with a leading mood it is mood → light → general; without one it is general → light. Mood-before-light was the builder's call and is **pending Tiago**; light-first would lean further into the sky-first direction.
- **Stable within a week:** rendezvous hashing on the user and the local week, so the pick doesn't depend on catalog order and has no slot-machine flicker. The daylight trend is read at the start of the week.
- No pick is made until the affect field has painted, so a fresh install never flashes the general plate first.
- After the user keeps or declines this week's pick, the plate stays empty until the week turns. A tap never brings a new card in.
- Releasing a keep from an earlier week withholds that essay for the rest of the week, stored server-side as `releasedAt` so it survives a reinstall.
- **Never named:** no string says why an essay appears. No dates, "new" badge, read marks, counts, notifications or telemetry.

## Surface

- The last block on You.
  - iOS and astrology-off Android: AffectMap → QuestionsOffer → essays.
  - Astrology-on Android: essays follow NatalDoor.
- Layout: one suggestion plate (NatalDoor's sibling) plus at most **2 kept titles**, each with a sage dot.
- The resting card only opens. **Keep this · Not for me · Stop keeping** live in the reading sheet's foot.
- Undo ("Bring it back") stays in place on You for 6 s. It is the app's first tappable undo.
- The reading sheet is `PopupSheet` with `bodyRegister: 'essay'`: fixed chrome, and only the body scrolls, with per-line alpha falloff.
- While a safety flag is active, SupportOffer takes the slot and no essay is suggested.

## Server

- `GET /essays?locale=` is identical for every user, served from memory, with ETag and private caching.
- `EssayState { pinnedAt, dismissedAt, releasedAt }` lives in an additive table that cascades on account deletion and is included in the export.
- Pinning clears a dismissal and dismissing clears a pin.
- Writes are serialised per essay on the client, and a failure rolls back to the last server-confirmed state.
- ⚠️ **Privacy:** the pin/dismiss record is a new data category. It needs a disclosure in whichever privacy version ships with essays; the draft is with `tides-legal`.

Related: [[Platform Feature Matrix]] · [[Dream Journal]] · [[Legal & Privacy]] · [[Screens]]
Source: `apps/server/src/modules/essays/`, `apps/mobile/src/modules/tides/you/lib/select-essay-cards.ts`, `apps/mobile/src/modules/tides/you/components/essay-shelf/`
