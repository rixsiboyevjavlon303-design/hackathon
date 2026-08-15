-- Backfill: release the slot for terminal queues so the new active-slot
-- uniqueness invariant holds and cancelled/completed/skipped slots can be
-- rebooked. This is a data update, no rows are deleted.
UPDATE "Queue"
SET "timeSlot" = NULL
WHERE "status" IN ('COMPLETED', 'CANCELLED', 'SKIPPED')
  AND "timeSlot" IS NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Queue_clinicId_doctorId_date_timeSlot_key" ON "Queue"("clinicId", "doctorId", "date", "timeSlot");
