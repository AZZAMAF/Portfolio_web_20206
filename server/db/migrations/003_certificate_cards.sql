-- Certificates are shown as text cards (Figma "My Certificates"), so a
-- published certificate no longer needs an image. The image stays optional
-- and opens in the lightbox when it is set.
ALTER TABLE certificates DROP CONSTRAINT IF EXISTS certificates_check;

-- New "Scroll" hint label for the card row; keeps any admin edits.
UPDATE sections
SET content = jsonb_build_object('scroll_label', 'Scroll') || content
WHERE key = 'certificates_intro';

-- Match the design's heading, but only where the old seeded defaults are
-- still in place.
UPDATE sections
SET content = content || jsonb_build_object('label', 'Credentials', 'title', 'My Certificates')
WHERE key = 'certificates_intro'
  AND content->>'label' = 'Achievements'
  AND content->>'title' = 'Certificates';
