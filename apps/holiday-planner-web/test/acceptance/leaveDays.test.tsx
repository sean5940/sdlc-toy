import { describe, expect, it } from 'vitest';
import { parseLeaveDays } from '../../src/core/validation';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  toyVentureGoR301CalculateButton,
  toyVentureGoR301LeaveDaysHint,
  toyVentureGoR301LeaveDaysInput,
} from '../../src/ui/uxKeys';
import { attempt, createFakeApi, el, expectPresent, mountApp, reenter, school, text } from './acceptanceHelpers';
import { waitFor } from '@testing-library/react';
import { createMemoryPlannerStore } from '../../src/storage/plannerStore';

describe('연차 일수 입력', () => {
  it('TC-toy-venture-go-r2-005 0~25 정수가 아닌 연차 일수는 계산하지 않는다', async () => {
    const store = createMemoryPlannerStore();
    store.saveSchool(school);
    const api = createFakeApi();
    const first = mountApp({ api, store, initialPath: '/' });

    const input = expectPresent(first.container, toyVentureGoR301LeaveDaysInput);
    const button = expectPresent(first.container, toyVentureGoR301CalculateButton);
    for (const invalid of ['-1', '26', '2.5']) {
      await first.user.clear(input);
      await first.user.type(input, invalid);
      await first.user.click(button);
      expect(currentPath(), `${invalid} 입력 뒤 경로`).toBe('/');
      expect(api.calls.fetchCalendar, `${invalid} 입력 뒤 달력 요청`).toHaveLength(0);
      expect(text(el(first.container, toyVentureGoR301LeaveDaysHint)), `${invalid} 힌트`).toBe(
        '0~25 사이 정수로 넣어 주세요',
      );
    }

    await first.user.clear(input);
    await first.user.type(input, '0');
    await first.user.click(button);
    await waitFor(() => expect(currentPath()).toBe('/result'));

    const second = reenter(first, { api: createFakeApi(), initialPath: '/' });
    const secondInput = expectPresent(second.container, toyVentureGoR301LeaveDaysInput);
    const secondButton = expectPresent(second.container, toyVentureGoR301CalculateButton);
    await second.user.type(secondInput, '25');
    await second.user.click(secondButton);
    await waitFor(() => expect(currentPath()).toBe('/result'));

    expect([
      attempt(() => parseLeaveDays('-1')),
      attempt(() => parseLeaveDays('26')),
      attempt(() => parseLeaveDays('2.5')),
      attempt(() => parseLeaveDays('')),
      attempt(() => parseLeaveDays('0')),
      attempt(() => parseLeaveDays(' 25 ')),
    ]).toEqual([null, null, null, null, 0, 25]);
  });
});
