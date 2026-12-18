-- Isolated test orders: these records never grant a paid AI plan.
CREATE TABLE IF NOT EXISTS professor_test_orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES tutor_users(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','failed','reversed')),
  amount_minor INTEGER NOT NULL DEFAULT 45000 CHECK(amount_minor=45000),
  currency TEXT NOT NULL DEFAULT 'UAH' CHECK(currency='UAH'),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  confirmed_at INTEGER,
  access_until INTEGER,
  payment_id TEXT
);
CREATE INDEX IF NOT EXISTS professor_test_user ON professor_test_orders(user_id,created_at);
CREATE UNIQUE INDEX IF NOT EXISTS professor_test_payment ON professor_test_orders(payment_id) WHERE payment_id IS NOT NULL;
