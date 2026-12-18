CREATE TABLE IF NOT EXISTS community_images (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES tutor_users(id),
 data BLOB NOT NULL,
 size INTEGER NOT NULL CHECK(size > 0 AND size <= 250000),
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS community_images_owner ON community_images(user_id, created_at);
CREATE TABLE IF NOT EXISTS community_image_refs (
 material_id TEXT NOT NULL REFERENCES community_materials(id) ON DELETE CASCADE,
 image_id TEXT NOT NULL REFERENCES community_images(id),
 PRIMARY KEY(material_id,image_id)
);
CREATE INDEX IF NOT EXISTS community_image_refs_image ON community_image_refs(image_id);
CREATE TRIGGER IF NOT EXISTS community_images_insert AFTER INSERT ON community_materials BEGIN
 INSERT OR IGNORE INTO community_image_refs(material_id,image_id)
 SELECT NEW.id,json_extract(value,'$.imageId') FROM json_each(NEW.content)
 WHERE json_extract(value,'$.imageId') IS NOT NULL;
END;
CREATE TRIGGER IF NOT EXISTS community_images_update AFTER UPDATE OF content ON community_materials BEGIN
 DELETE FROM community_image_refs WHERE material_id=NEW.id;
 INSERT OR IGNORE INTO community_image_refs(material_id,image_id)
 SELECT NEW.id,json_extract(value,'$.imageId') FROM json_each(NEW.content)
 WHERE json_extract(value,'$.imageId') IS NOT NULL;
END;
