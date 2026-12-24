import { create }from "zustand";
import { load } from "@tauri-apps/plugin-store";

interface SettingsStore {
    browser: string;
    hydrated: boolean;
    loadSettings: () => Promise<void>;
    setBrowser: (browser: string) => void;
}

const storePromise = load('settings.json', {autoSave: true});

export const useSettingsStore = create<SettingsStore>((set, get) => ({
    browser: "none",
    hydrated: false,
    loadSettings: async () => {
        const store = await storePromise;
        const browserSetting = await store.get<string>('browser');
        set({ browser: browserSetting ?? "none", hydrated: true });
    },
    setBrowser: (browser: string) => {set({ browser }), storePromise.then(store => store.set('browser', browser));}
}));