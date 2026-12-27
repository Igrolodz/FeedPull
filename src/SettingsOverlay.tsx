import { useEffect } from "react";
import "./styles/settings.css";
import { categoryClick, saveSetting } from "./scripts/settings";
import { load } from "@tauri-apps/plugin-store";
import { useSettingsStore } from "./stores/useSettingsStore";

interface SettingsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsOverlay({ isOpen, onClose }: SettingsOverlayProps) {
    const browser = useSettingsStore((s) => s.browser);
    const setSetting = useSettingsStore((s) => s.setSetting);


    useEffect(() => {
        const firstCategory = document.querySelector(".settings-category");
        if(firstCategory) categoryClick(firstCategory.id);
    }, [isOpen, onClose])

    useEffect(() =>{
        (async () =>{
            const store = await load('settings.json', {autoSave: true});
            const browserSetting = await store.get<string>('browser');
            console.log(`Loaded browser setting: ${browserSetting}`);
            if(browserSetting)
            {
                console.log(`Setting browser to: ${browserSetting}`);
                const select = document.getElementById("browser-select") as HTMLSelectElement | null;
                if(select) select.value = browserSetting;
            }
        })();
    }, []);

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
                        <div className="settings-category" id="download" onClick={() =>categoryClick("download")}>
                            <h3>Download</h3>
                        </div>
                        <div className="settings-category" id="category3" onClick={() =>categoryClick("category3")}>
                            <h3>Category 3</h3>
                        </div>
                        <div className="settings-category" id="about" onClick={() =>categoryClick("about")}>
                            <h3>About</h3>
                        </div>
                    </aside>
                    <main className="settings-panel">
                        <section id="cookies-panel" className="panel-content">
                            <div className="setting-field">
                                <div className="setting">
                                    <label htmlFor="browser-select" className="setting-name">Select browser</label>
                                    <select id="browser-select" className="setting-select" value={browser} onChange={(e) => {setSetting('browser', e.target.value); (async () => {await saveSetting('browser', e.target.value);})()}}>
                                        <option value="none">None</option>
                                        <option value="chrome">Chrome</option>
                                        <option value="firefox">Firefox</option>
                                        <option value="edge">Edge</option>
                                        <option value="opera">Opera</option>
                                        <option value="brave">Brave</option>
                                        <option value="vivaldi">Vivaldi</option>
                                        <option value="whale">Whale</option>
                                        <option value="zen">Zen</option>
                                        <option value="librewolf">LibreWolf</option>
                                    </select>
                                </div>
                                <p className="setting-description">Select your primary browser. It will be used to get cookies from it and lift age restrictions.<br/><br/>NOTE: Firefox is recommended, Chromium browsers may throw a tantrum.</p>
                            </div>
                        </section>
                        <section id="download-panel" className="panel-content">
                            <p>Work in progress...</p>
                        </section>
                        <section id="category3-panel" className="panel-content">
                            <p>Work in progress...</p>
                        </section>
                        <section id="about-panel" className="panel-content">
                            <div className="about-page">
                                <div className="about-content">
                                    <h2>Version: 1.0.0</h2>
                                    <p>App made from editor to editors, meant to make your life just a tiny bit easier with faster downloads and Premiere Pro ready videos.</p>
                                    <p>If you have any issues, report them on Github page <a href="https://github.com/Igrolodz/FeedPull/issues" target="_blank" rel="noopener noreferrer">here</a>.<br/><span className="setting-description">Or ping me to death on Discord(pleasedontkillme)</span></p>
                                    <p><br/>Thank you for downloading and using my app!</p>
                                    <p className="setting-description">Made with 🫧 by Iggy The Axolotl</p>
                                </div>
                                <div className="about-footer">
                                    <div className="socials">
                                        <button id="patreon" onClick={() => openLink("https://www.patreon.com/cw/IggyTheAxolotl")}>
                                            <img src="src\assets\patreon_logo.png" alt="Patreon Logo" />
                                            Follow on Patreon
                                        </button>
                                        <button id="tiktok" onClick={() => openLink("https://www.tiktok.com/@iggytheaxolotl")}>
                                            <img src="src\assets\tiktok_logo.png" alt="TikTok Logo" />
                                            Follow on TikTok
                                        </button>
                                    </div>
                                    <p className="setting-description">© 2026 Axolotl Industries. All rights reserved.</p>
                                </div>
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        </div>
    )
}