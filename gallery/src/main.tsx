import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { App } from "./App";
import { upgradeLegacyHash } from "./lib/state";
import { initTracking } from "./lib/track";

// Old #/ share links become real paths before the first render.
upgradeLegacyHash();
initTracking();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
