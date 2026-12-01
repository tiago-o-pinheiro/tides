-- B-023 production backfill for Tiago to review and run once after the
-- foundingMember creation writes have deployed. Never run as a migration.
-- Confirm TIDES_PLUS_FREE_WHILE_SMALL has remained on since 2026-09-06
-- before running. The date is an inclusive UTC account-creation boundary.
-- Re-running is safe: rows already marked true are excluded.

BEGIN;

SELECT COUNT(*) AS eligible_accounts
FROM "User"
WHERE "createdAt" >= TIMESTAMPTZ '2026-09-06 00:00:00+00'
  AND "foundingMember" = false;

WITH updated AS (
  UPDATE "User"
  SET "foundingMember" = true
  WHERE "createdAt" >= TIMESTAMPTZ '2026-09-06 00:00:00+00'
    AND "foundingMember" = false
  RETURNING id
)
SELECT COUNT(*) AS marked_founding_members FROM updated;

COMMIT;
