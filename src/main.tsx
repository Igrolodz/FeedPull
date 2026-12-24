import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import TitleBar from "./titlebar";
import { load } from "@tauri-apps/plugin-store";
import { useSettingsStore } from "./stores/useSettingsStore";

function Root(){
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const loadSettings = useSettingsStore((s) => s.loadSettings);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return (
    <>
      <TitleBar onToggleSettings={() => setIsSettingsOpen((prev) => !prev)}/>
      <App
        isSettingsOpen={isSettingsOpen}
        onCloseSettings={() => setIsSettingsOpen(false)}
      />
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
