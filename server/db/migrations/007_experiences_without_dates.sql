-- An experience can be shown before its dates are known: the site simply
-- leaves the year out. Publishes the seeded experiences that were held back
-- only because they had no start date, so the Experience carousel has
-- several slides right away.
ALTER TABLE experiences DROP CONSTRAINT IF EXISTS experiences_check;

UPDATE experiences
SET is_published = true
WHERE is_published = false
  AND start_date IS NULL
  AND role IN ('IDN Mengajar', 'Al Hazen Academy', 'Social Media Manager and Designer');
