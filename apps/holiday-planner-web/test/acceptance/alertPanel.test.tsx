import { waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createHttpPlannerApi } from '../../src/api/plannerApi';
import { validateSignup } from '../../src/core/validation';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  byUxKey,
  toyVentureGoR302AlertTitle,
  toyVentureGoR302PricingOpenButton,
  toyVentureGoR303EmailError,
  toyVentureGoR303EmailInput,
  toyVentureGoR303PricingScope,
  toyVentureGoR303PricingTitle,
  toyVentureGoR303PrivacyCheckbox,
  toyVentureGoR303PrivacyError,
  toyVentureGoR303PurchaseButton,
  toyVentureGoR303PurchaseNotice,
  toyVentureGoR303SignupButton,
  toyVentureGoR303SignupDone,
} from '../../src/ui/uxKeys';
import { attempt, expectPresent, openResult, spyFetch, text, type Mounted } from './acceptanceHelpers';

async function openPricing(mounted: Mounted) {
  await mounted.user.click(expectPresent(mounted.container, toyVentureGoR302PricingOpenButton));
}

async function waitForKey(mounted: Mounted, key: string) {
  await waitFor(() => expect(mounted.container.querySelector(byUxKey(key))).not.toBeNull());
}

describe('알림 이용권 안내', () => {
  it('TC-toy-venture-go-r2-014 결과 화면 아래 알림 칸에서 가격 안내가 열린다', async () => {
    const mounted = await openResult(2);
    const { container } = mounted;

    expect(text(expectPresent(container, toyVentureGoR302AlertTitle))).toBe('학사일정이 바뀌면 알려 드려요');
    const openButton = expectPresent(container, toyVentureGoR302PricingOpenButton);
    expect(text(openButton)).toBe('가격 보기');
    await mounted.user.click(openButton);

    expect(text(expectPresent(container, toyVentureGoR303PricingTitle))).toContain('학년도 알림 이용권 3,900원');
    const scope = text(expectPresent(container, toyVentureGoR303PricingScope));
    expect(scope).toContain('고른 학교 한 곳');
    expect(scope).toContain('이번 학년도 끝까지 학사일정이 바뀌면 이메일로 알림');
    expectPresent(container, toyVentureGoR303PurchaseButton);
    expectPresent(container, toyVentureGoR303EmailInput);
    expectPresent(container, toyVentureGoR303PrivacyCheckbox);
    expectPresent(container, toyVentureGoR303SignupButton);
    expect(currentPath()).toBe('/result');
  });

  it('TC-toy-venture-go-r2-015 구매 버튼은 결제 화면으로 가지 않는다', async () => {
    const fetchSpy = spyFetch();
    const mounted = await openResult(2);
    const { container } = mounted;
    await openPricing(mounted);
    const purchase = expectPresent(container, toyVentureGoR303PurchaseButton);
    const navigatedBefore = mounted.navigated.length;

    await mounted.user.click(purchase);

    expect(currentPath()).toBe('/result');
    expect(mounted.navigated).toHaveLength(navigatedBefore);
    expect(fetchSpy).toHaveBeenCalledTimes(0);
    expect(mounted.api.calls.preregister).toHaveLength(0);
    expect(mounted.api.calls.submitReport).toHaveLength(0);
    expect(text(expectPresent(container, toyVentureGoR303PurchaseNotice))).toContain('아직 결제를 받지 않아요');
    expect(document.activeElement?.getAttribute('data-ux-key')).toBe('ux.toy_venture_go_r3.03.email_input');
  });

  it('TC-toy-venture-go-r2-016 동의하고 올바른 이메일을 넣으면 등록된다', async () => {
    const mounted = await openResult(2);
    const { container, user } = mounted;
    await openPricing(mounted);

    await user.click(expectPresent(container, toyVentureGoR303PrivacyCheckbox));
    await user.type(expectPresent(container, toyVentureGoR303EmailInput), 'parent@example.com');
    await user.click(expectPresent(container, toyVentureGoR303SignupButton));
    await waitForKey(mounted, toyVentureGoR303SignupDone);

    expect(mounted.api.calls.preregister).toEqual([['parent@example.com']]);
    expect(text(expectPresent(container, toyVentureGoR303SignupDone))).toBe('등록됐어요');

    const fetchImpl = vi.fn<typeof fetch>(async () => new Response(null, { status: 201 }));
    const httpApi = createHttpPlannerApi({ fetchImpl });
    const httpResult = await httpApi.preregister('parent@example.com').then(
      () => null,
      (e: unknown) => ({ threw: String(e) }),
    );
    expect(httpResult).toBeNull();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [requestInput, requestInit] = fetchImpl.mock.calls[0];
    const url = typeof requestInput === 'string' ? requestInput : requestInput instanceof URL ? requestInput.href : requestInput.url;
    expect(requestInit?.method).toBe('POST');
    expect(url.endsWith('/api/preregistrations')).toBe(true);
    const body = attempt(() => JSON.parse(String(requestInit?.body)));
    expect(body).toEqual({ email: 'parent@example.com', consent: true });
  });

  it('TC-toy-venture-go-r2-017 동의가 없거나 이메일 꼴이 아니면 보내지 않는다', async () => {
    const mounted = await openResult(2);
    const { container, user } = mounted;
    await openPricing(mounted);
    const emailInput = expectPresent(container, toyVentureGoR303EmailInput);
    const signup = expectPresent(container, toyVentureGoR303SignupButton);
    const checkbox = expectPresent(container, toyVentureGoR303PrivacyCheckbox);

    await user.type(emailInput, 'parent@example.com');
    await user.click(signup);
    await waitForKey(mounted, toyVentureGoR303PrivacyError);
    expect(mounted.api.calls.preregister).toHaveLength(0);
    expect(text(expectPresent(container, toyVentureGoR303PrivacyError))).toBe('개인정보 수집·이용에 동의해 주세요');

    await user.click(checkbox);
    await user.clear(emailInput);
    await user.type(emailInput, 'parent@');
    await user.click(signup);
    await waitForKey(mounted, toyVentureGoR303EmailError);
    expect(mounted.api.calls.preregister).toHaveLength(0);
    expect(text(expectPresent(container, toyVentureGoR303EmailError))).toBe('이메일 주소를 확인해 주세요');

    expect(attempt(() => validateSignup({ email: 'parent@example.com', consent: false }))).toEqual(['consent_missing']);
    expect(attempt(() => validateSignup({ email: 'parent@', consent: true }))).toEqual(['invalid_email']);
    expect(attempt(() => validateSignup({ email: 'parent@example.com', consent: true }))).toEqual([]);
  });
});
