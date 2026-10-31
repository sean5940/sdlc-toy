import { describe, expect, it } from 'vitest';
import { isSearchableQuery, minSearchLength, normalizeSearchQuery } from '../../src/core/validation';
import {
  toyVentureGoR201SchoolPickButton,
  toyVentureGoR201SchoolResultList,
  toyVentureGoR201SchoolSearchButton,
  toyVentureGoR201SchoolSearchInput,
  toyVentureGoR201SearchEmpty,
  toyVentureGoR201SearchHint,
  toyVentureGoR201SelectedSchoolLabel,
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

    const input = expectPresent(container, toyVentureGoR201SchoolSearchInput) as HTMLInputElement;
    const button = expectPresent(container, toyVentureGoR201SchoolSearchButton);
    await user.type(input, '한빛 초등학교');
    await user.click(button);
    const list = expectPresent(container, toyVentureGoR201SchoolResultList);
    const firstLines = Array.from(list.querySelectorAll('li')).map((li) => text(li));
    const firstPickCount = all(container, toyVentureGoR201SchoolPickButton).length;
    const valueAfterFirst = input.value;

    await user.clear(input);
    await user.type(input, '한빛초등학교');
    await user.click(button);
    const secondList = expectPresent(container, toyVentureGoR201SchoolResultList);
    const secondLines = Array.from(secondList.querySelectorAll('li')).map((li) => text(li));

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

    const input = expectPresent(container, toyVentureGoR201SchoolSearchInput);
    const button = expectPresent(container, toyVentureGoR201SchoolSearchButton);
    await user.type(input, ' 한 ');
    await user.click(button);

    expect(text(el(container, toyVentureGoR201SearchHint))).toBe('두 글자 이상 넣어 주세요');
    expect(api.calls.searchSchools).toHaveLength(0);
    expect(el(container, toyVentureGoR201SchoolResultList)).toBeNull();
    expect(attempt(() => isSearchableQuery(' 한 '))).toBe(false);
    expect(attempt(() => isSearchableQuery('한 빛'))).toBe(true);
    expect(minSearchLength).toBe(2);
  });

  it('TC-toy-venture-go-r2-003 맞는 학교가 없으면 빈 결과 안내가 보인다', async () => {
    const api = createFakeApi({ searchSchools: async () => [] });
    const { container, user } = mountApp({ api });

    const input = expectPresent(container, toyVentureGoR201SchoolSearchInput);
    const button = expectPresent(container, toyVentureGoR201SchoolSearchButton);
    await user.type(input, '없는학교');
    await user.click(button);

    expect(text(el(container, toyVentureGoR201SearchEmpty))).toBe(
      '찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요',
    );
    expect(all(container, toyVentureGoR201SchoolPickButton)).toHaveLength(0);
  });

  it('TC-toy-venture-go-r2-004 다시 들어오면 고른 학교가 골라져 있다', async () => {
    const api = createFakeApi({ searchSchools: async () => [school] });
    const first = mountApp({ api });

    const input = expectPresent(first.container, toyVentureGoR201SchoolSearchInput);
    const button = expectPresent(first.container, toyVentureGoR201SchoolSearchButton);
    await first.user.type(input, '예시');
    await first.user.click(button);
    const pick = expectPresent(first.container, toyVentureGoR201SchoolPickButton);
    await first.user.click(pick);

    const second = reenter(first, { api: createFakeApi() });

    expect(text(el(second.container, toyVentureGoR201SelectedSchoolLabel))).toContain('예시초등학교');
    expect(second.api.calls.searchSchools).toHaveLength(0);
    expect(second.store.loadSchool()?.schoolCode).toBe('7010001');
  });
});
