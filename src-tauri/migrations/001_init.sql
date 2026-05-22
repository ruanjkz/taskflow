CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#7c5cff',
  deadline TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  archived_at INTEGER
);

CREATE TABLE IF NOT EXISTS stages (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  completed_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  stage_id TEXT NOT NULL REFERENCES stages(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  completed_at INTEGER
);

CREATE TABLE IF NOT EXISTS notifications_sent (
  project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
  sent_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_stages_project ON stages(project_id, order_index);
CREATE INDEX IF NOT EXISTS idx_tasks_stage ON tasks(stage_id, order_index);
CREATE INDEX IF NOT EXISTS idx_projects_deadline ON projects(deadline) WHERE archived_at IS NULL;
