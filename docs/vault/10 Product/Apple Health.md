---
tags: [product, architecture, ios]
---

# Apple Health

**Each moment check-in can add one State of Mind sample to Apple Health — write-only, opt-in, iOS 18 and later.** Feature 04 Part B (the iOS release), branch `claude/ios-04-apple-health`, 2026-10-09/10. It exists for two reasons at once: it is a genuine use of the user's own mood outside Tides, and it is the clearest signal to App Review that the iOS build is a journal, not an astrology app ([[App Store & iOS]]).

Spec: `.claude/new-features/04-ios-release.md` Part B · mapping `.claude/new-features/specs/ios-04-apple-health-mapping.md` · row `.claude/new-features/specs/ios-04-design.md` item 1.

## What is written, and what never is

- One `.dailyMood` sample per **moment** at its `capturedAt`. **Dreams are never written.** No associations, no reflection text, no metadata beyond the sync identifier and version.
- **Valence is a frozen lookup, not a formula** (psychologist, 2026-10-09). Indexed by `moodSlot` (never a word string — `MOOD_INTENSITY` still carries legacy names where 3 = "restless"), then by intensity 1–5:

| slot | word (EN · ES · PT-BR) | label | valence at 1…5 |
|---|---|---|---|
| 0 | bright · radiante · radiante | `happy` | 0.29 · 0.29 · 0.57 · 0.57 · 0.86 |
| 1 | at ease · a gusto · contente | `content` | 0.29 · 0.29 · 0.29 · 0.57 · 0.57 |
| 2 | okay · bien · bem | — | 0 at every strength |
| 3 | restless · inquieto · inquieto | — | −0.29 · −0.29 · −0.29 · −0.57 · −0.57 |
| 4 | sad · triste · triste | `sad` | −0.29 · −0.29 · −0.57 · −0.57 · −0.86 |

  *Restless gets no label*: "anxious" names a cause the word does not, and sits next to Health's anxiety questionnaire. The proposed `polarity × 0.2·intensity` formula was rejected — eight of its 25 values sat within 0.04 of a Health band edge, and it wrote ±1.0. Guideline 5.1.3(ii) forbids writing inaccurate data, so the table is frozen; a null or derived `moodSlot` writes nothing.
- Tides' mood words are **not** renamed to fit Apple.

## How it behaves

- **Off by default**, no migration, no backfill. Settings → Your data → Apple Health, after Dream journal. The row exists only where the [[Platform Feature Matrix]] carries `appleHealth`, iOS ≥ 18, and HealthKit is available.
- Turning it on asks for **write** access to State of Mind only (`NSHealthShareUsageDescription` is stripped — a custom config plugin, because the library's own plugin writes a read string and enables background delivery). Grant is **read back** from `authorizationStatusFor`, never inferred from the request resolving. A refusal snaps the switch back and swaps the sub-line to the refused sentence; the detail page names the iOS Settings path (no deep link).
- Re-checked on mount and on foreground: access revoked in iOS Settings shows as refused and nothing is written.
- The write happens **after the server acknowledges the entry** — never for an offline `pending:` id; the outbox replay writes once the real id exists. An edit replaces the sample via the sync identifier (entry id) and a rising sync version (`updatedAt` epoch ms).
- The opt-in is cleared on sign-out and account deletion — a second account on the same iPhone must not inherit it. A separate device marker records that write access was once held; it is never cleared, because it drives the Delete account line that says samples stay in Health.
- Failures are silent to the user and logged without any user text.

## 🔴 Traps found the hard way

- **The library's metadata key names are wrong.** `@kingstinct/react-native-healthkit` 16.1.0 generates `HKSyncIdentifier` / `HKSyncVersion`; HealthKit's keys are `HKMetadataKeySyncIdentifier` / `HKMetadataKeySyncVersion`. With the short names HealthKit stores them as custom fields and never replaces anything — one entry edited five times left six contradictory moods in Health. Every spec was green; only the simulator QA (2026-10-10) caught it. The adapter spec now pins the exact strings.
- **Android must not link it.** `react-native-nitro-modules` and the healthkit packages are excluded from Android autolinking (`expo.autolinking.android.exclude` + `react-native.config.js`), guarded by a spec. The native module is loaded by a lazy `import()` behind the iOS ≥ 18 guard.
- No iOS 17 runtime exists on the dev Mac, so "row hidden on iOS 17, no crash" is still unverified on a real runtime.

Related: [[Platform Feature Matrix]] · [[App Store & iOS]] · [[Legal & Privacy]] · [[Dream Journal]]
Source: branch `claude/ios-04-apple-health`, `apps/mobile/src/modules/health/`, `apps/mobile/plugins/with-healthkit-write-only.js`, QA `.claude/qa-reports/ios-04-simulator-posture-and-health-2026-10-10.md`
