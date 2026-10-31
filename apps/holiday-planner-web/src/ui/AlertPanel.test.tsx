import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ConsentGatedAnalytics } from '../analytics/consentAnalytics';
import type { PlannerApi } from '../api/plannerApi';
import { createMemoryPlannerStore } from '../storage/plannerStore';
import { PlannerProvider } from './PlannerProvider';
import { AlertPanel } from './screens';
import {
  byUxKey,
  toyVentureGoR202PricingOpenButton,
  toyVentureGoR203EmailInput,
  toyVentureGoR203PricingCloseButton,
  toyVentureGoR203PricingScope,
  toyVentureGoR203PricingTitle,
  toyVentureGoR203PurchaseButton,
  toyVentureGoR203PurchaseNotice,
} from './uxKeys';

function mount() {
  const preregister = vi.fn(async () => {});
  const api: PlannerApi = {
    searchSchools: async () => [],
    lookupSchool: async () => null,
    fetchCalendar: async () => ({ scheduleEnd: null, schoolClosures: [], holidays: [] }),
    preregister,
    submitReport: async () => {},
  };
  const store = createMemoryPlannerStore();
  const analytics = new ConsentGatedAnalytics({ store, createTransport: () => null });
  const logEvent = vi.spyOn(analytics, 'logEvent');
  const fetchSpy = vi.spyOn(globalThis, 'fetch');
  const view = render(
    <PlannerProvider
      api={api}
      store={store}
      analytics={analytics}
      navigator={{ push: () => {}, replace: () => {} }}
      today="2027-05-01"
    >
      <AlertPanel />
    </PlannerProvider>,
  );
  const key = <T extends HTMLElement = HTMLElement>(name: string) =>
    view.container.querySelector<T>(byUxKey(name));
  const click = (name: string) => fireEvent.click(key(name)!);
  const sent = (name: string) => logEvent.mock.calls.filter(([n]) => n === name);
  return { key, click, sent, preregister, fetchSpy };
}

describe('AlertPanel 가격 안내 펼침', () => {
  it('처음에는 가격 안내가 보이지 않고 가격 보기 버튼만 있다', () => {
    const { key, sent } = mount();

    expect(key(toyVentureGoR202PricingOpenButton)?.textContent).toBe('가격 보기');
    expect(key(toyVentureGoR203PricingTitle)).toBeNull();
    expect(key(toyVentureGoR203EmailInput)).toBeNull();
    expect(sent('pricing_view')).toHaveLength(0);
  });

  it('가격 보기를 누르면 가격과 이용 범위와 이메일 칸이 보이고 가격 조회 이벤트가 한 번 나간다', () => {
    const { key, click, sent } = mount();

    click(toyVentureGoR202PricingOpenButton);

    expect(key(toyVentureGoR203PricingTitle)?.textContent).toContain('학년도 알림 이용권 3,900원');
    expect(key(toyVentureGoR203PricingScope)?.textContent).toContain('고른 학교 한 곳');
    expect(key(toyVentureGoR203EmailInput)).not.toBeNull();
    expect(sent('pricing_view')).toHaveLength(1);
  });

  it('입력한 이메일은 접었다 다시 펼쳐도 남고 가격 조회 이벤트는 늘지 않는다', () => {
    const { key, click, sent } = mount();
    click(toyVentureGoR202PricingOpenButton);
    fireEvent.change(key<HTMLInputElement>(toyVentureGoR203EmailInput)!, {
      target: { value: 'parent@example.com' },
    });

    click(toyVentureGoR203PricingCloseButton);
    expect(key(toyVentureGoR203EmailInput)).toBeNull();
    click(toyVentureGoR202PricingOpenButton);

    expect(key<HTMLInputElement>(toyVentureGoR203EmailInput)?.value).toBe('parent@example.com');
    expect(sent('pricing_view')).toHaveLength(1);
  });
});

describe('AlertPanel 이용권 구매하기', () => {
  it('구매하기를 누르면 요청 없이 결제 안내가 보이고 이메일 칸에 초점이 가며 구매 의사 이벤트가 한 번 나간다', () => {
    const { key, click, sent, preregister, fetchSpy } = mount();
    click(toyVentureGoR202PricingOpenButton);
    expect(key(toyVentureGoR203PurchaseNotice)).toBeNull();

    click(toyVentureGoR203PurchaseButton);

    expect(key(toyVentureGoR203PurchaseNotice)?.textContent).toContain('아직 결제를 받지 않아요');
    expect(document.activeElement).toBe(key(toyVentureGoR203EmailInput));
    expect(sent('purchase_intent_click')).toHaveLength(1);
    expect(preregister).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
