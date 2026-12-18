-- D1 Migration 0002: Store uploaded manuscript PDF binary chunks in D1 (replaces R2)

CREATE TABLE IF NOT EXISTS article_pdf_chunks (
  article_id TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  data BLOB NOT NULL,
  PRIMARY KEY (article_id, chunk_index),
  FOREIGN KEY (article_id) REFERENCES submitted_articles(id) ON DELETE CASCADE
);
