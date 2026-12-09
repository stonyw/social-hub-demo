import type { DatabaseSync } from 'node:sqlite';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS account (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL,
  platform_id TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  followers INTEGER,
  domain TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'manual',
  baseline_likes REAL,
  posts_per_week REAL,
  collect_freq_per_day REAL NOT NULL DEFAULT 1,
  enabled INTEGER NOT NULL DEFAULT 1,
  last_success_at TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(platform, platform_id)
);

CREATE TABLE IF NOT EXISTS collect_run (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id INTEGER,
  source TEXT NOT NULL,
  status TEXT NOT NULL,
  items INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  raw_path TEXT,
  started_at TEXT NOT NULL,
  finished_at TEXT
);

CREATE TABLE IF NOT EXISTS content_item (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL,
  platform_id TEXT NOT NULL,
  account_id INTEGER,
  content_type TEXT NOT NULL DEFAULT 'video',
  title TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  cover_url TEXT,
  published_at TEXT,
  is_top INTEGER NOT NULL DEFAULT 0,
  lifecycle TEXT NOT NULL DEFAULT 'normal',
  cache_state TEXT NOT NULL DEFAULT 'none',
  analysis_state TEXT NOT NULL DEFAULT 'none',
  media_path TEXT,
  first_seen_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  UNIQUE(platform, platform_id)
);

CREATE TABLE IF NOT EXISTS item_metrics_snapshot (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  sampled_at TEXT NOT NULL,
  like_count INTEGER,
  comment_count INTEGER,
  collect_count INTEGER,
  share_count INTEGER,
  play_count INTEGER,
  source TEXT NOT NULL DEFAULT 'card'
);

CREATE TABLE IF NOT EXISTS setting (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS artifact (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  kind TEXT NOT NULL,
  path TEXT NOT NULL,
  bytes INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  UNIQUE(item_id, kind)
);

CREATE TABLE IF NOT EXISTS llm_usage (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL,
  endpoint_name TEXT NOT NULL,
  model TEXT NOT NULL,
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  item_id INTEGER,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS analysis_run (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  source TEXT NOT NULL DEFAULT 'manual',
  status TEXT NOT NULL,
  layers TEXT NOT NULL DEFAULT 'L0',
  error TEXT,
  duration_ms INTEGER,
  started_at TEXT NOT NULL,
  finished_at TEXT
);

CREATE TABLE IF NOT EXISTS analysis_report (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  version INTEGER NOT NULL,
  layers TEXT NOT NULL,
  status TEXT NOT NULL,
  transcript_json TEXT,
  segments_json TEXT,
  report_json TEXT,
  features_json TEXT,
  degraded_json TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(item_id, version)
);

CREATE INDEX IF NOT EXISTS idx_item_account ON content_item(account_id);
CREATE INDEX IF NOT EXISTS idx_metrics_item ON item_metrics_snapshot(item_id, sampled_at);
CREATE INDEX IF NOT EXISTS idx_run_account ON collect_run(account_id, started_at);
CREATE INDEX IF NOT EXISTS idx_artifact_item ON artifact(item_id);
CREATE INDEX IF NOT EXISTS idx_llm_usage_role ON llm_usage(role, created_at);
CREATE INDEX IF NOT EXISTS idx_analysis_run_item ON analysis_run(item_id, started_at);
CREATE INDEX IF NOT EXISTS idx_analysis_report_item ON analysis_report(item_id, version);
`;

export function applySchema(db: DatabaseSync): void {
  db.exec(SCHEMA);
  ensureColumn(db, 'analysis_report', 'features_json', 'TEXT');
  ensureColumn(db, 'analysis_report', 'degraded_json', 'TEXT');
}

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string): void {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as unknown as { name: string }[];
  if (columns.some((entry) => entry.name === column)) return;
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}
