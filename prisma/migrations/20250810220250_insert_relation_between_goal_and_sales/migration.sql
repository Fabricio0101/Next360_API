/*
  Warnings:

  - A unique constraint covering the columns `[salesId]` on the table `Goal` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `salesId` to the `Goal` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Goal" ADD COLUMN     "salesId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Goal_salesId_key" ON "Goal"("salesId");

-- AddForeignKey
ALTER TABLE "Goal" ADD CONSTRAINT "Goal_salesId_fkey" FOREIGN KEY ("salesId") REFERENCES "Sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
