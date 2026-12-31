import { defineConfig } from "@playwright/test";
import { API, APP, DEVICE_ONLY, NOTES, ports } from "./tests/e2e/ports";

// Never reuse a server that is already running: it may be serving another checkout's code.
const reuseExistingServer = false;
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 3,
  timeout: 45_000,
  expect: { timeout: 12_000 },
  use: { channel: process.env.BROWSER_CHANNEL ?? "chrome", baseURL: APP, trace: "retain-on-failure" },
  webServer: [
    { command: "node tools/sync-server/server.mjs", env: { PORT: String(ports.sync) }, port: ports.sync, reuseExistingServer },
    { command: `pnpm --filter @zention/web exec vite build && pnpm --filter @zention/web exec vite preview --port ${ports.app} --strictPort --bypass-lock`, env: { VITE_API_URL: API, VITE_GOOGLE_CLIENT_ID: "" }, url: APP, timeout: 60_000, reuseExistingServer },
    { command: `pnpm --filter @zention/web exec vite build --outDir dist-device-only && pnpm --filter @zention/web exec vite preview --outDir dist-device-only --port ${ports.deviceOnly} --strictPort --bypass-lock`, env: { VITE_API_URL: "", VITE_GOOGLE_CLIENT_ID: "" }, url: DEVICE_ONLY, timeout: 60_000, reuseExistingServer },
    { command: `pnpm --filter @zention/module-notes exec vite --port ${ports.notes} --strictPort`, env: { VITE_API_URL: API }, url: NOTES, reuseExistingServer },
  ],
});
