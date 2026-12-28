import { defineConfig } from "@playwright/test";

const reuseExistingServer = !process.env.CI;
const api = "http://localhost:5290";
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 3,
  timeout: 45_000,
  expect: { timeout: 12_000 },
  use: { channel: process.env.BROWSER_CHANNEL ?? "chrome", baseURL: "http://localhost:5280", trace: "retain-on-failure" },
  webServer: [
    { command: "node tools/sync-server/server.mjs", env: { PORT: "5290" }, port: 5290, reuseExistingServer },
    { command: "pnpm --filter @zention/web exec vite build && pnpm --filter @zention/web exec vite preview --port 5280 --strictPort --bypass-lock", env: { VITE_API_URL: api }, url: "http://localhost:5280", timeout: 60_000, reuseExistingServer },
    { command: "pnpm --filter @zention/web exec vite build --outDir dist-device-only && pnpm --filter @zention/web exec vite preview --outDir dist-device-only --port 5282 --strictPort --bypass-lock", env: { VITE_API_URL: "" }, url: "http://localhost:5282", timeout: 60_000, reuseExistingServer },
    { command: "pnpm --filter @zention/module-notes exec vite --port 5281 --strictPort", env: { VITE_API_URL: api }, url: "http://localhost:5281", reuseExistingServer },
  ],
});
