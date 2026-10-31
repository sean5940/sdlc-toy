import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // tsconfig.json 의 jsx: react-jsx 와 같게 둔다.
  esbuild: { jsx: 'automatic' },
  resolve: {
    // tsconfig.json 의 paths `@/*` -> `./*` 와 같은 별칭이다.
    alias: { '@': fileURLToPath(new URL('./', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'test/**/*.test.{ts,tsx}'],
    // acceptance 디렉토리는 여기서 빼지 않는다. 필수 체크와 로컬 게이트가
    // 명령 인자 `--exclude '**/acceptance/**'` 로 뺀다(CIC-0008).
    exclude: ['e2e/**', 'node_modules/**', '.next/**', 'out/**'],
    setupFiles: ['./vitest.setup.ts'],
    // 인수 테스트를 뺀 시험이 아직 없어도 CIC-0008 이 green 이어야 한다.
    passWithNoTests: true,
  },
});
