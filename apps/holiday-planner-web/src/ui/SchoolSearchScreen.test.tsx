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

function mount(options: { searchSchools?: PlannerApi['searchSchools']; saved?: School; strict?: boolean } = {}) {
  const searched: string[] = [];
  const api: PlannerApi = {
    searchSchools: (q) => {
      searched.push(q);
      return options.searchSchools ? options.searchSchools(q) : Promise.resolve([]);
    },
    lookupSchool: async () => null,
    fetchCalendar: async () => {
      throw new Error('검색 화면 시험에서는 달력을 받지 않는다');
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
  return { searched, transport, user, one, input, searchButton, rowTexts, rerender: () => view.rerender(root) };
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

  it('화면을 처음 그리면 학교 선택 이벤트가 한 번 나가고 다시 그려도 늘지 않는다', async () => {
    const screen = mount({ strict: true });

    await waitFor(() => expect(screen.transport.sent.map((e) => e.name)).toEqual(['school_select_view']));
    screen.rerender();

    expect(screen.transport.sent.map((e) => e.name)).toEqual(['school_select_view']);
  });
});
