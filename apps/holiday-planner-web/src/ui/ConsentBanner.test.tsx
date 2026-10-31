import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { PlannerApi } from '../api/plannerApi';
import { ConsentGatedAnalytics } from '../analytics/consentAnalytics';
import { createMemoryPlannerStore } from '../storage/plannerStore';
import type { ConsentChoice } from '../storage/plannerStore';
import { PlannerProvider } from './PlannerProvider';
import { ConsentBanner } from './screens';
import {
  byUxKey,
  toyVentureGoR201ConsentAcceptButton,
  toyVentureGoR201ConsentBanner,
  toyVentureGoR201ConsentRejectButton,
} from './uxKeys';

const api: PlannerApi = {
  searchSchools: async () => [],
  lookupSchool: async () => null,
  fetchCalendar: async () => {
    throw new Error('판 시험에서는 달력을 받지 않는다');
  },
  preregister: async () => {},
  submitReport: async () => {},
};

// 저장소에 선택을 미리 넣어 두고 판만 그린다.
function mount(saved?: ConsentChoice) {
  const store = createMemoryPlannerStore();
  if (saved) store.saveConsent(saved);
  const analytics = new ConsentGatedAnalytics({ store, createTransport: () => null });
  const view = render(
    <PlannerProvider
      api={api}
      store={store}
      analytics={analytics}
      navigator={{ push: () => {}, replace: () => {} }}
      today="2027-05-01"
    >
      <ConsentBanner />
    </PlannerProvider>,
  );
  const banner = () => view.container.querySelector(byUxKey(toyVentureGoR201ConsentBanner));
  const accept = () => view.container.querySelector<HTMLButtonElement>(byUxKey(toyVentureGoR201ConsentAcceptButton));
  const reject = () => view.container.querySelector<HTMLButtonElement>(byUxKey(toyVentureGoR201ConsentRejectButton));
  return { store, banner, accept, reject };
}

describe('ConsentBanner', () => {
  it('선택한 적이 없으면 안내 문장과 동의·거절 버튼이 보인다', () => {
    const { banner, accept, reject } = mount();

    expect(banner()?.textContent).toContain('방문 통계를 내려고 분석 쿠키를 써도 될까요? 고르기 전에는 아무것도 보내지 않아요.');
    expect(banner()?.getAttribute('aria-label')).toBe('분석 쿠키 동의');
    expect(accept()?.textContent).toBe('동의');
    expect(reject()?.textContent).toBe('거절');
  });

  it('동의 버튼과 거절 버튼은 같은 크기 클래스를 쓰고 선택을 가르는 속성이 다르다', () => {
    const { accept, reject } = mount();

    expect(accept()?.className).toBe(reject()?.className);
    expect(accept()?.getAttribute('data-sdlc-consent')).toBe('accept');
    expect(reject()?.getAttribute('data-sdlc-consent')).toBe('reject');
  });

  it('동의를 누르면 판이 사라지고 동의가 저장된다', async () => {
    const { store, banner, accept } = mount();

    await userEvent.click(accept() as HTMLButtonElement);

    expect(banner()).toBeNull();
    expect(store.loadConsent()).toBe('granted');
  });

  it('거절을 누르면 판이 사라지고 거절이 저장된다', async () => {
    const { store, banner, reject } = mount();

    await userEvent.click(reject() as HTMLButtonElement);

    expect(banner()).toBeNull();
    expect(store.loadConsent()).toBe('denied');
  });

  it('이미 동의한 방문자에게는 판이 다시 뜨지 않는다', () => {
    const { banner } = mount('granted');

    expect(banner()).toBeNull();
  });
});
