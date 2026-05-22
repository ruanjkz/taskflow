import { create } from "zustand";
import type { ProjectWithProgress } from "@/types";
import * as db from "@/lib/db";
import { generateId } from "@/lib/utils";

type ProjectsState = {
  projects: ProjectWithProgress[];
  loading: boolean;
  error: string | null;
  loadAll: () => Promise<void>;
  addProject: (input: {
    name: string;
    color: string;
    deadline: string | null;
  }) => Promise<string>;
  updateProject: (input: {
    id: string;
    name: string;
    color: string;
    deadline: string | null;
  }) => Promise<void>;
  archiveProject: (id: string) => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  addStage: (projectId: string, name: string) => Promise<string>;
  toggleStage: (id: string, completed: boolean) => Promise<void>;
  removeStage: (id: string) => Promise<void>;
  addTask: (stageId: string, title: string) => Promise<void>;
  toggleTask: (id: string, done: boolean) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
};

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  projects: [],
  loading: false,
  error: null,

  loadAll: async () => {
    set({ loading: true, error: null });
    try {
      const projects = await db.loadProjectsWithProgress();
      set({ projects, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
    }
  },

  addProject: async (input) => {
    const id = generateId();
    await db.createProject({ id, ...input });
    await get().loadAll();
    return id;
  },

  updateProject: async (input) => {
    await db.updateProject(input);
    await get().loadAll();
  },

  archiveProject: async (id) => {
    await db.archiveProject(id);
    await get().loadAll();
  },

  removeProject: async (id) => {
    await db.deleteProject(id);
    await get().loadAll();
  },

  addStage: async (projectId, name) => {
    const id = generateId();
    await db.createStage({ id, projectId, name });
    await get().loadAll();
    return id;
  },

  toggleStage: async (id, completed) => {
    await db.toggleStageComplete(id, completed);
    await get().loadAll();
  },

  removeStage: async (id) => {
    await db.deleteStage(id);
    await get().loadAll();
  },

  addTask: async (stageId, title) => {
    await db.createTask({ id: generateId(), stageId, title });
    await get().loadAll();
  },

  toggleTask: async (id, done) => {
    await db.toggleTask(id, done);
    await get().loadAll();
  },

  removeTask: async (id) => {
    await db.deleteTask(id);
    await get().loadAll();
  },
}));
