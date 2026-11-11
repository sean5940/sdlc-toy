import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlannerOffline, PlannerServerError, createHttpPlannerApi } from '../../src/api/plannerApi';
import type { School } from '../../src/core/school';
import { createMemoryPlannerStore } from '../../src/storage/plannerStore';
import { currentPath } from '../../src/ui/MemoryPlannerApp';
import {
  byUxKey,
  toyVentureGoR301CalculateButton,
  toyVentureGoR301LeaveDaysInput,
  toyVentureGoR301RequestError,
  toyVentureGoR301RetryButton,
  toyVentureGoR301SchoolSearchButton,
  toyVentureGoR301SchoolSearchInput,
  toyVentureGoR301SelectedSchoolLabel,
  toyVentureGoR302PricingOpenButton,
  toyVentureGoR302ReportLink,
  toyVentureGoR303EmailInput,
  toyVentureGoR303PrivacyCheckbox,
  toyVentureGoR303SignupButton,
  toyVentureGoR303SignupDone,
  toyVentureGoR303SignupError,
  toyVentureGoR303SignupRetryButton,
  toyVentureGoR304BackToResultLink,
  toyVentureGoR304ReasonNotFit,
  toyVentureGoR304ReportDone,
  toyVentureGoR304ReportSubmitButton,
  toyVentureGoR306CalculateButton,
  toyVentureGoR306LeaveDaysInput,
} from '../../src/ui/uxKeys';
import {
  cal006,
  createFakeApi,
  deferred,
  el,
  expectPresent,
  mountApp,
  openResult,
  school,
  text,
} from './acceptanceHelpers';

async function waitForKey(container: HTMLElement, key: string) {
  await waitFor(() => expect(container.querySelector(byUxKey(key))).not.toBeNull());
}

// 스텁에는 상태 코드를 받는 생성자가 없어 타입만 맞춘다.
function serverError(status: number): PlannerServerError {
  return new (PlannerServerError as unknown as new (status: number) => PlannerServerError)(status);
}

function isDisabled(element: HTMLElement): boolean {
  return (element as HTMLButtonElement).disabled;
}

describe('요청 상태', () => {
  it('TC-toy-venture-go-r2-031 요청 중에는 진행 표시가 보인다', async () => {
    // (가) 학교 검색
    const searchDone = deferred<School[]>();
    const searchApi = createFakeApi({ searchSchools: () => searchDone.promise });
    const search = mountApp({ api: searchApi });
    await search.user.type(expectPresent(search.container, toyVentureGoR301SchoolSearchInput), '예시');
    await search.user.click(expectPresent(search.container, toyVentureGoR301SchoolSearchButton));
    await search.user.click(expectPresent(search.container, toyVentureGoR301SchoolSearchButton));
    const searchButton = expectPresent(search.container, toyVentureGoR301SchoolSearchButton);
    expect(isDisabled(searchButton)).toBe(true);
    expect(text(searchButton)).toContain('찾는 중');
    expect(searchApi.calls.searchSchools).toHaveLength(1);
    searchDone.resolve([school]);
    await waitFor(() => expect(isDisabled(expectPresent(search.container, toyVentureGoR301SchoolSearchButton))).toBe(false));
    search.unmount();

    // (나) 계산 (다) 신고 보내기 (라) 사전 등록
    const calendarDone = deferred<typeof cal006>();
    const reportDone = deferred<void>();
    const signupDone = deferred<void>();
    const store = createMemoryPlannerStore();
    store.saveSchool(school);
    const api = createFakeApi({
      fetchCalendar: () => calendarDone.promise,
      submitReport: () => reportDone.promise,
      preregister: () => signupDone.promise,
    });
    const flow = mountApp({ api, store });
    const { container, user } = flow;
    await user.type(expectPresent(container, toyVentureGoR301LeaveDaysInput), '2');
    await user.click(expectPresent(container, toyVentureGoR301CalculateButton));
    await user.click(expectPresent(container, toyVentureGoR301CalculateButton));
    const calculate = expectPresent(container, toyVentureGoR301CalculateButton);
    expect(isDisabled(calculate)).toBe(true);
    expect(text(calculate)).toContain('계산하는 중');
    expect(api.calls.fetchCalendar).toHaveLength(1);
    calendarDone.resolve(cal006);
    await waitFor(() => expect(currentPath()).toBe('/result'));

    await user.click(expectPresent(container, toyVentureGoR302ReportLink));
    await user.click(expectPresent(container, toyVentureGoR304ReasonNotFit));
    await user.click(expectPresent(container, toyVentureGoR304ReportSubmitButton));
    await user.click(expectPresent(container, toyVentureGoR304ReportSubmitButton));
    const submit = expectPresent(container, toyVentureGoR304ReportSubmitButton);
    expect(isDisabled(submit)).toBe(true);
    expect(text(submit)).toContain('보내는 중');
    expect(api.calls.submitReport).toHaveLength(1);
    reportDone.resolve();
    await waitForKey(container, toyVentureGoR304ReportDone);

    await user.click(expectPresent(container, toyVentureGoR304BackToResultLink));
    await waitFor(() => expect(currentPath()).toBe('/result'));
    await user.click(expectPresent(container, toyVentureGoR302PricingOpenButton));
    await user.click(expectPresent(container, toyVentureGoR303PrivacyCheckbox));
    await user.type(expectPresent(container, toyVentureGoR303EmailInput), 'parent@example.com');
    await user.click(expectPresent(container, toyVentureGoR303SignupButton));
    await user.click(expectPresent(container, toyVentureGoR303SignupButton));
    const signup = expectPresent(container, toyVentureGoR303SignupButton);
    expect(isDisabled(signup)).toBe(true);
    expect(text(signup)).toContain('등록하는 중');
    expect(api.calls.preregister).toHaveLength(1);
    signupDone.resolve();
    await waitForKey(container, toyVentureGoR303SignupDone);
    flow.unmount();

    // 학교별 안내 페이지 계산 버튼
    const guideCalendarDone = deferred<typeof cal006>();
    const guideApi = createFakeApi({ fetchCalendar: () => guideCalendarDone.promise });
    const guide = mountApp({ api: guideApi, initialPath: '/schools/7010001', guideSchool: school });
    await guide.user.type(expectPresent(guide.container, toyVentureGoR306LeaveDaysInput), '2');
    await guide.user.click(expectPresent(guide.container, toyVentureGoR306CalculateButton));
    await guide.user.click(expectPresent(guide.container, toyVentureGoR306CalculateButton));
    const guideCalculate = expectPresent(guide.container, toyVentureGoR306CalculateButton);
    expect(isDisabled(guideCalculate)).toBe(true);
    expect(text(guideCalculate)).toContain('계산하는 중');
    expect(guideApi.calls.fetchCalendar).toHaveLength(1);
    guideCalendarDone.resolve(cal006);
    await waitFor(() => expect(currentPath()).toBe('/result'));
  });

  it('TC-toy-venture-go-r2-032 실패하면 입력을 남긴 채 다시 시도할 수 있다', async () => {
    let attempts = 0;
    const api = createFakeApi({
      fetchCalendar: () => {
        attempts += 1;
        return attempts === 1 ? Promise.reject(serverError(500)) : Promise.resolve(cal006);
      },
    });
    const store = createMemoryPlannerStore();
    store.saveSchool(school);
    const { container, user } = mountApp({ api, store });

    const input = expectPresent(container, toyVentureGoR301LeaveDaysInput) as HTMLInputElement;
    await user.type(input, '2');
    await user.click(expectPresent(container, toyVentureGoR301CalculateButton));
    await waitForKey(container, toyVentureGoR301RequestError);

    expect(currentPath()).toBe('/');
    expect(text(expectPresent(container, toyVentureGoR301RequestError))).toBe('잠시 후 다시 시도해 주세요');
    const retry = expectPresent(container, toyVentureGoR301RetryButton);
    expect(text(retry)).toBe('다시 시도');
    expect(text(el(container, toyVentureGoR301SelectedSchoolLabel))).toContain('예시초등학교');
    expect(input.value).toBe('2');

    await user.click(retry);
    await waitFor(() => expect(currentPath()).toBe('/result'));

    expect(api.calls.fetchCalendar).toHaveLength(2);
    expect(api.calls.fetchCalendar[1]).toEqual(api.calls.fetchCalendar[0]);
  });

  it('TC-toy-venture-go-r2-033 연결이 끊기면 연결 안내가 보인다', async () => {
    // (가) 학교 검색
    const searchApi = createFakeApi({ searchSchools: () => Promise.reject(new PlannerOffline()) });
    const search = mountApp({ api: searchApi });
    const searchInput = expectPresent(search.container, toyVentureGoR301SchoolSearchInput) as HTMLInputElement;
    await search.user.type(searchInput, '예시');
    await search.user.click(expectPresent(search.container, toyVentureGoR301SchoolSearchButton));
    await waitForKey(search.container, toyVentureGoR301RequestError);
    expect(text(expectPresent(search.container, toyVentureGoR301RequestError))).toBe('연결이 끊겼어요');
    expectPresent(search.container, toyVentureGoR301RetryButton);
    expect(searchInput.value).toBe('예시');
    search.unmount();

    // (나) 사전 등록
    const signupApi = createFakeApi({ preregister: () => Promise.reject(new PlannerOffline()) });
    const result = await openResult(2, cal006, { api: signupApi });
    const { container, user } = result;
    await user.click(expectPresent(container, toyVentureGoR302PricingOpenButton));
    const checkbox = expectPresent(container, toyVentureGoR303PrivacyCheckbox) as HTMLInputElement;
    await user.click(checkbox);
    const email = expectPresent(container, toyVentureGoR303EmailInput) as HTMLInputElement;
    await user.type(email, 'parent@example.com');
    await user.click(expectPresent(container, toyVentureGoR303SignupButton));
    await waitForKey(container, toyVentureGoR303SignupError);
    expect(text(expectPresent(container, toyVentureGoR303SignupError))).toBe('연결이 끊겼어요');
    expectPresent(container, toyVentureGoR303SignupRetryButton);
    expect(email.value).toBe('parent@example.com');
    expect(checkbox.checked).toBe(true);

    // (다) HTTP 층
    const offlineApi = createHttpPlannerApi({ isOnline: () => false, fetchImpl: async () => new Response('[]') });
    const failedFetchApi = createHttpPlannerApi({ fetchImpl: () => Promise.reject(new TypeError('Failed to fetch')) });
    for (const httpApi of [offlineApi, failedFetchApi]) {
      const rejected = await httpApi.searchSchools('예시').then(
        () => null,
        (e: unknown) => e,
      );
      expect(rejected).toBeInstanceOf(PlannerOffline);
    }
  });
});
