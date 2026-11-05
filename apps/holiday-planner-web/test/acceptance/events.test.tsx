import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  byUxKey,
  toyVentureGoR302PricingOpenButton,
  toyVentureGoR302ReportLink,
  toyVentureGoR303EmailInput,
  toyVentureGoR303PrivacyCheckbox,
  toyVentureGoR303PurchaseButton,
  toyVentureGoR303SignupButton,
  toyVentureGoR303SignupDone,
  toyVentureGoR304BackToResultLink,
  toyVentureGoR306SelectedSchool,
} from '../../src/ui/uxKeys';
import {
  createFakeApi,
  deferred,
  expectPresent,
  leakStrings,
  mountApp,
  openResult,
  school,
  type Mounted,
} from './acceptanceHelpers';

function names(mounted: Mounted): string[] {
  return mounted.transport.sent.map((e) => e.name);
}

async function goReportAndBack(mounted: Mounted) {
  await mounted.user.click(expectPresent(mounted.container, toyVentureGoR302ReportLink));
  await waitFor(() => expect(currentPath()).toBe('/report'));
  await mounted.user.click(expectPresent(mounted.container, toyVentureGoR304BackToResultLink));
  await waitFor(() => expect(currentPath()).toBe('/result'));
}

describe('분석 이벤트', () => {
  it('TC-toy-venture-go-r2-029 나머지 네 이벤트가 정한 때에 나간다', async () => {
    const preregisterDone = deferred<void>();
    const api = createFakeApi({ preregister: () => preregisterDone.promise });
    const mounted = await openResult(2, undefined, { consent: 'granted', api });
    const { container, user } = mounted;
    const rest = () => names(mounted).filter((n) => n !== 'school_select_view' && n !== 'plan_calculated');

    await goReportAndBack(mounted);
    await user.click(expectPresent(container, toyVentureGoR302PricingOpenButton));
    await user.click(expectPresent(container, toyVentureGoR303PurchaseButton));
    await user.click(expectPresent(container, toyVentureGoR303PrivacyCheckbox));
    await user.type(expectPresent(container, toyVentureGoR303EmailInput), 'parent@example.com');
    await user.click(expectPresent(container, toyVentureGoR303SignupButton));
    await waitFor(() => expect(api.calls.preregister).toHaveLength(1));

    expect(rest()).toEqual(['schedule_report_click', 'pricing_view', 'purchase_intent_click']);

    preregisterDone.resolve();
    await waitFor(() => expect(container.querySelector(byUxKey(toyVentureGoR303SignupDone))).not.toBeNull());

    expect(rest()).toEqual(['schedule_report_click', 'pricing_view', 'purchase_intent_click', 'alert_signup_submit']);
    const serialized = JSON.stringify(
      mounted.transport.sent
        .filter((e) => e.name !== 'school_select_view' && e.name !== 'plan_calculated')
        .map((e) => e.params),
    );
    for (const leak of ['parent@example.com', ...leakStrings]) expect(serialized).not.toContain(leak);
  });

  it('TC-toy-venture-go-r2-030 학교별 안내 페이지에서도 school_select_view 가 나간다', async () => {
    const mounted = mountApp({ consent: 'granted', initialPath: '/schools/7010001', guideSchool: school });

    expectPresent(mounted.container, toyVentureGoR306SelectedSchool);
    await waitFor(() => expect(names(mounted)).toEqual(['school_select_view']));
    expect(mounted.transport.sent[0].pageLocation).toBe('https://test.local/schools/7010001');

    mounted.rerender();

    expect(names(mounted)).toEqual(['school_select_view']);
  });
});
