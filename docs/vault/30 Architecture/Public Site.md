---
tags: [architecture, ops]
---

# Public Site

`apps/web` — the public marketing + legal site at **tidesjournal.app**. Next.js (App Router, `output: 'standalone'`), added 2026-07-28 on `claude/web-landing-site` (PR #72). Deployed as its **own Railway service** (`tides-web`), mirroring the [[Backend Deploy|admin SPA]] pattern: its own `Dockerfile` + its own `railway.json`.

Chosen over a separate repo deliberately — the monorepo lets the site consume `@tides/translations` and `@tides/styleguide` directly instead of growing a parallel copy that drifts, and leaves room for a real Tides web interface later.

## What it holds
The **full marketing site** (`71a4046`, 2026-07-29) plus `/privacy` and `/terms`. Three locales (`en` / `es` / `pt-br`; Catalan retired 2026-09-10, legacy `ca` paths redirect to Spanish), all SSG; `/` negotiates from `Accept-Language`. Zero cookies, zero third-party requests.

> [!note] This supersedes the original placeholder scope
> The site shipped 2026-07-28 as *one* landing page — wordmark · promise · Play badge · legal links · language switcher, **nothing else** (`.claude/design/web-landing-spec.md`). The full build replaces it per `.claude/design/web-full-design-brief.md`.

Seven sections, separated by breathing room and never by borders: hero · why it exists · a day · the sky · the return · patterns · **the reading** · privacy (eight with the reading). **The Tides+ section was removed on 2026-09-16** (`baee6bc1`): Tides+ is switched off while Tides is small and Apple review reads this site, so the section, its ladder, the trial paragraph, the nav entry, and the `TIDES_PLUS_MARKETING_ENABLED` kill switch all went — the app keeps its own server flag. Its slot is taken by **the reading section** (`4ce4de49`, `modules/landing/components/reading-section`): a list of what the almanac reads — the moon's phase and light, weather that holds, pressure turning, the season's turn, the days that return, what shows over many days, the one sentence kept — each with an example line in the app's own register, and one closing line on the sky's older language that names no feature and no switch. A spec fails if any marketing string names a subscription. ES and PT-BR carry the EN text marked `TODO native re-authoring` until ChatGPT's pass (WS5.2). Copy is a typed contract (`apps/web/src/content/marketing-copy.types.ts`) with one file per locale, and it **reuses the shipped app dictionary** for anything the product already says — mood words, the dial prompt, the anniversary and echo labels come from `@tides/translations`, so the site cannot drift from the app's own voice.

The September 2026 refresh uses four current raw App Store captures under `apps/web/public/shots/2026-09/en/` (approximately 168 KB combined): Today, almanac, anniversary, and timeline. All retain the raw image proportions at 880×1912. The same English captures appear on all three locales; ES/PT-BR label their language explicitly. Corresponding text now describes the almanac and optional astrology. See [[Web & Admin Review 2026-09-20]].

**No longer zero client JS.** Three client components: `mood-dial` (interactive, reuses the app's dial vocabulary), `reveal-boot`, and `scroll-choreography`. Everything else stays server-rendered. If the zero-JS property matters for a future decision, it is gone — check these three before assuming otherwise.

**Light design preview (2026-10-07).** In `next dev`, `?theme=light` selects CSS
variables derived from the same `@tides/styleguide` palette as mobile and
persists for navigation within that tab; `?theme=dark` resets it. The boot
script, Light rule and route-sync effect are disabled in the production build,
so the public landing and legal pages remain Dark after this branch merges.
The preview adds client code in development; it does not create a user-facing
appearance selector. See [[Design System]] and
`.claude/design/light-theme-v1.1-plan-2026-10-07.md`. #light-theme

## Two traps that will bite anyone touching this
> [!warning] Never import the `@tides/styleguide` **barrel** from web
> `index.ts` re-exports `motion.ts`, which imports `react-native-reanimated` — the web build breaks. **Deep paths only** (`@tides/styleguide/src/palette`, `.../typography`, …).

> [!warning] `to-web-text-style.ts` is load-bearing, not cosmetic
> React Native `lineHeight: 28` means **28 pixels**; CSS `lineHeight: 28` means **28 × font-size**. Every styleguide text token routes through the converter — hand-copying token values into CSS renders every line-height ~20× too large. The same file maps native font filenames (`DMSans-Medium`) to a web stack + weight + style.

## The legal render pipeline
The legal pages render `.claude/legal/{privacy,terms}.md` **at build time** through `marked` — one source of truth, no copy to drift, so the [[Agent Roster & Routing|tides-legal]] agent keeps editing the same file it always did. The Dockerfile therefore **must** copy `.claude/legal` into the image (`.claude/legal` is tracked; `.claude/launch` is *not* — see [[Launch Status & Gates]]).

`strip-internal-content.ts` removes internal material from the published output. Locale lookup prefers `.claude/legal/<locale>/<slug>.md` and falls back to English, so a legal translator's ES/CA/PT-BR drop in without a refactor. English-only for now — deferring translation to a **legal** translator (not the [[Insight Voice & Multilingual Pipeline|psychologist]]) is privacy.md's own instruction.

🔴 **The strip is incomplete** — see [[Legal & Privacy]]. Four lawyer-addressed blockquotes and 7 dangling "Open questions" cross-references still publish.

## Deploy
Railway service `tides-web`, project **Tides**, env `production`. Live at `tides-web-production.up.railway.app`.

- **Auto-deploys on push to `main`** since 2026-07-28, config-as-code path `apps/web/railway.json`, scoped by watch paths (`apps/web/**`, `packages/translations/**`, `packages/styleguide/**`, `.claude/legal/**`) — a server-only commit records a `SKIPPED` deployment. The root `railway.json` that used to hijack CLI deploys is **gone** as of PR #80; see the danger callout in [[Backend Deploy]] for the day an unset config path deployed the API image as the admin dashboard.
- Root Directory must stay at the **repo root** — the Dockerfile copies workspace manifests, `packages/styleguide`, and `.claude/legal` from there. Setting Root Directory to `apps/web` breaks the build.
- Custom domains could **not** be added via CLI (`railway domain <domain>` → `Unauthorized`, while `whoami`/`add`/`up` and the generated domain all worked) — added in the dashboard instead, which also offers a **one-click Cloudflare authorization** that writes the CNAME + `_railway-verify` TXT for you. See [[Backend Deploy]] for the DNS specifics.
- **Live since 2026-07-28**: `tidesjournal.app` + `www` serve all 12 routes over HTTPS. Records are **proxied**, so the edge certificate is Cloudflare's (Google Trust Services), not Railway's Let's Encrypt — expected, and it confirms SSL/TLS mode is **Full**. Railway injects `PORT=8080` at runtime, overriding the Dockerfile's `ENV PORT=4174` local default.
- ⚠️ **The plan's custom-domain limit is now reached** (apex + `www`). Any further hostname needs a plan upgrade.

Related: [[Stack & Monorepo]] · [[Backend Deploy]] · [[Legal & Privacy]] · [[Packages]]
Source: `apps/web`, `.claude/design/web-landing-spec.md`, PR #72
