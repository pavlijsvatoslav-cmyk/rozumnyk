-- Text publications use the existing section-based project storage.
-- A separate flag preserves existing foreign keys, photo triggers and content.
ALTER TABLE community_materials ADD COLUMN is_text INTEGER NOT NULL DEFAULT 0 CHECK(is_text IN (0,1));
