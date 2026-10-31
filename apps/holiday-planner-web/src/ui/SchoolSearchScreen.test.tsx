import { StrictMode } from 'react';
import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ConsentGatedAnalytics, RecordingTransport } from '../analytics/consentAnalytics';
import { PlannerOffline, PlannerServerError } from '../api/plannerApi';
import type { PlannerApi } from '../api/plannerApi';
import type { School } from '../core/school';
import { createMemoryPlannerStore } from '../storage/plannerStore';
import { PlannerProvider } from './PlannerProvider';
import { SchoolSearchScreen } from './screens';
import {
  byUxKey,
  toyVentureGoR201CalculateButton,
  toyVentureGoR201LeaveDaysHint,
  toyVentureGoR201LeaveDaysInput,
  toyVentureGoR201RequestError,
  toyVentureGoR201RetryButton,
  toyVentureGoR201SchoolPickButton,
  toyVentureGoR201SchoolResultList,
  toyVentureGoR201SchoolSearchButton,
  toyVentureGoR201SchoolSearchInput,
  toyVentureGoR201SearchHint,
  toyVentureGoR201SelectedSchoolLabel,
} from './uxKeys';

const example: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};
const other: School = {
  schoolCode: '7010002',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시중학교',
  level: 'middle',
};

function mount(
  options: {
    searchSchools?: PlannerApi['searchSchools'];
    fetchCalendar?: PlannerApi['fetchCalendar'];
    saved?: School;
    strict?: boolean;
  } = {},
) {
  const searched: string[] = [];
  const calendarCalls: Array<[string, string]> = [];
  const api: PlannerApi = {
    searchSchools: (q) => {
      searched.push(q);
      return options.searchSchools ? options.searchSchools(q) : Promise.resolve([]);
    },
    lookupSchool: async () => null,
    fetchCalendar: (school, today) => {
      calendarCalls.push([school.schoolCode, today]);
      if (!options.fetchCalendar) throw new Error('이 시험에서는 달력을 받지 않는다');
      return options.fetchCalendar(school, today);
    },
    preregister: async () => {},
    submitReport: async () => {},
  };
  const store = createMemoryPlannerStore();
  store.saveConsent('granted');
  if (options.saved) store.saveSchool(options.saved);
  const transport = new RecordingTransport();
  const analytics = new ConsentGatedAnalytics({ store, createTransport: () => transport });
  const tree = (
    <PlannerProvider
      api={api}
      store={store}
      analytics={analytics}
      navigator={{ push: () => {}, replace: () => {} }}
      today="2027-05-01"
    >
      <SchoolSearchScreen />
    </PlannerProvider>
  );
  const root = options.strict ? <StrictMode>{tree}</StrictMode> : tree;
  const view = render(root);
  const user = userEvent.setup();
  const one = (key: string) => view.container.querySelector<HTMLElement>(byUxKey(key));
  const input = () => one(toyVentureGoR201SchoolSearchInput) as HTMLInputElement;
  const searchButton = () => one(toyVentureGoR201SchoolSearchButton) as HTMLButtonElement;
  const rowTexts = () =>
    Array.from(one(toyVentureGoR201SchoolResultList)?.children ?? []).map((row) => row.textContent ?? '');
  const leaveInput = () => one(toyVentureGoR201LeaveDaysInput) as HTMLInputElement;
  const calculateButton = () => one(toyVentureGoR201CalculateButton) as HTMLButtonElement;
  return {
    searched,
    calendarCalls,
    transport,
    user,
    one,
    input,
    searchButton,
    leaveInput,
    calculateButton,
    rowTexts,
    rerender: () => view.rerender(root),
  };
}

describe('학교 검색 화면', () => {
  it('공백을 빼면 한 글자인 검색어로 찾으면 요청 없이 도움말이 굵은 경고 글씨가 된다', async () => {
    const screen = mount();

    await screen.user.type(screen.input(), ' 한 ');
    await screen.user.click(screen.searchButton());

    expect(screen.searched).toHaveLength(0);
    expect(screen.one(toyVentureGoR201SearchHint)?.className).toContain('font-bold');
  });

  it('공백을 빼면 두 글자인 검색어로 찾으면 공백 없는 검색어로 한 번 요청한다', async () => {
    const screen = mount();

    await screen.user.type(screen.input(), ' 한 빛 ');
    await screen.user.click(screen.searchButton());

    expect(screen.searched).toEqual(['한빛']);
    expect(screen.one(toyVentureGoR201SearchHint)?.className).not.toContain('font-bold');
  });

  it('검색이 서버 오류로 실패하면 잠시 후 다시 시도하라는 문구가 보인다', async () => {
    const screen = mount({ searchSchools: () => Promise.reject(new PlannerServerError(500)) });

    await screen.user.type(screen.input(), '예시');
    await screen.user.click(screen.searchButton());

    await waitFor(() => expect(screen.one(toyVentureGoR201RequestError)).not.toBeNull());
    expect(screen.one(toyVentureGoR201RequestError)?.textContent).toBe('잠시 후 다시 시도해 주세요');
  });

  it('검색이 끊김으로 실패하면 연결이 끊겼다는 문구가 보인다', async () => {
    const screen = mount({ searchSchools: () => Promise.reject(new PlannerOffline()) });

    await screen.user.type(screen.input(), '예시');
    await screen.user.click(screen.searchButton());

    await waitFor(() => expect(screen.one(toyVentureGoR201RequestError)).not.toBeNull());
    expect(screen.one(toyVentureGoR201RequestError)?.textContent).toBe('연결이 끊겼어요');
  });

  it('실패한 뒤 검색 칸을 고치고 다시 시도를 누르면 직전에 보낸 검색어로 다시 요청한다', async () => {
    let attempts = 0;
    const screen = mount({
      searchSchools: () => {
        attempts += 1;
        return attempts === 1 ? Promise.reject(new PlannerServerError(500)) : Promise.resolve([example]);
      },
    });

    await screen.user.type(screen.input(), '예 시');
    await screen.user.click(screen.searchButton());
    await waitFor(() => expect(screen.one(toyVentureGoR201RetryButton)).not.toBeNull());
    await screen.user.type(screen.input(), '바뀐말');
    await screen.user.click(screen.one(toyVentureGoR201RetryButton) as HTMLElement);

    await waitFor(() => expect(screen.rowTexts()).toHaveLength(1));
    expect(screen.searched).toEqual(['예시', '예시']);
    expect(screen.one(toyVentureGoR201RequestError)).toBeNull();
  });

  it('검색 중에 학교 찾기를 한 번 더 누르면 요청은 한 번만 나간다', async () => {
    let finish: (schools: School[]) => void = () => {};
    const screen = mount({ searchSchools: () => new Promise<School[]>((resolve) => (finish = resolve)) });

    await screen.user.type(screen.input(), '예시');
    await screen.user.click(screen.searchButton());
    await screen.user.click(screen.searchButton());
    const duringSearch = { disabled: screen.searchButton().disabled, label: screen.searchButton().textContent };
    finish([example]);

    await waitFor(() => expect(screen.searchButton().disabled).toBe(false));
    expect(screen.searched).toHaveLength(1);
    expect(duringSearch).toEqual({ disabled: true, label: '찾는 중' });
  });

  it('고른 학교가 검색 결과에 없으면 고른 학교가 첫 줄이고 결과가 그 아래에 이어진다', async () => {
    const screen = mount({ saved: other, searchSchools: () => Promise.resolve([example]) });

    await screen.user.type(screen.input(), '예시');
    await screen.user.click(screen.searchButton());

    await waitFor(() => expect(screen.rowTexts()).toHaveLength(2));
    expect(screen.rowTexts()[0]).toContain('예시중학교');
    expect(screen.rowTexts()[1]).toContain('예시초등학교');
    expect(screen.one(toyVentureGoR201SelectedSchoolLabel)).toBe(screen.one(toyVentureGoR201SchoolResultList)?.children[0]);
  });

  it('고른 학교가 검색 결과에도 있으면 한 줄로만 보인다', async () => {
    const screen = mount({ saved: example, searchSchools: () => Promise.resolve([example, other]) });

    await screen.user.type(screen.input(), '예시');
    await screen.user.click(screen.searchButton());

    await waitFor(() => expect(screen.rowTexts()).toHaveLength(2));
    expect(screen.rowTexts().filter((row) => row.includes('예시초등학교'))).toHaveLength(1);
  });

  it('검색 칸에서 Tab 으로 학교 찾기에 가 Enter 를 누르면 검색한다', async () => {
    const screen = mount({ searchSchools: () => Promise.resolve([example]) });

    await screen.user.type(screen.input(), '예시');
    await screen.user.tab();
    expect(document.activeElement).toBe(screen.searchButton());
    await screen.user.keyboard('{Enter}');

    await waitFor(() => expect(screen.rowTexts()).toHaveLength(1));
    expect(screen.searched).toEqual(['예시']);
  });

  it('입력과 고르기 버튼에는 키보드 포커스 표시 클래스가 있다', async () => {
    const screen = mount({ searchSchools: () => Promise.resolve([example]) });

    await screen.user.type(screen.input(), '예시');
    await screen.user.click(screen.searchButton());
    await waitFor(() => expect(screen.one(toyVentureGoR201SchoolPickButton)).not.toBeNull());

    expect(screen.input().className).toContain('focus-visible:ring');
    expect(screen.searchButton().className).toContain('focus-visible:ring');
    expect(screen.one(toyVentureGoR201SchoolPickButton)?.className).toContain('focus-visible:ring');
  });

  it('학교를 고르기 전에는 연차 칸과 계산 버튼이 보이지 않는다', () => {
    const screen = mount();

    expect(screen.one(toyVentureGoR201LeaveDaysInput)).toBeNull();
    expect(screen.one(toyVentureGoR201CalculateButton)).toBeNull();
  });

  it('연차에 범위를 넘는 숫자를 넣고 계산하면 요청 없이 도움말이 굵은 경고 글씨가 된다', async () => {
    const screen = mount({ saved: example });

    await screen.user.type(screen.leaveInput(), '26');
    await screen.user.click(screen.calculateButton());

    expect(screen.calendarCalls).toHaveLength(0);
    expect(screen.one(toyVentureGoR201LeaveDaysHint)?.className).toContain('font-bold');
  });

  it('연차 칸을 비운 채 계산하면 요청이 나가지 않는다', async () => {
    const screen = mount({ saved: example });

    await screen.user.click(screen.calculateButton());

    expect(screen.calendarCalls).toHaveLength(0);
  });

  it('연차에 25를 넣고 계산하면 고른 학교와 25일로 달력을 한 번 요청한다', async () => {
    const screen = mount({ saved: example, fetchCalendar: () => new Promise(() => {}) });

    await screen.user.type(screen.leaveInput(), '25');
    await screen.user.click(screen.calculateButton());

    expect(screen.calendarCalls).toEqual([['7010001', '2027-05-01']]);
    expect(screen.one(toyVentureGoR201LeaveDaysHint)?.className).not.toContain('font-bold');
  });

  it('연차에 0을 넣고 계산해도 달력을 한 번 요청한다', async () => {
    const screen = mount({ saved: example, fetchCalendar: () => new Promise(() => {}) });

    await screen.user.type(screen.leaveInput(), '0');
    await screen.user.click(screen.calculateButton());

    expect(screen.calendarCalls).toHaveLength(1);
  });

  it('계산 중에 계산 버튼을 한 번 더 누르면 요청은 한 번만 나가고 버튼은 계산하는 중이 된다', async () => {
    const screen = mount({ saved: example, fetchCalendar: () => new Promise(() => {}) });

    await screen.user.type(screen.leaveInput(), '2');
    await screen.user.click(screen.calculateButton());
    await screen.user.click(screen.calculateButton());

    expect(screen.calendarCalls).toHaveLength(1);
    expect(screen.calculateButton().disabled).toBe(true);
    expect(screen.calculateButton().textContent).toBe('계산하는 중');
  });

  it('계산이 서버 오류로 실패하면 잠시 후 다시 시도하라는 문구가 계산 버튼 위에 보이고 입력이 남는다', async () => {
    const screen = mount({ saved: example, fetchCalendar: () => Promise.reject(new PlannerServerError(500)) });

    await screen.user.type(screen.leaveInput(), '2');
    await screen.user.click(screen.calculateButton());

    await waitFor(() => expect(screen.one(toyVentureGoR201RequestError)).not.toBeNull());
    const error = screen.one(toyVentureGoR201RequestError) as HTMLElement;
    expect(error.textContent).toBe('잠시 후 다시 시도해 주세요');
    expect(error.compareDocumentPosition(screen.calculateButton()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.leaveInput().value).toBe('2');
    expect(screen.one(toyVentureGoR201SelectedSchoolLabel)?.textContent).toContain('예시초등학교');
  });

  it('계산이 끊김으로 실패하면 연결이 끊겼다는 문구가 보인다', async () => {
    const screen = mount({ saved: example, fetchCalendar: () => Promise.reject(new PlannerOffline()) });

    await screen.user.type(screen.leaveInput(), '2');
    await screen.user.click(screen.calculateButton());

    await waitFor(() => expect(screen.one(toyVentureGoR201RequestError)).not.toBeNull());
    expect(screen.one(toyVentureGoR201RequestError)?.textContent).toBe('연결이 끊겼어요');
  });

  it('계산이 실패한 뒤 연차 칸을 고치고 다시 시도를 누르면 직전과 같은 학교와 날짜로 다시 요청한다', async () => {
    const screen = mount({ saved: example, fetchCalendar: () => Promise.reject(new PlannerServerError(500)) });

    await screen.user.type(screen.leaveInput(), '2');
    await screen.user.click(screen.calculateButton());
    await waitFor(() => expect(screen.one(toyVentureGoR201RetryButton)).not.toBeNull());
    await screen.user.clear(screen.leaveInput());
    await screen.user.type(screen.leaveInput(), '7');
    await screen.user.click(screen.one(toyVentureGoR201RetryButton) as HTMLElement);

    await waitFor(() => expect(screen.calendarCalls).toHaveLength(2));
    expect(screen.calendarCalls[1]).toEqual(screen.calendarCalls[0]);
  });

  it('계산이 실패한 뒤 다른 학교를 고르면 실패 문구와 다시 시도가 사라진다', async () => {
    const screen = mount({
      saved: example,
      searchSchools: () => Promise.resolve([example, other]),
      fetchCalendar: () => Promise.reject(new PlannerServerError(500)),
    });

    // 검색을 먼저 해 두어야 실패 뒤 새 검색 없이 다른 줄을 바로 고를 수 있다.
    await screen.user.type(screen.input(), '예시');
    await screen.user.click(screen.searchButton());
    await waitFor(() => expect(screen.rowTexts()).toHaveLength(2));
    await screen.user.type(screen.leaveInput(), '2');
    await screen.user.click(screen.calculateButton());
    await waitFor(() => expect(screen.one(toyVentureGoR201RetryButton)).not.toBeNull());
    await screen.user.click(screen.one(toyVentureGoR201SchoolPickButton) as HTMLElement);

    expect(screen.one(toyVentureGoR201SelectedSchoolLabel)?.textContent).toContain('예시중학교');
    expect(screen.one(toyVentureGoR201RequestError)).toBeNull();
    expect(screen.one(toyVentureGoR201RetryButton)).toBeNull();
  });

  it('연차 칸에서 숫자를 넣고 Enter 를 누르면 계산을 요청한다', async () => {
    const screen = mount({ saved: example, fetchCalendar: () => new Promise(() => {}) });

    await screen.user.type(screen.leaveInput(), '3{Enter}');

    expect(screen.calendarCalls).toHaveLength(1);
  });

  it('계산 버튼에는 키보드 포커스 표시 클래스가 있다', () => {
    const screen = mount({ saved: example });

    expect(screen.leaveInput().className).toContain('focus-visible:ring');
    expect(screen.calculateButton().className).toContain('focus-visible:ring');
  });

  it('화면을 처음 그리면 학교 선택 이벤트가 한 번 나가고 다시 그려도 늘지 않는다', async () => {
    const screen = mount({ strict: true });

    await waitFor(() => expect(screen.transport.sent.map((e) => e.name)).toEqual(['school_select_view']));
    screen.rerender();

    expect(screen.transport.sent.map((e) => e.name)).toEqual(['school_select_view']);
  });
});
