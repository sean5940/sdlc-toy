import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryPlannerStore } from '../../src/storage/plannerStore';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  byUxKey,
  toyVentureGoR201CalculateButton,
  toyVentureGoR201ConsentAcceptButton,
  toyVentureGoR201ConsentBanner,
  toyVentureGoR201ConsentRejectButton,
  toyVentureGoR201LeaveDaysInput,
  toyVentureGoR201SchoolPickButton,
  toyVentureGoR201SchoolSearchButton,
  toyVentureGoR201SchoolSearchInput,
  toyVentureGoR202PricingOpenButton,
  toyVentureGoR203EmailInput,
  toyVentureGoR203PrivacyCheckbox,
  toyVentureGoR203PurchaseButton,
  toyVentureGoR203SignupButton,
  toyVentureGoR203SignupDone,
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

    expectPresent(container, toyVentureGoR201ConsentAcceptButton);
    await user.type(expectPresent(container, toyVentureGoR201SchoolSearchInput), '예시');
    await user.click(expectPresent(container, toyVentureGoR201SchoolSearchButton));
    await waitForKey(container, toyVentureGoR201SchoolPickButton);
    await user.click(expectPresent(container, toyVentureGoR201SchoolPickButton));

    expect(first.createTransport).toHaveBeenCalledTimes(0);
    expect(first.transport.sent).toEqual([]);

    await user.click(expectPresent(container, toyVentureGoR201ConsentAcceptButton));
    await waitFor(() => expect(first.transport.sent.map((e) => e.name)).toEqual(['school_select_view']));
    expect(first.createTransport).toHaveBeenCalledTimes(1);
    expect(first.store.loadConsent()).toBe('granted');

    const second = reenter(first, { api: createFakeApi() });
    await waitFor(() => expect(second.transport.sent.map((e) => e.name)).toEqual(['school_select_view']));
    expect(el(second.container, toyVentureGoR201ConsentBanner)).toBeNull();
  });

  it('TC-toy-venture-go-r2-027 거절하면 아무 이벤트도 나가지 않는다', async () => {
    const store = createMemoryPlannerStore();
    store.saveSchool(school);
    const first = mountApp({ store });
    const { container, user } = first;

    expectPresent(container, toyVentureGoR201ConsentBanner);
    await user.click(expectPresent(container, toyVentureGoR201ConsentRejectButton));
    await user.type(expectPresent(container, toyVentureGoR201LeaveDaysInput), '2');
    await user.click(expectPresent(container, toyVentureGoR201CalculateButton));
    await waitFor(() => expect(currentPath()).toBe('/result'));
    await user.click(expectPresent(container, toyVentureGoR202PricingOpenButton));
    await user.click(expectPresent(container, toyVentureGoR203PurchaseButton));
    await user.click(expectPresent(container, toyVentureGoR203PrivacyCheckbox));
    await user.type(expectPresent(container, toyVentureGoR203EmailInput), 'parent@example.com');
    await user.click(expectPresent(container, toyVentureGoR203SignupButton));
    await waitForKey(container, toyVentureGoR203SignupDone);

    expect(first.createTransport).toHaveBeenCalledTimes(0);
    expect(first.transport.sent).toEqual([]);
    expect(first.store.loadConsent()).toBe('denied');

    const second = reenter(first, { api: createFakeApi() });
    expect(el(second.container, toyVentureGoR201ConsentBanner)).toBeNull();
    expect(second.createTransport).toHaveBeenCalledTimes(0);
  });
});
