PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS tutor_users (
  id TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL UNIQUE,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)),
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS tutor_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES tutor_users(id),
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tutor_sessions_expiry ON tutor_sessions(expires_at);
CREATE TABLE IF NOT EXISTS tutor_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES tutor_users(id),
  day TEXT NOT NULL,
  payload_hash TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('pending','done','failed')),
  answer TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tutor_requests_user_day ON tutor_requests(user_id,day,state);
CREATE INDEX IF NOT EXISTS tutor_requests_day ON tutor_requests(day);
CREATE TABLE IF NOT EXISTS tutor_login_limits (
  bucket TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
