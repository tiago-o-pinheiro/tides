---
tags: [launch, legal]
---

# Legal & Privacy

Owned by the [[Agent Roster & Routing|tides-legal]] agent. Primary regimes: **GDPR** (EU is the core audience), **LOPDGDD** (Spain; Catalonia inherits), **LGPD** (Brazil), **CCPA/CPRA** (US baseline). Legal accuracy **overrides** Tides voice where they conflict. **No lawyer until Tides has 1,000 users (Tiago, 2026-10-18):** `tides-legal` rules on open questions itself, and Codex reviews every legal text before it publishes. Questions that are Tiago's as controller (product trade-offs, money, hosting region) still go to him. Older notes below that say "for the lawyer" now mean a `tides-legal` ruling followed by Codex review.

## Legal issues are logged, not worked (Tiago, 2026-10-25)
*"Forget about legal, from now on, every legal aspect or issues with copies add it to PENDING_COPY.md and PENDING_LEGAL.md and continue, only do not allow bugs on the code."* A document sentence the code made false, or a disclosure owed before a flag goes wide, becomes a line in `PENDING_LEGAL.md` at the repo root, and the build continues. Open now: the privacy passages the first-day onboarding made false (the astrology screen, consent by completing it, the four pre-on notification toggles, location asked in onboarding), and the daily reading's use of earlier entries before `DAILY_READING=all`.

## ✅ Consent model, fixed by Tiago (2026-10-18): keep it simple
*"Put all of this in the TC and stop over complicating things."* (CLAUDE.md, the `tides-legal` agent, the ledger header.)
- **New users** accept the Terms and Privacy at sign-in, covering the journal, AI reflections and awareness.
- **Existing users** get one popup after a policy change, with the updated Terms, Accept and *Not now*. *Not now* means read-only, and the journal is erased 30 days later.
- **Old builds** keep working.
- **Awareness** gets a skippable feature popup (a benefit-led intro with the tide-line mark). Switching it off erases at once.
- No separate AI consent, no AI stop date, no journal tick, no old-build blocking.
- **Built (S1, `7095a1bf`):** the Terms acceptance record (`termsAcceptedVersion/At`, `termsDeclinedAt`, `POST /me/terms`, new accounts stamped at creation) and the hourly decline sweep that deletes accounts 30 days after declining. Terms 1.7 and Privacy 1.12 are being drafted (S4).
- **Every installed build can still tap Accept (2026-10-27, `39f463e1`, `e69a8f68`).**
  - The server used to keep a single previous version. So making 1.14 current and 1.13 previous would have rejected the 1.2.0 build's `privacy:1.12|terms:1.7` with `TERMS_VERSION_OUTDATED`, which is a breaking change.
  - `ACCEPTED_LEGAL_DOCUMENTS_VERSIONS` (in `@tides/models`) is now the current version plus `EARLIER_ACCEPTED_LEGAL_DOCUMENTS_VERSIONS`, newest first. Today the earlier list holds only 1.12; no store build ever sent 1.11.
  - An older Accept records that older version and never downgrades a newer standing acceptance. **At each release, the outgoing current version is added to the list and nothing is removed.**
  - An Accept of any listed version also clears a pending decline (`5201a327`). Without this, someone who declined 1.14 and then tapped Accept on a 1.12 build kept the decline: the old build went read-only and the sweep erased the account. When the standing version is the same or newer, only `termsDeclinedAt` is cleared.
  - The decline sweep stays keyed on the **current** version. Accept clears `termsDeclinedAt`, so an old-build Accept already protects the account, while someone who declines is still erased after 30 days whatever they accepted before.
  - Awareness offer eligibility accepts any listed version. Existing grants don't read the version.
- **No user or model text in server logs (2026-10-27).**
  - The care marker log is gone (`52b34ab2`).
  - Nine diagnostic lines log counts, reasons and ids instead of keywords, thread labels, matched phrases or titles (`c6d1f889`).
  - `LOG_SERIALIZERS.err` scrubs `PrismaClient*` errors to type, code, model and target fields, plus stack frames without the message (`84b7c2fe`). A validation error would otherwise print its argument values, journal text included.
  - The privacy draft's "not written to server logs" rests on these three.
- **Privacy 1.12 and Terms 1.7 drafted (`c71e9de6`, Codex review pending):**
  - Privacy gains §2-bis (acceptance through the Terms covers the journal, AI reflections and awareness, as a precautionary choice; *Not now* and the 30 days; the acceptance record) and §3.7-ter (What Tides notices).
  - The 1.11.1 "unresolved" Art. 9 lines are replaced, and the age rises to 16.
  - The Terms are accepted by signing in or tapping Accept, no longer by continued use, with a §1-bis health clause.
  - Both are leading versions with an in-app notice.
  - **Deploy note:** `apps/web` (the documents) and the server deploy together on merge; set `LEGAL_NOTICE_PUBLISHED_AT` after they are verified live.
- `tides-legal` makes the documents accurate and records any stricter view as one ledger line, a "controller decision (Tiago), residual risk noted". This supersedes the consent mechanics in L65–L69 below, which are kept as history.
- The rulings were revised after Codex's review (`d15c43c3`). The classification analysis stands as background, and the mechanics are superseded.

## 🔴 Privacy **1.15**: the familiar-claro release (drafted 2026-11-09, `21c161f3`, branch `claude/familiar-claro`; Codex review pending)
- **What it applies.** Every familiar-claro item in PENDING_LEGAL:
  - the onboarding notification offer and its in-app notices (`-ios` too);
  - `legal.notice.privacy.age`;
  - `onboarding.ai-permission.body`;
  - §3.13: the share card carries a night-sky illustration picked by the week, never from the chart;
  - §3.3: removing birth details also clears the cached day text;
  - a new **§3.6-bis** for the weekly AI sky image: one shared illustration a week made from the sky alone, with no personal data in the request and a second call that checks it. Android astrology users download it from Tides' server, which sees the IP and the week. The share card keeps the bundled art;
  - a §6.4 correction of the model names.
- **Unchanged:** Terms stay at 1.8. `LEGAL_DOCUMENTS_VERSION = 'privacy:1.15|terms:1.8'`, and 1.14 stays accepted.
- **In-app notice:** a new `sky-image` block, Android only.
- **AI-generated caption: none owed** (`tides-legal` ruling):
  - Art. 50(4) covers deep fakes, and an abstract illustration is not one.
  - Art. 50(2) marking is the provider's job.
  - Play asks for reporting, not a caption.
  - The ruling holds while the bytes are served unchanged.
- **Codex review (2026-11-09): publishable after the fixes, all applied** (`99a7a7d7` legal, `ed048b70` copy):
  - §6.4 now describes each OpenAI task without naming a model, so the next model change does not make it false.
  - The notification notices say the invitation comes on a newly saved day's page once the reading is ready, and waits after the support card. They no longer say «first day».
  - `legal.notice.privacy.older-entries` ties the 90-day re-read to 1.14's one-off pass.
  - §3.3 removal clears all cached general daily sky texts.
  - The share-card fallback is described as a starry background.
  - The caption ruling's reasoning is tightened: the artistic clause is not a blanket exemption, and the live Play policy was checked.
  - The familiar-claro copy ledger is resolved.
- **Codex's P1 on code:** the branch lacked PR #229's `AI_MODEL_REPLY` until `main` was merged in (`4a4ac895`).
- **Still open:**
  - `LEGAL_NOTICE_PUBLISHED_AT` is set after the 1.15 server deploy is verified.
  - Request-log retention is unknown, so §3.6-bis does not state one.

## 🔴 Privacy **1.14** + Terms **1.8**: the Desenredar release (2026-10-31, `7eecdbaa`, branch `claude/desenredar`)

- **Process.** tides-legal drafted it (ruled 2026-10-27, brought to HEAD on 2026-10-31). Codex reviewed over three rounds: 15 findings, then 6, then 1. The verdict was "Approved for publication". The working files are local: `.claude/legal/drafts/privacy-desenredar-*`, `terms-1.8-*` and `privacy-desenredar-NOTES.md` (rulings, gates G1–G18, popup blocks).
- **What it covers:**
  - labels, kept threads and up to two replies;
  - passages from earlier entries in the daily reading;
  - the once-only 90-day label pass, for people who wrote in the 5 days before;
  - the Journal rename;
  - dreams up to 5,000 characters, with dream memory still off, so every "dreams are not sent to OpenAI" line stays true;
  - the weekly reflection on iPhone (the published "Android only" described display, not processing);
  - El cielo without the instruments, where newer builds neither show nor ask for the room's sky;
  - the notification rows, described from the code rather than the strings;
  - drafts and dream-conflict words kept on the phone;
  - paging cursors redacted from crash reports (`37ebfd82`).
- **1.13.1 is superseded.** It is never published, because publication is the merge, so `main` never serves 1.13 while this waits.
- **Constants.** `LEGAL_DOCUMENTS_VERSION = 'privacy:1.14|terms:1.8'`. `EARLIER_ACCEPTED_LEGAL_DOCUMENTS_VERSIONS` adds 1.13 and keeps 1.12. The specs pin that a 1.13 standing upgrades on Accept, that an installed 1.13 build's Accept clears a pending decline, and that a 1.13 acceptance is never swept.
- **In-app notice.** It adds `day-page`, `older-entries`, `unsaved-and-hard-day`, `weekly-letter` (iPhone only; it carries no astrology wording, as `legal-notice-blocks.spec.ts` enforces) and `terms.ai-uses`. It rewrites `notifications`, `astrology-choice`, `memory-record`, `daily-reading`, `ai-choice`, `room-sky`, `place` and `location-ios`. The last now says both phones can be precise, since Android declares `ACCESS_FINE_LOCATION`.
- **Tiago's steps:**
  1. Merge, then check the documents are served.
  2. Set `LEGAL_NOTICE_PUBLISHED_AT` to that instant, before the mobile build. A past value silently acknowledges an unseen document.
  3. Flip `DAILY_READING`, `ENTRY_LABELS` and `ENTRY_REPLY` to `all`.
  4. Run the backfill, dry run first.
  5. On release day, read the live AI env (G3) and recheck the notification row strings (G7).

## 🔴 Awareness Engine: the 2026-10-18 rulings (history; mechanics superseded above) (branch `claude/awareness-engine-2026-10-17`)
Ruled by `tides-legal` with no lawyer (Tiago's rule until 1,000 users). Codex review is pending. Index: `.claude/legal/awareness-rulings-2026-10-18.md`; DPIA: `.claude/legal/dpia-awareness-engine.md`.
- **All four user-facing families are Art. 9 health data by inference,** and so is the unshown strength shift. The basis is **explicit consent**: Art. 6(1)(a) + 9(2)(a), LGPD art. 11, I. The default-on switch (migration `20261018180000`) cannot ship; a consent record replaces it, with no migration to granted (H1/H2) and nothing offered to a stored birth date under 16.
- **Withdrawal:** recommended W1, where switching off erases after 30 days via a new server sweep and Clear erases at once. The Fable PO is choosing the consent shape and the withdrawal model.
- **Privacy 1.12** will be a leading version with an in-app notice, in three locales, shipped before `AWARENESS_ENABLED` goes on.
- 🔴 **L64, live on `main`:** the US storage on Railway has no verified transfer instrument. Railway's DPA binds only once its DocuSign form is submitted. Its Exhibit A says **"Special Categories of Data: None"**, and it has no LGPD/ANPD clause. These are Tiago's controller actions.
- **Codex's browser checks (2026-10-18, `.claude/legal/codex-browser-checks-2026-10-18.md`).** These are facts only; `tides-legal` is folding them into the ledger and the store-form sheet.
  - **Region:** all Railway services and the Postgres volume are in **US West (California)**. Backup geography is unverified.
  - **DPF:** **Railway Corporation is DPF-active** for EU–US, UK and Swiss–US, HR and non-HR, certified 2024-03-15. That gives the EEA→US transfer an instrument. Still open: whether a DPA was ever executed and whether Exhibit A can be edited (the DocuSign asks for a signer first), and Brazil. A draft email to `privacy@railway.com` is in §4 of the report, for Tiago to send.
  - **Brazil:** Res. CD/ANPD 19/2024 does not narrow art. 33, IX. Res. 32/2026 (EU/EEA adequacy) exists.
  - **Production:** `consent:4` = 2 rows, although the questionnaire was believed never on (L62).
  - **Stores, live today:**
    - the Play Data Safety label declares only name, email and locations, so health, journal content, user IDs and crash logs are missing;
    - Apple's PT-BR privacy URL points to `/es/privacy`;
    - the Apple age rating is 13+, against the 16 floor in Terms 1.7, while Play's target audience is already 16+.
  - **Live documents:** Privacy 1.11 and Terms 1.6.2, dated 2026-10-16, in all three locales.
- **L63 (ruled 2026-10-18; `.claude/legal/l63-live-art9-assessment-2026-10-18.md`):** the inference reasoning does reach the live product, and further than the four features.
- 🔴 **L65, the journal itself is Art. 9 health data.** There are two independent grounds: the reflections as a set, and the dated mood series. Privacy 1.11 rests it on Art. 6(1)(b) and names no Art. 9(2) condition, so explicit consent is required.
  - **Tiago's decisions:** its own branch, nothing breaking (new installs consent in onboarding, existing users are asked once on the new version, and old app versions keep working), minimum age 16, and the Fable PO decides what happens to accounts that never agree.
  - **Tiago's controller actions:** the Railway DocuSign DPA, the DPF lookup, asking Railway about special categories and ANPD clauses, and a 30-day decision on the host.
- **L63 per feature:**
  - The Echoes patterns are lawful once the journal consent exists; wording only.
  - The recap's "carrying more" is an undisclosed health inference; the EN/PT copy says "intensity" for a dial-position calculation.
  - The You drawing is not a new inference.
  - The memory `themes` and `moodSignal` must stop being written and must be erased; themes are kept only under awareness consent (L67).
- **L67 (the awareness consent copy check):** the controller is named in full; "health or sex life"; "what it notices is never sent to an AI"; one Brazil sentence covers both art. 11 and art. 33; the 180-day reach-back now covers check-ins only; withdrawal is reachable from the page (Art. 7(3)).
- **Consent shape (Tiago, 2026-10-18):** all consent happens at the Terms moment, with no extra screens. Awareness is a separate skippable feature popup carrying the tide-line mark, and skipping keeps basic Tides.
  - **L68:** the journal consent sits on the Terms screen with its own unticked tick, not the same tap. The awareness popup is its own act, with seven framing limits.
  - **L69:** themes stored before an awareness grant cannot be reused.
  - The journal consent (L65) lives on its own branch, `claude/journal-consent-2026-10-18` (worktree `tides-mobile-journal-consent`).
- 🔶 **Codex's review of the rulings (2026-10-18): returned for revision.** Report: `.claude/qa-reports/codex-legal-review-rulings-2026-10-18.md`, on the PR #222 branch. `tides-legal` is revising.
  - L65 stands as a **precautionary design choice**, not a holding about mood journals.
  - The 30-day hold after withdrawal is too lenient: erase promptly, or offer an express keep-my-data choice.
  - The 12-month never-agrees window has no Art. 9 condition.
  - Default-on Android AI cannot ride the journal grant (L66, live).
  - Brazil recognised the EU as adequate (ANPD Res. 32/2026), so an EU host could close both transfer limbs.
- **Shipped builds drop 4xx-refused entries silently** (`sync-manager.ts`: only network failures, 401, 403 and 5xx are retried). Any consent refusal aimed at old builds must be 5xx-class. No shipped build has a force-update mechanism.
- **L64 (Railway):** without the executed DocuSign there is no Art. 28(3) processor contract and no SCCs. Even once signed, Exhibit A's "special categories: None" doesn't cover the journal. The obstacle is the contract's coverage, not the US.

### History: L58–L61 as first drafted
The filed rows are in `DEFERRED-LEGAL-LEDGER.md`; the proposed policy text is in `.claude/legal/drafts/awareness-privacy-draft-2026-10.md`. Nothing is published, and `privacy.md` is untouched.
- **L58:** conclusions reach users through the review page and the Echoes card. The daily-reading mention was removed on 2026-10-18 after failing its repetition acceptance, so (c) is moot and §6.4 gains nothing. The engine reads **themes only**.
- **L59:** retention. Closed records are pruned 180 days after closing. Claims are kept. Clear erases everything; account deletion cascades.
- **L60:** the switch defaults on. Off stops and keeps; Clear erases. Legal proposes a **180-day cap after switch-off**. The lawful-basis, Art. 9 (C-184/20) and LGPD art. 11/20 questions were ruled on 2026-10-18 (above).
- **L61:** dreams. §3.2-ter promises nothing is derived from a dream, so any dream feed is a new purpose that needs its own consent.
- ⚠️ **Number collision:** the dream, iOS and sleep drafts above proposed their own L58–L60. Renumber them from **L63** when filing (L62 is taken).
- 🔴 **L62 (2026-10-18): questionnaire consent v5.** Commit `13c968d3` moved the stated storage from the EU to the **US** in the Art. 9 consent text. That's substantive, so `QUESTION_CONSENT_VERSION` is bumped to `consent:5` and repinned (`3bebee0a`).
  - **Before the questionnaire is switched on:** a stored older version must count as "not granted" (nothing enforces this yet), and the storage ruling (assessment §5.3, DPIA Condition A) must be redone. That needs a Railway DPA with SCCs covering special-category data plus a TIA, or an EU region.
  - **The same transfer condition gates `AWARENESS_ENABLED`** (L60 note).
  - Tiago should re-check the Postgres service region. R1 and L48's "Europe confirmed" conflicts with the `us-west2` manifest.
- **Correction in review:** published privacy says the "beside your entry" line "is not kept", but it is stored in `InsightItem.contextJson` and exported. 1.11.1 is open as **PR #222**. **Codex passed it** with wording fixes (`c722e235`), and it is ready for Tiago to merge. It also fixes two false §3.2 sentences: "no health inferences beyond the safety check" and "the one place Tides derives a health-relevant signal" (`dc399b7d`). Codex reviews all three languages, then Tiago merges, which publishes it.

## 🔴 Release blocker — the Dream journal privacy draft (2026-10-09, PR #192)

The [[Dream Journal]] client **must not ship before** its privacy paragraph is published (H3: the documents ship in the same release as the behaviour). The text is drafted at **`.claude/legal/privacy-dreams-draft.md`** by `tides-legal` — ⚠️ an **untracked** file that exists only in the main checkout, deliberately outside the path `apps/web` serves, because copying any of it into `privacy.md` or `terms.md` **is** publication. It was drafted while the feature was still unbuilt, so every sentence describes the spec until its §6 checks pass against the code.

- **Privacy 1.10 → 1.11** (a leading version, with an in-app notice: dreams change *what we collect*) and **Terms 1.6.1 → 1.6.2** (third digit, no notice). One new section, **§3.2-ter "Your dreams (optional)"**, opening with *"in this document a dream is not an entry"* — which stops a dozen existing "your entries" sentences (AI, safety check, sky context, memory record) from being read as covering dreams. Full EN / ES / PT-BR text, plus the sentences elsewhere that become false or incomplete (the sharp one: §3.2-bis *"the support check … reads the sentences you write, and only those"*).
- **Article 9.** Dream text is treated like reflections: Art. 9 data where its content reveals health, sex life or belief. Turning the switch on is **not** claimed as Art. 9(2)(a) consent — turning it off keeps the dreams, so a consent claim would be false. The 9(2) condition for *storing* free text is named as open, which is only true once ledger row **L58** exists.
- **A pre-existing falsehood found on the way, not caused by dreams:** §3.2 says a copy of an entry rests on the phone *"only in one situation"*, but the encrypted Journey/Today cache and the outbox both keep entry text on the device. Recommended: correct it now as **1.10.1**, or let it ride inside 1.11 (proposed **L59**). **L60** asks whether Android Auto Backup carries the encrypted AsyncStorage.
- **`LEGAL_NOTICE_PUBLISHED_AT` is asymmetric** — a past value silently acknowledges accounts that never saw 1.11, and the spec forbids a future one, so it cannot be set ahead. Order: server deploy → merge the 1.11 / 1.6.2 documents (the `apps/web` redeploy *is* publication) → verify all six documents are served → set `LEGAL_NOTICE_PUBLISHED_AT` to the first verified-served instant in a **follow-up commit**, with `LEGAL_NOTICE_VERSION = 'privacy:1.11|terms:1.6'` (major.minor only), the notice label and a new `legal.notice.privacy.dreams` block → cut the client build → Play staged rollout.
- **Before publication:** lawyer review (mandatory), native legal review of ES / PT-BR, and claims **V1–V14** cleared against the built code the day before — no AI / moderation / memory path (held by `dream-entry.isolation.spec.ts`), not in the weekly or patterns, Sentry and server-log scrubbing as built, export, cascade deletion, on-device copies, no admin query, no place or sky on a dream, *off keeps dreams*.
- **One release, one leading version.** If the per-entry place paragraph from [[Written Light & Place]] (skipped by Tiago; the in-app aside already discloses it) or the §3.2 correction publishes in the same release, it folds into 1.11.
- 🔴 **Per-entry place is a second blocker, not optional (tides-legal, 2026-10-10).** Since PR #191 every new entry stores its city and coordinates (~1 km), which makes privacy §3.4 (*"not a history of the places you have been"*) and §3.5 false from the first build cut from `main` — EAS build 35 (versionCode 35, `f9a1a2c0`) is the first. Location rests on contract, not consent, so the in-app aside does not cure a false published sentence. Drafted as the 1.11 addendum in `.claude/legal/privacy-ios-release-draft.md` §1.3 (ES / PT-BR of the small edits still owed). **Do not promote any build cut from `main` past a closed track until 1.11 is live.**
- 🔴 **The hidden moon-sign consent is a breach on Android too.** Onboarding committed a pre-ticked moon-sign toggle as `true` even when the row was hidden, and it could trigger the OS prompt with every visible toggle off. The fix (commit only the toggles shown) is on `claude/consent-visible-toggles-only`, awaiting Tiago; §3.9 and §4 ("all four") need the 1.11 correction. Any one-time clear of the dormant `true` values is an H2 decision for Tiago.

## 🔴 Privacy 1.12 — the iOS release (feature 04, drafted 2026-10-10)

Two leading versions, not one: **1.11** (dreams, per-entry place, the on-device-copies and consent corrections) publishes for Android now; **1.12** (`privacy:1.12|terms:1.6`) publishes **before** the iOS submission, because App Review reads the live policy. Folding them would either hold Android hostage to iOS or publish an unbuilt Health feature for months. Draft: `.claude/legal/privacy-ios-release-draft.md`.

- **§3.2-quater [[Apple Health]]** — Tides is the controller of the write; its responsibility ends once the sample is in Health; treated as Art. 9 health data on explicit consent. A write-only on-device HealthKit write is **not "collected"** in Apple's sense, so the App Privacy label's Health row stays as it is on existing grounds. Recommendation D4: Delete account does **not** delete Health samples (they are the user's records and a promise could only be kept on some paths) — the delete screen says so instead, only on a device that has held write access.
- **Platform wording** — every astrology / birth-data sentence becomes "on Android, if you enable…", plus a paragraph for an iPhone user whose account holds Android astrology data (kept, not shown, export and deletion unchanged). Export and the deletion cascade are never platform-gated.
- **The in-app notice on iOS** hides the share, astrology choice, astrology switch, birth-removal and age-gate clauses, rewords the notifications ("three toggles") and location clauses, and adds one clause shown only to accounts holding Android birth data — built on `claude/ios-04-gates-legal-notice`. Re-seed the review demo account **after** 1.12 is live so it never sees the notice.
- **Request headers** (`X-Tides-Features`, platform, app version) get a short §3.8-ter disclosure.
- **D2 — Apple 5.1.2(i):** AI reflections are on by default; legal recommends an explicit first-run AI permission on iOS before the single remaining submission. Tiago's decision.

## 🔴 Legal is reviewed at the end now (Tiago, 2026-09-01)

A working-practice ruling, and it changes how every phase runs: **legal is the last step of
implementation, not a gate inside it.** Tiago's words — *"you care too much about legal, I never used
any application that is always asking or worried about the legal terms."*

- ⚠️ **Reinforced and widened 2026-09-01:** *"Any legal matter must be put apart in a document; those
  will be reviewed at the last phase of the implementation, just before the build and testing. Don't
  spend any token thinking about legal matters."* **This now includes the published-document rule** —
  `privacy.md` and `terms.md` are **not** edited mid-build any more; the row is added and the
  correction happens in the final pass. Safe because nothing has shipped: `main` still serves privacy
  1.5.1 / terms 1.3.2. The ledger's own header carried the old exception and was amended, because a
  file that tells agents to go and edit the policy mid-phase produces exactly that.
- An agent that meets a legal question **adds a row to `.claude/legal/DEFERRED-LEGAL-LEDGER.md` and
  keeps building.** It does not stop, does not redesign around the question, and does not interrupt
  Tiago mid-phase.
- The ledger is worked through **in one pass at the end**, with a qualified lawyer. Rows move to
  *Closed* with a date and a decision; they are never deleted, because the record of what was asked
  is worth as much as the answer.
- Its *Hard gates* table is the short list that can invalidate work if answered late — **L1** (is the
  questionnaire lawful at all), **L2** (minors), **L3** (LGPD), **L7** (the IP question, which goes to
  an IP lawyer, not a privacy one).

⚠️ **One rule stays live and is not deferrable.** A published document must never describe behaviour
the code does not have. `apps/web` serves `privacy.md` and `terms.md` **directly** out of
`.claude/legal/`, so editing one *is* publishing — and a build that changes behaviour a shipped
sentence already describes must fix that sentence in the same PR. That is a truthfulness rule, not a
compliance opinion.

**The rule has an in-app twin, found on the first build that tested it (2026-09-01).** The Phase 7
consent screen's `you.questions.terms.5` said the answers are kept *"until you remove them in
Settings, under Your data"* — the withdrawal leaf the continuum rework deletes. No published document
was involved, but a consent screen is read by a user exactly the way a policy is, so it was corrected
in the same change rather than deferred: elements 5 (retention) and 7 (erasure route) re-authored,
`QUESTION_CONSENT_VERSION` bumped `consent:1` → `consent:2` and `QUESTION_CONSENT_FINGERPRINT`
repinned. ⚠️ **Deleting a route is a copy change**, and the string that names it is usually nowhere
near the code being deleted — **and it is named in more than one place.** The same *Settings → Your
data* route was also published by `legal.notice.privacy.questions` in all four locales, found only
because a copy lane went looking for siblings rather than fixing the string it was handed. Its
sibling `legal.notice.privacy.questions-decline` was stale for a *second* reason: it described the
recorded decline row that the same change deletes. **When a route dies, grep the whole catalog for
it, in every locale** — one corrected sentence is not the job.

**It happened a third time the same session, and that is the number that makes it a pattern.** The
`declined` row was deleted server-side, and `privacy.md` §3.2-bis and §5 still told the user *"we
record only that you declined"* — in EN and in all three locale renderings, which `apps/web` serves to
`/es`, `/ca` and `/pt-br` directly — while `dpia-phase-7-questionnaire.md` §4.4 reasoned about the row
at length under Art. 6(1)(f), with a balancing and an Art. 21 route attached to a thing that no longer
exists. ⚠️ **The generalisation: deleting behaviour is a documentation change with a long tail, and
the tail is not in the file you are editing.** Three surfaces carried it — the consent screen, an
in-app legal notice, the published policy plus its DPIA — and each was found by a different lane
looking for something else. **Grep for the retired *fact*, not for the file you were pointed at**, and
expect a sentence built *on* that fact (a lawful basis, a retention period, an objection route) to
have lost its subject rather than to need rewording.

**The honest replacement is usually stronger, not softer.** A refusal now leaves no trace whatsoever,
which is a better sentence than the one it replaces — worth noticing, because the instinct when
correcting a privacy statement is to hedge toward the old wording.

> [!danger] ⚠️ **That sentence was true for two hours and fourteen minutes, and then was not — see *A refusal is recorded after all* below.**
> The `declined` **response row** was indeed deleted (09:38). The consent **decision columns** landed at 11:52 the same day and nobody read them back against this paragraph. The lesson survives its own example, but sharpened: **the honest replacement is only stronger while it stays true**, and a claim that processing does *not* happen is the most perishable sentence a privacy policy can contain — it is falsified by any later commit that adds a field, and nothing in the build will tell you.

⚠️ **The ledger has no allocator, and parallel lanes append to it.** `L13` was issued **twice** on
2026-09-01 and a third collision was avoided by hand within the hour. That is not cosmetic: the lawyer
pass works this list **by number**, so two rows sharing one is two questions where one gets answered.
The rule now written at the top of the file: **take the highest number plus one, and re-read the file
immediately before writing**; if you find a collision, renumber the *later* row and say so in the
commit. (The duplicate was resolved by moving the email-erasure row to **L17**.)

**Ledger rows added by the continuum rework (2026-09-01):** **L8** (no stated retention maximum once a
set is stale), **L10** (is *Delete account* plus the email route adequate for Art. 17 / Art. 7(3) on
special-category data, now that the per-feature withdrawal is gone), **L11** (a recurring ask and
consent-freeness), **L12** (dropping the recorded decline row entirely), **L13** (the corrected
consent elements 5 and 7), **L14** — the sharpest of them: the cadence line **may name no interval and
no elapsed time**, because a countdown is a streak in costume, so *"we will ask you again roughly every
N days"* is forbidden by design and owed by Art. 13. **The design constraint and the disclosure duty
point opposite ways.** Recorded, not resolved.

**Ledger rows added by the consent relocation (2026-09-01, later the same day; the list now runs to L34):** **L29** — the sharpest, and the one to read first: the published policy promised this consent is *"not taken from signing in"*, and **onboarding is the sign-up flow**, so the move is a reversal of a published commitment rather than the relocation of a screen. **L31** (a recorded refusal stops later writes but does not erase what is already held), **L32** (the onboarding consent write is fire-and-forget, so a dropped write leaves *asked* and *not asked* indistinguishable in the record), **L33** (a refusal at minute three is permanent and doorless, and neither the block nor the sub says so — **deliberate**: naming the finality in the breath before a refusal is a loss frame that pressures an Art. 9 consent toward *yes*), and **L34** — the new sub line is disclosure by its own justifying argument, yet sits **outside** the fingerprint guard watching the other six terms, so it can be reworded, weakened or deleted in any release with no failing test. The open question there is the guard, not the wording: a second, non-versioning watch would need to fail the build **without** implying a re-ask, since the version bump itself is a blocked action. ✅ **L34 is dissolved (2026-09-01) by removing what it guarded.** The sub existed only because the onboarding screen misled about *when* the questions arrive; on `intro-surface` they come **next**, so the sentence would have been false there. `onboarding.questions-consent.sub` is deleted in all four locales. **No new guard was needed** — the honest resolution was to delete the unguarded disclosure, not to watch it.

**L35, added when the questionnaire got its kill switch (2026-09-01).** The feature merges **dark**, and the onboarding consent screen goes dark with it — correctly, because a consent screen is a published document and collecting an Art. 9 consent for processing [[L1]] may delete is a stored `granted` with nothing behind it. **The consequence is the row:** everyone who onboards while it is dark lands on `never-asked`, and a never-asked account has no door back, so lighting the feature later reaches **nobody who arrived in the interim**. Turning the flag on is therefore not a one-line env change; any route back is a *new consent surface outside onboarding*, which spec §5.8's blocked-bump reasoning and §5.9 both assume does not exist. See [[Onboarding Flow]]. ✅ **L35 is dissolved (2026-09-01).** That *new consent surface outside onboarding* is exactly what Tiago's second ruling built: the act moved to `intro-surface` and the offer gate became `standing !== 'refused'`, so a `never-asked` account is offerable. Lighting the flag now reaches **every** account, including those created while it was dark. **Turning the questionnaire on is no longer a one-way door** — but it still waits on [[L1]].

**L36, from the footer-legibility ruling (2026-09-01).** Asks whether a consent *granted* under the build where the refusal pill was unreadable at 200% was **informed**, and whether the refusal was **free**. ⚠️ **Check the cheap disposal first:** the feature merges dark behind `QUESTIONS_ENABLED` ([[L35]]), so the exposed population may be **zero** — query `User.questionsConsentDecision` for `granted` rows before spending lawyer time on it. ✅ **Moot (2026-09-01): the population is zero and the screen no longer exists.** It went dark → deleted without `QUESTIONS_ENABLED` ever being true in production, so nobody granted while the un-grounded footer was reachable. ⚠️ The *rendering* fix outlived it and still matters: it landed in `PairedFooter` itself, so it protects `Name` and every other paired-footer surface. See [[Onboarding Flow]].

**L37, from the trial-ending spec (2026-09-01) — and it is a *store-review* question, not a data-protection one.** The moment tells the user that the **fourteen server-granted days** (`TRIAL_DAYS`) have ended, while the stores know of no trial at all: the introductory offer was **closed permanently on both platforms** (2026-08-11) precisely so the funnel would not carry two stacked free periods. The copy is scoped to the gift by naming its giver — the shipped institutional voice, *"the fourteen free days of Tides+ are given by us, not a store trial"* — which is what keeps the ending from appearing to contradict a store offer one tap later. Recorded so a reviewer sees the reasoning rather than reconstructing it. See [[Tides+ Monetization]].

## Documents (`.claude/legal/`)
- `DEFERRED-LEGAL-LEDGER.md` — **the ledger above.** Hard gates, open Phase 7 items, open
  pre-existing items (the Railway region, the Play/Apple category questions, the skipped 1.6, the
  sweep incident), and a Closed section.
- `privacy.md` — Privacy Policy
- `terms.md` — Terms of Service
- `in-app-strings.md` — in-app legal sheets / age-gating
- `dpia-crisis-screening.md` — DPIA for the crisis-response pipeline
- `lia-room-sky.md` — Art. 6(1)(f) legitimate-interests assessment for the room's sky (v1.5)
- `privacy-6.4-correction-draft.md` — the 1.5.1 correction, applied 2026-08-27
- `terms-1.3.2-draft.md` — the Terms correction, applied 2026-08-27; also the source of record for the weekly-sweep finding
- `privacy-1.6-memory-fact-draft.md` — `UserMemoryFact` disclosure. **Drafted 2026-08-27, applied 2026-09-07 inside privacy 1.8** (never shipped as its own 1.6 — see below). Its ES/CA/PT-BR blocks were the base for the 1.8 locale work rather than re-commissioned.
- `notice-clauses-1.4-1.5-draft.md` — the notice clause list; §2.5 **retired** by Tiago's 2026-08-27 ruling
- `privacy-dreams-draft.md` — Privacy **1.11** / Terms **1.6.2**, the Dream journal. **Untracked, main checkout only. A release blocker for PR #192** — see the top of this note.

## 🔴 Three-locale parity is doing review work, and the paragraph that opted out contradicts itself (2026-09-01)

`.claude/legal/pt-br/privacy.md:490`, §3.2-bis, the **"No Brasil"** paragraph — the LGPD section,
which **exists in no other locale**:

> *"Essas respostas **não saem do Brasil para lugar nenhum**: ficam no nosso servidor **na União
> Europeia** e em nenhum outro destino… de modo que **não há transferência internacional a analisar
> sob o art. 33** para elas."*

**It contradicts itself inside eleven words.** There is one server and it is in the EU, so *they do
not leave Brazil* is false about the code — the non-deferrable rule, independent of the law
underneath. And the conclusion is very likely backwards: storing a Brazilian's special-category data
on an EU server **is** a transfer under **LGPD arts. 33–36**, where the defensible position is a
lawful basis *for* the transfer, not its absence (ledger **L27**).

⚠️ **The finding is the generator, not the sentence.** Every other claim in that document exists in
four renderings, and writing the same fact four times is a review pass nobody scheduled — a
contradiction has to survive being said in four languages. **This paragraph had no sibling, so it was
never checked against one.** Any locale-only passage in a document set that is otherwise parallel
should be read as unreviewed by default, and that is a cheap standing check: *does this claim exist
in the other three?*

**The handling rule when a false clause sits on a contested question:** fix the falsehood, and **do
not substitute your own conclusion for the wrong one.** If a clause cannot be stated truthfully
without deciding something that is the lawyer's, state only the facts and leave the analysis on the
ledger. Replacing a wrong legal conclusion with a plausible one is how an agent's guess acquires the
authority of a published document.

**Resolved the same day, and *how* is the reusable part.** The sentence now reads *"Essas respostas
**têm um único destino**: ficam no nosso servidor na União Europeia e em nenhum outro lugar, e nunca
são enviadas a nenhum provedor de IA."* — the true thing the original was reaching for, assembled
from the paragraph's own surviving words. **The art. 33 conclusion was removed, not replaced.**
Storing a Brazilian's special-category data on an EU server needs a *basis* (art. 33 I adequacy, ANPD
standard clauses, or art. 33 VIII consent), and choosing among them is the lawyer's — so the
paragraph now names no position at all. Naming none is honest; naming a second wrong one is not.

**The sibling check, run structurally rather than by impression:** every LGPD/ANPD claim in
`pt-br/privacy.md` bucketed by section and compared against the same bucket in `en` / `es` / `ca`.
§6.4-bis, §6.6, §7.1, §10, §11 and §12 all have counterparts in all four locales. **§3.2-bis is a
population of one** — and it is the one that was wrong. That is the diagnosis confirmed, not assumed.

⚠️ **The DPIA was the origin, and the conclusion had five homes there, not one.** §4.5 was struck
*visibly* rather than silently — a DPIA records what was assessed, and a conclusion that quietly
vanishes destroys the record of having reached it — but striking §4.5 alone would have left the claim
alive in **four restatements**, three of them more likely to be read than §4.5 itself: the **§1
executive-summary table**, **§5.1**, the **§11 conclusion**, and **§12 finding 7**. 🔴 **A numbered
finding and a summary-table row are what a syncing agent copies**, so they are where a struck
conclusion comes back from. Each is now narrowed to the **GDPR Chapter V** question it was actually
about, with the LGPD position stated as open.

**One distinction worth keeping:** Condition B's *"the LGPD Art. 33 analysis re-opens"* limb is about
a **US** recipient and is genuinely closed today, because these answers never reach one. That is a
different question from Brazil→EU, so it was **scoped rather than narrowed** — the text now names
which question it answers, instead of letting *"re-open"* imply the general analysis was settled.
⚠️ **Two true-sounding sentences about "the transfer analysis" can be about two different transfers.** And §11's Railway bullet describes the EU server **only from the EU side** (*"nenhuma
transferência para fora do EEE"*) while §7.1, §6.4-bis and §11 all analyse the Brazil→US OpenAI flow
*as* a transfer with a named mechanism — so the document is now **silent** rather than wrong about
Brazil→EU. Silence was the correct interim state; resolving it is the same lawyer question (L27).

*(Found by the pt-BR copy lane, entirely outside its brief — the third time today a lane looking for
something else surfaced the more serious defect.)*

**The Catalan policy fix, same day, same shape:** the `passar de` defect (*couldn't care less*) was
in `ca/privacy.md` at **four** sites, not the two it was reported at — including the *In short* list,
the most-read paragraph in the document. The fourth, in §10, *looked* identical but was about the
onboarding birth-date screen, where the questionnaire's pass-verb ruling has no jurisdiction and the
house verb for skipping a **screen** applies instead (`ometre`, which the app already ships). ⚠️ **A
phrase-level defect is not a find-and-replace**: the right repair differed at each of the four sites,
and one of them was not the same defect at all.

## 🔴 The questionnaire's Art. 9 consent moves to onboarding (Tiago, 2026-09-01) — **reversed the same day**

> [!warning] **Superseded within hours by Tiago's second ruling: take it back out of onboarding.**
> *"Onboarding is endless, so instead of adding more steps, just remove it and add it to T&C."* The screen is deleted and the act now sits on the questions flow's own `intro-surface`, immediately before the first question. **This makes `privacy.md` §3.2-bis's *"on its own screen, before the first question"* truer rather than false**, and it dissolves **L34** and **L35** and moots **L36**. See [[Onboarding Flow]]. The ruling below is kept as the record of what was decided first.

> "Remove the consent screen. All the requests of permission and consent must be given when the user
> starts using the application. The only thing you must show on the 'consent page' instead of consent
> is an **explanation** (first time the user answers the questions) of what those questions are, what
> they serve, and why we recommend the user do them."

With **two active users** and the feature unshipped, Tiago ruled that existing users need no
migration. The in-flow consent surface becomes an explanation; the seven-element legal block moves to
onboarding as its own affirmative act.

⚠️ **This reverses a published promise, and that is different from relocating a screen.**
`privacy.md` §3.2-bis said, in EN / ES / PT-BR: *"We ask for that permission **on its own screen,
before the first question**, and we do not take it from anything else you have agreed to: **not from
signing in**, not from accepting this policy, and not from the Terms of Use."* Onboarding **is** the
sign-up flow. Three claims in one paragraph are falsified at once — the placement, the separation
from sign-in, and *we do not ask again*. Ledger **L29** records it as a decision rather than letting
it surface later as drift. **The `ca` rendering does not carry that sentence at all** — the same
sibling-parity gap as [[#🔴 Three-locale parity is doing review work, and the paragraph that opted out contradicts itself (2026-09-01)|§3.2-bis's Brazil paragraph]], one locale silent where three speak.

**The record, so the lawyer rules against what exists** (L30). Three nullable columns on `User` —
`questionsConsentAt`, `questionsConsentVersion`, `questionsConsentDecision` — giving **three**
distinguishable states, `never-asked | refused | granted`, because *never asked* and *asked and
refused* are different legal positions and a boolean loses one of them. Every ambiguous read (partial
row, unrecognised string) resolves to **`never-asked`**: a wrong guess must fail toward asking again,
never toward a manufactured consent. Existing rows are **not migrated** (H2). The answer row's
`consentVersion` is copied **server-side** from the stored value — a client-supplied version for a
consent the client did not collect is not evidence of anything.

🔴 **Why the refusal needed its own column rather than a sentinel:** a `'refused'` string in
`questionsConsentVersion` would have flowed straight into the stored answer row's evidence field, and
a *null* version meaning "refused" would make one absence mean two things — the exact ambiguity the
`null = never asked` discipline exists to prevent.

**The gate is server-side and fail-closed by construction** — a plugin-wide `preHandler` on the whole
router with explicit per-route exemption, so **a route added later is gated by its silence**, plus a
test that enumerates every route and asserts the exempt set. ⚠️ The standing rule this answers:
*unreachability is not a gate* — a surface that declines to render is not a refusal.

**Still open (L31):** a recorded refusal stops every later write but **does not erase the set already
held**. If Art. 7(3) / Art. 17 require erasure to follow a withdrawal of special-category consent,
that is a code change, not a copy change.

## Where the policy is actually published (audited 2026-07-28)
Every **already-shipped** build (v17 and earlier) has `PRIVACY_URL` / `TERMS_URL` compiled in from `apps/mobile/src/core/constants/app.constants.ts`, both pointing at **GitHub Pages** (`tiago-o-pinheiro.github.io/tides-legal/{privacy,terms}.html`). Play Console's data-safety form declares the same URL.

**Future builds point at the new site** (`96e4e2b`, on `claude/web-landing-site`): those two constants were replaced by `apps/mobile/src/core/constants/legal-urls.ts` — `SITE_ORIGIN` written once, plus `privacyUrl(locale)` / `termsUrl(locale)` building `tidesjournal.app/<locale>/{privacy,terms}`, so a Spanish reader gets the page in Spanish. Locale comes from the existing `useLanguage()` hook; unknown/empty/null falls back to `en`, so a broken path isn't constructible. Four call sites now exist — the onboarding terms line, the paywall legal footer, the settings documents leaf, and the legal-notice modal — and since `1e2dd494` all four go through **one** hook, `useOpenDocument` in `apps/mobile/src/common/hooks/`, which opens the document **in-app** (`expo-web-browser`) with a `Linking` fallback. Raw `Linking.openURL` on a legal URL is now a regression: it shipped broken once (see [[Known Issues & Fixes]]). See [[Public Site]].
- ✅ **The domain is live** (2026-07-28) — apex + `www` serve all routes over HTTPS, legal pages render v1.0. Shipping the repointed build is unblocked.
- ⚠️ `.claude/launch/data-safety-form.md` (local-only, untracked) still declares the **GitHub Pages** URL to Play. Repointing an externally-declared URL is a [[Agent Roster & Routing|tides-legal]] decision — pair it with the staleness question below.
- 🔴 **That file is no longer on disk** (checked 2026-08-07). `.gitignore:59-60` ignores `.claude/launch/`, so nothing flags its absence; commit `ccf4b4d9` untracked it saying "both remain on disk", and it has since gone. Recover with `git show ccf4b4d9^:.claude/launch/data-safety-form.md`. Until it is back there is no repo copy to diff the policy against before a Play submission, and the Data Safety answers must match the policy exactly.

> [!danger] Those URLs can never be retired
> Every shipped build — v17 and earlier — links to them from Settings. Per the **never ship a breaking change** rule, `apps/web` serving `/privacy` and `/terms` is a **mirror, not a move**. Retiring GitHub Pages requires a mobile release repointing `app.constants.ts` first, and even then old clients keep hitting the old URLs.

> [!danger] 🔴 Play Console may still be pointed at the frozen copy (found 2026-08-27)
> The 2026-07-28 consolidation decision had two steps. **Step one is done** —
> `apps/mobile/src/core/constants/legal-urls.ts` sets `SITE_ORIGIN = 'https://tidesjournal.app'`,
> so the shipped app opens `tidesjournal.app/{locale}/privacy`, rendered from `.claude/legal/`.
> **Step two — repointing the Play Console field — has no evidence of having happened**, and
> `.claude/launch/data-safety-form.md` still recorded the GitHub Pages URL as the declared policy
> until it was corrected on 2026-08-27.
>
> **Why this outranks the wording corrections.** `/Users/tiago/Personal/Dev/tides-legal/privacy.md`
> — a *separate repo* — is dated **`2026-05-20`**. That predates **1.0** and therefore every version
> since: the Apple disclosure, the room's sky, and the 1.5.1 exhaustiveness correction. If the Play
> field still points there, **Google is being shown a policy that still contains the falsehood
> 1.5.1 just removed** — and the whole reconciliation exercise fails at the single point where it
> is enforceable by a platform rather than merely embarrassing.
>
> **Verify by hand, because no grep will ever surface it:** Play Console → Tides → *Policy* → **App
> content** → *Privacy policy* → the URL field. It must read
> `https://tidesjournal.app/en/privacy`. The Data Safety *deletion-request* URL is a second field
> with the same problem — it must read
> `https://tidesjournal.app/en/privacy#8-how-to-exercise-your-rights`, and `apps/web` slugifies
> heading text, so **open the anchor and confirm it lands** before pasting it.
>
> This does not conflict with *"those URLs can never be retired"* below. Old clients keep hitting
> GitHub Pages and it must keep answering; what changes is only which URL Tides **declares to
> Google**. Mirror, not move — and the declaration should name the current document.

**The GitHub Pages copy is frozen and stale** — dated **2026-05-20**, it discloses **none** of RevenueCat, Tides+ / purchase data, the safety screening, or the stored `safetyFlag`, all of which are shipped. Tiago's decision (2026-07-28): **consolidate on the domain** — ship a build pointing at tidesjournal.app, repoint Play Console, then retire the old URLs. Order matters; retiring before Play is repointed is a takedown risk.

## Privacy **1.9** + Terms **1.6** — the documents catch up with the shipped app (2026-09-16)

The pre-submission gap analysis (`.claude/legal/pre-submission-legal-diff-2026-09-16.md`) found that
**both published documents affirmatively denied email authentication** — privacy §7 *"Tides does not
send you email… there is no password"*, terms *"Tides has no password of its own"* — while email
sign-up/login/recovery ships on `main` with `EMAIL_AUTH_ENABLED` **default-on** (`services/auth/config.ts`
treats unset or misspelt as enabled). **Resend, Inc.** sent every confirmation and recovery mail as an
undisclosed sub-processor in a fifth country. Also false: privacy §3.3's *"partial birth data is still
computed from"* (the layer has been complete-data-only since 2026-09-10), and the questionnaire
described in the present tense while dark behind `QUESTIONS_ENABLED=false` (the Terms had the
conditional *"may offer"* register; the policy and the in-app notice string did not).

**Privacy 1.9** (`edb001ee`, EN/ES/PT-BR): folds the 1.9 email-auth draft with its two self-blocks
cleared (L49 timing-distinguishable `/email/forgot` → `burnDecoyDerivation()` on every path; L50 → hourly
token purge from `main.ts`), discloses Resend in §6/§11 with the data-region sentence **bracketed
`[PENDING TIAGO]`** (Resend dashboard → Domains → sending domain → region; US means an SCC clause),
corrects §3.3 to the complete-bundle rule, and moves the questionnaire to the conditional register
without thinning the Art. 9 disclosure. Withdrawal of questionnaire consent is by email or by deleting the
account — the in-app withdrawal door and DELETE endpoint were removed in `eac4977f` (2026-09-01).
**Terms 1.6** (`f47d62c4`, EN/ES/PT-BR): folds the 1.6 email-auth draft, and §2 and §3-bis.1 stop naming astrology as constitutive of the service — Tides is a private journal of the sky (moon, light, weather, season) with astrology an optional layer the user switches on; Tides+ gates *depth*, never the layer; §3-bis stays dormant and the no-"forever" discipline holds. The horoscope/astrology disclosures and §4's disclaimer are **not** thinned — §4 is the liability shield. `in-app-strings.md` carries the 1.9/1.6 notice line ×3 and `DEFERRED-LEGAL-LEDGER.md` records the cycle (`3b963b0c`): L49/L50 closed by code, everything else still open.

**Privacy 1.9.1** (`cfcd6cf4`, 2026-09-17): the encrypted on-device edit draft that `2d9a98d4` introduced
(mood, intensity and up to 500 characters of reflection, 5,000 from the 2026-10-21 trial, held only when the user takes *Keep for later*,
never transmitted, erased on save / discard / sign-out / deletion — verified in `persistedCaches`) is now
disclosed in §3.2 *Where stored* and in §5's device-only list. Third digit, no notice. The reasoning that
made it necessary: §5's device-only enumeration presents itself as complete, and the widget paragraph in
§3.2 is the precedent for disclosing local-only content — and the draft carries the user's words, which
the widget deliberately does not.

**Privacy 1.9.2** (`b2a07357`): Tiago verified both regions on 2026-09-17 — Resend sends from its EU data region
(Ireland), Railway's `tides-mobile` service is `eu-west`. The Resend SCCs stay: a US company's staff access
to an EU region is still a Chapter V transfer even though the data does not move. R1/L48/L52 closed; L42
(the DPA as accepted) and L46 (the bounce-suppression list) remain with the lawyer.

**Version discipline.** `LEGAL_NOTICE_VERSION` is now `'privacy:1.9|terms:1.6'` (`090e38b0`, a re-show;
Tiago confirms in board §6.3). ⚠️ `LEGAL_NOTICE_PUBLISHED_AT` still reads `2026-09-07T11:00:00Z`, so the
asymmetric trap is **armed**: a client built with that pair silently acks 1.9/1.6 for every account created
after 2026-09-07. It is a compiled client constant, so the sequence is merge → `tides-web` redeploys →
one commit setting the measured instant → only then cut the build (`CHECK-LIST.md` §0 step 7) — see
[[LEGAL_NOTICE_PUBLISHED_AT is asymmetric]].

**Found alongside, not legal copy:** `foundingMember` is declared, migrated and read but **never
written** — terms §3-bis.13's promise protected nobody (board B-023 + a production backfill for Tiago);
the email account-creation screen renders **no Terms/Privacy link** (build 4 was rejected under 3.1.2
for exactly that; B-022). Still with the lawyer: L1, L40 (Catalan consumer-code documentation),
L42 (Resend DPA — *no DPA, no first email*), L44–L48, S1.

## Privacy **1.8** + Terms **1.5** — the record we never described (2026-09-07, PR #154)

**Not merged at time of writing.** `apps/web` serves `.claude/legal/` live, so **the merge is the
publication** — and this one wants a qualified data-protection lawyer first.

**What forced it.** The Railway flags for *Tides+ off while small* went live 2026-09-06 (see
[[Tides+ Monetization]]) and falsified two published sentences: privacy §6.4 bounded the memory
digest **and its extraction call** to *"Tides+ accounts only"*, and terms §3-bis.4 said the trial
*"ends by itself after fourteen days"*. `effectiveIsPremium` ORs `freeWhileSmall()`, so both now run
on every account with AI reflections on — 82 rather than a handful. Behaviour shipped a day before
the document, which inverts **H3**; §12 says so rather than glossing it.

**🔴 The real exposure was older than the flag.** `UserMemoryFact` had **never been disclosed**, and
1.7.1 admitted it in its own voice: *"this document does not yet describe keeping it … it is being
written for the next version."* Those two *"Tides+ accounts only"* phrases were therefore **the only
published sentence bounding who an undisclosed storage operation applied to** — which is what makes
this a minor bump with a notice rather than a patch. 1.7 also promised the disclosure would arrive
*"on its own, under its own number"*; it did not, and the changelog states that too.

**Four defects found that predate the flag**, all live on the site until this merges: a stray
`coordinate;` fragment in **the first bullet of the summary**; §4's *"paying changes what you can
see, not what we collect about you"*, inaccurate since 1.0; the summary's *"no profile of you"*,
contradicting §3.2 since 1.7 rewrote §3.2 alone; and two *"until this version"* pointers meaning
1.5.1. Plus, pt-BR only: the policy sent readers to a tab called **Jornada** six times where the
shipped `nav.journey` is **Caminho** — ES (`Viaje`) and CA (`Camí`) both matched theirs, so it was an
isolated defect, not a convention question.

**The grandfather undertaking (terms §3-bis.13) is price-only by construction** — *we will not begin
charging an account that existed while Tides+ was switched off* — subordinated to §7, and it does
**not** flip back on reactivation. **Never "forever"**: a promotional claim of permanence becomes a
contract term (TRLGDCU Art. 61; CDC arts. 30/48). Three convergences worth keeping, each reached
independently by a different translator:

1. All three chose a verb about **our future act** (`no empezaremos a cobrar` / `no començarem a
   cobrar` / `não vamos começar a cobrar`), never a predicate about the service.
2. All three **rejected** `suspendido`/`suspès`/`suspenso` for *"switched off"* — it collides with
   **account suspension for breach** in §9, putting the commercial state and the punitive sanction
   under one word in one contract. Settled on `desactivado`/`desactivat`/`desativado`.
3. Catalan found a pronoun trap English cannot have: in *"cap compte que ja existís mentre estava
   desactivat"* the nearest masculine antecedent is **`compte`**, so it reads *"an account that
   existed while the account was deactivated"* — meaningless, and it shrinks the protected
   population to nobody. Subject repeated at all three sites.

Also: the free-core sentence carried its **own** permanence promise in every locale (*"seguirá
siéndolo"* / *"continuarà sent-ho"* / *"continua gratuito"*) — the same Art. 61 problem, hiding in
the paragraph nobody was auditing. Now present-tense.

**Version discipline.** `LEGAL_NOTICE_VERSION` → `'privacy:1.8|terms:1.5'` **plus four new clause
blocks** in `legal-notice-blocks.ts` — without the blocks the strings render nowhere and the notice
is suppressed entirely, the exact failure its spec guards. 🔴 `LEGAL_NOTICE_PUBLISHED_AT` is a
**placeholder**, and its two failure directions are **not** symmetric.
`use-legal-notice-modal.ts` computes `predatesPublication = createdAt < LEGAL_NOTICE_EFFECTIVE_AT`,
and an account that does *not* predate it is `markLegalNoticeAcknowledged`-ed **silently**. So a past
value **marks accounts as having accepted a document they never saw**; a future value only
over-shows, which the file's own comment calls recoverable. Compounding it, `legal-notice.spec.ts:214` **forbids the safe
direction** by asserting the instant is already past. It is therefore impossible to set correctly
before publication; set it in a follow-up after merging.

**Regulator framing, unsoftened:** no new field is collected and the lawful basis is unchanged, but a
**derived** category is now generated for a population it wasn't — an Arts. 13–14 disclosure
currently owed — and *"we began processing more about people because we switched off the paywall"* is
a commercial reason, not a necessity argument. The 6(1)(b) weakness is conceded aloud in §3.7-bis.

Working draft, open items and the lawyer caveat: `.claude/legal/free-while-small-addendum-draft-2026-09-07.md`.

## Privacy **1.7.1** — a refusal is recorded after all (2026-09-01)

**The first correction made to an already-published Tides document.** Every earlier one was caught
before publication; this one was not. `main` serves **1.7**, [[Public Site]] renders `.claude/legal/`
directly, so the wrong sentence was **public**.

**What was false.** §3.2-bis promised *"nothing about a refusal reaches our server in any form, not a
row, not a field, not a flag."* Three columns on `User` — `questionsConsentAt`,
`questionsConsentVersion`, `questionsConsentDecision` — are written on **both** decisions, and
`'refused'` is one of the two values the decision column takes.

**How it happened, and it is the whole lesson.** Both commits are 2026-09-01 and both are correct in
isolation: `7bd9216b` (09:38) wrote the paragraph for the removal of the `declined` **response row**;
`e1b1c389` (11:52) made the refusal *"its own recorded act"* with the three columns. **Nobody read the
second against the first.** A negative claim — *we do not store X* — is falsified by any later commit
that adds a field, and no test, type or review step connects the two.

**Disclosed, not deleted — and that was the ruling worth keeping.** The alternative was to make
`decline` write nothing. It was rejected because **a refusal that is not recorded cannot be
honoured**: the offer would return on a second device or after a reinstall and the person who said no
would have to say it again. So the record stays and the document changes. §3.2-bis now states the
three fields, the **Art. 6(1)(f)** basis for the record (distinct from the **Art. 9(2)(a)** consent
covering the answers — a refusal to answer is not itself health data), retention, the export field
names, and the **Art. 21** objection route with its one honest consequence: *erase the record and the
offer can return.* §7 lists three legitimate-interest processings, not two; §5, §8 and the *In short*
bullet follow; and *How the offer behaves* now separates the **three** suppressions — opening (that
phone, a while), answering (everywhere, until stale), refusing (everywhere, for good) — where it had
described only the first two.

**Version discipline.** Privacy → **1.7.1** in all four locales, and `LEGAL_NOTICE_VERSION` stays
`'privacy:1.7|terms:1.4'`. The constant tracks **major.minor only**, so a third digit corrects the
published text **without re-showing the changelog to every user** — which is right here, because
nothing collected, processed or owed changed; only the description did. ⚠️ The mitigating fact has a
shelf life: `QUESTIONS_ENABLED` has never been true in production, so **no user could reach the
decline path** while the sentence was wrong. That argument expires the day the flag is lit.

**Filed as L38**, and the ledger's preamble gained the distinction it turns on: the deferral rule
governs **questions** — a doubt goes in the table and the build continues — but it does **not** govern
**falsehoods**. A document that states something the code does not do is corrected in the release that
made it false, not at the end of the phase.

---

## Privacy **1.7** + Terms **1.4** — the questionnaire published (2026-08-31, slice B4.1)

Editing `.claude/legal/**` **is publishing** ([[Public Site]] serves it), and the questionnaire is
mounted with **no kill switch** — so the documents and the behaviour ship in **one release** (Q6/H3).

**What moved.** `privacy.md` → **1.7** and `terms.md` → **1.4**, all four locales each;
`LEGAL_NOTICE_VERSION` → `'privacy:1.7|terms:1.4'` (**major.minor only**, string equality —
a third digit re-shows the notice to everyone); five new notice clauses in all four dictionaries
plus their `LEGAL_NOTICE_BLOCKS` entries; the Play §B.3 note and §B.12 inventory; the Apple Health
note. **No Play or Apple *answer* moved** — narrative only.

**Privacy §3.2-bis** is the new section: six optional questions, **Art. 6(1)(a) + Art. 9(2)(a)
explicit consent**, EU-only storage, never any AI provider, withdrawal **deletes** (never the
`astrologyEnabled` hide-only shape), the under-16 suppression described as *a check against a
volunteered date, not an age check*, and the one number — a **count of items answered**, which
cannot depend on which options were chosen.

### 🔴 Corrected 2026-09-01, before publication — the continuum rework falsified nine sites per locale

⚠️ **Read the paragraph above as history.** *"Withdrawal **deletes**"* is no longer what the code
does: there is no withdrawal control at all. ⚠️ **And read *"a decline is no longer recorded"* as history too** — it was true of the response row and became false the same day, when the three `User` consent columns landed. Corrected in **privacy 1.7.1**; see *A refusal is recorded after all* below. Neither document
had shipped (`main` still serves **1.5.1 / 1.3.2**), so **no user ever read the false text** — the
correction is about what must not ship.

**Per locale, in `privacy.md` — nine sites each:** the *In short* bullet · §3.2-bis's whole *"if you
say no, one thing is written down"* paragraph · §3.2-bis *How the offer behaves* · §3.2-bis *How
long* · the §5 retention bullet (**deleted outright**) · §7's Art. 21 list (*three* legitimate
interests → **two**) · §8's export parenthetical · §8's *"the one thing we do not remove is the note
recording a refusal"* · §12's 1.7 entry. **`terms.md`, two sites each.** Versions stay **1.7 / 1.4**
— they were never published, so nothing is owed a bump; only `Last updated` moves.

**Four passages lost their subject and were removed rather than reworded:** the decline row's
Art. 6(1)(f) basis, its balancing, its Art. 21 objection route, and its retention line. ⚠️ **A
lawful basis attached to a deleted processing does not need new wording — it needs deleting.**
Rewording it produces a document that reasons carefully about nothing.

**The replacement register is stronger, not softer** — *"nothing about a refusal reaches our server
in any form, not a row, not a field, not a flag."* Worth noticing, because the instinct when
correcting a privacy statement is to hedge back toward the sentence being replaced.

> [!danger] ⚠️ **The sentence quoted approvingly above is the one that turned out to be false.**
> This is its **second** appearance in this note as a model to imitate (the first is near the top), which is itself the finding: a good sentence gets quoted, and the quotations do not get re-checked when the fact underneath them moves. It was retired in **privacy 1.7.1** the same day it was written — the columns landed two hours later. Read the register lesson, **not** the example. See *A refusal is recorded after all*.

**Two knock-ons that could not be avoided.** One sentence welded the decline fact to the
*one-time-offer* fact, so §3.2-bis now describes the **recurrence** — deliberately **without naming
`freshnessDays`**, the `TRIAL_DAYS` hazard applied (a number in a document that must then track a
constant forever). And once recurrence is stated, *How long* had to say a new set replaces the
previous one, or the document implies two sets coexist.

**`dpia-phase-7-questionnaire.md`:** §4.4 **struck** with its entire Art. 6(1)(f) analysis; §2.4,
§2.5, §2.8, §3.1, §3.3, the §7 Art. 21 row, R11 and finding 9 corrected; R11 restated as **accepted
by design, not mitigated**. ⚠️ It carries a dated block naming what was *not* reworked — every
passage describing the deleted withdrawal control — and `phase-7-instrument-assessment.md` is stale
the same way (ledger **L23**).

**Two rulings from the same pass that a future sweep will otherwise get wrong.**

- 🔴 **"Deleted rather than hidden" is NOT a dead contrast — do not sweep it out of the documents.**
  It lost its referent only in `legal.notice.privacy.questions`, whose named route became *account
  deletion*. **The email erasure route survived**, and privacy §8 (*"we do not ask why, we delete
  rather than hide"*), §3.2-bis (*"we delete them rather than hide them, and we tell you when it is
  done"*) and `terms.md` §5 all still promise it of that route — live, kept promises about the one
  erasure route a person can actually invoke. ⚠️ **When a route dies, the phrases attached to it die
  only where that route was the subject.** The correction and the over-correction look identical
  from a grep.
- **The Q9 word ban is on *predicating*, not on the words.** `legal.notice.terms.questions` says the
  questions are *"not a test, a screening, an assessment or a diagnosis"* — spec §14 bans those words
  *said about Tides' own items*, and this predicates their **negation**, which is the disclosure the
  ban exists to make possible. Stripping them would leave the notice announcing a Terms paragraph
  while omitting the only thing that paragraph says. **A future Q9 sweep must not flag this string**
  (recorded in the copy doc §7.6.4 and on the ledger).
- **The route is named twice in the notice, never three times.** The privacy clause carries the
  lifted `Delete account` coda and `legal.notice.deletion` repeats it as the coda proper; the
  argument for the second occurrence — a user may dismiss before reaching the end, since
  `use-legal-notice-modal.ts` writes the acknowledgement on `onDismiss` with **no read-to-the-end
  gate** — is spent once the clause above already carries it.

**One notice key was deleted rather than corrected.** `legal.notice.privacy.questions-decline` made
four propositions and **all four are now false with no true replacement**: nothing is written on a
decline, the offer *does* return, there is no "delete your answers later", and the Art. 21 objection
has no subject. ⚠️ **A change notice tells a user what a document now says — it does not advertise
the absence of a processing they were never told about**, and `main` carries no questions block, so
no retraction is owed. Removing a notice clause **must not move `LEGAL_NOTICE_VERSION` on its own**:
that burns the notice for every account that already acknowledged it.

**Three things the drafted clauses got wrong against the build, corrected here rather than shipped.**
1. The draft said there is *"no number… not calculated behind the scenes either."* `answeredItemCount`
   exists. §3.2-bis now names it and says why it is a count of acts, not a measure of a person.
2. The draft's *"we write your answers down only when you finish"* is true of **answers** and silent
   about **the decline row**. A refusal writes a `QuestionSetResponse` with `outcome: 'declined'`,
   and `deleteAnswersForUser` deletes only `outcome: 'kept'` — **a refusal survives a withdrawal, on
   purpose**. It is disclosed in its own paragraph, on **Art. 6(1)(f)** with an **Art. 21** route,
   and added to §5 retention, §7's Art. 21 list (two legitimate-interest processes → **three**) and §8.
3. Withdrawal **erases the suppression signal along with the answers**, so on a new phone, after a
   reinstall, or after a sign-out the offer can appear once more. The policy says so; the draft's
   *"we do not invite you to answer again"* would have been false.

**§3.2's *"we do not profile you"* is replaced, not softened** — it was already false before Phase 7
([[Memory Foundation]]). The replacement names the **You** drawing as profiling under **Art. 4(4)**
and then says exactly what it is not (**not** Art. 22). It says *a* picture rather than *one*
picture, because **1.6 is still unpublished** and the memory record remains undisclosed.

**§10's *"the date-of-birth field is the gate"* is corrected** in the same release — owed regardless
of Phase 7, since the DOB screen is skippable and the field is a constraint on a volunteered value.

**1.6 is skipped, and §12 says so out loud.** 1.5.1 publicly promised the memory-record disclosure
"in the next version". 1.7 is the next version and does not carry it, so §12 records the debt rather
than letting a skipped number imply nothing is missing. **1.6 still publishes on its own.**

**The register for the AI condition, everywhere it is described:** the two guards
(`questions-table-reach.spec.ts`) cannot see raw SQL, a second `EntityRepository` subclass over the
same model, a non-relative import, an unknown AI root, or an indirect copy into another table — so
it is **a human commitment with machine assistance, not a machine-enforced invariant**.

⚠️ `LEGAL_NOTICE_PUBLISHED_AT` was set to `2026-08-31T18:57:07Z`. If `main` is deployed materially
later, **bump it to the real instant** — an early value silently acknowledges accounts that never saw
the notice. ⚠️ **L1–L10 remain open with the lawyer, and L1 can end the feature.**

## 🔴 Phase 7 opens a second Art. 9 gate — the assessment (2026-08-29)

`.claude/legal/phase-7-instrument-assessment.md` (v0.2) gates the questionnaire on the
[[Eco Substance Roadmap|You surface]]. Verdict: **go, with ten permanent constraints, four of them
hard blockers.** Four rulings matter beyond Phase 7.

**The roadmap's instrument is rejected on copyright.** WHO-5 is **CC BY-NC-SA 3.0 IGO**, and a
Tides-voice rewording is exactly what that licence calls an *adaptation* — which takes the licence.
**NonCommercial** bites (Tides' own planning documents state conversion and store-appeal purposes in
writing) and **ShareAlike** is fatal on its own inside a closed commercial codebase. Attribution
alone is unlicensed use with a credit line, and citing WHO would import WHO's printed depression
cut-off into Tides' own record. The escape is **original items informed only by the construct** —
constructs are not copyrightable, expression is — operationalised as a five-part test (A1–A5) and
five authoring gates (G0–G4). The finding worth carrying: **that same move solves the
depression-screener problem**, because original items inherit none of WHO-5's psychometrics. One
move, two problems, no trade-off.

**Article 9: yes — by design, not by risk.** Every response is a health-relevant self-report on a
scale Tides chose. Classification does not turn on purpose: *OT* and *Lindenapotheke*, both already
cited in Tides' published policy, hold intention irrelevant to Art. 9(1). Only **Art. 9(2)(a)
explicit consent** is available. **This opens a second lawyer gate**, distinct from the open
`safetyFlag` one — that gate asks whether a *derived* signal may be retained on opt-out; this asks
whether Tides may **solicit** Art. 9 data at all. It is **L1**, and it can end the feature.

**Health app: no** — conditional on four things, the load-bearing one being that **no score is ever
computed** (not merely not displayed: no sum, no total, no percentage, no band, not in a test
fixture). No Play Data Safety or Apple App Privacy *answer* moves, but two narrative notes must be
rewritten and the Play §B.3 sentence *"'Health info' means clinical or physiological data, which
Tides does not process"* **becomes false**.

**Profiling: yes** (Art. 4(4)), though not Art. 22 automated decision-making. Privacy **§3.2 *"we do
not profile you"* was already false before Phase 7** — the [[Eco Substance Roadmap|UserMemoryFact]]
finding — and must be **replaced, not softened**. Documents owed: `privacy.md` → **1.7** (substantive,
in-app notice owed), `terms.md` → **1.4**, all four locales each, plus a **sibling DPIA**
(`dpia-phase-7-questionnaire.md`), not an amendment to the crisis-screening one.

**Owed regardless of Phase 7:** the **§10 age correction**. Privacy overstates the age posture — the
DOB step is *skippable*, so there is no effective age gate, only a wheel that refuses under-13. Draft
in §8.4. Phase 7 makes the gap materially worse rather than causing it, and it is **L2**, the
second-most-likely reason the feature does not ship in this form.

**Eight lawyer questions, L1–L8**, numbered to quote straight into the existing engagement. **L7
(copyright scope) routes to an IP lawyer, not the DP lawyer.**

**The storage fork is decided: server sync (Tiago, 2026-08-31).** The assessment's §5.3 recommendation
stands — the transfer analysis is genuinely empty (Railway `eu-west`, Sentry Frankfurt, no new
sub-processor, no new recipient, no SCCs), and export and deletion are one file each on patterns the
schema already carries nine times. So the *marginal* compliance cost of syncing over device-only is a
DPIA and a consent screen, **both of which device-only needed anyway**, while device-only alone bought a
permanent product defect: the affect map is a server read and comes back after a reinstall, so the
answers not coming back would make the portrait silently blunter exactly when continuity matters most,
and the app would re-ask questions it had already been told the answers to.

⚠️ **The ruling is conditional and the condition is permanent.** Server storage is licensed **only**
because the answers stay in the EU and **never enter an AI prompt** (**Q2**, **Q7**). If either changes,
§5 is void and re-runs. No prompt builder, no digest, no weekly sweep and no memory extraction may read
that table — this is the kind of rule that will look like an obstacle to someone implementing quickly.

⚠️ **Say the minimisation counter-argument out loud in the DPIA rather than hoping nobody asks it.** A
regulator will observe that device-only was the Art. 5(1)(c) minimising option. The answer: minimisation
means not holding data you do not need *for the purpose*, and the stated purpose — a portrait that
sharpens over years and survives a device change — genuinely requires persistence beyond the device.
Device-only would have served a narrower purpose while presenting itself as the same feature.

🔴 **A glossary row would have downgraded the Art. 9 condition, with the glossary's authority behind it
(found 2026-08-31).** `.claude/legal/ca/GLOSSARY.md` maps *explicit consent* → **`consentiment exprés`**
as a single row. The **shipped** Catalan privacy policy does not: it uses **`exprés` for Art. 6(1)(a)**
and **`explícit` for Art. 9(2)(a)**, consistently. Those are different standards — Art. 6 requires
*unambiguous* consent, Art. 9 requires *explicit* consent, and **Art. 9(2)(a) is the only available
condition** for the questionnaire's data.

So the glossary hands a future re-author the **weaker word for the stronger requirement**, and the
resulting string would be a valid-looking Art. 6 consent standing in for an Art. 9 condition that does
not exist. The translator who found it used `explícit` anyway; **the next one would have a source
document telling them the weaker word was right.** Being split per article, with ES (*expreso* /
*explícito*) and PT-BR (*expresso* / *explícito*) checked for the same collapse.

⚠️ **The general shape, worth more than the row:** a glossary is a *source of authority*, so an error in
one does not merely allow a wrong string — it **licenses** it, and it does so most effectively against a
careful author working at speed. Terms that map to distinct legal standards must never share a row.

**The root cause is sharper than the row, and it changes how glossaries must be keyed.** The **English**
policy writes *"explicit consent"* in **both** places — at the Art. 6(1)(a) line (`privacy.md:459`) and
at the Art. 9(2)(a) line (`:1665`). So a glossary keyed on the **English string** *structurally cannot*
produce the right Catalan: one source phrase, two legal standards, no discriminator. **The key has to be
the article cited, not the wording**, and all three glossaries are now bound that way. The old row had
absorbed a *third* sense as well — its anchor pointed at the Terms price-change clause, where Catalan
reads `conformitat expressa`, which is consumer law rather than a GDPR basis.

**The tidier fix was refused, correctly.** ES and PT-BR look like the same collapse, and splitting them
into *expreso* / *expresso* would have been linguistically neater — but both **published** policies use
`explícito` at *both* articles, so the split would have instructed a future re-author to write a word
that contradicts a live document. They were bound to articles instead, with `explícito` mandatory for
Art. 9 and introducing `expreso`/`expresso` at Art. 6 named as **a document revision with its own version
bump, not a translation call**. PT-BR also gained the row it never had: **LGPD art. 11, I —
`consentimento específico e destacado`**, which had only existed under art. 33, VIII, the wrong home for
its art. 11 meaning.

⚠️ **A published-document question for the lawyer, flagged and deliberately not fixed.** `privacy.md:459`
and its ES/PT-BR renderings describe an **Art. 6(1)(a)** consent as *"explicit"*. Art. 6(1)(a) requires
only **unambiguous** consent (Art. 4(11)); *explicit* is the Art. 9(2)(a) threshold. Catalan is the only
locale that avoided it, via `exprés`. It **over**-describes Tides' own standard rather than under-
describing it, so nobody is harmed — but it is the exact confusion that produced the glossary defect, it
sits in a **published** document, and it is recorded in the glossaries as *"for the lawyer, not the
translator"* precisely so nobody corrects it mid-translation. It belongs with **L1–L8** and is its own
release.

## The Phase 7 DPIA — a sibling, not an amendment (2026-08-31)

`.claude/legal/dpia-phase-7-questionnaire.md` (v0.1). A **sibling** to the crisis-screening DPIA because
the two processings differ at the root: the crisis screening **derives** a signal from text written for
another purpose; this one **solicits** special-category data on purpose, behind a consent screen built for
it. ⚠️ **L6 asks the lawyer to confirm that choice** — the document says so in its own opening caveat.

**How it answers the minimisation argument, which a template would have skipped.** A regulator will
observe that **device-only was the Art. 5(1)(c) minimising option and was not chosen.** The answer:
minimisation is a test *relative to a stated purpose*, and the purpose — a portrait that sharpens over
years and survives a device change — requires persistence beyond the device. Concretely: the rest of the
map is already a server read, so device-only answers would be **the one part that did not come back**; the
app would **re-ask questions it had already been told**, which is a worse Art. 9 outcome than retaining;
and the fragility falls exactly in the low-entry window where the contribution matters most. ⚠️ Then the
honest limit, which is why the section works: device-only **would** still have been a smaller blast
radius — what it would not have been is a smaller *processing*. The trade is named as a trade.

🔴 **Two things the code forced that the assessment had not analysed.**

- **A refusal writes a row, and it survives a withdrawal on purpose.** `outcome: 'declined'` with zero
  answers; `deleteAnswersForUser` deletes only `outcome: 'kept'`. That is the no-re-ask reasoning holding
  — forgetting a refusal is how a refusal becomes a fresh ask. It is **not Art. 9 data**; the DPIA gives
  it Art. 6(1)(f) with a balancing and an Art. 21 route. ⚠️ **The drafted Privacy §3.2-bis does not
  disclose it** — *"we write your answers down only when you finish and confirm"* is true about answers
  and **incomplete about the row**.
- **The one number that crosses the wire.** `answeredItemCount` drives the haze credit, so the DPIA states
  Q1 precisely — *no value derived from the **content** of the answers* — rather than claiming no number
  exists. `readAnswerKinds` projects to `kind` before counting and **structurally cannot see an
  `optionId`**.

⚠️ **The region is an assumption wearing a citation.** Privacy §11/§6.2 assert Railway `eu-west`, and
**there is no region field anywhere in the repo** — while the whole no-transfer conclusion and half the
conditional storage ruling rest on it. Sentry's EU region *is* verifiable (its DSN contains `.de.`).
**This belongs on the Console list beside V1 and V4.**

🔴 **The feature is mounted with no kill switch**, which is exactly why the behaviour and the 1.7/1.4
documents must ship in **one release**: if the documents slip there is no flag to turn the behaviour off.
And the DPIA's fairness analysis **depends on the *"we do not profile you"* replacement landing** — that
statement was already false before Phase 7 and must be **replaced, not softened**.

**The sentence to keep about the AI-prompt guard:** it is **a human commitment with machine assistance,
not a machine-enforced invariant.** The DPIA carries the guard's stated blind spots *and* found a new one
— `EntityRepository` reaches Prisma by **computed access**, so a subclass typed to the model matches
neither string pattern the guard looks for. ⚠️ **A control described as stronger than it is, is worse than
one described accurately.**

**Nothing else in the gate moved.** L1–L8 are all still open — plus **L9** (the consent record's timestamp
is the *write* time at the end of the flow, minutes after the press) and **L10** (the Settings door
surviving a decline). **L1 first**, and round B is building against that deliberately: the code is cheap to hold and expensive to start late, but **nothing reaches a
real user until L1 is answered**, and no slice merges with a flag defaulted on.

### V1 — the Play category, and a process failure worth remembering

V1 was first written 🔴 on a **28 January 2026** Google deadline that **does not exist on any
Google-authored page**. It entered via a third-party blog cited in the research file — *flagged there
as secondary* — and was restated as fact in the assessment one hop later. What Google's own *Play
Console Requirements* page (§1.2) actually says is undated and already live: **Organization
registration is required for health apps**. A standing requirement, not a coming deadline.

Re-ruled **🟠 confirm-and-hold**: the requirement is addressed to health *apps* (its own examples,
Medical and Human Subjects Research, are narrower than the Health & Fitness shelf), so under the
health-app verdict it has nothing to attach to. It re-escalates 🔴 in exactly two cases — the
category on file turns out to be Health & Fitness/Medical, or a health-app condition breaks.
**You cannot dodge a classification by picking a shelf**: the defence is the no-score and
name-no-instrument constraints, never the category field.

**The rule earned, recorded in the document where it happened:** a claim carrying a secondary-source
or `[inference]` marker may be quoted **with its marker intact**, or left out — never restated as a
fact with the marker demoted to an action item. This document set has now learned that twice.

**V4, found in passing and live today:** `CHECK-LIST.md:96` records Health & Fitness being *removed*
as Apple's secondary category for 4.3(b) reasons; `.claude/launch/apple-4-3b-strategy.md:55`
*proposes it as primary* as an escalation tactic. **Those two files already contradict each other.**
Phase 7 sharpens it — a wellbeing questionnaire creates a sincere argument that Health & Fitness is
the more honest shelf, and acting on it would reverse a recorded decision, invite the medical-claim
scrutiny that decision avoided, and push Tides toward the one classification V1 exists to keep it out
of. Escalate to Tiago; never act on it quietly. **Play's category is recorded nowhere in the repo at
all** — it is Console-only metadata, as is the Individual-vs-Organization account type.

## v1.5.1 — the correction pass, and the code defect it uncovered (2026-08-27)

Applied `.claude/legal/privacy-6.4-correction-draft.md` to all four locales. **Privacy is now
`1.5.1`**, dated `2026-08-27`, and `apps/web` renders `.claude/legal/` at build time, so the merge
is what publishes it.

**What §6.4 says now.** The **Function** bullet enumerates each OpenAI call separately — daily
reading, daily reading with an empty reflection, weekly reflection, the Tides+ memory digest, the
call that builds it, horoscope and natal story, safety check — rather than covering all of them in
one sentence. *Making one sentence cover seven calls is what produced the error, so there is no
longer one sentence.* The **Transfer Impact Assessment** paragraph had rested part of its reasoning
on the false claim; it now states the safeguard as minimisation to a defined set carrying no direct
identifier, and names that safeguard's **limit** — a reflection is free writing and a person can
write their own name into it; what Tides can promise is that it never adds one. §6.4-bis's *"exactly
what the insight call already sends"* became *"a subset of"*.

**The regression claim was verified before it was written into §12**, because the previous session
flagged it as asserted-but-unchecked and consequential for how candid the entry has to be. It holds
on all three legs: `ab3a2465` (20 May 2026) listed the date, intensity label, descriptor, reflection
and sky context **correctly**; `b989119f` (26 Jun 2026) replaced that list with the denial; and that
commit touched **only documentation** — no `apps/`, no `packages/`. The description got worse while
the practice stayed the same. 1.0's publication date (`c5d7be9c`, 28 Jul) was confirmed too, so
*"a month"* is literal.

**The misquoted button, fixed against the shipped strings** rather than against memory: decline is
`Skip astrology for now` (`onboarding.astrology-choice.decline`), not *"just the moon"*. Catalan was
the worst of the four — the policy said *«llegeix el cel»* where the button says `Llegir el meu cel`.

## The AI reflections screen — the provider name goes, the sentence stays (2026-09-17)

Tiago, on a device: *"remove all of this, just put 'on/off', this screen is not needed, specially not
mentioning 'OpenAI' tomorrow we can use Claude, or Kimi, or any other provider."* Ruled in
`.claude/legal/ai-disclosure-ruling-2026-09-17.md`. **Half granted.**

**The provider name goes.** Art. 13(1)(e) requires *"recipients **or categories of recipients**"*, so a
category satisfies it on the face of the article, and layering (Art. 12(1), WP260 rev.01) is the
sanctioned way to keep the identity one layer down — Privacy Policy §6.4 names OpenAI L.L.C. with
location, SCCs, TIA and retention, and is reachable in-app. Tiago is also right on durability: a shipped
string asserting a fact about a configurable backend goes stale silently, here in three locales. The
replacement category must be **honest, not euphemistic** — *"an AI provider outside Europe"* passes;
*"our systems"*, *"a partner"*, *"technology providers"* do not, because they hide the third-country
transfer, which is the material fact.

**The bare switch is refused.** On by default, governing transmission of the user's **own free text**
(health-adjacent by nature) to a third country, with a **second undisclosed purpose** — crisis screening
— attached. The argument that should carry the day with Tiago is **not GDPR**: `play-policy-audit-2026-07-24.md`
row F already scores third-party-AI disclosure **PARTIAL — in-context consent GAP, High**, so emptying
the only in-context surface worsens an open Play finding days before a resubmission. What *may* go is the
data-category enumeration, which §6.4 lists per call far better than a Settings aside can. The shortest
signable wording is three sentences, ~50 words against ~60 — and it **adds** the crisis check, a gap
`in-app-strings.md` §1.1 filed in July and this closes for free.

**`ai-data-disclosure.spec.ts` is a deliberate guard**, asserting the provider name and per-locale terms.
It goes red on this change and must be **amended, never deleted**, with `expectedTerms` re-derived so it
still proves the category, the outside-Europe fact and the absolute negative claim.

> [!danger] 🔴 It happened a **third** time — the edit path, found 2026-09-17
> The entry below records the sweep leaking what the entry path gated. **The same omission was then
> found on `PATCH /entries/:id`**, by `tides-legal` while ruling on Tiago's request to reduce the AI
> reflections screen to a bare switch. `update-mood-entry.use-case.ts` read `aiReflectionsEnabled`
> **nowhere**, and `resolveSafetyFlagPatch` called `screenSelfHarm` unconditionally whenever the PATCH
> carried a reflection — so *switch off → edit today's reflection → the text reaches the moderation
> endpoint*. Verified against the code before any fix was dispatched.
>
> **The pattern is now the finding, not the instance.** Three paths have had to be gated separately —
> create (correct from the start), the weekly sweep (leaked, fixed), the edit path (leaked, fixed
> 2026-09-17). Every one of them is a *different* place the user's text can leave. So: **when a new path
> can send a reflection anywhere, the question is not whether it is gated but which of the existing
> gates it forgot.** A grep for `screenSelfHarm` and for the dispatch calls, cross-checked against
> `aiReflectionsEnabled`, is the cheap version of that question.
>
> Two details worth keeping. The gate **must not clear the stored flag** when it skips — it returns no
> `safetyFlag` key at all, because writing `false` would erase a crisis flag raised by an earlier
> successful screening, and the support surfaces read that flag alone. And `scripts/backfill-safety-flags-runner.ts`
> selected on `safetyFlag: false` with **no user filter**, so a re-run would have screened entries
> written while the switch was off; it gained the filter in the same change, though whether the PR-#65
> run already touched such entries is a factual question only Tiago can answer.
>
> Ruling and full analysis: `.claude/legal/ai-disclosure-ruling-2026-09-17.md` §3. **Fixed in
> `917af26a`**: the gate reads the single `aiReflectionsEnabled` column, and only inside the
> `hasReflection` branch, so a PATCH carrying mood alone makes no extra query; the default is `?? true`,
> matching the create path exactly. Both gates were **mutation-checked** — reverting each turns its own
> test red. Server suite 2,097 tests, 15/15 workspaces typecheck. Because the code was fixed, **no
> published document had to change and nothing blocked the build** — the alternative was a privacy
> 1.9.3 patch writing behaviour nobody wants into the policy.

> [!danger] 🔴 The correction uncovered a live code defect, not just a wording one
> Found by [[Agent Roster & Routing|tides-legal]] while correcting the **Terms**, which carried the
> identical false sentence and had not been on anyone's list. Reading the paragraph's *remaining*
> sentences against the server turned up this:
>
> **The scheduled weekly sweep never checked `aiReflectionsEnabled`.** `SWEPT_USER_SELECT` did not
> select it, `loadPage` did not filter it, and `DispatchWeeklyIfDueUseCase` gated only on
> `isPremium` — so a premium or trialing user who had turned AI reflections **off** still had a full
> Mon–Sun week of their reflections sent **verbatim** to OpenAI, every week, by a scheduled job.
> Both branches of the `isPremium OR trialEndsAt` filter leaked.
>
> The entry path had the guard all along (`create-mood-entry.use-case.ts:166`) and memory backfill
> honoured it (`memory-backfill.ts:165`). **The sweep was the one path that did not** — which is
> what makes it an omission rather than a design choice.
>
> **Fixed in the same release**, per **H3**: publishing the corrected sentence ahead of the fix
> would have put a fresh false statement where the old one stood. The guard went **inside the use
> case and reads the user row**, not a parameter — because a required parameter is still satisfiable
> by a caller that hardcodes `true`, which is exactly what the sweep already does with `isPremium`.
> A sweep-level skip sits on top so the user is still counted as `skipped` rather than vanishing
> from the sweep's own metrics.
>
> **For counsel, not for a writer:** for the period the sweep ran, users who had *withdrawn* from AI
> processing had reflections transferred to a US processor anyway. That is a lawfulness question and
> possibly an **Art. 33** one. A corrected paragraph must not paper over it.

**Two further holes closed after it, both the same shape.** (a) `DispatchInsightUseCase` — the
*daily* path — did not read the toggle either, and its only other gate was `NODE_ENV`, which
**appears nowhere in the repo** and which Bun does not set. A guard depending on a value set in a
console is bypassable by omission exactly like a parameter is, so the guard reads the row; the
Railway check becomes defence in depth rather than the thing standing between an opted-out user and
a dispatch. (b) **The mid-week hole**: a week spanning a toggle-off still shipped the withheld days
once the toggle came back, because the *dispatch* was gated but the *entries* were not. Fixed with
backfill's existing **B4-bis discriminator** (`insightItems: { some: { cadence: 'daily', userId } }`)
rather than a second mechanism — absence is read as **withheld**, since a thinner week costs prose
and a wrong send is a legal problem. This one mattered because privacy §6.4's *"from that point
nothing you write is sent"* is **published and served live**, so it was a promise the code had
stopped keeping.

> [!warning] Two residuals from the mid-week filter, logged rather than fixed
> **Seeded entries now drop out of weekly digests.** DB-written rows skip `dispatchDaily`, so they
> have no daily `InsightItem` and read as withheld. Dev harness only (`seed:journey`,
> `seed:account`) — but seeded weeks will go quiet, and someone will debug it as a regression.
> **A failed regenerate leaves its entry looking withheld**: `RegenerateInsightUseCase` deletes the
> `InsightItem` rows before redispatching, so a failure loses the row. Conservative direction — it
> costs prose rather than leaking — and backfill shares the asymmetry.

**A second sentence was too wide, and it is a different failure.** The **In short** summary said
that when the toggle is off, *nothing* is sent to OpenAI. The weekly horoscope and natal story are
written by OpenAI too — they gate on `astrologyEnabled` + `isPremium` and never read
`aiReflectionsEnabled`, so the **Astrology** switch governs them, not this toggle. They carry chart
geometry only, nothing the user wrote. The summary now says what §6.4's body already said: **nothing
*you write* is sent** — true of every path only *because* of the sweep fix above.

**The `LEGAL_NOTICE_VERSION` guard became buildable, and the reason is worth keeping.** It had been
deferred as unbuildable because it would have had to silently encode a legal semantic nobody had
written down — *a third digit does not trigger a notice*, which is why `terms.md` reads `1.3.1`
while the constant reads `terms:1.3`. **1.5.1's own §12 entry writes that rule down**, in the
document's own words, so the test now cites a published rule instead of inventing one.
`apps/mobile/src/core/constants/legal-notice.spec.ts` — 7 tests, asserting **major.minor only**,
plus four-locale agreement on both version and `Last updated`, and that the date is a real ISO date
rather than a placeholder. Mutation-checked against four seeded drifts.

**A rendering defect surfaced with it.** §6.4's new nested list turns the whole markdown list
**loose**, wrapping every sibling item's text in a `<p>` — and `.legal-prose ul > li::before` is an
`inline-block`, so a block child pushes the bullet onto its own line. Not new to §6.4: `privacy.md`
has **17 loose items across §3.12, §6.4 and §8**, so §3.12 has been shipping nine orphaned dots on
the live policy for as long as it has had multi-paragraph items. `terms.md` has none. Fixed in
`globals.css`; §6.1/§6.2/§6.3/§6.5/§6.6 and the whole Terms page verified **byte-identical** by
hashed screenshots. [[Agent Roster & Routing|designer]] kept the same `•` at depth 2 — fading it is
near-invisible on a dim phone, and an en dash is confusable with the em dashes saturating this
document's own prose.

### The notice batch — unblocked, and by a ruling rather than by work

The notice's body had described privacy **1.1–1.3** while `LEGAL_NOTICE_VERSION` acknowledged
**1.5**, because both bumps (`2b47b86e`, `52a3c5fd`) touched **only the constant**. Left alone, the
next build would render 1.1–1.3 text while `onDismiss` wrote an ack keyed `privacy:1.5|terms:1.3` —
permanently burning the notices §12 promises *in terms* for 1.4 and 1.5.

**Tiago's ruling removed one of the three blockers outright.** The Art. 21 objection clause is
retired in both variants, so the uppercase `YOUR RIGHT TO OBJECT` `group` heading it needed — the
outstanding `designer` verdict — no longer exists. **Five** clauses ship, not six: three for 1.4
(`astrology-choice`, `astrology-switch`, `birth-removal`) and two for 1.5 (`room-sky`,
`room-sky-limits`).

**The label stays a range, and the range is doing real work.** *1.1 to 1.5* takes in every
third-digit correction inside it — 1.1.1, 1.1.2, 1.3.1, 1.3.2, 1.4.1, and now 1.5.1 — none of which
the notice describes or owes, because a correction by definition changes nothing about what is
collected, who receives it, how long it is kept, or the user's rights. Verified as a **one-numeral
edit in each locale**, so it needed no translator round. Enumeration was rejected: privacy now has
five versions, and *'versions 1.1, 1.2, 1.3, 1.4 and 1.5'* sets the label at double its sibling's
length in an 11pt eyebrow at 1.98 letter-spacing, where it wraps on a small phone at any raised font
scale. **Convention: range for three or more, enumeration for two.**

> [!warning] The three localised control labels are not translations of the English ones
> Quoting the English would have reproduced **this session's own defect** in three more languages:
> `onboarding.astrology-choice.decline` is *Astrología, por ahora no* / *Astrologia, per ara no* /
> *Astrologia, ainda não*; `you.birth.remove.label` is *Eliminar datos de nacimiento* / *Elimina les
> dades de naixement* / *Excluir dados de nascimento*. Each clause quotes its **own locale's** real
> value, so the notice now agrees with the policy word for word. Drafts:
> `.claude/legal/notice-clauses-1.4-1.5-translations.md`.

**One clause had to change because the objection clause left.** `room-sky-limits` ended
*"…rather than on your consent"* — a **contrastive** construction that foregrounds the absence of
consent and raises *then what say do I have?*, which the retired clause used to answer. As the last
privacy clause, the question then hung across a group break. That is the one thing a legal notice
must not do: draw attention to a gap and decline to speak about it. The fix trims the contrast and
closes with a pointer to the Privacy Policy — **no right named, no control promised, no Settings
surface**, so it stays inside the ruling, and the pointer is honest because the modal already
renders live `privacyUrl` / `termsUrl` links below the clauses. Deleting the sentence outright was
rejected: *"this is the first thing here that does not run on your consent"* is the most
consequential thing 1.5 changed.

**Wired and green** — `99dba45d` (copy + blocks + boundary) and `daaf672d` (the guard). Mobile
**3024**, translations 46, typecheck 15/15. The five clauses sit in version order between
`…privacy.apple` and the terms group; `LEGAL_NOTICE_BAND_BLOCK_ID` stays `…privacy.notifications`,
still first among the clauses and still role `'clause'`.

**The guard that makes this unrepeatable.** `legal-notice.spec.ts` now ties the version parsed out
of `LEGAL_NOTICE_VERSION` to the **terminal numeral of the label string in all four dictionaries**,
for privacy and terms independently — 13 tests, 7 seeded mutations, 7 red, each isolating one
assertion. The one that matters is **M1: reverting a locale's label to `1.4` now fails**, which is
exactly the 2026-08-25 state that shipped silently.

> [!note] The published-at guard asserts the instant is already in the past
> That is what catches `2099-01-01`. It also means the constant **cannot be pre-set for a scheduled
> deploy** — a future change wanting that must alter the assertion deliberately, not delete it.

**`LEGAL_NOTICE_PUBLISHED_AT` is set last, deliberately** — to `2026-08-27T06:46:24Z`, the PR #124
merge, which is when the site began serving the newest version the notice covers. Setting the
boundary is what makes dismissals meaningful, so it must not move before the copy it discharges is
correct.

### §3.3 implied a gate on the Astrology switch that does not exist

Found the same way as everything else in this pass: writing *"Settings now carries an Astrology
switch"* for the notice meant checking whether that is flatly true. It is —
`settings-sections.ts` declares the `astrology` row unconditionally inside the `birth` section, with
no birth-data precondition anywhere in `settings-section-list.tsx`. All four §3.3s said the switch
appears *"once you have birth data on your account"*, which is not false but implies a gate we do
not have. It errs in the **safe direction** — more available than described, never less — which is
why it folded into 1.5.1 as a third correction rather than taking a version of its own, and why the
notice can state the switch's existence flatly to every reader.

**Privacy 1.6 is drafted but deliberately not applied** (`.claude/legal/privacy-1.6-memory-fact-draft.md`),
because it is substantive and **H3** gates it behind the notice batch. Its shape changed on a finding
the brief did not anticipate: **§3.2 already contains a sentence the memory record falsifies** — in
bold, *"we do not profile you and we do not draw health inferences for analytics, **product**, or
any purpose beyond the one narrow safety check"*, and two sentences later it calls that check *"the
one place"* a health-relevant signal is derived. Keeping derived themes plus an affect signal and
using them to shape what Tides writes back is Art. 4(4) profiling whatever the intent, so amending
§3.2 is **mandatory, not optional** — adding a subsection without it publishes a contradiction inside
one document. Re-verified independently: **14** mood signals and **22** themes in
`memory-vocabulary.ts`, including `body` and `sleep` **applied by us**; and a safety-flagged entry
produces **no record on either path** (`create-mood-entry.use-case.ts:201` returns pre-dispatch,
`memory-backfill.ts:180` carries `safetyFlag: false`), which is the draft's strongest Art. 9 limit.

### Terms 1.3.1 → 1.3.2 — the document nobody had on a list

The Terms carried **the identical false sentence** in §5, in all four locales, inside a document the
user accepts at sign-in. It was found by grepping the corrected privacy claim across the other
published documents rather than by anyone remembering it was there. §5 now states what actually goes
— deliberately **short**, since the Terms are not the place to repeat §6.4's seven-bullet
enumeration, and the existing pointer to Privacy §§6.4 and 6.4-bis is now load-bearing rather than
decorative.

**Why 1.3.2 and not 1.4.** Terms **§8** carries its own version rule, which expressly *"mirrors the
rule in the Privacy Policy, Section 12"*: corrections that change nothing about rights or
obligations take a third digit and no notice. Both tests pass — the §5 licence and every exclusion
(training above all) are word-for-word unchanged, no obligation moves, and the control is in the
same place doing the same thing. The corrected sentences are **statements of fact about how the
service runs, not terms of the bargain.**

**The version ruling depended on the code fix.** Rewording to describe the *pre-fix* behaviour —
*"the weekly reflection still goes"* — would have **narrowed a promise users relied on**, which is
substantive: 1.4, with an in-app notice, in four languages. Fixing three lines of the sweep was
simultaneously the cheap engineering path and the cheap legal path. Worth remembering as a shape:
**when a document is false because the code drifted, fixing the code is often cheaper than
describing the drift.**

One clause was appended to the historical **1.3.1** entry so its *"nothing about what is sent has
changed"* cannot be read as a warranty that the old description was right. Historical changelog
entries are otherwise left alone — rewriting them is worse than leaving them.

> [!warning] For counsel — a false statement inside a *contract* is not the same animal
> The bolded §5 sentence sat in a document accepted at sign-in, so it reads as a **representation**,
> not a description. Under **Directive 2005/29/EC arts. 6–7** and **TRLGDCU arts. 5 and 60**, a
> misleading statement about a material characteristic of a service can be an unfair commercial
> practice *regardless of how the document versions itself* — **a third digit cannot cure it.** The
> version number is a documentation question; whether anything else is owed for the month it stood
> is a liability question, and it is the lawyer's.

**The pattern under all of it, which is the transferable part:** every defect in this pass and the
last is *a published sentence that drifted from the code it describes* — a date nobody filled, a
denial nobody re-read against the prompt builder, a button label nobody re-quoted, a constant bumped
without its copy, and now a promise the code stopped keeping. Same class as the `TRIAL_DAYS`
overclaim and the §3.3 withdrawal sentence. **None was catchable by a test until the rule it encoded
was written down somewhere a test could cite.**

**Tiago's rulings this session:** the Art. 21 objection route gets **no** permanent line in Settings
and the notice does **not** cite Article 21 on its face — it is disclosed in the legal documents
only. Recorded for the lawyer gate rather than argued: Art. 21(4)'s *"clearly and separately"* test
is a presentation requirement, and whether a policy section alone discharges it is counsel's call.

## The publication pass — one gate closed, three defects found (2026-08-27)

Closing the v1.5 release gate turned up more than it closed. Findings ranked by exposure, all verified against the code rather than inferred.

**✅ The `Last updated` line is filled.** All four privacy files read **`2026-08-27`** (`1a1a1253`) — the instant `tidesjournal.app` began serving 1.5, which is the merge of PR #124, `2026-08-27T06:46:24Z`. Not a judgement call and never was: the rule is *the instant the site begins serving it*, and the merge is that instant. Date-only, matching the form `terms.md` uses. The reason it mattered: **§12 step 1 binds the version number and the date together**, so a document at 1.5 with an unfilled date was in breach of its own published process rule while published.

> [!danger] 🔴 `UserMemoryFact` is undisclosed — the largest exposure in this pass
> `schema.prisma:307` defines **`UserMemoryFact`**: `keywords`, `moodSignal`, `themes`, `openThread` (a thread label **in the user's own words**), `lens`, one row per mood entry. **Live on `origin/main`** — repository, `memory-backfill`, `select-memory-thread-card` and the export all reference it, and Railway auto-deploys `main`.
>
> §3 enumerates every other table — account, entries, weather, insights, auth, notify prefs, Sentry, billing. **It does not name this one, and grep returns nothing.** It is not covered by §3.2 (the entries) or §3.7 (`InsightItem` and its `contextJson`), which are different tables holding different things.
>
> **Worse than [[#^s64|§6.4]], and the distinction is the durable part:** §6.4 *misdescribes* processing the reader was told about. This is processing the reader was **never told about**. Art. 15 is satisfied — `ExportMeUseCase:148` returns `memoryFacts` as a top-level export key — but **Art. 13 and Art. 5(1)(a) are not**, and the export makes it discoverable: a user exercising their access right receives a block of derived personal data with no `fieldNotes` entry (unlike `safetyFlag`) and no policy section behind it.
>
> **`1.6`, substantive, with a notice** — a new category of stored personal data. **The marginal cost is one clause**: the 1.4 + 1.5 notice is already drafted and the mechanism batches versions (it did for 1.1–1.3), so this rides the same notice rather than forcing another round. Needs a §3 subsection (what / why / basis / retention), a §5 line, a §12 entry, and the clause — four locales.

> [!danger] 🔴 §6.4 is false as published, live, in all four languages
> The policy states in bold: *"**The only thing we send to OpenAI is your free-text reflection sentence (verbatim).** We do **not** send your name, email, Google account identifier, location coordinates, birth data, **mood descriptor, intensity, or sky context**."* Repeated in the **In short** summary and in all three translations.
>
> `buildDailyPrompt` (`apps/server/src/services/ai/build-prompt.ts:608`) unconditionally writes `Date:`, `Mood: ${intensityLabel(intensity)}`, `Word the user picked: "${descriptor}"`, the reflection, then `Weather around them:` (temp, cloud %, precipitation, WMO code) and `A quiet undercurrent today:` (lifeArea / signTheme / phaseTone), then the memory block. `_dispatch-daily.ts:51–73` populates every one. **Three items the document denies by name are sent.** On the `dispatchMindset` path there is no reflection at all, so it fails in both directions.
>
> **The honest half survives and must keep being said:** name, email, account id, location *coordinates* and birth data itself genuinely do not cross — only values *derived* from them. **§6.4-bis is accurate**: `moderation-client.ts:48` sends `input: reflection` and nothing else, so the safety check really is reflection-only. The corrected text must distinguish the two calls rather than blur them.
>
^s64
>
> **§3.7 already contradicts §6.4**, describing the stored context as *"your mood/descriptor/reflection plus the sky context for that day"* — the document elsewhere describes exactly what §6.4 denies. **Knock-on:** the Play Data Safety form §B.4 is specified to match §6.4, so the store declaration inherits the error.
>
> **Three further verified points.** (a) **§6.4 describes three OpenAI calls; there are seven** — daily, mindset, weekly, memory digest, extraction/backfill, horoscope, natal story, plus the safety check; correcting to a bigger-but-still-wrong set repeats the failure. (b) **`buildWeeklyPrompt` (`build-prompt.ts:685`) has been sending every entry of the Mon–Sun week with reflections verbatim** since May 2026 — which **kills the "memory injection is a new kind of transfer" argument**, since cross-entry transfer long predates the memory digest, and the digest (`MEMORY_WINDOW_DAYS = 30`, ages coarsened to buckets) is a *more* minimised form of it. (c) **§6.4-bis becomes false** — "exactly what the insight call already sends" must become "a subset of".
>
> **Version call: `1.5.1`, third digit, no notice.** §12 routes *"describing processing that was already happening but was described incompletely"* to a correction, and the on-point precedent is §12's own 1.2 entry retiring *"Open-Meteo receives latitude and longitude only"* — an inaccurate exhaustiveness claim about an already-**named** sub-processor, expressly classed a correction. Recipient, collection and rights are all unchanged.

> [!danger] 🔴 The in-app notice acknowledges 1.5 while its text describes 1.1–1.3
> `LEGAL_NOTICE_BLOCKS` and its `legal.notice.*` strings were authored 2026-08-12 (`61a705d1`) for privacy 1.1–1.3 + terms 1.2–1.3; the group label says so verbatim. `LEGAL_NOTICE_VERSION` was then bumped to `privacy:1.4` (`2b47b86e`) and `privacy:1.5` (`52a3c5fd`) — and **both commits touched only the constant.** So the next build renders 1.1–1.3 text while `onDismiss` writes an ack keyed `privacy:1.5|terms:1.3`, permanently burning the notices §12 promises *in terms* for 1.4 and 1.5.
>
> **Not yet live** — the shipped store build carries `privacy:1.3|terms:1.3`, matching its own content. This is a defect in `main` awaiting the next build. **Sequencing:** do not set `LEGAL_NOTICE_PUBLISHED_AT` to the real instant before the content is fixed; setting the boundary makes dismissals meaningful, and a dismissal of stale text burns two owed notices.
>
> **EN clauses drafted** — `.claude/legal/notice-clauses-1.4-1.5-draft.md` (`7ee8d740`): six clauses, span relabelled *1.1 to 1.5*, and the objection clause given its **own `group` heading**, because Art. 21(4) is a *presentation* requirement (*"clearly and separately from any other information"*) that content alone does not satisfy — the `group` role is the only separator the component has, and it also gives screen-reader heading navigation. Costs an uppercase eyebrow reading **YOUR RIGHT TO OBJECT**, so it needs a [[Agent Roster & Routing|designer]] verdict. ES/CA/PT-BR are a **build blocker, not a follow-up** (each locale is `Record<TranslationKey, string>`) and need a legal translator, not a machine.

> [!warning] 🔴 One backdrop tap discharges the Art. 21(4) notice, unread
> In `legal-notice-modal.tsx` a full-screen `Pressable` calls `handleDismiss`, and `onRequestClose` catches the **Android hardware back button** — both route to `onDismiss`, which writes the acknowledgement that suppresses the notice **permanently** for that version string. The objection clause sits below the fold on any phone. So the user's whole practical route to **Art. 21(1)** against the §3.4 census — processing that by design has *no Settings switch* — can be extinguished by one stray tap before the clause has ever rendered.
>
> This sharpens [[#The change-notice ruling — why a dismissible modal passes here and did not for the share card (2026-08-12)]]. That ruling holds for a **change notice**, which is a pointer to a permanent version history. It does **not** obviously carry an Art. 21(4) disclosure, whose statutory test is *"explicitly brought to the attention"* — closer to the share card's *processing disclosure* test, which had **no compliant middle**.
>
> A scroll gate or forced read is **not** the fix — dark pattern, and Tides does not ship them. The proportionate fix is to stop making a one-shot modal the sole carrier: a **permanent line in Settings → Your data** naming the right and the address — *not a switch*, so §3.4's *"there is no switch for this in Settings"* stays true as written. Product surface, so Tiago's call, and needs [[Agent Roster & Routing|designer]].

**🟠 The policy quotes an onboarding button that does not exist.** §3.3 and §12 name the two answers as *"read my sky"* / *"just the moon."* The decline label is wrong in **all four locales** — EN *Skip astrology for now*, ES *Astrología, por ahora no*, CA *Astrologia, per ara no*, PT-BR *Astrologia, ainda não* — and Catalan misquotes the accept label too (*«llegeix el cel»* vs `Llegir el meu cel`). This is the **1.4.1 precedent exactly** (the *Notice*/*Echoes* fix): third digit, no notice, folds into the same **1.5.1** pass as §6.4.

**🟠 No guard ties the clause list to the version constant.** The notice defect is a two-file consistency failure no test could see, and fixing it prevents nothing. `packages/translations/src/trial-length.spec.ts` is the precedent — copy reconciled against a source-of-truth constant. Assert that the privacy version parsed out of `LEGAL_NOTICE_VERSION` is the terminal numeral of `legal.notice.privacy.label` in **all four** dictionaries, same for terms; it would have failed on 2026-08-25. Also assert `LEGAL_NOTICE_BAND_BLOCK_ID` is present with role `'clause'` — pointing it at a `group` measures an 11pt eyebrow and halves the falloff band.

**The pattern across all three defects.** Each is a **published sentence that drifted from the code it describes**, and none was catchable by a test: a date nobody filled, a denial nobody re-read against the prompt builder, a button label nobody re-quoted, a constant bumped without its copy. This is the same failure class as the `TRIAL_DAYS` overclaim and the §3.3 withdrawal sentence — and it is why the guard above matters more than any single fix in this pass.

## v1.5 — the room's sky, the first cross-user processing (2026-08-26)

> **2026-10-30:** new builds no longer show the room's sky (El cielo lost its instrument cards). §3.4 stays true while the server's half-hourly calculation runs for shipped builds; when that sweep stops, §3.4 and its retention, rights and LGPD lines change in the same release (`PENDING_LEGAL.md`).

Privacy Policy **1.4.1 → 1.5** in all four locales, applied by [[Agent Roster & Routing|tides-legal]] for Phase 5a of the [[Eco Substance Roadmap]] (`.claude/design/notice-week-and-room-spec.md` §6). New document: **`.claude/legal/lia-room-sky.md`** — the Article 6(1)(f) legitimate-interests assessment, filed alongside the crisis DPIA.

**What the processing is.** Every thirty minutes, on request, the server buckets every account with a saved location into a **0.5° cell** (~55 km), takes the **40** busiest, asks Open-Meteo for the weather at each **cell centre** — a grid point that is nobody's coordinate, so no user coordinate leaves the server — weights each cell's condition by its head count, and emits one sentence identical for every reader (*"most of Tides is under a clear sky"*). Memory-only, two 30-minute buckets, never written to the database. The census reads `User` alone; `RoomSkyCellReading` structurally cannot carry a mood field, which is what keeps the Terms' *no other user can see what you wrote* true by construction rather than by intention.

**Floors, and the constant rule.** `MIN_LOCATED_USERS = 30` (Tiago's call, taking the legal read's number over designer's 8), `MIN_DISTINCT_CELLS = 3`, `MIN_COVERAGE = 0.70`, `CELL_DEGREES = 0.5`, `SAMPLE_CELLS_MAX = 40` — all in `apps/server/src/services/weather/room-sky.config.ts`, which now carries a **no-lowering** comment. This is the `TRIAL_DAYS` rule applied to a new constant: **30 appears in all four locale policies and must be grepped against the config before any submission.** The three-cells floor is the load-bearing one — below it, *"most of Tides"* means *"Barcelona"* wearing a costume.

**What changed in the documents.** §3.4 gains the whole mechanism (not a summary) and the closed-list sentence now names three uses of the coordinate, not two; §4's no-social-features bullet names the one place Tides speaks about more than one person, and tightens *"nothing about your account is visible"* to *"nothing that could identify your account"*; §5 records that nothing is retained; §6.5 adds the second kind of Open-Meteo request; §7's Art. 21 bullet now names two legitimate-interest processes, not one; §7.1 adds the LGPD reading (Art. 7º, IX + Art. 10); §11 covers the cell-centre egress; the "In short" first bullet carries it so it is not only in the long form; §12 gets the changelog.

**Leading digit, not a third.** No earlier version could have described this — new processing, on a basis this document had never relied on for anything *visible*, with a new data-subject right attached. So **1.5**, and the §12(2) in-app notice. It deliberately does **not** carry the §12(3) advance-deletion option: that is for changes that ask more of the user, and this asks nothing new — no field, no capture, one coordinate already held, read once more coarsely without a name.

**The Art. 21 route is real, and there is deliberately no toggle.** `User.roomSkyExcluded` (nullable `Boolean`) plus `AND u."roomSkyExcluded" IS NOT TRUE` in the census. Because the population total is a window aggregate over the same filtered groups, an excluded user leaves the cell tallies **and** the coverage denominator together. Honoured on email request; effective from the next bucket; nothing to back-fill because nothing was retained. The policy says *"there is no switch for this in Settings"* in those words — v1.4 exists because an earlier version described a control that did not exist, and the error is not being repeated in the other direction.

> [!danger] Three open questions for counsel — new with v1.5
> 1. **AEPD on Art. 6(1)(f)** for aggregating stored location data. This is the first Tides processing to rest on 6(1)(f) for something the user can *see*, rather than for crash telemetry. **If counsel says consent is required, the honest consequence is deleting the feature, not adding a consent modal** — a self-selected population makes the "most" quantifier false of Tides.
> 2. **Art. 89 GDPR (statistical purposes)** and its LOPDGDD implementation — do they apply, and does *not* claiming the derogation (the current, stronger position, since the objection is honoured unconditionally) cost anything?
> 3. **ANPD / RIPD** — does Brazilian practice under LGPD Art. 10 expect a filed *relatório de impacto* here, and does RIPD guidance add anything for a Spain-established controller serving both regulators? Brazilian counsel, not the Spanish DP lawyer.
>
> Full analysis and the eight **flip conditions** that void the assessment: `.claude/legal/lia-room-sky.md` §10–§11. The store paperwork carries the same three at `data-safety-form.md` §Open 11 — but that file is gitignored and local-only, so **this note is the durable copy**.

**Store paperwork: no answer moved.** Play §B.10 Approximate location keeps *Collected = Yes / Shared = No / Precise = No*; it gains a second **App functionality** purpose and a note explaining why *Shared* stays No (a cell centre relates to no identifiable person). Apple's Location block gains the equivalent note; *Linked = Yes*, *Tracking = No*, both unchanged.

> [!warning] Pre-existing discrepancy found while doing this
> `.claude/launch/app-privacy-apple.md` answers **Precise Location = No**, while `privacy.md` §3.4 states that on iPhone the reading *is* precise and that "Apple's App Store privacy label for Tides therefore declares **Precise Location**." One of the two is wrong and the published policy is the one a regulator reads. Unrelated to the room's sky (which makes the handling coarser, not finer). Flagged in the Apple file rather than silently edited — changing a store answer is Tiago's call. **Resolve before the next App Store submission.**

**Also open, minor:** `User.roomSkyExcluded` is not in the data export (`ExportMeUseCase` encodes an explicit `Models.User` field list). The policy does not claim that it is, so nothing published is false — but Art. 15 completeness argues for adding it, and it is on the LIA checklist.

## v1.4 — astrology becomes a genuine opt-in layer (2026-08-25, `4ba99656`, on `claude/astro-layer-mobile-gating`)
All four locales, applied by [[Agent Roster & Routing|tides-legal]] from `.claude/design/privacy-astrology-layer-amendment-draft.md`. §3.3 rewritten so the withdrawal sentence is finally **true** (the Settings "Remove birth details" hold deletes birth date/time/place + coordinates + natal chart + **natal story**; entries and past weekly readings stay; the Astrology switch is distinguished as hide-and-retain, not withdrawal); §3.7 gains the natal-story retention carve-out; §5 splits birth-data retention out; §8 lists removal as its own right (between Export and Delete); §3.9 discloses the moon-sign notification suppression when the layer is off; §12 bumps to **1.4** with full localized changelogs. `legal-notice.ts` already targets `privacy:1.4`. **Open before publish**: real ship date in all four headers (placeholder blocks marked), `LEGAL_NOTICE_PUBLISHED_AT` still `2099-01-01`, lawyer review of the Art. 7(3) hold-to-remove analysis, and matching the Play Data Safety form. **Then 1.4.1 (same day, `f259b764`)** — the tab-name drift, corrected. It turned out not to be a documentation error at all: the shipped app carries **two names for one surface**, the bottom tab (`nav.notice`) reading "Notice"/"Eco" and the screen header (`notice.title`) reading **"Echoes"/"Ecos"**. The documents now use the header name — it is the content they describe — and each §12 entry discloses the residual mismatch so a reader can find the screen either way. Editorial correction under §12's own rule, so a **third digit** and no in-app notice: `LEGAL_NOTICE_VERSION` deliberately **stays** `privacy:1.4`, because bumping it would re-notify everyone who already acknowledged. The in-app naming split itself is a `designer` call, captured in `TODO.md`. The Play Data Safety form (gitignored) was reconciled in the same pass; its Play-visible answers for birth data ("Optional", "users can request deletion") did not change — only the notes beneath them, plus a stale "Delete my account" button name.

## v1.1 — the documents catch up with two shipped behaviours (2026-08-08, `e6daa35`)

Privacy **1.0.1 → 1.1**, Terms **1.0 → 1.1**. Unlike the v1.0.1 correction below — which *reduced* the processing claimed — this one records processing that genuinely **increases**, so §12's self-imposed **in-app change-notice obligation is engaged**. One notice covering both changes is sufficient and is calmer than two.

Driven by hard blocker **H3**: shipping a behaviour ahead of the document that describes it puts a false statement in a published privacy policy. Two behaviours had already outrun the text.

**Notification consent (see [[Notifications]]):**
- **§3.9** — "notifications are off by default; you opt in" was true of the *stored* default and never true of what a consenting user actually got. With four visible pre-ticked toggles it stops being true in either reading. Replaced with the real shape of the consent, plus an explicit statement that **existing accounts were not migrated** — H2 is a promise to users, so it belongs in the document they can read, not only in the code.
- **§4** — dropped "off by default", kept and *strengthened* the substantive promise (no guilt, no streaks, no chase, the already-written suppression rule), and added a new commitment that **none of the four triggers will ever carry Tides+ or promotional content** — the LSSI standing condition, now published rather than internal.

**The share card (see [[Widget & Share Card]]):**
- **§4** — *"We will not build social or sharing features in v1"* was literally falsified by the card. Removed. **"There is no way for another user to see what you wrote" stays verbatim** — that is the promise doing the work, and it remains true.
- **§3.12** — narrowed from "no sharing" to no social graph / no friends list / no following / no public profiles, plus a statement that user-initiated OS-sheet sharing transmits nothing to Tides.
- **New §3.13** — describes the card the way §8 describes the export: what it holds, that it is drawn on-device, that nothing reaches Tides, that Tides keeps no record of the share, and where responsibility ends.
- **Terms new §5-bis "Content we generate for you"** — closes a gap that opened the moment the card shipped: the user was invited to share a branded image they had **no licence to reproduce**. Grants a personal, non-exclusive, royalty-free, worldwide licence to share it *unaltered, attribution intact*; Tides asserts no rights over the destination and takes no responsibility for onward use; §4's astrology disclaimer travels with it. §6 gains one principle-based acceptable-use line.

> [!success] H4 verified against merged code (2026-08-08)
> An import audit of the share-card module and its hooks found **zero** network primitives and **zero** analytics/error-reporting calls on the share path — no Sentry breadcrumb, no event, no third-party SDK. `@sentry/react-native` is an app dependency but is not imported anywhere in this module or its call chain. So the Play Data Safety answer to *"is data shared with third parties?"* **stays No**, on Google's carve-out for transfers made by **specific user-initiated action** to a destination the user selects, with prior notice. The reasoning is written into `data-safety-form.md` §B.15 so it can be quoted if Google queries it. Re-run the same audit before any submission that changes this module.

**Launch paperwork recovered.** `data-safety-form.md` came back from `git show ccf4b4d9^:…`. `store-listing.md` was **not in git at all** — already absent at that commit — and was recovered from the stale agent worktrees under `.claude/worktrees/*/`, where five byte-identical copies survived. Both remain gitignored and local-only. Note that `ugrep` honours `.gitignore` and reports these files as missing even when present, which is part of why the loss went unnoticed twice.

**Still open for the lawyer, added by this change:** the daily-reminder toggle is **pre-ticked on Tiago's override** of the assessment's own recommendation (C6). The rationale on file is that the screen already enables it today behind an undisclosed button, so a visible pre-tick is strictly more transparent than the shipped state — but C6(e) requires the lawyer to sign off on that one **by name**, separately from the other three.

## v1.0.1 — the notification disclosure was stale in both directions (2026-08-07, `1d4d5b6`)

Two statements in `privacy.md` were falsified by the notification triggers that shipped in July, and the correction runs *against* the usual direction — it **reduces** the processing the policy claims.

This note was written on 2026-08-07 ahead of the edit itself; the policy and agent-file changes landed on 2026-08-08 in `1d4d5b6`, on `claude/widget-and-share-card` (PR #90).

**There is no server-side mirror of notification preferences.** The whole object (`master`, `moonPhase`, `moonSign`, `newInsight`, `dailyReminder`, `dailyReminderHour`, plus frequency-cap bookkeeping) lives in one `expo-secure-store` key, `tides.notifyPrefs`. The `User` table has no notification column, `getExpoPushTokenAsync` appears nowhere, and every notification is scheduled locally and delivered by the OS. So §3.9 simultaneously **understated the fields** (never naming the moon-sign trigger, the daily reminder, or the reminder hour — the last being a fact about when someone is alone, not another boolean) and **overstated the collection**. Also struck: a §5 retention bullet promising removal of preferences we never receive. Uninstalling is what removes them.

§4's *"notifications are tied to environmental events (a new moon phase, a new insight)"* was false too — the daily reminder is time-based. The bullet's actual promise (no behavioural notifications) still holds: the copy is an invitation, and `computeDailyReminderTimes` **cancels** the same-day reminder if you have already written, which is the only way journaling affects a notification at all.

> [!warning] The error came from the agent file, not the drafting
> `.claude/agents/tides-legal.md` asserted `notificationPrefs (JSONB) — server-side mirror exists` as verified fact, and it propagated straight into a regulator-facing document. That line is corrected. An agent-file inventory error is a publication risk, not just a context error — see [[Agent Roster & Routing]].

**§12 ruling: patch digit, no in-app notice.** §12 routes editorial corrections to a last-updated change without a notice; a notice is owed only where a change *increases* processing, and this decreases it. Version **1.0.1**, last updated 2026-08-07. §12 was extended so the rule is anchored in the document's own text. **The repo file is the published document** — `apps/web/src/core/legal/read-legal-document.ts:9-10` reads `.claude/legal/privacy.md` at build time, so this publishes on the next web deploy. Any lingering "v0.3.1" reference is stale; the only `0.3.1` strings in the codebase are test fixtures.

**Open for the lawyer:** an Art. 13 transparency gap existed July→August for users who set a reminder hour without being told it was stored. `tides-legal` judges the corrected disclosure sufficient remedy; it is on the list rather than silently closed.

### The notify-prefs session boundary (fixed 2026-08-07)

The same pass found that `tides.notifyPrefs` **survived sign-out** — only `token-storage`, `user-cache`, `today-entry-cache` and two flag files were being cleared. On a shared device, one account's notification settings carried into the next account that signed in, reminder hour included. Same class as the July [[Architecture Overview|per-user cache scoping]] work.

Fixed by **clearing on sign-out, not by keying per user** — a deliberate divergence from the July pattern. Notify prefs are *device* state, not account state (they never reach the server, and OS notification permission is device-level), and the read path is a module-level disk read called from the scheduler and an AppState-`background` handler where auth isn't hydrated — keying by user id would silently return defaults and lose the weekly cadence counter. `clearNotifySession()` clears prefs **then** cancels the OS schedule (reversed, a concurrent refresher pass could re-arm between the two), enqueues the delete on the existing write queue so an in-flight update can't resurrect the previous account's prefs, and is wired into all five teardown paths.

> [!note] Why this belongs in the legal note
> The leaked field that matters is `dailyReminderHour` — a fact about when someone is reliably alone. Device-local data is not "collected" under Google's Data Safety taxonomy, so this moves no Play answer, but a cross-account leak of it on a shared device is a confidentiality issue regardless of where the bytes live.

## v1.0 — the documents are final (2026-07-28, `c5d7be9`)
Both documents finalised by [[Agent Roster & Routing|tides-legal]] on Tiago's instruction: **v1.0, Last updated 2026-07-28**, no draft framing. Removed: all four blockquotes addressed to counsel, both WORKING DRAFT banners, the `## Open questions for Tiago before publication` section in both files, and every `pending review` / `counsel must confirm` marker. Verified zero remaining matches for `WORKING DRAFT` / `lawyer` / `DRAFT` / `counsel` / `Open questions` / `pre-launch` / `TODO`. `strip-internal-content.ts` is now a **no-op safety net**, not load-bearing.

**Disclosures were moved, never dropped.** Where an internal note carried the only statement of a fact, the fact became body prose — notably the **no-opt-in admission** (§6.4-bis now states in the published text that AI reflections and the safety check are on by default under an opt-out toggle, "weaker than the explicit, affirmative, separately-given opt-in that Article 9(2)(a) is generally understood to require", and that Tides is "deliberately not claiming a consent the app does not obtain"), the LGPD mirror of the same, the Sentry email opt-out route (§3.10), and per-entry deletion by email (§3.2, §6.4-bis). Six dangling cross-references were rewritten to stand alone.

> [!danger] Two open risks the finalisation did not close
> 1. **The lawyer gate never cleared.** "Final v1.0" is a version label, not a review. The Art. 9 *retention* question (may a derived special-category record be kept on an opt-out basis?) is still unanswered, and the published document now states on the public record that the likely-required basis is not collected. That honesty is correct, but it is a signed admission usable in an AEPD/ANPD complaint. The real fix is counsel's written sign-off on the opt-out model **or** an opt-in gate in the app — not wording.
> 2. ✅ **RESOLVED (2026-07-29, uncommitted)** — the unverified **RevenueCat DPF certification** claim (§6.6, §11) was corrected to rest on the **SCCs** as the primary and stated mechanism, matching RevenueCat's own DPA (verified 2026-07-28 against `revenuecat.com/dpa` and `revenuecat.com/security-and-compliance`: neither claims DPF; the DPA offers the SCCs and forms part of the customer agreement automatically, no separate signature). Policy now states RevenueCat's own documents do not claim DPF certification. **Last updated bumped to 2026-07-29, version stays 1.0**; §12 now covers date-only factual corrections. ⚠️ Open follow-up: an SCC-based transfer expects a *Schrems II* **TIA for RevenueCat** — one exists for OpenAI, none is on file for RevenueCat; the policy deliberately does not claim one. Prepare it (pseudonymous ID + purchase history only is the supplementary-measures core).

**The operational checklist died with the Open-questions section** and now lives nowhere in the legal docs: hosting URL, Data Safety form match (`docs/post-launch/tides-plus-data-safety-checklist.md`), submission-day SKU/price/trial verification, and the ES/CA/PT-BR legal translations. Track them in [[Launch Status & Gates]].

## Tides+ subscription terms (added 2026-07-06, terms.md v0.2 §3-bis)
Terms now cover the [[Tides+ Monetization|Tides+]] contract: plans/prices (store-localized, EUR base), Apple/Google as **merchant of record** (RevenueCat = entitlement processor), 15-day trial (cancel-before-end = no charge), auto-renewal + store-settings-only cancellation, price-change consent (non-consent lapses, never silent rollover), restore, discontinuation. Key positions, all **draft pending lawyer review**:
- **EU 14-day withdrawal**: Tides+ classified as a **digital service** (not content) → Art. 16(m) carve-out does not apply; the window runs from trial start so the 15-day trial covers it; no-trial edge gets Art. 14(3) pro-rated refund. Lawyer question #1.
- **CDC Art. 49 (Brazil)**: 7-day repentance falls inside the trial; whether it re-attaches at each renewal is left open for Brazilian counsel.
- **Account deletion ≠ cancellation** — stated bluntly in its own subsection; cancel first, delete second. In-app warning shipped 2026-07-06: the delete confirmation shows it to entitled users (trial included) with a quiet open-store-settings action.
- Fixed four stale "Tides is free" statements (§3, "In short", §7, §11 liability cap formula). Numbering uses the established `-bis` convention to avoid desyncing cross-references.

## Tides+ privacy disclosures (added 2026-07-06, privacy.md v0.2 §3.11 + §6.6)
The [[Tides+ Monetization|Tides+]] subscription is now on the privacy record, **draft pending lawyer review**:
- **§6.6 RevenueCat, Inc.** added as a sub-processor: entitlement management; receives the pseudonymous Tides `User.id` as app user ID (verified — no `logIn`, no `setAttributes`/`setEmail`, no `collectDeviceIdentifiers`), purchase/entitlement history, Play purchase tokens, default SDK device metadata. US-based; **EU–US DPF, certification to be re-verified at publication**, SCC fallback via RevenueCat's DPA; LGPD Art. 33 mechanism flagged for Brazilian counsel.
- **§3.11 Subscription and billing data** discloses first-party records: `isPremium` flag, `SubscriptionAudit` webhook ledger (event type, product id, store, period type, expiry), and the `GlimpseEvent` preview ledger — all cascade-deleted with the account. Card details never reach Tides or RevenueCat (Google Play is merchant).
- Stale "product is free / paid tier hypothetical" language corrected (§4, "In short" — now nine bullets); retention (§5), cross-border (§11), and glossary updated.

## Stored safety flag (privacy.md v0.3 + DPIA v0.4, 2026-07-23)
The `safetyFlag` wire fix (see [[Known Issues & Fixes]]) made the screening result **persistent** — which directly contradicted privacy.md v0.2 §6.4-bis ("the result is never stored") and tripped the DPIA's storage flip-condition. Both documents re-drafted same day (`f1fc80b`), **draft pending lawyer review**:
- **§6.4-bis rewritten truthfully**: a single yes/no `safetyFlag` is stored on the entry (never the category scores), for exactly two protective purposes — the support card and permanent exclusion from anniversary/sky-echo resurfacing. Guarantees restated: no aggregation, no admin surface, no logs/Sentry, no ads/gating use. New **Art. 16 rectification route** (email → flag cleared). Art. 22 analysis extended to the third consequence (resurfacing exclusion; *SCHUFA* non-adverse — lawyer to confirm). Retention: with the entry until account deletion; included in the export.
- **§8 export**: every exported entry carries an explicit `safetyFlag` boolean + a `fieldNotes.safetyFlag` plain-language note (localized, four languages; "not a diagnosis, not always accurate, never shared; `false` also covers check-did-not-run").
- **§7.1 LGPD mirror**: stored flag = *dado pessoal sensível* (Art. 5, II); Art. 18, III correction route; Brazilian-counsel marker.
- **DPIA v0.4**: ephemerality basis retired → §6 storage controls (single boolean, single location, erasure cascade, two purposes only); new stored-Art. 9-record risk row; six successor flip-conditions (aggregation, admin surface, Sentry/logs, human review, purpose creep, widened footprint).
- 🔴 **The controlling pre-ship question sharpened**: no longer "may the screening run on an opt-out basis?" but "may an **Article 9 record be retained** on that basis?" — lawyer must clear both before this reaches real users.

## Data-safety form (`.claude/launch/data-safety-form.md` — ⚠️ local-only, untracked since `ccf4b4d`; see [[Launch Status & Gates]])
- §B.4 **"Shared = Yes"** for OpenAI (reflection text) — must match privacy policy **§6.4**.
- Depends on OpenAI account-side **API logging OFF + training OFF** for the "not used for training" claim. See [[Launch Status & Gates]].
- **Tides+ delta (2026-07-06):** §B.2 Purchase history flipped **No → Yes** (Optional; App functionality + Fraud prevention + Analytics-with-caveat); §B.12 App interactions flipped **No → Yes** for the glimpse ledger (decision flagged for lawyer); §B.1 User IDs note covers the RevenueCat app user ID; §B.14 stays "No" (no `collectDeviceIdentifiers`). Click-through for Tiago: `docs/post-launch/tides-plus-data-safety-checklist.md` (includes the future iOS privacy-label delta).

## What's disclosed
- AI reflections (post-entry only) via OpenAI `gpt-4o-mini`, with opt-out. Birth data captured + stored (drives the chart). Sentry crash reporting (silent, `sendDefaultPii:false`). No analytics, no behavioral tracking.

## Crisis-support card (self-harm response)
Surfaces in Settings (`you.support.resources.*`) and is the deep-link target of the in-moment self-harm flow (`SupportOffer` → `SUPPORT_RESOURCE_PATH`) — one rendered surface serves both. The `in-app-strings.md` §3.1 **legal floor** mandates three **non-removable** elements, in every language:
1. The **findahelpline.com** pointer — named in *visible* copy (not just a tapped URL) and framed as a finder that adapts to the user's country/language. A working link alone is **not** a disclosure.
2. A pointer to the user's **own local emergency services**, phrased as something *they* reach — never a number Tides displays.
3. The explicit **"Tides is not a crisis service and cannot contact anyone for you"** disclaimer (`${appName}` interpolated).
- **No hardcoded emergency number** in any language (removed 2026-06-27; the location-aware finder + generic local-services line replace it — a stale/wrong number shown to a user in crisis is a liability). Completed in `b3d9580`.
- ⚠️ **Open for counsel** (legal-flagged, cannot be closed in code): (a) confirm that "location-aware finder + generic local-services line, no Tides number" is a defensible self-harm-triggered disclosure; (b) the crisis-branch edits to `privacy.md` / `terms.md` / `dpia-crisis-screening.md` need DP-lawyer sign-off before publication. See [[Launch Status & Gates]].

## Google Play 2026-07-15 policy audit (2026-07-24)
Full matrix: `.claude/legal/play-policy-audit-2026-07-24.md` (Play's July-15 announcement pulls **third-party AI integrations** explicitly into the User Data policy and foregrounds **precise-vs-approximate location** in Data safety; 30-day window). Verdict: chat/SMS items N/A, target API compliant (Expo SDK 54 → Android 16), **no under-declaration found** — but four gaps:
1. **GAP-1 (high): third-party-AI in-context consent** — reflections reach OpenAI by default with no runtime prominent disclosure before first send; distinct from the GDPR Art. 9 lawyer gate (clearing one does not clear the other).
2. **GAP-2: `data-safety-form.md` still says the safety-screening result is "never stored"** — false since the v0.3 storage change; also forces re-deciding the Health-info "collected" checkbox with the lawyer.
3. **GAP-3: location over-declared** — form says Precise=Yes and both form + privacy §3.4 claim `ACCESS_FINE_LOCATION` is declared; code blocks FINE, approximate-only.
4. **GAP-4: `in-app-strings.md` toggle copy still says "never stored".**
Root cause of 2–4: the v0.3 safety-flag change propagated to `privacy.md`/DPIA but not to the two other Play-facing docs. **Repo fact worth knowing: the self-harm screening runs for FREE users too** (no premium gate on the Moderations call; zero-cost, so the AI-spend rule holds; drafts describe it honestly). ⚠️ **Tiago-only (Play Console): IARC content-rating questionnaire (no record in repo — "no unrated apps" is removal-grade) + developer-verification/app-registration check.**

**Gaps 2–4 CLOSED same day** (`e6fedc1`): data-safety form v2026-07-24 (safetyFlag stored + in export across §B.3/§B.4/§B.12; Health-info **collected = Yes pending lawyer**; §B.10 Precise=No/Approximate=Yes; new §Open 10 records Play-consent ≠ Art. 9 consent), `privacy.md` **v0.3.1** (§3.4 coarse-only manifest patch), `in-app-strings.md` **v0.3** (stored-flag reality in §1.1/§2.2). Shipped translation strings verified clean — no locale carries "never stored"; separate non-blocking follow-up: `you.data.ai.aside` *under-describes* (omits the safety check), re-author gated on the lawyer's variant choice. **GAP-1 paperwork drafted**: `.claude/legal/ai-disclosure-proposal-2026-07-24.md` — first-run AI disclosure, V1 acknowledge vs V2 accept/decline with independence truth-table, EN draft copy both variants, never interleaves the crisis path, accountability record (itself a new data field — must enter privacy + Data Safety before any submission including it). Nothing ships until the DP lawyer approves a variant.

## Contact address → `hello@example.com` (v1.1.1, 2026-08-11)
`privacy.md` and `terms.md` are both **v1.1.1**, and the controller contact is now `hello@example.com` (also in `dpia-crisis-screening.md`, `in-app-strings.md`, `notification-defaults-and-sharing-assessment.md`, and `eas.json`'s `EXPO_PUBLIC_FEEDBACK_EMAIL`). Driven by EU DSA trader verification: Apple publishes a trader contact on the EU product page, and it must not disagree with the Art. 13 controller contact.

**Third digit, not second — and the documents set that rule themselves.** `privacy.md` §12 says a correction that changes neither what is collected, nor who processes it, nor the user's rights takes a third digit. Changing the *channel* for exercising a right is not changing the right. `terms.md` §8 previously promised an in-app notice for *any* change, which a silent 1.1.1 would have broken, so it gained the same narrow correction carve-out privacy §12 already had; notice and the deletion window for material changes are untouched.

- ⚠️ **`hello@example.com` must be forwarded, never retired.** `EXPO_PUBLIC_FEEDBACK_EMAIL` is replaced by Babel at *transform* time, so the old address is baked into every shipped bundle; already-installed clients keep mailing it, silently and with no fallback, for as long as their users decline to update. Deliberately **not** disclosed in either document — naming a second address re-creates the two-contact-points problem and stakes a published statement on a Gmail account never being deleted.
- **A third address is live**: `apps/web` publishes `hola@tidesjournal.app` in the landing footer (all four locales, key `site.footer.contact`). The legal pages themselves are clean — `LegalPage` calls `SiteFooter` without `contactEmail` — but tidesjournal.app serves one contact and its own privacy policy another. Tiago's call (2026-08-11): unblock Apple with the Gmail, resolve the domain address separately, **and confirm `hola@` actually delivers first** — a bouncing controller contact is a worse defect than an inconsistent one. **Update (2026-08-15, bug-sweep):** the footer now publishes the policy's own Gmail in all four locales (per the 2026-08-11 call — one contact everywhere until the domain address is resolved); `hola@` no longer appears anywhere user-facing. If Tiago later stands `hola@` up, flip footer + documents together in one release. The footer's `hreflang` also now uses `HTML_LANG_BY_LOCALE` like the nav.
- **There is no in-app legal-change notice mechanism at all — and as of 2026-08-11 it is submission-blocking.** `apps/mobile/src/core/constants/legal-urls.ts` links out and that is the entire surface — no version check, no notice, and no `*.notice` strings anywhere in `packages/translations`. Two published promises are outstanding: `terms.md` §8(2) owes a calm in-app notice for a substantive change (v1.2 is one, and the iOS amendments add more) and `privacy.md` §12 already owes one for v1.1 (notification defaults + share card).

  The old framing — *"before Tides+ goes on sale, not before submission"* — assumed two dates. **Tides+ sells from the launch hour** (see [[App Store & iOS]]), so these notices are owed on documents governing a live paid subscription from day one. Nobody has relied on the old wording yet, since no subscription has ever been sold, but that grace ends at launch.

  ⚠️ **Do not assume the one-time dismissible note is compliant.** It is the recorded recommendation, but that recommendation predates this escalation, and the share-card analysis (`notification-defaults-and-sharing-assessment.md` §2) reached the opposite conclusion for a neighbouring instrument: **no compliant middle** — only *visible and permanent* or *absent*, with one-time note, toast, hint and label all failing. That finding concerned a **processing disclosure**; whether a **change notice** is the same instrument is a `tides-legal` ruling, and it determines what gets built. Settle it *before* any design work — if the two are the same instrument, the cheap answer disappears and the result is a permanent surface rather than a dismissible one.

## ⚠️ iOS reopens GAP-3 on purpose — the location claim is now platform-split
**Open, ship-blocking, `tides-legal` work.** GAP-3 above was closed by declaring location **approximate-only** — in the Play form §B.10 and in `privacy.md` §3.4, both justified by Android's blocked `ACCESS_FINE_LOCATION`. **That justification has no iOS equivalent**, and on 2026-08-11 Tiago chose to ship **precise location on iOS** rather than force it down: `NSLocationDefaultAccuracyReduced` would have been the analogue, but iOS reduced accuracy can report coarser than `CACHED_FIX_REQUIRED_ACCURACY_M = 5000` (`live-coords.ts`), which would make weather **silently stop resolving** with no error path. The App Store privacy manifest therefore declares `NSPrivacyCollectedDataTypePreciseLocation` (`d1c6ebd0`).

Consequences, none of them closed:
- `privacy.md` §3.4 currently contains a statement that is **false for iOS**. Under CLAUDE.md rule **H3** (documents ship in the same release as the behaviour) this blocks the App Store submission. The fix is to scope the "approximate only" claim and the `ACCESS_FINE_LOCATION` reasoning to Android and state iOS as precise — `apps/web` renders straight from this file.
- The App Store nutrition labels must say **Precise**, while Play §B.10 stays correct as written at **Approximate**. **The two forms now legitimately differ.** Record that in §B.10 itself, or the next person reconciling them will read it as a defect and "correct" the wrong one — which is exactly how GAP-3 was created.
- §3.4's separate **background-location** claim survives intact on both platforms (`isIosBackgroundLocationEnabled: false`, no `UIBackgroundModes`, no `ACCESS_BACKGROUND_LOCATION`). Amend the *precision* claim only; do not over-correct and weaken a promise that is still fully true.

Still unresolved and untouched by this decision, both needing the same answer on both stores before the Apple nutrition labels can be filled: **Health info** (Play §B.3 "Yes — pending the DP-lawyer's ruling") and **birth date/time/place** (Play §B.1 "Other info").

## No lawyer before revenue — and what stands in for one (Tiago, 2026-08-11)
Tiago's call: engage a DP/consumer lawyer once Tides is selling, not before. The interim substitute is a research pass benchmarking both documents against ten comparators' **live published** terms and against Apple's stated requirements — `.claude/legal/self-review-2026-08-11.md`. **It substitutes for completeness, not for judgement**; §5 of that report keeps the ten questions research cannot settle as a standing list, so they survive without reconstruction.

**The reassuring half, worth knowing before anyone panics about the list below:** across ten comparators (Daylio, Finch, Stoic, Reflectly, How We Feel, Day One, Journey, Co–Star, The Pattern, CHANI) Tides sits **at or above the category ceiling on everything substantive**. Only 2 of 10 name their AI provider; none mention LGPD; none link the ODR platform; of the two that address the EU withdrawal right, one tells consumers they have 7 days against a statutory 14. One comparator's live terms still carry a different product's subscription clause. Category quality is low — the gaps below are Tides being held to a higher standard than its market, not Tides being behind it.

One thing the benchmark **sharpened rather than settled**: both comparators that disclose an AI provider frame it as **opt-in**. Tides' self-harm screening ships **opt-out**, which is the existing Art. 9 question (see §Open 10 of the data-safety form) — now with category evidence pointing the other way.

### 🔴 Apple's minimum EULA — `terms.md` satisfies 0 of 10
Verified against Apple's published *Minimum Terms of Developer's EULA*. Missing entirely: the Apple acknowledgement / not-a-party clause, the maintenance-and-support disclaimer, the warranty-failure refund mechanic, product claims, IP claims, US export compliance, and the third-party-beneficiary clause. More fundamentally, **`terms.md` never licenses the app to the user at all** — §5 only licenses user *content* to Tides.

Two compliant routes, and **the cheap one is the right one**:
- **(a) Leave the App Store Connect *License Agreement* field on Apple's Standard EULA.** It governs the app licence; `terms.md` governs the service. **No document change, no §8 notice triggered.**
- (b) Add a ~300-word Apple App Store addendum — the category norm (Day One, The Pattern, CHANI, Finch carry it near-verbatim) — but a substantive **v1.3** that trips the notice obligation Tides already cannot discharge.

Either way Apple requires Terms of Use + Privacy Policy links **in the app and in the metadata**.

### 🔴 The legal documents are English-only — decided 2026-08-11: **translate**
`.claude/legal/` has **no `es/`, `ca/` or `pt-BR/` subdirectory**, and `apps/web/src/core/legal/read-legal-document.ts` falls back to English **silently** (`candidatesFor` tries `{locale}/{slug}.md`, then the English root). So `tidesjournal.app/es/terms`, `/ca/terms` and `/pt-br/terms` all serve English **today**, to the primary market. Weak against a Spanish or Catalan consumer, and the **Catalan Consumer Code Art. 128-1** language right applies in the home market. ~98 KB across two documents × three locales.

**Tiago's call: translate.** English-only was the cheaper answer and was declined — the app being fully multi-locale is what makes the gap conspicuous. Four things govern the execution:

> ⚠️ **Re-scope this pass against the Catalan retirement (2026-09-10, `68a37735`).** This section was written while four locales shipped, and `.claude/legal/ca/` (privacy, terms, GLOSSARY) was **deleted** by that commit. The translation target is now **ES + PT-BR**, ~2 documents × 2 locales. **What does *not* follow automatically is the Art. 128-1 question** — the Catalan Consumer Code language right attaches to where the establishment is (L'Hospitalet), not to which locales the app ships, so retiring the locale may not retire the obligation, and the `full oficial de queixa/reclamació` (art. 331-1) is unaffected either way. That is a `tides-legal` call, not a housekeeping one — do not delete the Catalan legal items on the strength of the locale retirement alone.
- **Order is load-bearing.** Finalise the English amendments (the location split, Apple as identity processor, the Sentry gap, the analytics scoping, the Android vocabulary, the dead ODR link) **first**. Translating ahead of them wastes the whole pass.
- **One translator agent owns each locale end-to-end**, so terminology stays consistent across ~98 KB, working from a glossary of the terms that must render identically everywhere (controller, processor, legitimate interest, withdrawal, personal data, subscription, trial).
- **Legal register, not Tides voice.** The translator agents' standing brief is warm and invitational; that is *wrong* here. Statutory terms take their real legal-system equivalents — **LOPDGDD** vocabulary for ES, Catalan consumer-code vocabulary for CA, **LGPD** vocabulary for pt-BR (genuinely different from a literal Portuguese rendering of GDPR terms, and it must not read as pt-PT). `tides-legal` reviews each document before it lands: a mistranslated obligation is worse than an untranslated one.
- **Code side:** `read-legal-document.ts` must resolve locale subdirectories with English as an **explicit** fallback rather than a silent one. ⚠️ `apps/web` renders `.claude/legal/*` at **build** time — a file not picked up at build is invisible in production.

## ⚠️ The production web image was shipping the internal legal memos (found + fixed 2026-08-12, `afdc7c3b`)
`read-legal-document.ts` builds its path with a **dynamic `path.join`**, which Next's file tracing cannot resolve — so it fell back to globbing the whole of `.claude/legal/` into the standalone output. The DPIA, the notification-and-sharing assessment, the Play policy audit, the AI-disclosure proposal and the *"no lawyer yet, here are the open questions"* self-review were all riding into the deployed container.

**Posture, not exposure** — none of it is web-reachable, since the reader only ever resolves `privacy.md` / `terms.md`. But a DPIA sitting in a production image is worth not doing, and the directory had just grown by nine files, so the blast radius was widening quietly.

The `Dockerfile` `COPY` is now narrowed to the two English documents plus the three locale **directories**. ⚠️ **Directories deliberately, not a per-file list** — a file list fails *silently* when a locale is added, and silent fallback to English is the exact failure this whole track existed to remove. Residual accepted with eyes open: each locale's `GLOSSARY.md` (a translator's working document) rides along. Not sensitive and not reachable; the alternative was a list that breaks quietly.

**Generalise it:** a dynamic path in a build-time read defeats Next's tracing, and the failure mode is *over*-inclusion, which no test catches because everything still works. Any build that reads from a directory of mixed public and internal files needs its `COPY` narrowed explicitly.

A second finding came out of the same narrowing: **metadata image routes do not inherit the layout's segment config**, so an invalid locale's OG card returned 200 and read the legal directory *at runtime* — succeeding only because the untraced copy happened to be present. `dynamicParams` was the wrong tool (it 404s valid locales too, since the generated route carries a metadata id the static params don't supply) and `notFound()` inside `generateImageMetadata` breaks the build. The render function now returns a real 404 with a body.

## All four locales, both documents — Phase B complete (2026-08-12)
`.claude/legal/{es,ca,pt-br}/{privacy,terms}.md`, each with a `GLOSSARY.md`. Privacy reached **1.3.2** on the way (`5916270d`, "four things the rename sweep missed"). The change notice ships in four languages (`ec52d23d`), and `afdc7c3b` settled the contract's name per locale — **Terms of Use / Términos de uso / Condicions d'ús / Termos de Uso** — with a test that reads title and H1 from their real sources rather than a fixture, so that specific drift cannot return.

## Translating the documents audited them — the strongest finding of the whole pass (2026-08-12)
The order given was *finalise the English, then translate*. That order is right but **incomplete**: the translation pass surfaced defects in the English that every review of the English had missed, because a translator must resolve every referent to render it, while a reviewer can read past one.

- **v1.3.1 (`bc9a5992`) — the documents named a control that does not exist.** Both told the user to find a *"Disable AI reflections"* toggle in Settings. The shipped control is **"AI reflections"**, in Settings under **Your data**, on by default and switched off — *positive* polarity, where the documents described a *negative*-polarity control you enable in order to disable. **All three translators caught it independently**, which is how you know it was real rather than a reading. A user following the policy would have looked for something that isn't there.
- **`privacy.md` §3.11 says "Terms of Service" in live body text** — and it is **line-wrapped across `Terms of` / `Service`**, so `grep "Terms of Service"` returns only the four changelog hits and reports the document clean. That is almost certainly how the 1.3 rename sweep missed it, and I reproduced the false negative myself before re-checking. **On any prose sweep, search newline-insensitively:** `tr '\n' ' ' < file | grep -oE '.{60}PHRASE.{40}'`. A multi-word phrase in wrapped prose is invisible to line-oriented grep.

**Generalise it:** a translation pass is a defect-detection pass on the source. Budget a *second* English review after translating, rather than treating the English as frozen once translation starts.

## The change-notice ruling — why a dismissible modal passes here and did not for the share card (2026-08-12)
`tides-legal` was asked to settle whether the share-card finding governed this too. It does **not**, and the distinction is the durable part: a **processing disclosure** must be visible at the moment the processing happens, which is why the share card had *no compliant middle* — only visible-and-permanent or absent. A **change notice** is a **pointer, not a substitute**: everything it points at lives permanently in the documents' own version history, so the notice discharges its duty by directing the reader there once. That is what licenses a one-time, dismissible, non-recurring modal (`61a705d1`, spec at `.claude/design/legal-change-notice-spec.md`).

The documents were made to carry that argument rather than a memo: privacy §12 now states the interlock — *"a version of this policy without an entry here is not a thing we will publish"* — which is what keeps the pointer honest.

**Two formulations worth preserving.** The notice block is written as a **publication rule, not a factual claim**: *"We are not publishing this version into an app that cannot show the notice."* That cannot become false in either direction — if the mechanism slips, the version isn't published, so nobody reads the sentence. It is rule H3 restated as a user-facing commitment, and it survives skew between the web document going live for App Review and the build shipping. And the lateness is admitted rather than smoothed: *"delivering it now does not make it timely — it makes it delivered."*

## Terms translated to ES / CA / PT-BR — with a glossary per locale (2026-08-12, `c3c0ed88`)
`.claude/legal/{es,ca,pt-br}/terms.md`, each beside a **`GLOSSARY.md`** fixing the statutory vocabulary for that locale (controller, processor, legitimate interest, withdrawal, …). The glossary is the mechanism that keeps ~98 KB internally consistent when one agent writes a document across many passes — reuse it for privacy rather than re-deriving terms.

⚠️ **Only `terms.md` is translated. `privacy.md` is still English-only in all three locales**, so `/es/privacy`, `/ca/privacy` and `/pt-br/privacy` still fall back. Phase B is half done.

`read-legal-document.ts` resolves `{locale}/{slug}.md` and falls back to the English root, returning **`sourceLocale`** alongside `requestedLocale` — so a fallback is now *detectable* by callers rather than silent, which was the fix asked for. Whether any surface actually reads `sourceLocale` to tell the user they are reading English is unverified.

### 🟠 One contract, four names (found 2026-08-12)
The Terms document is named differently on every surface that points at it. In Spanish: `Términos` (the onboarding link), `Términos de uso` (the new Settings leaf), `Términos y condiciones` (the web page `<title>`, `apps/web/src/content/es.ts:21`) — and the document itself is headed **`Terms of Service`**, in English, in *every* locale, because `terms.md` has a single heading. English acquired the same split when `auth.terms.terms-link` was relabelled to *Terms of Use* for Apple's 3.1.2 wording while the document it opens kept saying *Terms of Service*.

Apple 3.1.2 has the reviewer cross-check the in-app link, the metadata link and the document itself. Cheap to fix, and worth fixing: **one name per locale, consistent across the document heading, both link labels and the web title.**

⚠️ **The fix is per-locale, not global.** Three translator agents working independently each reached a *different* convention — `Términos de uso` (ES), **`Condicions d'ús`** (CA), `Termos de Uso` (PT-BR, title-cased where Spanish is not). That divergence is correct and must survive: *Termes d'ús* would be a double-hop calque (English *terms* → Castilian *términos*, itself an anglicism → Catalan), whereas *Condicions d'ús* is what a Catalan consumer recognises as the name of a document — which matters most in exactly the market where the **Art. 128-1** language right applies. Flattening the four locales onto one string would be a regression dressed as consistency. Naming the contract is a `tides-legal` call; rendering the chosen name natively is the translators'.

### 🟠 `terms.md` §12 links a dead ODR platform
Verified live: the EU ODR platform closed **20 July 2025** (Reg. (EU) 2024/3228) and the URL now redirects to a Commission notice. A dead link inside a consumer-rights clause. Removing the sentence is trivial; what replaces it is an ADR drafting decision.

### Over-commitments: keep, don't soften
All five v1.2 promises came back **keep**. Direct reimbursement is deliverable — Play Console lets a developer refund an order, and iOS is out-of-band personal payment (double-refund and tax-character risks documented; an ops procedure is recommended). The Art. 16(m) non-reliance is the better legal reading anyway, and the Art. 14(3) ceiling and the CDC clause are near-restatements of their statutes. The only **build** verdict was the missing in-app notice mechanism, already tracked.

## ✅ Privacy 1.7 / Terms 1.4 shipped 2026-08-31 — and verified rendering on a device
`LEGAL_NOTICE_VERSION = 'privacy:1.7|terms:1.4'` (major.minor only — a third digit re-shows the notice
to **everyone**, the guard is string equality). All eight documents carry matching versions. The
in-app notice was confirmed on an emulator rendering *"versions 1.1 to 1.7"*, with the three clauses
most likely to be got wrong all landed: the decline row disclosed with its Art. 21 route,
***"we do not profile you"* replaced rather than softened** (§3.2 now names the You drawing as
profiling under Art. 4(4), deciding nothing, so not Art. 22), and the **§10 age correction** — the
onboarding wheel's floor is now described as *"a limit on a value you choose to give us rather than a
check we perform."*

**1.6 was skipped deliberately** and §12 says so in all four locales, because 1.5.1 publicly promised
the `UserMemoryFact` disclosure "in the next version". It still publishes on its own.
⚠️ `LEGAL_NOTICE_PUBLISHED_AT` is the commit instant — **bump it if `main` deploys materially later**,
or the notice silently acknowledges accounts that never saw it.

## ✅ All of the below were closed on 2026-08-12 — plus five defects nobody had listed
`privacy.md` reached **1.3.2**, `terms.md` **1.3.1**, both live in all four locales. The six items in the next section are **done**; it is kept for the reasoning, not as a worklist. What the pass found that no checklist contained:

1. ⚠️ **`tracesSampleRate: 0.2` does almost nothing — and what *does* leave the device is worse than what the policy described.** No instrumentation registers a root span and the native layer strips the rate, so performance transactions are largely not sent. **Breadcrumbs are**, and two of them carry a URL containing an **entry id**. §3.10 previously described navigation breadcrumbs this build never produces. **Live on Android today**, not an iOS question.
2. ⚠️ **Undisclosed geocoding egress.** `reverseGeocodeAsync` sends coordinates to Apple/Google on two production paths, never disclosed until now. Also live on Android. Argued in the new §6.7 as **recipients**, not sub-processors.
3. **Google Sign-In recharacterised** sub-processor → recipient, because the reasoning applied to Apple was equally true of it. **Lawyer item**: reasoned from the same facts as §6.7, *not* from a search establishing that no Google DPA exists.
4. **§9 was false once SIWA landed** — it claimed refresh tokens are only ever stored hashed. `appleRefreshToken` is plain `TEXT` and cannot be hashed, because revocation must replay it.
5. **A phantom toggle in eight places**, fixed also in `in-app-strings.md` §2 and in the **DPIA** — the document that would go to the AEPD.

**Three claims in the deploy checklist were themselves wrong:** `read-legal-document.ts` needed no change (the mechanism existed; `sourceLocale` already made the fallback visible), and the directory is **`pt-br`, not `pt-BR`** — ⚠️ the wrong case resolves on macOS (APFS, case-insensitive) and **silently serves English on the alpine host**, so a deliberately mutated resolver still passed locally. Any locale-directory work must be verified case-sensitively.

**Still open:** §14 now contradicts §11 on how many *recipients* exist (§14 says four, §11's new lead-in implies ten — same class as the §6.7 defect; fix EN first, the three locales deliberately mirror it so they stay in step) · CA `auth.terms.terms-link` is still the calque `Termes` against `Condicions d'ús` elsewhere, an unresolved disagreement between the translator and `tides-legal` · `LEGAL_NOTICE_PUBLISHED_AT` is a deploy-day placeholder · the Catalan **`full oficial de queixa/reclamació`** (art. 331-1 Codi de consum; the establishment is in L'Hospitalet, so the obligation is **live, not theoretical** — term pre-registered in `ca/GLOSSARY.md`).

## Email + password auth — the live exception firing in anger (2026-09-15)

The clearest worked example of the non-deferrable rule above, and worth reading as one. Adding a third sign-in provider (see [[Auth & Sessions]]) makes **four affirmative statements false across six published locale files** — among them *"Tides has no password of its own and never asks you for one"* and *"no password reset (there is no password)"*. A published document denying a channel the build is about to open is not a deferrable legal question; it is the truthfulness rule, so the pass ran **with** the build rather than after it.

- **privacy → 1.9, terms → 1.6**, `LEGAL_NOTICE_VERSION` → `privacy:1.9|terms:1.6`. Second digit, not third: §12 reserves the third for corrections changing nothing about what is collected, who processes it, or rights — this changes all three. Not 2.0; §12 defines no major threshold, and 1.9 → 1.10 stays available because the constant is compared by **string equality, never ordered**.
- **A user-facing notice is required** — new data category, new recipient, and a channel the live document denies exists. ⚠️ `LEGAL_NOTICE_PUBLISHED_AT` must be set to the **measured merge instant**; its current value carries a `TODO(deploy)` admitting it is a rounded header date, and [[Known Issues & Fixes|a past value silently marks accounts as having accepted a document they never saw]].
- **Six locale files move in one commit** — `privacy.md`, `terms.md` and their `es/` and `pt-br/` counterparts. The guard at `apps/mobile/src/core/constants/legal-notice.spec.ts` enforces identical version **and** identical `Last updated` across all three locales, so a locale left behind fails the build. Legal translation is its own discipline — not `tides-psychologist`.
- **Drafts are staged, not published:** `privacy-1.9-email-auth-draft.md`, `terms-1.6-email-auth-draft.md`, `email-auth-assessment-2026-09-15.md`, ledger rows **L41–L51**. `privacy.md` and `terms.md` are untouched so they cannot get ahead of the binary (H3).

**Blockers that are not code.** An **Art. 28 DPA with Resend**, with SCCs (2021/914 Module Two) and completed annexes — no DPA, no first email, as a matter of law. And the Resend sending domain must be registered in Apple's *Sign in with Apple → Email Sources*, or codes to Hide My Email relays bounce silently.

**Play / Apple.** Only the **Email address** row moves — add *Fraud prevention, security, and compliance* to Purposes. ⚠️ **Play has no "Credentials" data type**, anywhere in the taxonomy; the recommendation is no new row rather than forcing one. *"Data shared with third parties"* **stays No**: Resend is a service provider under Play's own carve-out and the destination is the data subject's own mailbox. That sits beside the OpenAI rows, which are `Shared = Yes` out of caution — **a real asymmetry that must be stated in the form**, because a form contradicting itself is precisely what Google reads it for. Apple: no label change; **4.8 is not triggered by a first-party login.**

**The generalisable finding:** the DPIA pass caught three security defects in a feature that was already green and fully tested — a timing oracle, an unbounded retention log, and an unpeppered credential digest. Detail in [[Auth & Sessions]]. Deferring legal review on *security-adjacent* work defers finding bugs, not just paperwork.

## The terms line under an open keyboard — `Create` keeps it, `SignIn` does not (2026-09-18)

Tiago ruled on a device that `create an account` and the *"By continuing, you agree to our Terms of
Use and Privacy Policy"* line must leave the keyboard-lifted footer, because together they measure
~184dp and were squeezing the screen's own message off the top. The layout half is in
[[Design System]]; this is the legal half, and it splits the two screens.

**`SignIn` — drop both, no finding.** Authenticating an existing account forms no contract, opens no
new purpose, and collects nothing beyond the credential. **GDPR Art. 13(4)** and **LGPD Art. 9**: no
duty to re-provide information the data subject already has. Changed documents travel on their own
channel (`legal-notice-modal` + `LEGAL_NOTICE_PUBLISHED_AT`). The line there is courtesy — hence the
`legalLine: 'courtesy'` value, which leaves with the keyboard.

**`Create` — the disclosure stays at the commit press.** The binding constraint is **contract
incorporation, not privacy law**: Ley 7/1998 (Condiciones Generales) Art. 5.1 requires a real
opportunity to know the conditions before contracting, TRLGDCU Art. 80.1 requires accessibility, and
the click-wrap case law that survives (*El Majdoub*, C-322/14) puts the line **with the commit
control**. Art. 13 GDPR rides along: that press is the first processing of the address and the
candidate password hash. So `legalLine: 'disclosure'` — `compact`, both links live, seated directly
under the button; only the `QuietAction` leaves.

⚠️ **The fact that decides it: both screens pass `autoFocus`** (`Create.view.tsx`, `SignIn.view.tsx`).
**The keyboard is up from first paint.** Any argument of the form *"it is visible at rest before the
user focuses the field"* is false — at rest is a ~250ms animation window, not a state anyone reads.
That reasoning was used to justify removing the line and had to be withdrawn. If `autoFocus` is ever
removed, `Create` softens to defensible either way, but it does **not** reverse, and that removal is
not licence to drop the line.

**Sizing this honestly:** `SignInFooter` renders the same `TermsLine` unconditionally on `Welcome`,
keyboard-free, and `Welcome` is the only route into both screens — so the flow does disclose, two
screens back. A weakness to fix in this build, not a stop-ship.

**Rejected, so nobody re-proposes them:** folding the disclosure into the commit button's
`accessibilityLabel` (a11y parity for something a sighted user is not getting — a trace, not a
disclosure, and it buries the verb in the rotor); a one-time acknowledgement checkbox or modal (more
dp than the line it replaces, plus a tap, plus it is the click-here-to-accept affordance the brand
forbids).

**The item-8 share-card precedent does not transfer.** That *"visible and permanent, or absent — no
compliant middle"* ruling came from a pincer unique to the share card (§2.4 item 7 requires a
pre-share statement, item 8 forbids anything dismissible). No such pincer here: a persistent line is
allowed, a hyperlink is allowed, and both documents have a permanent home in Settings → Legal. What
*does* transfer is that ruling's rejection of a11y-only disclosure.

Working draft, not legal advice — a lawyer should confirm, but it did not need one to unblock.
Reasoning: `.claude/legal/terms-line-keyboard-open-ruling-2026-09-18.md`. Commit `63e62e56`.

## Open before the iOS submission (found 2026-08-11, **all fixed 2026-08-12** — kept for the reasoning)
Surfaced while moving the contact address; all pre-date that change.

1. 🔴 **`terms.md` §3-bis describes a store trial that does not exist**, and §3-bis.6 uses it to reason that no refund is ever due — understating the statutory 14-day withdrawal right on what is actually a paid-from-day-one subscription. Substantive **v1.2**, needs Tiago + lawyer, and an App Review 3.1.2 exposure. Full detail in [[Tides+ Monetization]].
2. **Sentry performance tracing is undisclosed.** `apps/mobile/index.ts` sets `tracesSampleRate: 0.2`, so 20% of sessions send performance transactions; privacy §3.10 is scoped to crash and error reports only. An Art. 13 completeness gap **on Android today**, not an iOS-only one — and the iOS manifest is already ahead of the policy, declaring `NSPrivacyCollectedDataTypePerformanceData`.
3. **"We do not run analytics" will contradict the App Store label.** `PrivacyInfo.xcprivacy` attaches `NSPrivacyCollectedDataTypePurposeAnalytics` to CrashData and PerformanceData — correct under Apple's taxonomy — so the product page will render "Analytics" beside a policy that flatly denies it. Scope the claim (no product analytics — no Mixpanel/Amplitude/PostHog; crash and performance diagnostics only) rather than dropping it.
4. **A Face ID purpose string for a feature that does not exist.** `app.json` passes `faceIDPermission` to `expo-secure-store`, emitting `NSFaceIDUsageDescription`, but nothing in the app uses LocalAuthentication or `requireAuthentication` — and privacy §4 says "We do not use device biometrics for sign-in." The plugin injects the key unconditionally, so the options are dropping the plugin's key or building the lock and disclosing it. Declared-but-unused purpose strings draw review questions.
5. **Android-only vocabulary throughout `privacy.md`**, to fold into the same amendment as the location split: §3.9/§9 "Android Keystore" (iOS is the Keychain), §4 "Android Advertising ID / `AD_ID`" (iOS is IDFA/ATT — worth affirmatively stating Tides never presents an ATT prompt, since `NSPrivacyTracking` is `false`), §4 "the Android manifest does not declare these permissions", §2 "for Android (and, in future versions, iOS)", and every "purchased through Google Play" in §3.11/§5/§7. `terms.md` already says "Apple or Google"; privacy is the lagging document.
6. `.claude/launch/data-safety-form.md` still names the old contact twice, including as the Play Console **deletion-request** contact. Gitignored and local-only, so no tracked-file grep will ever surface it, and the live Play Console field needs the same update.

Related: [[Launch Status & Gates]] · [[App Store & iOS]] · [[Tides+ Monetization]] · [[Server]] (AI) · [[Auth & Sessions]] (delete/export)
Source: `.claude/legal/*`, `.claude/legal/DEFERRED-LEGAL-LEDGER.md`, `.claude/launch/data-safety-form.md`, `.claude/agents/tides-legal.md`
