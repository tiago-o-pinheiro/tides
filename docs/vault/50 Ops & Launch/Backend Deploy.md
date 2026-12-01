---
tags: [ops]
---

# Backend Deploy

## Railway, auto-deploy on push to `main`

**All three services auto-deploy. Verified 2026-07-30 via the Railway GraphQL API:**

| service | repo source | config-as-code path | watch paths |
|---|---|---|---|
| `tides-mobile` (the server) | `tiago-o-pinheiro/tides-mobile` | `apps/server/railway.json` | none — every push rebuilds |
| `tides-web` | `tiago-o-pinheiro/tides-mobile` | `apps/web/railway.json` | `apps/web/**`, `packages/translations/**`, `packages/styleguide/**`, `.claude/legal/**` |
| `tides-admin` | `tiago-o-pinheiro/tides-mobile` | `apps/admin/railway.json` | none — every push rebuilds |

A GitHub-triggered deploy is identifiable in the API by carrying `branch` / `repo` / `commitHash` / `commitAuthor` in `latestDeployment.meta`; a CLI deploy carries none of those. A service whose watch paths don't match a commit records a `SKIPPED` deployment.

> [!danger] An unset config-as-code path silently deploys the wrong app
> **This fired in production on 2026-07-30.** `tides-admin` had been connected to GitHub but its `railwayConfigFile` was never set, so Railway fell back to the **root `railway.json`** — the *server's* config. Every push to `main` built `apps/server/Dockerfile` and ran `prisma migrate deploy` on a service with no `DATABASE_URL`. The admin dashboard crash-looped for a day.
>
> A `RAILWAY_CONFIG_FILE` **variable** does not fix this — Railway does not read the config path from an environment variable. One had been set on `tides-admin` since June, which is precisely why the misconfiguration went unnoticed: the service *looked* configured. (`RAILWAY_DOCKERFILE_PATH` **is** honoured, but config-as-code overrides it.)
>
> The root `railway.json` is **deleted** as of PR #80, and `railway-service-configs.spec.ts` fails the suite if it returns or if any Dockerfile-built app lacks a sibling config naming its own Dockerfile. Each service now points at its own app directory.

> [!tip] Changing a service setting? `railway redeploy` will not pick it up
> `railway redeploy` **replays the previous deployment's stored manifest**, so a changed config path, Dockerfile path, or start command is ignored — it rebuilds exactly what broke. Force a fresh resolution with the `serviceInstanceDeployV2(environmentId, serviceId)` mutation.
>
> The CLI cannot set a config path at all — `railway service` offers only link/status/logs/redeploy/restart/scale. Use the dashboard, or the GraphQL API: `serviceInstanceUpdate(serviceId, environmentId, input: { railwayConfigFile: "apps/<app>/railway.json" })` against `https://backboard.railway.com/graphql/v2`, authenticating with the CLI's own token — `jq -r .user.accessToken ~/.railway/config.json` as a `Bearer` credential (the `.user.token` field is **not** accepted).

- The **server auto-deploys on push to `main`** — **no CI gate**. `prisma migrate deploy` runs **inline on boot** (3 retries).
- ⚠️ **Never push to `main`** yourself — that's always Tiago's. Commit locally / push a separate branch.
- **`packages/insights` changes need a server redeploy** to take effect; **mobile** changes need an EAS build. Bump `INSIGHT_CONTEXT_SCHEMA_VERSION` to flush stale server insight cache. See [[Insights & Tiers]].

## Migrations
Any future `ALTER TABLE` on a populated prod table: **review lock duration before pushing** (push auto-deploys; migrate runs inline on boot). Single Railway replica → in-memory rate-limit store is sufficient (no Redis for v1).

## Admin dashboard
Founder analytics SPA (`apps/admin`) at `tides-admin-production.up.railway.app`. Auto-deploys on push to `main` since 2026-07-30 (see the danger callout above for the day it spent deploying the server image instead).
- **No watch paths** — every push to `main` rebuilds admin, including server-only commits. Harmless but wasteful; set `apps/admin/**` + the packages it consumes to stop it.
- Admin sign-in is gated by `ADMIN_EMAILS` allowlist; does **not** create a `User` row (admins never appear in their own metrics). Browser origin must be in `ADMIN_WEB_ORIGIN` (CORS).

## Public site (`tides-web`, added 2026-07-28)
The marketing + legal site (`apps/web`) at `tides-web-production.up.railway.app`, bound for **tidesjournal.app**. See [[Public Site]]. Auto-deploys on push to `main`, correctly scoped by watch paths — a server-only commit records a `SKIPPED` deployment rather than rebuilding the site. DNS caveats:
- **Custom domains cannot be added via CLI** — `railway domain <domain>` returns `Unauthorized` while `whoami` / `add` / `up` and the *generated* domain all succeed. Add custom domains in the dashboard.

### DNS (tidesjournal.app)
Registered at **GoDaddy**, DNS delegated to **Cloudflare** (`ashton`/`vera.ns.cloudflare.com`) — GoDaddy is on Railway's *unsupported* list for apex domains (no ALIAS/ANAME/CNAME-flattening), and Railway issues **no A records or IPs**, only a CNAME target. Cloudflare flattens the apex and has an API.
- Zone cleaned on migration: GoDaddy's two WebsiteBuilder `A` records + `_domainconnect` deleted (an `A` at the apex blocks the apex `CNAME`); `www` CNAME and `_dmarc` TXT kept.
- Add the apex CNAME as **DNS only** (grey cloud) so Railway can issue its Let's Encrypt cert; proxy afterwards if desired.
- ⚠️ With the Cloudflare proxy on, SSL/TLS mode must be **Full** — **Full (Strict) does not work** against Railway, and Flexible causes redirect loops.
- ⚠️ The **TXT verification record is mandatory** — without it the domain returns **404 even when the CNAME resolves correctly**.

## Prod env to verify
`JWT_SECRET`, `GOOGLE_WEB_CLIENT_ID`, `DATABASE_URL` (fail-fast, confirmed). Verify `OPENAI_API_KEY` + `AI_PROVIDER=openai` for live AI insights (silent canned fallback if missing). Re-set lost secrets after the project deletion — see [[EAS Project Recovery]].

⚠️ **Four more land with email + password auth (2026-09-15), and they are fatal, not degrading.** `EMAIL_PROVIDER`, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_AUTH_CODE_PEPPER` — **set all four before that branch merges.** Unlike `OPENAI_API_KEY` above, which falls back to canned prose, and unlike the `APPLE_*` trio, which degrades to sign-in-works-revocation-doesn't, these two boot assertions **stop the server starting**. Deliberate in both cases: an undelivered password reset is invisible until a user is locked out, and a pepper silently falling back to an unkeyed digest is invisible forever. But it means the usual "deploy first, notice the gap later" habit takes production down instead of one feature. A fifth, `EMAIL_AUTH_ENABLED`, is **not** in that group: it gates the six `/auth/email/*` routes as an incident lever, defaults **on** when unset, and switches off only on `0|false|no|off` — it fails open by design, because a typo closing sign-up silently is worse than a typo leaving it open visibly. **Note the asymmetry when adding any future assertion** — this repo now has all three grades of missing-env behaviour (silent fallback, partial degrade, refuse to boot), and which one a variable gets is a decision, not a default. See [[Auth & Sessions]].

Related: [[Server]] · [[Build & Release]] · [[Launch Status & Gates]]
Source: project memory (`reference_railway_deploy_mechanism`, admin dashboard, prelaunch audit), `CLAUDE.md`
