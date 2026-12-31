import { createAccount, openServer, Problem, startCore } from "@zention/core";
import "@zention/design/styles.css";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { registerSW } from "virtual:pwa-register";
import { modules } from "./modules.ts";
import { Shell } from "./shell.tsx";

registerSW({ immediate: true });
const root = createRoot(document.getElementById("root")!);

// A build with no API address keeps everything on the device. It must never fall back to localhost.
const apiUrl: string | null = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5190" : null);

// Sign-in is out of sight until this is set. See .env.example.
const clientId: string | undefined = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const signIn = clientId ? { clientId, account: createAccount({ name: "zention", apiUrl: "/api" }) } : null;

const server = apiUrl === null ? null : openServer(apiUrl);

startCore({ name: "zention", server, modules }).then(
  (core) => root.render(<BrowserRouter><Shell core={core} signIn={signIn} /></BrowserRouter>),
  (error) => {
    console.error(error);
    root.render(<Problem title="Zention could not open its storage on this device" detail={String(error)} retry={() => location.reload()} />);
  },
);
