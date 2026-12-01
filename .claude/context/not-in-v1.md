# Tides — NOT in v1

These are interesting. They are not v1.

Do not design for them. Do not reserve space for them in the UI.
Do not build abstractions that anticipate them.

If a feature on this list feels urgent, write it in `v2-ideas.md` and move on.
Do not discuss it inside the Tides project without explicitly flagging
*"v2 thinking"*.

---

## Shipped in v1.0 (scope changed since this doc was written)

These were originally on the deferred lists below; the ship-commitment
pulled them into v1.0. Recorded here so future scope debates don't reopen
them as "deferred."

- **Astrology layer** — natal chart, current transits, sign occupancies,
  Mercury Rx station detection, eclipse near-node detection. It is optional
  and binary: explicit opt-in becomes effective only when birth date, birth
  time, birthplace label, and persisted birthplace coordinates are complete.
  Only a full chart is computed or surfaced. Locked by `project_ship_commitment`
  (2026-05-06), with the completeness contract revised 2026-09-10.
- **AI reflection prompts** — narrow scope: only the *post-entry* daily
  and weekly insight is composed by OpenAI (`gpt-4o-mini`), taking the
  user's reflection + sky context as input. The always-on Eco baselines
  (`current-moon-mood`, `seasonal-sun-sign`, `inner-planet-in-sign`,
  `lunar-event-on-natal`, `mercury-retrograde`, `transit-aspect-to-natal`)
  are psychologist-authored canned prose, not AI-generated. Toggle via
  `AI_PROVIDER` env (`openai`; the Ollama local-dev provider was removed 2026-08-19 — canned
  fallback if both fail). Disclosed in the privacy policy.
- **Pattern detection (mood↔environment correlation)** — built 2026-07-12/13 as the last
  feature before PROD (Tiago's call; supersedes both the v1.5 "pattern detection screen"
  and the v2 "weather-mood correlations beyond raw display" deferrals below — they were one
  feature and shipped together). Server-side statistical engine (`packages/patterns`:
  frozen manifest, BH-FDR, effect floors, temporal-split replication, silence-biased),
  canned-only multilingual prose, surfaced as one card on Eco. Free = core same-day
  weather + moon-phase; Tides+ = lag/lead + astrological moon. Maturity-gated per user
  (n≥60, ~90 days) — dark until data earns it. Design: `.claude/design/pattern-detection-*.md`.

---

## Deferred to v1.5

These are likely next, once v1 has real users and retention data.

- ~~**Insights / pattern detection screen**~~ — SHIPPED (see "Shipped in v1.0" above).
- ~~**Environmental notifications**~~ — SHIPPED. Moon phase, moon sign, new insight, and
  an invited daily reminder — four individually operable triggers, **off by default and
  never migrated**, per the consent constraints in `CLAUDE.md`. Never behavioral.
- ~~**Home screen widgets**~~ — SHIPPED, two of them (2026-08-09).
- ~~**Monetization / subscription**~~ — SHIPPED as **Tides+** (€6,99/mo, €49/yr; BR
  R$ 19,90 / R$ 129,90), with a **server-granted** 14-day trial (`TRIAL_DAYS`) that is a
  gift rather than a store introductory offer. RevenueCat on both platforms.
- **Richer anniversary surfacing** — same weather pattern, same moon phase, not just same date.

---

## Deferred to v2

These are real features, but they depend on v1/v1.5 validating the core loop.

- **Synastry, composite charts, deeper astrology layers** — natal-on-natal,
  composite, midpoints, draconic, harmonics. v1's astrology layer is
  individual-natal only.
- **AI reflection on always-on Eco baselines** — v1 uses psychologist-authored
  canned prose for the sign-occupancy cards; AI in v1 is post-entry only.
- ~~**Weather-mood correlations beyond raw display**~~ — SHIPPED (see "Shipped in v1.0" above).
- **Tags / categorization** — only if users repeatedly ask for it.
- **Multiple check-ins per day** — morning / evening.
- **Voice memos, photos, richer media**.
- ~~**Onboarding beyond the bare minimum**~~ — SUPERSEDED. A nine-screen onboarding
  flow is locked (`project_onboarding_flow_v1`), because birth data and consent
  cannot be collected in a bare minimum.
- **Web app** — still deferred, and the deferral still stands: **the reflective app
  itself is mobile-only.** Note for anyone about to flag a contradiction: `apps/web`
  does exist, but it holds only the marketing landing pages and the legal documents.
  That is not the web app this line defers. It is, however, the live host of the
  Privacy Policy and Terms — it reads them straight out of `.claude/legal/`.

---

## Never

These violate the philosophy. They are not "later." They are **no**.

- **Streaks**
- **Completion bars**
- **Gamification of any kind**
- **Social graph, public profiles, comparing the user's data to others'** — Tides is solo.
- **Performing one's inner life** — the reflection, the mood, an entry, a pattern, the
  Journey weekly reflection. None of it is ever shareable. Tides is not performative.
- **Urgency language** — "Don't lose your progress", "Keep it up", "You're on fire"
- **Behavioral notifications** — "You haven't logged today"

### The one sanctioned exception — share the sky, not the self (Tiago, 2026-08-08)

An outward-facing artifact may carry **sky** content: the moon, the sky note, and the
weekly horoscope's title and opening paragraph. It may never carry the user's name,
birth data, city, sign, mood, or a single word the user wrote. The affordance appears
only *after* the user has read the thing, never in a resting composition, and Tides
never asks for the share.

This is an **acquisition loop, not a social feature**. Nothing returns into the app;
there is no audience inside Tides; no other user can see anything of yours. The Terms'
promise — *"a social network… there is no way for another user to see what you wrote"* —
is untouched and must stay true.

*The known edge, accepted with eyes open:* the weekly horoscope is computed against the
user's natal chart, so its opening paragraph is not archetypal sky in the way the moon
is. It carries nothing that identifies a person and nothing they authored, which is why
it passes — but it is the boundary. Anything **further** in (a pattern, a mood, an
entry, the Journey weekly reflection) is over the line and stays on the Never list.

**Basis:** `.claude/design/competitive-analysis-2026-08.md` §B1 — every app that grew in
this category grew on images people posted, and Tides had no share path of any kind.
That research is also the reason the rest of this list stands: §3 found no reviewer in
the entire survey who cited a streak as a reason they stayed, and found the calm,
anti-AI, capped-notification posture to be a commercial *asset*. **The share card is the
only philosophy change the research justified.** Its headline finding was that Tides has
a distribution problem, not a product problem.

If any of these feel tempting during a growth crisis, revisit the philosophy document instead.

---

## The test

If you are unsure whether something belongs in v1:

> *Does this feature help a user answer "why am I feeling this way today?"
> or reflect on how they felt before?*

If **yes** and it's already in `v1-scope.md` → build it.
If **yes** but it's not in v1-scope → it's probably v1.5.
If **no** → it's v2 or never. Write it down elsewhere and move on.
