-- Experience slider autoplay: labels for the pause/play button. Fills the
-- new keys into an already seeded experience_intro without touching edits.
UPDATE sections
SET content = jsonb_build_object('pause_label', 'Pause slideshow', 'play_label', 'Play slideshow') || content
WHERE key = 'experience_intro';
