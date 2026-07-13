CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL CHECK (platform IN ('shopee', 'tiktok')),
  name TEXT NOT NULL,
  price REAL NOT NULL DEFAULT 0,
  commission_rate REAL NOT NULL DEFAULT 0,
  affiliate_link TEXT NOT NULL,
  image_url TEXT,
  discovered_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id),
  channel TEXT NOT NULL CHECK (channel IN ('facebook', 'instagram', 'tiktok')),
  caption TEXT NOT NULL,
  external_post_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'failed')),
  error TEXT,
  created_at TEXT NOT NULL,
  posted_at TEXT
);

CREATE TABLE IF NOT EXISTS commission_snapshots (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL CHECK (platform IN ('shopee', 'tiktok')),
  clicks INTEGER NOT NULL DEFAULT 0,
  orders INTEGER NOT NULL DEFAULT 0,
  commission REAL NOT NULL DEFAULT 0,
  captured_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS run_logs (
  id TEXT PRIMARY KEY,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('running', 'success', 'partial_failure', 'failed')),
  summary TEXT
);

CREATE INDEX IF NOT EXISTS idx_posts_product_id ON posts(product_id);
CREATE INDEX IF NOT EXISTS idx_commission_platform ON commission_snapshots(platform, captured_at);
