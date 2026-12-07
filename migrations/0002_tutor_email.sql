CREATE TABLE IF NOT EXISTS tutor_email_challenges (
  id TEXT PRIMARY KEY,
  email_key TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  sent INTEGER NOT NULL DEFAULT 0,
  consumed INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS tutor_email_lookup ON tutor_email_challenges(email_key,code_hash,expires_at);
CREATE TABLE IF NOT EXISTS tutor_email_limits (
  bucket TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL,
  next_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
