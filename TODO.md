# TODO

Quick captures. Organize later.

## ⏸ Parked until Tides has users: legal and ops (Tiago, 2026-10-18)

Tiago: *"Be more practical, make the thing work and leave the legal stuff on TODO."* None of this blocks a merge or a release unless marked **ship-tied**. Remind Tiago in one line at the start or end of a session; don't work on it.

- [ ] **Backups:** production Postgres has none (Railway Hobby). Not happening until Tides has several users (Tiago). When it happens: Pro plan, then the deletion page's "30-day rotation" line becomes true.
- [ ] **Public deletion page** (`tiago-o-pinheiro.github.io/tides-legal/data-deletion.html`, 2026-06-09): it claims 30-day backup rotation (false) and "Google Sign-In only" (false, Apple too). L71.
- [ ] **Questionnaire live in production?** 2 granted `consent:4` rows (2026-09-09, 09-30) and a `QuestionSetResponse` dated 2026-10-17. The consent text says EU storage; the data is in Railway US West. L62.
- [ ] **Railway staged change:** production `tides-mobile` shows an unapplied "Apply 1 change". Look before the next deploy.
- [ ] **Apple:** accept the updated Developer Program License Agreement (App Store Connect banner).
- [ ] **Apple:** PT-BR privacy URL is set to `/es/privacy`; change it to `/pt-br/privacy`.
- [ ] **Ship-tied — Apple age rating 16+** in the release that publishes Terms 1.7 (minimum age 16). Apple requires the override when the EULA's age is higher.
- [ ] **Play Data safety re-entry** per `.claude/legal/store-forms-1-12-2026-10-18.md`. The live label under-declares health, user content, IDs, crash and diagnostics.
- [ ] **Ledger reconciliation** of `tides-legal`'s pass with `claude-findings-audit-2026-10-18.md` and `codex-console-checks-2026-10-18.md`: Railway DPA incorporated "as applicable" (L64), Analytics purpose has no running code, L70 (Sentry install ID), L71. Until ~1,000 users.
- [ ] **PR #222** (privacy 1.11.1 "beside your entry" correction): Codex reviews ES/PT-BR, Tiago merges.
- [ ] **Ship-tied — privacy 1.13 (admin v2):** Codex reviews the changed paragraphs in EN/ES/PT-BR (In short, §2-bis, §3.2-bis, §3.2-ter, §3.7-bis, §3.7-ter, §3.8, §3.8-ter, §3.10, §3.12, §3.14, §3.15, §7, §8, §12) before publish.
- [ ] **Ship-tied — store labels for 1.13:** Apple App Privacy: Other Diagnostic Data → linked to user Yes; Health → add Analytics; Other User Content → add Analytics. Play Data safety: Health info → add Analytics; Other user-generated content → add Analytics; Diagnostics → add App functionality.
- [ ] **Ship-tied — after the 1.13 server deploy, before any mobile build:** set `LEGAL_NOTICE_PUBLISHED_AT` (`apps/mobile/src/core/constants/legal-notice.ts`) to the verified moment 1.13 is served. With the old date, accounts created since 1.12 silently acknowledge 1.13.
- [ ] **"Leave me out" of admin counts:** privacy 1.13 offers it and there is no mechanism; `ADMIN_EMAILS` can't double as it (it grants access). Due within a month of a first request.
- [ ] **Admin daily mood/intensity counts** (`/admin/exploration`) are not suppressed under small samples; disclosed in 1.13, `tides-legal` recommends suppressing.
- [ ] **ES §3.7-bis** names "Entradas que vuelven"; the in-app ES label is "Recordar entradas anteriores" (`es.ts:865`).
- [ ] **Re-granting awareness clears `awarenessConsentWithdrawnAt`**, contradicting the policy's "when you last switched it on and off".
- [ ] **`schema.prisma` comment on `QuestionSetResponse`** says storage is licensed "only because they stay in the EU"; Railway is us-west2.
- [ ] **Before charging anyone:** Terms 3-bis.13 and `legal.notice.terms.grandfather` promise never to charge an account that existed while Tides+ was off. Tiago's rule (2026-10-20) is 1 year free for existing accounts, so both change before the switch, not on the day (`.claude/plans/desenredar-plan-2026-10-20.md` §10.0).
- [ ] **Glimpse and paywall code defaults are on** (`boolEnv(..., true)` in `services/tides-plus/config.ts`) while `.env.example` says they ship off. Harmless while free-while-small is on; decide before any reactivation.

## Familiar and clear, still calm (Tiago, 2026-11-03)

Direction in `CLAUDE.md`; working plan `.claude/plans/plan-visual-tellself-2026-11-03.md` (local). Tiago: *"Guarda las fases, y vamos a trabajar en esto."*

**State on 2026-11-09:** merged. Phases 0–3, first open, two-screen onboarding and the weekly sky image went in with #230. The reply fix went in with #229, the legal notice date for privacy 1.15 / terms 1.8 with #231, and the flat ORB with #232. Codex reviewed each one. What is left is the store build (EAS, Tiago's) and the open boxes below.

- [x] **Phase 0 — bugs** (#230).
- [x] **Phase 1 — legibility** (#230).
- [x] **Phase 2 — per-entry imagery, zero AI** (#230). The AI image per entry stays parked (cost).
- [x] **Phase 3 — orientation** (#230).
- [x] **What Tides offers, visible from the first open** (#230).
- [x] **Onboarding toward two screens** (#230).
- [x] **The flat ORB (Tiago, 2026-11-09, #232).** It matches canvas B.1: a glow, a matte disc and one highlight. The lock was lifted for the rendering only and holds again on the new look.
- [ ] **Ecos needs another review pass (Tiago, 2026-11-05, after his phone pass of S1–S5).** *«La parte de Ecos necesita una revisión… deja en pending y seguimos.»* He found the Diario «bastante aceptable» and Ecos not yet there. Ask him what doesn't land before redesigning it. The review covers the astrology offer card and the El cielo door too.
- [ ] **⏸ Weekly AI sky image: built, then switched off (Tiago, 2026-11-09).** The pipeline shipped in #230 and the first image (week 2026-11-09) was generated under `admins`. Tiago saw it: *«Es horrible, pero no voy a dedicar más tiempo a esto.»* So `WEEKLY_SKY_IMAGE=off` in prod. Nothing is generated, the route answers 404, and every surface shows the static art. It is a flag, never a removal: the code, the table and the privacy 1.15 text stay. It returns only if Tiago asks for a new look, which means new style references and a new eval, not a flag flip.
  - Known defect if it is ever turned back on under `admins`: `useWeeklySkyImageSource` reads the access token once, so after it expires the admin check fails and the static art comes back. Under `all` the token is not needed.
  - Also open: a `gpt-image-2` price entry so admin AI usage shows spend.
- [ ] **`intensityLabel` still sits below the type floor (S2 designer ruling, 2026-11-04).** At 17 / 400, the five intensity words overlap on a 320 phone, so the token stays on the `type-floor.spec.ts` allowlist with owner `check-in`. The fix is the check-in redesign (*«el check-in se rediseña alrededor del texto»*, 2026-10-20), and no slice from S1 to S6 owns it.

## Hito 3 follow-ups (2026-10-29)

- [ ] **Split `apps/mobile/src/core/app/authed-app.tsx`** (521 lines, past the 400-line ceiling). The Hito 3 shell wiring grew it; split route wiring from tab and sheet state. Low risk only with the authed-app specs green.
- [ ] **Anniversaries after travel (parked, Tiago 2026-10-30):** the anniversary *match* uses the civil day (`d128aee3`), but candidates are still fetched by a device-zone instant window, and the server rejects windows over 26 h (`INVALID_ANNIVERSARY_WINDOW`). So after a timezone change, an entry not already loaded whose civil day is the target can be missed. The fix is an additive server query by `localDayKey`.
- [x] **`EntryCard` looks unrendered:** classified dead and removed with its rail-node, radial-wash, dream-section, styles, width-budget spec and `use-card-expand`. That left the `Entry` type, `toEntryView`, `lightLineOf`, `formatCapturedAt` and `JourneyEntry` unused in `journey-entry-view.ts`; they went too. Kept: `journey-sky.ts` (`skyFromEntry`) and `weather-display.ts`, now used only by specs. `skyFromEntry` carries the iOS layer-off moon-in-sign guard in `ios-astrology-posture.spec.ts`, so check whether the Diary has an equivalent path before deleting them.
- [x] **Remove orphans left by 3B part A:** removed the `entry.bring.*` and `journey.presence.*` strings (all three locales), the unused `journey.entry.light-bucket.written.*` and `plain.dusk/dawn` strings, ten dead keys in `entry-flow/styles.ts` (with `styles.spec.ts`), four dead `sheet-layout.ts` exports, and the `sky-echo.ts` / `memory-thread.ts` libs with their specs. Kept: `skyEchoCache` and `memoryThreadCache` (persisted-domain-caches), because they are still hydrated, cleared on logout and astrology reset, and carry the v1 key migration; the server memory-thread endpoint stays for shipped clients.
- [x] **Voice leftovers from the on-device removal (2026-11-16):** the `'unsupported'` `VoiceError` was only emitted by the on-device engine and is gone. The plugin, patch, iOS speech purpose and strings had already left in `758ad5656`. Kept: `voice.overflow` (dropped from use in `ded196e96`, and a spec asserts it is absent) and the `NSSpeechRecognitionUsageDescription`-absent assertion in `permission-strings.spec.ts`.

## ⏸ Parked until Tides has users: legal and ops (Tiago, 2026-10-18)

Tiago: *"Be more practical, make the thing work and leave the legal stuff on TODO."* None of this blocks a merge or a release unless marked **ship-tied**. Remind Tiago in one line at the start or end of a session; don't work on it.

- [ ] **Backups:** production Postgres has none (Railway Hobby). Not happening until Tides has several users (Tiago). When it happens: Pro plan, then the deletion page's "30-day rotation" line becomes true.
- [ ] **Public deletion page** (`tiago-o-pinheiro.github.io/tides-legal/data-deletion.html`, 2026-06-09): it claims 30-day backup rotation (false) and "Google Sign-In only" (false, Apple too). L71.
- [ ] **Questionnaire live in production?** 2 granted `consent:4` rows (2026-09-09, 09-30) and a `QuestionSetResponse` dated 2026-10-17. The consent text says EU storage; the data is in Railway US West. L62.
- [ ] **Railway staged change:** production `tides-mobile` shows an unapplied "Apply 1 change". Look before the next deploy.
- [ ] **Apple:** accept the updated Developer Program License Agreement (App Store Connect banner).
- [ ] **Apple:** PT-BR privacy URL is set to `/es/privacy`; change it to `/pt-br/privacy`.
- [ ] **Ship-tied — Apple age rating 16+** in the release that publishes Terms 1.7 (minimum age 16). Apple requires the override when the EULA's age is higher.
- [ ] **Play Data safety re-entry** per `.claude/legal/store-forms-1-12-2026-10-18.md`. The live label under-declares health, user content, IDs, crash and diagnostics.
- [ ] **Ledger reconciliation** of `tides-legal`'s pass with `claude-findings-audit-2026-10-18.md` and `codex-console-checks-2026-10-18.md`: Railway DPA incorporated "as applicable" (L64), Analytics purpose has no running code, L70 (Sentry install ID), L71. Until ~1,000 users.
- [ ] **PR #222** (privacy 1.11.1 "beside your entry" correction): Codex reviews ES/PT-BR, Tiago merges.
- [ ] **Ship-tied — privacy 1.13 (admin v2):** Codex reviews the changed paragraphs in EN/ES/PT-BR (In short, §2-bis, §3.2-bis, §3.2-ter, §3.7-bis, §3.7-ter, §3.8, §3.8-ter, §3.10, §3.12, §3.14, §3.15, §7, §8, §12) before publish.
- [ ] **Ship-tied — store labels for 1.13:** Apple App Privacy: Other Diagnostic Data → linked to user Yes; Health → add Analytics; Other User Content → add Analytics. Play Data safety: Health info → add Analytics; Other user-generated content → add Analytics; Diagnostics → add App functionality.
- [ ] **Ship-tied — after the 1.13 server deploy, before any mobile build:** set `LEGAL_NOTICE_PUBLISHED_AT` (`apps/mobile/src/core/constants/legal-notice.ts`) to the verified moment 1.13 is served. With the old date, accounts created since 1.12 silently acknowledge 1.13.
- [ ] **"Leave me out" of admin counts:** privacy 1.13 offers it and there is no mechanism; `ADMIN_EMAILS` can't double as it (it grants access). Due within a month of a first request.
- [ ] **Admin daily mood/intensity counts** (`/admin/exploration`) are not suppressed under small samples; disclosed in 1.13, `tides-legal` recommends suppressing.
- [ ] **ES §3.7-bis** names "Entradas que vuelven"; the in-app ES label is "Recordar entradas anteriores" (`es.ts:865`).
- [ ] **Re-granting awareness clears `awarenessConsentWithdrawnAt`**, contradicting the policy's "when you last switched it on and off".
- [ ] **`schema.prisma` comment on `QuestionSetResponse`** says storage is licensed "only because they stay in the EU"; Railway is us-west2.
- [ ] **Before charging anyone:** Terms 3-bis.13 and `legal.notice.terms.grandfather` promise never to charge an account that existed while Tides+ was off. Tiago's rule (2026-10-20) is 1 year free for existing accounts, so both change before the switch, not on the day (`.claude/plans/desenredar-plan-2026-10-20.md` §10.0).
- [ ] **Glimpse and paywall code defaults are on** (`boolEnv(..., true)` in `services/tides-plus/config.ts`) while `.env.example` says they ship off. Harmless while free-while-small is on; decide before any reactivation.

## Familiar and clear, still calm (Tiago, 2026-11-03)

Direction in `CLAUDE.md`; working plan `.claude/plans/plan-visual-tellself-2026-11-03.md` (local). Tiago: *"Guarda las fases, y vamos a trabajar en esto."*

**State on 2026-11-09:** merged. Phases 0–3, first open, two-screen onboarding and the weekly sky image went in with #230. The reply fix went in with #229, the legal notice date for privacy 1.15 / terms 1.8 with #231, and the flat ORB with #232. Codex reviewed each one. What is left is the store build (EAS, Tiago's) and the open boxes below.

- [x] **Phase 0 — bugs** (#230).
- [x] **Phase 1 — legibility** (#230).
- [x] **Phase 2 — per-entry imagery, zero AI** (#230). The AI image per entry stays parked (cost).
- [x] **Phase 3 — orientation** (#230).
- [x] **What Tides offers, visible from the first open** (#230).
- [x] **Onboarding toward two screens** (#230).
- [x] **The flat ORB (Tiago, 2026-11-09, #232).** It matches canvas B.1: a glow, a matte disc and one highlight. The lock was lifted for the rendering only and holds again on the new look.
- [ ] **Ecos needs another review pass (Tiago, 2026-11-05, after his phone pass of S1–S5).** *«La parte de Ecos necesita una revisión… deja en pending y seguimos.»* He found the Diario «bastante aceptable» and Ecos not yet there. Ask him what doesn't land before redesigning it. The review covers the astrology offer card and the El cielo door too.
- [ ] **⏸ Weekly AI sky image: built, then switched off (Tiago, 2026-11-09).** The pipeline shipped in #230 and the first image (week 2026-11-09) was generated under `admins`. Tiago saw it: *«Es horrible, pero no voy a dedicar más tiempo a esto.»* So `WEEKLY_SKY_IMAGE=off` in prod. Nothing is generated, the route answers 404, and every surface shows the static art. It is a flag, never a removal: the code, the table and the privacy 1.15 text stay. It returns only if Tiago asks for a new look, which means new style references and a new eval, not a flag flip.
  - Known defect if it is ever turned back on under `admins`: `useWeeklySkyImageSource` reads the access token once, so after it expires the admin check fails and the static art comes back. Under `all` the token is not needed.
  - Also open: a `gpt-image-2` price entry so admin AI usage shows spend.
- [ ] **`intensityLabel` still sits below the type floor (S2 designer ruling, 2026-11-04).** At 17 / 400, the five intensity words overlap on a 320 phone, so the token stays on the `type-floor.spec.ts` allowlist with owner `check-in`. The fix is the check-in redesign (*«el check-in se rediseña alrededor del texto»*, 2026-10-20), and no slice from S1 to S6 owns it.

## Hito 3 follow-ups (2026-10-29)

- [ ] **Split `apps/mobile/src/core/app/authed-app.tsx`** (521 lines, past the 400-line ceiling). The Hito 3 shell wiring grew it; split route wiring from tab and sheet state. Low risk only with the authed-app specs green.
- [ ] **Anniversaries after travel (parked, Tiago 2026-10-30):** the anniversary *match* uses the civil day (`d128aee3`), but candidates are still fetched by a device-zone instant window, and the server rejects windows over 26 h (`INVALID_ANNIVERSARY_WINDOW`). So after a timezone change, an entry not already loaded whose civil day is the target can be missed. The fix is an additive server query by `localDayKey`.
- [ ] **`EntryCard` looks unrendered:** `common/components/entry-card/entry-card.tsx` is only exported and spec'd; `dream-section` imports just a type. Classify it (dead / reserved / live) before deleting anything.
- [ ] **Remove orphans left by 3B part A:** the `entry.bring.*` and `journey.presence.*` strings, dead style keys in `entry-flow/styles.ts` and `sheet-layout.ts`, and the unused `sky-echo.ts` / `memory-thread.ts` libs. Classify each one before deleting it.

## ⏸ Parked from the refactor

Reply-quality fine-tuning and dream tagging live in `PENDING_FROM_REFACTOR.md` (Tiago, 2026-10-29).

## Admin v2 follow-ups (2026-10-19)

- [ ] **Editable flags (F1–F3):** `FeatureFlag` + audit tables, DB → env → default resolver with a 30s in-memory snapshot, guarded writes, delivery through `/me` only. Spec: `.claude/plans/admin-v2-engineering-2026-10-19.md`. `QUESTIONS_ENABLED` should be locked there, not editable. — **MED**
- [ ] **After v2 admin is live in prod:** drop `sunSign` from `/admin/users` and retire the legacy `/admin/overview`, `/activity`, `/mood`, `/zodiac` endpoints. — **LOW**
- [ ] **Two mobile suites don't load** (`notify-consent.spec.ts`, `settings-list.view.spec.tsx`): vitest can't parse react-native's Flow source. Fails on `main` too, not from admin v2. — **LOW**

## Awareness Engine follow-ups (2026-10-17)


- [ ] Legal ledger: the unfiled row numbers proposed in the dreams, iOS and sleep drafts collide with the filed
      L58–L61. Renumber from L62 when filing them.
- [x] Before the awareness merge: two failures that predate this work (both pass as of 2026-10-18 night; seeder allow-listed in `4b075201`). Server `dream-entry.isolation.spec.ts` flags
      `scripts/seed-app-review.ts` (from `dc186bc8`); mobile `questions-versions.spec.ts` EN consent fingerprint no longer
      matches its pin (`you.questions.*`, unrelated to awareness). Repin, or bump the version if the substance changed.
- [ ] `.claude/qa-harness/daily-rewrite-2026-10/repetition-run.ts` imports the reading-mention code removed in
      `932008b3`, so it no longer runs. Its reports and samples stand as the record. Revive it only if the mention returns.

- [ ] Shift detector power is ~57–65% for a +1.35-step shift under realistic noise (null
      ≤ 3%). Gate tuning (δ floor 0.40, G5 full-delta on the newest week) is Tiago's call;
      the simulation spec uses latent sd 0.9.
- [ ] One-way permutation has no rank fast path: `detectLabelAssociations` (22 theme labels, 180 days)
      takes ≈770 ms on Hermes vs ≈44 ms on Bun. Fine server-side; needed before any on-device label
      association. Same byte-identity discipline as `spearmanBlockBootstrap`.
- [x] Slice 4 wiring: pass `saveHypotheses` only the records that changed. Done in 4a (`f1d1cdd1`, stable-JSON diff).
- [x] Retention for closed hypothesis records: pruned 180 days after closing; claims kept; a 180-day cap while
      the switch is off (PO §4.7, §8.4; `f1790cbd`, `289f4869`). Still for the lawyer as L59/L60.
- [ ] Journey light reflection is computed once per sign-in from `journeyCache` and never recomputed
      when the cache fills (`use-light-reflection.ts` effect depends on `userId` only). On a fresh
      sign-in it shows nothing until the next cold start. Seen on the emulator 2026-10-18.
- [ ] The You title renders "Inês" with a detached circumflex (stored precomposed, `c3 aa`). Check the
      title font's coverage of ê / ã / ç before PT-BR names hit it.
- [x] Shift flip-flop: answered by the 14-day hold before a shift surfaces (brief decision 3, `selectSurfaced`).
      Re-check on the device pass with Inês.
- [ ] The demo seed needed a +4 offset and near-deterministic theme rates before the detectors found
      them (spec said +1.3). Confirms the detectors are conservative; tuning is Tiago's call.
- [ ] `journeyCache` after reinstall holds 15 entries → the shift detector is silent ~2
      weeks. Consider merging `affectFieldCache` (whole text-free archive) into the adapter.

## Provider-agnostic AI disclosure (2026-10-16)

- [ ] Replace the hard-coded OpenAI name in the iOS AI-reflections consent copy
      with a disclosure that identifies the AI provider currently configured for
      Tides and where the processing happens. Review a server-managed provider
      identity so a provider change in Railway updates the app disclosure without
      requiring an app release. Keep the current consent behavior unchanged until
      this follow-up is designed and implemented.

## Admin measurement follow-up (2026-09-20)

- [ ] Reconcile the published privacy-policy statements with the private admin's
      retention/cohort reporting, aggregated mood and Sun-sign analysis, and durable
      `User.lastSignedInAt` field. Document purposes, access, aggregation/sample
      rules, and timestamp retention accurately across the shipped locales and
      relevant store disclosures. Explicitly deferred by Tiago while the enhanced
      admin is implemented; leave the current policy unchanged in this task.

## Legal backlog audit (2026-09-11)

Audited the legal TODO entries against the shipped code, the three active legal
documents, and `.claude/legal/DEFERRED-LEGAL-LEDGER.md`. Historical Catalan notes
below remain as an implementation record; they are not an active four-locale promise.

- [ ] **Counsel gates remain open; implementation cannot decide them.** This includes
      the Article 9/health classification and consent model, remediation for historic
      weekly transfers and the earlier contractual misstatement, international-transfer
      questions, and whether Catalan consumer-contract documentation is still required
      after the UI locale was retired. See ledger L1–L40 and S1.
- [ ] **External console checks remain open.** Confirm the Play privacy-policy and
      deletion URLs, the selected Android build, the final Play Data Safety answers,
      and the matching Apple privacy declarations in their respective consoles.
- [ ] **Human review remains open.** ES and PT-BR legal clauses still need their
      native legal-translator pass; the Notice/Echoes naming and modal-backdrop issue
      remain product/design decisions, not legal-copy changes.

## 🔴 `secondaryLight` has never been Light — six tokens silently render Regular (2026-09-02)

Found while building the Eco card round; **independent of it**, and it is the prerequisite for any
future DM Sans weight work.

`FONT_FAMILIES.secondaryLight` = `'DMSans-Light'` is registered, so nothing falls back to the
system font and nothing errors — but `apps/mobile/src/common/hooks/useAppFonts.ts:19` maps it to
**`DMSans_400Regular`**, and the installed `@expo-google-fonts/dm-sans@0.2.3` ships **only
400/500/700**. There is no 300 TTF in the package at all. So `secondaryLight` and `secondary` are
the same font, and every token built on the first has always rendered as the second.

Affected: `reflectionCardBody`, `onbFinePrint`, `onbInlineNote`, `stepSub`, `reflectionModalBody`
(deprecated), plus the family constant. That is **onboarding and reflection surfaces**, i.e. two of
the most-seen registers in the app.

- [ ] **Decide: fix or rename.** Either load a real 300 (`@expo-google-fonts/dm-sans@0.4.2` ships
      200ExtraLight upward; it restructures into per-weight subpaths, so the import surface and
      `useAppFonts.ts` both need checking — and font loading is startup-critical, see the
      `expo-doctor → EAS regen` chain and the Sentry-splash-crash history), or **rename the token
      to what it actually is** so the source stops lying.
- [ ] **Whichever is chosen, do it before any weight bump**, so a bump *improves* five surfaces
      deliberately rather than *changing* five surfaces nobody was auditing. The Eco round refused
      the bump for exactly this reason.

### Resolved 2026-09-02 — bump to 0.4.2 and import by subpath. It is smaller than today, not larger.

The blocker above assumed the choice was *load a real 300* **or** *rename the token*, with the bump
carrying import-surface risk. Measured against the published tarball, the risk is not there and the
bump is the cheaper option in both directions:

- **`@expo-google-fonts/dm-sans@0.4.2` ships a real `DMSans_300Light.ttf`.** Confirmed by unpacking
  the registry tarball; 0.2.3 has no 300 at all, exactly as recorded (`400Regular`, `500Medium`,
  `700Bold`, plus italics — six faces).
- **The root import surface is unchanged.** 0.4.2's root `index.js` still exports every weight by
  name, so the existing `import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from
  '@expo-google-fonts/dm-sans'` in `useAppFonts.ts` keeps working **verbatim**. The per-weight
  directories (`300Light/index.js`) are an **addition**, not a replacement, and there is no
  `exports` map to restrict subpath resolution. The package declares **no dependencies and no
  peerDependencies**, so there is nothing to conflict with the SDK 54 pins.
- **The cost nobody had identified, and the reason to use subpaths anyway:** the root index
  `require()`s **18** TTFs in 0.4.2 against **6** in 0.2.3. Metro bundles every asset a required
  module references, so importing from the root would put twelve unused faces into the app.
  Importing each weight from its own subpath — `from '@expo-google-fonts/dm-sans/300Light'` — bundles
  **four** faces, which is **two fewer than ships today**. That is what the restructure is for.

**The change, in full:** bump the dependency, then in `apps/mobile/src/common/hooks/useAppFonts.ts`
replace the single root import with four subpath imports and map `secondaryLight` to
`DMSans_300Light` instead of `DMSans_400Regular`. One line of behaviour, four lines of import.

**It is still startup-critical, so it still gets its own device pass** — font loading gates the
splash, and this file has crash history behind it. Verify a cold start on both platforms before and
after, and confirm the five affected tokens (`reflectionCardBody`, `onbFinePrint`, `onbInlineNote`,
`stepSub`, `reflectionModalBody`) actually change weight on screen rather than merely resolving.
**Do it in its own PR, not inside a feature branch**, because a font regression is invisible in a
diff and obvious on a phone.

**The rename option is now the wrong one.** It would permanently encode a workaround for a package
limitation that no longer exists, and leave five of the most-seen surfaces in the app rendering a
weight nobody chose.

## `fontVariant: ['tabular-nums']` is inert in ~20 places — two of them look like real defects (2026-09-02)

**No bundled DM Sans weight carries `tnum`.** Verified by parsing the GSUB/GPOS feature lists of
all six TTFs: `aalt ccmp frac kern liga locl mark ordn salt ss01–ss04 sups`. Confirms a note that
was already in `docs/vault/20 Design/Typography.md` and was never actioned.

What had not been measured is how far from tabular the digits are (1000 upem): `0`=**693**,
`1`=**302**, 2=572, 3=588, 4=605, 5=612, 6=630, 7=533, 8=610, 9=630. **`0` is 2.29× `1`.** These
are not near-tabular figures that `tnum` would tidy.

The Eco round stripped it from its own three tokens and wrote down the reason: *an inert
declaration that looks like a guarantee is a false affordance* — it invites the next agent to build
a column of numbers believing alignment is handled. That nearly shipped on THE AIR.

**The audit is the valuable half, not the strip.** Two sites are exactly the shape that assumes
tabular figures and should be *looked at on device* before anything is deleted:

- [ ] **`date-wheel-column`** — a spinning column of numbers is the canonical tabular case. A day
      rolling `9 → 10` changes the leading glyph's advance by 2.29×. Does the column visibly shift?
- [ ] **`settings-*` value columns** (`settingsRowValue`, `settingsBigValue`, `detail-big-value`) —
      a right-hand value column across stacked rows is a column whether or not anyone called it
      one.
- [ ] Everything else (`entry-card` date eyebrow, `eco-card` date line, `chapter-rubric`,
      `legal-notice-modal`) is a single string and harmless — strip the declaration, change nothing
      else.
- [ ] **The remedy when alignment is genuinely needed** is the house pattern
      (`sizes.stepper.numeralMinWidth`): `minWidth = maxDigits × 0.693em × fontSize`, since `0` is
      the widest digit. Font-size-relative, so it survives a type-scale change.

## `EmptyMoonInvitation` can render above live sky cards (2026-08-26)

Found by `tides-fullstack` while implementing `light-chapter-spec.md` §17, and **verified**: it is
reachable, it predates the Phase 1 work, and centring makes its consequences worse.

`use-notice-view.ts:299` — `showEmptyPlaceholder = !clusterPresent && !isLoading &&
(decoratedInsights.length === 0 || isError)`. The `|| isError` arm has **no emptiness
requirement**, and `packages/react-kit/src/query-store.ts:81` *preserves* `data` on error
(`{ ...entry.state, error, status: 'error' }` — only `invalidate` clears it). So an errored
refetch with cards still in memory renders the empty-state invitation **on top of live content**.

Reachable path, none of it exotic: layer on · **no stored location** (so `lightPresent` is false —
`select-light-note.ts:99` returns `null` when `latitude === null`) · no hero, no invite, no pattern
row → `clusterPresent` false · cards already loaded · a failed refetch (offline pull-to-refresh, or
a foreground refetch failing). Result: `EmptyMoonInvitation` above real sky cards, and because its
`emptyBodyWrap` carries `flexGrow: 1` it eats the free space, so §16.3's centring goes inert and the
cards are pushed to the bottom of the viewport.

This also falsifies a line in `light-chapter-spec.md` §16.3 — *"`emptyBodyWrap: { flexGrow: 1 }`
absorbs all free space, so `justifyContent` is inert on the empty state"* — which holds only when
the placeholder genuinely is the sole child. §17.4 row 8's stated reason for excluding node 8
(*"renders only under `!clusterPresent`, i.e. as the page's only child"*) is unsound for the same
reason: `!clusterPresent` does not imply sole child.

- [ ] **Rule whether `showEmptyPlaceholder` should require `decoratedInsights.length === 0`
      outright.** Dropping `|| isError` looks safe and minimal — when there is no data,
      `length === 0` already fires, so that arm *only* adds the buggy case — but it is an error
      path and the real question is a design one: should a failed refetch show the empty
      invitation at all, or should the page keep the content it has and say nothing? `designer`
      to rule, `tides-fullstack` to implement. — **MED**
- [ ] **Correct `light-chapter-spec.md` §16.3 and §17.4 row 8** once ruled; both currently state
      the unsound premise. — **LOW**

## ✅ Onboarding notifications: the time wheel collides with the footer (2026-08-25)

> [!success] **SHIPPED 2026-09-01** — ruling 2 of
> `.claude/design/font-scale-defects-ruling-2026-09-01.md`. Fixed in `ScreenScaffold`, not on
> any screen. Three parts: (a) `justifyContent: 'center'` — which overflows *both* edges once
> the content exceeds the box — is replaced by auto margins on the content block, so the column
> centres while it fits and clamps at the start edge once it does not; (b) the footer reserve is
> **measured** in the scaffold (`useFooterReserve` promoted off `GoogleSignIn.view.tsx`, reported
> up by `PairedFooter` through a footer-layout context) instead of being a number each screen
> passed; (c) the anonymous `spacing[10]` is named `sizes.onboardingFooterClearance`.
> The per-screen `footerReserve` props are **deleted** — a screen that can override it can get it
> wrong again, and three of them had. Lands on all eight onboarding steps.
> **Device verification at 100 / 130 / 160 / 200% is still open.**
>
> ⚠️ **This is the one ruling that is NOT pixel-identical at 100%.** With a single internal floor
> (`onboardingFooterReserveDual`, 248), four screens whose fixed value disagreed with their
> footer's actual shape gain 68dp of reserve, moving their content up 34dp: **`Name`,
> `Location`, `PlaceOfBirth`** (all three have a pill-plus-ghost footer but shipped the 180
> single-pill default) and **`Notifications` when permission is blocked** (a genuine single pill,
> now over-reserved). The direction is always *away* from the footer, so it cannot introduce a
> collision. `sizes.onboardingFooterReserve` (180) now has no consumer — a sweep candidate.

Found on the emulator (`tides_android12`) while verifying the onboarding round. **Pre-existing
— not caused by that branch**, which if anything improved it slightly: the shared-switch
promotion narrowed the rows, moving the wheel up. Tiago's call, 2026-08-25: **its own round,
after the onboarding stack merges.** Not folded in, because that stack is already eleven
commits spanning the choice-screen hierarchy, a shared switch, the place picker and a wizard
navigation-contract change; an unrelated layout bug makes it harder to review and harder to
revert.

The daily-reminder time wheel is drawn *through* the footer buttons:
- **130%, all four locales** — "20:00" runs through *Continuar*, "19:00" through *Guardar esto*.
- **PT-BR at 130%** — "21:00" cuts across *Continuar* and "22:00" is clipped by the screen edge.
- **100%** — already ghosting: "22:00" sits behind *Guardar esto*.

- [ ] **`designer` rules the wheel/footer relationship first.** This is a composition question,
      not a padding tweak — the wheel is a scrolling surface with per-row alpha falloff and the
      footer is absolutely positioned (`PairedFooter` is `position: 'absolute'`), so they do not
      participate in the same layout and no amount of margin makes them aware of each other.
      Whatever ships must hold at 200%, per the standing Dynamic-Type rule. — **MED**
- [ ] **Verify on the emulator at 100 / 130 / 200%, cold-starting between every scale.** Per
      `feedback_font_scale_qa_cold_start`: changing `font_scale` and screenshotting measures a
      native RN relayout bug, not the app, and the a11y tree has previously reported these very
      strings as correctly sized while the pixels were broken. Assert on ink. — **MED**

## `patchMeOptimistic` is not optimistic (2026-08-25)

Found on the emulator while verifying the onboarding round. It caused a real bug — the
Location screen read `authStore` before the preceding screen's PATCH resolved, so the
birthplace **preselect on Location has been silently broken** and the new no-birth-place
subhead picked the wrong variant. That symptom was fixed in a contained way (the wizard
threads the place through navigation params). **The misnamed function was not touched**,
and it is the deeper issue.

`apps/mobile/src/core/services/outbox/patch-me-optimistic.ts` awaits
`apiClient.patch('/me', body)` and only *then* calls `authStore.setAuthed(updated)`.
`applyBodyLocally(body)` exists but runs **only** in the network-failure branch. So on the
happy path the name promises something the code does not do, and every caller that reads
the store synchronously after firing it races the network.

- [ ] **Decide whether it should become genuinely optimistic.** The blocker is that the
      `failed` branch performs **no rollback**, so a server-rejected write would leave the
      client displaying data the server refused — `BIRTH_DATA_LOCKED` is reachable on this very
      path. Making it optimistic therefore means designing the rollback too, and it changes
      failure semantics for **every profile write in the app**. See
      `feedback_durable_local_state_server_reread`: a partial fix here can beat the bug and
      still be green. — **MED**
- [ ] **If it stays as it is, rename it.** `patchMeOptimistic` reads as a guarantee at every
      call site, and the next person to trust the name will write the same race. — **MED**
- [ ] **Audit the other call sites for the same read-after-write pattern.** The onboarding
      wizard was checked and `LocationScreen` was the only screen whose `useMemo` read a field
      the immediately-preceding screen wrote. Settings and You were not audited. — **MED**

## `@tides/styleguide` is not dependency-free — its barrel pulls in reanimated (2026-08-25)

Found by `tides-fullstack` while promoting the settings toggle to a shared `Switch`
(`7563e109`). Not a drive-by fix — it wants a decision.

`packages/styleguide/src/motion.ts` imports `Easing` from `react-native-reanimated` for six
`Easing.bezier` calls, and `index.ts` re-exports motion. So **any** consumer of the barrel
transitively drags in `react-native-reanimated` → `react-native-worklets` → `react-native`.
That contradicts the settings-list spec's §3 claim that the design tokens are isolated with
no runtime side effects.

How it surfaced: `onb-consent-toggle.spec.tsx` mocked reanimated because the old component
used it directly. The rewritten wrapper doesn't, the mock was correctly removed — and the
*transitive* pull immediately failed the suite with `No "TurboModuleRegistry" export is
defined on the "react-native" mock`. Patched with a two-line `Easing.bezier` stub, matching
what `switch.spec.tsx` already does.

- [ ] ⚠️ **This is a standing trap and it will bite again.** Every spec that mocks
      `react-native` *and* touches the styleguide barrel needs a reanimated stub, and the
      failure names TurboModuleRegistry rather than anything about easing — so the next person
      to hit it will not connect it to the styleguide. — **MED**
- [ ] **Decide whether the barrel should stay dependency-free.** Options: split the easing
      curves into a subpath so token consumers never pull reanimated; express the beziers as
      plain coefficient tuples and let call sites build the `Easing`; or accept the coupling and
      **delete the "no runtime side effects" claim** from the spec so it stops being false. Any
      of the three is fine; leaving the claim standing while it is untrue is not. — **MED**

## Breathing text drops below legible contrast (2026-08-25)

Found by `designer` while ruling the horoscope pending composition
(`.claude/design/horoscope-pending-composition-spec.md`). The **boot screen** has the
same defect as the pending card and is **not** covered by that spec — flagged as
separable on purpose, so it does not get lost.

`apps/mobile/src/common/.../use-line-breath.ts` breathes a line of `text.tertiary`
(`rgba(236,232,223,0.48)`) on opacity. Against the canvas that measures **4.25:1 at the
crest — already under the 4.5:1 floor for 14pt — and 2.47:1 at the trough.** The only
text on screen is close to invisible for half of every cycle, which is a WCAG 1.4.3
failure on informational text and is very likely part of why a waiting screen reads as
*stuck* rather than as *working*.

- [ ] **Apply the same fix the pending spec ruled**: `text.secondary` plus the new
      `opacity.breathText: 0.78` floor (7.02:1 / 4.83:1 across the cycle). One token, one
      component. Ships with, or right after, whichever PR introduces `opacity.breathText`. — **MED**
- [ ] **Adopt the standing token rule the spec proposes**, so this cannot recur: *ornament
      may breathe to `opacity.breath`; **text may never breathe below `opacity.breathText`***.
      Worth a line in the styleguide next to the tokens themselves, not only in a design spec. — **MED**

## Day length as a tracked mood correlate (2026-08-25)

Tiago's ask from the on-device test round: *"we should also save with the mood the total
daylight hours, this could also affect persons mood and be a valid track over time."*
His call, same session: queue it, work it somewhere else — **not** in the astrology-layer
bug round.

**The capture half is already done.** `WeatherSnapshot.sunriseAt` / `sunsetAt` are
persisted per entry (`apps/server/prisma/schema.prisma`, fetched via `DAILY_FIELDS` in
`apps/server/src/modules/weather/open-meteo.client.ts`). Day length is on record for
every check-in ever made, retroactively. Nothing new to capture and no wire-contract
change on the write path.

**What is missing is the correlation.** Note the name collision before anyone starts:
`pattern-daylight` in `packages/patterns/src/manifest.ts` already exists and is a
*different* variable — it is a `oneway` test on `weather.isDay`, i.e. whether the user
checked in during daytime or at night. It says nothing about photoperiod. The new test
needs its own `templateId` (`pattern-day-length` or similar).

- [ ] **Add day length to the pattern engine.** `PatternWeather` (`packages/patterns/src/types.ts`)
      gains a `dayLengthHours: number | null`; `assemble-pattern-input.use-case.ts` derives it
      from `sunsetAt - sunriseAt`; one new `spearman`/`same-day` manifest entry at tier `core`
      (seasonal light is natal-independent, so it stays free and survives the astrology layer
      being off); canned multilingual prose ×4 per the patterns copy pipeline. — **MED**
- [ ] ⚠️ **This needs a `MANIFEST_VERSION` bump, and that is the real cost.** The manifest is a
      *pre-registered* test set — `detect-patterns.ts:237` refuses any input whose version does
      not match, `PatternInput.manifestVersion` is typed as the literal `1`, and adding a test
      changes the BH-FDR multiple-comparison family for every user. Decide what happens to
      already-computed pattern results under v1 before writing the entry: re-evaluate, expire,
      or let them age out. Do not treat the bump as a formality. — **HIGH**
- [ ] **Sanity-check the signal against the design intent.** Day length varies almost entirely
      with season and latitude, so it correlates with everything else seasonal — it may fail the
      temporal-split replication gate by construction, or it may simply restate `pattern-warmth`.
      Worth a spike on real data before authoring prose in four languages. — **MED**

## The Notice tab has two names on screen (2026-08-25)

Found by `tides-legal` while correcting the privacy documents. The bottom **tab bar**
label (`nav.notice`) reads **"Notice"** (EN) / **"Eco"** (ES/CA/PT-BR), while the
**screen's own header** (`notice.title`) reads **"Echoes"** (EN) / **"Ecos"**. Same
surface, two names, in the three active locales (and historically CA) — a user told
"go to Echoes" looks at the tab
bar and does not find it.

The privacy policy now says "Echoes"/"Ecos" (the header — it is the content the policy
describes) and v1.4.1 explicitly discloses the residual mismatch so a reader can find
the screen either way. That was the honest legal fix, not a product fix.

The product decision — which name wins — is `designer`'s, then `tides-fullstack` aligns
the strings across EN / ES / PT-BR, and whichever way it goes the privacy documents' §12 entry
should be tidied afterwards. Pre-existing, not introduced by the astrology-detach stack.

## Contact address — tracked surfaces aligned (audited 2026-09-11)

Tides' currently verified public contact is `hello@example.com`. The active
EN / ES / PT-BR legal documents, mobile configuration and tides-web footer now agree.
The old note said the web advertised `hola@tidesjournal.app`; the audited source did
not—it still carried the older personal Gmail address.

- [ ] ⚠️ **Never retire `hello@example.com`; forward it.** `EXPO_PUBLIC_FEEDBACK_EMAIL`
      is replaced by Babel at *transform* time, not read at runtime, so the address is baked
      into every shipped bundle. Every already-installed Android client keeps mailing the old
      address until its user updates — silently, with no error and no fallback. That window is
      unbounded for users who never update. — **HIGH**

## iOS App Store — values that are still unknown (2026-08-11)

The iOS build config landed with these keys **absent on purpose**. A placeholder
would have built and then failed wrong, so each is listed here with the exact
destination instead. JSON has no comments, so this file is the only record.

- [ ] **Still open for legal before the App Store nutrition labels are filled** (unchanged by the
      location decision): the privacy manifest declares 8 data types. It deliberately does
      **not** declare Health info, which the Play Data Safety form marks "Yes — pending the
      DP-lawyer's ruling" (§B.3), nor the birth date/time/place that Play carries under "Other
      info" (§B.1). Both need the same answer on both stores. — **HIGH**
- [ ] iOS Sky widget target is disabled for v1.0 — three `app.json` entries to restore, plus the
      `Platform.OS !== 'android'` guards in the two widget-sync hooks. Exact reversal steps:
      `apps/mobile/targets/sky-widget/README.md` → "Disabled for iOS v1.0". — **MED** (v1.1)
- [ ] The two active non-English `ios.NSFaceIDUsageDescription` strings in
      `apps/mobile/locales/{es,pt-BR}.json` are serviceable drafts, not final — they need a
      translator-agent pass. Note biometrics are currently **unreachable** (no
      `requireAuthentication` anywhere), so the string is injected by the `expo-secure-store`
      plugin but never displayed. — **LOW**

- [ ] improve CircularHoroscope package to use TS, fork it from the original and add decans, duodecans and interpretations, make it the main engine for a future astrologer assistant — **LOW**
- [ ] audit tz-instant skew in `packages/astro` call sites (`getSky`, `getNatalChart`, `getNatalHouseCusps`, `getTransitSnapshot` with non-zero coords) — the ephemeris lib interprets passed date parts as local wall-clock at (lat,lng), so transit computations with user coords are offset by the local tz (found during the 2026-07 scalability review; the Eco-path fix pins (0,0) which sidesteps it there, but `getSky` and mood-entry `astroSnapshot` still skew; natal may be *intentionally* local-time — verify per call site with tides-astrologer) — **HIGH**
- [ ] fix settings animations when pulling from the top of the app, it should feels smooth, once settings is open, pulling from down to up from the botton of settings page should close the settings page — **MED**
- [ ] fix the settings page — **HIGH**
- [ ] v1.1 — light/dark theme system: add light tokens to @tides/styleguide, build ThemeProvider/useTheme, drive from user.theme, restore the Settings theme row — **MED**
- [ ] v1.5 — AI astrologer insights for premium users (Full-tier only, OpenAI-backed) — **LOW** (gated on RevenueCat; backend route in `apps/server`; Half/Minimal stay rule-based even on premium because AI quality requires the full natal chart, never placeholders)
- [ ] name 3–5 specific design pain points for the pre-ship review — replaces vague "full design review"; finite list only — **MED** (needs lock before ship-blocker 2 begins)
- [ ] v1.5 astrology — lunar nodes (North/South Node) insights in free tier — **LOW** (deferred from ship-blocker 1; nodes move ~18mo/sign, breaks rotation rhythm of free tier)
- [ ] v1.5 astrology — void-of-course Moon insights in free tier — **LOW** (deferred from ship-blocker 1; needs invitation-voice phrasing that doesn't read as warning)
- [ ] v1.5 astrology — social planets (Jupiter/Saturn) + outer planets (Uranus/Neptune/Pluto) insights — **LOW** (deferred; long-running aspects need different surfacing rhythm than free tier's personal-planet rotation)
- [ ] v1.5 astrology — sect-aware copy register (day-chart vs night-chart tonal tilt) — **LOW** (deferred; reserved for premium tier when AI insights ship)
- [ ] insights — rewrite 3 Minimal late seasonal-sun strings (Cancer / Capricorn / Pisces) with em-dash openers for composer consistency — **LOW** (current comma-clause openers work via composer fallback; rewriting to canonical em-dash structure removes the ~22-word late stitches and lets the composer use one extraction rule everywhere; small voice change, substance preserved)
- [ ] Eco insight cards: merge retrograde + sign-occupancy into ONE card per planet — when a planet is retrograding, users can currently get two cards (e.g. "Mercury is in Cancer" sign-occupancy AND "Mercury is retrograding"); they must collapse into a single card for any planet: "Mercury is retrograding in Cancer…" + its combined meaning. Needs tides-astrologer (combined copy catalog, all four languages) + tides-fullstack (selection/dedup logic in packages/insights) — **MED**
- [ ] User can't edit the "place of birth" — this should be editable "once" (a single permitted edit after onboarding). Surfaced in the Settings → Datos de nacimiento section. — **MED**
- [ ] Review the five dependabot-ignored dependency updates (expo-localization, react-i18next, @react-navigation/bottom-tabs, expo-status-bar, expo-secure-store — PRs #66–70, closed + ignored 2026-07-27): decide which matter. Note: the expo-* bumps belong to the Expo SDK 57 line (project is on SDK 54 — these update via `expo upgrade`, not npm bumps); react-i18next may be removable entirely (custom translator.ts is the real i18n); bottom-tabs v7 is a real major to evaluate. — **LOW**

## i18n sweep — remaining work (paused 2026-07-29)

Full audit of every ES/CA/PT-BR string is done; all six ship-blockers are fixed (commits `14e923f`…`527fefd`). Everything below was catalogued and left. Findings + proposed fixes: `.claude/design/i18n-sweep-2026-07-29.md`. Context and lessons: [[Translation Pipeline]] and [[Known Issues & Fixes]] in `docs/vault`.

- [ ] i18n — extend `copy-lint.ts` to guard the whole corpus with per-language ban lists — **MED** (the only thing that stops Catalan regressing, and cheapest item here: the file already has the right shape — per-language `banned`/`modalMarkers`/`lunarHedge` — but guards only ~60 pattern groups and lints *philosophy* (causal claims, urgency), not language. Promote it out of `packages/patterns` and point it at `packages/translations` + `packages/insights`. Proposed ban lists per language are in the sweep doc §The durable fix. **Do this before any further re-authoring** so new work gets checked as it lands. Note the existing guards are structural — `value-divergence.spec.ts` catches only identical-to-EN, and the gathering guard `not.toMatch(/\d/)` is blind to agreement — while every defect the sweep found was semantic.)
- [ ] i18n — two insight batches never reviewed — **MED** (`seasonal-sun-sign` (~12 files, 1,212 lines) was never extracted; `inner-planet-in-sign` (45 groups, Mercury/Venus/Mars × 12 signs) is extracted but unjudged. Both stopped by a session limit, not by a finding — so their defect rate is unknown, and sibling batches turned up blockers. Both are always-on baseline insights a free user meets constantly. Pipeline: Sonnet extracts side-by-side → Fable judges → a writer applies. Fable never edits.)
- [ ] i18n — genderless recast of the natal/archetype prose — **MED** (decided by Tiago 2026-07-29: author around gender, do **not** read it from the profile. English is genderless; the Romance copy defaults masculine throughout — `callado y atento`, `atret`, `pronto`, `visto`, `poroso` — and the audience skews female. ~15 keys in `tu.natal.*` plus the archetype adjectives in `packages/insights`. Most recast cleanly by nominalizing (`sueles llegar con curiosidad y agilidad`) or using invariable forms (`a solas`, `só`, `en silencio`) — the authors already did exactly this in the support strings, the natal prose just never got the pass. Flag any string where a genderless recast is genuinely impossible rather than shipping a gendered default.)
- [ ] i18n — the ~12 systemic calque families — **MED** (highest leverage remaining: these are formulas, not typos, so one fix repairs many strings. The "push forward" gloss (`empujar`/`empènyer`/`empurrar` for an intransitive English verb) alone touches ~40 transit groups; "it can feel like" ~18 archetype groups; the gerund-object opener touches all 84 aspect archetypes; PT `aproveitar` as the Venus gloss ~23 groups. Full table with reach and proposed fix per family in the sweep doc §Tier 2. Route as re-authoring of the carrier templates, **not** as N string edits.)
- [ ] i18n — CA site promise: `Per notar` vs bare infinitive — **LOW, needs Tiago** (unresolved contradiction, not a defect. The website audit called `Per notar com se sent avui` a hanging purpose clause and wanted the bare infinitive; that reverses the recorded 2026-07-28 decision where the native voice owners chose `per` + infinitive *because* a bare Catalan infinitive is signage register (`No fumar`) and would smuggle the imperative back in. The reviewer didn't know that reasoning existed. Don't let a translator agent decide this.)
- [ ] i18n — hundreds of NIT-level "reads translated" strings — **LOW** (catalogued per batch in the sweep doc. Deliberately deprioritised: the blockers are fixed and the systemic families above carry most of the remaining value. Do these opportunistically, one language per pass so each file is touched once. Every batch report also names strings that are **genuinely excellent and must not be flattened** — the CA zodiac (`Bessons`, `Cranc`, `Verge`, `Balança`, `Escorpí`), `un tira y afloja`/`un estira-i-arronsa`/`um cabo de guerra`, `Tem gente que…`, every pronominal `hi`/`en`. Read the protect-list before any cleanup pass.)
- [ ] Pattern — weekly average mood, Monday to Sunday — **MED** (Tiago's idea, 2026-08-10, explicitly aimed at giving **free** users something in Patterns. Not statistical and not premium: the average of the week's mood values, framed as a felt observation rather than a metric. Sits deliberately outside `packages/patterns`' frozen-manifest / BH-FDR / effect-floor machinery — that engine is maturity-gated at n≥60 and ~90 days, so a new free user sees nothing there for a quarter; this fills that silence from day 7. Design constraints it must satisfy before building: no number, no meter, no completion bar, no comparison to a previous week — a rising/falling comparison is a progress metric in costume and is banned by the philosophy. Frame it as "how the week felt", not "your score". Zero marginal cost: client-side or canned prose only, per the free-tier AI-spend rule. Needs a designer verdict on where it sits without expanding the Eco composition, and a decision on what it shows for a week with only one or two entries.)

## AI voice + user memory (Tiago, 2026-08-12)

Both are post-submission. Captured now so the two gates below aren't discovered late.

- [ ] **AI reflection speaks in a chosen therapeutic voice** — Gestalt / CBT / psychoanalytic / mystic. Free users get it on **today's reflection only**; Tides+ gets it across the whole app. — **MED** (post-launch)
  - **Cost posture is clean, and that is the point:** this changes the *prompt*, not the number of calls. The daily reflection is already the one AI call the free tier makes (`dispatchDaily` / `dispatchMindset`), and tier already varies prompt depth via `mindsetTierFor`. A voice selector rides the same call, so it does **not** trip the "any new AI call reachable by a free user needs Tiago's sign-off" rule. Keep it that way — if the design starts wanting a second call to pick or blend a voice, that is a different feature and needs sign-off.
  - **The authoring job is the real cost, not the code.** `tides-psychologist` is built around Gestalt; CBT, psychoanalytic and mystic are three registers that do not exist yet, and each must be defined as a voice (what it notices, what it never says, how it opens and closes) before a single prompt is written. Then carried into ES / CA / PT-BR by re-authoring, not translation. Owner: `tides-psychologist`, with `tides-astrologer` on the mystic register.
  - ⚠️ **Two voices sit close to banned ground.** *Mystic* is the shortest path to Barnum-style fake personalization, which is banned outright. *Psychoanalytic* is the shortest path to interpretation-as-authority, against "astrology and weather are context, not authority" and "you may notice…, never a fact". Both are buildable; neither is buildable by default. Each needs an explicit statement of what it will never do before it ships.
  - Where the choice lives (Settings row? onboarding? silent default?) is a `designer` call, and it is a new setting × 4 locales. Whatever it is, changing voice must not read as configuring a therapist.
  - If this ships as a Tides+ depth, the **paywall stanza must be updated in all four languages in the same PR** — that rule is absolute.

- [ ] **Tides+ user memory — store the user's current main theme and the recurrent themes across the previous X entries on the profile, and feed them to the prompt as context.** Premium only. — **MED** (post-launch; gated, see below)
  - The product case is real: it is the difference between a reflection that responds to today and one that knows what you have been carrying. It is also the most defensible Tides+ depth proposed so far.
  - 🔴 **Legal gate, and it is not a formality.** A stored field naming "the theme this person is facing" is inferred psychological state — plausibly **Art. 9 special-category data**, which is the exact gate already open with the lawyer (Art. 9 / health / AI disclosure / LGPD). It cannot ship ahead of that. It also needs: a `privacy.md` disclosure, a Data Safety answer, inclusion in **data export**, and removal on **account deletion** — the last two are non-negotiable and easy to forget for a derived field.
  - ⚠️ **Philosophy risk is the surveillance edge, precisely.** "The app never makes the user feel surveilled or inadequate." A stored verdict about what someone is going through is that feeling's shortest route. Constraint to design against from the start: the memory is **input to a prompt, never a label shown back to the user**. No "your theme this month is…" surface, ever. If it becomes visible, it becomes a diagnosis.
  - **Scalability:** decide *when* themes are recomputed before building. Incremental update on the user's own check-in is demand-spread and fine; a nightly sweep over all users is a synchronized batch and is not. If extraction is itself an AI call, it is a **second paid per-user operation** — today the daily reflection is the only one — so model the cost before turning it on, even though premium-only means the free-tier spend rule doesn't bite.
  - Additive to the wire contract (new nullable profile fields). Keep it that way.

- [ ] Reduce iOS location accuracy to coarse, then re-declare Coarse-only. Tides only needs a city for weather and moon phase, but on iOS it currently receives full-accuracy location: `NSLocationDefaultAccuracyReduced` is not set in `Info.plist`, and two call sites request an uncapped fix — `use-birth-place-picker.ts:146` and `use-entry-flow-place.ts` (`live-coords.ts:67` already caps at `Accuracy.Low`). The Android side already blocks `ACCESS_FINE_LOCATION`, so iOS is the outlier. Work: set `NSLocationDefaultAccuracyReduced` true, cap both call sites at `Accuracy.Low`, device-test that birth-place picking and weather still resolve, then flip App Store Connect App Privacy back to Coarse-only and make `NSPrivacyCollectedDataTypeCoarseLocation` the only location entry in the `app.json` privacy manifest. Deferred out of 1.0 because it changes location behaviour and needed a real device test; App Store Connect was set to declare Precise + Coarse on 2026-08-14 so the label is accurate in the meantime. Target 1.0.1. — **MED**
- [ ] Paywall CTA sits below the fold on 391×800 devices (already true for CA/ES at four stanza lines, uniform for all locales once stanza.5 ships) with no scroll affordance (scroll indicator hidden, bounces off). Route to designer as its own task: resting CTA visibility vs. a scroll cue on the paywall. Found during the Phase 2 memory stanza verdict (2026-08-19); deliberately not bundled into the memory PR. — **MED**

## Settings list × Natal chart on the You surface (2026-08-21)

The new list-based Settings ("Settings — a list, not a wheel", from the Claude Design
project) replaces the settings-wheel presentation. Today the **You** surface carries
both the natal narrative *and* the Settings entry (gear → wheel over the You canvas).
The new Settings surface changes what "You" holds and how the natal chart is reached.

- [ ] **Decide where the Natal chart lives now.** Options: keep You as-is with the gear
      opening the new list surface (least disruption, shipped this PR); fold the natal
      narrative into a row/section of the new Settings list; or promote the natal chart
      to its own surface reached from Today's avatar. Tiago's call — the redesign PR
      deliberately keeps You untouched and only swaps which Settings surface the gear
      and avatar open. — **MED**
- [ ] **Remove the settings-wheel module** (~95 files + its specs) once the list surface
      is approved on-device. It is left in the tree, unmounted, by the redesign PR so the
      swap stays revertible. Includes re-homing/retiring `wheel-label-budget.spec.ts` and
      `daily-reminder-leaf-height-budget.spec.ts` budgets for the list geometry. — **MED**

## Two `WeatherFamily` unions, one code table (found 2026-08-26, Phase 5a)

- [ ] **Reconcile `packages/astro/src/weather-family.ts` and `packages/patterns/src/weather-code-family.ts`.**
      Identical WMO code tables, both exporting a type named `WeatherFamily`, differing in exactly
      one member: astro says `'storm'` for codes 95/96/99, patterns says `'thunder'`. Both packages
      are server dependencies, so importing the wrong one is a plausible mistake that typechecks
      right up until a union rejects it. Phase 5a reused the astro one and pinned it with an
      exhaustive `Record<WeatherFamily, RoomSkyCellCondition>` in `_room-sky-grid.ts`, which stops
      compiling if they drift further — a guard, not a fix. Reconciling means picking one label and migrating
      the other package's consumers, including any persisted pattern rows keyed on `'thunder'`
      (**check before renaming — pattern manifests are frozen and a label is part of the data**).
      — **LOW**

## A European Portuguese imperative in the pt-BR file (found 2026-08-26)

- [ ] **`patterns.invite.hint` in `packages/translations/src/pt-br.ts` reads `'Abre o Tides+.'`** — a
      `tu` imperative, which is European Portuguese grammar in a Brazilian file; a Brazilian would
      not write it. It is *also* an imperative aimed at the user, which the voice rules exclude
      outright. Found by the pt-BR translator while authoring `notice.week.*`, left untouched to
      keep that commit to its 30 keys. Suggested replacements from the native pass:
      `'O Tides+ guarda esses padrões.'` (statement) or `'Abrir o Tides+.'` (infinitive). Route to
      `translator-pt-br`. — **LOW**

## Two smaller things from the Phase 3 build (2026-08-26)

- [ ] **Lunar-pattern suppression checks the wrong thing, by a literal reading.**
      `moon-recurrence-spec.md` §8.4 asks for *any* lunar row in `insights` to suppress the mood
      clause; the built server checks the `pattern-eval` marker's **active** templateId instead.
      **Currently unobservable** — the client only ever receives the one active pattern card — so
      this is a latent divergence, not a live bug. It becomes real the moment more than one pattern
      row can reach a client. Route to `tides-fullstack` when that changes, or reconcile the spec to
      the code if the narrower check is actually what is wanted. — **LOW**
- [ ] **`use-notice-view.ts` is at 384 lines** after Phase 3. Under the ceiling, but it is now the
      orchestrator for two chapters, two rotations, a pin tier and five gated cards. **Split it
      before the next addition to Notice**, not after — Phase 4's leaning is the next addition and
      it lands in the same slot. — **LOW**

## "half-lit and rising" carries the ambiguity Phase 3 just removed (found 2026-08-27)

- [ ] **`tu.natal.scene.moonphase.firstQuarter` reads *"half-lit and rising"***, against its own
      sibling *"half-lit and waning"*. `tides-astrologer` ruled the same construction out of the
      moon-recurrence card (§11 of `moon-recurrence-astrology-ruling.md`): a first-quarter moon is on
      the meridian at sunset and **visibly descends the western sky all evening**, so a motion
      reading of *rising* is falsified in exactly the hours a reader would look up. Here it is
      **stronger** than the case that was overturned, because *rising* is the bare participial form —
      the genuinely ambiguous one — and it sits directly beside a sibling that uses the label form,
      which invites the motion reading by contrast. Different surface and different register, so it
      was flagged rather than ruled. Route to `tides-astrologer` for the ruling, then
      `tides-psychologist` + the three translators for the copy. — **LOW**

## ~~🔴 RELEASE GATE — OVERDUE~~ — **mostly CLOSED, re-verified against the code 2026-09-01**

> [!success] **Three of the four items below are already done. Do not re-fix them.**
> Verified line-by-line against `.claude/legal/privacy.md` and the constants on 2026-09-01. This
> section had gone stale, and stale 🔴 entries are worse than none — the next session either wastes a
> pass or "corrects" a document that is already right.
>
> - ✅ **`LEGAL_NOTICE_PUBLISHED_AT` is filled.** It holds `2026-08-31T18:57:07Z`, the instant 1.7 was
>   served. The only `2099-01-01` hits left in the tree are in **unpublished drafts**
>   (`notice-clauses-1.4-1.5-draft.md`, `privacy-1.6-memory-fact-draft.md`) that `apps/web` does not
>   serve. No published document carries a placeholder.
> - ✅ **§6.4 is no longer false.** The *"the reflection text is the whole of what crosses the border"*
>   claim is **gone**. §6.4 now enumerates each call separately — date, intensity as word and number,
>   mood word, reflection verbatim, weather figures, sky-context line — and names the five things that
>   never cross. It also discloses the memory digest and the call that builds it.
> - ✅ **The profiling contradiction is resolved.** §3.2 now says the You-page drawing *"is profiling,
>   so we call it profiling rather than reach for a softer word"*, cites Art. 4(4), and reasons about
>   C-184/20 and C-21/23. The old flat denial is gone.
>
> ✅ **The final memory-record gap closed in Privacy 1.8.** §3.7-bis now names
> `UserMemoryFact` and states its contents, purpose, basis, storage, retention, export and
> removal routes in all three active locales. Re-verified 2026-09-11; ledger P2 is closed.

## 🔴 RELEASE GATE — **OVERDUE, live on tidesjournal.app** (was: do this last)

> **Status changed 2026-08-27: PR #124 merged at `06:46:24Z`, before this step ran.** Railway
> auto-deploys on push and `apps/web` serves `.claude/legal/` directly, so the placeholders below
> are **published right now, in four languages**.
>
> **The part that mattered held:** documents and server shipped in the *same release*, so H3 is
> satisfied in substance and there is no undisclosed processing. The far-future date also fails in
> the **safe** direction by design (over-showing the notice, never under-showing).
> **What is wrong:** a published legal document displays a bracketed editorial placeholder where its
> date belongs, and the in-app notice points readers at it.
>
> **This is now a fix, not a gate.** The push instant is knowable — merge commit `2026-08-27T06:46:24Z`.

Original sequencing note, kept because it names the failure that occurred: *this is the final step,
not preparatory work — a date that is wrong because it was written before the deploy is the same
failure as no date at all.* The complement is now also proven: **a date that is never written
because the deploy happened first is worse than either.**

- [ ] 🔴 **One backdrop tap discharges the Art. 21(4) notice, unread.** Verified in
      `legal-notice-modal.tsx`: a full-screen `Pressable` calls `handleDismiss`, and
      `onRequestClose` catches the Android hardware back button — both route to `onDismiss`,
      which writes the acknowledgement that suppresses the notice **permanently** for that
      version string. The objection clause sits below the fold on any phone. So the user's whole
      practical ability to exercise **Art. 21(1)** against the §3.4 census can be extinguished by
      one stray tap on a blurred backdrop, before the clause has ever been on screen.
      A scroll gate or forced read is **not** the answer — that is a dark pattern and Tides does
      not ship them. The proportionate fix is to stop making a one-shot modal the only carrier:
      give the objection route a **permanent home in Settings → Your data** — a static line
      naming the right and the address, *not* a switch, so §3.4's "there is no switch for this in
      Settings" stays true as written. Needs `designer`, and it is Tiago's call because it is
      product surface. — **HIGH**

- [ ] **The Spanish data-protection lawyer gate still applies** before the amended policy reaches
      real users. Three questions are recorded in `.claude/legal/lia-room-sky.md` §10 (and mirrored
      in the vault, since `.claude/launch/` is gitignored): **AEPD on Art. 6(1)(f)** for aggregating
      stored location, **Art. 89 / LOPDGDD statistical purposes**, and **ANPD Art. 10 / RIPD** for
      the Brazilian sections. Everything `tides-legal` produced is a **working draft, not legal
      advice**. — **HIGH**

**Reminder for whoever runs this:** Privacy Policy is **v1.5** and it triggers the §12(2) in-app
notice. `LEGAL_NOTICE_VERSION` is already bumped to `privacy:1.5|terms:1.3`; Terms deliberately stay
at 1.3 because that document did not change.

- [ ] **`windSpeedMs` carries km/h, not m/s — pre-existing, harmless, and mis-named.** Open-Meteo
      returns `wind_speed_10m` in **km/h** unless `wind_speed_unit=ms` is passed on the query, and
      no call site passes it: `apps/server/src/modules/weather/open-meteo.client.ts:82` and
      `packages/patterns/src/simulation/fetch-weather-series.ts:113` both read the raw field into a
      property called `windSpeedMs`. The wrong name then propagates through
      `PatternWeather.windSpeedMs` (`packages/patterns/src/types.ts:13`), the `pattern-wind`
      manifest entry, the seed helpers and the data export.

      **It is not a bug today, and it does not block 4b.** The unit is wrong *consistently*, and
      `pattern-wind` is a Spearman rank correlation — a positive linear rescale of every value
      leaves the ranks, the rho and the half-split identical. Nothing in the product prints a wind
      figure with a unit, and nothing compares it against an m/s threshold.

      **It becomes a bug the moment either of those changes**, or the moment somebody adds
      `wind_speed_unit=ms` to one client and not the other — at which point the same field name
      would mean two different things across the two data paths. Fix is a rename to
      `windSpeedKmh`, but it touches the stored `weatherSnapshot` JSON shape, so it needs the
      backward-compatibility rule applied (additive/version-gated, never subtractive) rather than
      a straight rename. Found during the Phase 4b gate work; logged rather than fixed because it
      is unrelated to that change. `tides-fullstack`. — **LOW**

---

## The shared rotation seed (found 2026-08-27, §15.10 of `phase-4-leaning-spec.md`)

- [ ] **The two chapters rotate in lockstep — designer verdict required, still open.** Both
      `selectDaysStatement` and `selectSkyStatement` take
      `statementRotationSeed(now) = localDayOfYear(now)` and resolve `index % length`. In the
      ordinary mature config (`week`/`leaning` × `light`/`roomSky`) the two `% 2` are the same
      operation, so **5 of 8 eligibility configurations are phase-locked** — the leaning never
      appears without the room beneath it. "Can render above" is, in the common case, "always
      renders above." — **MEDIUM**

      **This is arithmetic, not an oversight, and it cannot be fixed without a composition
      decision.** Two strictly-alternating arity-2 rotations are either in-phase or anti-phase;
      there is no third state. Anti-phasing pins *week over room* and *leaning over light* forever,
      which is a design choice about which pairing the page should read as, not a bug fix. The
      designer picks among three: (i) in-phase, the status quo; (ii) anti-phase via
      `statementRotationSeed(now) + 1` on the sky chapter only; (iii) a non-alternating mixed seed,
      which forfeits strict alternation in exchange for varied pairings. The verdict must also
      confirm the yield rule (§15.5) stays exactly as shipped under whichever phase is chosen.

      **Do not bundle this with §15's yield rule**, and do not let it tempt anyone into narrowing
      it: the variant-seed fix reduces how often the rule fires but cannot replace it, because the
      mature pattern is a **pin** and never rotates.

      **Two test hygiene items the lockstep round must carry, from the architect's review of the
      variant-seed fix.** (1) `select-room-sky.spec.ts` hardcodes its shown days as
      `YIELDED_DAYS_OF_YEAR = [1, 3, 5, 7]` and `select-week-weather.spec.ts` as `[2, 4, 6, 8]`,
      rather than deriving them from the chapter selector the way `rotation-reachability.spec.ts`
      does. **Anti-phasing the sky chapter leaves both suites green while testing days the slot no
      longer yields** — a passing test with a lying name. Derive them, in the same round that moves
      the phase. (2) `daysTheSkySlotYieldsTheRoom()` recomputes its 365-day filter on every call
      including every `it.each` row; a module constant would do. Style only.

- [ ] **`select-gathering.ts` `buildHeld` is degraded by `(seed + entryCount) % 4`.** Found by this
      round's sweep, filed rather than fixed. With the astrology layer on, `HELD_ORDER` has four
      variants; the held lane only reaches the page on even days, because odd days go to the
      noticing lane whenever it has something (`seed % 2 === 1`). Two calendar days therefore pass
      between shown days, so for a writer who shows up daily the seed advances by 2 and
      `entryCount` by 2 — **a step of exactly 4 against a modulo of 4, so the start index never
      moves at all.** Even off that cadence the step is 2, which reaches only two residues, so
      **two of the four held variants never lead.** With astrology off the order is three long and
      neither step strands anything.

      Not fixed alongside the variant seed because `+ entryCount` here is the deliberate
      showing-up-moves-the-page property that `18ec3c9b` explicitly kept when it removed the same
      term from both chapters — deleting it would remove a designed behaviour, not an incidental
      one. The question is whether that property survives a manual modulo over four variants, and
      it is a design question. `designer` then `tides-fullstack`. — **MEDIUM**

      **Correction to the entry above, from the architect's review:** the even-day cadence is
      attributed here to the free-tier noticing lane (`seed % 2 === 1`), which is one of two routes
      to it. A **premium** mature reader arrives at the same even days differently —
      `use-notice-view.ts` suppresses the gathering on leaning days, and leaning days are the odd
      ones in the mature in-phase config. Both routes produce the same step-4-mod-4 arithmetic, so
      the conclusion is unchanged; the mechanism is simply two mechanisms.

- [ ] **The reachability guard sweeps two selectors; `select-light-note.ts` is the most plausible
      fourth instance.** Named by the architect as the one real hole left after the variant-seed
      round. The light note is safe **today** only by accident of arity: its rotating lists are
      three long, and its arity-2 lists are event-pinned (`isLightEventKey` bypasses the chapter
      rotation, and the 7–9-day event windows span both parities). **Trim `climbing.quick` to two
      variants, or un-pin an event family, and the parity lock returns** — and nothing would red,
      because `select-light-note.spec.ts` sweeps days without composing the sky gate, which is
      precisely how twelve room strings stayed dark under a green suite.

      Fix: extend `rotation-reachability.spec.ts` with a family-touched-implies-fully-covered sweep
      of `selectLightNote` over the days `selectSkyStatement` actually yields `'light'`, deriving
      expected keys from the dictionaries by prefix as the two existing sweeps do. **Vacuously
      satisfied today** — it asserts nothing that is currently false — which is the point: it
      converts a named hole into a guard before someone edits a catalog. `tides-fullstack`.
      — **MEDIUM**

      Lower risk and accepted rather than guarded: `select-moon-recurrence.ts` is safe because
      station entries step ~27.3 days, an odd step whose parity varies. Its cadence is astronomy
      rather than a tunable, so a regression there is implausible; no test composes that gate.

- [ ] **`pattern-daylight` × the light note is a real collision, but a copy defect, not composition.**
      *"las horas después de anochecer te pesan"* under *"the evening comes earlier each day"*
      constructs a small dread. Neither line is present-tense evidence and the light has no peer to
      yield to, so §15.9 rejected mechanising it. Route to `tides-psychologist`. — **MEDIUM**

---

## Found while applying privacy 1.5.1 (2026-08-27)

- [ ] **The pre-fix weekly transfers are a lawyer question, not a wording one.** For the period
      the sweep ran without the toggle check, premium and trialing users who had withdrawn from
      AI processing had their reflections transferred to a US processor anyway. That is a
      lawfulness question and possibly an Art. 33 one. A corrected paragraph must not be allowed
      to paper over it. — **HIGH**

- [ ] **A month-long false statement inside a *contract* may need more than a corrected text.**
      Terms §5's bolded claim sat in a document accepted at sign-in, so it reads as a
      representation. Under Directive 2005/29/EC arts. 6–7 and TRLGDCU arts. 5 and 60 that can
      be an unfair commercial practice regardless of how the document versions itself — a third
      digit cannot cure it. The version number is a documentation question; whether anything
      else is owed is the lawyer's. — **HIGH**

- [ ] 🔴 **Play Console may still declare the frozen GitHub Pages policy.** The 2026-07-28
      consolidation had two steps; step one shipped (`legal-urls.ts` → `tidesjournal.app`), step two
      — repointing the Play Console field — has no evidence of having happened.
      `/Users/tiago/Personal/Dev/tides-legal/privacy.md` is dated **`2026-05-20`**, which predates
      1.0 and every version since. If Play still points there, **Google is reading a policy that
      still contains the exhaustiveness falsehood 1.5.1 removed today.** Every other correction in
      this pass is unenforceable next to this one. **Play Console → Tides → Policy → App content →
      Privacy policy**; the field must read `https://tidesjournal.app/en/privacy`. The Data Safety
      deletion-request URL is a second field:
      `https://tidesjournal.app/en/privacy#8-how-to-exercise-your-rights` — `apps/web` slugifies
      heading text, so open the anchor and confirm it resolves before pasting. Tiago only.
      — **HIGH**

- [ ] **`nav.notice` and `notice.title` are two different English words for one surface.**
      The tab reads **Notice**, the screen heading reads **Echoes**. ES/CA/PT-BR read *Eco* /
      *Ecos* — one word in two forms, which is a normal singular/plural split. English is not that:
      a reader told the room's-sky sentence appears in *Echoes* has to go find a tab labelled
      *Notice*. Not a legal defect and not a translation defect — a naming call. Found while
      writing the notice clauses, which had to pick one. `designer`. — **MEDIUM**

- [ ] **The two active non-English notice clauses want a second legal-translator reading.**
      `tides-legal` authored them and each quotes its own locale's real control labels (verified),
      but the register calls where legal accuracy beat Tides voice are recorded in
      `.claude/legal/notice-clauses-1.4-1.5-translations.md` §5.5 and deserve a native pass:
      `birth-removal` uses *falsa* rather than the softer *no era exacta*, matching each published
      §12; and `astrology-switch` keeps the negation in its own sentence rather than flowing,
      because a subordinate clause is where a hurried eye skips the one assumption the clause
      exists to correct. Route to `translator-es-castilian` / `translator-pt-br` —
      **one locale each, never a shared scratchpad file.** Historical Catalan copy is
      no longer published. — **MEDIUM**

## Four token-hygiene flags from the `text.tertiary` AA sweep (2026-08-28) — DONE 2026-08-31

Surfaced by `designer` while raising dark `text.tertiary` 0.48 → 0.52 (`bdf3ccc6`). None is caused by
that change and none blocks Phase 6 — the sweep covered **90 call sites** and every one was neutral or
improved. These four are pre-existing and worth their own small round. See
[[Color & Sage Discipline]] for the measured ramp.

**RULED 2026-08-31 (Phase 7 round B, wave 0)** — all four are specified to the value in
`.claude/design/phase-7-wave-0-token-rulings.md`, ready for `tides-fullstack`. The general rule the
first two instantiate is written up there as §0: *emphasis is a colour token, recession is a colour
token, and an `opacity` multiplier is neither* — it stacks multiplicatively, is invisible to a theme
pass, and walks text under the contrast floor without throwing.

## `MOOD_ORB_KEYS` should live in `common/`, not `widget/` (2026-08-28) — DONE 2026-08-31

Found while building the Phase 6 affect map's geometry. The map must map a `moodSlot` to an orb colour
key, and the shipped index→palette table is `PALETTE_BY_INDEX` in
`apps/mobile/src/common/components/mood-orb/hooks/use-orb-breaths.ts:28` — which is **not exported**.
An identically-indexed key list was exported as `MOOD_ORB_KEYS` from
`apps/mobile/src/modules/widget/svg/mood-orb-keys.ts`, so the affect map imported it **across a module
boundary** (`you/` → `widget/`). It now lives in `common/lib/` and no boundary is crossed.

That was the right call over the alternative — retyping the key list would let the map silently mirror
every user as their own opposite if `MOOD_WORD_COLOR_IDX` ever changed, and **one shipped source of
truth beats a clean boundary with a duplicated palette table.** Precedent runs the same direction
already (`widget/mood-idx-from-entry.ts` imports `tides/tides.layout`).

## A reinstalling returning user cannot reach their affect map until they open Journey (2026-08-28) — DONE 2026-08-31

Found while opening `resolveAvatarTarget` for Phase 6. The predicate now offers You to anyone with
`hasCheckIns`, sourced from the **gathering high-water record** (durable, user-scoped, boot-hydrated,
monotonic) OR'd with today's entry. That covers every user on an install that has ever seen their
entries.

**It does not cover a fresh install / new device of a returning user who has not checked in today and
has not yet opened Journey.** Only Today mounts at boot (`TabContentHost` renders the active tab alone),
so nothing fetches the entry list; `journeyCache` and the high-water record are both empty and the client
**honestly does not know the server holds entries**. That user is routed to Settings.

It is **not a regression** — it is exactly today's behaviour for them — and it **self-heals permanently**
the first time they open Journey or check in. But it is a dead end for the map's own audience: someone
restoring an account cannot reach the portrait built from years of their own check-ins.

## The mood dictionary's gender exposure is wider than anyone had written down (2026-08-28)

Surfaced during the Phase 6 affect-map language pass, and **verified against the dictionaries** rather
than taken from the spec — which had it wrong. The received wisdom, repeated in
`phase-6-affect-map-spec.md` §13.1 until it was corrected, was that only `inquieto` / `inquiet` /
`agitado` are masculine forms and *"the other four are invariable in all three Romance locales."*

Actual inventory of `today.mood.0…4`:

| slot | ES | CA | PT-BR |
|---|---|---|---|
| 0 | `radiante` ✓ | `radiant` ✓ | `radiante` ✓ |
| 1 | `a gusto` ✓ | `a gust` ✓ | `contente` ✓ |
| 2 | `bien` ✓ | `bé` ✓ | **`tranquilo` → `tranquila`** |
| 3 | **`inquieto` → `inquieta`** | **`inquiet` → `inquieta`** | **`agitado` → `agitada`** |
| 4 | `triste` ✓ | **`trist` → `trista`** | `triste` ✓ |

**Spanish exposes one word. Catalan and Brazilian Portuguese each expose two.** The CA case matters most
because the second word is `trist` — the heaviest in the set, and the one most likely to be read by
someone in a low moment.

This is **pre-existing and lives at the dictionary**, not in any one feature. ~~On Today's dial the word
is a bare label, which reads as a *citation* — the name of a state, the way a dictionary lemma is
masculine without addressing anyone — so it is tolerable there.~~

> 🔴 **That citation defence is FALSE, and all three translators found it independently (2026-08-31).**
> `moon-dial.tsx` renders `DialPrompt` → orb → `DialWord` as **one composition**, and the held view
> joins them into a single accessibility string (`today-held-view.tsx:137`). The word is a **predicative
> adjective of the prompt's subject**, never a lemma. Do not restate the citation reading anywhere; it
> is how a future round would extend a mood word into a new frame on a premise known to be wrong.
>
> **The dial prompts therefore already misagree in production, independently of who is reading**, because
> the prompts supply feminine subjects: ES is exposed at **three** of four windows (`la mañana`,
> `la noche`), pt-BR at **three** (`a manhã`, `a noite` — hitting slot 2 as hard as slot 3), CA at
> **one** (`aquesta nit`; `matí` and `vespre` are masculine, which is the whole reason CA is luckier).
> ✅ The **held view** is safe in ES and pt-BR — `hoy` / `hoje` are masculine.

**The lever differs by locale, and that is the finding.** CA showed that **the frame, not the lexicon**,
is the control: fixing one prompt string takes CA's dial exposure to zero, with no archive relabelling,
no legacy-map entry and no width risk. pt-BR showed the opposite — its lexicon *can* close, and doing so
fixes the concord for free, since an adverb and an invariable idiom agree with nothing.

⚠️ **The three rulings must NOT be harmonised.** Reconciling them would import one locale's exposure into
another. Full reasoning: `.claude/design/phase-7-mood-gender-{es,ca,pt-br}.md`.

### ✅ Decided (Tiago, 2026-08-31)

- **pt-BR — change both.** `tranquilo` → `bem`, `agitado` → `a mil`. ⚠️ Both legacy maps
  (`tides.layout.ts`, `_mood-slot-from-descriptor.ts`) gain `['tranquilo', 2]` and `['agitado', 3]` **in
  the same commit**, or existing entries lose slot recovery. ⚠️ `leve` and `em paz` were disqualified and
  must not be reconsidered: they are already bound to **slot 1** in `LEGACY_MOOD_WORD_INDEX`, and
  `backfill-mood-slot.ts` (`where: { moodSlot: null }`) would write the misreading to the database
  **permanently** — retroactive falsification of a user's own history.
- **ES — keep `inquieto`.** Spanish's unsettled-arousal band is almost entirely `-o/-a`; every candidate
  buys grammar with meaning (`en vilo` was the only near miss). The **frame** is the lever instead — and
  with the prompts vacated (below) the word is now **grammatically correct rather than tolerated**, for
  any future singular slot-3 word and not just this one.
- **CA — keep `inquiet` and `trist`.** Catalan cannot reach invariability at slot 4: Latin *tristis* was
  one-ending, Castilian kept the `-e` and got it free, Catalan apocopated and rebuilt a feminine. The
  only invariable candidate is `infeliç`, which colloquially means *a poor wretch* — worse than the
  defect, at the rung most likely to be read by someone low.
- **Both shipped grammar defects are fixed in this round** — the dial prompts and the anniversary frame.

**The "finishing pass" reading is falsified**, on this table's own evidence: pt-BR chose `tranquilo` when
`bem` was available and invariable. Invariability was never the constraint the original authoring was
working under.

- [ ] **The rule is permanent, not pending a better word: never predicate a mood word of the user.** A
      frame like *"the days you felt ___"* makes the frozen adjective agree with **whoever is reading**,
      which in a spoken screen-reader announcement is unavoidable and has no visible label to reinterpret
      against. That is amplifying the defect, not inheriting it. Fixing the frames demonstrates the rule
      rather than relaxing it, and pt-BR's clean dictionary does not license it either — the archive
      still feeds retrospective surfaces the *persisted* descriptor, not the new word. See §13.1's
      corrected note for the three shipped frames and why none of them transfers between locales by
      translation.

## The affect map's loading reserve over-reserves for the mark variant (2026-08-28) — DONE 2026-08-31

Found while applying the Phase 6 ratified fixes. `AffectMap` checks `isLoading` **before** the
`size < markVariantMax` branch, so the loading reserve uses the portrait formula
(`labelBoxHeight × (size / box) + spacing[3] + youCloser.lineHeight`) regardless of variant. A
chrome-hosted mark at 88 pt would reserve ≈135 pt while loading — a portrait-shaped hole in a chrome slot.

**Currently unreachable**: `AffectMap` has exactly one consumer (`You.view`, which passes no `size`), so
the mark variant never renders in the app today. It becomes a real defect the moment the mark is placed
anywhere — which is the app-chrome avatar question in spec §14.5.

The implementer applied amendment (f5)'s formula literally rather than inventing a branch, which was
right. The fix is one line; **which** line is a `designer` call:

## `isSuccess` ignores `enabled` — a latent defect class, swept only in one file (2026-08-28) — RESOLVED 2026-08-31

Found while closing the layer-off `natalStoryCache` write. In `packages/react-kit/src/use-query.ts:81`,
`isSuccess` derives from `renderState.status === 'success'`, and `renderState` comes from
`queryStore.getState(queryKey)`. **`enabled` gates only the two fetch effects (lines 48, 59) — it never
gates the reported state.** That is deliberate and reasonable on its own, but it means:

> Any hook pairing a store-backed `useQuery` with an effect keyed on `query.isSuccess` will run that
> effect **while disabled**, on store-resident data, with no network call to make it visible.

`useNatalStory` had exactly this — the astrology layer was off, no fetch happened, and the story was still
re-written to `natalStoryCache` on remount. Fixed there (`0553128f`) with `if (!enabled || !query.isSuccess) return`.

## The natalStoryCache clearing question is now a real on-disk residue (2026-08-28) — RESOLVED 2026-08-31

Amendment f6 of `phase-6-affect-map-spec.md` ruled that with the astrology layer off nothing astrological
is fetched, computed, held, or cached — and **deliberately left unruled** whether an *already-written*
`natalStoryCache` should be cleared when the layer is switched off, on the grounds that it is a decision
at the toggle site rather than in a composition.

That deferral was reasonable when the write path was still open, because the residue was being rewritten
anyway. It is no longer. After `0553128f`, a user who reads their natal story and then turns astrology off
**keeps that story on disk indefinitely** — no path overwrites it, no path clears it.

Found and **not** fixed here, because it is the widget module and B0.3's rule is that widget changes get
their own commit and a preview check:

- [ ] **`deriveWidgetSyncKey` omits `astrologyEnabled`**, so the cross-device case leaves a *widget*
      rendering signs after the layer was switched off elsewhere: `use-widget-sync.ts` compares the
      candidate key to the stored one, they match, and it never rebuilds. The toggle site is covered
      (`resetAstrologyLayerData` calls `clearWidgetPayload`); only the unobserved withdrawal is not.
      The fix is one additive field on `WidgetSyncKey`. Not `clearWidgetPayload()` at boot — that would
      blank an installed widget on every start for every layer-off user.
- [ ] **`MoodEntry.moonSign` sits in `journeyCache` and in `memoryThreadCache`'s embedded source entry**,
      on the disk of a layer-off user. Ruled out of scope rather than missed: it is a column on the
      user's own entry, the server sends it on every fetch regardless of the flag, so a local clear is
      re-filled within seconds. The only real fix is server-side — and omitting a field a shipped client
      reads is a subtractive wire change, so it needs version gating and Tiago, not a drive-by.

## Phase 7 device pass, 2026-09-01 — found on the emulator, not fixed here

Both surfaced during the continuum rework's device verification. Neither is a regression from that
work, and neither was on the rework's own defect list, so both are recorded rather than swept in.

- [ ] ~~🔶 **The consent surface's fixed footer is transparent, so the body text renders straight
      through the two pills while the reader scrolls.**~~ `consent-surface/styles.ts` — `footer` is
      `position: 'absolute'` with **no `backgroundColor`**, and has been since round B (`fb572d88`);
      today's `ChoicePair` commit only moved the flex properties out of it. At the settled bottom of
      the scroll the composition is correct and the pills are legible, so a screenshot of the *final*
      state looks clean — the failure is only visible mid-scroll, which is why round C missed it.
      ⚠️ **The obvious fix is banned:** §18.14 forbids a reading-fade, per-line falloff, scrim or
      gradient **on the consent body**. That ban is about the body; whether the *footer* may carry an
      opaque ground is a different question and an open one. This is a legibility problem at an
      Article 9 consent moment, so it wants a `designer` ruling, not a drive-by. Not a blocker for the
      rework, which is why it is here.
  - 🔴 **Upgraded 2026-09-01 after seeing it on a device. It is worse than this entry says, in two
        ways, and it is not confined to `consent-surface`.** Emulator `tides_android12`, 1080×2340
        @440dpi (≈393dp), EN, dev build:
    - **It is not only mid-scroll.** At **100% type it overlaps at first paint** — `terms.5` and
      `terms.6` render through both pills before the reader has touched anything. Only the *settled
      bottom* is clean, which is the half this entry got right.
    - **At 200% it is a different order of severity:** the glyphs of *"Answering is optional, you"*
      cross the decline label, and **_"No, I'd rather not"_ is effectively unreadable**. At the
      largest accessibility type, the **refusal** half of an Article 9 consent pair is the one that
      becomes illegible — which is the worst possible direction for this defect to fail in.
    - 🔴 **The same failure is on the new onboarding screen `QuestionsConsent`**, which does not use
      `consent-surface` at all — it uses `ScreenScaffold` + `PairedFooter`. The same overlap was also
      visible on **`Name`** at 200% with the keyboard open. So the cause is very likely
      `PairedFooter`'s absolute positioning **generally**, and the ruling probably reaches every
      onboarding screen rather than one surface. Line 55 of this file already records
      `PairedFooter` as `position: 'absolute'` for an unrelated reason.
    - Whatever is chosen must hold at 200% in **PT-BR and CA**, whose blocks run **21–22 wrapped
      lines against English's 19** (measured against the shipped TTF, not estimated). A fix tuned to
      the English height fails the other three.
    - ⚠️ **A copy fix is not available:** the six terms lines are inside `QUESTION_CONSENT_FINGERPRINT`,
      repinned today on the assumption `terms.3` was the only change in the set this release.
- [ ] 🔶 **Staleness compares a server timestamp against the device clock.** `respondedAt` is the
      row's server-side `createdAt`; the freshness test uses the handset's `Date.now()`. A device
      running ahead sees the offer return early, one running behind sees it late. Recorded in spec
      §2.3 as **accepted, not a defect** — the cadence is soft, nothing is enforced, no deadline is
      shown, and being wrong costs at most one appearance of an optional offer. Listed only so the
      next reader does not re-derive it as a bug and "fix" it with a server-computed staleness flag,
      which would put a clock on the server for a feature whose whole point is that there is no clock.

## After a consent refusal drops a queued response (2026-09-01)

- [ ] 🔶 **Decide whether the client should reconcile its questions state when the outbox drops a
      `questions-response` on `QUESTIONS_CONSENT_MISSING`.** The drop is silent by design and matches
      the existing behaviour for a rejected response, but the scenario that makes it reachable — a
      consent POST that failed while the local flow proceeded — is exactly the one where local and
      server disagree. **Low severity and self-healing:** the questions state is server-derived, so
      the next `/questions/state` read corrects it; the only lasting effect is the device-local
      `enteredAt`, which suppresses the offer for one cycle even though nothing was stored. That is
      benign — the user is simply not re-asked for fifteen days. Listed so the choice is explicit
      rather than inherited.
- [ ] ⚠️ **`PAST_ENTRY_LOCKED` is the next `PERMANENTLY_REFUSED_CODES` entry, the day an edit item
      becomes queueable.** It is a permanent 403 on `PATCH /mood-entries/:id`; the outbox has no
      update kind today (`mood-create | profile-patch | questions-response`) so it is unreachable —
      but adding one without adding the code would stall the whole drain, which is the defect that
      was just fixed. Named here so it is not rediscovered the hard way.

## A wrong-language string in a non-EN catalog is caught by nothing (2026-09-01)

Found by `tides-fullstack` while landing the onboarding consent copy in four locales, and
**verified by mutation** — not inferred. Pre-existing; the consent work only exposed it.

`packages/translations/src/value-divergence.spec.ts` compares each target locale **against EN
only**. It never compares ES against CA, CA against PT-BR, or any other non-EN pair. So:

| mutation | result |
|---|---|
| drop the sub key from `es.ts` | **red** — typecheck, `TS2741`, four packages |
| set `ca.sub` to the **EN** value | **red** — `value-divergence.spec.ts` |
| set `ca.sub` to the **ES** value (exact cross-locale copy) | 🔴 **green** — 74/74 |
| set `ca.terms.3` to a distinct wrong-language string | 🔴 **green** — 74/74, and the fingerprint guard 14/14 |

Key *parity* is enforced (that is what `TS2741` catches). Key *language* is not, for any locale
other than EN.

Two things make this worse than it looks:

- **`QUESTION_CONSENT_FINGERPRINT` is EN-only by design** (`questions-versions.spec.ts` — hashing
  four locales would make every locale pass a false claim that the item set changed). That is the
  right call for the fingerprint, but it means a corrupted non-EN `you.questions.terms.*` value is
  invisible to *every* guard in the repo — and those are **Article 9 consent strings**. The worst
  place in the codebase for this hole.
- It is the exact failure already recorded in memory as `feedback_parallel_agents_share_one_scratchpad`
  — *"a wrong-language locale file would typecheck and ship"*. That note predicted this; nothing in
  the repo was ever changed to catch it. Today three parallel same-shaped native lanes authored into
  three separate files precisely to dodge it, which works only for as long as someone remembers to.

- [ ] **Decide whether `value-divergence.spec.ts` should compare every locale pair**, not just each
      against EN. Cheap (it is n² over a few hundred keys) and it closes the exact-copy case.
- [ ] **A language check is the harder half and may not be worth it.** Exact cross-locale equality is
      catchable; *plausible wrong-language prose* is not, without a language detector. Consider
      scoping it to the fingerprinted consent keys only, where the cost of being wrong is highest —
      or accept the gap and record why.
- [ ] ⚠️ Do **not** "fix" this by adding the other three locales to `QUESTION_CONSENT_FINGERPRINT`.
      The EN-only scope is deliberate and documented; widening it would make every translator pass
      re-ask every consenting user, which spec §5.8 makes a blocked action.

## `authed-app.tsx` is over the 400-line ceiling (2026-09-01)

Raised by `tides-fullstack` while building the trial-ending moment, and **deliberately not fixed
there** — it is a shell refactor, not a drive-by.

`apps/mobile/src/core/app/authed-app.tsx` is **416 lines** against the project's 400 ceiling. It was
**already over at 409** before the trial work; the moment added the modal-sibling wiring. The lane
took the one contained split available — `isCapturedToday` moved to `is-captured-today.ts` beside the
existing `is-birthday-today.ts`, with a spec (−13) — for a net **+7**.

- [ ] **Decide whether to split further, and how.** The two candidates the lane identified, with its
      own assessment:
      - **the modal-sibling stack** — would prop-drill roughly **eight** props for no structural gain,
        which trades one smell for a worse one;
      - **the handler cluster** — more promising, and the likelier right answer.
- [ ] ⚠️ **Do it as its own change, with the seam in mind.** `authed-app.tsx` is exactly where the
      *"a green suite proves each half and says nothing about the seam"* failure has now landed
      **twice** on this branch. A refactor that moves wiring out of this file without a test that
      fails when the wiring is wrong would make the next inversion even harder to see.

## Six more unguarded seams in `authed-app.tsx` (2026-09-01)

Found by the lane that wrote `authed-app.spec.tsx` (`f933f34e`), which closed **one** seam — the
trial-ending wiring — and listed the rest rather than expanding scope. The mount harness now exists,
so each of these is cheap to guard; **none is guarded today.** All are the same hazard class: a
silent prop inversion or a severed input that no current test can see.

Ranked. **1 and 2 are now closed** (2026-09-01, `authed-app.spec.tsx`, +5 tests) — each verified red
by its own mutation, each reverted; no production file was touched. **3–6 are still owed.**

- [ ] ⚠️ **New, found while closing 2: `useTrialWelcomeModal` takes no `safetyConcern` term.** The
      trial *welcome* is the one 1600ms-class moment gated on `blockedByOtherSheet` alone
      (`authed-app.tsx:118`), so the comment's promise — *"a person in distress does not get a legal
      popup"* — does not cover it. Narrow but reachable, and a **behaviour** change to fix, so it is
      Tiago's call rather than a drive-by. Left unfixed and untested.
- [ ] **3. `blockedByOtherSheet`'s five terms** feeding three different hooks. Dropping any single
      term is invisible.
- [ ] **4. `trialWelcomeVisible` in the legal notice's `blocked`** — without it the two 1600ms
      moments are free to collide.
- [ ] **5. `onSettingsDismissStart` / `onSupportDismissStart`**, each reaching its own
      `SettingsListView`. Swapped, the wrong surface uncovers on dismiss.
- [ ] **6. `openPaywall`'s `paywallEnabled` guard** on the Journey, Notice and Settings routes.

⚠️ **Assert by consequence, never by identity comparison** — a swapped reference can compare equal.
Write two tests per pair so an inversion fails in **both** directions, and assert the *positive* case
too (a test that only ever asserts absence passes just as well against a surface that never renders
for an unrelated reason). Verify each new test goes red on its own mutation before trusting it.

## The trial-ending moment's two live-store residues (2026-09-01)

The device pass is done (`.claude/design/trial-ending-device-pass-2026-09-01.md`) and clears the
moment for the next build. Two things an emulator structurally cannot answer are left.

- [ ] 🔴 **Gate 3 — the former subscriber — has never run.** `hasStoreEntitlement` requires a live
      RevenueCat entitlement, which no AVD can produce, so the *"subscribing spends the occasion"*
      effect is proven only by `use-trial-ending-modal.spec.ts:126,135`. If it is wrong, a subscriber
      who later cancels is told their fourteen days have ended long after they decided. **Check it on
      the first build where a real subscription exists**, not before.
- [ ] **Read the paywall's trial disclosure against the moment on a live store.** Already recorded in
      the spec (§724, §781): whether a lapsed user is store-eligible for a further introductory offer
      depends on the Play / App Store product configuration, which is not readable from this repo. The
      fact line is deliberately scoped to *the granted trial* so either answer is consistent — this is
      a confirmation, not a fix, and the scoping is what must not be edited away.

## ✅ DONE — The Settings footer said `v0.1` on a `1.0.0` build (2026-09-01)

**Fixed `3bd500e3`, and not the way this entry proposed.** `designer` ruled the **line stays and the
number goes**: `'you.version': '${appName}'` in all four locales. The build version already reaches
support truthfully through `feedback-detail.tsx:20`, and a version string was the only thing on that
page about the software rather than about the user. The colophon stays because it is the only place
the app's name appears in Settings — deleting it would end the page on *Sign out*.

⚠️ **The "make the test assert agreement with `app.json`" bullet below is moot** — there is no version
claim left to assert. `value-divergence.spec.ts` keeps the key and its `reason` was corrected.

🔴 **Worth carrying forward: `value-divergence.spec.ts` does not run in the mobile suite.** It lives in
`packages/translations` and runs under that package's own vitest project, so a green **mobile 3966**
is *not* evidence a translations-side change works. Run the `packages/translations` suite (82 tests)
as well. The same asymmetry applies to every locale change.

## The Settings footer says `v0.1` and the app ships `1.0.0` (2026-09-01)

Seen on the emulator while scrolling to Sign out during the consent pass. The version line at the
foot of Settings reads **"Tides · v0.1"** on a build whose `apps/mobile/app.json` says
`"version": "1.0.0"`.

It is not a stale read — **there is no read.** `you.version` is a literal string, `'${appName} · v0.1'`,
hardcoded identically in **all four locales** (`en.ts:512`, `ca.ts:513`, `es.ts:510`, `pt-br.ts:524`).
`settings-section-list.tsx:93` renders it straight. The correct pattern is three files away and
already in use: `feedback-detail.tsx:20` reads `Constants.expoConfig?.version ?? 'unknown'`.

So every shipped user has been shown `v0.1`, and **no release will ever change it** — the number
cannot drift back into agreement, because nothing computes it.

⚠️ **`value-divergence.spec.ts:31` currently locks the defect in.** It lists `you.version` under
`IDENTICAL_KEYS` with the reason *"interpolation, glyph, and semver only"* — the four locales agree,
so the suite is green, and the one thing the test does not check is whether the semver is **true**.

- [ ] **Interpolate the real version** rather than editing the four literals to `1.0.0` — a literal
      would be correct exactly until the next release and then silently wrong again. Bring
      `Constants.expoConfig?.version` in the way `feedback-detail.tsx` already does and make
      `you.version` take a `${version}` token. → `tides-fullstack`.
- [ ] **Then fix the test so it can fail.** Identical-across-locales is not the property that matters
      here; agreement with `app.json` is. Assert that.
- [ ] **A designer call rides along:** whether the footer should name a version at all. If it stays,
      it should be true; if the answer is that a reflective surface has no business showing a build
      number, the cheaper fix is to remove the line. → `designer`.

## ✅ The date/time wheels clip their own text at large font scales (2026-09-01)

> [!success] **SHIPPED 2026-09-01** — ruling 1 of
> `.claude/design/font-scale-defects-ruling-2026-09-01.md` (amended). The row's explicit
> `lineHeight` is deleted, `includeFontPadding: false` restores the hhea box so the ink does
> not move at 100%, `rowHeight` grows with the capped scale, and the row carries
> `maxFontSizeMultiplier` + `numberOfLines={1}`. `ROW_HEIGHT_BY_VARIANT`, `VISIBLE_ROWS` and
> `BAND_INDEX` moved to `sizes.wheelRow.*`. The settings wheel's sublabel pairing is
> **compensated** (`cappedLineHeight`) rather than deleted, because that leading is intent.
> Asserted in `date-wheel-column.spec.tsx` and `wheel.spec.tsx`; both mutation-checked.
> **Device verification at 100 / 130 / 160 / 200% is still open.**
>
> ⚠️ **Correction to the surface table below: onboarding birth date renders `compact`, not
> `flex`.** `DOB.view.tsx` passes no `variant` and the default is `compact` (42dp rows, 24px
> selected type), so it takes the **1.3** ceiling, not 1.4. **`flex` has no consumer at all** —
> it is a dead variant of `DateWheelColumn`. This also makes the ruling's "DOB row floor"
> item moot: that wheel has a fixed height and never measures its parent, so ruling 2's
> scaffold change cannot starve it.
>
> 🔶 **Filed, not fixed — the settings wheel's centre row is still 3.8dp over.** With the
> compensation, the centre row needs `26 × 1.3 + 20 × 1.3 = 59.8dp` of a 56dp row; `styles.row`
> splits the excess, so ~1.9dp is trimmed top and bottom. Closing it means growing
> `WHEEL_ROW_HEIGHT`, which feeds the exported `WHEEL_FIXED_HEIGHT` whose consumers across
> Settings are unaudited. The ruling scopes that out as its own round. — **LOW**

> [!danger] 🔴 **The fix proposed at the bottom of this entry is WRONG. Do not implement it.**
> *"Give the row a font-scale ceiling (`maxFontSizeMultiplier`) … a ceiling is the cheaper and more
> likely right answer"* — **a ceiling fixes nothing here**, and it was independently disproved twice on
> 2026-09-01, from opposite directions.
>
> **The real mechanism is an Android Fabric regression**, verified in the pinned `react-native@0.81.5`:
> `TextAttributeProps.java:439` passes `mMaxFontSizeMultiplier` when scaling **`fontSize`**;
> `TextAttributeProps.java:381` **does not pass it** when scaling **`lineHeight`**. The old
> architecture is correct (`TextAttributes.kt:83`) and **iOS caps both**
> (`RCTAttributedTextUtils.mm:225`). This app runs Fabric (`app.json:9`,
> `android/gradle.properties:38`), so **`maxFontSizeMultiplier` caps the glyphs while the line box
> keeps growing at the raw OS scale.**
>
> Applied to the wheel: with `lineHeight: rowHeight` (56) and a 1.4 ceiling at 200%, the row becomes
> 78.4 dp while the rendered line box is **112 dp**. `CustomLineHeightSpan` centres the correctly-capped
> glyphs inside it, so the ink centre lands at 56 dp against a 78.4 dp clip — **still sliced through the
> middle**, which is exactly the reported symptom.
>
> ⚠️ **A second, unfiled site has the same shape and an existing `1.3` ceiling hiding it:**
> `settings-wheel/components/wheel/wheel.tsx:282,299,322`. It clips at 200% today.
> 💡 **The clue to the remedy is in that same file:** rows whose label has **no explicit `lineHeight`**
> are safe — with no `CustomLineHeightSpan` the line box follows the *capped* font metrics.
>
> `designer` is re-ruling. See `.claude/design/font-scale-defects-ruling-2026-09-01.md`.

Found on the emulator at **OS font scale 200 %**, Catalan, on the onboarding DOB screen, and traced to
the shared component. **Every row of the wheel is sliced horizontally through the middle** — "Juny",
"Jul", "Maig", "Set" and the day and year digits all show only their upper halves, and the selection
hairlines cut straight through the glyphs. **No row reads as selected**, because the selected row is
clipped exactly like the rest.

**The mechanism, verified in
`apps/mobile/src/modules/tides/shared/components/date-wheel-column/date-wheel-column.tsx`:**

- `ROW_HEIGHT_BY_VARIANT = { compact: 42, fill: 56, flex: 56 }` (line 30) — **fixed dp, never scaled.**
- The row `<Text>` (line 281) sets `lineHeight: rowHeight` and a computed `fontSize`, and carries **no
  `maxFontSizeMultiplier`.**
- The row `Pressable` is `height: rowHeight`.

`fontSize` scales with the OS setting; `lineHeight` is a raw number and does not; the row height does
not either. At 2.0 the type outgrows a box that never moved, and the fixed-height row clips it. The
`compact` variant at 42 dp starts clipping earlier still.

⚠️ **The fix pattern is one directory away and already in use:** `hairline-field.tsx:53` carries
`maxFontSizeMultiplier={1.4}`. This is the same shape as the version-string defect above — a correct
sibling next to an uncorrected one.

**Four surfaces, not one** — every consumer of `DateWheelColumn`:

| surface | file | variant |
|---|---|---|
| **onboarding** birth date | `modules/onboarding/views/DOB.view.tsx` | `flex` (56) — **seen clipped on the device** |
| Settings → birth date | `settings-wheel/components/edit-date/edit-date.tsx` | `fill` (56) |
| Settings → birth time | `settings-wheel/components/edit-time/edit-time.tsx` → `BirthTimeWheel` | `fill` (56) |
| Settings → daily reminder hour | `settings-wheel/components/edit-reminder-hour/edit-reminder-hour.tsx` | `compact` (42) |

⚠️ **Only *one* of the four is an onboarding step.** The onboarding **birth time** screen does not use
this component — it uses **steppers** (`− 09 +` / `− 30 +`), confirmed on the device. `BirthTimeWheel`
has exactly one consumer, Settings → birth time. An earlier draft of this entry said otherwise; the
screen corrected it.

**Why this ranks above a normal legibility bug.** Two of these are **blocking onboarding steps**, and
birth date is `lockWhen: 'when-set'` — a value the user is discouraged from revisiting. It also pairs
badly with the standing **DOB default placeholder bug**: a user who cannot read the wheel is likelier
to press Continue on an untouched one, and an untouched wheel silently saves **1992-03-14**. So the
accessibility failure feeds a silent data-correctness failure. And the reminder-hour wheel sits inside
the notification-consent surface, where *"specific and informed"* is a legal requirement, not a
preference.

- [ ] **Give the row a font-scale ceiling** (`maxFontSizeMultiplier`), or make `rowHeight` and
      `lineHeight` scale with `PixelRatio.getFontScale()`. A ceiling is the cheaper and more likely
      right answer — the wheel's geometry is load-bearing for scroll snapping (`useWheelScroll` takes
      `itemHeight: rowHeight`), so growing the row means the snap maths has to follow. → `designer`
      to set the ceiling per variant, `tides-fullstack` to implement.
- [ ] ⚠️ **Whatever the fix, verify by cold-starting at 200 %** — font-scale QA measures stale native
      layout otherwise — and check **all five** surfaces, not just the DOB screen it was found on.
- [ ] **Nothing in the suite can see this.** A test that renders the wheel at scale 1 passes; the
      failing property is the relationship between a scaled `fontSize` and an unscaled `lineHeight`
      and row height. Assert on that relationship, not on a snapshot.

## ✅ The birth-time screen's "Esborra" runs under the Continue pill at 200 % (2026-09-01)

> [!success] **SHIPPED 2026-09-01** — ruling 2 of
> `.claude/design/font-scale-defects-ruling-2026-09-01.md`. Fixed in `ScreenScaffold`, not on
> any screen. Three parts: (a) `justifyContent: 'center'` — which overflows *both* edges once
> the content exceeds the box — is replaced by auto margins on the content block, so the column
> centres while it fits and clamps at the start edge once it does not; (b) the footer reserve is
> **measured** in the scaffold (`useFooterReserve` promoted off `GoogleSignIn.view.tsx`, reported
> up by `PairedFooter` through a footer-layout context) instead of being a number each screen
> passed; (c) the anonymous `spacing[10]` is named `sizes.onboardingFooterClearance`.
> The per-screen `footerReserve` props are **deleted** — a screen that can override it can get it
> wrong again, and three of them had. Lands on all eight onboarding steps.
> **Device verification at 100 / 130 / 160 / 200% is still open.**
>
> ⚠️ **This is the one ruling that is NOT pixel-identical at 100%.** With a single internal floor
> (`onboardingFooterReserveDual`, 248), four screens whose fixed value disagreed with their
> footer's actual shape gain 68dp of reserve, moving their content up 34dp: **`Name`,
> `Location`, `PlaceOfBirth`** (all three have a pill-plus-ghost footer but shipped the 180
> single-pill default) and **`Notifications` when permission is blocked** (a genuine single pill,
> now over-reserved). The direction is always *away* from the footer, so it cannot introduce a
> collision. `sizes.onboardingFooterReserve` (180) now has no consumer — a sweep candidate.

Seen on the same 200 % Catalan pass, one screen after the wheel defect above. On the onboarding
**birth time** screen the clear affordance — *"Esborra"* — is **overlapped by the `Continua` pill**,
which sits on top of it and hides its lower half. The word is still partly readable, so it is not
invisible; it is *collided*, which is worse, because it reads as a rendering fault rather than as a
control.

This is the same class as the already-filed **"Onboarding notifications: the time wheel collides with
the footer"** entry above, on a different screen — so the pattern is a **layout that assumes the
control stack fits without measuring it**, not a one-off. Worth fixing them together and asking
whether any other onboarding step stacks a quiet action directly above a pill.

- [ ] **Fix the collision**, and check every onboarding step that carries both a pill and a quiet
      action beneath or above it, at 200 %, cold-started. → `designer` to rule on the spacing,
      `tides-fullstack` to implement.
- [ ] **Note it is not the wheel bug.** This screen uses steppers; the two defects share a screen
      family and nothing else. Fixing the wheel's font ceiling will not move this.

## 🔴 Today's sky note loses its last clause — **not Catalan-only, and English is worst** (2026-09-01)

> [!danger] 🔴 **Far larger than filed, and two of the three remedies named below are ruled out.**
> Same Android Fabric cause as the wheel entry above. The container is `2 × 24 × min(fs, 1.3)` =
> **62.4 dp**; the text needs `2 × 24 × fs` = **96 dp** at 200%. **1.3 is the exact scale at which the
> two diverge**, which is why it was invisible at the ceiling.
>
> **There is no ellipsis because nothing was truncated.** `numberOfLines={2}` is never violated — the
> layout holds two lines and the `Text` **clips its own drawing** (`PreparedLayoutTextView.kt:68`,
> `Overflow.HIDDEN` by default). It is a clip, not a truncation, so `ellipsizeMode="tail"` is
> structurally incapable of firing.
>
> 🔴 **Blast radius — the entry below has it backwards. Content is irrelevant; any note that wraps to
> two lines loses its tail on Android above 1.3, and English is the LONGEST copy in this catalog.** At
> 200% on a 360–393 dp phone EN loses the tail on **72/72** `moon-glow` + `moon-passage` notes. Across
> the full worst-case expansion at 393 dp: **en 164/172 · es 150 · ca 143 · pt-br 141**.
> `moon-dial.tsx:90` and `today-held-view.tsx:121` subtract the same reserve and under-reserve
> identically.
>
> ❌ **"Lower the ceiling" is counterproductive** — it shrinks the container and never touches the
> Android line height. ❌ **"Shorten the note" cannot reach it** — the deficit is per-line and vertical.
> **No single ceiling value works, because the constant does different jobs on the two platforms.**
> The two structural options are (a) reserve at the **uncapped** scale, costing 33.6 dp of the orb at
> 200% on a screen that never scrolls, or (b) **drop the explicit `lineHeight`** so the line box follows
> the capped font metrics, changing the note's leading ratio from 1.50 to ≈1.21. `designer` is ruling.
>
> 🔴 **`sky-note-reserve.spec.ts:64-72` currently CERTIFIES the defect** — *"past the ceiling, should
> clamp rather than keep growing"* is only correct if the text also stops growing, which on Android it
> does not. **Invert it, do not delete it.**
> 🔶 **`today-height-budget.spec.ts:188` models the iOS rule** for every term, so its `android-* @ 2.0`
> baselines are optimistic by **~198 dp** on top of the ~40 dp its docstring already admits.

Seen on the emulator at **OS font scale 200 %**, Catalan, on **Today** — the surface `CLAUDE.md`
calls the strictest one.

**Rendered:** *"Just passada la seva llum més plena, i"*
**Catalog** (`packages/insights/src/catalog/sky-note/moon-glow.ts:159`): *"Just passada la seva llum
més plena, **i cedint ja**."*

Two words and the full stop are gone, and the line ends on the bare conjunction **"i"** ("and").
**There is no ellipsis** — so it does not read as a truncation, it reads as a sentence that broke,
which is worse than either showing it or clamping it visibly.

**What rules it out as the clamp doing its job:** `SKY_NOTE_LINES = 2`
(`packages/styleguide/src/sky-note-layout.ts:7`) and `skyNoteLines()` returns that constant
unconditionally, so `numberOfLines` is **2** — yet only **one** line rendered. The second line is
being suppressed by the fixed container height, not by the clamp. `ellipsizeMode="tail"` is set
(`sky-note.tsx:36`) and produced nothing, which is consistent with the cut happening at a line break
rather than mid-line.

The reserve and the text agree on the ceiling — both go through `skyNoteCappedFontScale()` =
`min(getFontScale(), 1.3)` — so the suspect is the relationship between the **unscaled `lineHeight`
style** and the reserve's `lineHeight × fontScale` arithmetic
(`sky-note-layout.ts:39`), the same scaled-vs-unscaled mismatch as the wheel defect above. That is a
lead, not a diagnosis; the owner should measure rather than trust it.

- [ ] **Find why the second line does not render** when `numberOfLines` is 2 and the reserve is sized
      for two. → `tides-fullstack`.
- [ ] **Check all four locales at 200 % on Today**, not just Catalan. English at 100 % renders its
      note complete; **English at 200 % was not tested**, and the other three notes are longer than
      English in most phases, so this is unlikely to be Catalan-only. The catalog is the oracle —
      compare rendered text against the string, not against what looks like a sentence.
- [ ] ⚠️ **`sky-note-width-budget.spec.ts` did not catch this.** It gates on width against the shipped
      TTF; the failure here is **vertical**. A width budget cannot see a missing line.
- [ ] **Whatever the fix, it may not add a scroll** — Today never scrolls. Clamp harder, lower the
      ceiling, or shorten the note; those are the only three moves.

## 🔴 T7 — a July feature never reached `main`, and GitHub says it was merged (2026-09-01)

The stale-branch sweep asked for a merge/rebase/close ruling on three branches. One of them turned out
not to be housekeeping.

### `feat/birth-place-single-edit` — **the work is not in `main`, and nothing said so**

**PR #51, "place of birth — one permitted correction after onboarding", is marked MERGED** — and its
merge commit `39bdec4d` is **not an ancestor of `origin/main`.** The cause is an ordering mistake with
a three-minute window:

| | PR | base | merged |
|---|---|---|---|
| ✅ in main | **#50** `fix/settings-polish` | **main** | 2026-07-14 **10:27:07** |
| ❌ not in main | **#51** `feat/birth-place-single-edit` | **`fix/settings-polish`** | 2026-07-14 **10:30:01** |

#51 was stacked onto a base branch that had **already been merged three minutes earlier**, so it
landed on a branch nothing would merge again. Both PRs read MERGED on GitHub; `git cherry` shows the
same **7 commits** missing from `main` for either branch. Verified: `birthPlaceCorrectedAt` is absent
from `main`'s `schema.prisma`, and `migrations/20260714120000_add_birth_place_corrected_at` is absent
from `main`'s migrations — added only on the branch, **deleted nowhere.**

**What is missing:** the Prisma column and migration, the once-only enforcement on `PATCH /me`, the
`place-reanchor` component, the four-locale copy, and `.claude/design/birth-place-single-edit-spec.md`.

**Two pieces of good news, both checked rather than assumed:**
- **No production drift.** The migration never merged, so it never ran. `main`'s migrations still match
  what the database has.
- **No false promise shipped.** The *"you may correct it once"* copy exists **only on the branch**.
  `main` locks the birth place and its copy says the chart does not change — internally consistent.
  This is a **missing feature, not a broken statement**, which is the difference between a backlog item
  and a compliance item.

- [ ] **Decide whether the feature is still wanted** before rebasing anything. It is seven weeks old
      and the surface moved underneath it: its UI targets `settings-wheel/`, while the shipped surface
      is now the settings **list** (PR #112). `settings-wheel/` does still exist on `main` (92 files),
      so a rebase would land but might land in the surface users no longer see. → Tiago, then
      `designer` on where it belongs.
- [ ] **If wanted:** rebase `feat/birth-place-single-edit` onto `main` and open a PR **against `main`**
      this time. ⚠️ Check its upstream first — some branches here point at `origin/main`.
- [ ] **Only then** close `fix/settings-polish`. Its own work is in `main` via #50; it now survives
      solely as the accidental base of #51, and deleting it before #51 is rescued would strand the
      only other copy of those commits.

### `claude/update-designer-agent-VZapv` — **safe to delete**

`git cherry` finds **0** commits absent from `main`. Nothing would be lost. Left for Tiago to delete
rather than deleted here — remote branches are his.

### The lesson worth keeping

**A PR that says MERGED has not necessarily merged *to `main`*.** The base branch is part of the
claim, and here the base was itself already merged. Nothing in the repo, the PR list, or the branch
name would ever have surfaced this — it took comparing `git cherry` against `main` and then checking
the file was actually there. **Stacked PRs need their base re-checked at merge time, not at open
time.**

## ✅ DONE — Take the questions consent out of onboarding (Tiago, 2026-09-01)

**Ruled by Tiago, and it goes in the same PR as the rest of `claude/post-139-followups`.** Full spec
with the verification already done: `.claude/design/SESSION-RECAP-2026-09-01-DEVICE-PASSES.md` *(removed 2026-10-07, in git history)*.

> *"Onboarding is endless, so instead of adding more steps, just remove it and add it to T&C. New
> users will have it there, existing users will find that on the changelog."*

**The legal side is already done.** `terms.md` §5 describes the questions; `privacy.md` §3.2-bis holds
the lawful basis and says the permission is asked *"on its own screen, before the first question"* —
which **never mentioned onboarding**, so this change makes it *truer*, not false. The changelog keys
`legal.notice.{privacy,terms}.questions` already exist in four locales and are already
onboarding-agnostic. **Expect to change no document.**

🔴 **It is not a deletion.** `use-questions-offer.ts` gates on `consent.standing === 'granted'` and
its own comment admits *"there is no door back"*. Only the onboarding screen produces `granted`.
Remove it alone and every account sits on `never-asked` forever.

### What actually shipped (2026-09-01, `claude/post-139-followups`, 5 commits)

`commitQuestionsConsent` moved to `core/services/questions/`. The act renders on `intro-surface`
**with the six `terms.*` lines** — they had rendered only on the deleted screen, and `terms.6` is the
Art. 9 disclosure, so leaving them behind would have made the consent uninformed. The onboarding
screen, its spec, route, barrel entry and `afterLocation()` branch are deleted; `Location` reaches
`Notifications` by both doors.

**The gate:** `consent.standing === 'granted'` → `consent.standing !== 'refused'`.

**`QUESTION_CONSENT_VERSION` → `consent:4`**, comment block corrected. **The fingerprint did not
move** — it hashes the EN dictionary under the `you.questions.terms.` prefix plus both decision keys,
all eight unchanged; only the surface moved. `LEGAL_NOTICE_VERSION` untouched.

**Two keys deleted in all four locales:** `onboarding.questions-consent.sub` (it says the questions
come *later* — false where they come next) and `you.questions.intro.begin` / `.begin.a11y`, replaced
by the accept/decline pair.

**Ledger:** L34 and L35 dissolve, L36 is moot. **L32 arrives on a new path** — `commitQuestionsConsent`
is fire-and-forget and `sync-manager.ts` treats `QUESTIONS_CONSENT_MISSING` as a *permanent* refusal,
so a failed consent POST silently drops the answers written seconds later. Still fail-closed and
self-healing; recorded, not fixed.

Mobile **3966** tests / 399 files · server 1879 · translations 82 · typecheck **15/15**.

⚠️ `QUESTIONS_ENABLED` stays **off**. This made lighting it possible, not lawful — **L1** still gates it.

## 🔴 The Art. 9 consent block has moved to a surface no one has ever seen (2026-09-01)

**Carried over from ledger L36, which is *moot for the deleted screen* but not discharged.** The
footer-legibility defect was fixed in `PairedFooter` (`8cfa9b2a`) before `QuestionsConsent` was
deleted — but the six-element block and the accept/decline pair now render on
`questions-host/questions-flow/intro-surface/`, which **has never been rendered on a physical
device or an emulator**.

The new surface is structurally safer: the pair sits **inside** the `ScrollView`, so there is no
absolutely-positioned footer and the overlap that produced L36 cannot occur by construction. That is
an argument, not an observation.

- [ ] **Render it at 100% and 200% in all three active locales** with
      `QUESTIONS_ENABLED=true` against the local server. ES is the longest active rendering
      and should be exercised first, followed by PT-BR and EN.
- [ ] **Check `terms.6` specifically** — it is the sentence naming the answers as health-related data
      under EU law, i.e. the one that makes the consent *informed*. A refusal label crossed by body
      text at 200% is a legal defect wherever it appears, not a cosmetic one.
- [ ] ⚠️ **`uiautomator dump` cannot drive this app** (continuous animation → *"could not get idle
      state"*, and it leaves the **previous** XML in place, so a stale dump reads as plausible).
      Drive from screenshots.

## 🔴 Ratify or reverse the ledger header amendment (Tiago, 2026-09-01)

`tides-legal` edited `.claude/legal/privacy.md` **during a build phase**, which the deferral rule as
Tiago wrote it forbids: *"Don't spend any token thinking about legal matters — if you have doubts
about it, add it to the main document to be reviewed at the end."*

It did so because the rule's own escape clause had expired. The clause read: *"Nothing has shipped
(`main` serves privacy 1.5.1 / terms 1.3.2), so no false statement is public while the corrections
wait."* `main` now serves **1.7 / 1.4** and `apps/web` renders those files directly.

The amendment written into the header: **the deferral rule governs *questions* — a doubt goes in the
table and the build continues — but it does not govern *falsehoods*.** A document that states
something the code does not do is corrected in the release that made it false.

- [ ] **Tiago ratifies or reverses.** It is an amendment to his own written rule, made by an agent,
      and it should not stand on an agent's judgment. If reversed, privacy 1.7.1 must be re-examined —
      it was made under the amended reading.

## Post-merge audit of PR #139 — two medium findings (Fable, 2026-09-01)

Audit of the merged questionnaire. **No critical.** The server half is tight: hooks registered for the
whole plugin, exemption is literal-`true` only, the replace is transactional, the migration additive,
every `Models.User` encoder site updated, and **no backward-compat narrowing reaches a shipped
client** (the questions wire contract was created 2026-08-31 — no store build carries it).

### 🔴 M1 — the version-bump machinery cannot re-ask anyone. `QUESTION_CONSENT_VERSION` is write-only.

**Verified:** the constant is read in exactly one place — `commit-questions-consent.ts:19`, which
*sends* it. **Nothing compares it to the stored value.** `useQuestionsConsent` returns only
`standing`; `showIntro` is `!holdsAnswers`; `QuestionsState` carries the held row's `consentVersion`
but no reader looks at it, and `itemSetVersion` is **not on the wire at all**.

⚠️ **This means today's `consent:3` → `consent:4` bump is inert** — it labels new consents and re-asks
nobody. That does not make the bump wrong (it keeps the record honest about which wording was agreed),
but the reason it was "free" is not merely that the feature is dark: **no bump has ever been able to
re-ask anyone.**

**Scenario, once the flag is lit:** user grants under `consent:4` and keeps a set under `items:1`. A
material edit bumps to `consent:5` / `items:2`. Next cycle the offer opens with `showIntro=false`
(they hold answers) → straight to Q1 → keep → the server stores `consentVersion: 'consent:4'` against
an `items:2` payload **that wording never covered**.

**Why the suite is green:** `questions-versions.spec.ts` checks copy identity; the consent use-case
spec is handed the new version by hand; `use-questions-offer.spec.tsx` never varies `consentVersion`.
Two internally-consistent halves with no surface joining them — **the same seam shape that shipped
this feature dead the first time.**

- [ ] **Decide whether re-asking should exist at all** before building it. It interacts with **L1**
      and with spec §5.8/§5.9, which assume no re-ask surface exists. → Tiago + `tides-legal`.
- [ ] If it should: put `itemSetVersion` on the wire and drive `showIntro` off a version comparison,
      not off `holdsAnswers`.

### 🔴 M2 — the consent reply is written into whichever user is signed in when it resolves

`record-questions-consent.ts:17` reads `authStore.getState().user?.id` **after** the `await`. So user
A's consent POST — fire-and-forget from `commitQuestionsConsent`, 15 s axios timeout — can resolve
into `questionsStateKey(B.id)`.

**Scenario:** A taps *Yes, keep my answers* on a stalled connection, backs out, signs out; B signs in;
A's POST resolves → `setQueryData` writes A's state under B's key. `setData` marks the entry
`success` and `useQuery` never refetches a successful entry, so for **B's whole session**
`consentStanding`, `holdsAnswers`, `respondedAt` and `answeredItemCount` are **A's** — the offer is
suppressed, or opens with `showIntro=false` whose keep then 403s and is silently dropped, and
`useDeferredAnsweredCount` draws **B's affect map with A's haze credit**.

🔴 **The guard already exists in this codebase and was not applied here.**
`outbox/sync-manager.ts:50` defines `isStaleSession` and uses it at `:61`, `:76` and `:87` — after
awaits, for exactly this reason — with a test at `sync-manager.spec.ts:463`. This is the same defect
class as the outbox cross-account leak and the per-user cache-scoping fix.

- [ ] **Capture `userId` before the await and drop the write if the session changed.** Mirror
      `isStaleSession`; do not invent a second mechanism. → `tides-fullstack`.
- [ ] **Test it the way the outbox is tested** — resolve the promise after a simulated account switch
      and assert nothing lands under the new user's key. `record-questions-consent.spec.ts` pins one
      authed user for the whole test, which is why it cannot see this.

### Lower-severity, filed for the record

- **L1-adjacent:** a `refused` decision leaves a held Art. 9 set in place — `/state` reports
  `consentStanding: 'refused'` with `holdsAnswers: true`. API-only today (the UI cannot reach decline
  while a set is held), but **the obvious fix for M1 opens this path in the app**. The PR deleted
  `withdraw-question-answers.use-case.ts`, so nothing clears answers on refusal any more.
- **The under-16 check is client-only** (`use-questions-offer.ts:135`). `/questions/consent` and
  `/questions/responses` accept any birth date. The module's own doctrine — *"a gate the client alone
  enforces is not a gate"* (`require-questions-consent.adapter.ts:12`) — is not applied to the one
  Art. 8 check. Privacy §3.2-bis describes it as an offer-level check, so **no document is false**.
- **Two modal-exclusion gaps:** when `blocked` clears, `remaining = max(1600 − elapsed, 0)` = 0, so
  the trial-ending modal pops over a closing sheet's exit animation; and the legal notice's `blocked`
  includes `trialWelcomeVisible` but not `trialEnding.visible`, so on a lapsed-trial account with a
  slow SecureStore read the notice can mount on top of the visible trial-ending modal.
- **Item ids are not validated against the authored set** — a crafted payload of 32 `answered`
  entries inflates that user's own `answeredItemCount` and haze credit. Self-affecting only.
- **L32 variant:** the consent POST need not *fail*. A slow-but-successful consent POST that lands
  after the outbox's `/responses` POST produces the same silent drop, because `commitQuestionsConsent`
  is not sequenced ahead of `recordQuestionsResponse` in any way.

## `BirthTimeWheel`'s `compact` default is unreachable — same defect, one level up (2026-09-01)

Found while implementing §A, flagged rather than fixed because it is outside that ruling's scope.

`BirthTimeWheel` declares `variant = 'compact'` as its default. **`edit-time` is its only consumer and
passes `fill`.** So the default is dead code that reads as a decision — exactly the class §A just
closed on `DOB.view.tsx`, where the only call site passing no variant had silently inherited
`compact` and nobody had ever chosen it.

- [ ] **Delete the default and make `variant` required**, so a future second consumer has to choose.
      A default nobody exercises is a wrong answer waiting for its first reader. → `tides-fullstack`.

---

## ✅ The Notice tab was unreadable at large type, not unreachable (2026-09-03, fixed 2026-09-03)

Originally filed as "unreachable at 200% font scale" with a diagnosis of the bar
being pushed into the Android gesture-navigation band. **That diagnosis was wrong**
— verified on ink at 100/130/200% on `emulator-5554` (Android 12, 1080×2340 @
440dpi, gesture nav). The bar is, and was, correctly positioned: at every scale
the chip's own border sits fully on screen with `insets.bottom + spacing[3]`
(≈28dp) of clear space below it, floating above `Today never scrolls`'s
absolutely-positioned shell exactly as designed.

The real defect, visible in an enlarged crop of the bar: the labels (`Hoje`,
`Caminho`, `Eco`) were **vertically clipped to roughly their top 40%** at large
type, and the sage position-dot collided with the clipped text. Cause:
`segmentHeight`, `chipHeight`, and the dot's `top` in
`apps/mobile/src/common/components/tab-bar/styles.ts` were `StyleSheet.create`-time
constants computed from the *unscaled* `typography.tabLabel.lineHeight` (16),
while the label's actual rendered line height kept scaling with the OS font
scale — and the chip had `overflow: 'hidden'` against that stale, fixed height.
The tab was unreadable, not unreachable; a tap there landed on the (correctly
positioned, if illegible) chip, not on the system gesture band.

Fixed per the binding ruling at `.claude/design/tab-bar-large-type-ruling.md`:
a new token `sizes.tabBar.labelFontScaleCeiling` (1.3, the same house ceiling as
every other DM Sans "done" label) caps the label's glyphs via
`maxFontSizeMultiplier`, and the chip/dot geometry is now computed at render time
from `renderedLineHeight(typography.tabLabel.lineHeight, Platform.OS, fontScale,
ceiling)` instead of the stale build-time constant — the same
`packages/styleguide/src/font-scale.ts` machinery already used by `sky-note` and
priced by `today-height-budget.spec.ts` for this exact Fabric quirk (Android
scales an explicit numeric `lineHeight` by the raw OS scale and ignores
`maxFontSizeMultiplier`; iOS caps both). 100% is pixel-identical to before;
130% and 200% converge on the same frozen geometry (chip 56dp → 60.8dp, dot.top
36dp → 40.8dp) on both platforms. Locked by
`apps/mobile/src/common/components/tab-bar/tab-bar-geometry.spec.ts`.

Two environment traps hit while verifying this on device, recorded so the next
person doesn't repeat them:
- **A dev-client LogBox toast (a `[RevenueCat]` warning) reappears pinned across
  the bottom of the screen, directly over the tab bar**, on every cold start.
  Dismiss it with its ✕ before capturing — it is very likely what produced the
  original `bounds="[781,2335][887,2340]"` reading (a 5px sliver) that led to the
  wrong "gesture band" diagnosis.
- **`uiautomator dump` cannot settle on Today** — the ambient breathing animation
  never lets the window go idle, so the dump times out. Don't measure this screen
  from the a11y tree; assert on ink (`screencap`, then locate the chip by its
  border colour, the dot by its sage hue, the labels by their cream fill).

---

## 🔶 A zero-entry account is not a zero state (2026-09-03)

Found while driving Echoes' **S1** on device: clearing an account's `MoodEntry`
rows and location did **not** produce the empty page. Two things survive an
account having no entries at all and kept feeding the foot an *earned* sentence
at n = 0:

- a **`gatheringHighWater` SecureStore record** on the device, which by design
  only ever rises, and
- a **`moon-recurrence` `InsightItem` row** on the server, which no cascade
  removes when the entries it was derived from go.

Both had to be deleted directly before S1 would render. On the emulator this was
a test-setup nuisance; the question it raises is not. **Is there a real user path
that reaches this state?** A user who deletes entries, an export-then-delete
flow, or any future "start over" affordance would land on a page making a claim
about evenings that no longer exist — the page would say *there are around thirty
evenings gathered here* over an empty archive.

- [ ] **Establish whether any shipped path can reach zero entries with a
      surviving high-water mark or insight row.** If yes, it is a correctness bug
      and the high-water mark must be reconcilable downward (or scoped so it
      cannot outlive its evidence); if no, write down why, so the next person to
      find this does not re-investigate it. → `tides-fullstack`. — **MED**
- [ ] **Eco planets block: runtime repair shipped 2026-09-15; six catalog pairs
      remain a content dependency.** Live-device/data reproduction confirmed the
      14-day cooldown was suppressing valid transit, lunation, and Mercury-cycle
      rows after their first surface. All six live-sky families are now
      cooldown-exempt, `INSIGHT_CONTEXT_SCHEMA_VERSION` is 14, and the mobile
      ladder now has a three-row head plus a quality-gated tail up to six rows
      (`MAX_ROWS_PER_TRANSIT_PLANET = 3`, Moon cap 1). Tapping a row opens the
      complete server-authored title/body in `PopupScaffold`. Full-chart-only
      selection remains binary; legacy partial tiers are decode-only.

      **Still open:** six of thirty transit→natal pairs have no approved template
      (`venus-asc`, `venus-mc`, `mercury-asc`, `mercury-mc`, `moon-mc`,
      `venus-mercury`). Do not alias existing pairs: the astrology audit found
      that this would make false planet/action claims. Closing the gap requires
      108 newly authored and reviewed strings (6 pairs × 3 aspect families × 2
      phases × EN/ES/PT-BR). Verdict:
      `.claude/design/coherence-pass-2026-09-09/planets-block-ladder-2026-09-09.md`.
      → `tides-astrologer` + `tides-psychologist` + native-language reviewers;
      `tides-fullstack` registers only approved copy. — **HIGH**
- [ ] **Birth-moment and date assembly: four locale-grammar defects the coherence
      pass surfaced (2026-09-09).** None fixable inside a locale file alone.
      (a) **pt-BR `em ${place}` needs a contraction rule** — cities that take the
      article render `em Rio de Janeiro` / `em Recife` where Brazilian wants
      `no Rio` / `no Recife`. Mitigated in copy by moving to `sobre ${place}`
      (the shape already shipped for sky-over-a-city on Today), but `sobre o Rio
      de Janeiro` is what a Brazilian would write. Home for the fix:
      `you/lib/build-birth-moment.ts`, beside `readCity` which already
      normalises. (b) **`${time}` renders zero-padded 24h** — `às 04:15` is
      correct but a Brazilian writes `às 4h15`; shared with ES/CA, so it needs a
      per-locale formatter or it stays as is. Decide, don't drift.
      (c) **Catalan `fins al ${day}` mis-elides on days 1 and 11** — standard is
      `fins a l'1` / `fins a l'11`; ~6% of contact cards. Fixable in `ca.ts` as
      `fins al dia ${day}` (pt-BR already ships `até o dia ${day}`), **but** it
      adds a word to a row where `contact-card-width-budget.spec.ts` already has
      8 of 16 kind+date combinations wrapping at ×1.3 — so it is a designer call,
      not a translator's. (d) **Six ASCII apostrophes in `ca.ts`** where all 415
      other Catalan elisions use the typographic `’` (`you.natal.sky.month.3/7/9`,
      `.closing`, `.movement.asc`, `you.days.empty.primary`) — visibly different
      in Cormorant. Normalising turns `build-birth-moment.spec.ts` red, which
      pins the ASCII form; six values plus that one spec line, one commit.
      → `tides-fullstack` + `designer` for (c). — **LOW**
- [ ] **The "read it whole" wording is wrong in every locale — Tiago, 2026-09-09:
      *"'Entera' sounds horrible."*** ES on Echoes is already `leer más`
      (`5ba19c60`), which leaves the family inconsistent *and* leaves the
      disliked phrasing live in three other places: `notice.horoscope.read-whole`
      in EN (`read it whole`), CA (`llegir-la sencera`) and PT-BR (`ler inteira`),
      plus **ES's own `journey.special.seam.hint.open.memory`** (`toca para leerla
      entera`) and its three siblings on the Journey seam. Decide whether the
      *more* register replaces the *whole* register everywhere, then re-author
      per locale through the translator agents — **never translate `leer más`
      outward**, since each language's plain form differs. ⚠️ Do not
      find-and-replace the phrase: the Journey seam hint is a different surface
      with its own `toca para` construction. Note the key name stays
      `read-whole` either way — a key names its slot, not its sentence.
      → `translator-*` per locale. — **LOW**
- [ ] **`FooterApron` is correct only by matching a colour — the same class as the
      settings-glyph bug, not yet biting.** Found during the 2026-09-09 sweep that
      fixed `ChromeGlyph`'s fake knockout. The apron is an opaque `View` whose job
      *is* to occlude scrolled content, so a real knockout is not available to it.
      It is currently right because every caller sits at the **bottom** of its
      surface, where both gradients have already resolved to the colour it paints
      (`AtmosphereBackground` at `location 1`, `onboarding-atmosphere` at `0.65`) —
      `closing-surface.tsx:29` passes `colors.background.base`, onboarding passes
      `th.canvas`. **It goes wrong the moment an apron is asked for at the top of a
      surface, or a gradient's end colour changes.** The fix, if it ever bites, is a
      gradient-to-transparent apron, which is a design decision rather than a
      correctness one. Filed so the next person to move an apron knows the
      constraint exists. → `designer` + `tides-fullstack`. — **LOW**

## G1's ≤2-line whisper contract is already broken by the noticing recap (found 2026-09-10)

- [ ] **`notice.noticing.recap.*` runs past the whisper's two-line contract on its own**, with
      nothing to do with patterns. Measured against the shipped Cormorant italic light at
      `hazeBody`, on the finding's measure (320dp − 2×24): **three lines at ordinary reading
      size, five at the row's 160% ceiling** (`noticing.recap.varied-range :: ca`), with a
      median of three. G1 asks the masthead's second line for **≤ 2**. Found while moving the
      pattern finding out of that slot onto its own plate — that change neither caused this nor
      fixed it, and it was left alone deliberately rather than absorbed into an unrelated
      diff. The recap is the only remaining finding source that exceeds the contract; the
      `pressure.turn.*` fallback maxes at three and the week dateline is one line. The fix is
      either a shorter recap in four locales or an amendment to G1 — a copy or contract
      decision, not an engineering one. → `designer` for the contract, then
      `tides-psychologist` + the three translators if the copy gives. — **LOW**
- [ ] Essays on You: give the essay cards (e.g. "Nowhere in particular") their own category on the You page, the way the new awareness cards got theirs — today they sit loose under the birth-chart card. Design later → `designer`. — **MED**
- [x] (Folded into awareness Slice 4b, 2026-10-18: redrawn on canvas v30, built in 4b.) "What Tides has noticed" (impressions page, mockups B2–B5): replace the flat list with a hero mark for impressions taking part of the screen like the natal chart on You, plus a short line on what the section means; each impression on its own EcoCard; tapping one opens a modal with the impression and its "Sounds like me" / "Not really" actions (and the undo / set-aside states). Design → `designer`. — **MED**
- [ ] Daily reading: the closing moon line ("The moon is waxing…", "The waning crescent moon…") recurs 3–9 times per 45 readings in both arms of the awareness repetition run (`.claude/qa-reports/awareness-reading-repetition-2026-10.md`), independent of the awareness clause. This is the visible repetition Tellself users complain about (competitive backlog #3). Prompt text only, no AI-cost change → `tides-psychologist` for the next daily-prompt pass. — **MED**

## Hito 3A: pattern DayDots (2026-10-29)

- [ ] **R4 — unsupported detector splits:** continuous Spearman findings (`warmth`, `pressure`, `humidity`, `cloud`, `wind`, `rain`, `bright`, `pressure-fall`, `rain-lead`) and circular `moon-phase` findings have no tested categorical membership. They ship unchanged prose without `contextJson.dayEvidence`. Never introduce a threshold, alter the frozen manifest, or re-evaluate merely to draw dots. Categorical `daylight`, `weather-kind`, `moon-sign` and `natal-moon` use the association detector's exact sampled day refs and original row assignments, including thin-cell exclusions. Historical rows keep prose alone until ordinary evaluation.
