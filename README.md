# Tides

Tides was a private journal app. You wrote how your day felt, and an AI reading connected it with what you had written on earlier days. I designed and built it on my own between February and November 2026, published it on Google Play, and closed it in December 2026.

I'm opening the code because the project ended, and what it taught me is worth more in public than in a private repository. This is a single snapshot of the final code: the private repository had 4,405 commits and 241 pull requests.

## What I learned

**AI made me fast, and that was the trap.** With Claude Code and Codex I could build a feature in an afternoon, so I never stopped adding: an astrology layer, a statistics engine, notifications, widgets, a subscription, an admin console, three languages. Building was never the bottleneck. Deciding what not to build was, and I didn't set a limit.

**My need wasn't a shared need.** I built the journal I wanted for myself. About 150 accounts signed up, many of them store reviewers' test accounts, and by December nobody was writing.

**Research the market before the great idea.** I studied 19 competing apps in August, months after I started. The study said the problem was distribution, not the product. That should have been week one, before any code.

**A better app doesn't win because it's better.** Tides compared well with its competitors on calm, privacy and depth. It didn't matter: people never found it, and the ones who did didn't come back.

**Start with less.** The first plan was three screens and one question: do people come back on day 2, day 7 and day 30? I shipped far more than that before I had the answer.

**Know when there is no way out.** When the numbers said nobody was returning, another redesign wasn't going to fix it. Closing it and opening the code was the honest ending.

## What I learned building it

- **Shipping to the stores with Expo and EAS.** Builds, signing, Play App Signing with Google Sign-In, store listings, the Play Data safety form and the App Store privacy labels.
- **App Store review.** Apple rejected Tides under 3.1.2 (no Terms link for the subscription), 4.3(b) ("primarily features astrology") and 2.1(b). The 4.3(b) answer was a real product change: astrology became an optional layer, off by default. The iOS app never went live.
- **Architecture.** A monorepo with an Expo app, a Fastify API with Prisma and PostgreSQL, a Next.js website, a Vite admin console, and shared packages for the ephemeris, statistics, translations and UI.
- **AI in production.** One reading per entry, a second model that checks every claim against the person's own words before a reply is shown, the cost of each call tracked, a written fallback when the provider fails, and self-harm screening before any text reaches the model.
- **Never break shipped clients.** People keep old app versions, so API responses are a contract. Changes are additive or version-gated. I learned it when narrowing one response field blanked part of the screen on every device, old and new.
- **Working with AI agents.** `CLAUDE.md` and `.claude/agents` hold the rules and the specialised agents (full-stack, designer, astrologer, psychologist, legal, QA) that did most of the typing while I decided.
- **Freedom to try ideas.** A deterministic sky-meaning layer that costs nothing per user, mood-and-weather statistics with false-discovery control, a share card rendered on the device so nothing leaves it.

## Why I made it

I wanted an answer to a question I kept asking myself: why do I feel like this today? Tides started as a place to note the mood next to the sky it happened under (moon, light, weather) and became a journal that remembers your days and gives them back. I stopped to put my time into other products.

## What Tides did

- **Check-in.** A mood word and how strongly you felt it, plus free text up to 5,000 characters.
- **The reading.** After each entry, an AI reading that connected it with your earlier days: a tension, a change, a recurrence, never a paraphrase. You could answer it, up to two turns.
- **Memory.** Themes, people and places taken from your own words, shown on each entry and removable. They linked days together.
- **Journal.** Past entries, anniversaries ("a year ago today…") and days under a similar sky.
- **Awareness.** Observations about you, each with its evidence, and your last word: "Sounds like me" or "Not really".
- **Astrology, optional.** A natal chart from its own ephemeris engine, transits and a weekly horoscope, only with a complete birth date, time and place.
- **Patterns.** Statistics between mood and weather or moon, silent until there were enough entries to say something real.
- **A weekly letter**, notifications with four separate opt-in triggers (all off by default), Android home-screen widgets and a share card.
- **Three languages**, Spanish, Brazilian Portuguese and English, written natively rather than translated.
- **Account and data.** Sign in with Apple or Google, an offline outbox, data export and account deletion.
- **Tides+**, a RevenueCat subscription that stayed switched off: while Tides was small, everyone got everything for free.

It never had streaks, badges, urgency or ads.

## Repository

```
apps/
  mobile     Expo app (iOS + Android)
  server     Fastify + Prisma + PostgreSQL: auth, sync, readings, patterns
  admin      Vite admin console
  web        Next.js website and the legal documents
packages/
  astro              ephemeris, charts, transits, moon
  awareness-engine   observations about the person, with evidence
  insights           insight catalogue and selection
  patterns           mood and environment statistics
  translations       i18n with a custom ${var} pipeline
  styleguide, ui, react-kit, models, helpers, http-client, utils
```

The production servers are gone, so running it needs your own keys. Each app has an `.env.example`.

```bash
bun install
bun run dev            # postgres, server and mobile together
bun run typecheck
bun run db:migrate
```

Built with Bun, Docker, Expo SDK 54, React Native 0.81, Fastify 4, Prisma 5 and Next.js 16.

## License

The code is under the [MIT License](LICENSE). The bundled fonts, Cormorant Garamond and DM Sans, are under the [SIL Open Font License 1.1](OFL.txt).
