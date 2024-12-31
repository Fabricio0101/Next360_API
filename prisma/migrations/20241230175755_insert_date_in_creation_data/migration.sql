/*
  Warnings:

  - The `creationData` column on the `Goal` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "Goal" DROP COLUMN "creationData",
ADD COLUMN     "creationData" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
