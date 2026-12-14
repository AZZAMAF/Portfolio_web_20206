-- A project can be shown before it has a public link: the card simply has
-- no "See more" link. Publishes the two seeded projects that were held back
-- only because they had no link.
ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_check;

UPDATE projects
SET is_published = true
WHERE is_published = false
  AND live_url IS NULL AND repo_url IS NULL AND figma_url IS NULL
  AND slug IN ('peti-ngemil', 'e-commerce');
