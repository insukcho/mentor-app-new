/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

// 포트를 playwright.config.ts의 baseURL(http://localhost:3000)과 맞춘다.
// 라우터가 없다. 개발 서버가 /mentors 같은 모든 경로에 index.html을 준다.
export default defineConfig(({ command }) => ({
  // GitHub Pages는 /저장소이름/ 밑에서 앱을 제공한다. 개발 서버는 / 를 그대로 쓴다.
  base: command === 'build' ? '/mentor-app-new/' : '/',
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
  // 단위 테스트는 tests/unit/ 밑에만 둔다. tests/e2e/는 Playwright가 읽는다.
  test: { include: ['tests/unit/**/*.test.ts'] },
}));
