import { defineConfig } from '@playwright/test';

// BASE_URL을 주면 이미 떠 있는 앱을 테스트하고, 주지 않으면 Vite 개발 서버를 띄운다.
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npm run dev',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
});
