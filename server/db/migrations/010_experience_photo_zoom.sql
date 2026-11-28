-- Zoom of an experience photo on its card (1 = fill the frame, up to 3x).
-- Together with photo_focus it acts as a crop: the card scales the photo
-- around the focus point.
ALTER TABLE experiences
  ADD COLUMN photo_zoom real NOT NULL DEFAULT 1 CHECK (photo_zoom >= 1 AND photo_zoom <= 3);
