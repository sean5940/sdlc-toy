import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { PlannerApi } from '../api/plannerApi';
import { ConsentGatedAnalytics } from '../analytics/consentAnalytics';
import { createMemoryPlannerStore } from '../storage/plannerStore';
import type { ConsentChoice } from '../storage/plannerStore';
import { PlannerProvider } from './PlannerProvider';
import { AboutScreen } from './screens';
import {
  byUxKey,
  toyVentureGoR305ConsentChangeButton,
  toyVentureGoR305ConsentStatus,
  toyVentureGoR305SchoolNotice,
  toyVentureGoR305ServiceIntro,
} from './uxKeys';

const api: PlannerApi = {
  searchSchools: async () => [],
  lookupSchool: async () => null,
  fetchCalendar: async () => {
    throw new Error('안내 화면 시험에서는 달력을 받지 않는다');
  },
  preregister: async () => {},
  submitReport: async () => {},
};

function setup(saved?: ConsentChoice) {
  const store = createMemoryPlannerStore();
  if (saved) store.saveConsent(saved);
  const analytics = new ConsentGatedAnalytics({ store, createTransport: () => null });
  const tree = (
    <PlannerProvider
      api={api}
      store={store}
      analytics={analytics}
      navigator={{ push: () => {}, replace: () => {} }}
      today="2027-05-01"
    >
      <AboutScreen />
    </PlannerProvider>
  );
  return { store, tree };
}

function mount(saved?: ConsentChoice) {
  const { store, tree } = setup(saved);
  const view = render(tree);
  const status = () => view.container.querySelector(byUxKey(toyVentureGoR305ConsentStatus));
  const change = () => view.container.querySelector<HTMLButtonElement>(byUxKey(toyVentureGoR305ConsentChangeButton));
  return { store, status, change, container: view.container };
}

describe('AboutScreen', () => {
  it('동의한 방문자에게는 값 동의와 거절로 바꾸기 버튼이 보인다', () => {
    const { status, change } = mount('granted');

    expect(status()?.textContent).toBe('동의');
    expect(change()?.textContent).toBe('거절로 바꾸기');
  });

  it('거절한 방문자에게는 값 거절과 동의로 바꾸기 버튼이 보인다', () => {
    const { status, change } = mount('denied');

    expect(status()?.textContent).toBe('거절');
    expect(change()?.textContent).toBe('동의로 바꾸기');
  });

  it('아직 고르지 않았으면 안내 문구만 보이고 바꾸기 버튼은 없다', () => {
    const { status, change } = mount();

    expect(status()?.textContent).toBe('아직 고르지 않았어요');
    expect(change()).toBeNull();
  });

  it('거절로 바꾸기를 누르면 값이 거절로 바뀌고 거절이 저장된다', async () => {
    const { store, status, change } = mount('granted');

    await userEvent.click(change() as HTMLButtonElement);

    expect(status()?.textContent).toBe('거절');
    expect(change()?.textContent).toBe('동의로 바꾸기');
    expect(store.loadConsent()).toBe('denied');
  });

  it('동의로 바꾸기를 누르면 값이 동의로 바뀌고 동의가 저장된다', async () => {
    const { store, status, change } = mount('denied');

    await userEvent.click(change() as HTMLButtonElement);

    expect(status()?.textContent).toBe('동의');
    expect(store.loadConsent()).toBe('granted');
  });

  it('정적 렌더에도 학교 공지 안내와 분석 쿠키 제목이 들어 있고 선택 값은 비어 있다', () => {
    const { tree } = setup('granted');

    const html = renderToString(tree);

    expect(html).toContain('학교 공지로 날짜를 확인하세요');
    expect(html).toContain('분석 쿠키');
    expect(html).toContain(toyVentureGoR305ServiceIntro);
    expect(html).toContain(toyVentureGoR305SchoolNotice);
    expect(html).not.toContain(toyVentureGoR305ConsentChangeButton);
  });
});
