import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentPath } from '../../../src/ui/MemoryPlannerApp';
import {
  toyVentureGoR302AlertTitle,
  toyVentureGoR302ClosureList,
  toyVentureGoR302PartialList,
  toyVentureGoR302PricingOpenButton,
  toyVentureGoR303EmailInput,
  toyVentureGoR303PricingTitle,
  toyVentureGoR303PrivacyCheckbox,
  toyVentureGoR303PurchaseButton,
  toyVentureGoR303PurchaseNotice,
  toyVentureGoR303SignupButton,
  toyVentureGoR303SignupDone,
} from '../../../src/ui/uxKeys';
import { calA, expectPresent, leakStrings, openResult, text } from './r3Helpers';

describe('결과 화면 아래 알림 칸', () => {
  it('TC-toy-venture-go-r3-022 결과 화면 아래 가격 안내와 사전 등록이 지난 반복처럼 동작한다', async () => {
    const m = await openResult(2, calA, { consent: 'granted' });

    expect(text(expectPresent(m.container, toyVentureGoR302AlertTitle))).toBe('학사일정이 바뀌면 알려 드려요');
    expectPresent(m.container, toyVentureGoR302ClosureList);
    expectPresent(m.container, toyVentureGoR302PartialList);

    await m.user.click(expectPresent(m.container, toyVentureGoR302PricingOpenButton));
    expect(text(expectPresent(m.container, toyVentureGoR303PricingTitle))).toContain('학년도 알림 이용권 3,900원');
    expectPresent(m.container, toyVentureGoR303EmailInput);

    await m.user.click(expectPresent(m.container, toyVentureGoR303PurchaseButton));
    expect(currentPath()).toBe('/result');
    expect(text(expectPresent(m.container, toyVentureGoR303PurchaseNotice))).toContain('아직 결제를 받지 않아요');
    expect(document.activeElement?.getAttribute('data-ux-key')).toBe('ux.toy_venture_go_r3.03.email_input');

    await m.user.click(expectPresent(m.container, toyVentureGoR303PrivacyCheckbox));
    await m.user.type(expectPresent(m.container, toyVentureGoR303EmailInput), 'parent@example.com');
    await m.user.click(expectPresent(m.container, toyVentureGoR303SignupButton));
    await waitFor(() => expectPresent(m.container, toyVentureGoR303SignupDone));

    expect(m.api.calls.preregister).toEqual([['parent@example.com']]);
    expect(text(expectPresent(m.container, toyVentureGoR303SignupDone))).toBe('등록됐어요');
    const names = m.transport.sent
      .map((event) => event.name)
      .filter((name) => name !== 'school_select_view' && name !== 'plan_calculated');
    expect(names).toEqual(['pricing_view', 'purchase_intent_click', 'alert_signup_submit']);
    for (const event of m.transport.sent.filter((e) => names.includes(e.name))) {
      const params = JSON.stringify(event.params);
      for (const leak of ['parent@example.com', ...leakStrings]) {
        expect(params).not.toContain(leak);
      }
    }
  });
});
