---
doc-type: task-context
created: 2026-10-31
last-reviewed: 2026-10-31
status: active
epic-key: toy-venture-go-r2
task-id: TASK-0a
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
related:
  - .planning/epics/toy-venture-go-r2/tasks/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a 맥락: ADR-0005 결정 요지와 공개 API 시그니처

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 ADR-0005(`decisions/adr/0005-planner-nextjs-static.md`, brief 4절 승인 blob `f0477ee5`)의 2절 결정 요지, 6절 시그니처 원문, N절 상류 확인 요청 요지를 옮긴 사본이다. 정본은 Product 의 ADR 이다. 이 에픽의 모든 task 가 이 파일의 시그니처를 기준으로 쓴다.

## 1. 결정 요지 (ADR-0005 2절)

- 결정: Source `apps/holiday-planner-web/` 에 Next.js App Router(TypeScript, Tailwind, shadcn/ui) 앱 하나를 두고 `output: 'export'` 로 정적 파일만 낸다. 브라우저는 같은 출처 `/api/**`(새 Hosting 사이트가 Cloud Run `holiday-planner-api` 로 rewrite)를 부른다. 학교별 안내 페이지는 빌드 때 그 서버에서 초등학교 목록과 학사일정을 받아 `generateStaticParams` 로 HTML 을 그린다. 연휴 계산 규칙은 `src/core/` 의 순수 TypeScript 하나에 두어 결과 화면(브라우저)과 안내 페이지(빌드)가 함께 쓴다.
- 부연 1 배포 대상: Firebase Hosting 새 사이트(사이트 ID 후보 `family-holiday-planner` → `school-holiday-planner` → `family-leave-planner`, `release.json` 의 `site` 는 인프라 트랙이 적는다). Source 루트 `firebase.json` 을 새 사이트용으로 바꾼다: `hosting.public` `apps/holiday-planner-web/out`, `cleanUrls: true`, `trailingSlash: false`, rewrites 는 `/api/**` → `run: {serviceId: holiday-planner-api, region: asia-northeast3}` 하나뿐(옛 `/schools/**`·`/sitemap-schools.xml` rewrite 는 뺀다). 서버 코드·이미지(`bin/holiday_planner_server.dart`, `Dockerfile.holiday_planner_server`)는 고치지 않는다.
- 부연 2 옛 사이트: 옛 사이트 sdlc-toy 의 같은 경로 301 은 S6 가 `release.json` 의 `redirect_from` 으로 한다. 안내 페이지 주소는 옛 서버 렌더 주소와 같은 `/schools/<학교 코드>`. 없는 경로는 `app/not-found.tsx` 가 만든 `out/404.html`.
- 부연 3 빌드: `npm --prefix apps/holiday-planner-web ci && npm --prefix apps/holiday-planner-web run build`(`next build`, `output: 'export'`). 출력 `apps/holiday-planner-web/out`. 환경 변수: `SDLC_SITE_URL`(없으면 `SITE_BASE_URL`, 둘 다 없으면 `http://localhost:3000`. canonical·`og:url`·sitemap·robots 주소), `GA4_MEASUREMENT_ID`(빌 수 있다. `next.config.ts` 의 `env` 로 번들에), 시험 전용 `HOLIDAY_PLANNER_FIXTURE`·`HOLIDAY_PLANNER_TODAY`, 선택 `HOLIDAY_PLANNER_API_ORIGIN`. Pretendard 는 `next/font/local` 로 앱 안 woff2 를 쓰고 외부 글꼴 요청을 내지 않는다.
- 부연 4 화면과 주소: `/`(UX-01), `/result`(UX-02, UX-03 은 그 안 펼침), `/report`(UX-04), `/about`(UX-05), `/schools/[schoolCode]`(UX-06), 없는 경로(`not-found`). 머리글·바닥글·동의 안내 판은 `app/layout.tsx` 의 공통 틀. 모든 화면 `<title>` 에 `가족 연휴 계산기`(안내 페이지는 `<학교 이름> 재량휴업일과 방학 - 가족 연휴 계산기`). 상호작용 부분은 클라이언트 컴포넌트, 상태는 `PlannerProvider`(React context) 하나. 화면 이동은 `PlannerNavigator` 로만 한다.
- 부연 5 학교별 안내 페이지: 대상은 `/sitemap-schools.xml` 의 학교 코드 가운데 `POST /api/schools/lookup` 의 `level` 이 `elementary` 인 학교 전부(`guideSchoolLevels` 상수). 자료는 학교마다 `POST /api/calendar {"school", "from": <빌드 날>}`. 빌드 날(`builtOn`)은 Asia/Seoul 오늘이고 「자료 기준일」이자 계산 기간 시작. 서버 주소는 `HOLIDAY_PLANNER_API_ORIGIN`, 없으면 `src/build/apiOrigin.ts` 의 `defaultBuildApiOrigin`. 동시 8개, 요청마다 10초 시간 초과, 1·2·4초 뒤 세 번까지 재시도. 그래도 실패한 학교는 페이지·사이트맵에서 뺀다. 빠진 학교가 대상의 1% 를 넘거나 학교 목록을 못 받으면 빌드 실패(종료 코드 1, 빠진 개수만 출력, 학교 이름은 출력하지 않는다). `HOLIDAY_PLANNER_FIXTURE=<json>` 이 있으면 서버를 부르지 않고 그 파일로 그린다. `HOLIDAY_PLANNER_TODAY=YYYY-MM-DD` 는 이 경우에만 빌드 날. 휴업일·방학 목록은 `closureEntries`: 주말·공휴일만 사이에 끼고 이어지는 학교 휴업일 묶음에서 평일 휴업일이 5일 이상이면 「<시작> ~ <끝> 방학」 한 줄, 아니면 평일 휴업일마다 「<날짜> <요일>요일 재량휴업일」 한 줄. 「여름방학」·「겨울방학」 을 가르지 않고 「방학」. 구간 목록은 `breakHints(minDays 3)`, 줄 꼴은 「<시작> ~ <끝>, 연차 <N>일이면 함께 쉬어요」(0 이면 「연차 없이 함께 쉬어요」). 계산 묶음은 학교가 골라진 클라이언트 컴포넌트이고 계산하면 학교를 브라우저 저장소에 두고 `/result` 로 간다(주소에 학교를 싣지 않는다).
- 부연 6 계산: 부모 휴일 = 토·일 ∪ 공휴일·대체공휴일. 아이 휴일 = 부모 휴일 ∪ 학교 휴업일. 연차가 필요한 날 = 아이 휴일이면서 부모 휴일이 아닌 날. 계산 기간 [오늘, scheduleEnd] 안에서 아이 휴일만 이어진 구간 가운데 연차가 필요한 날 수가 입력 연차 일수 이하인 가장 긴 연속 구간, 같은 길이면 시작일이 이른 것. 계산 기간이 비면 `null`(결과 화면 empty). `scheduleEnd` 가 있으면 결과 화면에 「<scheduleEnd 다음 날> 이후 학사일정 미공개」. 계산은 서버로 가지 않는다.
- 부연 7 검색: 공백(`\s`)을 모두 지운 값이 두 글자 이상일 때만 `POST /api/schools/search {"query": <지운 값>}`. 칸에 보이는 값은 그대로.
- 부연 8 저장: `localStorage` 키 둘. `holiday_planner.school`(고른 학교 JSON), `analytics_consent`(`granted` | `denied`). 결과는 저장하지 않는다(메모리).
- 부연 9 분석과 동의: 화면은 이벤트를 `ConsentGatedAnalytics.logEvent` 로만 낸다. 선택이 없으면 이벤트를 그때의 `page_location` 과 함께 메모리 대기열에 쌓는다. 「동의」 면 선택을 저장하고 그때 처음 gtag.js(`https://www.googletagmanager.com/gtag/js?id=<측정 ID>`)를 불러 `gtag('config', id, {send_page_view: false})` 뒤 대기열을 순서대로 보내고 비운다. 「거절」 이면 저장하고 대기열을 버린다. **동의 전에는 GA4 를 부르지 않는다.** 다음 방문부터 저장된 선택대로 바로 보내거나 버린다. 측정 ID 는 빌드 때 `GA4_MEASUREMENT_ID` 로 받고 코드·문서에 값을 적지 않는다. 비면 동의해도 보내지 않는다. `page_location` 은 `location.origin + location.pathname`, `sdlc_smoke` 쿼리가 있을 때만 `?sdlc_smoke=1` 을 붙인다. 서비스 안내 화면의 선택 바꾸기는 `setConsent` 로 저장하고 그때부터 그 값대로 보낸다. 거절로 바꾸면 gtag.js 가 이미 있어도 보내지 않는다. 동의 안내 판 「동의」 버튼에 `data-sdlc-consent="accept"`, 「거절」 에 `data-sdlc-consent="reject"`. `school_select_view` 는 학교 선택 칸(UX-01 학교 검색 묶음, UX-06 계산 묶음)이 그 페이지에서 처음 그려질 때 한 번. `plan_calculated` 는 결과 하나마다 결과 화면이 처음 그려질 때 한 번(신고 화면에서 돌아와도 다시 보내지 않는다).
- 부연 10 화면 Key: UX Key 마다 `src/ui/uxKeys.ts` 에 문자열 상수 하나, 요소에 `data-ux-key` 속성. 상수 이름은 Dart 식별자 규칙(`ux.toy_venture_go_r2.01.school_search_input` → `toyVentureGoR201SchoolSearchInput`). 되풀이 요소는 줄마다 같은 Key.
- 부연 11 요청과 실패: 브라우저 요청은 모두 `PlannerApi` 로만. `fetch` 가 던지거나 `navigator.onLine === false` 면 `PlannerOffline`(「연결이 끊겼어요」), 2xx 가 아니거나 본문을 읽지 못하면 `PlannerServerError`(「잠시 후 다시 시도해 주세요」). 시간 초과 10초는 `PlannerServerError`. 요청 중 그 버튼 `disabled`, 입력값 유지. 「다시 시도」 는 같은 값으로 다시 보낸다.
- 부연 12 사전 등록: `validateSignup` 으로 먼저 보고 문제가 있으면 요청하지 않는다. 통과하면 `POST /api/preregistrations {"email": <값>, "consent": true}`.
- 부연 13 오류 신고: 사유 없이 누르면 요청 없이 「사유를 하나 골라 주세요」. 고르면 `PlannerApi.submitReport(reason)` 한 번. 지금 가정 `POST /api/reports {"reason": "wrong_schedule" | "not_fit" | "other"}`(서버에 경로가 없어 운영에서는 404 → 실패 안내, N절 질문).
- 부연 14 검색 노출: 모든 화면이 정적 HTML. 메타·Open Graph 는 각 `page.tsx` 의 `metadata`·`generateMetadata`(`title`, `description`, `alternates.canonical`, `openGraph`), `metadataBase` 는 사이트 주소. JSON-LD: `/` 는 `WebApplication`, `/about` 은 `AboutPage`, 안내 페이지는 `WebPage`(이름·설명·`dateModified` = 빌드 날). `FAQPage` 는 두지 않는다(FAQ 화면 없음). `sitemap.xml`: `app/sitemap.ts`(정적) `/`, `/about`, 만든 안내 페이지 전부(`/result`·`/report` 제외). `robots.txt`: `app/robots.ts` 전부 허용, `/api/`·`/result`·`/report` 차단, `Sitemap:` 줄. `llms.txt`: `app/llms.txt/route.ts`(`dynamic = 'force-static'`) 한 줄 소개와 `/`·`/about` 링크, 안내 페이지 묶음 설명.
- 부연 15 새 의존 패키지(앱 안 `package.json`): `next`, `react`, `react-dom`, `tailwindcss`, shadcn/ui 가 들이는 `@radix-ui/*`·`class-variance-authority`·`clsx`·`tailwind-merge`. 시험: `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`, `@playwright/test`, `serve`. 상태 관리 라이브러리는 들이지 않는다.
- 부연 16 지난 반복 Flutter 계산기(`lib/main_holiday_planner.dart`, `lib/holiday_planner/ui/`, `tool/build_holiday_planner_web.sh`, `web_holiday_planner/`)와 서버(`lib/holiday_planner/server/`, `core/`)는 지우지 않는다.

## 2. 공개 API 시그니처 (ADR-0005 6절 원문)

경로는 Source 저장소 기준이다. 날짜는 시간대 없는 `'YYYY-MM-DD'` 문자열(`IsoDate`)로 다룬다.

```text
apps/holiday-planner-web/src/core/calendarDate.ts
  export type IsoDate = string                          // 'YYYY-MM-DD'
  export function isIsoDate(value: string): boolean
  export function addDays(date: IsoDate, n: number): IsoDate
  export function daysBetween(from: IsoDate, to: IsoDate): number   // to - from
  export function weekdayOf(date: IsoDate): number      // 0 일요일 .. 6 토요일
  export function isWeekend(date: IsoDate): boolean
  export function koreanWeekdayShort(date: IsoDate): string   // '월'
  export function koreanWeekdayName(date: IsoDate): string    // '월요일'
  export function todayInSeoul(now?: Date): IsoDate

apps/holiday-planner-web/src/core/school.ts
  export type SchoolLevel = 'elementary' | 'middle' | 'high'      // GA4 school_level 값
  export interface School { schoolCode: string; officeCode: string; officeName: string; name: string; level: SchoolLevel }
  // 서버 JSON 꼴(ADR-0004 School.toJson)과 같은 키. officeCode 가 GA4 region_code 값
  export function schoolLevelLabel(level: SchoolLevel): string     // '초등학교' | '중학교' | '고등학교'
  export function schoolFromJson(json: unknown): School            // 꼴이 아니면 Error

apps/holiday-planner-web/src/core/plannerCalendar.ts
  export interface PlannerCalendar { scheduleEnd: IsoDate | null; schoolClosures: IsoDate[]; holidays: IsoDate[] }
  export function calendarFromJson(json: unknown): PlannerCalendar  // POST /api/calendar 응답. 꼴이 아니면 Error

apps/holiday-planner-web/src/core/breakPlanner.ts
  export interface PlanInput { today: IsoDate; scheduleEnd: IsoDate | null; holidays: readonly IsoDate[]; schoolClosures: readonly IsoDate[] }
  export interface BreakPlan { start: IsoDate; end: IsoDate; days: number; leaveDates: IsoDate[] }   // leaveDates 오름차순
  export function planBreak(input: PlanInput & { leaveDays: number }): BreakPlan | null
  // 2절 부연 6 의 규칙. 계산 기간이 비면 null. 예외를 던지지 않는다
  // 예(AC-toy-venture-go-r2-006 자료): today '2027-05-01', scheduleEnd '2027-05-09', holidays ['2027-05-05'],
  //   closures ['2027-05-03','2027-05-04'], leaveDays 2 → {start '2027-05-01', end '2027-05-05', days 5, leaveDates ['2027-05-03','2027-05-04']}
  export type DayKind = 'weekend' | 'holiday' | 'closure' | 'school'   // 공휴일이 주말이면 'holiday'
  export function dayKind(date: IsoDate, input: PlanInput): DayKind
  export interface BreakHint { start: IsoDate; end: IsoDate; days: number; leaveNeeded: number }
  export function breakHints(input: PlanInput & { minDays?: number }): BreakHint[]   // minDays 기본 3, 시작일 순
  export type ClosureEntry = { kind: 'closure'; date: IsoDate } | { kind: 'vacation'; start: IsoDate; end: IsoDate }
  export function closureEntries(input: PlanInput): ClosureEntry[]   // 2절 부연 5 의 묶음 규칙, 계산 기간 안, 시작일 순

apps/holiday-planner-web/src/core/validation.ts
  export const minSearchLength = 2
  export function normalizeSearchQuery(input: string): string   // 공백(\s) 전부 제거. ' 한빛 초등학교 ' → '한빛초등학교'
  export function isSearchableQuery(input: string): boolean      // normalize 뒤 길이 >= 2
  export function parseLeaveDays(input: string): number | null   // 앞뒤 공백을 떼고 0..25 정수면 그 값. '-1'·'26'·'2.5'·'' → null
  export type SignupProblem = 'consent_missing' | 'invalid_email'
  export function validateSignup(input: { email: string; consent: boolean }): SignupProblem[]
  // 둘 다면 ['consent_missing', 'invalid_email']. 이메일 꼴: 공백 없는 로컬부@도메인, 도메인에 점 하나 이상('parent@' → invalid_email)

apps/holiday-planner-web/src/api/plannerApi.ts
  export abstract class PlannerApiError extends Error
  export class PlannerOffline extends PlannerApiError            // 화면 문구 '연결이 끊겼어요'
  export class PlannerServerError extends PlannerApiError        // '잠시 후 다시 시도해 주세요'
    readonly status: number | null                               // 시간 초과·읽을 수 없는 본문이면 null
  export type ReportReason = 'wrong_schedule' | 'not_fit' | 'other'
  export interface PlannerApi {
    searchSchools(normalizedQuery: string): Promise<School[]>                 // POST /api/schools/search {"query"}
    lookupSchool(schoolCode: string): Promise<School | null>                  // POST /api/schools/lookup {"schoolCode"}, 404 → null
    fetchCalendar(school: School, from: IsoDate): Promise<PlannerCalendar>    // POST /api/calendar {"school", "from"}
    preregister(email: string): Promise<void>                                 // POST /api/preregistrations {"email", "consent": true}
    submitReport(reason: ReportReason): Promise<void>                         // 가정: POST /api/reports {"reason"}(N절)
  }  // 실패하면 PlannerApiError 만 던진다
  export function createHttpPlannerApi(options?: { baseUrl?: string; fetchImpl?: typeof fetch; timeoutMs?: number;
                                                   isOnline?: () => boolean }): PlannerApi
  // baseUrl 기본 ''(같은 출처), timeoutMs 기본 10000, isOnline 기본 () => navigator.onLine

apps/holiday-planner-web/src/storage/plannerStore.ts
  export type ConsentChoice = 'granted' | 'denied'
  export interface PlannerStore {
    loadSchool(): School | null; saveSchool(school: School): void
    loadConsent(): ConsentChoice | null; saveConsent(choice: ConsentChoice): void
  }
  export const schoolStorageKey = 'holiday_planner.school'
  export const consentStorageKey = 'analytics_consent'
  export function createLocalStoragePlannerStore(storage?: Storage): PlannerStore   // 기본 window.localStorage. 읽기 실패는 null
  export function createMemoryPlannerStore(): PlannerStore   // 시험용. 같은 객체로 다시 그리면 다시 들어온 것과 같다

apps/holiday-planner-web/src/analytics/events.ts
  export const schoolSelectViewEvent = 'school_select_view'
  export const planCalculatedEvent = 'plan_calculated'
  export const scheduleReportClickEvent = 'schedule_report_click'
  export const pricingViewEvent = 'pricing_view'
  export const purchaseIntentClickEvent = 'purchase_intent_click'
  export const alertSignupSubmitEvent = 'alert_signup_submit'
  export interface PlanCalculatedParams { region_code: string; school_level: SchoolLevel; leave_days: number; max_streak_days: number }
  export type AnalyticsParams = Record<string, string | number>

apps/holiday-planner-web/src/analytics/consentAnalytics.ts
  export interface AnalyticsTransport { send(name: string, params: AnalyticsParams, pageLocation: string): void }
  export interface PlannerAnalytics {
    logEvent(name: string, params?: AnalyticsParams): void      // 예외를 던지지 않는다
    readonly consent: ConsentChoice | null
    setConsent(choice: ConsentChoice): void                      // 동의 안내 판·서비스 안내 화면이 부른다
    subscribe(listener: () => void): () => void                  // consent 변화 알림(판 숨김·안내 화면 표시)
  }
  export class ConsentGatedAnalytics implements PlannerAnalytics
    constructor(options: { store: PlannerStore; createTransport: () => AnalyticsTransport | null;
                           pageLocation?: () => string })
  // 2절 부연 9. 선택 전에는 (name, params, pageLocation) 을 메모리 대기열에 쌓는다. granted 가 되면 createTransport() 를
  // 그때 처음 한 번 부르고 대기열을 순서대로 send 한 뒤 비운다. denied 면 대기열을 버리고 그 뒤로 send 하지 않는다
  export function currentPageLocation(loc?: Location): string   // origin + pathname (+ '?sdlc_smoke=1')
  export class RecordingTransport implements AnalyticsTransport  // 시험용
    readonly sent: Array<{ name: string; params: AnalyticsParams; pageLocation: string }>

apps/holiday-planner-web/src/analytics/gtagTransport.ts
  export function createGtagTransport(measurementId: string, doc?: Document): AnalyticsTransport | null
  // measurementId 가 비면 null. 처음 부를 때 gtag.js <script> 를 넣고 gtag('js')·gtag('config', id, {send_page_view: false}).
  // send 는 gtag('event', name, {...params, page_location})

apps/holiday-planner-web/src/ui/uxKeys.ts
  // ux/keys.md 의 Key 마다 상수 하나(74개). 이름은 계약 5절 Dart 식별자 규칙, 값은 uxkey: 를 뗀 코드 Key
  export const toyVentureGoR201SchoolSearchInput = 'ux.toy_venture_go_r2.01.school_search_input'
  export const toyVentureGoR201ConsentAcceptButton = 'ux.toy_venture_go_r2.01.consent_accept_button'
  export const toyVentureGoR202BreakRange = 'ux.toy_venture_go_r2.02.break_range'
  export const toyVentureGoR203EmailInput = 'ux.toy_venture_go_r2.03.email_input'
  export const toyVentureGoR206BreakItem = 'ux.toy_venture_go_r2.06.break_item'
  // … 레지스트리 전부를 같은 꼴로
  export function uxKey(key: string): { 'data-ux-key': string }
  export function byUxKey(key: string): string                    // CSS 선택자 '[data-ux-key="<key>"]'

apps/holiday-planner-web/src/ui/PlannerProvider.tsx
  export interface PlannerNavigator { push(path: string): void; replace(path: string): void }
  export interface PlanResult { id: string; school: School; leaveDays: number; calendar: PlannerCalendar;
                                today: IsoDate; plan: BreakPlan | null }
  export interface PlannerProviderProps { api: PlannerApi; store: PlannerStore; analytics: PlannerAnalytics;
                                          navigator: PlannerNavigator; today?: IsoDate; children: React.ReactNode }
  export function PlannerProvider(props: PlannerProviderProps): JSX.Element   // today 없으면 todayInSeoul()
  export function usePlanner(): { api; store; analytics; navigator; today: IsoDate;
                                  result: PlanResult | null; calculate(school: School, leaveDays: number): Promise<void> }
  // calculate: api.fetchCalendar(school, today) → planBreak → store.saveSchool(school) → result 저장 → navigator.push('/result').
  //   실패하면 PlannerApiError 를 그대로 던진다(화면이 문구로 바꾼다)

apps/holiday-planner-web/src/ui/screens.tsx                      // 'use client'
  export function SchoolSearchScreen(): JSX.Element               // UX-toy-venture-go-r2-01 본문
  export function ResultScreen(): JSX.Element                     // UX-toy-venture-go-r2-02(+03 펼침). result 가 없으면 navigator.replace('/')
  export function AlertPanel(): JSX.Element                       // UX-toy-venture-go-r2-03. 열릴 때 pricing_view
  export function ReportScreen(): JSX.Element                     // UX-toy-venture-go-r2-04
  export function AboutScreen(): JSX.Element                      // UX-toy-venture-go-r2-05
  export function GuideCalculator(props: { school: School }): JSX.Element   // UX-toy-venture-go-r2-06 계산 묶음
  export function ConsentBanner(): JSX.Element                    // consent 가 null 일 때만 그린다
  export function SiteHeader(props: { screen: '01' | '02' | '04' | '05' | '06' }): JSX.Element   // service_name Key 번호
  export function SiteFooter(props: { screen: '01' | '02' | '04' | '05' | '06' }): JSX.Element   // service_guide_link Key 번호

apps/holiday-planner-web/src/ui/MemoryPlannerApp.tsx             // 시험용 앱 틀. next/navigation 없이 jsdom 에서 화면 흐름을 돈다
  export function MemoryPlannerApp(props: { api: PlannerApi; store: PlannerStore; analytics: PlannerAnalytics;
                                            today?: IsoDate; initialPath?: string; guideSchool?: School;
                                            onNavigate?: (path: string) => void }): JSX.Element
  // initialPath '/' | '/result' | '/report' | '/about' | '/schools/<code>'(guideSchool 필요). 공통 틀(머리글·바닥글·
  // 동의 안내 판)까지 실제 layout 과 같은 컴포넌트로 그리고 경로를 메모리로 바꾼다. 실제 앱과 같은 화면 컴포넌트를 쓴다
  export function currentPath(): string                           // 마지막으로 그린 MemoryPlannerApp 의 경로

apps/holiday-planner-web/src/build/guideData.ts                  // 빌드 전용(서버 컴포넌트·generateStaticParams 가 부른다)
  export const guideSchoolLevels: readonly SchoolLevel[] = ['elementary']
  export interface GuideSchool { school: School; calendar: PlannerCalendar }
  export interface GuideData { builtOn: IsoDate; schools: GuideSchool[] }
  export interface GuideDataSource { load(builtOn: IsoDate): Promise<GuideData> }
  export function createApiGuideDataSource(options: { origin: string; fetchImpl?: typeof fetch; concurrency?: number }): GuideDataSource
  // /sitemap-schools.xml → lookup → level 거르기 → calendar. 재시도·1% 규칙은 2절 부연 5
  export function createFixtureGuideDataSource(path: string): GuideDataSource
  // 파일 꼴: {"builtOn": "YYYY-MM-DD", "schools": [{"school": School, "calendar": PlannerCalendar}]}
  export function loadGuideData(env?: NodeJS.ProcessEnv): Promise<GuideData>
  // HOLIDAY_PLANNER_FIXTURE 가 있으면 fixture(builtOn 은 HOLIDAY_PLANNER_TODAY ?? 파일 값), 아니면 api(origin = buildApiOrigin(env)).
  // 한 빌드 안에서 한 번만 읽는다(모듈 캐시)
  export function guideLines(data: GuideSchool, builtOn: IsoDate): { closures: string[]; breaks: string[] }
  // 안내 페이지 두 목록의 줄 문구. 예(AC-toy-venture-go-r2-018 자료, builtOn '2027-05-01'):
  //   closures ['2027-05-03 월요일 재량휴업일', '2027-05-04 화요일 재량휴업일'], breaks ['2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요']

apps/holiday-planner-web/src/build/apiOrigin.ts
  export const defaultBuildApiOrigin: string                      // Cloud Run 서비스 URL(N절)
  export function buildApiOrigin(env?: NodeJS.ProcessEnv): string // HOLIDAY_PLANNER_API_ORIGIN ?? defaultBuildApiOrigin
  export function siteUrl(env?: NodeJS.ProcessEnv): URL           // SDLC_SITE_URL ?? SITE_BASE_URL ?? 'http://localhost:3000'

apps/holiday-planner-web/app/                                    // Next.js App Router 경로(공개 주소가 계약이다)
  layout.tsx                    // <html lang="ko">, Pretendard(next/font/local), 공통 틀, PlannerProvider(실제 구현 주입)
  page.tsx                      // '/'      metadata.title '가족 연휴 계산기', WebApplication JSON-LD
  result/page.tsx               // '/result'
  report/page.tsx               // '/report'
  about/page.tsx                // '/about'
  schools/[schoolCode]/page.tsx // '/schools/<schoolCode>'  generateStaticParams(), generateMetadata(), dynamicParams = false
  not-found.tsx                 // out/404.html. '찾는 페이지가 없어요', <a href="/">계산기로 가기</a>
  sitemap.ts, robots.ts, llms.txt/route.ts, globals.css(테마 토큰. ui_lint 테마 파일)
apps/holiday-planner-web/next.config.ts   // output 'export', trailingSlash false, images.unoptimized, env.GA4_MEASUREMENT_ID
apps/holiday-planner-web/package.json     // scripts: build, typecheck(tsc --noEmit), lint(next lint), test(vitest run),
                                          //   test:acceptance(vitest run --config vitest.acceptance.config.ts),
                                          //   test:e2e(playwright test)
firebase.json                              // 2절 부연 1. hosting.public apps/holiday-planner-web/out, rewrites /api/** → run holiday-planner-api
```

시험이 화면을 띄우는 꼴(jsdom, vitest + Testing Library):

```text
render(<MemoryPlannerApp api={fakeApi} store={createMemoryPlannerStore()}
         analytics={new ConsentGatedAnalytics({ store, createTransport: () => transport })}
         today="2027-05-01" initialPath="/" />)
```

`fakeApi` 는 시험이 `PlannerApi` 를 구현해 응답·지연·예외(`PlannerOffline`·`PlannerServerError`)를 정하고 받은 호출을 쌓는 가짜다. `transport` 는 `RecordingTransport` 다. 실제 브라우저가 필요한 시험(GA4 네트워크 요청, `scrollWidth`, 정적 산출물, 오프라인)은 Playwright 가 fixture 빌드 산출물 `out/` 을 `serve` 로 띄우고 `page.route('**/api/**')`·`page.route('**googletagmanager.com/**')`·`**google-analytics.com/**` 로 가로챈다.

## 3. 상류 확인 요청 (ADR-0005 N절 요지)

S3 승인 때 열린 채 넘어온 질문이다. 답이 나오면 S3 CR 로 ADR 이 바뀌고 이 사본을 다시 쓴다.

- 오류 신고를 보낼 곳: 지금 가정은 `POST /api/reports {"reason"}`. 서버에 그 경로가 없어 운영에서는 실패 안내로 끝난다. 이 에픽은 서버를 고치지 않는다.
- 사전 등록 본문: 지금 가정은 `{"email", "consent": true}`(서버가 `consent` 를 요구한다).
- `defaultBuildApiOrigin` 값: Cloud Run 서비스 URL 을 사람이 알려 줘야 한다. 모르는 동안은 빈 문자열 상수로 두고 운영 빌드는 `HOLIDAY_PLANNER_API_ORIGIN` 이 없으면 학교 목록을 못 받아 실패한다(부연 5).
- 하네스 시험 실행기가 이 앱의 vitest 인수 테스트를 셀 수 있는가: Source 루트에 `pubspec.yaml` 이 있어 실행기가 `flutter test` 만 돈다(INDEX N절).

## N. Notes

- 2026-10-31 S4a 첫 반복에서 ADR-0005 승인본으로 옮겼다. 시그니처가 바뀌면 S3 CR 로 ADR 을 고친 뒤 이 사본을 다시 쓴다.
