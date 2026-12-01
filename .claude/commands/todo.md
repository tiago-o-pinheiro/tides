---
name: todo
description: Append a task to TODO.md at the repo root, with a Claude-judged priority
allowed-tools:
  - Read
  - Write
  - Edit
  - Bash
argument-hint: [task description]
---

Capture a task to the project's root `TODO.md`. Quick in, quick out.

## What to do

1. The task description is in `$ARGUMENTS`. If it's empty, ask the user once: "What's the task?" — accept their reply, then continue.

2. Read `TODO.md` at the repo root.
   - If it doesn't exist, create it with this header and an empty list:
     ```
     # TODO

     Quick captures. Organize later.

     ```

3. **Pick a priority** for the task. Don't ask the user — they delegated the call. Use the project context (`CLAUDE.md`, `.claude/context/v1-scope.md`, `.claude/context/not-in-v1.md`, the philosophy doc) and current state of the codebase:
   - **HIGH** — blocks v1 ship, user-visible bug, broken flow on a real device, security or data-loss risk
   - **MED** — quality fix or v1-scope item not yet implemented; should land before v1.5
   - **LOW** — polish, refactor, follow-up curiosity, future-only ideas

   When in doubt: default to **MED**. If the task description hints at v2 / "not-in-v1" / future / nice-to-have, drop to **LOW**.

4. Append exactly one new line to the file (don't touch existing entries, don't reorder, don't reformat):
   ```
   - [ ] {task} — **{PRIORITY}**
   ```

5. Confirm in chat with one short line: `Added: {task} — {priority}`. Nothing else. Don't summarize the file or list existing tasks.

## Boundaries

- Only `Read` / `Write` / `Edit` / `Bash` (for `mkdir` / `ls` if needed).
- Do not commit, push, or stage anything.
- Do not dispatch sub-agents.
- Do not touch `packages/astro/TODO.md` — that file is package-scoped. This command writes to the **root** `TODO.md`.
- Do not "tidy" the file. Append-only.
