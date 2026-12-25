import "./styles/titlebar.css";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useSettingsStore } from "./stores/useSettingsStore";


const appWindow = getCurrentWindow();
interface TitleBarProps{
  onToggleSettings: () => void;
}

function TitleBar({ onToggleSettings}: TitleBarProps) {
  const browser = useSettingsStore((s) => s.browser);
  const isUnlocked = browser !== "none" && browser !== "" && ["firefox", "librewolf", "zen"].includes(browser);
  const isUncertain = browser !== "none" && browser !== "" && !["firefox", "librewolf", "zen"].includes(browser);

  return (
    <div className="titlebar" data-tauri-drag-region>
        <div className="left-titlebar">
          <div className="titlebar-title" data-tauri-drag-region>FeedPull</div>
          <div className={`age-restriction ${isUnlocked ? "unlocked" : isUncertain ? "uncertain" : ""}`} data-tauri-drag-region>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-label="Age restriction"
            >
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Age-restriction
          </div>
        </div>
        <div className="titlebar-controls">
            <button id="titlebar-settings" className="titlebar-button" onClick={onToggleSettings}>⚙</button>
            <button id="titlebar-minimize" className="titlebar-button" onClick={() => appWindow.minimize()}>−</button>
            <button id="titlebar-maximize" className="titlebar-button" onClick={() => appWindow.toggleMaximize()}>□</button>
            <button id="titlebar-close" className="titlebar-button close" onClick={() => appWindow.close()}>×</button>
        </div>
    </div>
  );
}

export default TitleBar;