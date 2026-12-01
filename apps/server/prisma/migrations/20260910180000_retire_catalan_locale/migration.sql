-- Preserve users of retired Catalan builds by moving their preference to the
-- supported Spanish locale. Historical generated content keeps its original
-- locale tag so Catalan prose is never relabelled as Spanish.
UPDATE "User"
SET "language" = 'es'
WHERE lower("language") = 'ca' OR lower("language") LIKE 'ca-%';
