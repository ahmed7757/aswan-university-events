-- Phase 15K repair: the sector account deletion nulled Event owner fields
-- (optional relations, ON DELETE SET NULL). Point ownerless rows at the
-- platform admin so the demo keeps who created/updated/reviewed what.
-- reviewedById is only repaired where a review actually happened.
UPDATE "Event"
SET "createdById" = (SELECT "id" FROM "User" WHERE "email" = 'admin@aswan.edu.eg')
WHERE "createdById" IS NULL;

UPDATE "Event"
SET "updatedById" = (SELECT "id" FROM "User" WHERE "email" = 'admin@aswan.edu.eg')
WHERE "updatedById" IS NULL;

UPDATE "Event"
SET "reviewedById" = (SELECT "id" FROM "User" WHERE "email" = 'admin@aswan.edu.eg')
WHERE "reviewedById" IS NULL AND "reviewedAt" IS NOT NULL;
