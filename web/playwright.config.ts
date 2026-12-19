import { defineConfig, devices } from "@playwright/test"
import { AUTH_STATE_PATH } from "./e2e/global-setup"

// Port 3000 belongs to the Express backend (sota-backend), so the web app runs on 3001.
const WEB_PORT = 3001
const LOCAL_URL = `http://localhost:${WEB_PORT}`

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? (process.env.CI ? "http://localhost:3000" : LOCAL_URL),
    // trace chỉ bật cho smoke tests (non-auth) — auth spec tự tắt riêng
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: "**/auth.spec.ts",
    },
    {
      name: "chromium-auth",
      use: {
        ...devices["Desktop Chrome"],
        storageState: AUTH_STATE_PATH,
        trace: "off", // credentials trong storageState — không record
      },
      testMatch: "**/auth.spec.ts",
    },
    { name: "Mobile Safari", use: { ...devices["iPhone 14"] } },
  ],
  webServer: {
    command: process.env.CI ? "npm run start" : `npx next dev -p ${WEB_PORT}`,
    url: process.env.CI ? "http://localhost:3000" : LOCAL_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
