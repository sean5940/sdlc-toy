import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeIntro } from './HomeIntro';

describe('HomeIntro', () => {
  it('처음 받는 HTML 의 본문 하한을 채우도록 소개 글이 공백을 뺀 150자 이상이다', () => {
    const { container } = render(<HomeIntro />);

    const text = (container.textContent ?? '').replace(/\s+/g, '');

    expect(text.length).toBeGreaterThanOrEqual(150);
  });
});
