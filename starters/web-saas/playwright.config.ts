import { defineConfig } from "@playwright/test"

const WEB = process.env.E2E_BASE_URL ?? "http://localhost:3001"
// localhost traffic must bypass any corporate/system proxy (browser and the servers' own health checks).
const noProxy = "localhost,127.0.0.1,::1"
process.env.NO_PROXY = noProxy
process.env.no_proxy = noProxy

export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: WEB, trace: "retain-on-failure", launchOptions: { args: [`--proxy-bypass-list=<-loopback>`] } },
  // Real backend (needs `docker compose up -d` in starters/ first) and the production build of the web app.
  // Email verification is switched off so the flow can sign up without reading Mailpit.
  webServer: [
    {
      command: "npm start",
      cwd: "../backend-api",
      url: "http://localhost:3000/health",
      env: { REQUIRE_EMAIL_VERIFICATION: "false" },
      reuseExistingServer: true,
      timeout: 60_000,
    },
    { command: "npm run build && npm run start", url: WEB, reuseExistingServer: true, timeout: 240_000 },
  ],
})
