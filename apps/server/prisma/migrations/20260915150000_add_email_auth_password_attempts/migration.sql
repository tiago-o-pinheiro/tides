-- AlterTable
ALTER TABLE "EmailAuthToken" ADD COLUMN     "passwordAttempts" INTEGER NOT NULL DEFAULT 0;
