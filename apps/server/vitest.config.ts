import { randomBytes } from 'node:crypto'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    setupFiles: ['./test/no-network.ts'],
    env: {
      // The suite must behave identically regardless of the developer's local
      // apps/server/.env — Bun auto-loads that file, and `@prisma/client`
      // separately loads it again as a side effect of its first import
      // (dotenv does not overwrite an already-set key, which is what makes
      // pinning it here effective). Free-tier gating is what most of the
      // suite is written against; flag-ON coverage stubs this explicitly
      // per test via `vi.stubEnv`.
      TIDES_PLUS_FREE_WHILE_SMALL: 'false',
      ENTRY_LABELS: 'off',
      ENTRY_REPLY: 'off',
      DAILY_READING: 'off',
      // `emailAuthCodePepper()` has no fallback in any environment, so the
      // suite has to supply one. Generated per run rather than written down:
      // a literal here would be the same finding as the one it replaced, only
      // less visible, and a value that changes every run proves no spec has
      // quietly come to depend on a particular pepper. Specs that assert the
      // pepper is load-bearing stub their own values with `vi.stubEnv`.
      EMAIL_AUTH_CODE_PEPPER: randomBytes(32).toString('hex'),
    },
  },
})
