import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  toyVentureGoR302BreakRange,
  toyVentureGoR302LeaveDates,
  toyVentureGoR302LeaveUsed,
  toyVentureGoR306CalculateButton,
  toyVentureGoR306LeaveDaysInput,
  toyVentureGoR306SelectedSchool,
} from '../../src/ui/uxKeys';
import { expectPresent, leakStrings, mountApp, school, text, today } from './acceptanceHelpers';

describe('학교별 안내 페이지 계산', () => {
  it('TC-toy-venture-go-r2-021 학교별 안내 페이지에서 계산하면 그 학교 결과가 나온다', async () => {
    const { container, user, api, store, navigated } = mountApp({
      initialPath: '/schools/7010001',
      guideSchool: school,
    });

    expect(text(expectPresent(container, toyVentureGoR306SelectedSchool))).toContain('예시초등학교');
    await user.type(expectPresent(container, toyVentureGoR306LeaveDaysInput), '2');
    await user.click(expectPresent(container, toyVentureGoR306CalculateButton));
    await waitFor(() => expect(currentPath()).toBe('/result'));

    expect(api.calls.fetchCalendar).toEqual([[school, today]]);
    expect(text(expectPresent(container, toyVentureGoR302BreakRange))).toBe('2027-05-01 ~ 2027-05-05, 5일');
    expect(text(expectPresent(container, toyVentureGoR302LeaveDates))).toBe('2027-05-03, 2027-05-04');
    expect(text(expectPresent(container, toyVentureGoR302LeaveUsed))).toBe('연차 2일 사용');
    const outside = [currentPath(), ...navigated.filter((path) => !path.startsWith('/schools/'))].join('\n');
    for (const leak of leakStrings) expect(outside).not.toContain(leak);
    expect(store.loadSchool()?.schoolCode).toBe('7010001');
  });
});
