/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';

/**
 * 빌드한 index.html을 404.html로도 내보낸다.
 * GitHub Pages는 없는 경로에 404.html을 주므로, /mentors/Mina를 새로고침하거나 바로 열어도 앱이 뜬다.
 */
function pagesFallback(): Plugin {
  return {
    name: 'pages-fallback',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') this.error('index.html이 빌드 결과에 없어 404.html을 만들 수 없다.');
      this.emitFile({ type: 'asset', fileName: '404.html', source: index.source });
    },
  };
}

// 인수 테스트는 개발 서버가 아니라 빌드 결과물로 돈다. (playwright.config.ts)
// 개발 서버는 base 밑의 모든 경로에 index.html을 준다. base 밖의 경로는 404다.
export default defineConfig({
  // GitHub Pages는 /저장소이름/ 밑에서 앱을 제공한다. 개발 서버도 배포와 같은 경로를 쓴다.
  base: '/mentor-app-new/',
  plugins: [pagesFallback()],
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
  // 단위 테스트는 tests/unit/ 밑에만 둔다. tests/e2e/는 Playwright가 읽는다.
  test: { include: ['tests/unit/**/*.test.ts'] },
});
