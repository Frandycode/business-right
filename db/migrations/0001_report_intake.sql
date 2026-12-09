-- BusinessRight anonymous reports: keep private; public access is through Worker API only.
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  received_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'received'
    CHECK(status IN ('received','under_review','needs_more_info','verified','approved','published','duplicate','rejected')),
  type TEXT NOT NULL CHECK(type IN ('outdated','resource','link','translation','other')),
  page TEXT NOT NULL,
  section TEXT NOT NULL DEFAULT '',
  jurisdiction TEXT NOT NULL DEFAULT '',
  problem TEXT NOT NULL,
  correction TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL CHECK(language IN ('en','es')),
  reviewer_id TEXT,
  reviewer_notes TEXT,
  linked_issue_url TEXT,
  linked_pr_url TEXT
);
CREATE INDEX IF NOT EXISTS idx_reports_status_received ON reports(status,received_at);
CREATE TABLE IF NOT EXISTS report_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id TEXT NOT NULL REFERENCES reports(id),
  at TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  internal_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_report_events_report_at ON report_events(report_id,at);
