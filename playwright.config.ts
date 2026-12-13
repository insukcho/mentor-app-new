import { defineConfig } from '@playwright/test';

// 앱이 아직 없다. 앱을 만들면 webServer로 개발 서버를 띄우도록 바꾼다.
export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
  },
});
