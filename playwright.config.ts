import { defineConfig } from '@playwright/test';

// BASE_URL을 주면 이미 떠 있는 앱을 테스트하고, 주지 않으면 앱을 빌드해 GitHub Pages와 같은 규칙으로 띄운다.
// 테스트는 page.goto('mentors')처럼 상대 경로로 연다. 하위 경로가 남도록 주소를 /로 끝낸다.
const baseURL = process.env.BASE_URL ?? 'http://localhost:4173/mentor-app-new/';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npm run build && node scripts/serve-pages.mjs 4173',
        url: baseURL,
        // 다른 서버나 예전 빌드를 테스트하지 않도록 항상 새로 띄운다.
        reuseExistingServer: false,
      },
});
