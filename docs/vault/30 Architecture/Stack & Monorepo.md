---
tags: [architecture]
---

# Stack & Monorepo

- **Mobile:** Expo (iOS + Android), TypeScript
- **Backend:** Fastify + Prisma + Postgres — reuse Posición B patterns, *not* greenfield
- **Package manager:** Bun (`bun.lock`, `bun patch` for vendored fixes)
- **Validation/types:** TypeBox schemas in `packages/models`, shared client↔server
- **Deploy:** Railway (server + admin + public site); EAS for mobile builds

## Apps
| App | What |
|---|---|
| `apps/mobile` | The Expo app. See [[Mobile App]]. |
| `apps/server` | Fastify API: auth, sync, insights, AI dispatch. See [[Server]]. |
| `apps/admin` | Founder-only analytics SPA on Railway. See [[Backend Deploy]]. |
| `apps/web` | The public site at tidesjournal.app (Next.js). See [[Public Site]]. |

## Packages (11)
`astro` · `helpers` · `http-client` · `insights` · `models` · `patterns` · `react-kit` · `styleguide` · `translations` · `ui` · `utils`. See [[Packages]].

## Adding a workspace member is a three-Dockerfile change
> [!warning] Every Dockerfile must copy **every** workspace manifest
> Root `package.json` declares `workspaces: ["apps/*", "packages/*"]`. Each Dockerfile copies workspace `package.json`s **individually** before `bun install`, to keep the dependency layer cacheable. If one is missing, bun resolves a graph that disagrees with `bun.lock` and `--frozen-lockfile` refuses:
> ```
> error: lockfile had changes, but lockfile is frozen
> ```
> The message is misleading — **the lockfile is fine, the Dockerfile is incomplete.** Never "fix" it by dropping `--frozen-lockfile` or regenerating the lockfile; that lets the image install a graph nobody tested.

This broke twice, silently, both times only surfacing as a failed production deploy (2026-07-29, `faf6628`):
- `apps/web` joined the workspace on 2026-07-28 and only its *own* Dockerfile learned about it — **every server deploy failed** from that merge until the fix.
- `apps/admin` was additionally missing `packages/patterns`, latent since patterns landed 2026-07-13. Notably, this very note also omitted `patterns` from its package list until the same day — the package is easy to forget in exactly the places that enumerate members by hand.

Guarded by `apps/server/src/core/deploy/dockerfile-workspace-manifests.spec.ts`: reads the workspace globs, resolves them against disk, parses each Dockerfile's `COPY <member>/package.json` lines, asserts set equality **both ways** (missing member *and* stale copy for a deleted one). ⚠️ It lives in the server workspace because there is **no root test runner** — only per-workspace `vitest run` — so it fires only when the server suite runs. A root runner would be the more honest home.

## Local dev topology
`docker-compose.yml` runs **postgres** (`tides-postgres`, host port 5479) + the **server** (`tides-server`, port 8472, runs `prisma migrate deploy && bun dev`, host source volume-mounted). Server is reachable at `localhost:8472`; the device reaches it via `adb reverse tcp:8472`. See [[Local Dev & Device Testing]].

> [!tip] Routing
> All code changes — including `packages/astro` and `packages/insights` — go through the [[Agent Roster & Routing|tides-fullstack]] agent.

Related: [[Mobile App]] · [[Server]] · [[Packages]]
Source: `CLAUDE.md`, `docker-compose.yml`, repo layout
