'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type React from 'react';
import type { PlannerAnalytics } from '../analytics/consentAnalytics';
import {
  alertSignupSubmitEvent,
  planCalculatedEvent,
  pricingViewEvent,
  purchaseIntentClickEvent,
  scheduleReportClickEvent,
  scheduleReportSubmitEvent,
  schoolSelectViewEvent,
} from '../analytics/events';
import type { PlanCalculatedParams, ScheduleReportSubmitParams } from '../analytics/events';
import { PlannerOffline } from '../api/plannerApi';
import type { ReportPayload, ReportReason } from '../api/plannerApi';
import { addDays } from '../core/calendarDate';
import type { IsoDate } from '../core/calendarDate';
import { closureLines, dataLoadDateParam, dateKindLabel, kindOf, partialLines } from '../core/scheduleClassifier';
import { schoolLevelLabel } from '../core/school';
import type { School } from '../core/school';
import { isSearchableQuery, normalizeSearchQuery, parseLeaveDays, validateReport, validateSignup } from '../core/validation';
import type { SignupProblem } from '../core/validation';
import type { ConsentChoice } from '../storage/plannerStore';
import { DateStrip } from './DateStrip';
import { usePlanner } from './PlannerProvider';
import { focusCalendarEntry, ReportCalendar } from './ReportCalendar';
import { ScheduleLists, SourceStamp } from './ResultSections';
import {
  toyVentureGoR302AlertTitle,
  toyVentureGoR302BreakRange,
  toyVentureGoR302LeaveDates,
  toyVentureGoR302LeaveUsed,
  toyVentureGoR302PricingOpenButton,
  toyVentureGoR302ResultEmpty,
  toyVentureGoR302UnpublishedNote,
  toyVentureGoR301CalculateButton,
  toyVentureGoR301ConsentAcceptButton,
  toyVentureGoR301LeaveDaysHint,
  toyVentureGoR301LeaveDaysInput,
  toyVentureGoR301ConsentBanner,
  toyVentureGoR301ConsentRejectButton,
  toyVentureGoR301RequestError,
  toyVentureGoR301RetryButton,
  toyVentureGoR301SchoolPickButton,
  toyVentureGoR301SchoolResultList,
  toyVentureGoR301SchoolSearchButton,
  toyVentureGoR301SchoolSearchInput,
  toyVentureGoR301SearchEmpty,
  toyVentureGoR301SearchHint,
  toyVentureGoR301SelectedSchoolLabel,
  toyVentureGoR301ServiceGuideLink,
  toyVentureGoR301ServiceName,
  toyVentureGoR302ServiceGuideLink,
  toyVentureGoR302ServiceName,
  toyVentureGoR304BackToResultLink,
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
  toyVentureGoR304ServiceGuideLink,
  toyVentureGoR304ServiceName,
  toyVentureGoR305ServiceGuideLink,
  toyVentureGoR305ServiceName,
  toyVentureGoR305ConsentChangeButton,
  toyVentureGoR305ConsentStatus,
  toyVentureGoR305SchoolNotice,
  toyVentureGoR305ServiceIntro,
  toyVentureGoR306CalculateButton,
  toyVentureGoR306LeaveDaysHint,
  toyVentureGoR306LeaveDaysInput,
  toyVentureGoR306RequestError,
  toyVentureGoR306RetryButton,
  toyVentureGoR306SelectedSchool,
  toyVentureGoR306ServiceGuideLink,
  toyVentureGoR306ServiceName,
  toyVentureGoR303EmailError,
  toyVentureGoR303EmailInput,
  toyVentureGoR303PricingCloseButton,
  toyVentureGoR303PricingScope,
  toyVentureGoR303PricingTitle,
  toyVentureGoR303PrivacyCheckbox,
  toyVentureGoR303PrivacyError,
  toyVentureGoR303PurchaseButton,
  toyVentureGoR303PurchaseNotice,
  toyVentureGoR303SignupButton,
  toyVentureGoR303SignupDone,
  toyVentureGoR303SignupError,
  toyVentureGoR303SignupRetryButton,
  uxKey,
} from './uxKeys';

type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; results: School[] }
  | { status: 'error'; offline: boolean };

type CalcState = { status: 'idle' } | { status: 'loading' } | { status: 'error'; offline: boolean };

function failureMessage(offline: boolean): string {
  return offline ? '연결이 끊겼어요' : '잠시 후 다시 시도해 주세요';
}

// 고른 학교를 첫 줄에 두고, 같은 학교 코드가 결과에 있으면 한 번만 보인다.
function listedSchools(selected: School | null, results: School[]): School[] {
  if (selected === null) return results;
  return [selected, ...results.filter((school) => school.schoolCode !== selected.schoolCode)];
}

export function SchoolSearchScreen(): React.JSX.Element {
  const { api, store, analytics, calculate } = usePlanner();
  const [query, setQuery] = useState('');
  const [hintWarn, setHintWarn] = useState(false);
  const [search, setSearch] = useState<SearchState>({ status: 'idle' });
  const [selected, setSelected] = useState<School | null>(null);
  const [leaveText, setLeaveText] = useState('');
  const [leaveWarn, setLeaveWarn] = useState(false);
  const [calc, setCalc] = useState<CalcState>({ status: 'idle' });
  const lastQuery = useRef('');
  const lastCalc = useRef<{ school: School; days: number } | null>(null);
  const viewLogged = useRef(false);

  useEffect(() => {
    // 서버 렌더·첫 하이드레이션에서는 저장된 학교를 읽지 않아 정적 HTML 과 어긋나지 않는다.
    // loadSchool 은 매번 새 객체를 돌려줘 useSyncExternalStore 스냅샷으로 쓸 수 없다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelected(store.loadSchool());
  }, [store]);

  useEffect(() => {
    // StrictMode 가 effect 를 두 번 돌려도 ref 가 남아 한 번만 보낸다.
    if (viewLogged.current) return;
    viewLogged.current = true;
    analytics.logEvent(schoolSelectViewEvent);
  }, [analytics]);

  const runSearch = async (normalized: string): Promise<void> => {
    lastQuery.current = normalized;
    setCalc((current) => (current.status === 'error' ? { status: 'idle' } : current));
    setSearch({ status: 'loading' });
    try {
      const results = await api.searchSchools(normalized);
      setSearch({ status: 'done', results });
    } catch (err) {
      setSearch({ status: 'error', offline: err instanceof PlannerOffline });
    }
  };

  const submitSearch = (event: React.FormEvent): void => {
    event.preventDefault();
    if (search.status === 'loading') return;
    if (!isSearchableQuery(query)) {
      setHintWarn(true);
      return;
    }
    setHintWarn(false);
    void runSearch(normalizeSearchQuery(query));
  };

  const runCalculate = async (school: School, days: number): Promise<void> => {
    lastCalc.current = { school, days };
    setSearch((current) => (current.status === 'error' ? { status: 'idle' } : current));
    setCalc({ status: 'loading' });
    try {
      await calculate(school, days);
    } catch (err) {
      setCalc({ status: 'error', offline: err instanceof PlannerOffline });
      return;
    }
    // 성공하면 calculate 가 결과 화면으로 옮기므로 이 화면은 곧 사라진다. 그 전까지 진행 표시를 지운다.
    setCalc({ status: 'idle' });
  };

  const submitCalculate = (event: React.FormEvent): void => {
    event.preventDefault();
    if (selected === null || calc.status === 'loading') return;
    const days = parseLeaveDays(leaveText);
    if (days === null) {
      setLeaveWarn(true);
      return;
    }
    setLeaveWarn(false);
    void runCalculate(selected, days);
  };

  const retryCalculate = (): void => {
    const last = lastCalc.current;
    if (last !== null) void runCalculate(last.school, last.days);
  };

  const pick = (school: School): void => {
    // 다른 학교를 고르면 직전 계산 실패 표시를 지운다. 남겨 두면 다시 시도가 예전 학교로 나간다.
    setCalc((current) => (current.status === 'error' ? { status: 'idle' } : current));
    setSelected(school);
    store.saveSchool(school);
  };

  const searching = search.status === 'loading';
  const rows = listedSchools(selected, search.status === 'done' ? search.results : []);

  return (
    <div className="mx-auto flex min-w-0 max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">아이 학교와 연차로 함께 쉬는 날 찾기</h1>
      <form className="flex min-w-0 flex-col gap-2" onSubmit={submitSearch}>
        <label htmlFor="school-search-input" className="font-bold">
          학교 이름
        </label>
        <div className="flex min-w-0 gap-2">
          <input
            id="school-search-input"
            type="text"
            {...uxKey(toyVentureGoR301SchoolSearchInput)}
            className={`${inputClass} min-w-0 flex-1`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            type="submit"
            {...uxKey(toyVentureGoR301SchoolSearchButton)}
            aria-busy={searching}
            disabled={searching}
            className={`${screenButtonClass} disabled:opacity-60`}
          >
            {searching ? '찾는 중' : '학교 찾기'}
          </button>
        </div>
        <p
          {...uxKey(toyVentureGoR301SearchHint)}
          className={hintWarn ? 'text-sm font-bold text-destructive' : 'text-sm text-muted-foreground'}
        >
          두 글자 이상 넣어 주세요
        </p>
        {search.status === 'error' ? (
          <div className="flex flex-wrap items-center gap-3">
            <p {...uxKey(toyVentureGoR301RequestError)} role="alert" className="text-sm font-bold text-destructive">
              {failureMessage(search.offline)}
            </p>
            <button
              type="button"
              {...uxKey(toyVentureGoR301RetryButton)}
              className={screenButtonClass}
              onClick={() => void runSearch(lastQuery.current)}
            >
              다시 시도
            </button>
          </div>
        ) : null}
      </form>
      {search.status === 'done' && search.results.length === 0 ? (
        <p {...uxKey(toyVentureGoR301SearchEmpty)} className="text-sm">
          찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요
        </p>
      ) : null}
      {rows.length > 0 ? (
        <ul {...uxKey(toyVentureGoR301SchoolResultList)} className="flex min-w-0 flex-col gap-2">
          {rows.map((school) => (
            <SchoolRow
              key={school.schoolCode}
              school={school}
              isSelected={selected?.schoolCode === school.schoolCode}
              onPick={pick}
            />
          ))}
        </ul>
      ) : null}
      {selected !== null ? (
        <form className="flex min-w-0 flex-col gap-2" onSubmit={submitCalculate}>
          <label htmlFor="leave-days-input" className="font-bold">
            쓸 수 있는 연차 일수
          </label>
          <div className="flex min-w-0 items-center gap-2">
            <input
              id="leave-days-input"
              type="text"
              inputMode="numeric"
              {...uxKey(toyVentureGoR301LeaveDaysInput)}
              className={`${inputClass} min-w-0 flex-1`}
              value={leaveText}
              onChange={(event) => setLeaveText(event.target.value)}
            />
            <span>일</span>
          </div>
          <p
            {...uxKey(toyVentureGoR301LeaveDaysHint)}
            className={leaveWarn ? 'text-sm font-bold text-destructive' : 'text-sm text-muted-foreground'}
          >
            0~25 사이 정수로 넣어 주세요
          </p>
          {calc.status === 'error' ? (
            <div className="flex flex-wrap items-center gap-3">
              <p {...uxKey(toyVentureGoR301RequestError)} role="alert" className="text-sm font-bold text-destructive">
                {failureMessage(calc.offline)}
              </p>
              <button
                type="button"
                {...uxKey(toyVentureGoR301RetryButton)}
                className={screenButtonClass}
                onClick={retryCalculate}
              >
                다시 시도
              </button>
            </div>
          ) : null}
          <button
            type="submit"
            {...uxKey(toyVentureGoR301CalculateButton)}
            aria-busy={calc.status === 'loading'}
            disabled={calc.status === 'loading'}
            className={`${screenButtonClass} disabled:opacity-60`}
          >
            {calc.status === 'loading' ? '계산하는 중' : '연휴 계산하기'}
          </button>
        </form>
      ) : null}
    </div>
  );
}

function SchoolRow(props: { school: School; isSelected: boolean; onPick: (school: School) => void }): React.JSX.Element {
  const { school, isSelected, onPick } = props;
  return (
    <li
      {...(isSelected ? uxKey(toyVentureGoR301SelectedSchoolLabel) : {})}
      className={`flex min-w-0 items-center gap-3 rounded-md border border-border px-4 py-3 ${
        isSelected ? 'bg-card shadow-raised' : ''
      }`}
    >
      <div className="min-w-0 flex-1 break-words">
        <p className="font-bold">{school.name}</p>
        <p className="text-sm text-muted-foreground">
          {school.officeName}, {schoolLevelLabel(school.level)}
        </p>
      </div>
      {isSelected ? (
        <span className="text-sm font-bold">고른 학교</span>
      ) : (
        <button
          type="button"
          {...uxKey(toyVentureGoR301SchoolPickButton)}
          className={screenButtonClass}
          onClick={() => onPick(school)}
        >
          고르기
        </button>
      )}
    </li>
  );
}

// 신고 화면에서 돌아오면 ResultScreen 이 다시 마운트되므로 보낸 결과 id 를 분석 객체별로 기억한다.
const loggedResultIds = new WeakMap<PlannerAnalytics, Set<string>>();

export function ResultScreen(): React.JSX.Element | null {
  const { result, navigator, analytics } = usePlanner();

  useEffect(() => {
    if (result === null) navigator.replace('/');
  }, [result, navigator]);

  useEffect(() => {
    if (result === null) return;
    let sent = loggedResultIds.get(analytics);
    if (sent === undefined) {
      sent = new Set();
      loggedResultIds.set(analytics, sent);
    }
    if (sent.has(result.id)) return;
    sent.add(result.id);
    const params: PlanCalculatedParams = {
      region_code: result.school.officeCode,
      school_level: result.school.level,
      leave_days: result.leaveDays,
      max_streak_days: result.plan?.days ?? 0,
      closure_days: result.view.closureDates.length,
      partial_grade_days: result.view.partialDates.length,
      data_load_date: dataLoadDateParam(result.view.dataLoadDate),
    };
    analytics.logEvent(planCalculatedEvent, { ...params });
  }, [result, analytics]);

  if (result === null) return null;
  const { plan, school, leaveDays, calendar } = result;
  return (
    <div className="mx-auto flex min-w-0 max-w-2xl flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {school.name}, 연차 {leaveDays}일 기준
      </p>
      <h1 className="text-2xl font-bold">함께 쉬는 가장 긴 연휴</h1>
      {plan === null ? (
        <p {...uxKey(toyVentureGoR302ResultEmpty)} className="font-bold">
          이 학교의 다음 학사일정이 아직 공개되지 않았어요
        </p>
      ) : (
        <>
          <p {...uxKey(toyVentureGoR302BreakRange)} className="text-xl font-bold">
            {`${plan.start} ~ ${plan.end}, ${plan.days}일`}
          </p>
          <DateStrip result={result} plan={plan} />
          {calendar.scheduleEnd !== null ? (
            <p {...uxKey(toyVentureGoR302UnpublishedNote)} className="text-sm text-muted-foreground">
              {addDays(calendar.scheduleEnd, 1)} 이후 학사일정 미공개
            </p>
          ) : null}
          <p>
            <span className="font-bold">연차 쓸 날</span>{' '}
            <span {...uxKey(toyVentureGoR302LeaveDates)}>
              {plan.leaveDates.length === 0 ? '연차 없이 쉬는 구간이에요' : plan.leaveDates.join(', ')}
            </span>
          </p>
          <p {...uxKey(toyVentureGoR302LeaveUsed)}>연차 {plan.leaveDates.length}일 사용</p>
          <ScheduleLists closureLines={closureLines(result.view)} partialLines={partialLines(result.view)} />
        </>
      )}
      <SourceStamp
        dataLoadDate={result.view.dataLoadDate}
        onReportClick={() => {
          analytics.logEvent(scheduleReportClickEvent);
          navigator.push('/report');
        }}
      />
      <AlertPanel />
    </div>
  );
}

export function AlertPanel(): React.JSX.Element {
  const { api, analytics } = usePlanner();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [purchaseNoticeShown, setPurchaseNoticeShown] = useState(false);
  const [problems, setProblems] = useState<SignupProblem[]>([]);
  const [signup, setSignup] = useState<
    { status: 'idle' | 'sending' | 'done' } | { status: 'error'; offline: boolean }
  >({ status: 'idle' });
  const pricingViewSent = useRef(false);
  const emailInput = useRef<HTMLInputElement>(null);

  const toggle = (): void => {
    if (!open && !pricingViewSent.current) {
      pricingViewSent.current = true;
      analytics.logEvent(pricingViewEvent);
    }
    setOpen(!open);
  };

  const wantPurchase = (): void => {
    analytics.logEvent(purchaseIntentClickEvent);
    setPurchaseNoticeShown(true);
    emailInput.current?.focus();
  };

  const send = async (target: string): Promise<void> => {
    if (signup.status === 'sending') return;
    setSignup({ status: 'sending' });
    try {
      await api.preregister(target);
    } catch (error) {
      setSignup({ status: 'error', offline: error instanceof PlannerOffline });
      return;
    }
    setSignup({ status: 'done' });
    analytics.logEvent(alertSignupSubmitEvent);
  };

  const submit = async (event?: React.FormEvent): Promise<void> => {
    event?.preventDefault();
    if (signup.status === 'sending') return;
    const found = validateSignup({ email, consent });
    setProblems(found);
    if (found.length > 0) return;
    await send(email);
  };

  return (
    <section className="flex flex-col gap-3 rounded-md border border-border bg-card p-4 text-card-foreground">
      <div className="flex flex-wrap items-center gap-3">
        <h2 {...uxKey(toyVentureGoR302AlertTitle)} className="flex-1 font-bold">
          학사일정이 바뀌면 알려 드려요
        </h2>
        <button
          type="button"
          {...uxKey(open ? toyVentureGoR303PricingCloseButton : toyVentureGoR302PricingOpenButton)}
          aria-expanded={open}
          onClick={toggle}
          className={screenButtonClass}
        >
          {open ? '접기' : '가격 보기'}
        </button>
      </div>
      <p className="text-sm">고른 학교의 휴업일이 바뀌면 이메일로 알려 드리는 유료 알림을 준비하고 있어요.</p>
      {open ? (
        <div className="flex flex-col gap-3">
          <p {...uxKey(toyVentureGoR303PricingTitle)} className="font-bold">
            학년도 알림 이용권 3,900원
          </p>
          <p {...uxKey(toyVentureGoR303PricingScope)} className="text-sm">
            고른 학교 한 곳, 이번 학년도 끝까지 학사일정이 바뀌면 이메일로 알림
          </p>
          <button
            type="button"
            {...uxKey(toyVentureGoR303PurchaseButton)}
            onClick={wantPurchase}
            className={`${screenButtonClass} self-start`}
          >
            이용권 구매하기
          </button>
          {purchaseNoticeShown ? (
            <p {...uxKey(toyVentureGoR303PurchaseNotice)} className="text-sm">
              아직 결제를 받지 않아요. 이메일을 남기면 알림을 시작할 때 먼저 알려 드려요
            </p>
          ) : null}
          {signup.status === 'done' ? (
            <p {...uxKey(toyVentureGoR303SignupDone)} className="font-bold">
              등록됐어요
            </p>
          ) : (
          <form noValidate className="flex flex-col gap-3" onSubmit={(event) => void submit(event)}>
            <label className="flex flex-col gap-1 text-sm font-bold">
              이메일 주소
              <input
                ref={emailInput}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                {...uxKey(toyVentureGoR303EmailInput)}
                className={`${inputClass} font-normal`}
              />
            </label>
            {problems.includes('invalid_email') ? (
              <p {...uxKey(toyVentureGoR303EmailError)} role="alert" className="text-sm font-bold text-destructive">
                이메일 주소를 확인해 주세요
              </p>
            ) : null}
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                {...uxKey(toyVentureGoR303PrivacyCheckbox)}
                className="size-5"
              />
              개인정보 수집·이용에 동의해요
            </label>
            {problems.includes('consent_missing') ? (
              <p {...uxKey(toyVentureGoR303PrivacyError)} role="alert" className="text-sm font-bold text-destructive">
                개인정보 수집·이용에 동의해 주세요
              </p>
            ) : null}
            <p className="text-sm text-muted-foreground">
              이메일 주소 하나만 받아 알림을 시작할 때 안내하는 데만 써요.
            </p>
            {signup.status === 'error' ? (
              <div className="flex flex-col items-start gap-2">
                <p {...uxKey(toyVentureGoR303SignupError)} role="alert" className="text-sm font-bold text-destructive">
                  {failureMessage(signup.offline)}
                </p>
                <button
                  type="button"
                  {...uxKey(toyVentureGoR303SignupRetryButton)}
                  onClick={() => void submit()}
                  className={screenButtonClass}
                >
                  다시 시도
                </button>
              </div>
            ) : null}
            <button
              type="submit"
              {...uxKey(toyVentureGoR303SignupButton)}
              aria-busy={signup.status === 'sending'}
              disabled={signup.status === 'sending'}
              className={`${screenButtonClass} self-start disabled:opacity-60`}
            >
              {signup.status === 'sending' ? '등록하는 중' : '사전 등록하기'}
            </button>
          </form>
          )}
        </div>
      ) : null}
    </section>
  );
}

type ReportState =
  | { status: 'idle' }
  | { status: 'sending' }
  | { status: 'done' }
  | { status: 'error'; offline: boolean };

const reportReasons: { value: ReportReason; uxKey: string; label: string }[] = [
  { value: 'wrong_schedule', uxKey: toyVentureGoR304ReasonWrongSchedule, label: '학사일정이 틀렸어요' },
  { value: 'not_fit', uxKey: toyVentureGoR304ReasonNotFit, label: '추천이 우리 집과 맞지 않아요' },
  { value: 'other', uxKey: toyVentureGoR304ReasonOther, label: '기타' },
];

export function ReportScreen(): React.JSX.Element | null {
  const { api, navigator, result, analytics } = usePlanner();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [wrongDate, setWrongDate] = useState<IsoDate | null>(null);
  const [required, setRequired] = useState(false);
  const [dateRequired, setDateRequired] = useState(false);
  const [report, setReport] = useState<ReportState>({ status: 'idle' });
  const firstRadio = useRef<HTMLInputElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result === null) navigator.replace('/');
  }, [result, navigator]);

  if (result === null) return null;
  const { period } = result.view;
  const dateKind = wrongDate === null ? null : kindOf(result.view, wrongDate);

  const send = async (payload: ReportPayload): Promise<void> => {
    setReport({ status: 'sending' });
    try {
      await api.submitReport(payload);
    } catch (err) {
      setReport({ status: 'error', offline: err instanceof PlannerOffline });
      return;
    }
    setReport({ status: 'done' });
    // 날짜를 고른 신고가 접수됐을 때만 보낸다. 학교 코드·이름은 싣지 않는다.
    if (payload.wrongDate !== null && payload.dateKind !== null) {
      const params: ScheduleReportSubmitParams = {
        wrong_date: payload.wrongDate,
        date_kind: payload.dateKind,
        region_code: result.school.officeCode,
        data_load_date: dataLoadDateParam(result.view.dataLoadDate),
      };
      analytics.logEvent(scheduleReportSubmitEvent, { ...params });
    }
  };

  const submit = (event: React.FormEvent): void => {
    event.preventDefault();
    if (report.status === 'sending') return;
    const problems = validateReport({ reason, wrongDate });
    if (problems.includes('reason_missing')) {
      setRequired(true);
      firstRadio.current?.focus();
      return;
    }
    if (problems.includes('date_missing')) {
      setDateRequired(true);
      if (calendarRef.current !== null) focusCalendarEntry(calendarRef.current);
      return;
    }
    if (reason !== null) void send({ reason, wrongDate, dateKind });
  };

  // 날짜가 꼭 있어야 하는 사유는 「학사일정이 틀렸어요」 하나뿐이다. 그래서 다른 사유로 바꾸면 날짜 안내를 지운다.
  const pick = (value: ReportReason): void => {
    setReason(value);
    setRequired(false);
    if (value !== 'wrong_schedule') setDateRequired(false);
  };

  const pickDate = (date: IsoDate): void => {
    setWrongDate(date);
    setDateRequired(false);
  };

  return (
    <div className="mx-auto flex min-w-0 max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-bold">학사일정 오류 신고</h1>
      {report.status === 'done' ? (
        <p {...uxKey(toyVentureGoR304ReportDone)} className="font-bold">
          신고가 접수됐어요
        </p>
      ) : (
        <form className="flex min-w-0 flex-col gap-3" onSubmit={submit}>
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="mb-2 font-bold">어떤 점이 맞지 않았나요?</legend>
            {reportReasons.map((item, index) => (
              <ReasonRow
                key={item.value}
                label={item.label}
                uxKeyName={item.uxKey}
                value={item.value}
                checked={reason === item.value}
                onPick={pick}
                inputRef={index === 0 ? firstRadio : undefined}
              />
            ))}
          </fieldset>
          {required ? (
            <p {...uxKey(toyVentureGoR304ReasonRequired)} role="alert" className="text-sm font-bold text-destructive">
              사유를 하나 골라 주세요
            </p>
          ) : null}
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="mb-2 font-bold">틀린 날짜</legend>
            {period !== null ? (
              <p {...uxKey(toyVentureGoR304DateHint)} className="text-sm text-muted-foreground">
                계산 기간 {period.start} ~ {period.end} 안에서 하루를 골라요
              </p>
            ) : null}
            <p className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">고른 날짜</span>
              <span {...uxKey(toyVentureGoR304SelectedDate)} className="font-bold tabular-nums">
                {wrongDate ?? '아직 고르지 않았어요'}
              </span>
              {dateKind !== null ? (
                <span
                  {...uxKey(toyVentureGoR304DateKind)}
                  className="rounded-[4px] border border-dashed border-muted-foreground px-1 text-sm"
                >
                  {dateKindLabel(dateKind)}
                </span>
              ) : null}
            </p>
            {dateRequired ? (
              <p {...uxKey(toyVentureGoR304DateRequired)} role="alert" className="text-sm font-bold text-destructive">
                틀린 날짜를 골라 주세요
              </p>
            ) : null}
            <ReportCalendar period={period} selected={wrongDate} onSelect={pickDate} containerRef={calendarRef} />
          </fieldset>
          {report.status === 'error' ? (
            <div className="flex flex-wrap items-center gap-3">
              <p {...uxKey(toyVentureGoR304RequestError)} role="alert" className="text-sm font-bold text-destructive">
                {failureMessage(report.offline)}
              </p>
              <button
                type="button"
                {...uxKey(toyVentureGoR304RetryButton)}
                className={screenButtonClass}
                onClick={submit}
              >
                다시 시도
              </button>
            </div>
          ) : null}
          <button
            type="submit"
            {...uxKey(toyVentureGoR304ReportSubmitButton)}
            aria-busy={report.status === 'sending'}
            disabled={report.status === 'sending'}
            className={`${screenButtonClass} disabled:opacity-60`}
          >
            {report.status === 'sending' ? '보내는 중' : '신고 보내기'}
          </button>
        </form>
      )}
      {/* 보내기 전에도 돌아갈 수 있어야 하고, 접수 뒤에는 완료 안내 아래 그대로 남는다. */}
      <a
        href="/result"
        onClick={(event) => {
          event.preventDefault();
          navigator.push('/result');
        }}
        {...uxKey(toyVentureGoR304BackToResultLink)}
        className="text-sm underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        결과로 돌아가기
      </a>
    </div>
  );
}

function ReasonRow(props: {
  label: string;
  uxKeyName: string;
  value: ReportReason;
  checked: boolean;
  onPick: (value: ReportReason) => void;
  inputRef: React.Ref<HTMLInputElement> | undefined;
}): React.JSX.Element {
  const { label, uxKeyName, value, checked, onPick, inputRef } = props;
  return (
    <label
      {...uxKey(uxKeyName)}
      className="flex min-h-12 min-w-0 items-center gap-3 rounded-md border border-border px-4 focus-within:ring-2 focus-within:ring-ring"
    >
      <input type="radio" name="report-reason" ref={inputRef} checked={checked} onChange={() => onPick(value)} />
      {label}
    </label>
  );
}

const consentStatusLabels: Record<ConsentChoice, string> = {
  granted: '동의',
  denied: '거절',
};

export function AboutScreen(): React.JSX.Element {
  const { analytics } = usePlanner();
  const { consent, mounted } = useConsent();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">서비스 안내</h1>
      <p {...uxKey(toyVentureGoR305ServiceIntro)}>
        아이 학교의 휴업일·방학과 공휴일을 합쳐, 연차를 어디에 붙이면 가족이 함께 가장 길게 쉬는지 찾아 드려요.
      </p>
      <section {...uxKey(toyVentureGoR305SchoolNotice)} className="flex flex-col gap-1">
        <h2 className="text-lg font-bold">학교 공지로 날짜를 확인하세요</h2>
        <p className="text-sm text-muted-foreground">학사일정은 학교가 바꿀 수 있어요.</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-bold">분석 쿠키</h2>
        <p className="text-sm">
          <span className="text-muted-foreground">지금 선택</span>{' '}
          {mounted ? (
            <span {...uxKey(toyVentureGoR305ConsentStatus)} className="font-bold">
              {consent === null ? '아직 고르지 않았어요' : consentStatusLabels[consent]}
            </span>
          ) : null}
        </p>
        {mounted && consent !== null ? (
          <div>
            <button
              type="button"
              {...uxKey(toyVentureGoR305ConsentChangeButton)}
              className={consentButtonClass}
              onClick={() => analytics.setConsent(consent === 'granted' ? 'denied' : 'granted')}
            >
              {consent === 'granted' ? '거절로 바꾸기' : '동의로 바꾸기'}
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export function GuideCalculator(props: { school: School }): React.JSX.Element {
  const { school } = props;
  const { analytics, calculate } = usePlanner();
  const [leaveText, setLeaveText] = useState('');
  const [leaveWarn, setLeaveWarn] = useState(false);
  const [calc, setCalc] = useState<CalcState>({ status: 'idle' });
  const lastDays = useRef<number | null>(null);
  const viewLogged = useRef(false);

  useEffect(() => {
    // StrictMode 가 effect 를 두 번 돌려도 ref 가 남아 한 번만 보낸다.
    if (viewLogged.current) return;
    viewLogged.current = true;
    analytics.logEvent(schoolSelectViewEvent);
  }, [analytics]);

  const runCalculate = async (days: number): Promise<void> => {
    lastDays.current = days;
    setCalc({ status: 'loading' });
    try {
      await calculate(school, days);
    } catch (err) {
      setCalc({ status: 'error', offline: err instanceof PlannerOffline });
      return;
    }
    // 성공하면 calculate 가 결과 화면으로 옮기므로 이 화면은 곧 사라진다. 그 전까지 진행 표시를 지운다.
    setCalc({ status: 'idle' });
  };

  const submitCalculate = (event: React.FormEvent): void => {
    event.preventDefault();
    if (calc.status === 'loading') return;
    const days = parseLeaveDays(leaveText);
    if (days === null) {
      setLeaveWarn(true);
      return;
    }
    setLeaveWarn(false);
    void runCalculate(days);
  };

  const retryCalculate = (): void => {
    if (lastDays.current !== null) void runCalculate(lastDays.current);
  };

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="text-lg font-bold">내 연차로 다시 계산하기</h2>
      <p>
        <span className="text-sm text-muted-foreground">학교</span>{' '}
        <span {...uxKey(toyVentureGoR306SelectedSchool)} className="font-bold">
          {school.name}
        </span>
      </p>
      <form className="flex min-w-0 flex-col gap-2" onSubmit={submitCalculate}>
        <label htmlFor="guide-leave-days-input" className="font-bold">
          쓸 수 있는 연차 일수
        </label>
        <div className="flex min-w-0 items-center gap-2">
          <input
            id="guide-leave-days-input"
            type="text"
            inputMode="numeric"
            {...uxKey(toyVentureGoR306LeaveDaysInput)}
            className={`${inputClass} min-w-0 flex-1`}
            value={leaveText}
            onChange={(event) => setLeaveText(event.target.value)}
          />
          <span>일</span>
        </div>
        <p
          {...uxKey(toyVentureGoR306LeaveDaysHint)}
          className={leaveWarn ? 'text-sm font-bold text-destructive' : 'text-sm text-muted-foreground'}
        >
          0~25 사이 정수로 넣어 주세요
        </p>
        {calc.status === 'error' ? (
          <div className="flex flex-wrap items-center gap-3">
            <p {...uxKey(toyVentureGoR306RequestError)} role="alert" className="text-sm font-bold text-destructive">
              {failureMessage(calc.offline)}
            </p>
            <button
              type="button"
              {...uxKey(toyVentureGoR306RetryButton)}
              className={screenButtonClass}
              onClick={retryCalculate}
            >
              다시 시도
            </button>
          </div>
        ) : null}
        <button
          type="submit"
          {...uxKey(toyVentureGoR306CalculateButton)}
          aria-busy={calc.status === 'loading'}
          disabled={calc.status === 'loading'}
          className={`${screenButtonClass} disabled:opacity-60`}
        >
          {calc.status === 'loading' ? '계산하는 중' : '연휴 계산하기'}
        </button>
      </form>
    </section>
  );
}

// 서버 렌더와 첫 하이드레이션에서는 선택을 읽지 않는다. 저장된 선택을 읽는 클라이언트와
// 정적 HTML 이 어긋나지 않게 mounted 뒤에만 값을 쓴다.
function subscribeNever(): () => void {
  return () => {};
}

function useConsent(): { consent: ConsentChoice | null; mounted: boolean } {
  const { analytics } = usePlanner();
  // 구독 함수가 렌더마다 바뀌면 React 가 매번 해제·재구독하므로 analytics 가 같으면 같은 함수를 넘긴다.
  const subscribe = useCallback((listener: () => void) => analytics.subscribe(listener), [analytics]);
  const consent = useSyncExternalStore(
    subscribe,
    () => analytics.consent,
    () => null,
  );
  // 서버 스냅샷은 false, 하이드레이션 뒤 클라이언트 스냅샷은 true 라 마운트 뒤에만 true 가 된다.
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return { consent, mounted };
}

const consentButtonClass =
  'min-h-11 min-w-20 rounded-md border border-border bg-secondary px-4 text-secondary-foreground focus-visible:ring-2 focus-visible:ring-ring';

const screenButtonClass = consentButtonClass;

const inputClass =
  'min-h-11 rounded-md border border-border bg-background px-3 text-foreground focus-visible:ring-2 focus-visible:ring-ring';

export function ConsentBanner(): React.JSX.Element | null {
  const { analytics } = usePlanner();
  const { consent, mounted } = useConsent();
  if (!mounted || consent !== null) return null;
  return (
    <section
      role="region"
      aria-label="분석 쿠키 동의"
      {...uxKey(toyVentureGoR301ConsentBanner)}
      className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-border bg-card px-4 py-3 text-card-foreground"
    >
      <p className="flex-1 text-sm">방문 통계를 내려고 분석 쿠키를 써도 될까요? 고르기 전에는 아무것도 보내지 않아요.</p>
      <div className="flex gap-2">
        <button
          type="button"
          data-sdlc-consent="accept"
          {...uxKey(toyVentureGoR301ConsentAcceptButton)}
          className={consentButtonClass}
          onClick={() => analytics.setConsent('granted')}
        >
          동의
        </button>
        <button
          type="button"
          data-sdlc-consent="reject"
          {...uxKey(toyVentureGoR301ConsentRejectButton)}
          className={consentButtonClass}
          onClick={() => analytics.setConsent('denied')}
        >
          거절
        </button>
      </div>
    </section>
  );
}

type FrameScreen = '01' | '02' | '04' | '05' | '06';

const serviceNameKeys: Record<FrameScreen, string> = {
  '01': toyVentureGoR301ServiceName,
  '02': toyVentureGoR302ServiceName,
  '04': toyVentureGoR304ServiceName,
  '05': toyVentureGoR305ServiceName,
  '06': toyVentureGoR306ServiceName,
};

const serviceGuideLinkKeys: Record<FrameScreen, string> = {
  '01': toyVentureGoR301ServiceGuideLink,
  '02': toyVentureGoR302ServiceGuideLink,
  '04': toyVentureGoR304ServiceGuideLink,
  '05': toyVentureGoR305ServiceGuideLink,
  '06': toyVentureGoR306ServiceGuideLink,
};

export function SiteHeader(props: { screen: FrameScreen }): React.JSX.Element {
  const { navigator } = usePlanner();
  return (
    <header className="border-b border-border px-4 py-3">
      <Link
        href="/"
        {...uxKey(serviceNameKeys[props.screen])}
        className="text-lg font-bold text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={(event) => {
          event.preventDefault();
          navigator.replace('/');
        }}
      >
        가족 연휴 계산기
      </Link>
    </header>
  );
}

export function SiteFooter(props: { screen: FrameScreen }): React.JSX.Element {
  const { navigator } = usePlanner();
  return (
    <footer className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <a
          href="/about"
          {...uxKey(serviceGuideLinkKeys[props.screen])}
          aria-current={props.screen === '05' ? 'page' : undefined}
          className="inline-flex min-h-6 items-center underline focus-visible:ring-2 focus-visible:ring-ring"
          onClick={(event) => {
            event.preventDefault();
            navigator.push('/about');
          }}
        >
          서비스 안내
        </a>
        <a
          href="/privacy"
          className="inline-flex min-h-6 items-center underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          개인정보처리방침
        </a>
        <a
          href="/operator"
          className="inline-flex min-h-6 items-center underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          운영자 정보
        </a>
      </div>
    </footer>
  );
}

export { ReportCalendar };
