/*
  Warnings:

  - Added the required column `creationData` to the `Goal` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Goal" ADD COLUMN     "creationData" INTEGER NOT NULL;
