import { create } from "zustand";
import {
  disable as disableAutostart,
  enable as enableAutostart,
  isEnabled as isAutostartEnabled,
} from "@tauri-apps/plugin-autostart";

type SettingsState = {
  autostart: boolean;
  loaded: boolean;
  load: () => Promise<void>;
  setAutostart: (enabled: boolean) => Promise<void>;
};

export const useSettingsStore = create<SettingsState>((set) => ({
  autostart: false,
  loaded: false,

  load: async () => {
    try {
      const enabled = await isAutostartEnabled();
      set({ autostart: enabled, loaded: true });
    } catch (e) {
      console.error("autostart status failed:", e);
      set({ loaded: true });
    }
  },

  setAutostart: async (enabled) => {
    try {
      if (enabled) await enableAutostart();
      else await disableAutostart();
      set({ autostart: enabled });
    } catch (e) {
      console.error("autostart toggle failed:", e);
    }
  },
}));
