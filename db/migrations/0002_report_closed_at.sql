-- Track closure separately from received date for retention windows.
ALTER TABLE reports ADD COLUMN closed_at TEXT;
CREATE INDEX IF NOT EXISTS idx_reports_closed_at ON reports(status, closed_at);
