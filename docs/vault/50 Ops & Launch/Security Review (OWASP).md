---
tags: [launch, ops, security]
---

# Security Review (OWASP)

**Run 2026-07-09** — OWASP-aligned audit (Top 10:2025, API Security Top 10:2023, Mobile MASVS) of `apps/server` + `apps/mobile` ahead of production launch, branch `fix/security-hardening-must-fix` (`066d828`).

## Verdict
**Server: solid, no launch blockers.** Parameterized Prisma everywhere; every route scoped to a verified JWT's `request.user.id` (no IDOR found); admin routes gated by a separate JWT + `ADMIN_EMAILS` allowlist re-checked per request; `@fastify/rate-limit` (global 100/min + 10/min on auth endpoints); closed CORS allowlist; `@fastify/helmet`; refresh-token rotation with reuse detection (replaying a revoked token revokes the whole session family). See [[Server]], [[Auth & Sessions]].

**Mobile: one high-impact gap, now fixed.** Tokens + profile were already in `expo-secure-store`, but the journal/mood history and pending offline writes — the actual product asset — sat as plaintext JSON in AsyncStorage.

## Must-fixed (this pass, all 4 shipped)
1. **AES-256-GCM envelope encryption** for `persisted-query-cache.ts` + `outbox-store.ts` — new `apps/mobile/src/core/services/cache/encrypted-storage.ts` (`@noble/ciphers`, key in SecureStore, same availability/fallback pattern as `token-storage.ts`). Silent one-time migration of existing plaintext (`tides.enc.v1:` prefix tag distinguishes encrypted from legacy). No breaking change, no data loss. Needs one fresh dev-client/EAS build (`expo-crypto` is a new native module) before it runs on-device. See [[Offline Outbox & Sync]].
2. Deleted a stray unused OpenAI-looking key from `apps/mobile/.env` (gitignored, never bundled, never referenced) — **open action for Tiago:** rotate it if ever pasted outside version control.
3. `share-export.ts` now deletes the plaintext data-export temp file in a `finally` block after the share sheet resolves — was persisting indefinitely in app cache.
4. `.github/dependabot.yml` added (npm ecosystem at workspace root + docker ecosystem for `apps/server`/`apps/admin`, weekly).

## Explicitly deferred (not built — anti-over-scoping call, not an oversight)
Certificate pinning, biometric/PIN app-lock (real feature, needs [[Design MOC|designer]] input, propose v1.5), jailbreak/root detection, shortening the 30-day access-token TTL (mitigated by real-time `tokenVersion` revocation), a Pino `redact` rule for `Authorization` headers, an explicit `typ` claim separating admin vs user JWTs, surfacing the SecureStore in-memory fallback to Sentry in prod. Revisit if any becomes a stated priority.

## Written text never reaches Sentry or the server logs (2026-10-09, PR #192)

Added with the [[Dream Journal]], but it covers every kind of text the user writes:

- **Sentry, mobile** (`apps/mobile/src/core/app/sentry-scrub.ts`, wired as `beforeBreadcrumb` / `beforeSend` in `index.ts`): console breadcrumbs are **dropped**; HTTP breadcrumbs lose `body`, `data`, `request_body` and `response_body`; every event loses `request.data` and any `text`, `reflection` or `dream` key at any depth. Unit-tested in `sentry-scrub.spec.ts`.
- **Pino, server** (`apps/server/src/server/api-logger/api-logger.ts`): `redact` on `text` up to four levels deep, censor `[redacted]`, in production and dev.

⚠️ The Pino rule is **key-scoped**: it does not cover `reflection`, and the deferred `Authorization`-header rule below is still not built. Request bodies stay out of the logs because Fastify does not log them by default — keep it that way.

## `bun audit` findings (run 2026-07-09, not yet actioned)
34 known vulnerabilities across the workspace lockfile (1 critical, 15 high, 13 moderate, 5 low). Worth prioritizing if a bump pass happens:
- **axios** (runtime dep in `packages/http-client`) — ReDoS, proxy-auth credential leak on redirect, a prototype-pollution MITM gadget.
- **fastify** itself — a high (Content-Type header validation bypass) and a moderate directly relevant to the server's `trustProxy: 1` setup (`request.protocol`/`request.host` spoofable via forged `X-Forwarded-*`).
- The one critical (`shell-quote`) is a transitive React Native/Metro build-tool dependency — not reachable at runtime, lower real risk than the label suggests.
No dependency bumps were made in this pass (deliberately scoped out — see plan). A version-bump pass is a separate, explicitly-scoped follow-up.

Related: [[Pre-launch Audit]] · [[Launch Status & Gates]] · [[Offline Outbox & Sync]] · [[Server]] · [[Mobile App]] · [[Dream Journal]]
Source: this session's OWASP audit + `Plan` agent design + `tides-fullstack` implementation (uncommitted plan file, branch `fix/security-hardening-must-fix`)
