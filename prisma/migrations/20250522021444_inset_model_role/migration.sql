-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'COLLABORATOR');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'COLLABORATOR';

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");
