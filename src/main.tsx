import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import TitleBar from "./titlebar";

function Root(){
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <>
      <TitleBar onToggleSettings={() => setIsSettingsOpen((prev) => !prev)} />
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
