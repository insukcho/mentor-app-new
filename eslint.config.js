import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

// 타입 정보를 쓰는 규칙까지 켠다. Playwright 테스트에서 빠뜨린 await를 잡으려는 것이다.
export default defineConfig({
  files: ['src/**/*.ts', 'tests/**/*.ts'],
  extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
  languageOptions: {
    parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
  },
});
