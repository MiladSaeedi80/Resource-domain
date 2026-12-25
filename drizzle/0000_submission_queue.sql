CREATE TABLE suggestions (
  id TEXT PRIMARY KEY,
  canonical_url TEXT NOT NULL UNIQUE,
  source_url TEXT NOT NULL,
  resource_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Icons', 'Colors', 'Inspiration')),
  reason TEXT NOT NULL,
  page_title TEXT NOT NULL DEFAULT '',
  page_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_by TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX suggestions_status_created_at ON suggestions (status, created_at DESC);

CREATE TABLE suggestion_rate_limits (
  rate_key TEXT PRIMARY KEY,
  window_started_at INTEGER NOT NULL,
  attempt_count INTEGER NOT NULL
);
