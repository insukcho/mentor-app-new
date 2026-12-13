import { defineConfig } from 'vite';

// 포트를 playwright.config.ts의 baseURL(http://localhost:3000)과 맞춘다.
// 라우터가 없다. 개발 서버가 /mentors 같은 모든 경로에 index.html을 준다.
export default defineConfig({
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
});
