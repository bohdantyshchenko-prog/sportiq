ALTER TABLE "Match"
  ADD COLUMN "homeScore" INTEGER,
  ADD COLUMN "awayScore" INTEGER,
  ADD COLUMN "competitionCountry" TEXT,
  ADD COLUMN "competitionCountryCode" TEXT,
  ADD COLUMN "homeTeamRefId" TEXT,
  ADD COLUMN "awayTeamRefId" TEXT,
  ADD COLUMN "venueRefId" TEXT,
  ADD COLUMN "competitionRefId" TEXT;

CREATE TABLE "Team" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerTeamId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "shortName" TEXT,
  "country" TEXT,
  "countryCode" TEXT,
  "logoUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Team_provider_providerTeamId_key" ON "Team"("provider", "providerTeamId");
CREATE INDEX "Team_countryCode_name_idx" ON "Team"("countryCode", "name");

CREATE TABLE "Venue" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerVenueId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "city" TEXT,
  "country" TEXT,
  "countryCode" TEXT,
  "address" TEXT,
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  "capacity" INTEGER,
  "surface" TEXT,
  "imageUrl" TEXT,
  "coordinatesSource" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Venue_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Venue_provider_providerVenueId_key" ON "Venue"("provider", "providerVenueId");
CREATE INDEX "Venue_countryCode_city_idx" ON "Venue"("countryCode", "city");
CREATE INDEX "Venue_latitude_longitude_idx" ON "Venue"("latitude", "longitude");

CREATE TABLE "Competition" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerCompetitionId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "country" TEXT,
  "countryCode" TEXT,
  "logoUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Competition_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Competition_provider_providerCompetitionId_key" ON "Competition"("provider", "providerCompetitionId");
CREATE INDEX "Competition_countryCode_name_idx" ON "Competition"("countryCode", "name");

CREATE INDEX "Match_homeTeamRefId_startsAt_idx" ON "Match"("homeTeamRefId", "startsAt");
CREATE INDEX "Match_awayTeamRefId_startsAt_idx" ON "Match"("awayTeamRefId", "startsAt");
CREATE INDEX "Match_venueRefId_startsAt_idx" ON "Match"("venueRefId", "startsAt");
CREATE INDEX "Match_competitionRefId_startsAt_idx" ON "Match"("competitionRefId", "startsAt");

ALTER TABLE "Match"
  ADD CONSTRAINT "Match_homeTeamRefId_fkey" FOREIGN KEY ("homeTeamRefId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Match_awayTeamRefId_fkey" FOREIGN KEY ("awayTeamRefId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Match_venueRefId_fkey" FOREIGN KEY ("venueRefId") REFERENCES "Venue"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Match_competitionRefId_fkey" FOREIGN KEY ("competitionRefId") REFERENCES "Competition"("id") ON DELETE SET NULL ON UPDATE CASCADE;
