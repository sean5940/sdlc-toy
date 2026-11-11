import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryPlannerStore } from '../../src/storage/plannerStore';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  byUxKey,
  toyVentureGoR301CalculateButton,
  toyVentureGoR301ConsentAcceptButton,
  toyVentureGoR301ConsentBanner,
  toyVentureGoR301ConsentRejectButton,
  toyVentureGoR301LeaveDaysInput,
  toyVentureGoR301SchoolPickButton,
  toyVentureGoR301SchoolSearchButton,
  toyVentureGoR301SchoolSearchInput,
  toyVentureGoR302PricingOpenButton,
  toyVentureGoR303EmailInput,
  toyVentureGoR303PrivacyCheckbox,
  toyVentureGoR303PurchaseButton,
  toyVentureGoR303SignupButton,
  toyVentureGoR303SignupDone,
} from '../../src/ui/uxKeys';
import { createFakeApi, el, expectPresent, mountApp, reenter, school } from './acceptanceHelpers';

async function waitForKey(container: HTMLElement, key: string) {
  await waitFor(() => expect(container.querySelector(byUxKey(key))).not.toBeNull());
}

describe('분석 동의', () => {
  it('TC-toy-venture-go-r2-026 동의하면 동의 전에 난 학교 선택 이벤트가 한 번 나간다', async () => {
    const api = createFakeApi({ searchSchools: async () => [school] });
    const first = mountApp({ api });
    const { container, user } = first;

    expectPresent(container, toyVentureGoR301ConsentAcceptButton);
    await user.type(expectPresent(container, toyVentureGoR301SchoolSearchInput), '예시');
    await user.click(expectPresent(container, toyVentureGoR301SchoolSearchButton));
    await waitForKey(container, toyVentureGoR301SchoolPickButton);
    await user.click(expectPresent(container, toyVentureGoR301SchoolPickButton));

    expect(first.createTransport).toHaveBeenCalledTimes(0);
    expect(first.transport.sent).toEqual([]);

    await user.click(expectPresent(container, toyVentureGoR301ConsentAcceptButton));
    await waitFor(() => expect(first.transport.sent.map((e) => e.name)).toEqual(['school_select_view']));
    expect(first.createTransport).toHaveBeenCalledTimes(1);
    expect(first.store.loadConsent()).toBe('granted');

    const second = reenter(first, { api: createFakeApi() });
    await waitFor(() => expect(second.transport.sent.map((e) => e.name)).toEqual(['school_select_view']));
    expect(el(second.container, toyVentureGoR301ConsentBanner)).toBeNull();
  });

  it('TC-toy-venture-go-r2-027 거절하면 아무 이벤트도 나가지 않는다', async () => {
    const store = createMemoryPlannerStore();
    store.saveSchool(school);
    const first = mountApp({ store });
    const { container, user } = first;

    expectPresent(container, toyVentureGoR301ConsentBanner);
    await user.click(expectPresent(container, toyVentureGoR301ConsentRejectButton));
    await user.type(expectPresent(container, toyVentureGoR301LeaveDaysInput), '2');
    await user.click(expectPresent(container, toyVentureGoR301CalculateButton));
    await waitFor(() => expect(currentPath()).toBe('/result'));
    await user.click(expectPresent(container, toyVentureGoR302PricingOpenButton));
    await user.click(expectPresent(container, toyVentureGoR303PurchaseButton));
    await user.click(expectPresent(container, toyVentureGoR303PrivacyCheckbox));
    await user.type(expectPresent(container, toyVentureGoR303EmailInput), 'parent@example.com');
    await user.click(expectPresent(container, toyVentureGoR303SignupButton));
    await waitForKey(container, toyVentureGoR303SignupDone);

    expect(first.createTransport).toHaveBeenCalledTimes(0);
    expect(first.transport.sent).toEqual([]);
    expect(first.store.loadConsent()).toBe('denied');

    const second = reenter(first, { api: createFakeApi() });
    expect(el(second.container, toyVentureGoR301ConsentBanner)).toBeNull();
    expect(second.createTransport).toHaveBeenCalledTimes(0);
  });
});
