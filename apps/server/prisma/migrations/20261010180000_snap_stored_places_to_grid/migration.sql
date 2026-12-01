-- Data migration, irreversible: discards coordinate precision below the 0.03 degree grid
-- (OUTBOUND_COORD_GRID_DEG in @tides/models). Idempotent: rows already on the grid are skipped.
-- User.birthPlaceLat/birthPlaceLng are deliberately untouched: stored birth data is never migrated.

UPDATE "User"
SET "locationLat" = ROUND(ROUND("locationLat"::numeric / 0.03) * 0.03, 6)::double precision,
    "locationLng" = ROUND(ROUND("locationLng"::numeric / 0.03) * 0.03, 6)::double precision
WHERE "locationLat" IS DISTINCT FROM ROUND(ROUND("locationLat"::numeric / 0.03) * 0.03, 6)::double precision
   OR "locationLng" IS DISTINCT FROM ROUND(ROUND("locationLng"::numeric / 0.03) * 0.03, 6)::double precision;

UPDATE "MoodEntry"
SET "placeLat" = ROUND(ROUND("placeLat"::numeric / 0.03) * 0.03, 6)::double precision,
    "placeLng" = ROUND(ROUND("placeLng"::numeric / 0.03) * 0.03, 6)::double precision
WHERE "placeLat" IS DISTINCT FROM ROUND(ROUND("placeLat"::numeric / 0.03) * 0.03, 6)::double precision
   OR "placeLng" IS DISTINCT FROM ROUND(ROUND("placeLng"::numeric / 0.03) * 0.03, 6)::double precision;
