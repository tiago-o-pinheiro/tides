---
tags: [ops]
---

# Local Dev & Device Testing

## Server
`docker compose up -d && docker compose logs -f server` (= `bun run server` from `apps/server`). Local server on **`localhost:8472`**. Postgres on host port 5479. `docker compose logs --since=30s server` is the right cadence for catching just-now requests.

To point the phone at the local server: `EXPO_PUBLIC_API_URL=http://localhost:8472/api` + **`adb reverse tcp:8472 tcp:8472`** (and `tcp:8081` for Metro). Reverse tunnels drop on USB replug / device sleep — re-add them.

⚠️ **New workspace package = three wiring points (learned 2026-07-12):** when a new
`packages/*` package is added, it must be added to (1) `apps/server/Dockerfile`'s
manifest-COPY stage, (2) its source-COPY stage, and (3) the `docker-compose.yml` bind-mount
list — or the local Docker server crashes with `Cannot find module '@tides/...'` on any
request touching it while unit tests stay green (they run on the host). `@tides/patterns`
shipped with all three missed; fixed in the pattern-detection build. After fixing:
`docker compose build server` + recreate.

**Pattern-detection fixtures:** `cd apps/server && bun run seed:patterns` seeds 5 synthetic
cohorts (planted signal / noise / immature / premium / lunar) against local Postgres and
asserts the full dispatch→serve pipeline (32 checks). Dev-guarded; leaves `pattern-fixture-*`
users in the DB for manual inspection; cleans them at the next run's start.

**Seed a real account for on-device pattern testing:** `cd apps/server && SEED_EMAIL=<email> bun
run seed:account` plants ~130 days of a guaranteed-surfacing **core** cloud-cover signal onto an
*existing* account (found by email — sign in on-device against the local server first so the row
exists), then dispatches + prints the resulting card. Same local guard as `seed:patterns`.
**Wipes that account's local mood history** (deletes its `MoodEntry` rows + any `pattern`/`pattern-eval`
`InsightItem`s) and reseeds — local Docker DB only, production untouched. The two scripts share
`pattern-seed-helpers.ts` (the pure builders/`seedDays`). Core signal → renders for free *and*
premium. ⚠️ **The Eco/Notice screen caches `/insights/active`** — after seeding, the card only
appears on a **pull-to-refresh** (or app cold-start), not on the already-loaded tab.

**Seed a field fit for the [[Design Specs Index|affect map]] (fixed 2026-08-31):** `cd apps/server &&
bun --env-file=../../.env --env-file=.env src/scripts/seed-journey.ts <email> 366` — ~220 entries
over a year, all five mood slots, intensity independent of slot. Idempotent (existing days are
skipped) and deterministic, so re-running gives the identical field and a visual change is a real
regression. Until 2026-08-31 **neither seed script could produce affect-map data**, and it cost an
hour on the map's first device pass: `seed:account` left `moodSlot` **NULL** on every row (it was
written for pattern detection, which never reads that column) so every entry rendered as
null-valence, and `seed-journey` tied `moodSlot` 1:1 to `intensity` and never emitted slot 0, so the
field drew as a **single diagonal arm** — a shape a reviewer reads as a rendering bug. Both are
fixed: the slot is now drawn on its own seeded stream in both scripts (measured Spearman ρ ≈ 0.05–0.1),
`seed:account` writes a real slot plus the matching locale mood word, and `seed-journey`'s
`Math.random()` was replaced by a per-day seeded PRNG keyed `seed-journey:${userId}:${localDayKey}`.
The hand-written decorrelating SQL `UPDATE` used as a workaround on 2026-08-31 is obsolete — do not
reuse it. Vocabulary and weights live in `seed-mood-slot.ts`, which reads the encoding from
`today.mood.0..4` (the same source `_mood-slot-from-descriptor.ts` builds its map from), so the slot
encoding is never invented locally.

**Seed a screenshot-grade account (`seed:showcase`, 2026-09-18):** `cd apps/server &&
SEED_EMAIL=<email> bun run seed:showcase` — ~372 days of history (dense 150-day band + sparse
year-long tail), meaningful English reflections, live-anchored weather, real `getSky` moon phase +
`moon.sign` + transits, two planted signals (cloud-cover **and** lunar), guaranteed entries on today
and on the 7/30/365-day [[Screens|anniversary]] targets, and — the point — **real daily `InsightItem`
rows**, dispatched in-process for the most recent `SEED_INSIGHT_DAYS` (default 14) entries. It exits
**non-zero** if entries <45, density <0.5, coverage <0.6, no pattern card surfaced, or today's entry
has no `daily` insight. Refuses an account with `aiReflectionsEnabled` off.
Content lives in `seed-showcase-content.ts` (psychologist-authored, 150 lines, 30 per mood station).
**Three locales since 2026-11-09 (release 1.3.0 store frames):** the corpus is picked from the account's language (`showcaseLocaleOf` in `seed-showcase-corpus.ts`: `en`, `es`, `pt-br`; Catalan maps to `es`, anything else to `en`). The ES and PT-BR corpora (`seed-showcase-content.es.ts`, `.pt-br.ts`) were written by Codex with the same stations, pool lengths and anniversary keys as English, which a spec enforces. The pattern, weekly, leaning and moon-recurrence dispatches run in the account's locale. Set the account's language before seeding.
Runbook: `.claude/demo-account-runbook-2026-09-18.md`.

Why it exists: **neither older seeder could produce a store screenshot.** `seed-journey` never sets
`isLiveAnchored`, and `assemblePatternInput` drops those snapshots, so its history yields **zero**
[[Pattern Detection (v1.5)|patterns]]; `seed:account` yields patterns but writes
`'seeded pattern fixture entry'` as every reflection; and **neither writes daily insight rows**, so
`today-held-view.tsx` falls through to `today.insight.holding.*` — the loading placeholder, which
once shipped as the hero frame of an [[App Store & iOS|App Store]] screenshot round.

⚠️ Three gotchas. (1) **Run it after 18:00 local** — `SHOWCASE_TODAY_EN` describes an evening and
today's entry is stamped at the real current time. (2) **Astrology is never switched on from the
script** — a DB flip leaves the client holding a cached empty insight list; toggle it in-app. (3) A
seeded account is only useful if it can be **signed into**: `dev@local.test` carries the data but has
no `passwordHash`, `appleId`, `googleId` or `emailVerifiedAt`. Register a fresh account in-app first
(email auth is enabled locally, `EMAIL_PROVIDER=console`, code in `docker logs tides-server`).

⚠️ **`logStub` (in `pattern-seed-helpers.ts`) has no `.warn`, and that silently breaks the dispatch
chain.** `_dispatch-daily.ts` calls `logRegisterViolations` → `log?.warn(...)`; with `logStub` that
throws, and `DispatchInsightUseCase`'s catch-all swallows it — so the weekly, pattern, leaning and
moon-recurrence legs that run *after* the daily insight never execute, leaving one
`[ai:dispatch] unexpected error` that reads like a provider outage. `seed-showcase.ts` uses its own
full logger; **`logStub` is untouched and still shared with `seed:account`** — the trap is live. Any
script driving `DispatchInsightUseCase` needs the full `FastifyBaseLogger` surface, not a two-method
stub.

⚠️ **A stale host Prisma client can masquerade as a schema bug.** A run died on
`P2022: The column User.birthPlaceCorrectedAt does not exist` — a column from the parked
`claude/birth-place-correction-2026-09-17` branch, baked into the generated client in `node_modules`,
while `migrate deploy` reported nothing pending. Fix: `bun run prisma:generate` in `apps/server`.
Distinct from the [[Known Issues & Fixes|Docker node_modules volume]] variant — this one is on the
host. Anything writing to `User` on another branch hits it until someone regenerates.

## ADB device driving (Tiago keeps an Android device USB-tethered)
- `adb devices` / `adb reverse --list` — sanity
- `adb exec-out screencap -p > x.png` + Read the png — see the screen
- `adb shell uiautomator dump` + pull → exact `bounds` for taps (best for system dialogs like the Google picker)
- `adb shell input tap/swipe/text`, `adb logcat -c` then `-d`
- The test device is a **Redmi/MIUI** (`redwood`) — it **drops many synthetic taps**. For transient UI, burst `screencap` in a loop. Prefer reading **persistent** state (a sticky error note) over catching transient states.
- **`screenrecord` (2026-07-02):** bare `adb shell screenrecord --time-limit N /sdcard/x.mp4` fails silently (`Encoder failed (err=-38)`, 0-byte file) on this device's default encoder config. Fix: pass explicit `--size 720x1600 --bit-rate 4000000`. The resulting mp4 has a **variable frame rate** (encoder only emits a frame on screen change) — don't resample with `ffmpeg -vf fps=N` (it duplicates/misaligns frames around sparse regions); extract real frames with `ffmpeg -vsync 0` and read each frame's actual `best_effort_timestamp_time` via `ffprobe -show_entries frame=best_effort_timestamp_time`.
- **Disputed motion timing → pixel analysis, not eyeballing:** for a "does X lag Y" motion question, crop the relevant region from every extracted frame and measure objectively — e.g. track a moving element's x-position (Pillow: find the brightest-column band per frame) and a color-transition's brightness (mean pixel value over the swapping element's bounding box) — then compare the two progress curves frame-by-frame. This is how the [[Motion|tab-bar dot/label co-arrival]] fix was confirmed; screenshots alone are too coarse to settle a sub-300ms sync dispute.

## The do-NOTs
- ⚠️ **Never `adb pm clear`** during verification — wipes auth + onboarding. Use JS reload or `am force-stop && am start`.
- ⚠️ **Never hand-edit `node_modules`** — use `bun patch`. An unpersisted hand-edit once masked a real crash. See [[Known Issues & Fixes]].
- **Local install wipes the prod app:** local APK is debug-keystore-signed; the Play/EAS app uses EAS credentials → signature mismatch → `adb install` requires `adb uninstall` first (wiping state). Confirm before doing it. DOB/Time/Place have **Saltar** to reproduce null-birth-data states.

## Standard mobile-bug loop
1. `adb devices` + `reverse --list`  2. screencap + Read  3. `logcat -c` → trigger → `logcat -d`  4. `docker compose logs --since=30s server`  5. `adb shell ps | grep tides` (confirm package).

Related: [[Build & Release]] · [[Known Issues & Fixes]] · [[Google Sign-In & OAuth]]
Source: project memory (`reference_adb_device_testing`, adb-pm-clear-forbidden, no-hand-edit-node_modules,
`project_demo_showcase_account_2026_09_18`, `reference_logstub_missing_warn_breaks_dispatch_chain`)
