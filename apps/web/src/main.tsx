import { createSession, dataName, followSession, moveNotes, openServer, Problem, savedPlace, signedServer, startCore } from "@zention/core";
import { applyLook, loadLook } from "@zention/design";
import "@zention/design/styles.css";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { registerSW } from "virtual:pwa-register";
import { modules } from "./modules.ts";
import { Shell } from "./shell.tsx";
import { UpdateNotice } from "./update-notice.tsx";

// Before anything is drawn, so the chosen colours are there from the first moment.
applyLook(loadLook());
// On its own, so that it is offered even when the app cannot start: the new version may be the cure.
createRoot(document.body.appendChild(document.createElement("div"))).render(<UpdateNotice register={registerSW} />);
const root = createRoot(document.getElementById("root")!);

// A build with no API address keeps everything on the device. It must never fall back to localhost.
const apiUrl: string | null = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5190" : null);

// Sign-in is out of sight until this is set. See .env.example.
const clientId: string | undefined = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const signIn = clientId ? { clientId, session: createSession({ name: "zention", apiUrl: "/api" }) } : null;

// With a server and sign-in, each person has a workspace, and only it is synced, while they are
// signed in. With a server alone, which is development and tests, everything is.
const synced = apiUrl !== null && signIn ? signIn.session : null;
const userId = synced?.user()?.id ?? null;
const place = synced ? savedPlace("zention") : null;
if (synced) followSession({ name: "zention", account: synced, started: { place, userId }, prepare: (to) => moveNotes("zention", dataName("zention", to)), restart: () => location.reload() });

// Page text connects to the API itself, since Netlify does not forward live connections.
const textUrl: string = import.meta.env.VITE_TEXT_URL || "ws://localhost:3000/v1/text";
const server = apiUrl === null ? null
  : !synced ? openServer(apiUrl)
  : place && place.userId === userId ? signedServer(synced, place.workspaceId, textUrl) : null;

startCore({ name: dataName("zention", place), server, modules: modules(signIn) }).then(
  (core) => root.render(<BrowserRouter><Shell core={core} /></BrowserRouter>),
  (error) => {
    console.error(error);
    root.render(<Problem title="Zention could not open its storage on this device" detail={String(error)} retry={() => location.reload()} />);
  },
);
