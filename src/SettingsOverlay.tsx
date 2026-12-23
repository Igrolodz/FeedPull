import { useEffect } from "react";
import "./styles/settings.css";
import { categoryClick } from "./scripts/settings";

interface SettingsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsOverlay({ isOpen, onClose }: SettingsOverlayProps) {
    useEffect(() => {

        const firstCategory = document.querySelector(".settings-category");
        if(firstCategory) categoryClick(firstCategory.id);
    }, [isOpen, onClose])


    return(
        <div className={`overlay ${isOpen ? "open" : ""}`}>
            <div className="settings-container">
                <nav className="settings-navigation">
                    <h2>Settings</h2>
                    <button onClick={onClose}>X</button>
                </nav>
                <div className="settings-content">
                    <aside className="settings-categories">
                        <div className="settings-category" id="cookies" onClick={() =>categoryClick("cookies")}>
                            <h3>Cookies</h3>
                        </div>
                        <div className="settings-category" id="category2" onClick={() =>categoryClick("category2")}>
                            <h3>Category 2</h3>
                        </div>
                        <div className="settings-category" id="category3" onClick={() =>categoryClick("category3")}>
                            <h3>Category 3</h3>
                        </div>
                        <div className="settings-category" id="category4" onClick={() =>categoryClick("category4")}>
                            <h3>Category 4</h3>
                        </div>
                    </aside>
                    <main className="settings-panel">
                        <section id="cookies-panel" className="panel-content">
                            <div className="setting-field">
                                <div className="setting">
                                    <label htmlFor="browser-select" className="setting-name">Select browser</label>
                                    <select id="browser-select" className="setting-select">
                                        <option value="none">None</option>
                                        <option value="chrome">Chrome</option>
                                        <option value="firefox">Firefox</option>
                                        <option value="edge">Edge</option>
                                        <option value="safari">Safari</option>
                                        <option value="opera">Opera</option>
                                        <option value="brave">Brave</option>
                                        <option value="vivaldi">Vivaldi</option>
                                        <option value="whale">Whale</option>
                                        <option value="chromium">Chromium</option>
                                    </select>
                                </div>
                                <p className="setting-description">Select your primary browser. It will be used to get cookies from it and lift age restrictions.</p>
                            </div>
                        </section>
                        <section id="category2-panel" className="panel-content">
                            <p>Work in progress...</p>
                        </section>
                        <section id="category3-panel" className="panel-content">
                            <p>Work in progress...</p>
                        </section>
                        <section id="category4-panel" className="panel-content">
                            <p>Work in progress...</p>
                        </section>
                    </main>
                </div>
            </div>
        </div>
    )
}