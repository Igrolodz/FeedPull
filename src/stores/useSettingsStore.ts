import { create }from "zustand";
import { load } from "@tauri-apps/plugin-store";

export interface Settings{
    browser: string;
}

const DEFAULT_SETTINGS: Settings = {
    browser: "none"
}

interface SettingsStore extends Settings {
    hydrated: boolean;
    loadSettings: () => Promise<void>;
    setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
}

const storePromise = load('settings.json', {autoSave: true});

export const useSettingsStore = create<SettingsStore>((set) => ({
    ...DEFAULT_SETTINGS,
    hydrated: false,

    loadSettings: async () => {
        const store = await storePromise;
        const loaded: Partial<Settings> = {};

        for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
            const value = await store.get(key);
            if (value !== undefined) {
                loaded[key] = value as never;
            }
        }
        set({ ...loaded, hydrated: true });
    },
    setSetting: (key, value) => {set({ [key]: value }), storePromise.then(store => store.set(key, value));}
}));