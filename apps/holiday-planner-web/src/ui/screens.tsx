'use client';

// 스텁: 화면은 빈 div 만 그린다.
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type React from 'react';
import { schoolSelectViewEvent } from '../analytics/events';
import { PlannerOffline } from '../api/plannerApi';
import { schoolLevelLabel } from '../core/school';
import type { School } from '../core/school';
import { isSearchableQuery, normalizeSearchQuery, parseLeaveDays } from '../core/validation';
import type { ConsentChoice } from '../storage/plannerStore';
import { usePlanner } from './PlannerProvider';
import {
  toyVentureGoR201CalculateButton,
  toyVentureGoR201ConsentAcceptButton,
  toyVentureGoR201LeaveDaysHint,
  toyVentureGoR201LeaveDaysInput,
  toyVentureGoR201ConsentBanner,
  toyVentureGoR201ConsentRejectButton,
  toyVentureGoR201RequestError,
  toyVentureGoR201RetryButton,
  toyVentureGoR201SchoolPickButton,
  toyVentureGoR201SchoolResultList,
  toyVentureGoR201SchoolSearchButton,
  toyVentureGoR201SchoolSearchInput,
  toyVentureGoR201SearchEmpty,
  toyVentureGoR201SearchHint,
  toyVentureGoR201SelectedSchoolLabel,
  toyVentureGoR201ServiceGuideLink,
  toyVentureGoR201ServiceName,
  toyVentureGoR202ServiceGuideLink,
  toyVentureGoR202ServiceName,
  toyVentureGoR204ServiceGuideLink,
  toyVentureGoR204ServiceName,
  toyVentureGoR205ServiceGuideLink,
  toyVentureGoR205ServiceName,
  toyVentureGoR205ConsentChangeButton,
  toyVentureGoR205ConsentStatus,
  toyVentureGoR205SchoolNotice,
  toyVentureGoR205ServiceIntro,
  toyVentureGoR206ServiceGuideLink,
  toyVentureGoR206ServiceName,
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
            {...uxKey(toyVentureGoR201SchoolSearchInput)}
            className={`${inputClass} min-w-0 flex-1`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            type="submit"
            {...uxKey(toyVentureGoR201SchoolSearchButton)}
            aria-busy={searching}
            disabled={searching}
            className={`${screenButtonClass} disabled:opacity-60`}
          >
            {searching ? '찾는 중' : '학교 찾기'}
          </button>
        </div>
        <p
          {...uxKey(toyVentureGoR201SearchHint)}
          className={hintWarn ? 'text-sm font-bold text-destructive' : 'text-sm text-muted-foreground'}
        >
          두 글자 이상 넣어 주세요
        </p>
        {search.status === 'error' ? (
          <div className="flex flex-wrap items-center gap-3">
            <p {...uxKey(toyVentureGoR201RequestError)} role="alert" className="text-sm font-bold text-destructive">
              {failureMessage(search.offline)}
            </p>
            <button
              type="button"
              {...uxKey(toyVentureGoR201RetryButton)}
              className={screenButtonClass}
              onClick={() => void runSearch(lastQuery.current)}
            >
              다시 시도
            </button>
          </div>
        ) : null}
      </form>
      {search.status === 'done' && search.results.length === 0 ? (
        <p {...uxKey(toyVentureGoR201SearchEmpty)} className="text-sm">
          찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요
        </p>
      ) : null}
      {rows.length > 0 ? (
        <ul {...uxKey(toyVentureGoR201SchoolResultList)} className="flex min-w-0 flex-col gap-2">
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
              {...uxKey(toyVentureGoR201LeaveDaysInput)}
              className={`${inputClass} min-w-0 flex-1`}
              value={leaveText}
              onChange={(event) => setLeaveText(event.target.value)}
            />
            <span>일</span>
          </div>
          <p
            {...uxKey(toyVentureGoR201LeaveDaysHint)}
            className={leaveWarn ? 'text-sm font-bold text-destructive' : 'text-sm text-muted-foreground'}
          >
            0~25 사이 정수로 넣어 주세요
          </p>
          {calc.status === 'error' ? (
            <div className="flex flex-wrap items-center gap-3">
              <p {...uxKey(toyVentureGoR201RequestError)} role="alert" className="text-sm font-bold text-destructive">
                {failureMessage(calc.offline)}
              </p>
              <button
                type="button"
                {...uxKey(toyVentureGoR201RetryButton)}
                className={screenButtonClass}
                onClick={retryCalculate}
              >
                다시 시도
              </button>
            </div>
          ) : null}
          <button
            type="submit"
            {...uxKey(toyVentureGoR201CalculateButton)}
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
      {...(isSelected ? uxKey(toyVentureGoR201SelectedSchoolLabel) : {})}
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
          {...uxKey(toyVentureGoR201SchoolPickButton)}
          className={screenButtonClass}
          onClick={() => onPick(school)}
        >
          고르기
        </button>
      )}
    </li>
  );
}

export function ResultScreen(): React.JSX.Element {
  return <div />;
}

export function AlertPanel(): React.JSX.Element {
  return <div />;
}

export function ReportScreen(): React.JSX.Element {
  return <div />;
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
      <p {...uxKey(toyVentureGoR205ServiceIntro)}>
        아이 학교의 휴업일·방학과 공휴일을 합쳐, 연차를 어디에 붙이면 가족이 함께 가장 길게 쉬는지 찾아 드려요.
      </p>
      <section {...uxKey(toyVentureGoR205SchoolNotice)} className="flex flex-col gap-1">
        <h2 className="text-lg font-bold">학교 공지로 날짜를 확인하세요</h2>
        <p className="text-sm text-muted-foreground">학사일정은 학교가 바꿀 수 있어요.</p>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-bold">분석 쿠키</h2>
        <p className="text-sm">
          <span className="text-muted-foreground">지금 선택</span>{' '}
          {mounted ? (
            <span {...uxKey(toyVentureGoR205ConsentStatus)} className="font-bold">
              {consent === null ? '아직 고르지 않았어요' : consentStatusLabels[consent]}
            </span>
          ) : null}
        </p>
        {mounted && consent !== null ? (
          <div>
            <button
              type="button"
              {...uxKey(toyVentureGoR205ConsentChangeButton)}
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
  return <div />;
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
      {...uxKey(toyVentureGoR201ConsentBanner)}
      className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-border bg-card px-4 py-3 text-card-foreground"
    >
      <p className="flex-1 text-sm">방문 통계를 내려고 분석 쿠키를 써도 될까요? 고르기 전에는 아무것도 보내지 않아요.</p>
      <div className="flex gap-2">
        <button
          type="button"
          data-sdlc-consent="accept"
          {...uxKey(toyVentureGoR201ConsentAcceptButton)}
          className={consentButtonClass}
          onClick={() => analytics.setConsent('granted')}
        >
          동의
        </button>
        <button
          type="button"
          data-sdlc-consent="reject"
          {...uxKey(toyVentureGoR201ConsentRejectButton)}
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
  '01': toyVentureGoR201ServiceName,
  '02': toyVentureGoR202ServiceName,
  '04': toyVentureGoR204ServiceName,
  '05': toyVentureGoR205ServiceName,
  '06': toyVentureGoR206ServiceName,
};

const serviceGuideLinkKeys: Record<FrameScreen, string> = {
  '01': toyVentureGoR201ServiceGuideLink,
  '02': toyVentureGoR202ServiceGuideLink,
  '04': toyVentureGoR204ServiceGuideLink,
  '05': toyVentureGoR205ServiceGuideLink,
  '06': toyVentureGoR206ServiceGuideLink,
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
      <a
        href="/about"
        {...uxKey(serviceGuideLinkKeys[props.screen])}
        aria-current={props.screen === '05' ? 'page' : undefined}
        className="underline focus-visible:ring-2 focus-visible:ring-ring"
        onClick={(event) => {
          event.preventDefault();
          navigator.push('/about');
        }}
      >
        서비스 안내
      </a>
    </footer>
  );
}
