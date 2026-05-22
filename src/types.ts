export type Project = {
  id: string;
  name: string;
  color: string;
  deadline: string | null;
  createdAt: number;
  updatedAt: number;
  archivedAt: number | null;
};

export type Stage = {
  id: string;
  projectId: string;
  name: string;
  orderIndex: number;
  completedAt: number | null;
  createdAt: number;
};

export type Task = {
  id: string;
  stageId: string;
  title: string;
  done: boolean;
  orderIndex: number;
  createdAt: number;
  completedAt: number | null;
};

export type ProjectWithProgress = Project & {
  stages: StageWithTasks[];
  totalTasks: number;
  doneTasks: number;
  progress: number;
  nextStage: Stage | null;
};

export type StageWithTasks = Stage & {
  tasks: Task[];
};
