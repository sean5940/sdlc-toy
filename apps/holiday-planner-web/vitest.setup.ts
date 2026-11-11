import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// vitest globals 를 켜지 않아 Testing Library 의 자동 정리가 등록되지 않는다.
// 시험마다 렌더한 트리를 직접 떼어 다음 시험이 빈 document 에서 시작하게 한다.
afterEach(() => {
  cleanup();
});
