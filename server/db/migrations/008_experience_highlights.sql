-- Two short "label / value" highlights per experience, shown as small
-- boxes on the Experience card (for example "Taught" / "UI/UX design").
-- Empty strings mean "no highlight", so older rows keep working.
ALTER TABLE experiences
  ADD COLUMN highlight_1_label varchar(40) NOT NULL DEFAULT '',
  ADD COLUMN highlight_1_value varchar(80) NOT NULL DEFAULT '',
  ADD COLUMN highlight_2_label varchar(40) NOT NULL DEFAULT '',
  ADD COLUMN highlight_2_value varchar(80) NOT NULL DEFAULT '';

-- Fill the seeded entries with facts taken from their own descriptions.
-- Only rows that still hold the seeded text and have no highlights yet are
-- touched, so admin edits are kept.
UPDATE experiences
SET highlight_1_label = 'Program', highlight_1_value = 'IDN Mengajar',
    highlight_2_label = 'Taught', highlight_2_value = 'UI/UX design'
WHERE role = 'Teaching' AND highlight_1_label = ''
  AND description LIKE 'Being the one who submitted the proposal%Darojatul Ashfad%';

UPDATE experiences
SET highlight_1_label = 'My role', highlight_1_value = 'Proposal, design & opening',
    highlight_2_label = 'Taught', highlight_2_value = 'UI/UX design'
WHERE role = 'IDN Mengajar' AND highlight_1_label = ''
  AND description LIKE 'Being the one who submitted the proposal%Fatonah%';

UPDATE experiences
SET highlight_1_label = 'Role', highlight_1_value = 'Course teacher',
    highlight_2_label = 'Format', highlight_2_value = 'Online & offline classes'
WHERE role = 'Al Hazen Academy' AND highlight_1_label = ''
  AND description LIKE 'I became a teacher for a course called Al Hazen Academy%';

UPDATE experiences
SET highlight_1_label = 'Scope', highlight_1_value = 'Content & visual branding',
    highlight_2_label = 'Goal', highlight_2_value = 'Engagement & online presence'
WHERE role = 'Social Media Manager and Designer' AND highlight_1_label = ''
  AND description LIKE 'Managed content creation and visual branding%';
