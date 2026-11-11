import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { isSearchableQuery, minSearchLength, normalizeSearchQuery } from '../../src/core/validation';
import {
  toyVentureGoR301SchoolPickButton,
  toyVentureGoR301SchoolResultList,
  toyVentureGoR301SchoolSearchButton,
  toyVentureGoR301SchoolSearchInput,
  toyVentureGoR301SearchEmpty,
  toyVentureGoR301SearchHint,
  toyVentureGoR301SelectedSchoolLabel,
} from '../../src/ui/uxKeys';
import type { School } from '../../src/core/school';
import {
  all,
  attempt,
  createFakeApi,
  el,
  expectPresent,
  mountApp,
  reenter,
  school,
  text,
} from './acceptanceHelpers';

const hanbitSeoul: School = {
  schoolCode: '7010101',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '한빛초등학교',
  level: 'elementary',
};
const hanbitBusan: School = {
  schoolCode: '7150101',
  officeCode: 'C10',
  officeName: '부산광역시교육청',
  name: '한빛초등학교',
  level: 'elementary',
};

describe('학교 검색', () => {
  it('TC-toy-venture-go-r2-001 띄어 쓴 학교 이름과 붙여 쓴 학교 이름이 같은 목록을 낸다', async () => {
    const api = createFakeApi({
      searchSchools: async (q) => (q === '한빛초등학교' ? [hanbitSeoul, hanbitBusan] : []),
    });
    const { container, user } = mountApp({ api });

    const input = expectPresent(container, toyVentureGoR301SchoolSearchInput) as HTMLInputElement;
    const button = expectPresent(container, toyVentureGoR301SchoolSearchButton);
    await user.type(input, '한빛 초등학교');
    await user.click(button);
    // 목록 줄은 목록 요소의 직계 자식으로 센다. 줄 단위 Key 가 없어 태그(li 등)를 가정하지 않는다.
    await waitFor(() => expect(all(container, toyVentureGoR301SchoolPickButton)).toHaveLength(2));
    const list = expectPresent(container, toyVentureGoR301SchoolResultList);
    const firstLines = Array.from(list.children).map((row) => text(row as HTMLElement));
    const firstPickCount = all(container, toyVentureGoR301SchoolPickButton).length;
    const valueAfterFirst = input.value;

    await user.clear(input);
    await user.type(input, '한빛초등학교');
    await user.click(button);
    // 두 번째 응답이 반영된 뒤에 읽어야 첫 목록이 그대로 남은 것과 구별된다.
    await waitFor(() => expect(api.calls.searchSchools).toHaveLength(2));
    await waitFor(() => expect(all(container, toyVentureGoR301SchoolPickButton)).toHaveLength(2));
    const secondList = expectPresent(container, toyVentureGoR301SchoolResultList);
    const secondLines = Array.from(secondList.children).map((row) => text(row as HTMLElement));

    expect(api.calls.searchSchools).toEqual(['한빛초등학교', '한빛초등학교']);
    expect(valueAfterFirst).toBe('한빛 초등학교');
    expect(firstLines).toHaveLength(2);
    expect(secondLines).toHaveLength(2);
    for (const [index, name] of [
      [0, '서울특별시교육청'],
      [1, '부산광역시교육청'],
    ] as const) {
      expect(firstLines[index]).toContain('한빛초등학교');
      expect(firstLines[index]).toContain(name);
      expect(firstLines[index]).toContain('초등학교');
    }
    expect(secondLines).toEqual(firstLines);
    expect(firstPickCount).toBe(2);
    expect(attempt(() => normalizeSearchQuery(' 한빛 초등학교 '))).toEqual('한빛초등학교');
  });

  it('TC-toy-venture-go-r2-002 공백을 빼면 한 글자인 검색어로는 요청하지 않는다', async () => {
    const api = createFakeApi();
    const { container, user } = mountApp({ api });

    const input = expectPresent(container, toyVentureGoR301SchoolSearchInput);
    const button = expectPresent(container, toyVentureGoR301SchoolSearchButton);
    await user.type(input, ' 한 ');
    await user.click(button);

    expect(text(el(container, toyVentureGoR301SearchHint))).toBe('두 글자 이상 넣어 주세요');
    expect(api.calls.searchSchools).toHaveLength(0);
    expect(el(container, toyVentureGoR301SchoolResultList)).toBeNull();
    expect(attempt(() => isSearchableQuery(' 한 '))).toBe(false);
    expect(attempt(() => isSearchableQuery('한 빛'))).toBe(true);
    expect(minSearchLength).toBe(2);
  });

  it('TC-toy-venture-go-r2-003 맞는 학교가 없으면 빈 결과 안내가 보인다', async () => {
    const api = createFakeApi({ searchSchools: async () => [] });
    const { container, user } = mountApp({ api });

    const input = expectPresent(container, toyVentureGoR301SchoolSearchInput);
    const button = expectPresent(container, toyVentureGoR301SchoolSearchButton);
    await user.type(input, '없는학교');
    await user.click(button);
    await waitFor(() => expect(el(container, toyVentureGoR301SearchEmpty)).not.toBeNull());

    expect(text(el(container, toyVentureGoR301SearchEmpty))).toBe(
      '찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요',
    );
    expect(all(container, toyVentureGoR301SchoolPickButton)).toHaveLength(0);
  });

  it('TC-toy-venture-go-r2-004 다시 들어오면 고른 학교가 골라져 있다', async () => {
    const api = createFakeApi({ searchSchools: async () => [school] });
    const first = mountApp({ api });

    const input = expectPresent(first.container, toyVentureGoR301SchoolSearchInput);
    const button = expectPresent(first.container, toyVentureGoR301SchoolSearchButton);
    await first.user.type(input, '예시');
    await first.user.click(button);
    await waitFor(() =>
      expect(el(first.container, toyVentureGoR301SchoolPickButton)).not.toBeNull(),
    );
    const pick = expectPresent(first.container, toyVentureGoR301SchoolPickButton);
    await first.user.click(pick);

    const second = reenter(first, { api: createFakeApi() });

    expect(text(el(second.container, toyVentureGoR301SelectedSchoolLabel))).toContain('예시초등학교');
    expect(second.api.calls.searchSchools).toHaveLength(0);
    expect(second.store.loadSchool()?.schoolCode).toBe('7010001');
  });
});
