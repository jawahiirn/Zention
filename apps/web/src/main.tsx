import { Problem, startCore } from "@zention/core";
import "@zention/design/styles.css";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { registerSW } from "virtual:pwa-register";
import { modules } from "./modules.ts";
import { Shell } from "./shell.tsx";
import "./shell.css";

registerSW({ immediate: true });
const root = createRoot(document.getElementById("root")!);

startCore({ name: "zention", apiUrl: import.meta.env.VITE_API_URL ?? "http://localhost:5190", modules }).then(
  (core) => root.render(<BrowserRouter><Shell core={core} /></BrowserRouter>),
  (error) => {
    console.error(error);
    root.render(<Problem title="Zention could not open its storage on this device" detail={String(error)} retry={() => location.reload()} />);
  },
);
