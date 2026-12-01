---
tags: [ops, known-issue]
---

# EAS Project Recovery

🔴 **The EAS project was accidentally deleted (2026-06-23).** Aftermath to keep in mind for any EAS/build work.

- **OLD `projectId` `0fa08c83…` is DEAD.** The live one is **`13e01d02-a5e0-4c7f-9508-42db6522dab4`** (now in `app.json`).
- **Lost EAS secrets** — notably `SENTRY_AUTH_TOKEN` — broke the rebuild (sourcemap upload fails locally; set `SENTRY_DISABLE_AUTO_UPLOAD=true SENTRY_DISABLE_NATIVE_DEBUG_UPLOAD=true` for local builds).
- **versionCode counter reset** — server-side auto-increment restarted; mind collisions with previously-published codes.
- **Upload-key reset** still pending on Play at the time of the note.

Read this before any EAS/build operation. Re-provision lost secrets on EAS + Railway. Related Google-side fallout (Play app-signing SHA-1) is covered in [[Google Sign-In & OAuth]].

Related: [[Build & Release]] · [[Backend Deploy]] · [[Launch Status & Gates]]
Source: project memory `project_eas_project_deletion_recovery` (2026-06-23)
