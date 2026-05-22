import Database from "@tauri-apps/plugin-sql";
import type {
  Project,
  ProjectWithProgress,
  Stage,
  StageWithTasks,
  Task,
} from "@/types";

let dbPromise: Promise<Database> | null = null;

function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = Database.load("sqlite:taskflow.db");
  }
  return dbPromise;
}

type ProjectRow = {
  id: string;
  name: string;
  color: string;
  deadline: string | null;
  created_at: number;
  updated_at: number;
  archived_at: number | null;
};

type StageRow = {
  id: string;
  project_id: string;
  name: string;
  order_index: number;
  completed_at: number | null;
  created_at: number;
};

type TaskRow = {
  id: string;
  stage_id: string;
  title: string;
  done: number;
  order_index: number;
  created_at: number;
  completed_at: number | null;
};

function mapProject(r: ProjectRow): Project {
  return {
    id: r.id,
    name: r.name,
    color: r.color,
    deadline: r.deadline,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    archivedAt: r.archived_at,
  };
}

function mapStage(r: StageRow): Stage {
  return {
    id: r.id,
    projectId: r.project_id,
    name: r.name,
    orderIndex: r.order_index,
    completedAt: r.completed_at,
    createdAt: r.created_at,
  };
}

function mapTask(r: TaskRow): Task {
  return {
    id: r.id,
    stageId: r.stage_id,
    title: r.title,
    done: r.done === 1,
    orderIndex: r.order_index,
    createdAt: r.created_at,
    completedAt: r.completed_at,
  };
}

export async function loadProjectsWithProgress(): Promise<ProjectWithProgress[]> {
  const db = await getDb();
  const projectRows = await db.select<ProjectRow[]>(
    "SELECT * FROM projects WHERE archived_at IS NULL ORDER BY deadline IS NULL, deadline ASC, created_at DESC",
  );
  if (projectRows.length === 0) return [];

  const projectIds = projectRows.map((p) => `'${p.id}'`).join(",");
  const stageRows = await db.select<StageRow[]>(
    `SELECT * FROM stages WHERE project_id IN (${projectIds}) ORDER BY order_index ASC`,
  );
  const stageIds = stageRows.map((s) => `'${s.id}'`).join(",");
  const taskRows: TaskRow[] =
    stageIds.length === 0
      ? []
      : await db.select<TaskRow[]>(
          `SELECT * FROM tasks WHERE stage_id IN (${stageIds}) ORDER BY order_index ASC`,
        );

  const tasksByStage = new Map<string, Task[]>();
  for (const row of taskRows) {
    const t = mapTask(row);
    const arr = tasksByStage.get(t.stageId) ?? [];
    arr.push(t);
    tasksByStage.set(t.stageId, arr);
  }

  const stagesByProject = new Map<string, StageWithTasks[]>();
  for (const row of stageRows) {
    const s = mapStage(row);
    const stage: StageWithTasks = {
      ...s,
      tasks: tasksByStage.get(s.id) ?? [],
    };
    const arr = stagesByProject.get(s.projectId) ?? [];
    arr.push(stage);
    stagesByProject.set(s.projectId, arr);
  }

  return projectRows.map((row) => {
    const project = mapProject(row);
    const stages = stagesByProject.get(project.id) ?? [];
    const allTasks = stages.flatMap((s) => s.tasks);
    const totalTasks = allTasks.length;
    const doneTasks = allTasks.filter((t) => t.done).length;
    const progress = totalTasks === 0 ? 0 : doneTasks / totalTasks;
    const nextStage = stages.find((s) => s.completedAt === null) ?? null;
    return {
      ...project,
      stages,
      totalTasks,
      doneTasks,
      progress,
      nextStage,
    };
  });
}

export async function createProject(input: {
  id: string;
  name: string;
  color: string;
  deadline: string | null;
}): Promise<void> {
  const db = await getDb();
  const now = Date.now();
  await db.execute(
    "INSERT INTO projects (id, name, color, deadline, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    [input.id, input.name, input.color, input.deadline, now, now],
  );
}

export async function updateProject(input: {
  id: string;
  name: string;
  color: string;
  deadline: string | null;
}): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE projects SET name = ?, color = ?, deadline = ?, updated_at = ? WHERE id = ?",
    [input.name, input.color, input.deadline, Date.now(), input.id],
  );
}

export async function archiveProject(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("UPDATE projects SET archived_at = ? WHERE id = ?", [
    Date.now(),
    id,
  ]);
}

export async function deleteProject(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM projects WHERE id = ?", [id]);
}

export async function createStage(input: {
  id: string;
  projectId: string;
  name: string;
}): Promise<void> {
  const db = await getDb();
  const max = await db.select<{ max_order: number | null }[]>(
    "SELECT MAX(order_index) AS max_order FROM stages WHERE project_id = ?",
    [input.projectId],
  );
  const orderIndex = (max[0]?.max_order ?? -1) + 1;
  await db.execute(
    "INSERT INTO stages (id, project_id, name, order_index, created_at) VALUES (?, ?, ?, ?, ?)",
    [input.id, input.projectId, input.name, orderIndex, Date.now()],
  );
}

export async function toggleStageComplete(id: string, completed: boolean): Promise<void> {
  const db = await getDb();
  await db.execute("UPDATE stages SET completed_at = ? WHERE id = ?", [
    completed ? Date.now() : null,
    id,
  ]);
}

export async function deleteStage(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM stages WHERE id = ?", [id]);
}

export async function createTask(input: {
  id: string;
  stageId: string;
  title: string;
}): Promise<void> {
  const db = await getDb();
  const max = await db.select<{ max_order: number | null }[]>(
    "SELECT MAX(order_index) AS max_order FROM tasks WHERE stage_id = ?",
    [input.stageId],
  );
  const orderIndex = (max[0]?.max_order ?? -1) + 1;
  await db.execute(
    "INSERT INTO tasks (id, stage_id, title, order_index, created_at) VALUES (?, ?, ?, ?, ?)",
    [input.id, input.stageId, input.title, orderIndex, Date.now()],
  );
}

export async function toggleTask(id: string, done: boolean): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE tasks SET done = ?, completed_at = ? WHERE id = ?",
    [done ? 1 : 0, done ? Date.now() : null, id],
  );
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM tasks WHERE id = ?", [id]);
}
