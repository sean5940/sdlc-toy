import { act, render, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConsentGatedAnalytics } from '../analytics/consentAnalytics';
import { PlannerOffline, PlannerServerError } from '../api/plannerApi';
import type { PlannerApi, ReportPayload } from '../api/plannerApi';
import type { PlannerCalendar } from '../core/plannerCalendar';
import type { School } from '../core/school';
import { createMemoryPlannerStore } from '../storage/plannerStore';
import { PlannerProvider, usePlanner } from './PlannerProvider';
import { focusCalendarEntry, ReportCalendar } from './ReportCalendar';
import { ReportScreen } from './screens';
import {
  byUxKey,
  toyVentureGoR304BackToResultLink,
  toyVentureGoR304CalendarNextButton,
  toyVentureGoR304CalendarPrevButton,
  toyVentureGoR304DateCalendar,
  toyVentureGoR304DateHint,
  toyVentureGoR304DateKind,
  toyVentureGoR304DateRequired,
  toyVentureGoR304ReasonNotFit,
  toyVentureGoR304ReasonOther,
  toyVentureGoR304ReasonRequired,
  toyVentureGoR304ReasonWrongSchedule,
  toyVentureGoR304ReportDone,
  toyVentureGoR304ReportSubmitButton,
  toyVentureGoR304RequestError,
  toyVentureGoR304RetryButton,
  toyVentureGoR304SelectedDate,
} from './uxKeys';

type Outcome = 'ok' | 'offline' | 'server' | 'pending';

const school: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};

// 2027-05-01 은 토요일이다. 계산 기간은 05-01 ~ 05-09 이다.
// 05-03 은 전 학년 휴업일, 05-04 는 1·2학년만 쉬는 날, 05-05 는 공휴일, 05-07 은 행이 없는 수업일이다.
const mayCalendar: PlannerCalendar = {
  scheduleEnd: '2027-05-09',
  schoolClosures: [],
  holidays: ['2027-05-05'],
  scheduleRows: [
    { date: '2027-05-03', category: '휴업일', eventName: '재량휴업일', grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'], loadedAt: null },
    { date: '2027-05-04', category: '휴업일', eventName: '체험학습', grades: ['Y', 'Y', 'N', 'N', 'N', 'N'], loadedAt: null },
  ],
};

// 학사일정이 아직 공개되지 않은 학교다. 이 자료로 계산하면 계산 기간이 없다.
const unpublishedCalendar: PlannerCalendar = { scheduleEnd: null, schoolClosures: [], holidays: [] };

// 요청마다 outcomes 의 다음 값으로 끝난다. 'pending' 은 끝나지 않는 요청이다.
// calendar 를 주면 그 학사일정으로 계산해 결과를 만든 뒤 화면을 보인다. null 이면 결과 없이 연다.
async function mount(outcomes: Outcome[], calendar: PlannerCalendar | null = mayCalendar) {
  const sent: ReportPayload[] = [];
  const api: PlannerApi = {
    searchSchools: async () => [],
    lookupSchool: async () => null,
    fetchCalendar: async () => calendar ?? unpublishedCalendar,
    preregister: async () => {},
    submitReport: async (report) => {
      const outcome = outcomes[sent.length] ?? 'ok';
      sent.push(report);
      if (outcome === 'offline') throw new PlannerOffline();
      if (outcome === 'server') throw new PlannerServerError(500);
      if (outcome === 'pending') await new Promise<void>(() => {});
    },
  };
  const paths: string[] = [];
  const store = createMemoryPlannerStore();
  const analytics = new ConsentGatedAnalytics({ store, createTransport: () => null });
  const logEvent = vi.spyOn(analytics, 'logEvent');
  let calculate!: (school: School, leaveDays: number) => Promise<void>;
  function Probe(): null {
    calculate = usePlanner().calculate;
    return null;
  }
  const view = render(
    <PlannerProvider
      api={api}
      store={store}
      analytics={analytics}
      navigator={{ push: (path) => paths.push(path), replace: (path) => paths.push(path) }}
      today="2027-05-01"
    >
      <Probe />
      <ReportScreen />
    </PlannerProvider>,
  );
  if (calendar !== null) {
    await act(() => calculate(school, 2));
    // 결과가 생기기 전의 첫 화면 이동과 계산 뒤 결과 화면 이동은 신고 화면 동작이 아니라 지운다.
    paths.length = 0;
  }
  const key = (uxKey: string) => view.container.querySelector<HTMLElement>(byUxKey(uxKey));
  const need = (uxKey: string): HTMLElement => {
    const element = key(uxKey);
    if (element === null) throw new Error(`${uxKey} 가 화면에 없습니다`);
    return element;
  };
  const radioOf = (uxKey: string) => need(uxKey).querySelector('input') as HTMLInputElement;
  const dateButton = (label: string) => within(need(toyVentureGoR304DateCalendar)).getByRole('button', { name: label });
  const submitEvents = () => logEvent.mock.calls.filter(([name]) => name === 'schedule_report_submit');
  return { container: view.container, sent, paths, key, need, radioOf, dateButton, submitEvents, user: userEvent.setup() };
}

// 날짜 버튼만 접근 이름 순서대로 모은다. 달 넘김 버튼은 Key 가 있어 빠진다.
function dateButtonNames(calendar: HTMLElement): string[] {
  return Array.from(calendar.querySelectorAll('button'))
    .filter((button) => !button.hasAttribute('data-ux-key'))
    .map((button) => button.getAttribute('aria-label') ?? '');
}

describe('ReportScreen 사유 선택', () => {
  it('사유를 고르지 않고 신고 보내기를 누르면 요청 없이 안내가 보이고 첫 사유로 초점이 간다', async () => {
    const { sent, key, need, radioOf, user } = await mount([]);

    await user.click(need(toyVentureGoR304ReportSubmitButton));
    await user.click(need(toyVentureGoR304ReportSubmitButton));

    expect(sent).toHaveLength(0);
    expect(need(toyVentureGoR304ReasonRequired).textContent).toBe('사유를 하나 골라 주세요');
    expect(document.activeElement).toBe(document.querySelector('input[type="radio"]'));
    // 안내는 버튼 위에 있다.
    const follows = need(toyVentureGoR304ReasonRequired).compareDocumentPosition(need(toyVentureGoR304ReportSubmitButton));
    expect(follows & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.click(need(toyVentureGoR304ReasonNotFit));
    expect(radioOf(toyVentureGoR304ReasonNotFit).checked).toBe(true);
    expect(key(toyVentureGoR304ReasonRequired)).toBeNull();
  });
});

describe('ReportScreen 보내기', () => {
  it('요청이 끝나기 전에 신고 보내기를 두 번 눌러도 요청은 한 번이고 버튼은 보내는 중으로 막힌다', async () => {
    const { sent, need, radioOf, user } = await mount(['pending']);

    await user.click(need(toyVentureGoR304ReasonOther));
    await user.click(need(toyVentureGoR304ReportSubmitButton));
    await user.click(need(toyVentureGoR304ReportSubmitButton));

    const button = need(toyVentureGoR304ReportSubmitButton) as HTMLButtonElement;
    expect(sent).toEqual([{ reason: 'other', wrongDate: null, dateKind: null }]);
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe('보내는 중');
    expect(radioOf(toyVentureGoR304ReasonOther).checked).toBe(true);
  });

  it('서버가 실패하면 잠시 후 다시 시도해 달라는 안내가 보이고 고른 사유가 남는다', async () => {
    const { need, radioOf, user } = await mount(['server']);

    await user.click(need(toyVentureGoR304ReasonNotFit));
    await user.click(need(toyVentureGoR304ReportSubmitButton));

    await waitFor(() => expect(need(toyVentureGoR304RequestError).textContent).toBe('잠시 후 다시 시도해 주세요'));
    expect(radioOf(toyVentureGoR304ReasonNotFit).checked).toBe(true);
  });

  it('연결이 끊기면 연결이 끊겼다는 안내가 보인다', async () => {
    const { need, user } = await mount(['offline']);

    await user.click(need(toyVentureGoR304ReasonOther));
    await user.click(need(toyVentureGoR304ReportSubmitButton));

    await waitFor(() => expect(need(toyVentureGoR304RequestError).textContent).toBe('연결이 끊겼어요'));
  });

  it('실패한 뒤 다시 시도를 누르면 같은 사유로 다시 보내고 성공하면 접수 완료가 보인다', async () => {
    const { sent, need, user } = await mount(['server', 'ok']);

    await user.click(need(toyVentureGoR304ReasonNotFit));
    await user.click(need(toyVentureGoR304ReportSubmitButton));
    await waitFor(() => expect(need(toyVentureGoR304RetryButton)).toBeTruthy());
    await user.click(need(toyVentureGoR304RetryButton));

    await waitFor(() => expect(need(toyVentureGoR304ReportDone).textContent).toBe('신고가 접수됐어요'));
    const notFit = { reason: 'not_fit', wrongDate: null, dateKind: null };
    expect(sent).toEqual([notFit, notFit]);
  });

  it('접수된 뒤 결과로 돌아가기를 누르면 결과 화면 경로로 이동한다', async () => {
    const { paths, need, user } = await mount(['ok']);

    await user.click(need(toyVentureGoR304ReasonOther));
    await user.click(need(toyVentureGoR304ReportSubmitButton));
    await waitFor(() => expect(need(toyVentureGoR304BackToResultLink)).toBeTruthy());
    await user.click(need(toyVentureGoR304BackToResultLink));

    expect(paths).toEqual(['/result']);
  });
});

describe('ReportScreen 틀린 날짜', () => {
  it('계산 기간 안 아홉 날만 버튼이고 같은 달의 밖 날짜는 가로줄 글자다', async () => {
    const { need } = await mount([]);

    const calendar = need(toyVentureGoR304DateCalendar);
    expect(dateButtonNames(calendar)).toEqual([
      '2027년 5월 1일',
      '2027년 5월 2일',
      '2027년 5월 3일',
      '2027년 5월 4일',
      '2027년 5월 5일',
      '2027년 5월 6일',
      '2027년 5월 7일',
      '2027년 5월 8일',
      '2027년 5월 9일',
    ]);
    // 5월 10일부터 31일까지 스물두 날은 누를 수 없는 가로줄 글자다.
    const struck = Array.from(calendar.querySelectorAll('.line-through')).map((cell) => cell.textContent);
    expect(struck).toHaveLength(22);
    expect(struck[0]).toBe('10');
    expect(struck[21]).toBe('31');
  });

  it('날짜를 누르면 고른 날짜 줄에 그 날짜와 종류 글자가 보이고 날짜 버튼이 눌린 상태가 된다', async () => {
    const { need, dateButton, user } = await mount([]);

    const cases = [
      { date: '2027-05-03', label: '2027년 5월 3일', kind: '학교 휴업일' },
      { date: '2027-05-05', label: '2027년 5월 5일', kind: '공휴일·주말' },
      { date: '2027-05-04', label: '2027년 5월 4일', kind: '일부 학년(계산에서 뺀 날)' },
      { date: '2027-05-07', label: '2027년 5월 7일', kind: '수업일' },
    ];
    for (const { date, label, kind } of cases) {
      await user.click(dateButton(label));

      expect(need(toyVentureGoR304SelectedDate).textContent).toBe(date);
      expect(need(toyVentureGoR304DateKind).textContent).toBe(kind);
      expect(dateButton(label).getAttribute('aria-pressed')).toBe('true');
    }
    expect(dateButton('2027년 5월 3일').getAttribute('aria-pressed')).toBe('false');
  });

  it('날짜를 고르기 전에는 아직 고르지 않았어요가 보이고 종류 글자는 없다', async () => {
    const { key, need } = await mount([]);

    expect(need(toyVentureGoR304SelectedDate).textContent).toBe('아직 고르지 않았어요');
    expect(key(toyVentureGoR304DateKind)).toBeNull();
  });

  it('사유가 추천이 맞지 않는 쪽이어도 날짜를 골랐으면 신고에 날짜와 종류가 실린다', async () => {
    const { sent, need, dateButton, user } = await mount([]);

    await user.click(need(toyVentureGoR304ReasonNotFit));
    await user.click(dateButton('2027년 5월 4일'));
    await user.click(need(toyVentureGoR304ReportSubmitButton));

    expect(sent).toEqual([{ reason: 'not_fit', wrongDate: '2027-05-04', dateKind: 'partial_grade' }]);
  });

  it('결과 없이 열면 첫 화면으로 바꾸고 아무것도 그리지 않는다', async () => {
    const { container, paths } = await mount([], null);

    expect(paths).toEqual(['/']);
    expect(container.innerHTML).toBe('');
  });

  it('계산 기간이 없는 결과는 달력에 날짜 버튼도 날짜 도움말도 없다', async () => {
    const { key, need } = await mount([], unpublishedCalendar);

    expect(need(toyVentureGoR304DateCalendar).querySelectorAll('button')).toHaveLength(0);
    expect(key(toyVentureGoR304DateHint)).toBeNull();
    expect(need(toyVentureGoR304SelectedDate).textContent).toBe('아직 고르지 않았어요');
  });
});

describe('ReportScreen 보내기 전 날짜 검사', () => {
  it('학사일정이 틀렸어요 사유에 날짜가 없으면 요청 없이 틀린 날짜를 골라 주세요가 보이고 초점이 달력으로 간다', async () => {
    const { sent, need, user } = await mount([]);

    await user.click(need(toyVentureGoR304ReasonWrongSchedule));
    await user.click(need(toyVentureGoR304ReportSubmitButton));

    expect(sent).toHaveLength(0);
    expect(need(toyVentureGoR304DateRequired).textContent).toBe('틀린 날짜를 골라 주세요');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('2027년 5월 1일');
    expect(need(toyVentureGoR304DateCalendar).contains(document.activeElement)).toBe(true);
  });

  it('날짜 안내가 보인 뒤 다른 사유로 바꾸면 안내가 사라진다', async () => {
    const { key, need, user } = await mount([]);

    await user.click(need(toyVentureGoR304ReasonWrongSchedule));
    await user.click(need(toyVentureGoR304ReportSubmitButton));
    expect(key(toyVentureGoR304DateRequired)).not.toBeNull();
    await user.click(need(toyVentureGoR304ReasonOther));

    expect(key(toyVentureGoR304DateRequired)).toBeNull();
  });

  it('날짜 안내가 보인 뒤 날짜를 고르면 안내가 사라진다', async () => {
    const { key, need, dateButton, user } = await mount([]);

    await user.click(need(toyVentureGoR304ReasonWrongSchedule));
    await user.click(need(toyVentureGoR304ReportSubmitButton));
    expect(key(toyVentureGoR304DateRequired)).not.toBeNull();
    await user.click(dateButton('2027년 5월 4일'));

    expect(key(toyVentureGoR304DateRequired)).toBeNull();
  });

  it('사유도 날짜도 없이 보내면 사유 안내만 보이고 날짜 안내는 없다', async () => {
    const { key, need, user } = await mount([]);

    await user.click(need(toyVentureGoR304ReportSubmitButton));

    expect(key(toyVentureGoR304ReasonRequired)).not.toBeNull();
    expect(key(toyVentureGoR304DateRequired)).toBeNull();
  });

  it('날짜 없이 보낸 신고가 실패한 뒤 학사일정이 틀렸어요로 바꿔 다시 시도를 누르면 요청 없이 날짜 안내가 보이고 초점이 달력으로 간다', async () => {
    const { sent, need, user } = await mount(['server']);

    await user.click(need(toyVentureGoR304ReasonOther));
    await user.click(need(toyVentureGoR304ReportSubmitButton));
    await waitFor(() => expect(need(toyVentureGoR304RetryButton)).toBeTruthy());
    await user.click(need(toyVentureGoR304ReasonWrongSchedule));
    await user.click(need(toyVentureGoR304RetryButton));

    expect(sent).toEqual([{ reason: 'other', wrongDate: null, dateKind: null }]);
    expect(need(toyVentureGoR304DateRequired).textContent).toBe('틀린 날짜를 골라 주세요');
    expect(need(toyVentureGoR304DateCalendar).contains(document.activeElement)).toBe(true);
  });

  it('계산 기간이 없는 결과에서 학사일정이 틀렸어요 사유는 날짜 안내를 보이고 요청하지 않는다', async () => {
    const { sent, need, user } = await mount([], unpublishedCalendar);

    await user.click(need(toyVentureGoR304ReasonWrongSchedule));
    await user.click(need(toyVentureGoR304ReportSubmitButton));

    expect(sent).toHaveLength(0);
    expect(need(toyVentureGoR304DateRequired).textContent).toBe('틀린 날짜를 골라 주세요');
  });
});

describe('ReportScreen 신고 접수 이벤트', () => {
  it('날짜를 고른 신고가 접수되면 날짜·종류·지역 코드·자료 날짜 네 칸만 실어 한 번 보낸다', async () => {
    const { need, dateButton, submitEvents, user } = await mount(['ok']);

    await user.click(need(toyVentureGoR304ReasonWrongSchedule));
    await user.click(dateButton('2027년 5월 4일'));
    await user.click(need(toyVentureGoR304ReportSubmitButton));
    await waitFor(() => expect(need(toyVentureGoR304ReportDone)).toBeTruthy());

    expect(submitEvents()).toHaveLength(1);
    const params = submitEvents()[0]?.[1];
    expect(params).toEqual({
      wrong_date: '2027-05-04',
      date_kind: 'partial_grade',
      region_code: 'B10',
      data_load_date: 'unknown',
    });
    expect(Object.keys(params ?? {})).toHaveLength(4);
    expect(JSON.stringify(params)).not.toContain('7010001');
    expect(JSON.stringify(params)).not.toContain('예시초등학교');
  });

  it('날짜 없이 접수된 신고에는 보내지 않는다', async () => {
    const { need, submitEvents, user } = await mount(['ok']);

    await user.click(need(toyVentureGoR304ReasonOther));
    await user.click(need(toyVentureGoR304ReportSubmitButton));
    await waitFor(() => expect(need(toyVentureGoR304ReportDone)).toBeTruthy());

    expect(submitEvents()).toHaveLength(0);
  });

  it('날짜를 고른 신고가 실패하면 보내지 않고 다시 시도가 성공한 뒤에 한 번 보낸다', async () => {
    const { need, dateButton, submitEvents, user } = await mount(['server', 'ok']);

    await user.click(need(toyVentureGoR304ReasonWrongSchedule));
    await user.click(dateButton('2027년 5월 3일'));
    await user.click(need(toyVentureGoR304ReportSubmitButton));
    await waitFor(() => expect(need(toyVentureGoR304RetryButton)).toBeTruthy());
    expect(submitEvents()).toHaveLength(0);

    await user.click(need(toyVentureGoR304RetryButton));
    await waitFor(() => expect(need(toyVentureGoR304ReportDone)).toBeTruthy());

    expect(submitEvents()).toHaveLength(1);
    expect(submitEvents()[0]?.[1]).toMatchObject({ wrong_date: '2027-05-03', date_kind: 'closure' });
  });
});

describe('ReportCalendar 달 넘김', () => {
  const period = { start: '2027-05-28', end: '2027-06-03' };

  function renderCalendar(selected: string | null) {
    const view = render(<ReportCalendar period={period} selected={selected} onSelect={() => {}} />);
    const button = (uxKey: string) => view.container.querySelector(byUxKey(uxKey)) as HTMLButtonElement;
    const calendar = view.container.querySelector(byUxKey(toyVentureGoR304DateCalendar)) as HTMLElement;
    return { calendar, button };
  }

  it('계산 기간이 두 달에 걸치면 시작 달을 보이고 이전 달은 막혀 있다가 다음 달로 넘기면 반대가 된다', async () => {
    const { calendar, button } = renderCalendar(null);

    expect(dateButtonNames(calendar)[0]).toBe('2027년 5월 28일');
    expect(button(toyVentureGoR304CalendarPrevButton).disabled).toBe(true);
    expect(button(toyVentureGoR304CalendarNextButton).disabled).toBe(false);

    await userEvent.setup().click(button(toyVentureGoR304CalendarNextButton));

    expect(dateButtonNames(calendar)).toEqual(['2027년 6월 1일', '2027년 6월 2일', '2027년 6월 3일']);
    expect(button(toyVentureGoR304CalendarPrevButton).disabled).toBe(false);
    expect(button(toyVentureGoR304CalendarNextButton).disabled).toBe(true);
  });

  it('계산 기간의 끝이 시작보다 앞이면 날짜 버튼 없는 빈 달력을 그린다', () => {
    const view = render(<ReportCalendar period={{ start: '2027-06-03', end: '2027-05-28' }} selected={null} onSelect={() => {}} />);

    const calendar = view.container.querySelector(byUxKey(toyVentureGoR304DateCalendar)) as HTMLElement;
    expect(calendar).not.toBeNull();
    expect(calendar.querySelectorAll('button')).toHaveLength(0);
  });

  it('고른 날이 둘째 달에 있으면 그 달을 처음부터 보인다', () => {
    const { calendar } = renderCalendar('2027-06-02');

    expect(dateButtonNames(calendar)).toEqual(['2027년 6월 1일', '2027년 6월 2일', '2027년 6월 3일']);
    expect(within(calendar).getByRole('button', { name: '2027년 6월 2일' }).getAttribute('aria-pressed')).toBe('true');
  });
});

describe('ReportCalendar 키보드', () => {
  const may = { start: '2027-05-01', end: '2027-05-09' };

  // 고른 날은 picked 에 쌓인다. selected 는 처음 값 그대로 둔다.
  function renderCalendar(period: { start: string; end: string } | null, selected: string | null) {
    const picked: string[] = [];
    const containerRef = createRef<HTMLDivElement>();
    const view = render(
      <ReportCalendar period={period} selected={selected} onSelect={(date) => picked.push(date)} containerRef={containerRef} />,
    );
    const calendar = view.container.querySelector(byUxKey(toyVentureGoR304DateCalendar)) as HTMLElement;
    const focused = () => document.activeElement?.getAttribute('aria-label');
    return { picked, containerRef, calendar, focused, user: userEvent.setup() };
  }

  it('고른 날이 없을 때 Tab 으로 달력에 들어오면 계산 기간 첫날에 초점이 간다', async () => {
    const { focused, user } = renderCalendar(may, null);

    await user.tab();

    expect(focused()).toBe('2027년 5월 1일');
  });

  it('고른 날이 있으면 Tab 으로 들어올 때 고른 날에 초점이 간다', async () => {
    const { focused, user } = renderCalendar(may, '2027-05-04');

    await user.tab();

    expect(focused()).toBe('2027년 5월 4일');
  });

  it('오른쪽 화살표는 다음 날로 아래쪽 화살표는 이레 뒤로 초점을 옮기고 계산 기간 끝에서는 더 가지 않는다', async () => {
    const { focused, user } = renderCalendar(may, null);

    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe('2027년 5월 2일');
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe('2027년 5월 9일');
    await user.keyboard('{ArrowRight}{ArrowDown}');
    expect(focused()).toBe('2027년 5월 9일');
  });

  it('왼쪽 화살표는 계산 기간 첫날에서 더 가지 않는다', async () => {
    const { focused, user } = renderCalendar(may, '2027-05-02');

    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe('2027년 5월 1일');
    await user.keyboard('{ArrowLeft}{ArrowUp}');
    expect(focused()).toBe('2027년 5월 1일');
  });

  it('초점이 있는 날에서 Enter 나 Space 를 누르면 그 날이 골라진다', async () => {
    const { picked, user } = renderCalendar(may, null);

    await user.tab();
    await user.keyboard('{ArrowRight}{Enter}');
    await user.keyboard('{ArrowRight} ');

    expect(picked).toEqual(['2027-05-02', '2027-05-03']);
  });

  it('두 달에 걸친 계산 기간에서 오른쪽 화살표가 달 끝에서 다음 달 첫날로 초점과 보이는 달을 함께 넘긴다', async () => {
    const { calendar, focused, user } = renderCalendar({ start: '2027-05-28', end: '2027-06-03' }, '2027-05-31');

    // 첫 Tab 으로는 다음 달 버튼에 초점이 간다.
    await user.tab();
    await user.tab();
    expect(focused()).toBe('2027년 5월 31일');
    await user.keyboard('{ArrowRight}');

    expect(dateButtonNames(calendar)).toEqual(['2027년 6월 1일', '2027년 6월 2일', '2027년 6월 3일']);
    expect(focused()).toBe('2027년 6월 1일');
  });

  it('고른 날이 있는 달력으로 초점을 보내면 고른 날에 초점이 간다', () => {
    const { containerRef, focused } = renderCalendar(may, '2027-05-04');

    act(() => focusCalendarEntry(containerRef.current as HTMLDivElement));

    expect(focused()).toBe('2027년 5월 4일');
  });

  it('계산 기간이 없는 달력으로 초점을 보내면 달력 요소가 초점을 받는다', () => {
    const { containerRef, calendar } = renderCalendar(null, null);

    act(() => focusCalendarEntry(containerRef.current as HTMLDivElement));

    expect(document.activeElement).toBe(calendar);
  });
});
