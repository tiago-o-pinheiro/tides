---
tags: [product, design, decision]
---

# Tides+ Monetization

Tides+ is the paid tier. Originally deferred to [[Not in v1|v1.5]]; pulled forward as the post-launch monetization build (branch `claude/tides-plus-revenuecat`, RevenueCat). This note is the product/design synthesis; the wire + gate mechanics live in [[Insights & Tiers#Entitlement unified on isPremium + Tides+ billing (2026-07-05)|Insights & Tiers]] and the mobile layer in [[Mobile App#Premium entitlement — RevenueCat (Phase 3, 2026-07-05)|Mobile App]].

## Switched off while Tides is small (Tiago, 2026-09-03) — everything below is dormant, not repealed
Per the direction decided 2026-09-03 (`.claude/design/direction-memo-2026-09-03.md`): at ~7 users Tides+ is friction in the first-run experience, not revenue, so **every user gets everything, free**, until the reactivation trigger — **500 monthly active users or 2027-03-01, whichever comes first, new installs only** (`direction-implementation-plan-2026-09-03.md` §A.8). It is a **flag, never a removal**; the Conversion mission and the paywall-stanza rule govern again, unchanged, on reactivation.

**Built 2026-09-03** on `claude/tides-plus-free-while-small`. `TIDES_PLUS_PAYWALL_ENABLED=false` alone **grants nothing** — it hides the paywall, the settings section and RevenueCat, but `effectiveIsPremium` still derives free, which would leave everyone on the free tier with the depth dark. So "off" is that flag **plus** `TIDES_PLUS_FREE_WHILE_SMALL` read inside `effectiveIsPremium`, which reaches every server gate and the `isPremium` boolean shipped 1.0.0 clients already read. The veils, glimpses and invitations go dark through their existing `!isPremium` gates with **no client change**. Two things the single-function change did *not* reach, both fixed in the same branch: the day-0 trial welcome fired on `isTrialOnly` alone and would have welcomed every new user into a trial of nothing (now gated on `paywallEnabled`, like the ending modal); and `weekly-sweep.ts`'s `loadPage` re-wrote the entitlement rule as a **Prisma filter**, so free users were never swept — a new sign-up would have received the weekly letter for its dormant fourteen-day `trialEndsAt` and then silently stopped. **The lesson: a flag inside a derive-on-read function reaches every reader of that function and nothing else — grep for the rule written a second time before trusting it.**

### The 2026-09-04 audit — four more places the flag did not reach

A full sweep of every Tides+ surface (branch `claude/echoes-phase-5`). **Settings was already clean**
— `settings-section-list.tsx:46` filters the `tides-plus` section on `!paywallEnabled`, and the
legacy wheel does the same; no subscription state survives in Account or Session. Four paths were not.

1. **RevenueCat initialised at boot regardless of the flag.** `auth-bootstrap.ts` called
   `configureRevenueCat` unconditionally on every launch and after every `/me`, while
   `PremiumProvider` correctly gated its own configure. So line 91 of this note, and
   `direction-implementation-plan-2026-09-03.md` §A.6 — *"with the paywall off the RevenueCat SDK
   never initialises, so the collection is zero"* — were **false**, and the **Play Data Safety**
   reasoning leans on that sentence. Now gated; the claim is true as of `d16e251e`.
2. **The trial-ending modal was handed the ungated opener.** `authed-app.tsx` computed
   `openPaywall = paywallEnabled ? … : undefined` one line above and then passed raw
   `handleOpenPaywall` to the modal.
3. **A cold-boot stale-cache race.** `bootstrapAuth` sets the authed user from SecureStore
   synchronously and does not await `hydrateProfile`; `criticalHydrationDone` never waits on `/me`.
   A device cached before the flip carried `paywallEnabled: true` into first render. `AuthState`
   now carries **`profileFresh`**, set only on a server-confirmed `/me` or a fresh sign-in, and
   `paywallEnabled` requires it — **failing closed**, which is also the correct direction on
   reactivation (a stale cache then shows the paywall one launch late, never one launch early).
4. **`weekly-sweep`'s filter omitted `foundingMember`.** The **third** copy of the entitlement rule
   written as a Prisma `where` instead of calling `effectiveIsPremium`. Dormant today; on
   reactivation day every founding member with a lapsed trial would have dropped out of the weekly
   letter while the shared predicate still called them premium. The duplication itself is left in
   place deliberately — collapsing it is a refactor, not a fix.

**No entitlement degradation found.** All fifteen entitlement sites resolve through `effectiveIsPremium`.
As of 2026-09-10, natal-data `half` / `minimal` tiers are retired. `mindsetTierFor`'s `'half'`
remains intentionally: it controls non-astrological AI prompt depth/entitlement and is not a natal-chart precision tier.
The server suite now pins the flag (see [[Known Issues & Fixes]]) and covers the flag-ON path, which
nothing did before — nobody was testing that a user told everything is free actually gets full depth.

**Still outside the app, and still open:** the public site sold Tides+ until `7252ad44` gated it
(`TIDES_PLUS_MARKETING_ENABLED`, default false); the **store descriptions and review notes** still
advertise €6,99/€49 and tell Apple the paywall is reachable at *"Today > the avatar > Tides+"*, a path
that no longer exists. The two ops questions this note carried as open are **answered as of
2026-09-06** — the Railway flags were not set until that day, and no real subscriber has ever
existed. See *Set on Railway, and nobody ever paid* at the foot of this note.

The grandfather promise is a **`foundingMember` column, never `isPremium`** (the RevenueCat webhook flips `isPremium` to `false` on `EXPIRATION`, so a founding member who later subscribed and lapsed would lose the promise through a path nobody would check). It is never migrated; reactivation sets it in one statement against `createdAt < <cutover>`, **run before the flags flip**. It is deliberately **not** on any wire response — nothing client-side reads it.

Cost with `OPENAI_MODEL_PREMIUM` unset (everything on `gpt-4o-mini`; since 2026-10-19 the model is chosen per effort — `AI_MODEL_*`, see [[Server#AI reflections (Tier 1)|Server]] — and `OPENAI_MODEL_PREMIUM` feeds only the deep surfaces; prod was in fact on `gpt-4.1-mini` via `OPENAI_MODEL` before that, and since 2026-10-19 runs deep — weekly reflection, horoscope, natal story — on `gpt-4.1`, so these figures are a floor): ≈1–3 EUR/month at 100 users, ≈10–30 at 1,000. Ops: confirm that variable is unset on Railway before flipping, or every user is billed at the premium model. **Legal answered clean (2026-09-03):** the Terms and Privacy Policy read conditionally throughout, the trial and auto-renew strings are unreachable rather than false, and `LEGAL_NOTICE_VERSION` stays `privacy:1.7|terms:1.4` — no bump. **Store copy is the open blocker:** the four locale descriptions still invite a purchase that the build cannot reach, an Apple 2.3.1 metadata risk, and the public line *free and complete while Tides is small* must never be paired with "forever" or "always" (TRLGDCU Art. 61 makes a promotional claim a contract term, and `foundingMember` is real in the code but absent from the Terms). Detail: [[Legal & Privacy]].

## The mission (Tiago, 2026-07-05 — now in `CLAUDE.md`)
Conversion is a **heavy-weight** factor in every product/design/engineering decision — weighed *alongside, never above* the promise of a genuinely free, functional app. **Gate depth, never access.** Convert through **curiosity, not walls**: premium depth is present but quiet; a free user should *sense there is more* without being told "you can't." A paywall that violates the [[Philosophy — Three Pillars|Three Pillars]] is a worse business decision than no paywall.

## Cost-aware conversion rules (Tiago, 2026-07-12 — locked in `CLAUDE.md`)
Two rules added after the conversion-strategy review of PR #26:
- **The free tier never triggers per-user AI spend.** Free retention/conversion mechanics must be zero-marginal-cost — canned, deterministic, or client-side (`.claude/design/light-layer-spec.md` is the reference pattern). OpenAI calls are reserved for paying/trialing users; turning on any glimpse-style reveal of AI content to free users needs Tiago's explicit cost sign-off first. The free tier's retention engine is the "how am I doing" pattern loop ([[Pattern Detection (v1.5)|pattern detection]] + its light layer), not astrology depth.
- **The paywall statement stays current.** The paywall carries a short felt stanza naming each premium depth; any PR that adds/removes/materially changes a Tides+-gated feature must update that stanza in all four languages in the same PR.

## The free floor (never gated, never degraded, never nagged)
The core loop — mood + reflection + weather + moon phase — plus all four languages, data export, and account deletion. Free astrology = the collective sky ([[Insights & Tiers|`free` tier]]: 4 collective families at `minimal`, natal families suppressed). The personal lens in free is the user's own daily AI reflection, not the astrology.

## Pricing (locked Phase 0, 2026-07-05)
- `tides_plus_monthly` **€6.99** · `tides_plus_yearly` **€49** · one entitlement `tides_plus`.
- ~~**15-day free trial** — a store-level introductory offer~~ **Superseded 2026-07-14** by the server-granted 14-day trial below; the store intro offer is to be **removed** in Play Console + RevenueCat (Tiago ops task) so the funnel has one free period, not two stacked ones. The paywall's trial branches stay in code and degrade gracefully to the plain "Begin" CTA once the offer is gone (unknown/ineligible → plain, never promise an unverified trial).
  - **Closed 2026-08-11, permanently, on both stores.** Preparing the App Store submission established two things. First, the offer **never existed on Google Play at all** — `showTrial = trialEligibility === 'eligible'` (`use-paywall.ts:59`) reads the store's offer, so the five `paywall.*` trial strings have always been unreachable. Second, Apple's introductory-offer durations are a **fixed enum** (3 days / 1 week / 2 weeks / 1 month / 2 / 3 / 6 months / 1 year), so the "15 days" those strings carried matched no configuration the App Store can produce — a Guideline 3.1.2 exposure the moment an offer were created. Tiago's call: **create no store introductory offer on either platform.** One trial mechanism (the server-granted 14 days), never two stacked. `STEPS_PENDING_FROM_TIAGO.md` §1's original "add an introductory offer: 15 days free" instruction is now explicitly reversed in place, with the stacking reason, so it is not restored by someone following the runbook.
  - The copy was corrected anyway (`3a90303f`) so the dormant strings are right if an offer is ever created — see [[App Store & iOS]] for why `quince días` / `quinze dies` were never literally fifteen.
- **Lifetime + one-time "Tú" purchase — deferred.** Two subscriptions only at launch.

## The granted trial (Tiago decision, 2026-07-14 — branch `feat/tides-plus-granted-trial`)
Every **new** account gets Tides+ free for its first **14 days** — server-granted at signup, no card, no payment, no store involvement. Mechanics:
- `User.trialEndsAt` (nullable, additive) set **only** on `tx.user.create` in google-sign-in (`TRIAL_DAYS = 14`, `services/tides-plus/config.ts`). Existing rows stay `NULL` — no accidental backfill.
- **Derive-on-read, no cron:** `effectiveIsPremium(user) = freeWhileSmall() || isPremium || foundingMember || trialEndsAt > now` (`services/tides-plus/effective-premium.ts`, `PREMIUM_SELECT` guards select-drift; the first two terms were added 2026-09-03 — see the dormancy note above). Every server gate (insight cadence/tier, pattern card, glimpse, dispatchers) reads the effective flag; the RevenueCat webhook remains the **only writer** of the `isPremium` column. Expiry is passive — the first read after `trialEndsAt` derives free. O(1) per request; no expiry spike at any user count.
- **Wire contract:** `/me.isPremium` *is* the effective flag (shipped clients get correct trial behavior with zero changes); additive `trialEndsAt: string|null` is the client's trial signal. Nothing removed or narrowed.
- **Client:** `usePremium()` exposes `isTrialOnly` + `hasStoreEntitlement`; `tidesPlusRoute(isPremium, isTrialOnly)` sends trial-only users to the **paywall** (no store subscription to manage); Settings sublabel shows `you.tidesplus.trial` ("Yours for now") instead of "Active"; the delete-account subscription notice keys off the real store entitlement. All upsell surfaces (invites, previews, glimpse) disappear during the trial because they key off effective `isPremium`.
- **Announcement (reworked 2026-07-15, redesigned same day):** the onboarding `TidesPlusTrial` screen was retired; the trial is now announced by `TrialWelcomeModal` — a **one-time transparent blur modal over Today** right after onboarding (reflection-modal presentation, all four dismissal paths — backdrop tap, content tap, drag-down, explicit CTA — mark a show-once secure-store flag; gated on `usePremium().isTrialOnly`). Closes with the honest line that after fourteen days Tides+ means subscribing while `${appName}` stays whole and free — a gift being named, no skip pressure, no price, **no countdown**.
  - **Redesign (round 2, same day):** the shipped v1 read as "a left-aligned paragraph dumped in a mostly-empty dark screen" (Tiago's on-device call). Rebuilt centered, with a breathing line-art crescent glyph (sage stroke `TrialCrescentGlyph` — outer disc + elliptical terminator arc, final geometry supplied by Tiago directly; radial-gradient glow halo) above the title, and the three trial depths (weekly sky via natal chart / gathered reflection / patterns over time) as standalone sage-dot-separated sentences instead of one comma-joined run-on. The close action became a new bordered, transparent-fill pill (`TrialContinueButton`) — deliberately *not* the paywall's filled-sage register, to keep that register singular to the one real purchase-commit gesture in the app. Keys `today.trial-welcome.opening/depth-sky/depth-reflection/depth-patterns` (replacing the old single `.body` key) psychologist-authored ×4 locales, each depth now a complete standalone sentence. Spec `.claude/design/trial-welcome-modal-redesign-spec.md` (supersedes the layout/CTA sections of the original `trial-welcome-modal-spec.md`).
  - **Bugfix (same day):** the show-once flag was device-scoped and never cleared on sign-out/account deletion — once shown for any account on a device, it silently blocked the modal for every subsequent account on that device. `resetTrialWelcomeFlag()` now runs in both teardown paths in `settings-wheel.view.tsx`.
- **Client gates read `usePremium()`, not `user.isPremium` (2026-08-07; Tú portion retired 2026-09-15).** Journey's weekly reflection reads `usePremium()`, which unions the store entitlement with the server flag. The Tú natal story previously shared that gate, but current clients no longer request or render it; its server route is retained only for older-client compatibility.
- **No end-of-trial message, no countdown UI anywhere** — the "no countdown trial" principle holds for UI; the trial ends as a quiet return to the free shape (existing premium-flip cache invalidation handles it).
- AI spend during trial is sanctioned (trialing users are in the "paying or trialing" allowance).
- Stanza unchanged — the trial gates no new depth. Old-client cosmetic edge (first 14 days only): Tides+ settings row routes to an empty store-manage page and the delete-notice shows needlessly; accepted.

## The paywall — "the threshold" (spec: `.claude/design/paywall-spec.md`)
Editorial-quiet. The felt promise in Cormorant; the two plans below it. **Yearly pre-selected**, honest "≈ €X a month" equivalence derived from the real per-storefront price (`pricePerMonthString`, interpolated `${price}`; the line is omitted when the store can't derive it — never a hardcoded amount; fixed 2026-07-06). Trial-framed CTA (*"Begin — free for 14 days"* since `3a90303f`; **dormant** — with no store offer on either platform the CTA renders `paywall.cta.plain`), never price-shouting. Four states: idle / loading (BreathingDot) / success (calm haze + fade-dismiss, no "Welcome to Premium!") / inline soft error (user-cancel = silent no-op). **No countdown, no urgency, no gold, no save-badge, no red/green.** DM Sans for price/CTA/restore/legal; Cormorant for the felt lines ([[Typography]] role discipline).

**Revised 2026-07-12** (on-device iteration, spec §19–§44): the original "no pricing cards / no boxes, sage underline-above stroke" mechanic is **superseded**. A real on-device pass surfaced a dead-space layout bug (the commit well sat outside the ScrollView with a `flexGrow` spacer, orphaning the CTA far below the pricing) — fixed by folding the commit well into the scroll content. Then, on Tiago's explicit direction, the plan rows were rebuilt as **bordered cards with radio-button selection** (sage border + filled dot when selected, hairline border + empty dot otherwise) — a **deliberate, founder-approved exception** to Pillar II's "separation by breathing room, never by borders" default, scoped to this one screen; the designer agent first proposed keeping the border-free sage-stroke mechanic and was explicitly overridden. A live-computed savings-% (never hardcoded, derived from real `pricePerYear`/`price`) now sits in the monthly-equivalence subline, and each plan carries a short honesty-framed caption ("Una vez al mes, decides cuándo parar" / "Decides una vez al año — y no vuelves a pensarlo") rather than a sales pitch — natively authored in all four languages, not translated. A hairline divider (also a Pillar-II exception) now separates the auto-renewal disclaimer from the Terms/Privacy links.

**The felt stanza (added 2026-07-12; amended 2026-09-15):** the active astrology-on list no longer includes `paywall.stanza.3`, because its promise of a Tú natal story was retired from the current client. The remaining lines name the personalized horoscope, weekly reflection, advanced pattern reflection, and memory depth. The retired `.3` key is also absent from the current translation contract; older installed clients carry their own bundled copy. This stanza **is** the paywall statement the CLAUDE.md rule keeps current.

**Fifth line added 2026-08-19 — the four-line ceiling is retired by measurement, not vibe.** When [[Memory Foundation|user memory]] became a named Tides+ depth, the designer evaluated consolidation vs. a fifth line against real Cormorant advance-width metrics at a 391dp viewport: the paywall is a ScrollView (compression, not height, is the constraint), the stanza grows into already-scrolled space, and the four-line fallback demoted memory to a subordinate clause of patterns for a ~50dp saving the surface didn't need. Verdict: `paywall.stanza.5` ("What you carry, without having to say it again." ×4, each locale measured ≤337dp against a 343dp measure so no line wraps into an orphan), `stanza.gap` widened 8→12 so five sentences read as five namings, motion untouched (one group fade, per-line stagger explicitly rejected). Full record: `.claude/design/memory-vocabularies.md` §5. Any future edit to these strings re-measures against the ≤330dp budget.

**Entry points:** a quiet "Tides+" whisper top-right of the [[Screens|Notice]] title row **and of the Journey (Viaje) title row (added 2026-07-12, Tiago request — identical QuietAction/gating mirror)** (Cormorant italic, `text.secondary` — deliberately *not* sage, which is the sky's voice — **absent when subscribed**), and a first-positioned settings-wheel "Tides+" section (additive `SettingsLinkItem`, `route:'paywall'`; subscribers see "Active" → OS-manage; **granted-trial users see "Yours for now" → paywall**, 2026-07-14).

## The glimpse / atisbo (Phase 5 — the conversion engine, built 2026-07-05)
**Built:** reusable mechanism wired end-to-end on the **horoscope hero**; weekly Gestalt + [[Screens|Tú]] reachable through the same surface-agnostic endpoint/hook but their transient-content path is stubbed (server returns `eligible:false`) — a correct, tested slice. Server-owned cadence behind **`TIDES_PLUS_GLIMPSE_ENABLED` (default OFF, ships dark)**: ineligible when off / premium / a `GlimpseEvent` for `(user,surface)` exists within 6 days; horoscope additionally requires **natal depth** (`contextJson.natalTarget`) so a glimpse ties to a real astrological moment, never app-opens. Additive `GlimpseEvent` table; `≤1 per session` client-side. **Cache-safety:** `computeTransient` renders full-tier content for a free user's glimpse **without persisting** (no `deleteMany`/`create`/`findActiveSince`; in-memory `glimpse:` rows through `encodeInsight`), so the [[Insights & Tiers#Cache|tier-keyed day-cache]] is untouched — proven by test. Remaining: translators for `paywall.glimpse.note`/`.cta`, and the weekly/Tú transient paths.

Silent lock = **absence, not obstruction**: no lock glyphs, no blur-walls, no "read more" — the free layer is complete, the premium layer simply isn't there ("that was lovely," never "I hit a wall"). Occasionally a free user gets the **entire** premium surface ungated; a soft Tides+ note (Cormorant italic, `sage.ink`) settles in **only after** the read finishes, with one `QuietAction` to the paywall — never mid-paragraph, never a pill. Cadence: **~1 per surface-type per 5–7 days**, ≤1 per session, tied to real astrological moments (never app-open counts), **server-flag controlled** so it can be dialed to zero. Active gated surfaces are the horoscope hero and weekly Gestalt; the Tú natal-story slot is retired in current clients.

## Honest invitation cards (Tiago override, 2026-07-12 — supersedes "absence" on two surfaces)
Strategy pivot after the conversion review: the glimpse stays **dark by default** (it serves AI content to free users — violates the new *free tier never triggers per-user AI spend* rule without explicit cost sign-off), and pure absence seeds no curiosity. Tiago sanctioned previews; a market teardown (Chani/Calm/Finch vs Nebula/The Pattern/Reflectly) killed blur-walls and faked-content veils (the psychologist flagged the canned fading "breath" as near-bait; Tiago chose the honest side). What ships: **`TidesPlusInviteCard`** in the Eco hero slot and **`WeeklyInviteFace`** as Journey carousel page 0 (sharing the seam with the anniversary face) — SeamFrame → felt title ("The sky, read through you." / "Your week, woven together.") → ONE fully-legible invitation line in `softMessage` (deliberately *not* `oracleBody`, which is a premium tell) naming Tides+ plainly ("The same sky moves differently over every chart. Tides+ reads this week's over yours.") → one `QuietAction` (Eco sage / Journey secondary — SeamDots own Journey's sage anchor) → paywall. No dates, no eyebrow, no ‧‧‧ mark, no fade, zero AI/server cost (canned, all four languages). Gating: `!isPremium && paywallEnabled`, plus `heroProps === null && !glimpse.active` (Eco) and `weekly === null && hasEntries` (Journey). Precedence: real premium > active glimpse > invite. Spec: `.claude/design/veiled-preview-spec.md` §14; copy: `light-layer-copy.md`.

## Build status (2026-07-05)
- ✅ **Phase 0** decisions + mission · ✅ **Phase 1** store/RevenueCat checklist (`docs/post-launch/tides-plus-phase1-store-setup.md`) · ✅ **Phase 2** billing webhook + gate unify · ✅ **Phase 3** mobile SDK + `usePremium()` · ✅ **Phase 4a** paywall spec · ✅ **Phase 4b** paywall UI + entry points · ✅ **Phase 5** glimpse (horoscope hero; weekly/Tú stubbed).
- ✅ Native ES/CA/PT-BR paywall + glimpse copy (translators, 2026-07-05) · ✅ per-storefront monthly-equivalence (2026-07-06).
- ✅ Legal footer (tides-legal re-authored `paywall.legal.footer`, natively carried to ES/CA/PT-BR, 2026-07-06): auto-renewal at shown price + store-settings cancellation route + trial no-charge conditional; "cancel anytime" retired as legally insufficient.
- 🔴 **Legal blockers before Tides+ ships** (tides-legal findings 2026-07-06, drafts pending lawyer review): (1) `.claude/legal/terms.md` has **no subscription clauses** (Tides+, trial, renewal, EU 14-day withdrawal via store) — the paywall's Terms link points at a contract that doesn't cover the purchase; (2) **RevenueCat is an undisclosed sub-processor** in `.claude/legal/privacy.md` + the Play **Data Safety form** needs the purchase-history data type.
- 🔴 **The subscription clauses now exist and describe a mechanism that does not (found 2026-08-11, `terms.md` v1.1.1, unfixed).** Blocker (1) above was closed by writing §3-bis, but §3-bis.4 states both plans begin with a **15-day free trial "offered as a store introductory offer"**, "one per person per store account, **enforced by Apple / Google**", with the App Store's "cancel at least 24 hours before" rule. There is no store offer on either platform and there will not be one (see the trial section above), so the clause attributes the trial to a party that is not granting it.
  - **The consequential part is §3-bis.6's withdrawal-right reasoning:** *"Because the trial (15 days) is longer than the withdrawal window (14 days), the entire withdrawal period falls inside the free trial… no payment has been taken and there is nothing to refund."* With no store trial that premise is false — a new subscriber **pays immediately**, so the statutory 14-day window runs against a paid subscription and a proportionally-reduced refund can be due under Art. 14(3) CRD (the document's own "without a trial" branch is the one that actually governs). **The contract currently tells users they have no refund claim in a case where they may have one** — understating a consumer right, which is the wrong direction to be wrong in.
  - Also an App Review **3.1.2** exposure: reviewers read the Terms URL against the paywall, and since `3a90303f` the two disagree about whether a trial exists at all.
  - Fix is a substantive **v1.2** (§3-bis.4, §3-bis.6, and the "In short" bullet ~line 22), needs Tiago's sign-off and joins the DP-lawyer gate. Must land before the iOS submission. The accurate description is also the more generous one: a 14-day trial Tides grants server-side *before* any subscription, a subscription that starts paid, and a full 14-day withdrawal right on it.
- ✅ Footer overflow absorbed (designer, 2026-07-06): the legal footer measures **4–6 lines** in ES/CA/PT-BR and was clipping off 640pt viewports — the reading column (promise → trial → plans) now scrolls (`bounces` off) while the commit well + legal footer stay bottom-anchored on-screen; fine print capped at the established `maxFontSizeMultiplier` 1.6; spec §11's 2-line cap superseded per its own legal-overrides-register rule. On-device checks for Tiago: ES/CA on ~360×800 must not scroll; max font scale must hold the ceiling. Parked follow-up: left-align the paragraph if centered fine print reads restless.
- ✅ Legal blockers resolved as drafts-pending-lawyer (2026-07-06): terms.md v0.2 §3-bis subscription section + privacy.md v0.2 §3.11/§6.6 RevenueCat disclosure + Data Safety form flips (Purchase history/App interactions → Yes) + Play click-through checklist (`docs/post-launch/tides-plus-data-safety-checklist.md`). Detail in [[Legal & Privacy]].
- ✅ Delete-account warning (2026-07-06): premium/trial users see "deletion ≠ cancellation" on the delete confirmation (`useDeleteSubscriptionNotice`), with a sage `QuietAction` → `openManageSubscriptions()`; free users unchanged; copy native in all four languages.
- ✅ **Phase 6 QA sweep ran 2026-07-06** (4 agents; reports in `.claude/qa-reports/tides-plus-*2026-07-06*`): tier substance, sage/motion discipline, and translations all clean. **2 blockers found**: (1) the glimpse mechanic was dead in the client — `use-glimpse`'s session latch collapsed the reveal ~2.6s after `markShown` and the Tides+ note could never render (fails closed, but inert + burns cooldown); (2) `eas.json` committed empty `EXPO_PUBLIC_REVENUECAT_*` literals that override EAS env → inert paywall in any store build. Plus ~14 should-fixes (TRANSFER webhook rejection = cross-account entitlement leak; no out-of-order webhook guard; stale trial-era premium served on compute-silent days; restore dead-end; offerings never refetched; trial CTA without eligibility check; calques; stale allowlists).
- ✅ Wave-1 fixes landed 2026-07-06: designer style pass (per-role font ceilings, tokenized spacing, legal-link hitSlops, reduce-motion dot, delete-leaf manage link → DM Sans `TextLink`) + paywall-spec **§15–18 rulings** (glimpse-note settle trigger, restore acknowledgment, empty-offerings state, non-trial CTA — unknown eligibility defaults to plain, never promise an unverified trial) + CA/PT-BR store-error calques + **astrologer ruling**: glimpse reveals seed the same 14-day cooldown ledger (additive `shownItemsJson`; free tier provably unstarved). Decision (Tiago-delegated): "Tides+" stays a literal product name, not `${appName}`.
- ✅ Wave-1 server fixes landed (`a2f0426`): TRANSFER handling, out-of-order guard, `getOne` tier filter, glimpse provisional recording, eas.json env keys — detail in [[Insights & Tiers#Entitlement unified on isPremium + Tides+ billing (2026-07-05)|Insights & Tiers]].
- ✅ **Wave 2 landed** (`2c9d4be`, 2026-07-06): glimpse client rebuilt — the mount's reveal never collapses (latch captured per-mount; `markShown` can't retract it) and the Tides+ note settles via the spec §15 end-of-content trigger (`use-content-end-in-view` arms a one-shot 2600ms timer; card-expand re-arms; regression test pins the original collapse). Glimpse reveals now seed the 14-day cooldown ledger (additive `GlimpseEvent.shownItemsJson`, migration `20260706120000`; record-shown accepts optional items and updates the wave-1 provisional row in place; `gatherActive` unions the tuples; never persisted to `Insight`). Spec §16–18 implemented: restore acknowledgment (haze / quiet none-found line / store error, one message slot), offerings refetch on paywall open + empty-state with retry, trial-eligibility-gated CTA (Android reads the purchasable option's pricing phases since the SDK's eligibility API is iOS-only; **unknown → plain, never promise an unverified trial**), and insights invalidation on entitlement flip (post-purchase Eco upgrades without manual refresh).
- ✅ Wave-2 strings closed (`8a8036f`, 2026-07-06): tides-legal **confirmed `paywall.legal.footer.plain` as-is** (the immediate-charge disclosure legally attaches to the store purchase sheet under CRD Art. 8(2); the trial sentence is *correctly absent*); all 6 keys nativized in ES/CA/PT-BR (restore haze pivots *ahora/ara/agora* → *ya/ja/já* against the purchase haze); temporary allowlist removed, divergence gates clean.
- ✅ **2026-07-12 (invite-card wave):** honest invitation cards implemented + verified on-device (`TidesPlusInviteCard` Eco hero slot, `WeeklyInviteFace` Journey carousel page 0; 10-case gating spec; 284 mobile tests green) and the **mindset house-depth entitlement leak** fixed the same afternoon (qa-astro audit; `mindsetTierFor` now requires `isPremium` for full tier — see [[Insights & Tiers]]).
- ✅ **2026-07-12 (conversion-review wave):** paywall felt stanza implemented (`paywall.stanza.1/2/3`, one-group fade at delay 160 between trial and packages) + the free **Journey light layer** shipped (client-side selector + `JourneyLightReflection`, 18 keys + long-weekday keys ×4 locales, 24 selector tests; architecture in [[Mobile App]]) — the zero-AI-cost free-tier retention hook that replaces glimpse-first conversion. Typecheck 13 pkgs + 274 mobile tests green; on-device check rides the ship-runway checklist.
- **Code-complete.** Remaining before ship: Play Console Data Safety click-through (`tides-plus-data-safety-checklist.md`) · lawyer review of terms/privacy v0.2 drafts · deploy note: migrations `20260706090000` + `20260706120000` run on prod before/with server deploy · weekly/Tú glimpse transient paths (post-launch) · flip `TIDES_PLUS_PAYWALL_ENABLED` on Railway when ready for real users.
- Ships only on a **fresh EAS build** (native module).
- ✅ **Play Console + RevenueCat fully wired (2026-07-12)**: `tides_plus_monthly`/`tides_plus_yearly` created with 15-day free-trial base-plan offers; RevenueCat service-account credentials validated (`revenuecat-service-account@tides-496207`, granted Play Console financial-data + Pub/Sub roles via the RC-provided `credentials.sh` automation — key stored outside the repo at `~/.secrets/tides/`, never committed); entitlement `tides_plus` created with both real Play products attached (superseding an earlier misconfigured `Tides+`-identifier entitlement pointed at Test Store dummy products); offering `default` with `$rc_monthly`/`$rc_annual` packages; Android public SDK key set as `EXPO_PUBLIC_REVENUECAT_ANDROID` on EAS (production + preview); webhook (`/webhooks/revenuecat`) configured with `REVENUECAT_WEBHOOK_AUTH` set on Railway (`tides-mobile` service).
- ✅ **Server-side paywall kill switch added (2026-07-12)**: `TIDES_PLUS_PAYWALL_ENABLED` (**default `true`** — the "default OFF" this note claimed until 2026-09-04 was never true of `config.ts`; it mirrors `TIDES_PLUS_GLIMPSE_ENABLED`'s *shape*, not its default), exposed via `Models.User.paywallEnabled` on `/me`. When off, the RevenueCat SDK is never configured and both entry points (Settings row, Eco header link) are hidden outright rather than disabled — lets a real build reach Play before RevenueCat/Play setup is fully finished, without a broken paywall reaching anyone.
- **That switch now has a sibling, and the pair is the house pattern (2026-09-01).** `QUESTIONS_ENABLED` gates the Phase 7 questionnaire with the same shape file-for-file — server env var, default OFF on any unset/blank/unparseable value, carried to the client as `Models.User.questionsEnabled`, surfaces hidden outright rather than disabled. It was chosen over the `astrologyEnabled` (per-user DB column) shape deliberately: **`astrologyEnabled` is a user preference that happens to hide surfaces; a kill switch is one operator decision for everyone**, and a column would mean a migration plus a per-user write to turn a feature off during an incident. The *data* semantics were taken from `astrologyEnabled` (retain, hide), the *storage* semantics from the paywall. Two differences worth copying if a third switch is ever added: the gate is registered **ahead of `authMiddleware`**, so a dark server refuses before it reads a token or touches the database and **a route added later is dark by omission**; and it refuses **404, not 403**, because `sync-manager.ts` classifies 403 as *transient* — a queued response refused with 403 would retry against a dark server forever, while 404 falls through to permanent and is dropped. See [[Onboarding Flow]] and [[Legal & Privacy]] (**L35**).
- ✅ **Local on-device build/test loop established (2026-07-12)**: `expo run:android` (native local build, skips the EAS queue) + `adb reverse` against the Dockerized local server, bumping the local `android/app/build.gradle` versionCode manually per install to avoid downgrade-blocked reinstalls (preserves login/onboarding state — no `adb uninstall`/`pm clear`). Confirmed on real hardware: with the flag on and a build carrying the real RevenueCat key, tapping "Empezar" correctly reaches the real Google Play Billing dialog and fails **only** at Play's sideload-signing check ("esta versión de la aplicación no está configurada para facturar") — proving the RevenueCat/Play wiring is correct up to the one boundary only a Play-delivered internal-testing build can cross.

## The webhook's ordering guard was check-then-act (2026-08-07)
`applyEntitlementFlip` read "is there an already-processed flip newer than this one?" and then wrote `isPremium` plus the audit row — with no transaction and no lock between the two. Two concurrent deliveries for the same user (a near-simultaneous EXPIRATION and RENEWAL, exactly what a plan change produces) could both see nothing newer before either committed, letting **arrival order rather than `eventAt` decide entitlement**. The wave-1 out-of-order guard added in 2026-07-06 closed the sequential case only; the concurrent one stayed open.

The check and both writes now share a transaction that takes the user row (`SELECT … FOR UPDATE`) first, so the second delivery waits and re-evaluates supersession against what the first committed. Idempotency is unchanged — a replayed `eventId` is still a no-op. This matters because the webhook is the **only** writer of the `isPremium` column: getting it wrong either bills someone for nothing or gives the tier away.

## The trial gets an ending (2026-08-08)

`TrialWelcomeModal` marked the beginning and nothing marked the end — *"no end-of-trial message, no countdown UI anywhere"* was a documented lock, so the trial simply expired in silence. Against the benchmark that **89.4% of trial starts happen on install day**, that was the largest monetisation hole in the product.

**What settled it was a shipped precedent, not an argument.** `GlimpseNote` has been saying *"This was Tides+. There is more of the sky like this, when you're ready"* since July, every time the glimpse mechanism recedes. So the lock cannot mean *never acknowledge premium content receding* — the app already does. It means **no dedicated interruptive ceremony**: no push, no modal, no banner, no countdown. A sentence on a surface the user opened on their own schedule is the first category.

So: **one sentence on the first invitation card after the trial lapses, then never again.** Account-level, one shared show-once flag across both surfaces (Eco hero and Journey weekly), marked on render. Never says "trial", "expired" or "ended"; carries no price or plan detail.

> [!important] The echo is reuse, not translation — and that is load-bearing
> The note's mechanism is that it repeats **"whole and free"** verbatim from the day-0 modal and the Settings whisper, so the promise is *recognised* rather than newly claimed. The question was whether that survives four languages. It turns out not to need translating at all: *entero y gratuito* / *sencer i gratuït* / *inteiro e gratuito* are **already shipping** inside `today.trial-welcome.after`. Reusing those exact strings is the only version of a cross-surface echo that can be trusted to match — a near-miss re-translation would make the note read as a *new* claim, which is exactly the loss-framing the design was built to avoid. Generalisable: **when copy's job is recognition, reuse the shipped words; do not re-author them per surface.**

**The loss-framing objection was argued down, not accepted.** An unexplained diminished card is the *more* likely candidate for reading as "the app broke"; naming the cause and pairing it with whole-and-free forecloses that inference rather than inviting it.

> [!warning] Superseded 2026-09-01 — the note is being **retired**, and the reasoning below is why it was never quite enough
> `CLAUDE.md`'s own rule asks for *"a moment that offers a choice"*. What shipped in August is **a caption, not a moment**, and it offers none — it is a passive line at the top of `TidesPlusInviteCard`, conditional on the user scrolling to a card they may never reach. The August pass was right that the lock forbids *no dedicated interruptive ceremony* rather than *never acknowledge*; it read the lock correctly and then built the smallest thing the lock allowed, which turned out to be smaller than the rule requires.
>
> **The decisive argument for retiring rather than keeping it** is not that it is weak — it is that it is **already a one-shot with the same lifecycle** (`trial-lapse-note-flag.ts` + `useLapseNoteAcknowledgement`). Shipping the new moment beside it puts **two one-time mechanisms in a race for one occasion**. Its content is also a strict subset of the new moment's first two blocks. The residual function — the fact staying *available* rather than *announced* — is carried by Settings → `you.tidesplus.free` (*"Whole and free"*).
>
> 🔴 **The build trap, stated because it breaks the guarantee at the moment it ships:** the new moment **reuses the flag module** and renames only the *exports*. The SecureStore literal `'tides.trialLapseNoteShown'` **stays**. Changing it re-shows the moment to everyone who already saw the old note.
>
> The paragraph below stays as the record of what shipped in August and why. See *The ending becomes a moment* below.

**Shipped 2026-08-08 (`bfe30a5`), then repaired the same day (`2df6f252`) after review found two defects.** `trialLapsed` derived on `usePremium()` as `trialEndsAt != null && !trialActive && !isPremium`; one shared show-once flag (`trial-lapse-note-flag.ts`) across both surfaces. Cleared on **both** teardown paths with a test each; adding the second call broke an unrelated view spec that exercises the real hook — precisely what asserting the call site instead of writing the test would have hidden.

> [!danger] "Shown once" must mean *seen* once, not *built* once
> The first implementation marked the flag whenever the weekly-invite page **existed**. But Journey builds the anniversary/sky-echo page **first**, `activeIndex` starts at 0, and `WeeklyInviteFace` — the only place the note renders — draws only while it is the **active** page. So a lapsed user opening Journey on a day with a memory to surface (likely at fourteen days old) burned the one-shot acknowledgement on a page showing something else entirely. Never swiping meant **never seeing it, on any surface, ever** — the feature silently did nothing, with a green suite.
>
> Fixed by `use-weekly-invite-lapse-commit.ts`, which commits only when the active page *is* the invite and its note is genuinely on screen. **Notice/Eco was checked, not assumed** — its card renders exactly when the invite shows, with no competing page, so it never had this defect.
>
> **Second defect, same feature:** eligibility was read from a non-reactive module variable *during render*, so the first unrelated re-render (insights refetch, glimpse tick, pagination) retracted a sentence the user was still reading. `use-lapse-note-acknowledgement.ts` latches it — `latched || eligible` — pinning the decision for the mount's lifetime. Notice **did** have this one.
>
> Both fixes were proven by breaking them: reverting the visibility guard turned 2 of 3 tests red on the exact assertion; reverting the latch made the note vanish from the tree on re-render. On a branch where two green suites carried untrue explanations the same day, a test that passes either way is worth nothing.

> [!danger] Third defect, found 2026-08-08 by review, fixed in `7584a3ce` — the note called a paying subscriber lapsed
> `trialLapsed` consulted neither `isLoading` nor any settled-SDK signal. `sdkActive` starts `false` and flips only once `getRevenueCatCustomerInfo()` resolves, so during that fetch a **store-subscribed** user whose server flag lagged derived as lapsed. Reaching Eco or Journey inside the window — realistic on a slow network — rendered *"your fourteen days have already passed"* **to a paying customer**, and burned the one-shot flag on the way, so the note could never appear later when it actually fit.
>
> Now gated on `!isLoading`. All three paths that clear it were checked to mean *settled*, not merely *finished*: with no user or the paywall off, `sdkActive` can never change and `isPremium` is the server flag alone; with RevenueCat unavailable no fetch or listener is ever attached; the third is the resolved fetch itself.
>
> **Known residual, unfixed:** `isLoading` never returns to `true` after its first `false`. If `paywallEnabled` flips false → true after mount, the effect starts a fresh SDK fetch while `isLoading` stays `false`, reopening a narrower version of the same window.

> [!important] The settle floor was 3200ms in the spec and 1000ms in reality — the spec's premise was wrong
> The welcome modal is a native RN `<Modal>` on its own render layer, and the new [[Onboarding Flow|gesture rehearsal]] ends with its own settle sequence, so a gate is genuinely needed. But the spec derived 3200ms by assuming `AuthedApp` begins mounting **at the moment the hold completes** and must therefore wait out the entire 2.7s rehearsal.
>
> It doesn't. `onContinue()` — which flips `onboardedAt` and swaps the render tree — fires at **2400ms**, so by the time the hook that owns the gate exists at all, the rehearsal is over. The only animation still in flight is `AuthedApp`'s own `ShellBranch` `FadeIn` at `duration.breeze` = **520ms**. That is the real collision. Ships at **1000ms** (520 + margin), clearing it with roughly double margin instead of six times too much.
>
> Shipping 3200 would have delayed the modal on **every first session by two seconds**, to avoid a race that had already finished — a defect no test suite would ever catch, because nothing is broken, only slower. **Lesson: a timing constant derived in a spec is a hypothesis about mount order. Verify it against the code that actually runs before trusting it** — especially when the surface it gates was rewritten after the spec was authored, as this one was.

**Still declined, and honestly:** no paywall CTA on the day-0 surface. The designer's own note is that this leaves real day-0 conversion on the table, and there is no funnel data at ~7 production users to say the trade is right either way.

## Paywall-stanza obligation — evaluated, no change (2026-08-08)

`CLAUDE.md` requires the stanza to be updated in the same PR as any change that adds, removes, or materially changes a Tides+-gated feature. Two changes on this branch trigger that check, and both were evaluated rather than skipped:

The stanza is unchanged:
1. *"Each day's sky, read through your own placements."*
2. *"Each week, gathered into one reflection."*
3. *"Your chart, told as a story only yours."*
4. *"Your days, held long enough to show their pattern."*

**The share card** distributes existing premium content outward; it does not change what Tides+ *holds*. No line is affected.

**The free-tier lunar gate** is the closer call. Free users now see `lunar-event-on-natal` at minimal depth — which is, literally, *the day's sky read through their own placements*. Line 1 therefore now partly describes something a free user receives. The stanza still tells the truth, because it names what Tides+ holds rather than claiming exclusivity, and Tides+ retains the full-depth register plus the whole of `transit-aspect-to-natal`, which stays entirely gated.

> [!warning] But line 1 is measurably less differentiating than it was
> The rule's purpose is that the paywall never advertises more or less than Tides+ actually holds. It still doesn't. What has changed is *persuasive force*: the first thing the paywall names is now something a free user has already seen a shallow version of. That is a conversion question rather than an accuracy defect, and it is **Tiago's to weigh** — the honest options are to leave it (free users recognising the shape of what deepens is arguably the better funnel) or to re-point line 1 at something still wholly gated. Recorded rather than quietly decided.

## Free-tier audit — three memory conflicts resolved, two real problems found (2026-08-08)

A code-verified sweep of every gate, run against `CLAUDE.md`'s **"gate *depth*, never *access*"** rule.

**Resolved — these were never conflicts, just two things sharing a slot:**
- **The natal long reading is deterministic and shared.** `composeNatalContent` has no entitlement branch. Since 2026-09-15 it is the only Birth Chart reading in current clients: the AI-authored `NatalStory` no longer replaces it. The server story route remains premium-gated for older installed clients only.
- **The daily AI insight is not tier-gated at all.** The only guard before dispatch is the user's own `aiReflectionsEnabled` preference. Tier affects **prompt depth only** (`mindsetTierFor` → `'full'` vs `'half'`), never whether the OpenAI call happens.
- **The "veiled preview" alpha fade does not exist in shipped code.** `veiled-preview-spec.md` §14 killed the `VeiledBreath` dissolve the same day it was specced. What shipped is an *honest invitation card* — fully legible title + one sentence + a `QuietAction`, no fade, no lock, no clamp (`TidesPlusInviteCard`, `WeeklyInviteFace`). Do not go looking for the gradient.

> [!success] Resolved by Tiago, 2026-08-08 — the rule was stale, the code was right
> `CLAUDE.md` said *"the free tier never triggers per-user AI spend"* and *"OpenAI calls are reserved for paying or trialing users."* `DispatchInsightUseCase` has always called OpenAI for **every** check-in, gated only on the user's own `aiReflectionsEnabled` toggle — so the rule had been false since the day it was written.
>
> **Ruling: the post-entry daily reflection is free for every tier, and is the only AI call the free tier makes.** Both paths — `dispatchDaily` (a written reflection) and `dispatchMindset` (an empty one). Tier changes the **prompt depth** only (`mindsetTierFor` → `'full'` vs `'half'`), never whether the call happens.
>
> Everything else the free tier touches stays zero-marginal-cost: Eco baselines, the daily sky note, pattern prose, engagement mechanisms, invitation cards, and the deterministic Birth Chart reading. The active premium AI surfaces are the weekly horoscope and Journey weekly; the natal-story endpoint is legacy-only. **Any *new* AI call reachable by a free user needs explicit sign-off on the cost** — one sanctioned call is the budget, a second is a decision.
>
> **Scalability posture:** at most once per user per check-in, on the user's own rhythm — demand-spread, never a synchronized batch — and it already degrades to `buildCannedFallback` when the provider fails. It remains **the only per-user paid operation in the product**, so it is the first line to model at 1,000+ users and the first place to look if spend ever surprises.

**The access/depth drift is real, and it is narrower than the research implied.** Two behaviours, not one:
- **Copy depth is gated** — `effectiveCopyTier` returns `'minimal'` for any free entitlement *before it looks at data tier*, so a free user who gave full birth data still reads minimal copy. The chart is still fully computed upstream so an upgrade lights up instantly with no recompute. **This is gating depth. It is legitimate.**
- **Two whole families are withheld** — `lunar-event-on-natal` and `transit-aspect-to-natal` return `[]` outright for free. No degraded version exists; the family is **absent, not shallow**. **This is gating access, and it is the drift the rule forbids.** [[Agent Roster & Routing|tides-astrologer]] is ruling on whether they should surface at minimal depth, and — the question that decides buildability — whether `copy.minimal` variants are even authored for those families or would have to be written from scratch across four locales.

A third axis, separate from both: free transit aspects are whitelisted to sun/moon/mercury/venus/mars as *both* transiting body and natal target, angles limited to asc/mc.

> [!success] Verified 2026-08-08 — no paywall leak, mutation-proven
> An adversarial review scratch-reverted the `effectiveCopyTier` wiring and ran the suite: **exactly 3 tests fail**, including one asserting the *actual prose* (the full register's "Something in the air right now leans toward…" appearing where the minimal opener belongs) rather than only a metadata tag. The contract test genuinely kills the careless edit it exists for. No leak in the paid direction either — `getNatalChart` only ever emits `full`/`half`, and `emptyChart` bails on `chartIntegrity: 'partial'` before tier resolution.

> [!warning] `transit-aspect-to-natal` has no defence in depth, and that asymmetry is now the sharp edge
> The lunar family got two independent guards (the `surfacesForFree` bail **and** `effectiveCopyTier` wiring). `transit-aspect-to-natal` still uses bare `resolveCopyTier` — so **one line** (`selectors/transit-aspect-to-natal.ts:136`) is all that stands between free users and full aspect prose, covered by a single assertion. A future "open transit-aspect for free" edit walks straight into the exact trap this branch documented and escaped. **If that family is ever opened, wire `effectiveCopyTier` first, before touching the bail.**
>
> Also unproven, and only answerable against the prod database: `input.chart` is deserialized from the `user.natalChart` JSON column with a blind cast, and legacy shapes persist there (the July 7-body-chart incident). If a legacy row carried a missing or foreign `tier`, paid would resolve `copy[undefined]` → silent absence, while free is forced to `'minimal'` and renders. Asymmetric and low severity — not a leak, but it does mean "paid users are unchanged" is untrue in that corrupt-data corner.
>
> One benign side effect worth not re-discovering: a **paid** user with a ready weekly hero has the lunar card suppressed by `horoscope-suppression.ts` (hero dedup), while a free user now sees it. Free can display a card premium does not. Pre-existing dedup behaviour, not a regression.

Context: `.claude/design/competitive-analysis-2026-08.md` §A4 found Tides' free tier **thinner than CHANI's** — which gives free users a full daily horoscope, a daily meditation, moon content and a 7-day forecast, and is the highest-grossing and highest-rated app in the survey.

## The "fifteen vs fourteen" is NOT a defect — two products, not one drift (settled 2026-08-08)

> [!danger] This section previously asserted the opposite. It was wrong, acted on, and reverted.
> A change shipping "14" to the paywall in four locales (`51276990`) — plus a regression test banning "15", plus the Play Store descriptions — was reverted in `60da6d8a`. **Do not re-open this.**

There are **two unrelated trial products**, and `.claude/design/tides-plus-trial-onboarding-spec.md` requires they never be described in the same words:

| | server-granted trial | store intro offer |
|---|---|---|
| length | `TRIAL_DAYS = 14` (`apps/server/src/services/tides-plus/config.ts:10`) | configured in App Store Connect / Play Console — **not in this repo** |
| granted | at account creation, sets `trialEndsAt`, no card | on purchase, RevenueCat-backed, auto-renews |
| its copy | `today.trial-welcome.*` → **"fourteen"** ✅ | `paywall.trial`, `.cta`, `.disclosure.trial.*`, `.legal.footer` → **"15"** ✅ |
| render gate | always | **only when `showTrial`** — `useTrialEligibility` → RevenueCat `getTrialEligibility` (`use-paywall.ts:58-59`) |

`.claude/design/widget-share-notifications-tech-plan.md` §4.1 ruled it in bold: *"Do not change the paywall copy to 14. The paywall's number must equal the intro-offer duration configured in App Store Connect / Play Console… That is the legally binding number under both stores' subscription-disclosure rules, and it is not stored in this repo."*

> [!important] How the error happened, because the failure mode generalises
> An agent ran `git log -p` and reported — **accurately** — that the "15" strings were authored 2026-07-05/06 during the intro-offer era and that the 2026-07-14 granted-trial PR never touched them (`git show --stat` proves zero changes). That reads as unreconciled drift. It is the opposite: they weren't touched **because they shouldn't be**. **Git history tells you when a string changed and what changed beside it; it cannot tell you what the string means or which surface renders it.** Two strings that look like duplicates in a diff can belong to different products, different legal regimes and different sources of truth. The fix is to trace the **render gate**, not the log — one grep for `showTrial` settles this in seconds. And a `.claude/design` ruling with code evidence outranks fresh archaeology.

`trial-length.spec.ts` now guards the invariant that *is* checkable — the granted trial's own copy names fourteen per locale — and carries a comment stating that `paywall.*` must never be asserted against `TRIAL_DAYS`. The earlier version would have made the correct fix fail CI.

⚠️ **It guarded only four keys, and a fifth was outside it until 2026-09-15.** `legal.notice.terms.trial` states `TRIAL_DAYS` **in words** in all three locales — *"The fourteen free days of Tides+"* / *catorce* / *catorze* — and sat outside `SERVER_GRANTED_TRIAL_KEYS`, which covered only the four `today.trial-*` keys. Found by a sweep for numbers spelled as words while adding email auth; it reads as an oversight from the notice keys being added after the spec, not a deliberate exclusion like `paywall.*`. Now guarded.

The string itself was verified accurate before being pinned, rather than assumed stale: it **conditions** its fourteen on the flag — *"granted only while Tides+ is switched on; with it switched off, no free days are needed and none are given"* — so it stays true during free-while-small, when `signUpTrialEndsAt()` writes `null`. It also says *"given by us, not a store trial, so there is nothing to cancel"*, which is what confirms it belongs to the server-granted column of the table above and not the store one.

**The sibling key remains excluded, and the spec now says why.** `legal.notice.terms.withdrawal` carries a *different* fourteen — the EU right of withdrawal, 7 days in Brazil — which must never be reconciled with the trial's (ledger L37). It uses numerals, so a word-based assertion could not have caught it by accident; the risk is the next person adding it to the list by hand, which is exactly who the comment is written for.

### CLOSED 2026-08-08 — Tiago checked: there is no store intro offer at all

Google Play has **no** intro offer configured — not 15 days, not 14, none. The vault's own 2026-07-14 note that the offer was "to be removed (Tiago ops task)" is now confirmed done.

**So `showTrial` is permanently `false`** (`getTrialEligibility` never returns `eligible`), `disclosureLine` is `null` (`use-paywall.ts:105-113`), and the paywall renders `paywall.cta.plain` ("Begin") and `paywall.legal.footer.plain`. **All five `paywall.*` trial strings are unreachable dead code** — neither "15" nor "14" is rendered to anyone. They stay at "15" and are not deleted; if an offer is ever configured, its copy must match *that* offer's length, and `trial-length.spec.ts`'s comment says so.

> [!warning] The live overclaim was in the store listing, and it was reverted along with the wrong fix
> `.claude/launch/description-{en,es,ca,pt-br}.txt` — the Play Store listing every visitor reads — said *"Fifteen days free to sit with it first."* With no store offer, the only free period that exists is the **14-day server-granted trial**, so the listing overstated it to the store, in four languages. **Corrected to fourteen.**
>
> The generalisable point: *"is this string wrong?"* is two questions — **does it render**, and **is it accurate**. Only the second was asked. Tracing the render gate would have shown the paywall strings were dead *and* left attention for the listing, which does render and was genuinely wrong. **Dead code cannot be a compliance defect; shipped store copy can.**

**Open, and now the only one here:** a user inside their 14-day granted trial who opens the paywall sees the *plain* copy — no acknowledgement that they are already holding Tides+. Whether that is a conversion gap worth closing is a product call for Tiago.

## The ending becomes a moment (spec'd 2026-09-01)

Spec: `.claude/design/trial-ending-moment-spec.md` · copy: `.claude/design/trial-ending-copy-{en,es,ca,pt-br}.md` · ledger **L37**. **Built `b5e76483`** — the note retired in the same commit. Not yet seen on a device.

**The composition is an answer, not a repeat.** The day-0 welcome is a **poster** — centred, titled *Tides+*, crescent glyph with a breathing halo, three sage-dotted lines, one centred pill. The ending is a **letter**: no title, prose ragged-left across the full measure, the same 52-unit moon with **the terminator removed**, small and top-left, halo static. The image the whole thing hangs on: **the moon that was a crescent when you arrived is whole when it ends, and nothing was taken.** Ten axes differ, and **six of ten is the acceptance criterion**, so a build cannot quietly drift back into the welcome's shape.

**It is a modal over Today, and Today is untouched** — rejected alternatives were a Notice hero (the wrong voice; Notice is the sky's, and its reach is the defect being fixed), a Today element (**no** — Today never accretes), and a Settings interstitial (conditional on going looking).

**The pair is asymmetric, and that is the whole design.** One branch is an action; the other is *doing nothing*. So the free branch is **never a button** — it is the **largest prose block, above the offer** — and the exit is a `QuietAction tone="tertiary"` with an **outcome-named** label (*"Stay as I am"* in shape), never *"Not now"* / *"Close"* / *"Skip"*, all of which imply a deferred decision that does not exist. This is the [[Onboarding Flow|AstrologyChoice]] trap with one asymmetry that screen did not have, and the shipped precedent is `delete-detail.tsx`, which pairs a consequential control with a quiet action labelled *"Keep my account"*.

🔴 **"What stays free" is made structural, not suggested** — a typed tuple (deleting a member is a typecheck failure), the largest line budget of the three blocks, a render assertion, and its position above the offer. It is *"the half that gets dropped, because it is the half that does not convert."*

**The no-countdown line, drawn explicitly** — three tests, any failure a rejection: **tense** (past/present-perfect only), **arithmetic** (no subtractable number; nothing re-renders as time passes; `trialEndsAt` is a boolean gate and never reaches the screen), **loss** (name what they have, never what they lost). Two calibration cases worth keeping:
- ***"expired"*** passes the tense test and **fails the loss test** — *a thing that broke* versus *a thing that finished*. Rejected.
- ***"as promised"*** passes all three, and is the one move carried over from the retired note.
- The English lane's sharpest rejection: ***"you can still…"***, because ***still* is a concession** — it means *despite what you lost*, so it smuggles the subtraction in while sounding like reassurance. Same reason *"Nothing has been taken from you"* was rejected: **naming the fear plants it.**

**Two live defects the spec caught, both verified in the tree, neither previously known:**
- 🔴 Without a gate the moment **fires at a former subscriber** who subscribed and then cancelled. Subscribing *is* the decision. Fix: consume the flag without showing when `hasStoreEntitlement` (`use-premium.tsx:31`).
- 🔴 With `paywallEnabled: false`, `openPaywall` is **`undefined`** (`authed-app.tsx:191`) — the moment would offer a door that cannot open.

**Also caught, out of scope:** `TrialWelcomeModal` violates the popup rule (`CLAUDE.md`, 2026-07-26) — it wraps glyph, title, prose *and* CTA in one `ScrollView`. The ending copies `LegalNoticeModal` instead (fixed chrome, body-only scroll, per-line alpha falloff). Not licence to repeat it.

**`TRIAL_DAYS = 14`, and all four locales were verified to agree on 2026-09-01.** The landing lane must re-grep after authoring, in all five spellings — and must **not** "reconcile" `legal.notice.terms.withdrawal`, which is a **different** fourteen (the EU right of withdrawal).

### What the build found (2026-09-01)

- 🔴 **The spec's own removal list was incomplete, in exactly the way it warned about.** §5.1 named `TidesPlusInviteCard`, `NoticeHero`, `Notice.view.tsx`, `use-notice-view.ts`, `Journey.view.tsx` and *one* `styles.lapseNote`. The retired note had a **second render site with a second `styles.lapseNote`** — the whole Journey half: `weekly-invite-face/`, `acknowledgeLapse` on `SpecialPage`, `buildWeeklyInvitePage`, `journey-special-carousel.tsx`, plus `trialLapsed` becoming unused in two more files. The spec quotes the standing lesson *"one retired fact was found to have seven homes"* — **and then applied to itself.** When a fact is retired, grep for the fact, never for the file list you were handed.
- **Both lapse hooks were dead and had to go, not merely could.** `useLapseNoteAcknowledgement` **writes the same flag the new moment inherits**, so keeping it would spend the moment's occasion before the moment ever fired — the two-mechanisms-racing problem in its most literal form. `useWeeklyInviteLapseCommit` existed only to detect when the carousel reached the invite face; a modal needs no visibility detection. Neither was *orphaned-and-should-be-wired*.
- 🔴 **The gated `openPaywall` must not be what the hook receives.** `authed-app.tsx` computes `openPaywall = paywallEnabled ? handleOpenPaywall : undefined`. Passing *that* into the moment would make the `paywallEnabled` conjunct **unfalsifiable and its test vacuous** — the hook would be gated by a value that is already gated. The **raw** `handleOpenPaywall` is passed instead, and the conjunct stays real.
- **Both new fourteens are now pinned, not just grepped** — `today.trial-ending.fact` and `.label` were added to `SERVER_GRANTED_TRIAL_KEYS` in `packages/translations/src/trial-length.spec.ts`, so the moment is bound to `TRIAL_DAYS` the same way the welcome is. Deliberately left alone: `legal.notice.terms.withdrawal` (the EU right of withdrawal), the dormant `paywall.*` intro-offer strings, and pt-BR's `notice.gathering.count.14`.

**Declared untestable, and worth reading before trusting the green suite:**
- 🔴 **Copy that crosses the countdown line with no numeral in it.** The guard catches digits and `!`; a value re-authored to *"only a few days of the deeper readings remain"* passes everything. §6.2 is a **review gate**, and a literal word-ban would be false anyway — §6.2 bans *"ends"* while its own sanctioned English says *"come to their end."*
- The `criticalHydrationDone` guard on the consume-without-showing effect: dropping it leaves the suite green, because the race lives across the App.tsx prime chain and vitest cannot reproduce it. ⚠️ `primeTrialEndingFlag()` must stay in the **`todayCacheReady`** chain; if it ever moves, nothing will tell you.
- The glyph (mocked, no spec of its own), the per-line falloff engaging (needs real measurement), the 1600 ms settle's feel, and store eligibility for a further intro offer.

**Also open: the trial has no ending.** `TrialWelcomeModal` marks the beginning (once, gated on `isTrialOnly`), but *"no end-of-trial message, no countdown UI anywhere"* is a documented design rule — so the trial expires in silence. Against the benchmark that 89.4% of trial starts happen on install day, that is the largest monetisation hole in the product. `CLAUDE.md` now requires the trial to have a visible beginning *and* an ending that offers a choice — without countdowns, timers, or walls.

## iOS — RevenueCat wiring (2026-08-17)

Everything above is Play/Android. The iOS side, verified against the code and the shipped binary the same day build 4 was submitted (see [[App Store & iOS]]):

**The key is live and baked in.** `EXPO_PUBLIC_REVENUECAT_IOS` is set in the EAS `production` environment and verified present inside build 4's binary — closing the 2026-08-12 "empty key = inert paywall" blocker without needing a rebuild.

**A verification technique worth keeping.** The JS bundle ships as Hermes bytecode, so a plain `grep` for the key returns a **false negative** even when the string is present. The working check is `strings -a Payload/<App>.app/main.jsbundle | grep -oE '(appl|goog)_[A-Za-z0-9]{15,}'` — and always grep a known-present string first as a control, so an empty result means "absent," not "the technique doesn't work here." The Android key is correctly absent from the iOS bundle: Metro inlines `Platform.OS` and eliminates the dead branch of the ternary in `core/services/purchases/revenuecat.ts:30`.

**Both iOS products are imported into RevenueCat** with **bare** identifiers `tides_plus_monthly` / `tides_plus_yearly` — no Play-style `:monthly`/`:yearly` base-plan suffix, since App Store Connect products don't carry base plans the way Play's do.

**Three identifiers the app actually reads, and where each is enforced:**

| What | Identifier | Enforced at |
|---|---|---|
| Entitlement | `tides_plus` | `core/services/purchases/revenuecat.ts:12` |
| Offering | `default` | `core/services/purchases/revenuecat.ts:13` |
| Packages | `$rc_monthly`, `$rc_annual` | `core/services/purchases/use-premium.tsx:144-145` |

The package row is the silent one: `use-premium` reads `offering?.monthly` / `offering?.annual` — SDK convenience accessors that populate **only** for RevenueCat's reserved package identifiers. A package configured as plain `monthly` leaves both `null`, and the paywall renders with no plans and **no error** — nothing crashes, nothing logs, it just looks empty.

**Still open at submission:** entitlement attach (both iOS products → the existing `tides_plus` entitlement, not a second one), the `default` offering itself, and a TestFlight sandbox purchase on a real device. This is why release is set to Manual — see [[App Store & iOS#Submission endgame (2026-08-17)|App Store & iOS]].

**No Apple introductory offer is used or wanted — a decision, not a to-do.** The 14 days are server-granted (`TRIAL_DAYS`, `apps/server/src/services/tides-plus/config.ts`), same mechanism as Android. Every trial-promising paywall string is gated on StoreKit eligibility: `paywall.cta` (`Paywall.view.tsx:221`), `paywall.disclosure.trial.{yearly,monthly}` (`use-paywall.ts:105-113`), and `paywall.legal.footer` (`Paywall.view.tsx:276-279`). `getTrialEligibility` maps iOS `NO_INTRO_OFFER_EXISTS` to `notEligible`, and an unready/erroring SDK maps to `unknown` — neither equals `'eligible'`, so with no intro offer configured the surface fails closed to the no-trial copy (`paywall.cta.plain` + `paywall.legal.footer.plain`). Adding an Apple intro offer to "match" the felt copy would create the exact double-trial mismatch (14 server days + a store offer stacked on top) this gating exists to prevent — see the Android precedent above and [[App Store & iOS#The trial: one mechanism, and no store offer on either platform|App Store & iOS]].

## The Phase 7 questionnaire is free — ruled, stanza unchanged (2026-08-30)

Tiago asked for the free-vs-Tides+ call on the [[Eco Substance Roadmap|Phase 7]] questionnaire to be tested against the business, not ratified. The ruling (`.claude/design/phase-7-monetization-ruling.md`): **free, for every tier, permanently — but on business and legal grounds, not the designer's ethical one.** Payment-gating an Art. 9 explicit-consent collection would have been legally defensible (Art. 7(4) targets service-conditional-on-consent, not consent-conditional-on-payment; the EDPB consent-or-pay line doesn't reach it) — the gate fails as *business*: the feature is designed to give nothing visible back (no result, no AI, a haze change deferred and invisible above low n), so a paywall in front of it is a fake gate selling an absence, earning ~0 revenue while spending a health-adjacent stanza line, a novel lawyer question, and the trust moment for the ~98% who never pay. All four middles rejected on the record: premium annotation (Q1b/Q2 make it unbuildable), first-N-free (a hard wall mid-consent — the one variant where Art. 7(4) genuinely bites), premium re-take (withdrawal must stay free, so the gate leaks by design), trial-conversion trigger (no commercial adjacency to an Art. 9 consent, ever). **The stanza is unchanged in all four locales, and that is a ruling, not an omission** — no PR for this feature touches `paywall.stanza.*`, and no `isPremium` read may appear anywhere in the Phase 7 build. Two concessions to the gating case, standing: the next depth proposed for You is **presumed premium** unless argued otherwise, and the named conversion leverage is elsewhere — the trial-end decision moment, and memory-derived map annotation as the honest Tides+ depth on You.

Related: [[Insights & Tiers]] · [[Mobile App]] · [[Color & Sage Discipline]] · [[Philosophy — Three Pillars]] · [[Not in v1]] · [[Engagement Mission]] · [[App Store & iOS]] · [[Auth & Sessions]]
Source: `CLAUDE.md`, `.claude/design/paywall-spec.md`, `docs/post-launch/tides-plus-build-plan.md` *(removed 2026-10-07, in git history)*, `CHECK-LIST.md`


## 🔴 "Off while small" is now ONE switch, not two (2026-09-04)

**The paragraph at the top of this note was correct when written and is now stale.** It said "off" is
`TIDES_PLUS_PAYWALL_ENABLED=false` **plus** `TIDES_PLUS_FREE_WHILE_SMALL=true`, because the two flags
were independent `boolEnv` reads in `services/tides-plus/config.ts`. That is exactly how it shipped —
and it is how the bug arrived.

**What Tiago found on his own phone**, testing a debug build: with `TIDES_PLUS_FREE_WHILE_SMALL` on
and `TIDES_PLUS_PAYWALL_ENABLED` left at its **`true`** default, Settings still showed a Tides+ row
advertising *"5,99 € al mes, o 47,99 € al año"* — on an account that is supposed to have everything
free. `effectiveIsPremium` was already forcing `isPremium` true, so the `!isPremium` gates went dark
correctly; but every surface reading **`paywallEnabled` directly** stayed lit.

**The fix (`b2da2d41`):** `paywallEnabled()` now returns `false` whenever `freeWhileSmall()` is true,
regardless of `TIDES_PLUS_PAYWALL_ENABLED`. Both env vars stay independently readable and settable,
and **no paywall, trial, stanza or veil code is removed** — the Direction memo's "a flag, never a
removal" holds, and reactivation is still a single env change.

```ts
paywallEnabled: (): boolean => !freeWhileSmall() && boolEnv('TIDES_PLUS_PAYWALL_ENABLED', true)
```

**Surfaces the coupling reaches** (all previously stayed lit under free-while-small): the Settings
Tides+ section (`settings-section-list.tsx`), `authed-app.tsx`'s `openPaywall` — which gates the
Tides+ word-link in the **Echoes and Journey headers** via `onOpenPaywall !== undefined` —
`use-trial-welcome-modal.ts`, `use-trial-ending-modal.ts`, and `use-premium.tsx`'s RevenueCat SDK
bootstrap (now skipped entirely). `weekly-sweep.ts` reads `freeWhileSmall()` directly and is
unaffected.

Verified against the running server, not inferred: `GET /api/me` returns `paywallEnabled: false`,
`isPremium: true`.

✅ **Answered 2026-09-06: it was not set, and it is now.** See the section below.

**The lesson, which is the same one this note already teaches one level down:** a derive-on-read flag
reaches every reader of *that function* and nothing else. `effectiveIsPremium` was made
free-while-small-aware; `paywallEnabled` was a **second, parallel rule** describing the same product
state, and nothing tied them. Grep for the rule written a second time before trusting a flag.

**Also recorded, not a bug:** `you.tidesplus.price` interpolates `${monthly}`/`${yearly}` from **live
RevenueCat offerings**, so the 5,99 €/47,99 € on device is what the store actually returns — while
`CLAUDE.md` states €6,99/mo, €49/yr. One of the two is stale; that is Tiago's to reconcile.

---

## ✅ Set on Railway, and nobody ever paid (2026-09-06)

Both ops questions this note carried as open are closed, from the production env and the production
database rather than from the repo.

**The flags were never set.** Read off Railway (`Tides` → `production` → **`tides-mobile`**, which is
the *server* service despite the name — `tides-web` is the marketing site and `tides-admin` the
dashboard): `TIDES_PLUS_FREE_WHILE_SMALL` was **absent** and `TIDES_PLUS_PAYWALL_ENABLED` was
**`true`**. So from the 2026-09-03 decision to 2026-09-06, **none of "off while small" was in effect
in production** — every real user was seeing the priced Tides+ row, exactly the failure this note
warned about.

Now set to `TIDES_PLUS_FREE_WHILE_SMALL=true` and `TIDES_PLUS_PAYWALL_ENABLED=false`; deploy
`SUCCESS`. **The second variable is not redundant today.** `b2da2d41`'s coupling — `paywallEnabled()`
returning false whenever `freeWhileSmall()` is true — lives on `claude/echoes-phase-5` and is *not
merged*, so the deployed server still reads the two flags independently. Setting only the first
would have reproduced Tiago's own phone finding on production. After the merge the second becomes
belt-and-braces, and it stays set.

**The A.5 ops gate was cleared before the flip, not after:** `OPENAI_MODEL_PREMIUM` is confirmed
**unset** on the service, so every user runs on `gpt-4o-mini` and the flip bills nothing extra.

**Shipped 1.0.0 clients handle this correctly, by design and not by luck.** `/me` returns
`isPremium: effectiveIsPremium(user)`, so the union in the client's `reconcilePremium`
(`serverIsPremium || sdkActive`) now resolves true for everyone with no client change; and
`paywallEnabled: false` is the state `f92be47c` (2026-07-10, a month before the shipped build)
designed — *"the RevenueCat SDK is never touched and the Tides+ entry points are hidden rather than
disabled."* `trialLapsed` also goes false, so the trial-ending modal cannot fire at a wall that is
not there.

**Nobody has ever paid for Tides.** `SubscriptionAudit` — the append-only RevenueCat webhook ledger,
the audit trail behind every `isPremium` flip — holds **zero rows** in production. No
`INITIAL_PURCHASE`, no `RENEWAL`, no `EXPIRATION`, ever. So the worry that a real subscriber lost
Restore purchases and the manage route when the SDK stopped configuring is **void**: there is no such
person. The eight `isPremium = true` rows are all dev/manual grants created 2026-06-04 → 2026-07-15,
seven with a null `trialEndsAt`; the eighth still carries `isPremium` after a trial that ended
2026-07-29, which is cosmetic while everything is free and worth clearing before reactivation day.

**`foundingMember` is zero, and that is correct.** Nothing writes it, by plan §A.4: *"Reactivation day
is then one statement: `UPDATE "User" SET "foundingMember" = true WHERE "createdAt" < <cutover>`"* —
**run before the flags flip back**. Do not "fix" the absence of a write path; it is the design.

Production shape at the flip, for the record and for [[Engagement Mission|the D2/D7 question]]: **82
users, 172 mood entries, 16 rows touched in the last 30 days.** That is the base every retention
argument in this vault is actually about.
