import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentPath } from '../../../src/ui/MemoryPlannerApp';
import {
  toyVentureGoR302BreakRange,
  toyVentureGoR302ClosureItem,
  toyVentureGoR302PartialItem,
  toyVentureGoR306CalculateButton,
  toyVentureGoR306LeaveDaysInput,
  toyVentureGoR306SelectedSchool,
} from '../../../src/ui/uxKeys';
import { createFakeApi, expectPresent, leakStrings, mountApp, school, text, today } from './r3Helpers';

describe('학교별 안내 페이지 계산', () => {
  it('TC-toy-venture-go-r3-015 학교별 안내 페이지에서 계산하면 같은 결과가 나온다', async () => {
    const api = createFakeApi();
    const m = mountApp({ api, initialPath: '/schools/7010001', guideSchool: school });

    expect(text(expectPresent(m.container, toyVentureGoR306SelectedSchool))).toContain('예시초등학교');
    await m.user.type(expectPresent(m.container, toyVentureGoR306LeaveDaysInput), '2');
    await m.user.click(expectPresent(m.container, toyVentureGoR306CalculateButton));

    await waitFor(() => expect(currentPath()).toBe('/result'));
    expect(api.calls.fetchCalendar).toEqual([[school, today]]);
    expect(text(expectPresent(m.container, toyVentureGoR302BreakRange))).toBe('2027-05-01 ~ 2027-05-03, 3일');
    expect(text(expectPresent(m.container, toyVentureGoR302ClosureItem))).toBe('2027-05-03 재량휴업일');
    expect(text(expectPresent(m.container, toyVentureGoR302PartialItem))).toBe(
      '2027-05-04 학년 체험학습 휴업(1·2학년)',
    );

    const paths = [currentPath(), ...m.navigated.filter((path) => !path.startsWith('/schools/'))].join('\n');
    for (const leak of leakStrings) {
      expect(paths).not.toContain(leak);
    }
  });
});
