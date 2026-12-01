---
tags: [moc, ops, launch]
---

# Ops & Launch MOC

Build, ship, and don't step on a landmine. Most of this is hard-won — read before touching EAS, Railway, or Google Sign-In.

## Build & deploy
- [[Build & Release]] — EAS builds, versionCode strategy, local APK recipe
- [[Backend Deploy]] — Railway auto-deploy, insight cache-buster
- [[Local Dev & Device Testing]] — docker, adb, the do-nots

## Reliability
- [[Known Issues & Fixes]] — the crash/regression ledger
- [[Google Sign-In & OAuth]] — DEVELOPER_ERROR, SHA-1, Play app signing
- [[EAS Project Recovery]] — the deleted-project aftermath (projectId `13e01d02`)

## Launch
- [[Launch Status & Gates]] — what's left before Play Store; the v1.1 Android release gates (PRs #190–#192)
- [[App Store & iOS]] — the iOS track: first buildable config, three 4.3(b) rejections, and the journal-first iOS release (feature 04) with one submission left
- [[Legal & Privacy]] — privacy, terms, data-safety, DPIA; 🔴 the Dream journal privacy draft (1.11) blocks the dreams release
- [[Security Review (OWASP)]] — OWASP audit, AsyncStorage encryption, deferred items, `bun audit` findings

## Source files
- `.claude/qa-reports/*`, `.claude/launch/*`, `.claude/legal/*`
- Project memory (the bulk of the ops knowledge)
