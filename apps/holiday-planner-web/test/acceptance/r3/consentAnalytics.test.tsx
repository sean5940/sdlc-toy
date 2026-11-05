import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryPlannerStore } from '../../../src/storage/plannerStore';
import { currentPath } from '../../../src/ui/MemoryPlannerApp';
import {
  toyVentureGoR301CalculateButton,
  toyVentureGoR301ConsentAcceptButton,
  toyVentureGoR301ConsentBanner,
  toyVentureGoR301ConsentRejectButton,
  toyVentureGoR301LeaveDaysInput,
  toyVentureGoR302PricingOpenButton,
  toyVentureGoR302ReportLink,
  toyVentureGoR303EmailInput,
  toyVentureGoR303PrivacyCheckbox,
  toyVentureGoR303PurchaseButton,
  toyVentureGoR303SignupButton,
  toyVentureGoR303SignupDone,
  toyVentureGoR304ReportDone,
} from '../../../src/ui/uxKeys';
import { el, expectPresent, mountApp, openReport, reenter, school, submitDated, type Mounted } from './r3Helpers';

// 연차 계산, 가격 보기, 구매 버튼, 사전 등록, 날짜를 고른 신고까지 한 번에 한다.
async function runFlow(m: Mounted): Promise<void> {
  const leaveInput = expectPresent(m.container, toyVentureGoR301LeaveDaysInput);
  await m.user.clear(leaveInput);
  await m.user.type(leaveInput, '2');
  await m.user.click(expectPresent(m.container, toyVentureGoR301CalculateButton));
  await waitFor(() => expect(currentPath()).toBe('/result'));
  await m.user.click(expectPresent(m.container, toyVentureGoR302PricingOpenButton));
  await m.user.click(expectPresent(m.container, toyVentureGoR303PurchaseButton));
  await m.user.click(expectPresent(m.container, toyVentureGoR303PrivacyCheckbox));
  await m.user.type(expectPresent(m.container, toyVentureGoR303EmailInput), 'parent@example.com');
  await m.user.click(expectPresent(m.container, toyVentureGoR303SignupButton));
  await waitFor(() => expectPresent(m.container, toyVentureGoR303SignupDone));
  await m.user.click(expectPresent(m.container, toyVentureGoR302ReportLink));
  await waitFor(() => expect(currentPath()).toBe('/report'));
  await submitDated('2027-05-04', m);
  await waitFor(() => expectPresent(m.container, toyVentureGoR304ReportDone));
}

describe('동의 선택과 분석 이벤트', () => {
  it('TC-toy-venture-go-r3-020 동의 전에 난 새 이벤트는 동의 뒤에 나간다', async () => {
    const m = await openReport();
    await submitDated('2027-05-04', m);
    await waitFor(() => expectPresent(m.container, toyVentureGoR304ReportDone));

    expect(m.createTransport).toHaveBeenCalledTimes(0);
    expect(m.transport.sent).toEqual([]);

    await m.user.click(expectPresent(m.container, toyVentureGoR301ConsentAcceptButton));

    await waitFor(() => expect(m.transport.sent).toHaveLength(4));
    expect(m.createTransport).toHaveBeenCalledTimes(1);
    expect(m.transport.sent.map((event) => event.name)).toEqual([
      'school_select_view',
      'plan_calculated',
      'schedule_report_click',
      'schedule_report_submit',
    ]);
    expect(m.transport.sent[1]?.params).toEqual({
      region_code: 'B10',
      school_level: 'elementary',
      leave_days: 2,
      max_streak_days: 3,
      closure_days: 1,
      partial_grade_days: 1,
      data_load_date: '2027-04-28',
    });
    expect(m.transport.sent[3]?.params).toEqual({
      wrong_date: '2027-05-04',
      date_kind: 'partial_grade',
      region_code: 'B10',
      data_load_date: '2027-04-28',
    });
    expect(m.store.loadConsent()).toBe('granted');
  });

  it('TC-toy-venture-go-r3-021 거절하면 새 이벤트도 나가지 않는다', async () => {
    const store = createMemoryPlannerStore();
    store.saveSchool(school);
    const first = mountApp({ store, initialPath: '/' });
    await first.user.click(expectPresent(first.container, toyVentureGoR301ConsentRejectButton));
    await runFlow(first);

    const second = reenter(first);
    expect(el(second.container, toyVentureGoR301ConsentBanner)).toBeNull();
    await runFlow(second);

    for (const m of [first, second]) {
      expect(m.createTransport).toHaveBeenCalledTimes(0);
      expect(m.transport.sent).toEqual([]);
    }
    expect(store.loadConsent()).toBe('denied');
  });
});
