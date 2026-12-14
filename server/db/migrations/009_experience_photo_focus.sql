-- Focal point of an experience photo, used as CSS object-position so each
-- photo can be framed on the card (set by clicking the photo in the admin).
ALTER TABLE experiences
  ADD COLUMN photo_focus varchar(9) NOT NULL DEFAULT '50% 50%'
    CHECK (photo_focus ~ '^\d{1,3}% \d{1,3}%$');
