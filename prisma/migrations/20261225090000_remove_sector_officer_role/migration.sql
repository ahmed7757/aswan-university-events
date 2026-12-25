-- Phase 15K: remove the sector officer role. Delete the sector account first, then
-- swap the enum type (Postgres cannot drop a value from an existing enum).
DELETE FROM "User" WHERE "email" = 'sector@aswan.edu.eg';

CREATE TYPE "Role_new" AS ENUM ('PLATFORM_ADMIN', 'FACULTY_OFFICER');

ALTER TABLE "User"
  ALTER COLUMN "role" TYPE "Role_new"
  USING ("role"::text::"Role_new");

DROP TYPE "Role";
ALTER TYPE "Role_new" RENAME TO "Role";
