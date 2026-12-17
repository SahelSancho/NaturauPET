ALTER TABLE "clients" ALTER COLUMN "document" DROP NOT NULL;
ALTER TABLE "clients" ADD COLUMN "legacyCode" INTEGER;
CREATE UNIQUE INDEX "clients_legacyCode_key" ON "clients"("legacyCode");
