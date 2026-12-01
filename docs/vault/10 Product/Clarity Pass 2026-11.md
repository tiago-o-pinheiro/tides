---
tags: [product, decision, design, release]
---

# Clarity Pass 2026-11

Tiago, 2026-11-12: first use of Tides is confusing: too much text and unclear functions. Journal is the only clear screen, and Echoes is meaningful but hard to follow. The clarity pass answers that within [[Direction 2026-11-03 — Familiar and Clear]]. The plan was drafted by Fable (PO) and Codex (engineering) independently and merged. Sources: `.claude/plans/clarity-pass-plan-2026-11-12.md` and `.claude/design/design-ideas-2026-11-12.md` (local). **The source files win on any disagreement.**

## Decided (Tiago, 2026-11-12)
- **Approved:**
  - Echoes in six boxes, with "What Tides has noticed" first and one daily impression;
  - the reading first when opened from Today;
  - navbar **B**: text-only tabs, DM Sans 14/20, active Semibold with a 24×3 sage bar;
  - the You avatar on every tab;
  - Write | Speak with the tide-line voice orb;
  - the web ORB at app parity.
- **Rejected:** tab icons; Journal search; new Today variants; a new first-open or login screen; a glass-capsule or segmented navbar.
- **Voice works like Tellself's.** Speech is written out on the phone when the locale supports it. Otherwise it goes to OpenAI `gpt-transcribe` ($0.0045/min, 5-min cap, daily cap; cost signed off). The entry gets the person's exact words. The cloud path is off for people with AI reflections off.

## Releases
| Release | Holds |
|---|---|
| 1.3.1 (PR #237, merged) | The five bugs below, plus privacy 1.15.1 |
| 1.4.0 (PR #238, merged 2026-11-12; web hotfix #239) | Reading first, Echoes six boxes, navbar B and avatar, copy cuts, Write \| Speak, privacy 1.16; the web ORB and Noticed block deploy on merge |

Tiago, 2026-11-12: *"avoid doing many pull-requests, try to condense everything in one"*. So voice joined 1.4.0 instead of a separate 1.5.0. There is no OTA, so every mobile phase needs a store binary.

## 1.4.0
- **Reading first.**
  - A day opened from Today's "Keep reading" leads with the reading. The entry folds to a full-contrast three-line preview with "Show full entry", through a client-only `presentation` prop.
  - A quoted past day gets "Open that day". Back returns to the reading, and a deleted day shows a soft line.
  - Journal, Echoes and the composer keep the shipped order.
- **Edit today's entry** is a button on today's day page only. It opens the same composer, at the same step, as the hold on the saved ORB. Editing existing words starts no new reading; only first words do (`bringsFirstWords`).
- **Capsule glyphs.** Edit and pin glyphs appear only on the halves you can tap.
- **Echoes in six boxes**, each with one door:
  1. What Tides has noticed: `TideLineMark` 28, the daily pick, the shipped evidence string, and two equal-weight answer buttons;
  2. this week's letter;
  3. what you write about;
  4. still open: "Let it go" is held 6 s client-side with Undo, and the `DELETE` is sent only when the window closes;
  5. what keeps returning: inline, no popup;
  6. your sky: Android with the layer on only, and never on iOS.
- **Awareness intro.** One `AwarenessIntroHost` serves Echoes, You and both Settings paths. There is no direct grant anywhere. You's Noticed card sits above the mood bars.
- **Navbar B.** Text-only tabs with a sliding 24×3 sage bar at 0.34, in a ui `TabBar`. The bar is 56 + B high, against 59.4 + B, which gives Today 3.4dp back on every device; every height-budget row improved.
- **The You avatar** (`AvatarButton` in ui) sits at the same y on Today, Journal and Echoes. It scrolls with the header on Journal and Echoes.
- **Write | Speak.**
  - **Paths.** On-device when the exact locale supports it; `expo-speech-recognition` 3.0.1 is bun-patched so Apple's and Google's servers are never used, and transcript logs are stripped. Otherwise expo-audio m4a goes to `POST /voice/transcriptions`, then OpenAI `gpt-transcribe`.
  - **Server limits.**
    - **Duration.** The server reserves the longer of the declared duration and the one derived from the AAC sample timeline (`read-mp4-duration.ts`; it rejects SBR/PS and implausible bitrates). It caps 5 min per recording and 15 min a day per person, plus a global daily budget (`VOICE_DAILY_GLOBAL_SECONDS`, default 120000, about $9) and `VOICE_MAX_CONCURRENT` calls at once (default 4).
    - **Accounting.** Counters live in Postgres: `VoiceUsageDay` (seconds, plus `inFlightSince` while a call runs) and `VoiceGlobalDay`. Each call holds a `VoiceLease`, which carries no account id and has a 10-min TTL. Admission is serialized by an advisory lock and takes one `clock_timestamp()` reading after it. That reading gives the day, the busy checks and both stamps. Settlement marks the lease once, so retries are safe. It runs after the reply. Shutdown closes admissions first, then waits for every tracked request.
    - **Refunds.** A provider rejection, or a failure before anything was sent (an allowlist of connection and certificate codes), refunds the reservation. A timeout, a reset or any other TLS error keeps it. A success settles at `max(reserved, reported)`.
    - **Accepted risk.** A crafted file can under-reserve. It is reconciled afterwards from OpenAI's usage, and goes unreconciled only if settlement fails every retry or the process dies; even then the slot frees within the TTL.
    - **Clean-up.** Rows are purged per request and every 6 h. The idempotency key's cache evicts at 10 min.
  - **Data.** The server never stores or logs the audio. A phone file kept for a retry is purged at launch.
  - **When it's offered.** Off when AI reflections are off, and never on dreams or the reply face.
  - **The orb.** The tide-line orb (`VoiceOrb`) has four non-crossing lines and runs on the UI thread.
- **Privacy 1.16.**
  - A minor version: existing users get the acceptance popup. It adds §3.2-quinquies.
  - OpenAI's transcription endpoint lists no abuse-monitoring retention.
  - The lease is treated as pseudonymous personal data: its accepted time is also on the account row, and the row's last-changed time moves when the accounting finishes. The daily limit is described as counted time (measured, then corrected from OpenAI's report), not a cap on real audio. It is deleted within two days, not with the account, and is not in the export.
  - Store forms: Play "voice recordings", collected and ephemeral; Apple Audio Data not collected.
  - Ships with H3: `VOICE_TRANSCRIBE` goes to `all` only once 1.16 is served. `LEGAL_NOTICE_PUBLISHED_AT` is `2026-11-12T22:03:27Z`, the first moment all three locales were seen serving 1.16.
  - **The first web deploy failed.** A styleguide root import pulled `react-native` into `next build`; #239 fixed it. A web spec now forbids root imports. The web gates must include `bun --cwd apps/web build`, because the tests and tsc did not catch it.
- **Web.** The hero is an inline-SVG ORB at app parity, sharing `orb-geometry.ts`/`dial-geometry.ts` in the styleguide, plus a "What Tides has noticed" block in HTML.

## 1.3.1 (PR #237, merged)
- **Echoes** shows only the server's daily Awareness pick (`view.echoes`), as privacy §3.7-ter says. `view.impressions` stays whole for You and for shipped builds.
- **Journal's** first-load error offers "Try again".
- **Mood beads** get five real 48×48 cells on a 240 track, keeping the 18 footprint, so Today's height budget is unchanged.
- **The day page and the weekly letter** get a solid `StatusScrim`. It is scroll-linked on the UI thread, and the status icons flip at the ramp midpoint, so no text sits under the clock.
- **Covers** keep their hour after travel. The server works out `captureLocalHour` on read from the stored place (`tz-lookup`), opt-in with `withCaptureHour=true`. It is never stored, on the server or on the phone, and never exported. Entries without a place fall back to the device hour, as in 1.3.0.
- **Privacy 1.15.1** is a third-digit correction with no notice. It covers the Echoes wording and a §3.4 place-purpose sentence. Storing the hour was ruled out because it would have forced a 1.16 notice and acceptance for every user.

Related: [[Echoes Almanac Roadmap]], [[Build & Release]].
