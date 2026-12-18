-- D1 Migration 0001: IJMSH Submitted Articles by Volume/Issue, Rate Limiting, and Contact Messages

CREATE TABLE IF NOT EXISTS submitted_articles (
  id TEXT PRIMARY KEY,
  issue_slug TEXT NOT NULL,
  volume INTEGER NOT NULL,
  issue_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  original_title TEXT,
  authors TEXT NOT NULL,
  affiliation TEXT NOT NULL,
  uploader_email TEXT NOT NULL,
  category TEXT NOT NULL,
  discipline TEXT NOT NULL,
  language TEXT NOT NULL,
  abstract TEXT NOT NULL,
  keywords TEXT NOT NULL DEFAULT '[]',
  r2_key TEXT NOT NULL UNIQUE,
  original_filename TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  download_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_submitted_articles_issue_status
  ON submitted_articles(issue_slug, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submitted_articles_status
  ON submitted_articles(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submitted_articles_volume
  ON submitted_articles(volume, issue_number, status);

CREATE TABLE IF NOT EXISTS upload_rate (
  ip_hash TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);
