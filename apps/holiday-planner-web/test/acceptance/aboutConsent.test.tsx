import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryPlannerStore } from '../../src/storage/plannerStore';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  toyVentureGoR301CalculateButton,
  toyVentureGoR301LeaveDaysInput,
  toyVentureGoR301ServiceGuideLink,
  toyVentureGoR305ConsentChangeButton,
  toyVentureGoR305ConsentStatus,
  toyVentureGoR305ServiceName,
} from '../../src/ui/uxKeys';
import { el, expectPresent, mountApp, school, text } from './acceptanceHelpers';

describe('서비스 안내 화면의 동의 상태', () => {
  it('TC-toy-venture-go-r2-034 서비스 안내 화면에서 동의를 거절로 바꾸면 그때부터 보내지 않는다', async () => {
    const store = createMemoryPlannerStore();
    store.saveSchool(school);
    const mounted = mountApp({ store, consent: 'granted' });
    const { container, user } = mounted;

    await user.click(expectPresent(container, toyVentureGoR301ServiceGuideLink));
    await waitFor(() => expect(currentPath()).toBe('/about'));
    expect(text(expectPresent(container, toyVentureGoR305ConsentStatus))).toBe('동의');
    const change = expectPresent(container, toyVentureGoR305ConsentChangeButton);
    expect(text(change)).toBe('거절로 바꾸기');

    await user.click(change);
    expect(text(expectPresent(container, toyVentureGoR305ConsentStatus))).toBe('거절');
    expect(store.loadConsent()).toBe('denied');

    await user.click(expectPresent(container, toyVentureGoR305ServiceName));
    await waitFor(() => expect(currentPath()).toBe('/'));
    const sentBefore = mounted.transport.sent.length;
    await user.type(expectPresent(container, toyVentureGoR301LeaveDaysInput), '2');
    await user.click(expectPresent(container, toyVentureGoR301CalculateButton));
    await waitFor(() => expect(currentPath()).toBe('/result'));

    expect(mounted.transport.sent).toHaveLength(sentBefore);

    mounted.unmount();
    const undecided = mountApp({ initialPath: '/about' });
    expect(text(expectPresent(undecided.container, toyVentureGoR305ConsentStatus))).toBe('아직 고르지 않았어요');
    expect(el(undecided.container, toyVentureGoR305ConsentChangeButton)).toBeNull();
  });
});
