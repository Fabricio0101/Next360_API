/*
  Warnings:

  - You are about to drop the column `createdAt` on the `Goal` table. All the data in the column will be lost.
  - You are about to alter the column `initialGoal` on the `Goal` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Integer`.
  - You are about to alter the column `dailyGoal` on the `Goal` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Integer`.
  - You are about to alter the column `superGoal` on the `Goal` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Integer`.
  - You are about to alter the column `megaGoal` on the `Goal` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Integer`.
  - You are about to alter the column `sparthaGoal` on the `Goal` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Integer`.

*/
-- AlterTable
ALTER TABLE "Goal" DROP COLUMN "createdAt",
ALTER COLUMN "initialGoal" SET DATA TYPE INTEGER,
ALTER COLUMN "dailyGoal" SET DATA TYPE INTEGER,
ALTER COLUMN "superGoal" SET DATA TYPE INTEGER,
ALTER COLUMN "megaGoal" SET DATA TYPE INTEGER,
ALTER COLUMN "sparthaGoal" SET DATA TYPE INTEGER,
ALTER COLUMN "creationData" DROP DEFAULT;
