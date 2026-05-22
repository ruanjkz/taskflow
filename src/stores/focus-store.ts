import { create } from "zustand";

type FocusState = {
  projectId: string | null;
  setProject: (id: string | null) => void;
};

export const useFocusStore = create<FocusState>((set) => ({
  projectId: null,
  setProject: (id) => set({ projectId: id }),
}));
