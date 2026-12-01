-- AlterTable
ALTER TABLE "User" ADD COLUMN     "googleId" TEXT;

-- DropTable
DROP TABLE "LoginToken";

-- CreateIndex
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");
