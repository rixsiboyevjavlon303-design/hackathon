-- AlterTable
ALTER TABLE "Clinic" ADD COLUMN "joinCode" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Clinic_joinCode_key" ON "Clinic"("joinCode");
