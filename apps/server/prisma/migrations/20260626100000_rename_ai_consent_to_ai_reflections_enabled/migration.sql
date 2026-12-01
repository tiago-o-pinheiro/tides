ALTER TABLE "User" RENAME COLUMN "aiConsent" TO "aiReflectionsEnabled";

ALTER TABLE "User" ALTER COLUMN "aiReflectionsEnabled" SET DEFAULT true;

UPDATE "User" SET "aiReflectionsEnabled" = true;
