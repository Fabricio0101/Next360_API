/*
  Warnings:

  - A unique constraint covering the columns `[email,systemId]` on the table `Client` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email,systemId]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `systemId` to the `Client` table without a default value. This is not possible if the table is not empty.
  - Added the required column `systemId` to the `Goal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `systemId` to the `Message` table without a default value. This is not possible if the table is not empty.
  - Added the required column `systemId` to the `Sales` table without a default value. This is not possible if the table is not empty.
  - Added the required column `systemId` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "SystemStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'SUPER_ADMIN';

-- DropIndex
DROP INDEX "Client_email_key";

-- AlterTable
ALTER TABLE "Client" ADD COLUMN     "systemId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Goal" ADD COLUMN     "systemId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "systemId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Sales" ADD COLUMN     "systemId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "systemId" INTEGER NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateTable
CREATE TABLE "System" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "status" "SystemStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "System_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "System_slug_key" ON "System"("slug");

-- CreateIndex
CREATE INDEX "System_slug_idx" ON "System"("slug");

-- CreateIndex
CREATE INDEX "System_status_idx" ON "System"("status");

-- CreateIndex
CREATE INDEX "Client_systemId_idx" ON "Client"("systemId");

-- CreateIndex
CREATE INDEX "Client_userId_idx" ON "Client"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Client_email_systemId_key" ON "Client"("email", "systemId");

-- CreateIndex
CREATE INDEX "Goal_systemId_idx" ON "Goal"("systemId");

-- CreateIndex
CREATE INDEX "Goal_userId_idx" ON "Goal"("userId");

-- CreateIndex
CREATE INDEX "Message_systemId_idx" ON "Message"("systemId");

-- CreateIndex
CREATE INDEX "Sales_systemId_idx" ON "Sales"("systemId");

-- CreateIndex
CREATE INDEX "Sales_userId_idx" ON "Sales"("userId");

-- CreateIndex
CREATE INDEX "Sales_clientId_idx" ON "Sales"("clientId");

-- CreateIndex
CREATE INDEX "User_systemId_idx" ON "User"("systemId");

-- CreateIndex
CREATE INDEX "User_adminId_idx" ON "User"("adminId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_systemId_key" ON "User"("email", "systemId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "System"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "System"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Goal" ADD CONSTRAINT "Goal_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "System"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sales" ADD CONSTRAINT "Sales_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "System"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "System"("id") ON DELETE CASCADE ON UPDATE CASCADE;
