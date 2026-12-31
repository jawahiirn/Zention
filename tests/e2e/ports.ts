import { createHash } from "node:crypto";

// Each checkout gets ten ports of its own, between 20000 and 29999, chosen from its folder.
// So two worktrees can run the browser tests at the same time.
const first = 20000 + (createHash("sha256").update(import.meta.dirname).digest().readUInt16BE() % 1000) * 10;

export const ports = { app: first, notes: first + 1, deviceOnly: first + 2, sync: first + 3 };

const url = (port: number) => `http://localhost:${port}`;
export const APP = url(ports.app);
export const NOTES = url(ports.notes);
export const DEVICE_ONLY = url(ports.deviceOnly);
export const API = url(ports.sync);
