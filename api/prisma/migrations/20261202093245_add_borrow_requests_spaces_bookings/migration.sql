-- CreateTable
CREATE TABLE "SpaceBooking" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "space" TEXT NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SpaceBooking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SpaceBooking_space_startAt_endAt_idx" ON "SpaceBooking"("space", "startAt", "endAt");

-- CreateIndex
CREATE INDEX "SpaceBooking_userId_startAt_idx" ON "SpaceBooking"("userId", "startAt");

-- AddForeignKey
ALTER TABLE "SpaceBooking" ADD CONSTRAINT "SpaceBooking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
