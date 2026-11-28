-- The Figma-list certificates seeded by 003 had no image. Certificates are
-- now image cards, so those go back to draft until an image is uploaded.
UPDATE certificates
SET is_published = false
WHERE image_id IS NULL
  AND title IN (
    'Foundations of User Experience (UX) Design',
    'Start the UX Design Process: Empathize, Define & Ideate',
    'UI/UX Design Mastery',
    'Google UX Design Professional Certificate',
    'UI/UX Professional Academy',
    'Design Thinking',
    'TOEIC, score 805'
  );
