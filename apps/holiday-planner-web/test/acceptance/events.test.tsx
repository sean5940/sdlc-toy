import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  byUxKey,
  toyVentureGoR202PricingOpenButton,
  toyVentureGoR202ReportLink,
  toyVentureGoR203EmailInput,
  toyVentureGoR203PrivacyCheckbox,
  toyVentureGoR203PurchaseButton,
  toyVentureGoR203SignupButton,
  toyVentureGoR203SignupDone,
  toyVentureGoR204BackToResultLink,
  toyVentureGoR206SelectedSchool,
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
  await mounted.user.click(expectPresent(mounted.container, toyVentureGoR202ReportLink));
  await waitFor(() => expect(currentPath()).toBe('/report'));
  await mounted.user.click(expectPresent(mounted.container, toyVentureGoR204BackToResultLink));
  await waitFor(() => expect(currentPath()).toBe('/result'));
}

describe('분석 이벤트', () => {
  it('TC-toy-venture-go-r2-028 결과 화면이 처음 그려질 때 plan_calculated 가 한 번 나간다', async () => {
    const mounted = await openResult(2, undefined, { consent: 'granted' });
    await waitFor(() => expect(names(mounted).filter((n) => n === 'plan_calculated')).toHaveLength(1));

    await goReportAndBack(mounted);

    const planEvents = mounted.transport.sent.filter((e) => e.name === 'plan_calculated');
    expect(planEvents).toHaveLength(1);
    expect(planEvents[0].params).toEqual({
      region_code: 'B10',
      school_level: 'elementary',
      leave_days: 2,
      max_streak_days: 5,
    });
    const serialized = JSON.stringify(planEvents[0].params);
    for (const leak of leakStrings) expect(serialized).not.toContain(leak);
    expect(planEvents[0].pageLocation).toBe('https://test.local/result');
  });

  it('TC-toy-venture-go-r2-029 나머지 네 이벤트가 정한 때에 나간다', async () => {
    const preregisterDone = deferred<void>();
    const api = createFakeApi({ preregister: () => preregisterDone.promise });
    const mounted = await openResult(2, undefined, { consent: 'granted', api });
    const { container, user } = mounted;
    const rest = () => names(mounted).filter((n) => n !== 'school_select_view' && n !== 'plan_calculated');

    await goReportAndBack(mounted);
    await user.click(expectPresent(container, toyVentureGoR202PricingOpenButton));
    await user.click(expectPresent(container, toyVentureGoR203PurchaseButton));
    await user.click(expectPresent(container, toyVentureGoR203PrivacyCheckbox));
    await user.type(expectPresent(container, toyVentureGoR203EmailInput), 'parent@example.com');
    await user.click(expectPresent(container, toyVentureGoR203SignupButton));
    await waitFor(() => expect(api.calls.preregister).toHaveLength(1));

    expect(rest()).toEqual(['schedule_report_click', 'pricing_view', 'purchase_intent_click']);

    preregisterDone.resolve();
    await waitFor(() => expect(container.querySelector(byUxKey(toyVentureGoR203SignupDone))).not.toBeNull());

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

    expectPresent(mounted.container, toyVentureGoR206SelectedSchool);
    await waitFor(() => expect(names(mounted)).toEqual(['school_select_view']));
    expect(mounted.transport.sent[0].pageLocation).toBe('https://test.local/schools/7010001');

    mounted.rerender();

    expect(names(mounted)).toEqual(['school_select_view']);
  });
});
