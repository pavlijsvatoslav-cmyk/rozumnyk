CREATE TABLE IF NOT EXISTS community_materials (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES tutor_users(id),
 kind TEXT NOT NULL CHECK(kind IN ('quiz','project','presentation')),
 title TEXT NOT NULL, summary TEXT NOT NULL, subject TEXT NOT NULL, grade INTEGER NOT NULL,
 author TEXT NOT NULL, content TEXT NOT NULL, search_text TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending','published','rejected')),
 revision INTEGER NOT NULL DEFAULT 1, feedback TEXT NOT NULL DEFAULT '',
 created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, submitted_at INTEGER, published_at INTEGER
);
CREATE INDEX IF NOT EXISTS community_feed ON community_materials(status,published_at DESC,id);
CREATE INDEX IF NOT EXISTS community_owner ON community_materials(user_id,updated_at DESC);
CREATE TABLE IF NOT EXISTS community_ratings (
 material_id TEXT NOT NULL REFERENCES community_materials(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES tutor_users(id), revision INTEGER NOT NULL,
 stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 5), updated_at INTEGER NOT NULL,
 PRIMARY KEY(material_id,user_id)
);
CREATE TABLE IF NOT EXISTS community_reports (
 material_id TEXT NOT NULL REFERENCES community_materials(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES tutor_users(id), revision INTEGER NOT NULL,
 reason TEXT NOT NULL, created_at INTEGER NOT NULL, resolved INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(material_id,user_id)
);
CREATE TABLE IF NOT EXISTS community_limits (
 bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at INTEGER NOT NULL
);
