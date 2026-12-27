-- Step 1 of feat/spec-parity: split المجال (community field) from
-- نوع الفعالية (event type). Category keeps the 10 event types only; the
-- 8 community fields move to their own community_fields table and every
-- event gains a required fieldId.
--
-- Deterministic backfill mapping (the database holds demo data only).
-- Old Category "domain" rows -> new community field, and the event type
-- those events are reassigned to before the old rows are deleted:
--   health       (صحي)    -> psychological-human-development, type seminar
--   education    (تعليمي) -> training-professional,          type workshop
--   environment  (بيئي)   -> cultural,                       type seminar
--   awareness    (توعوي)  -> media,                          type seminar
--   volunteering (تطوعي)  -> religious-national,              type social-event
-- Events whose category is already one of the 10 types carry no domain
-- signal, so they default to the cultural field. Staff can correct any
-- of these in the admin form; nothing here is user data.

-- CreateTable
CREATE TABLE "community_fields" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "community_fields_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "community_fields_slug_key" ON "community_fields"("slug");

-- Seed the 8 fields exactly as Ahmed listed them (src/lib/community-fields.ts).
INSERT INTO "community_fields" ("id", "name", "slug", "sortOrder", "updatedAt") VALUES
    ('field_cultural', 'ثقافي', 'cultural', 1, CURRENT_TIMESTAMP),
    ('field_religious_national', 'ديني ووطني', 'religious-national', 2, CURRENT_TIMESTAMP),
    ('field_training_professional', 'تدريبي ومهني', 'training-professional', 3, CURRENT_TIMESTAMP),
    ('field_sports_recreational', 'رياضي وترفيهية', 'sports-recreational', 4, CURRENT_TIMESTAMP),
    ('field_artistic', 'فني', 'artistic', 5, CURRENT_TIMESTAMP),
    ('field_media', 'إعلامي', 'media', 6, CURRENT_TIMESTAMP),
    ('field_tourism', 'سياحي', 'tourism', 7, CURRENT_TIMESTAMP),
    ('field_psychological_human_development', 'نفسي وتنمية بشرية', 'psychological-human-development', 8, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;

-- Make sure the 10 event types exist before reassigning events onto them
-- (a database seeded only with the 5 demo domains has none of them).
INSERT INTO "Category" ("id", "name", "slug", "updatedAt") VALUES
    ('category_conference', 'مؤتمر', 'conference', CURRENT_TIMESTAMP),
    ('category_workshop', 'ورشة عمل', 'workshop', CURRENT_TIMESTAMP),
    ('category_seminar', 'ندوة', 'seminar', CURRENT_TIMESTAMP),
    ('category_hackathon', 'هاكاثون', 'hackathon', CURRENT_TIMESTAMP),
    ('category_social_event', 'فعالية اجتماعية', 'social-event', CURRENT_TIMESTAMP),
    ('category_cultural_event', 'فعالية ثقافية', 'cultural-event', CURRENT_TIMESTAMP),
    ('category_academic_event', 'فعالية أكاديمية', 'academic-event', CURRENT_TIMESTAMP),
    ('category_sports_event', 'فعالية رياضية', 'sports-event', CURRENT_TIMESTAMP),
    ('category_online_event', 'فعالية عبر الإنترنت', 'online-event', CURRENT_TIMESTAMP),
    ('category_offline_event', 'فعالية حضورية', 'offline-event', CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;

-- Step 1 of 3: add the column nullable.
ALTER TABLE "Event" ADD COLUMN "fieldId" TEXT;

-- Step 2 of 3: backfill from the mapping above.
UPDATE "Event" AS e
SET "fieldId" = f."id"
FROM "Category" AS c
JOIN "community_fields" AS f ON f."slug" = CASE c."slug"
    WHEN 'health' THEN 'psychological-human-development'
    WHEN 'education' THEN 'training-professional'
    WHEN 'environment' THEN 'cultural'
    WHEN 'awareness' THEN 'media'
    WHEN 'volunteering' THEN 'religious-national'
END
WHERE e."categoryId" = c."id"
  AND c."slug" IN ('health', 'education', 'environment', 'awareness', 'volunteering');

UPDATE "Event"
SET "fieldId" = (SELECT "id" FROM "community_fields" WHERE "slug" = 'cultural')
WHERE "fieldId" IS NULL;

-- Reassign events off the 5 old domain rows, then delete those rows so
-- Category holds event types only.
UPDATE "Event" AS e
SET "categoryId" = t."id"
FROM "Category" AS c
JOIN "Category" AS t ON t."slug" = CASE c."slug"
    WHEN 'health' THEN 'seminar'
    WHEN 'education' THEN 'workshop'
    WHEN 'environment' THEN 'seminar'
    WHEN 'awareness' THEN 'seminar'
    WHEN 'volunteering' THEN 'social-event'
END
WHERE e."categoryId" = c."id"
  AND c."slug" IN ('health', 'education', 'environment', 'awareness', 'volunteering');

DELETE FROM "Category"
WHERE "slug" IN ('health', 'education', 'environment', 'awareness', 'volunteering');

-- Step 3 of 3: make the column required and add the relation + index.
ALTER TABLE "Event" ALTER COLUMN "fieldId" SET NOT NULL;

CREATE INDEX "Event_fieldId_startAt_idx" ON "Event"("fieldId", "startAt");

ALTER TABLE "Event" ADD CONSTRAINT "Event_fieldId_fkey" FOREIGN KEY ("fieldId") REFERENCES "community_fields"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
