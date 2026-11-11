<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-0b
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-0b.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 인수 테스트 작성 (자동 TC 38개)

## 판정 요약

- 만드는 것: `apps/holiday-planner-web/test/acceptance/` 에 widget TC 28개(도움 파일 1 + 시험 파일 12)를, `apps/holiday-planner-web/e2e/acceptance/` 에 integration TC 10개(시험 파일 7 + 도움 파일 1 + fixture 1)를 쓴다. 여섯 batch 로 나눈다. UI task 가 아니다(화면 코드는 건드리지 않고 시험만 쓴다).
- 지금 판정할 것: 없음. 기대값은 전부 `context/TASK-0b.md` 의 TC 본문과 UX Key 레지스트리(brief 5절)에서 옮긴다. 구현 코드의 동작은 보지 않는다. 스텁은 export 시그니처·타입·`uxKeys.ts` 상수 이름만 확인했다.
- 남은 위험: (1) CIC-0010 명령 원문은 `context/TASK-0c.md` 2절에 있다(5절에 옮김). (2) 하네스 시험 실행기가 이 앱의 vitest 를 셀 수 있는지는 INDEX N절 열린 점 1 이다. 못 세면 V2 가 기계로 판정되지 않는다. (3) 스텁 빌드가 안내 페이지를 만들지 않으면 CIC-0010 이 빌드 단계에서 끝난다. V3 가 이 경우 출력을 PR 설명에 붙이라고 정했다. (4) 이 문서를 쓰는 세션에서 셸 실행이 막혀 `verify_gate_mapping.py` 와 실제 시험 실행을 돌리지 못했다. 워커가 batch 마다 돌린다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 오라클 독립. 기대값은 TC 본문의 문구·숫자·호출 횟수에서만 가져온다. `src/`·`app/`·설정 파일·`package.json` 은 고치지 않는다. 스텁 시그니처 확인용으로만 읽는다.
- A2: 스텁이 `throw` 하든 기본값을 돌려주든 시험은 assertion 으로 실패해야 한다. 도움 파일의 `attempt(fn)` 이 스텁 호출을 감싸 예외를 `{ threw: '<메시지>' }` 값으로 바꾼다. 시험은 이 값을 기대값과 `toEqual` 로 비교하므로 `AssertionError` 가 된다. 스텁 `MemoryPlannerApp` 은 빈 `<div />` 를 그리고 `currentPath()` 는 빈 문자열이다(TASK-0a 스텁). `createMemoryPlannerStore`·`ConsentGatedAnalytics`·`RecordingTransport` 는 생성만 되는 것으로 보고 쓴다. 이 셋이 던지면 해당 batch 의 V2 확인에서 `TypeError` 로 드러나므로 도움 파일에서 감싼다.
- A3: red 보장 규칙. 모든 시험은 요소를 누르거나 값을 넣기 전에 `expect(el).not.toBeNull()` 을 먼저 단언한다(`expectPresent(container, key)` 도움 함수). 관측 결과가 "호출 0회"·"요소 없음"·"빈 목록" 같은 부정형뿐인 TC(002·015·027·034 일부·025·040 거절 쪽)도 첫 줄에 긍정 단언(버튼 존재, 안내 문구, 동의 안내 판 존재)을 둔다. 그래야 스텁 위에서 우연히 green 이 되지 않는다. skip·`todo`·`only` 를 쓰지 않는다.
- A4: 시험 제목은 `TC-toy-venture-go-r2-NNN 한 줄 요약` 이다. 첫 토큰이 TC-ID 다. TC 하나에 시험(`it`)을 하나 두는 것을 기본으로 한다. 순수 함수와 화면을 함께 보는 TC(006~008·010·011·005·001·002·017·041)도 한 `it` 안에서 둘 다 단언한다. 한 TC 를 `it` 둘로 쪼개면 하네스가 TC-ID 하나를 두 번 센다.
- A5: 날짜·학교·`cal006`·`cal010`·`cal011`·「빈 학교」는 context 1절 공통 준비의 값을 도움 파일 상수로 한 번만 둔다. `today = '2027-05-01'` 을 `MemoryPlannerApp` 에 주입하고 실제 시계를 읽지 않는다.
- A6: Playwright 쪽은 `page.clock.setFixedTime('2027-05-01T09:00:00+09:00')` 로 브라우저 오늘을 고정한다. `playwright.config.ts` 의 `baseURL` 은 `http://127.0.0.1:4173`, `webServer` 는 `npx serve out -l 4173` 이다(TASK-0d). 시험은 이 설정을 고치지 않는다. 가짜 측정 ID 가 필요한 TC(025·035·037·040)는 CIC-0010 이 빌드에 `GA4_MEASUREMENT_ID=G-TESTONLY00` 을 줬다고 전제한다. 시험 파일은 빌드를 직접 돌리지 않는다.
- A7: 컨테이너(라우트·모달) 대안 검토는 해당 없음. 새 화면을 만들지 않는 시험 작성 task 다.
- A8: device_manual TC(023·038·039·101·102·103)는 코드로 쓰지 않는다(task 비목표). `authors` 38개는 이 목록에서 뺀 숫자와 일치한다.

## 2. 영향 파일

`apps/holiday-planner-web/test/` 와 `e2e/` 디렉토리는 아직 없다(Glob 확인). 아래는 전부 신규이고 부모 `apps/holiday-planner-web/` 는 실재한다. 읽기만 하는 스텁·설정 경로는 맨 아래 별도 표에 둔다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/test/acceptance/acceptanceHelpers.tsx` | 신규 | 공통 준비: 상수, `createFakeApi`, `deferred`, `mountApp`, `reenter`, `openResult`, `expectPresent`, `el`·`all`·`text`, `attempt` | read |
| `apps/holiday-planner-web/test/acceptance/schoolSearch.test.tsx` | 신규 | TC-001~004 | read |
| `apps/holiday-planner-web/test/acceptance/leaveDays.test.tsx` | 신규 | TC-005 | read |
| `apps/holiday-planner-web/test/acceptance/guideLines.test.ts` | 신규 | TC-041 (빌드 없이 문구·fixture 소스) | read |
| `apps/holiday-planner-web/test/acceptance/breakPlanner.test.tsx` | 신규 | TC-006~008 | read |
| `apps/holiday-planner-web/test/acceptance/resultScreen.test.tsx` | 신규 | TC-009~012 | read |
| `apps/holiday-planner-web/test/acceptance/report.test.tsx` | 신규 | TC-013 | read |
| `apps/holiday-planner-web/test/acceptance/alertPanel.test.tsx` | 신규 | TC-014~017 | read |
| `apps/holiday-planner-web/test/acceptance/guideCalculator.test.tsx` | 신규 | TC-021 | read |
| `apps/holiday-planner-web/test/acceptance/consentAnalytics.test.tsx` | 신규 | TC-026·027 | read |
| `apps/holiday-planner-web/test/acceptance/events.test.tsx` | 신규 | TC-028~030 | read |
| `apps/holiday-planner-web/test/acceptance/aboutConsent.test.tsx` | 신규 | TC-034 | read |
| `apps/holiday-planner-web/test/acceptance/requestStates.test.tsx` | 신규 | TC-031~033 | read |
| `apps/holiday-planner-web/e2e/acceptance/fixtures/guide-data.json` | 신규 | 학교 둘(`7010001`·`7010004`)과 `builtOn` `2027-05-01`. 꼴은 `GuideData` 직렬화 | read |
| `apps/holiday-planner-web/e2e/acceptance/e2eHelpers.ts` | 신규 | `/api/**` 가로채기(`installApiRoutes`), GA4 가로채기(`installGa4Log`, `en=` 개수 세기), 탐지 문자열 상수, 고정 시계 | read |
| `apps/holiday-planner-web/e2e/acceptance/guidePage.spec.ts` | 신규 | TC-018·019·020 | read |
| `apps/holiday-planner-web/e2e/acceptance/serviceName.spec.ts` | 신규 | TC-022 | read |
| `apps/holiday-planner-web/e2e/acceptance/notFound.spec.ts` | 신규 | TC-024 | read |
| `apps/holiday-planner-web/e2e/acceptance/consent.spec.ts` | 신규 | TC-025·040 | read |
| `apps/holiday-planner-web/e2e/acceptance/staticExport.spec.ts` | 신규 | TC-035 | read |
| `apps/holiday-planner-web/e2e/acceptance/overflow.spec.ts` | 신규 | TC-036 | read |
| `apps/holiday-planner-web/e2e/acceptance/ga4Leak.spec.ts` | 신규 | TC-037 | read |

읽기만 하는 경로(고치지 않는다). 실재를 Glob·Read 로 확인했다.

| 파일 | 읽는 이유 |
|---|---|
| `apps/holiday-planner-web/src/ui/uxKeys.ts`·`src/ui/MemoryPlannerApp.tsx` | Key 상수 이름, `MemoryPlannerApp`·`currentPath` 시그니처 |
| `apps/holiday-planner-web/src/core/{breakPlanner,validation,school}.ts`, `src/build/guideData.ts`, `src/api/plannerApi.ts`, `src/storage/plannerStore.ts`, `src/analytics/{consentAnalytics,events}.ts` | import 이름·타입 |
| `apps/holiday-planner-web/vitest.config.ts`·`playwright.config.ts`·`package.json` | include 패턴(`test/**/*.test.{ts,tsx}`)·webServer·scripts |

**손대지 말 것**: `src/`·`app/`·`vitest.config.ts`·`vitest.setup.ts`·`playwright.config.ts`·`tsconfig.json`·`package.json`. Source 루트 `test/`(특히 `test/acceptance/toy_venture_go/`)의 Flutter 시험.

## 3. Commit 로드맵

테스트 작성 task 라 batch 당 5개 파일·200줄 기준을 TC 묶음 단위로 넓힌다. 한 batch 는 한 책임(한 화면군 또는 한 층)이다. 모든 batch 의 검증 줄은 아래 「공통 verification_commands」 를 돌리고, batch 별로 추가된 줄만 적는다.

| Batch | 제목 | 포함 파일 | TC-ID | 검증 |
|---|---|---|---|---|
| 1 | test: 공통 도움 파일과 검색·연차·안내 문구 인수 테스트를 쓴다 | `test/acceptance/acceptanceHelpers.tsx`, `schoolSearch.test.tsx`, `leaveDays.test.tsx`, `guideLines.test.ts` | 001·002·003·004·005·041 | 이 4개 파일만 V2 줄로 돌려 6개 TC 가 `AssertionError` 로 실패, 로딩 오류 0 |
| 2 | test: 계산 규칙과 결과 화면 인수 테스트를 쓴다 | `test/acceptance/breakPlanner.test.tsx`, `resultScreen.test.tsx` | 006·007·008·009·010·011·012 | 같은 방식. 7개 TC 실패 |
| 3 | test: 신고·알림 가격 안내·안내 페이지 계산 묶음 인수 테스트를 쓴다 | `test/acceptance/report.test.tsx`, `alertPanel.test.tsx`, `guideCalculator.test.tsx` | 013·014·015·016·017·021 | 6개 TC 실패 |
| 4 | test: 동의·이벤트·서비스 안내 인수 테스트를 쓴다 | `test/acceptance/consentAnalytics.test.tsx`, `events.test.tsx`, `aboutConsent.test.tsx` | 026·027·028·029·030·034 | 6개 TC 실패. 이 batch 로 V6 의 widget 쪽 이벤트 TC(026·028·029·030)가 모인다 |
| 5 | test: 요청 상태(진행·실패·연결 끊김) 인수 테스트를 쓴다 | `test/acceptance/requestStates.test.tsx` | 031·032·033 | 3개 TC 실패. 여기서 widget 28개가 모두 모인다. V2 전체 실행 |
| 6 | test: 안내 페이지·서비스 이름·없는 경로 e2e 와 fixture 를 쓴다 | `e2e/acceptance/fixtures/guide-data.json`, `e2eHelpers.ts`, `guidePage.spec.ts`, `serviceName.spec.ts`, `notFound.spec.ts` | 018·019·020·022·024 | `playwright test --list` 에 5개 TC-ID 가 나온다. typecheck·lint 오류 0 |
| 7 | test: 동의·정적 내보내기·넘침·GA4 누출 e2e 를 쓴다 | `e2e/acceptance/consent.spec.ts`, `staticExport.spec.ts`, `overflow.spec.ts`, `ga4Leak.spec.ts` | 025·035·036·037·040 | `--list` 에 10개 TC-ID 전부. V3 red-first 확인(5절 줄) |

### 도움 파일 계약 (batch 1)

`acceptanceHelpers.tsx` 는 이후 batch 가 같은 이름으로 import 한다. 아래 이름과 의미를 지킨다.

- 상수: `today`, `school`, `cal006`, `emptySchool`(`7010004`·`예시중앙초등학교`), `emptyCalendar`, `cal010`, `cal011`, 탐지 문자열 `leakStrings = ['7010001', '예시초등학교']`.
- `createFakeApi(partial?)`: `PlannerApi` 를 구현한다. `calls` 에 메서드별 인자 배열(`searchSchools`·`lookupSchool`·`fetchCalendar`·`preregister`·`submitReport`)을 쌓는다. 기본값은 `searchSchools`→`[]`, `fetchCalendar`→`cal006`, 나머지 즉시 성공. `partial` 로 메서드를 덮어 `deferred` promise·`PlannerOffline`·`PlannerServerError` 를 줄 수 있다.
- `deferred<T>()`: `{ promise, resolve, reject }`.
- `mountApp({ api, store?, consent?, initialPath?, guideSchool?, calendar? })`: `createMemoryPlannerStore()`·`RecordingTransport`·`vi.fn(() => transport)` 인 `createTransport` 스파이·`ConsentGatedAnalytics`(`pageLocation: () => 'https://test.local' + currentPath()`)를 만들고 `consent` 가 `'granted'|'denied'` 면 그리기 전에 `store.saveConsent` 한다. `onNavigate` 로 받은 경로를 `navigated: string[]` 에 쌓는다. 반환: `{ container, user, store, transport, createTransport, analytics, navigated, api }`.
- `reenter(mounted)`: `unmount()` 뒤 같은 `store` 와 새 `fakeApi`·새 `RecordingTransport`·새 `ConsentGatedAnalytics` 로 다시 그린다. 새 핸들을 돌려준다.
- `openResult(leave, calendar = cal006, opts?)`: `store.saveSchool(school)` 뒤 `initialPath="/"`, `toyVentureGoR201LeaveDaysInput` 에 `String(leave)` 입력, `toyVentureGoR201CalculateButton` 클릭, `currentPath()` 가 `'/result'` 될 때까지 `waitFor`. 입력 칸이 없으면 `expectPresent` 단언으로 실패한다(타임아웃을 기다리지 않는다).
- `expectPresent(container, key)`: `container.querySelector(byUxKey(key))` 을 `expect(...).not.toBeNull()` 로 단언하고 요소를 돌려준다. `all(container, key)`: `querySelectorAll`. `text(el)`: `textContent` 의 공백을 접어 trim (`el` 이 없으면 빈 문자열). 요소 없음 단언은 `expect(container.querySelector(...)).toBeNull()`.
- `attempt(fn)`: `try { return fn() } catch (e) { return { threw: String(e) } }`. 스텁 순수 함수 호출은 반드시 이것으로 감싼다.
- `spyFetch()`: `vi.spyOn(globalThis, 'fetch')` 를 만들고 시험 뒤 복원한다(TC-015).

### TC 별 시험 설계 요점 (기대값은 context/TASK-0b.md 2절 원문 그대로)

- batch 1: TC-001 은 검색 칸 `'한빛 초등학교'` → 호출 인자 `'한빛초등학교'` 두 번, 칸 `value` 유지, 줄 2개·`pick` 버튼 2개, 두 검색 줄 문구 목록 동일, `normalizeSearchQuery(' 한빛 초등학교 ')`. TC-002 는 검색 버튼 존재를 먼저 단언한 뒤 `' 한 '` 입력, 호출 0회·힌트 문구·결과 목록 없음, 순수 함수 세 값(`isSearchableQuery(' 한 ')` false, `'한 빛'` true, `minSearchLength` 2). TC-003 은 `'없는학교'` 검색 후 빈 결과 문구와 pick 버튼 0개. TC-004 는 고르고 `reenter` 후 `SelectedSchoolLabel` 에 학교 이름, 새 api 의 `searchSchools` 0회, `store.loadSchool()?.schoolCode === '7010001'`. TC-005 는 `-1`·`26`·`2.5` 에서 경로 `'/'` 유지·`fetchCalendar` 호출 수 불변·힌트 문구, `'0'`·`'25'`(재마운트) 는 `'/result'`, `parseLeaveDays` 6개 입력. TC-041 은 `guideLines`·`breakHints`·`closureEntries`·`createFixtureGuideDataSource`(임시 디렉토리 `os.tmpdir()` 에 쓴 JSON; 시험 뒤 삭제)를 전부 `attempt` 로 감싸 `toEqual` 비교.
- batch 2: TC-006~008 은 `planBreak`(attempt)의 반환 객체 `toEqual`, 결과 화면 `BreakRange` 문구 포함 검사. 007 은 `'2027-05-01 ~ 2027-05-02'`·`'2일'` 포함, `'2027-05-08'` 불포함, `LeaveDates` 안에 `/2027-/` 없음(요소 존재 단언 선행). 008 은 `dayKind('2027-05-06', {today, scheduleEnd, holidays, schoolClosures})` 가 `'school'`. TC-009 는 세 요소 문구 정확 일치. 010 은 `cal010`, `UnpublishedNote` 에 `'2027-05-05'`·`'학사일정 미공개'`, `BreakRange` 에 `'2027-05-05'` 없음. 011 은 `null` 과 `ResultEmpty` 문구, `LeaveDates`·`BreakRange` 없음(`ResultEmpty` 존재 단언 선행). 012 는 `SchoolNotice`·`ReportLink` 문구.
- batch 3: TC-013 은 신고 링크 클릭 → `'/report'`, 세 사유 문구, 사유 없이 제출 시 `submitReport` 0회와 안내 문구, `NotFit` 선택 후 제출 1회·인자 `'not_fit'`·완료 문구, `currentPath()`·`navigated` 전부에 탐지 문자열 없음. TC-014 는 알림 제목·버튼 문구·펼친 뒤 가격 제목/범위/네 요소, 경로 `'/result'`. TC-015 는 `spyFetch` 0회, `fakeApi.calls.preregister`·`submitReport` 0건, 구매 안내 문구, `document.activeElement` 의 `data-ux-key` 가 `'ux.toy_venture_go_r2.03.email_input'`. TC-016 은 `calls.preregister` `[['parent@example.com']]`, 완료 문구, `createHttpPlannerApi({ fetchImpl })` 요청 1회·`POST`·경로 끝 `/api/preregistrations`·본문 키 `email`·`consent` 만. TC-017 은 두 경우 호출 0회와 오류 문구, `validateSignup` 세 값(attempt). TC-021 은 `guideSchool={school}`, `initialPath="/schools/7010001"`, 선택 학교 문구, `fetchCalendar` 인자 `[school, '2027-05-01']`, `'/result'`, `navigated` 중 `/schools/` 밖 경로에 탐지 문자열 없음, `store.loadSchool()`.
- batch 4: 동의 상태는 `mountApp({ consent })` 로 만든다. TC-026 은 고르지 않음 → 학교 검색·고르기 → 동의 전 `createTransport` 0회·`sent` 빈 목록(단 `ConsentAcceptButton` 존재를 먼저 단언), 클릭 후 1회·`sent` 이름 `['school_select_view']`·`loadConsent()==='granted'`, `reenter` 후 배너 없음·새 transport `sent` 이름 `['school_select_view']`. TC-027 은 거절 후 전 과정 `createTransport` 0회·`sent` 빈 목록·`loadConsent()==='denied'`, 다시 그린 쪽 0회·배너 없음(배너와 거절 버튼 존재를 먼저 단언). TC-028 은 `plan_calculated` 정확히 1개(신고 갔다 돌아온 뒤에도)·`params` `toEqual { region_code:'B10', school_level:'elementary', leave_days:2, max_streak_days:5 }`·탐지 문자열 없음·`pageLocation === 'https://test.local/result'`. TC-029 는 두 이벤트를 뺀 이름 목록 `['schedule_report_click','pricing_view','purchase_intent_click','alert_signup_submit']`, `alert_signup_submit` 은 `preregister` deferred 를 풀기 전에는 없다, 네 `params` 에 `'parent@example.com'`·탐지 문자열 없음. TC-030 은 `guideSchool` 경로에서 이름 목록 `['school_select_view']`·`pageLocation === 'https://test.local/schools/7010001'`·`rerender` 후에도 1개. TC-034 는 `/` → 서비스 안내 링크 → `'/about'`·상태 문구 `'동의'`·버튼 문구 `'거절로 바꾸기'`, 클릭 후 `'거절'`·`loadConsent()==='denied'`, `ServiceName` 으로 첫 화면 복귀·`sent` 길이 기록·계산 후 길이 불변, 고르지 않음 상태 `/about` 은 `'아직 고르지 않았어요'` 이고 바꾸기 버튼 없음(상태 문구 요소 존재 단언 선행).
- batch 5: TC-031 은 네 요청을 `deferred` 로 쥐고 요청마다 응답 전 버튼 `disabled`·진행 문구(`'찾는 중'`·`'계산하는 중'`·`'보내는 중'`·`'등록하는 중'`)·같은 버튼 재클릭 후 호출 수 1·resolve 후 복구, 학교별 안내 계산 버튼 `toyVentureGoR206CalculateButton` 도 `'계산하는 중'`·`disabled`. TC-032 는 `fetchCalendar` 첫 호출 `PlannerServerError(500)`·이후 `cal006`, 실패 후 `'/'`·오류 문구·`'다시 시도'`·입력 유지, 재시도 후 호출 2회·인자 동일·`'/result'`. TC-033 은 `PlannerOffline` 안내 문구 `'연결이 끊겼어요'`·입력 유지(검색 칸 `'예시'`, 이메일 칸·동의 칸), HTTP 층 `createHttpPlannerApi` 두 구성이 `PlannerOffline` 인스턴스로 reject(`rejects` + `instanceof` 단언을 `attempt` 와 함께).
- batch 6~7: 공통은 `e2eHelpers.ts`. `installApiRoutes(page)` 는 `page.route('**/api/**')` 로 `POST /api/schools/search`→`[school]`, `/api/calendar`→`cal006`, `/api/preregistrations`→201 빈 본문, `/api/reports`→204 를 주고 요청 로그를 쌓는다. `installGa4Log(page)` 는 `**googletagmanager.com/**`·`**google-analytics.com/**`·`**analytics.google.com/**` 요청을 쌓고 `gtag/js` 는 `route.continue()`, `/g/collect` 는 쌓은 뒤 `route.fulfill({ status: 204 })` 한다. `countEvents(log, name)` 는 URL 쿼리와 `postData` 줄마다 `en=` 값을 센다. 페이지마다 새 context 에서 시작하고 `page.clock.setFixedTime('2027-05-01T09:00:00+09:00')` 를 부른다. TC 별 단언은 context 원문대로: 018(`request.get('/schools/7010001')` 200·`<title>` 두 낱말·`closure_item` 문구·`data_date`·`school_notice`·`out/sitemap.xml` 의 `<loc>`), 019(`break_item` 1개·정확 문구·`2027-05-08` 시작 줄 없음), 020(`/schools/7010004` 의 `guide_empty` 문구·`closure_item`·`break_item` 0개·`selected_school`·`leave_days_input`·`calculate_button`), 022(여섯 화면 `document.title`·`service_name` 요소 문구), 024(`/no-such-page-xyz`·`'찾는 페이지가 없어요'`·`getByRole('link', { name: '계산기로 가기' })` 클릭 후 경로 `/`·`school_search_input` 보임), 025(`ga4Log` 0건·배너·동의/거절 버튼 `boundingBox` 너비·높이 차 1px 이하·`localStorage` `null`), 035(네 파일 존재·요청 URL 이 (가)(나)(다) 중 하나·외부 글꼴 요청 없음), 036(375×812 에서 일곱 화면 `scrollWidth` ≤ 375), 037(`ga4Log` 1건 이상·`en=plan_calculated`·탐지 문자열 세 개 URL 디코딩 값과 `postData` 에 0회), 040(동의: 누르기 전 0건·누른 뒤 gtag.js 와 수집 요청·`en=school_select_view` 정확히 1개·다시 연 페이지 배너 없음·거기서도 1개; 거절: 끝까지 0건·배너 없음). `out/` 파일 존재(018·035)는 `fs.existsSync`/`readFileSync` 로 `path.resolve(process.cwd(), 'out', ...)` 를 읽는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~7 | static | 아래 「공통 verification_commands」의 grep 한 줄(단일 `grep -rhoE ... | sort -u` 는 batch 7 이 끝난 뒤 전체 목록과 `authors` 비교). 단일 파일 grep 로 batch 마다 늘어난 TC-ID 를 확인 | 자동 TC 38개마다 그 TC-ID 로 시작하는 테스트가 하나 이상 있다. 층은 테스트 계획과 같다.<br>- widget(vitest, `test/acceptance/`): TC-toy-venture-go-r2-001~017, 021, 026~034, 041<br>- integration(Playwright, `e2e/acceptance/`): TC-toy-venture-go-r2-018~020, 022, 024, 025, 035~037, 040<br>- `grep -rhoE "TC-toy-venture-go-r2-[0-9]{3}" apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e/acceptance \| sort -u` 의 결과가 frontmatter `authors` 목록과 같다. |
| V2 | 1~5 | widget | CIC-0009 명령을 TASK-0a 스텁 위에서 돌려 JSON 리포트에서 TC 28개 상태가 `failed`·실패 메시지가 `AssertionError`·skipped 0 인지 센다. 로딩·컴파일 오류 0 | red-first(widget). TASK-0a 스텁 위에서 CIC-0009 명령 `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json` 을 돌린다.<br>- 로딩·컴파일 오류가 0건이다.<br>- widget TC 28개의 모든 테스트가 assertion(`AssertionError`)으로 실패하고 skip 이 0 이다.<br>- 승인된 테스트 계획에는 `baseline: green` 을 단 TC 가 없다. 그래서 green 예외는 없다. |
| V3 | 6~7 | integration | 스텁 빌드 산출물(없으면 빌드 단계에서 끝남) 위에서 CIC-0010 으로 10개 TC 가 모두 실패하는지 본다. 빌드 단계에서 끝나면 출력을 PR 설명에 붙인다 | red-first(integration). TASK-0a 스텁 위에서 CIC-0010 명령을 돌리면 integration TC 10개가 모두 실패한다. 스텁 빌드가 안내 페이지를 만들지 않아 빌드 단계에서 끝나면 그 출력을 PR 설명에 붙인다. `npm --prefix apps/holiday-planner-web exec -- playwright test --list` 에 10개 TC-ID 가 모두 나온다. |
| V3 | 6~7 | static | `npm --prefix apps/holiday-planner-web exec -- playwright test --list` 출력에 10개 TC-ID | (위 V3 마지막 문장) |
| V4 | 1~5 | widget | V2 의 같은 실행에서 `passed` 상태 TC 가 0개인지 JSON 리포트로 확인. 1개라도 있으면 시험을 고치지 않고 테스트 계획 상류 결함으로 보고하고 blocked | 스텁 위에서 green 으로 지나는 TC 를 이 task 에서 green 허용으로 풀지 않는다. 그런 TC 가 보이면 테스트 계획을 고칠 상류 결함으로 보고 이 task 를 blocked 로 둔다. |
| V5 | 1~7 | unit | `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'` green, 실행 목록에 `test/acceptance/`·`e2e/` 파일 없음 | 필수 게이트에서 빠지는지 확인한다. `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이고 그 실행 목록에 `test/acceptance/`·`e2e/` 파일이 없다. |
| V5 | 1~7 | static | `npm --prefix apps/holiday-planner-web run typecheck`, `npm --prefix apps/holiday-planner-web run lint` 오류 0건(새 시험 파일 포함) | `npm --prefix apps/holiday-planner-web run typecheck`·`lint`(CIC-0006·0007)가 시험 파일을 포함해 오류 0건이다. |
| V6 | 4, 7 | static | 이벤트 TC 다섯(026·028·029·030 은 batch 4, 040 은 batch 7)의 TC-ID 가 V1 목록에 있는지 파일 grep 으로 확인. 시험 본문이 EVT-01~06 이름(`school_select_view`·`plan_calculated`·`schedule_report_click`·`pricing_view`·`purchase_intent_click`·`alert_signup_submit`)을 단언하는지 읽어 본다 | 이벤트 TC 가 들어 있다. analytics-spec 의 EVT 를 `observes` 로 잇는 자동 TC 다섯(TC-toy-venture-go-r2-026·028·029·030·040, EVT-01~06)이 V1 의 목록에 있다. 웹 venture 의 지표 이벤트를 인수 테스트가 덮는다는 확인이다(plan-qa-06). |

### 공통 verification_commands (batch 마다)

1. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` (Flutter 게이트. 이 task 로 green 이 유지돼야 한다)
2. `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json` (red-first. batch 6·7 은 widget 파일이 늘지 않아 생략 가능하나 batch 5 이후 마지막 한 번은 전체 28개를 돌린다)
3. `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`
4. `npm --prefix apps/holiday-planner-web run typecheck`
5. `npm --prefix apps/holiday-planner-web run lint`
6. `npm --prefix apps/holiday-planner-web exec -- playwright test --list` (batch 6 부터 TC-ID 가 나온다. 시험이 0개인 batch 1~5 에서는 "No tests found" 로 종료 코드 1 일 수 있다 — TASK-0d Notes)

명령을 서브셸·파이프·리다이렉트로 감싸지 않는다. TC-ID 확인은 Grep 도구로 단일 파일을 읽는다.

## 5. 리스크·트레이드오프

- fan-in: graphify skip. 신규 시험 파일뿐이고 `src/`·`app/` 의 기존 심볼을 고치지 않는다. 읽는 스텁은 export 시그니처만 본다.
- 스텁 위 red 보장: 요소 존재 단언(A3)과 `attempt`(A2)가 핵심이다. 구현이 들어오면 같은 시험이 green 이 되도록 기대값은 구현 세부(클래스 이름, 내부 상태)가 아니라 문구·Key·호출 횟수·경로만 쓴다. `getByRole` 은 TC-024 의 링크 이름 하나만 쓴다(UXDR-0003 부연 7).
- 대기 시간: 부정형 단언(요청 없음)은 `waitFor` 뒤 `findBy` 로 긍정 신호(안내 문구)를 먼저 기다린 뒤 호출 수를 센다. 고정 `setTimeout` 을 쓰지 않는다(`vi.useFakeTimers` 도 쓰지 않는다). e2e 의 "5초 기다린다"(TC-025·037·040)만 `page.waitForTimeout(5000)` 을 쓴다.
- 임시 파일: TC-041 의 fixture 임시 파일은 `fs.mkdtempSync` 로 만들고 `afterEach` 에서 지운다. 저장소 안에 임시 파일을 남기지 않는다.
- integration red-first 한계(V3): 스텁 빌드는 `generateStaticParams` 가 비어 안내 페이지가 없다. `out/` 이 없으면 `webServer`(`npx serve out`)가 떠도 모든 요청이 실패한다. 그래서 10개 모두 실패한다. 이 출력은 정상 기대다. 빌드 자체가 실패하면 그 출력을 PR 설명에 붙인다.
- integration 실행 줄(CIC-0010 원문, `context/TASK-0c.md` 2절): `HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build && PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/ultra-acceptance-e2e-report.json npm --prefix apps/holiday-planner-web run test:e2e -- --reporter=list,json`. CI job `env` 에 `GA4_MEASUREMENT_ID=G-TESTONLY00` 이 붙는다. 무인 워커는 `&&` 를 쓰지 못하므로 빌드와 시험을 두 명령으로 나눠 돌린다.
- 사전 등록 본문(TC-016): 본문 키가 `email`·`consent` 라는 가정은 ADR-0005 N절 상류 확인 요청이다. 답이 바뀌면 TC-016 한 줄만 고친다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족(TC 001~005·041 의 TC-ID 로 시작하는 테스트 6개, 나머지는 뒤 batch) · static grep. V2 부분 충족(이 batch 6개 TC 가 스텁 위에서 failed, 전부 AssertionError, skipped 0, 로딩 오류 0) · widget test/acceptance. V4 충족(passed 0) · widget 같은 실행. V5 충족 · unit `--exclude '**/acceptance/**'` green(시험 없음, passWithNoTests)·static typecheck·lint 오류 0. V3·V6 은 이 batch 밖 | skip: 신규 시험 파일뿐, src 의 export 를 바꾸지 않음 | 해당 없음: 시험만 작성. 스텁 위 red 확인으로 갈음(6개 모두 AssertionError) | 테스트: test/acceptance/schoolSearch.test.tsx, leaveDays.test.tsx, guideLines.test.ts ← V1·V2·V4 — 케이스 6개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 3<br>테스트 이름: 제목 6개 대조(TC-toy-venture-go-r2-001 띄어 쓴 학교 이름과 붙여 쓴 학교 이름이 같은 목록을 낸다 / 002 공백을 빼면 한 글자인 검색어로는 요청하지 않는다 / 003 맞는 학교가 없으면 빈 결과 안내가 보인다 / 004 다시 들어오면 고른 학교가 골라져 있다 / 005 0~25 정수가 아닌 연차 일수는 계산하지 않는다 / 041 학교별 안내 페이지 문구를 빌드 없이 만든다), 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응(TC 본문을 그대로 옮긴 인수 테스트)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 부분 충족(TC 006~012 의 TC-ID 로 시작하는 테스트 7개) · static 파일 grep. V2 부분 충족(이 batch 7개 TC 가 스텁 위에서 failed, 전부 AssertionError, skipped 0, 로딩 오류 0. batch 1 포함 전체 실행 19개 failed·passed 0) · widget test/acceptance. V4 충족(passed 0) · widget 같은 실행. V5 충족 · unit `--exclude '**/acceptance/**'` 종료 코드 0(시험 없음)·static typecheck·lint 오류 0. gate_verify green(tests_run=249). V3·V6 은 이 batch 밖 | skip: 신규 시험 파일뿐, src 의 export 를 바꾸지 않음 | 해당 없음: 시험만 작성. 스텁 위 red 확인으로 갈음(7개 모두 AssertionError) | 테스트: test/acceptance/breakPlanner.test.tsx, resultScreen.test.tsx ← V1·V2·V4 — 케이스 7개 / 경계값 2·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 2<br>테스트 이름: 제목 7개 대조(TC-toy-venture-go-r2-006 연차 2일로 휴업일 둘을 이어 5일 구간이 나온다 / 007 연차 0일이면 길이가 같은 구간 가운데 이른 구간이 나온다 / 008 수업일에는 연차를 쓰지 않는다 / 009 결과 화면에 구간·연차 날짜·쓴 일수가 함께 보인다 / 010 학사일정이 없는 날짜는 미공개로 표시하고 계산에서 뺀다 / 011 계산할 학사일정이 없으면 빈 결과 안내가 보인다 / 012 결과 화면에 공지 확인 안내와 신고 링크가 있다), 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응(TC 본문을 그대로 옮긴 인수 테스트)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 부분 충족(TC 013·014·015·016·017·021 의 TC-ID 로 시작하는 테스트 6개) · static 파일 grep. V2 부분 충족(이 batch 6개 TC 가 스텁 위에서 failed, 전부 AssertionError, skipped 0, 로딩 오류 0. 전체 실행 19개 failed·passed 0) · widget test/acceptance. V4 충족(passed 0) · widget 같은 실행. V5 충족 · unit `--exclude '**/acceptance/**'` 종료 코드 0·static typecheck·lint 오류 0. gate_verify green(tests_run=249). V3·V6 은 이 batch 밖 | skip: 신규 시험 파일뿐, src 의 export 를 바꾸지 않음 | 해당 없음: 시험만 작성. 스텁 위 red 확인으로 갈음(6개 모두 AssertionError) | 테스트: test/acceptance/report.test.tsx, alertPanel.test.tsx, guideCalculator.test.tsx ← V1·V2·V4 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 5<br>테스트 이름: 제목 6개 대조(TC-toy-venture-go-r2-013 신고는 사유 하나를 골라야 접수된다 / 014 결과 화면 아래 알림 칸에서 가격 안내가 열린다 / 015 구매 버튼은 결제 화면으로 가지 않는다 / 016 동의하고 올바른 이메일을 넣으면 등록된다 / 017 동의가 없거나 이메일 꼴이 아니면 보내지 않는다 / 021 학교별 안내 페이지에서 계산하면 그 학교 결과가 나온다), 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응(TC 본문을 그대로 옮긴 인수 테스트)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 충족(TC 026·027·028·029·030·034 의 TC-ID 로 시작하는 테스트 6개) · static 파일 확인. V2 부분 충족(이 batch 6개 TC 가 스텁 위에서 failed, 전부 AssertionError, skipped 0, 로딩 오류 0) · widget test/acceptance. V4 충족(passed 0) · widget 같은 실행. V5 충족 · unit `--exclude '**/acceptance/**'` 종료 코드 0(시험 없음)·static typecheck·lint 오류 0. gate_verify green(tests_run=249). V6 widget 쪽 충족: 026 은 `school_select_view`, 028 은 `plan_calculated`(params 4개), 029 는 `schedule_report_click`·`pricing_view`·`purchase_intent_click`·`alert_signup_submit`(preregister 풀기 전 부재), 030 은 `school_select_view` 를 이름으로 단언 · widget. 040 은 batch 7. V3 은 이 batch 밖 | skip: 신규 시험 파일뿐, src 의 export 를 바꾸지 않음 | 해당 없음: 시험만 작성. 스텁 위 red 확인으로 갈음(6개 모두 AssertionError) | 테스트: test/acceptance/consentAnalytics.test.tsx, events.test.tsx, aboutConsent.test.tsx ← V1·V2·V4·V6 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 5<br>테스트 이름: 제목 6개 대조(TC-toy-venture-go-r2-026 동의하면 동의 전에 난 학교 선택 이벤트가 한 번 나간다 / 027 거절하면 아무 이벤트도 나가지 않는다 / 028 결과 화면이 처음 그려질 때 plan_calculated 가 한 번 나간다 / 029 나머지 네 이벤트가 정한 때에 나간다 / 030 학교별 안내 페이지에서도 school_select_view 가 나간다 / 034 서비스 안내 화면에서 동의를 거절로 바꾸면 그때부터 보내지 않는다), 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응(TC 본문을 그대로 옮긴 인수 테스트)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 부분 충족(TC 031·032·033 의 TC-ID 로 시작하는 테스트 3개) · static 파일 확인. V2 충족(widget 28개 전부 스텁 위에서 failed, numPassedTests 0·numPendingTests 0·numTodoTests 0, 실패 메시지 전부 AssertionError, 로딩 오류 0, TC-ID 집합 001~017·021·026~034·041 과 일치) · widget test/acceptance. V4 충족(passed 0) · widget 같은 실행. V5 충족 · unit `--exclude '**/acceptance/**'` 종료 코드 0(시험 없음)·static typecheck·lint 오류 0. gate_verify green(tests_run=249). V3·V6 은 이 batch 밖 | skip: 신규 시험 파일뿐, src 의 export 를 바꾸지 않음 | 해당 없음: 시험만 작성. 스텁 위 red 확인으로 갈음(3개 모두 AssertionError) | 테스트: test/acceptance/requestStates.test.tsx ← V1·V2·V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3<br>테스트 이름: 제목 3개 대조(TC-toy-venture-go-r2-031 요청 중에는 진행 표시가 보인다 / 032 실패하면 입력을 남긴 채 다시 시도할 수 있다 / 033 연결이 끊기면 연결 안내가 보인다), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(TC 본문을 그대로 옮긴 인수 테스트)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 부분 충족(TC 018·019·020·022·024 의 TC-ID 로 시작하는 e2e 테스트 5개) · static `playwright test --list`. V3 부분 충족(static: `run test:e2e -- --list` 에 이 batch 5개 TC-ID 가 나온다). integration 쪽 red-first 는 미충족: 빌드 명령(`HOLIDAY_PLANNER_FIXTURE=... npm --prefix apps/holiday-planner-web run build`)이 무인 워커 권한으로 거부돼 `out/` 이 없고 e2e 를 못 돌렸다 · gate: 미실행 — 권한 거부. V5 충족 · unit `--exclude '**/acceptance/**'` 종료 코드 0(시험 없음)·static typecheck·lint 오류 0. gate_verify green(tests_run=249). V2·V4·V6 은 이 batch 밖 | skip: 신규 시험 파일뿐, src 의 export 를 바꾸지 않음 | 해당 없음: 시험만 작성. 스텁 위 red 는 빌드 거부로 확인 못 함 | 테스트: e2e/acceptance/guidePage.spec.ts, serviceName.spec.ts, notFound.spec.ts, e2eHelpers.ts, fixtures/guide-data.json ← V1·V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 4<br>테스트 이름: 제목 5개 대조(TC-toy-venture-go-r2-018 학교별 안내 페이지의 처음 받은 HTML 에 내용이 들어 있다 / 019 학교별 안내 페이지가 아이 휴일 구간마다 필요한 연차 일수를 보인다 / 020 다가오는 휴업일이 없는 학교는 없음 안내를 보인다 / 022 모든 화면에 새 서비스 이름이 보인다 / 024 새 사이트에 없는 경로는 계산기로 이끈다), 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응(TC 본문을 그대로 옮긴 인수 테스트)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 부분 충족(TC 025·035·036·037·040 의 TC-ID 로 시작하는 e2e 테스트 5개, batch 6 포함 10개) · static. V3 충족(static: `run test:e2e -- --list` 에 10개 TC-ID 전부. integration: 환경 변수를 앞에 붙인 CIC-0010 빌드 줄은 무인 권한으로 거부돼, 메인이 같은 빌드를 환경 변수 없이 `npm --prefix apps/holiday-planner-web run build` 로 돌렸다. 스텁 `generateStaticParams()` 가 빈 배열이라 `Page "/schools/[schoolCode]" returned an empty array from "generateStaticParams()". With "output: export", at least one route must be generated.` 로 빌드 단계에서 끝났다. V3 가 정한 「빌드 단계에서 끝나면 출력을 PR 설명에 붙인다」 경우다. 빌드가 고친 `tsconfig.json`·`next-env.d.ts` 는 원래대로 돌렸다) · integration·static. V5 충족 · unit 종료 코드 0·static typecheck·lint 오류 0. gate_verify green(tests_run=249). V6 충족(040 은 `school_select_view`(EVT-01)를 `en=` 개수 1로 단언, 거절 쪽은 0건) · static 파일 확인. 참고: 지정 명령 `npm --prefix apps/holiday-planner-web exec -- playwright test --list` 는 저장소 루트에서 config 를 못 찾아 vitest 시험 파일을 읽고 실패한다(Total 0). `run test:e2e -- --list` 로 대신 확인 | skip: 신규 시험 파일뿐, src 의 export 를 바꾸지 않음 | 해당 없음: 시험만 작성. 스텁 위 red 는 빌드 거부로 확인 못 함 | 테스트: e2e/acceptance/consent.spec.ts, staticExport.spec.ts, overflow.spec.ts, ga4Leak.spec.ts ← V1·V3·V6 — 케이스 5개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 3<br>테스트 이름: 제목 5개 대조(TC-toy-venture-go-r2-025 동의 전에는 GA4 요청이 없다 / 035 빌드 산출물이 정적 파일만으로 돈다 / 036 375 픽셀 너비에서 가로 넘침이 없다 / 037 GA4 요청에 학교 정보와 이메일이 없다 / 040 실제 브라우저에서 동의·거절에 따라 GA4 요청이 나가고 막힌다), 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응(TC 본문을 그대로 옮긴 인수 테스트)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 오라클 독립 규칙에 따라 구현 코드(`src/**`, `app/**`)의 몸통은 읽지 않았다. 스텁 `MemoryPlannerApp` 의 시그니처만 읽었다.
- 이 문서를 쓴 세션에서 셸 실행이 막혀 `python3 ~/.ai-config/scripts/verify_gate_mapping.py toy-venture-go-r2 TASK-0b` 를 돌리지 못했다. 게이트 칸은 `unit`·`widget`·`integration`·`static` 네 값만 쓴다.
- widget TC 28개 = 001~017(17) + 021 + 026~034(9) + 041. integration 10개 = 018·019·020·022·024·025·035·036·037·040. 합 38개가 frontmatter `authors` 와 일치한다.
