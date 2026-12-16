import { defineConfig, devices } from "@playwright/test"

// Port 3000 belongs to the Express backend (sota-backend), so the web app runs on 3001.
const WEB_PORT = 3001
const LOCAL_URL = `http://localhost:${WEB_PORT}`

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? LOCAL_URL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "Mobile Safari", use: { ...devices["iPhone 14"] } },
  ],
  webServer: process.env.CI
    ? undefined
    : {
        command: `npx next dev -p ${WEB_PORT}`,
        url: LOCAL_URL,
        reuseExistingServer: true,
      },
})
