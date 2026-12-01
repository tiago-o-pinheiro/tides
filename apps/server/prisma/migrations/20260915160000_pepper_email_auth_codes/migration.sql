-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailRegistrationStartedAt" TIMESTAMP(3);

-- Code digests become HMACs keyed by EMAIL_AUTH_CODE_PEPPER, so every digest
-- written under the previous unkeyed sha256 can no longer be matched. These
-- are fifteen-minute credentials: purging them is cheaper and safer than a
-- dual-read path, and anyone mid-flow asks for a new code.
DELETE FROM "EmailAuthToken";

-- Rows are now deleted on use, on supersession and on attempt exhaustion, so a
-- spent-marker column has nothing left to mark.
ALTER TABLE "EmailAuthToken" DROP COLUMN "consumedAt";
