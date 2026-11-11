import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlannerOffline, PlannerServerError, createHttpPlannerApi } from '../../../src/api/plannerApi';
import type { ReportPayload } from '../../../src/api/plannerApi';
import { createMemoryPlannerStore } from '../../../src/storage/plannerStore';
import { currentPath } from '../../../src/ui/MemoryPlannerApp';
import {
  toyVentureGoR301CalculateButton,
  toyVentureGoR301LeaveDaysInput,
  toyVentureGoR301RequestError,
  toyVentureGoR301RetryButton,
  toyVentureGoR301SelectedSchoolLabel,
  toyVentureGoR304DateKind,
  toyVentureGoR304ReasonWrongSchedule,
  toyVentureGoR304ReportDone,
  toyVentureGoR304ReportSubmitButton,
  toyVentureGoR304RequestError,
  toyVentureGoR304RetryButton,
  toyVentureGoR304SelectedDate,
} from '../../../src/ui/uxKeys';
import { calA, createFakeApi, dateButton, deferred, el, expectPresent, mountApp, openReport, school, submitDated, text } from './r3Helpers';

const partialReport: ReportPayload = { reason: 'wrong_schedule', wrongDate: '2027-05-04', dateKind: 'partial_grade' };

// 사유 칸이 라디오 입력 자체인지 입력을 감싼 요소인지 TC 본문이 정하지 않아 둘 다 읽는다.
function isChecked(element: HTMLElement): boolean {
  if (element instanceof HTMLInputElement) return element.checked;
  return element.querySelector('input')?.checked ?? false;
}

describe('신고 진행·실패·끊김 상태', () => {
  it('TC-toy-venture-go-r3-023 신고 전송 중에는 진행 표시가 보인다', async () => {
    const gate = deferred<void>();
    const api = createFakeApi({ submitReport: () => gate.promise });
    const m = await openReport(2, calA, { api });
    await submitDated('2027-05-04', m);

    const submit = expectPresent(m.container, toyVentureGoR304ReportSubmitButton) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    expect(text(submit)).toContain('보내는 중');
    expect(text(expectPresent(m.container, toyVentureGoR304SelectedDate))).toContain('2027-05-04');

    await m.user.click(submit);

    expect(api.calls.submitReport).toHaveLength(1);
    gate.resolve();
    await waitFor(() => expectPresent(m.container, toyVentureGoR304ReportDone));
  });

  it('TC-toy-venture-go-r3-024 신고가 실패하면 고른 사유와 날짜가 남는다', async () => {
    let n = 0;
    const api = createFakeApi({
      submitReport: () => (n++ === 0 ? Promise.reject(new PlannerServerError(500)) : Promise.resolve()),
    });
    const m = await openReport(2, calA, { api });
    await submitDated('2027-05-04', m);

    await waitFor(() => expectPresent(m.container, toyVentureGoR304RequestError));
    expect(text(expectPresent(m.container, toyVentureGoR304RequestError))).toBe('잠시 후 다시 시도해 주세요');
    expect(text(expectPresent(m.container, toyVentureGoR304RetryButton))).toBe('다시 시도');
    expect(isChecked(expectPresent(m.container, toyVentureGoR304ReasonWrongSchedule))).toBe(true);
    expect(text(expectPresent(m.container, toyVentureGoR304SelectedDate))).toContain('2027-05-04');
    expect(text(expectPresent(m.container, toyVentureGoR304DateKind))).toBe('일부 학년(계산에서 뺀 날)');
    expect(dateButton('2027-05-04', m.container).getAttribute('aria-pressed')).toBe('true');
    expect(el(m.container, toyVentureGoR304ReportDone)).toBeNull();

    await m.user.click(expectPresent(m.container, toyVentureGoR304RetryButton));

    await waitFor(() => expectPresent(m.container, toyVentureGoR304ReportDone));
    expect(text(expectPresent(m.container, toyVentureGoR304ReportDone))).toBe('신고가 접수됐어요');
    expect(api.calls.submitReport).toEqual([partialReport, partialReport]);
  });

  it('TC-toy-venture-go-r3-025 연결이 끊기면 연결 안내가 보인다', async () => {
    // (가) 신고를 보내다 끊긴 경우
    const reportApi = createFakeApi({ submitReport: () => Promise.reject(new PlannerOffline()) });
    const reportScreen = await openReport(2, calA, { api: reportApi });
    await submitDated('2027-05-04', reportScreen);

    await waitFor(() => expectPresent(reportScreen.container, toyVentureGoR304RequestError));
    expect(text(expectPresent(reportScreen.container, toyVentureGoR304RequestError))).toBe('연결이 끊겼어요');
    expectPresent(reportScreen.container, toyVentureGoR304RetryButton);
    expect(isChecked(expectPresent(reportScreen.container, toyVentureGoR304ReasonWrongSchedule))).toBe(true);
    expect(text(expectPresent(reportScreen.container, toyVentureGoR304SelectedDate))).toContain('2027-05-04');
    reportScreen.unmount();

    // (나) 계산하다 끊긴 경우
    const store = createMemoryPlannerStore();
    store.saveSchool(school);
    const calculateApi = createFakeApi({ fetchCalendar: () => Promise.reject(new PlannerOffline()) });
    const home = mountApp({ api: calculateApi, store, initialPath: '/' });
    const leaveInput = expectPresent(home.container, toyVentureGoR301LeaveDaysInput) as HTMLInputElement;
    await home.user.type(leaveInput, '2');
    await home.user.click(expectPresent(home.container, toyVentureGoR301CalculateButton));

    await waitFor(() => expectPresent(home.container, toyVentureGoR301RequestError));
    expect(currentPath()).toBe('/');
    expect(text(expectPresent(home.container, toyVentureGoR301RequestError))).toBe('연결이 끊겼어요');
    expectPresent(home.container, toyVentureGoR301RetryButton);
    expect(text(expectPresent(home.container, toyVentureGoR301SelectedSchoolLabel))).toContain('예시초등학교');
    expect((expectPresent(home.container, toyVentureGoR301LeaveDaysInput) as HTMLInputElement).value).toBe('2');

    // (다) HTTP 층은 스텁에서도 통과하므로 맨 뒤에 둔다
    const fetchCalls: string[] = [];
    const fetchImpl: typeof fetch = async (input) => {
      fetchCalls.push(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
      return new Response('{}', { status: 201 });
    };
    const httpApi = createHttpPlannerApi({ isOnline: () => false, fetchImpl });
    await expect(httpApi.submitReport(partialReport)).rejects.toBeInstanceOf(PlannerOffline);
    expect(fetchCalls).toHaveLength(0);
  });
});
