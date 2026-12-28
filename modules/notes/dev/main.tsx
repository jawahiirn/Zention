import { runAlone } from "@zention/core";
import "@zention/design/styles.css";
import notes from "../src/index.ts";

void runAlone(notes, { apiUrl: import.meta.env.VITE_API_URL ?? "http://localhost:5190" });
