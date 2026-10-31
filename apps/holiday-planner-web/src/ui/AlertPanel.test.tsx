import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ConsentGatedAnalytics } from '../analytics/consentAnalytics';
import { PlannerOffline, PlannerServerError } from '../api/plannerApi';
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
  toyVentureGoR203EmailError,
  toyVentureGoR203PricingTitle,
  toyVentureGoR203PrivacyCheckbox,
  toyVentureGoR203PrivacyError,
  toyVentureGoR203PurchaseButton,
  toyVentureGoR203PurchaseNotice,
  toyVentureGoR203SignupButton,
  toyVentureGoR203SignupDone,
  toyVentureGoR203SignupError,
  toyVentureGoR203SignupRetryButton,
} from './uxKeys';

function mount(registerImpl: (email: string) => Promise<void> = async () => {}) {
  const preregister = vi.fn(registerImpl);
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

describe('AlertPanel 사전 등록', () => {
  function openAndFill(m: ReturnType<typeof mount>, email: string, agree: boolean) {
    m.click(toyVentureGoR202PricingOpenButton);
    fireEvent.change(m.key<HTMLInputElement>(toyVentureGoR203EmailInput)!, { target: { value: email } });
    if (agree) fireEvent.click(m.key(toyVentureGoR203PrivacyCheckbox)!);
  }

  it('동의 없이 등록하면 동의 안내만 보이고 요청은 가지 않는다', () => {
    const m = mount();
    openAndFill(m, 'parent@example.com', false);

    m.click(toyVentureGoR203SignupButton);

    expect(m.key(toyVentureGoR203PrivacyError)?.textContent).toBe('개인정보 수집·이용에 동의해 주세요');
    expect(m.key(toyVentureGoR203EmailError)).toBeNull();
    expect(m.preregister).not.toHaveBeenCalled();
  });

  it('이메일 모양이 아니면 이메일 안내만 보이고 요청은 가지 않는다', () => {
    const m = mount();
    openAndFill(m, 'parent@', true);

    m.click(toyVentureGoR203SignupButton);

    expect(m.key(toyVentureGoR203EmailError)?.textContent).toBe('이메일 주소를 확인해 주세요');
    expect(m.key(toyVentureGoR203PrivacyError)).toBeNull();
    expect(m.preregister).not.toHaveBeenCalled();
  });

  it('동의도 비고 이메일도 틀리면 안내 둘이 함께 보인다', () => {
    const m = mount();
    openAndFill(m, 'parent@', false);

    m.click(toyVentureGoR203SignupButton);

    expect(m.key(toyVentureGoR203EmailError)).not.toBeNull();
    expect(m.key(toyVentureGoR203PrivacyError)).not.toBeNull();
    expect(m.preregister).not.toHaveBeenCalled();
  });

  it('등록 버튼을 두 번 눌러도 입력한 이메일로 요청이 한 번 가고 기다리는 동안 버튼이 잠긴다', async () => {
    let finish: () => void = () => {};
    const m = mount(() => new Promise<void>((resolve) => (finish = resolve)));
    openAndFill(m, 'parent@example.com', true);

    m.click(toyVentureGoR203SignupButton);
    m.click(toyVentureGoR203SignupButton);

    const button = m.key<HTMLButtonElement>(toyVentureGoR203SignupButton)!;
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe('등록하는 중');
    expect(m.preregister.mock.calls).toEqual([['parent@example.com']]);
    await act(async () => finish());
  });

  it('요청이 끝나기 전에는 등록 이벤트가 없고 끝난 뒤 이메일 없이 한 번 나간다', async () => {
    let finish: () => void = () => {};
    const m = mount(() => new Promise<void>((resolve) => (finish = resolve)));
    openAndFill(m, 'parent@example.com', true);

    m.click(toyVentureGoR203SignupButton);
    expect(m.sent('alert_signup_submit')).toHaveLength(0);

    await act(async () => finish());

    expect(m.sent('alert_signup_submit')).toEqual([['alert_signup_submit']]);
  });

  it('등록이 끝나면 입력 칸 자리에 등록됐어요가 보이고 칸은 접히지 않는다', async () => {
    const m = mount();
    openAndFill(m, 'parent@example.com', true);

    m.click(toyVentureGoR203SignupButton);

    await waitFor(() => expect(m.key(toyVentureGoR203SignupDone)?.textContent).toBe('등록됐어요'));
    expect(m.key(toyVentureGoR203EmailInput)).toBeNull();
    expect(m.key(toyVentureGoR203PricingTitle)).not.toBeNull();
  });
});

describe('AlertPanel 사전 등록 실패', () => {
  function openAndFill(m: ReturnType<typeof mount>) {
    m.click(toyVentureGoR202PricingOpenButton);
    fireEvent.change(m.key<HTMLInputElement>(toyVentureGoR203EmailInput)!, {
      target: { value: 'parent@example.com' },
    });
    fireEvent.click(m.key(toyVentureGoR203PrivacyCheckbox)!);
  }

  it('연결이 끊겨 등록이 실패하면 끊김 안내와 다시 시도 버튼이 보이고 입력한 이메일과 동의가 남는다', async () => {
    const m = mount(async () => {
      throw new PlannerOffline();
    });
    openAndFill(m);

    m.click(toyVentureGoR203SignupButton);

    await waitFor(() => expect(m.key(toyVentureGoR203SignupError)?.textContent).toBe('연결이 끊겼어요'));
    expect(m.key(toyVentureGoR203SignupRetryButton)).not.toBeNull();
    expect(m.key<HTMLInputElement>(toyVentureGoR203EmailInput)?.value).toBe('parent@example.com');
    expect(m.key<HTMLInputElement>(toyVentureGoR203PrivacyCheckbox)?.checked).toBe(true);
    expect(m.sent('alert_signup_submit')).toHaveLength(0);
  });

  it('서버 오류로 등록이 실패하면 잠시 후 다시 시도하라는 안내가 보인다', async () => {
    const m = mount(async () => {
      throw new PlannerServerError(500);
    });
    openAndFill(m);

    m.click(toyVentureGoR203SignupButton);

    await waitFor(() =>
      expect(m.key(toyVentureGoR203SignupError)?.textContent).toBe('잠시 후 다시 시도해 주세요'),
    );
  });

  it('다시 시도를 누르면 같은 이메일로 요청을 다시 보내고 성공하면 등록됐어요와 등록 이벤트가 한 번 나간다', async () => {
    let attempt = 0;
    const m = mount(async () => {
      attempt += 1;
      if (attempt === 1) throw new PlannerOffline();
    });
    openAndFill(m);
    m.click(toyVentureGoR203SignupButton);
    await waitFor(() => expect(m.key(toyVentureGoR203SignupRetryButton)).not.toBeNull());

    m.click(toyVentureGoR203SignupRetryButton);

    await waitFor(() => expect(m.key(toyVentureGoR203SignupDone)?.textContent).toBe('등록됐어요'));
    expect(m.preregister.mock.calls).toEqual([['parent@example.com'], ['parent@example.com']]);
    expect(m.sent('alert_signup_submit')).toHaveLength(1);
  });

  it('실패한 뒤 동의를 해제하고 다시 시도하면 동의 안내만 보이고 요청은 더 가지 않는다', async () => {
    const m = mount(async () => {
      throw new PlannerOffline();
    });
    openAndFill(m);
    m.click(toyVentureGoR203SignupButton);
    await waitFor(() => expect(m.key(toyVentureGoR203SignupRetryButton)).not.toBeNull());
    fireEvent.click(m.key(toyVentureGoR203PrivacyCheckbox)!);

    m.click(toyVentureGoR203SignupRetryButton);

    expect(m.key(toyVentureGoR203PrivacyError)).not.toBeNull();
    expect(m.preregister).toHaveBeenCalledTimes(1);
  });
});
