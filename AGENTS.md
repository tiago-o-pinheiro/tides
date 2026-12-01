# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

# Tides

Tides is a reflective environment app for Spanish and Portuguese (BR)
speakers, with English also shipped. Read these before doing anything:

@.Codex/context/custom-instructions.md
@.Codex/context/philosophy.md
@.Codex/context/v1-scope.md
@.Codex/context/not-in-v1.md

## Stack
- Expo (iOS + Android) with TypeScript
- Backend: reuse patterns from Posición B (not greenfield)
- Languages shipped together: ES, PT-BR, EN

## Non-negotiables
- Scope is defined by v1-scope.md. Defend it.
- If something feels like v1.5 or v2, push back — do not build it.
- Tiago's documented pattern is over-scoping. Be realistic, not enthusiastic.

## Workflow
- Before making changes, state the plan in one short paragraph
- Small commits with clear messages
- When in doubt, ask before building

## React Native UI reuse
- `@tides/ui` is the public home for reusable, app-independent React Native components. Search its exports and the existing mobile components before creating one.
- Mobile screens and feature modules import a shared component from `@tides/ui` once it is exported there. Do not copy it or deep-import its implementation.
- Put reusable, app-independent UI building blocks in `@tides/ui`. A complex composition of those blocks is a widget and stays inside `apps/mobile`, beside its feature or in the app's shared layer when multiple features use it. App services, permissions and feature state stay in widgets, never in `@tides/ui`. Never make `packages/ui` import from `apps/mobile`.
- Web components stay in `apps/web`; web and mobile share visual tokens through `@tides/styleguide`, not React Native component implementations.

## Agent routing (non-negotiable)
- Every code change in this repo is delegated to the `tides-fullstack` subagent (`.Codex/agents/tides-fullstack.md`). This includes scaffolding, features, refactors, tests, and migrations across `apps/*` and `packages/*`.
- The main Codex loop does not edit files in `apps/` or `packages/` directly — it plans, asks clarifying questions, and dispatches to `tides-fullstack` via the Agent tool.
- Exceptions (editable directly without the agent): `AGENTS.md`, `.Codex/**`, `README.md`, and other meta/config files that live outside the monorepo's source tree.
