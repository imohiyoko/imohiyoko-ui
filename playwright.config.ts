import { defineConfig, devices } from "@playwright/test";

// 見本（storybook-static）を相手に、アクセシビリティの自動検査とキーボードの操作を確かめる。
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI
    ? [["list"], ["junit", { outputFile: "test-results/junit.xml" }], ["json", { outputFile: "test-results/results.json" }]]
    : [["list"]],
  use: { baseURL: "http://127.0.0.1:6007", trace: "off", locale: "ja-JP" },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // 手元に別の版の Chromium しかないときは、その場所を PW_CHROMIUM_PATH で渡す。CI は Playwright の公式イメージを使う
        launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
      },
    },
  ],
  webServer: { command: "node scripts/serve.mjs", url: "http://127.0.0.1:6007/index.json", reuseExistingServer: !process.env.CI },
});
