<p align="center">
  <img src="docs/images/banner.png" alt="Tides, a mood journal" width="720">
</p>

<p align="center">
  A private journal where an AI reading connected each entry with your earlier days.<br>
  I built it on my own from February to November 2026, closed it in December and opened the code.
</p>

<p align="center">
  <img alt="Status: closed" src="https://img.shields.io/badge/status-closed-lightgrey">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue">
  <img alt="Expo SDK 54" src="https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
</p>

<p align="center">
  <img src="docs/images/today.png" width="150" alt="Today">
  <img src="apps/web/public/shots/2026-11/en/write-391.webp" width="150" alt="Writing an entry">
  <img src="apps/web/public/shots/2026-11/en/reading-391.webp" width="150" alt="The reading">
  <img src="apps/web/public/shots/2026-11/en/journal-391.webp" width="150" alt="Journal">
  <img src="apps/web/public/shots/2026-11/en/echoes-391.webp" width="150" alt="Echoes">
</p>

## What I learned

- **AI made me fast, and I never set a limit.** Features were cheap to build, so I kept adding them.
- **My need wasn't a shared need.** About 150 accounts signed up. By December nobody was writing.
- **Research the market before the idea.** I studied competitors months in. The answer was distribution, not product.
- **Better isn't enough.** Tides compared well with its competitors, and people still didn't find it.
- **Start with less.** Answer one question first: do people come back?
- **Know when to stop.** Closing it and opening the code was the honest ending.

## What it did

| Part | What it did |
|---|---|
| **Write** | A mood word and a few lines about your day. |
| **Reading** | An AI reading links the entry with earlier days. A second model checks every claim against your own words. |
| **Memory** | Themes, people and places taken from what you wrote. |
| **Journal** | Past entries, anniversaries and days under a similar sky. |
| **Extras** | Optional astrology, mood and weather statistics, Android widgets, English, Spanish and Brazilian Portuguese. |

## Stack

| Layer | Built with |
|---|---|
| **Mobile** | Expo SDK 54, React Native 0.81, TypeScript |
| **API** | Fastify, Prisma, PostgreSQL |
| **Web and admin** | Next.js 16, Vite |
| **AI** | OpenAI, a verifier model and moderation |
| **Tooling** | Bun workspaces, EAS, Sentry, RevenueCat |

<details>
<summary><b>Technical notes</b></summary>
<br>

- **Stores.** Published on Google Play with Expo and EAS. Apple rejected it under 3.1.2, 4.3(b) and 2.1(b), and the iOS app never went live.
- **AI in production.** One reading per entry, a verifier, the cost of each call tracked, a written fallback when the provider fails, and self-harm screening first.
- **Old app versions.** API changes are additive or version-gated, because people don't update.
- **AI agents.** `CLAUDE.md` and `.claude/agents` hold the rules and the agents that wrote most of the code while I decided.
- **History.** This is one snapshot of the final code. The private repository had 4,405 commits and 241 pull requests.

</details>

<details>
<summary><b>Repository and running it</b></summary>
<br>

```
apps/       mobile · server · admin · web
packages/   astro · awareness-engine · insights · patterns · translations · ui · styleguide · models
```

The production servers are gone, so you need your own keys. Each app has an `.env.example`.

```bash
bun install
bun run dev
```

</details>

## License

The code is under the [MIT License](LICENSE). The fonts, Cormorant Garamond and DM Sans, are under the [SIL Open Font License](OFL.txt).
