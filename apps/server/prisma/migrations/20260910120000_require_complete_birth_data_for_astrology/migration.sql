ALTER TABLE "User" ALTER COLUMN "astrologyEnabled" SET DEFAULT false;

UPDATE "User"
SET "natalChart" = NULL
WHERE
  "birthDate" IS NULL
  OR "birthDate" > CURRENT_DATE
  OR "birthTime" IS NULL
  OR "birthTime" !~ '^([0-9]|[01][0-9]|2[0-3]):[0-5][0-9]$'
  OR "birthPlace" IS NULL
  OR btrim("birthPlace") = ''
  OR "birthPlaceLat" IS NULL
  OR "birthPlaceLat"::text IN ('NaN', 'Infinity', '-Infinity')
  OR "birthPlaceLat" < -90
  OR "birthPlaceLat" > 90
  OR "birthPlaceLng" IS NULL
  OR "birthPlaceLng"::text IN ('NaN', 'Infinity', '-Infinity')
  OR "birthPlaceLng" < -180
  OR "birthPlaceLng" > 180
  OR "natalChart" IS NULL
  OR "natalChart" ->> 'tier' IS DISTINCT FROM 'full'
  OR "natalChart" ->> 'housesReliable' IS DISTINCT FROM 'true'
  OR "natalChart" ->> 'chartIntegrity' IS DISTINCT FROM 'ok';

DELETE FROM "InsightItem" AS insight
USING "User" AS person
WHERE insight."userId" = person."id"
  AND insight."cadence" IN ('daily', 'horoscope', 'natal-story')
  AND (
    person."birthDate" IS NULL
    OR person."birthDate" > CURRENT_DATE
    OR person."birthTime" IS NULL
    OR person."birthTime" !~ '^([0-9]|[01][0-9]|2[0-3]):[0-5][0-9]$'
    OR person."birthPlace" IS NULL
    OR btrim(person."birthPlace") = ''
    OR person."birthPlaceLat" IS NULL
    OR person."birthPlaceLat"::text IN ('NaN', 'Infinity', '-Infinity')
    OR person."birthPlaceLat" < -90
    OR person."birthPlaceLat" > 90
    OR person."birthPlaceLng" IS NULL
    OR person."birthPlaceLng"::text IN ('NaN', 'Infinity', '-Infinity')
    OR person."birthPlaceLng" < -180
    OR person."birthPlaceLng" > 180
    OR person."natalChart" IS NULL
  );

-- Historical lower-tier rows are compatibility-readable, but they can no
-- longer be authoritative cached output for a complete user.
DELETE FROM "InsightItem"
WHERE "cadence" IN ('daily', 'horoscope', 'natal-story')
  AND "contextJson" ->> 'tier' IN ('half', 'minimal');
