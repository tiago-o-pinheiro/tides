---
tags: [launch, ops]
---

# Pre-launch Audit

**Run 2026-06-01** (functional · linguistic · astro · design QA + infra review). Verdict: launch-ready. **2 blockers + 8 should-fix — all fixed and verified green** (mobile+server `tsc` 0; translations 3/3; insights 3752; astro 77).

## Fixed
API rate-limit + helmet + CORS `origin:false`; onboarding offline stuck-state (local optimistic `onboardedAt` flip); `APP_NAME` hardcoding; Sentry pin + `sendDefaultPii:false`; expo-location config plugin; Full-tier inner-planet degrade-to-sign-only. v1-scope.md updated (dark-only is intended v1.0).

## Rate-limit took 3 follow-ups (lesson: always test rate-limit LIVE)
1. `trustProxy:true` — Railway edge proxy made `request.ip` rotate, so the limiter mis-keyed.
2. Error handler honors 4xx `statusCode` before the 500 catch-all.
3. **Removed the custom `errorResponseBuilder`** — it returned `{code,message}` with **no `statusCode`**, so the 429 was masked as 500. Never re-add a custom builder without `statusCode`.

Single Railway replica confirmed → in-memory store sufficient (no Redis for v1).

Related: [[Launch Status & Gates]] · [[Server]] · [[QA Crew]]
Source: project memory `project_prelaunch_audit_2026_06_01`
