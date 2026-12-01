# Essays

Essays are written by hand, by you. Nothing here is generated.

## Add an essay

1. Make a folder named for the essay: lowercase words joined by hyphens, e.g. `noticing-the-now`. This is its id. Never rename it once it ships: pins and dismissals are stored against it.
2. Put three files in it: `en.md`, `es.md`, `pt-br.md`. All three, or the test suite fails.
3. Each file starts with a short header, then the essay:

```
---
title: The title
tags: general
---
The essay text. Plain paragraphs, separated by a blank line.
```

`tags` is a comma-separated list. Allowed tags, and nothing else:

- `general`
- `mood:bright`, `mood:at-ease`, `mood:okay`, `mood:restless`, `mood:sad`
- `light:shortening`, `light:lengthening`

The three files of one essay carry the same tags.

## Before the first essay

Adding the first essay switches essays on in every build that has the client. No essay file may merge before the privacy disclosure for essays is live.

## Length

The test suite refuses an essay that breaks these, in every locale:

- Title: at most 32 characters.
- First paragraph: one sentence, at most 60 characters. It is the line shown on the card.
- Body: 220 to 300 words in English, never more than 330 words in any locale.
- After the first paragraph: 3 to 6 paragraphs, each at most 70 words.
- Plain text only. No headings, lists, links or emoji.

The mobile suite also measures the title and first sentence against the shipped Cormorant fonts at the largest text size on a 320dp screen, so a title can fail there while inside 32 characters.

## Publish

Commit and deploy the server. There is no store release; the app picks it up the next time it fetches essays.

An essay with a broken file is not served at all in that locale. An empty folder of essays is fine: the app simply has none to show.
