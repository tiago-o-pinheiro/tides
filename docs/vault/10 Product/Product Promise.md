---
tags: [product, decision]
---

# Product Promise

> **"Understand what today feels like, and remember what it felt like before."**

Everything in Tides serves this one sentence. If a feature does not help a user answer *"why am I feeling this way today?"* or reflect on how they felt before — **it does not belong in Tides**.

> [!note] The website says it differently, on purpose (Tiago, 2026-07-28)
> The [[Public Site]] renders it as **"Notice how today feels, and, a year later, remember what that day was like."** Scoped to `apps/web` only — the canonical sentence above is unchanged in `philosophy.md`, `v1-scope.md`, `CLAUDE.md`, and the store listings.
>
> Two reasons, both surfaced by the translator audit (see [[Translation Pipeline]]): **"Understand" is a command that no Romance locale can absorb**, and it promises comprehension — a result — where the philosophy says *"There is no goal. There is only noticing."* All three native voice owners independently reached for *notar*. And **"before" was the vaguest word on the page**, hiding the anniversary mechanic that is the actual differentiator. If the canonical line is ever revisited, this is the argument for changing it.

## The test (apply to every idea)
> Does this feature help a user answer *"why am I feeling this way today?"* or reflect on how they felt before?

- **Yes**, and it's in [[v1 Scope]] → build it.
- **Yes**, but not in v1 scope → it's probably v1.5. See [[Not in v1]].
- **No** → it's v2 or never. Write it down elsewhere and move on.

## Final check before shipping anything
1. Does this make the app feel **calmer**?
2. Does this respect the user's **inner pace**?
3. Does this **reduce noise** rather than add it?
4. Would this still feel right **at 2am, held in one hand**?

**Visceral test** — warm and inviting, or cold and transactional?
**Behavioral test** — does it ask anything of the user, or simply offer itself?
**Reflective test** — would a user feel more or less like themselves after this interaction?

Any "no" → rethink or simplify.

Related: [[Philosophy — Three Pillars]] · [[Core Principles]] · [[The User]]
Source: `.claude/context/philosophy.md`
