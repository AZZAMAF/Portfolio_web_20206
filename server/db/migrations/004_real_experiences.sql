-- Replaces the first seed's placeholder experiences with azzam's real
-- entries (see server/db/seed/content.js). Only rows that still hold the
-- untouched seeded text are changed, so admin edits are kept. The photos
-- already match: teaching -> Teaching, mentoring -> Al Hazen Academy,
-- workshop -> IDN Mengajar. On a fresh database nothing matches and the
-- seed inserts the new entries directly.
UPDATE experiences
SET role = 'Teaching',
    organization = 'Darojatul Ashfad Islamic Boarding School',
    description = 'Being the one who submitted the proposal and made the design and opening of the IDN Mengajar event at Darojatul Ashfad Islamic Boarding School, and also teaching about UI/UX design.',
    sort_order = 1
WHERE role = 'Teaching: Design Fundamentals'
  AND description LIKE 'Guided students through the core principles of design%';

UPDATE experiences
SET role = 'IDN Mengajar',
    organization = 'Fatonah Islamic Boarding School',
    description = 'Being the one who submitted the proposal and made the design and opening of the IDN Mengajar event at Fatonah Islamic Boarding School, and also teaching about UI/UX design.',
    sort_order = 2
WHERE role = 'Workshop: UI/UX and Front-End'
  AND description LIKE 'Conducted a one-week workshop on UI/UX%';

UPDATE experiences
SET role = 'Al Hazen Academy',
    organization = 'Al Hazen Academy',
    description = 'I became a teacher for a course called Al Hazen Academy, which runs both online and offline classes.',
    sort_order = 3
WHERE role = 'Mentoring: Application Interfaces'
  AND description LIKE 'Mentored students in building basic application interfaces%';

UPDATE experiences
SET sort_order = 4
WHERE role = 'Social Media Manager and Designer'
  AND organization = 'PT Beonet';
