<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-0b
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-0b.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0b.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b r3 인수 테스트 작성 (자동 TC 30개)

## 판정 요약

- 만드는 것: 자동 TC 30개를 인수 테스트로 쓴다. widget 23개는 `test/acceptance/r3/` 새 파일 9개에, 웹 integration 5개는 `e2e/acceptance/r3/` 새 spec 4개에, 서버 integration 2개는 `test/acceptance/toy_venture_go_r3/` 새 Dart 파일 2개에 둔다. 모자란 도움 함수는 `r3E2eHelpers.ts`(2번 더함)와 `fakes.dart`(1번 더함)에 더한다. `src/`·`app/`·`lib/`·`bin/`·설정·`package.json`·`dart_test.yaml` 은 건드리지 않는다. 10 batch.
- 지금 판정할 것:
  - 쓸 수 없는 TC 는 없다. 30개 모두 TASK-0a 스텁의 시그니처와 `uxKeys.ts` 의 r3 상수와 TASK-0d 도움 함수로 쓸 수 있다(1절 A1). 막힌 TC-ID 가 없어 V5 의 blocked 조건은 걸리지 않는다.
  - TC-017·TC-018(가)는 제출 전 신고 화면에서 `toyVentureGoR304BackToResultLink` 를 누르라고 쓰여 있다. 승인된 UX 04 사본(brief 5.4)은 「결과로 돌아가기」 링크가 접수 뒤 묶음 자리에 남는다고만 적는다. TC 본문이 정본이라 TC 대로 제출 전에 누른다. 신고 화면 task 가 제출 전에도 링크를 두지 않으면 두 TC 는 green 이 되지 않는다(미결 사안 표 첫 행).
  - TC 본문 「새로 그린 화면」 두 곳은 앞 화면을 `unmount()` 한 뒤 다시 그리는 것으로 읽었다(A5). TC-031 의 GA4 매개변수는 인코딩 접두를 뗀 `이름=값` 꼴로 본다(A7).
  - V6 의 `git diff --name-only` 는 TASK-0d 와 같게 코드 커밋(`apps/`·`test/`)만 대상으로 읽었다(미결 사안 표 둘째 행).
- 남은 위험:
  - red-first 에서 한 TC 라도 assertion 이 아닌 이유(TypeError·import 오류·시간 초과)로 끝나면 V2~V4 가 깨진다. 요소를 누르기 전 `expectPresent`(내부가 `expect(...).not.toBeNull()`)를 모든 곳에 둔다. 스텁 화면은 r2 Key 를 그리므로 r3 Key 요소가 없어 이 단언이 먼저 실패한다(A3).
  - e2e 는 스텁 빌드에서 locator `click`/`fill` 이 시간 초과로 끝날 수 있다. 각 spec 맨 앞에 `expect(locator).toBeVisible()` 를 두어 5초 안에 assertion 으로 끝낸다.
  - GA4 가로채기 TC(026·031)는 `build:fixture` 빌드에 측정 ID 가 없어 스텁 위에서 GA4 요청이 아예 없다. 「이벤트가 있어야 한다」 단언이 assertion 으로 실패한다.
  - 같은 파일을 두 번 커밋하는 batch(3·4, 9·10)는 한 batch 가 200줄을 넘기지 않게 하려는 분할이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-017·018(가)가 제출 전 신고 화면에서 「결과로 돌아가기」 링크를 누른다. UX 04 사본은 접수 뒤에만 남는다고 읽힌다 | 신고 화면을 구현하는 task(TASK-4)와 상류 확인 | 그 task 가 제출 전에도 `back_to_result_link` 를 그리거나 상류가 TC 를 접수 뒤 클릭으로 고친다. 이 task 는 TC 본문 그대로 쓴다 |
| V6 의 diff 범위에 `.planning/` 산출물(이 문서와 task 상태 전이)이 들어가는지 | 오케스트레이터 | 코드 커밋(`apps/`·`test/`)만 V6 대상이라고 확인하거나 `.planning/` 를 허용 경로에 추가 |

## 1. 가정·전제

- A1: 30개 TC 의 층과 파일은 task 2절과 `context/TASK-0b.md` 의 「게이트」 줄을 따른다. widget 23개(001~012 · 015 · 017~025 · 029), 웹 integration 5개(013 · 014 · 026 · 027 · 031), 서버 integration 2개(016 · 030). 028·101~103 은 device_manual 이라 쓰지 않는다. `authors` 30개와 같은 목록이다. TC 본문에 필요한 Key 는 `uxKeys.ts` 의 r3 상수에 모두 있다(Grep 으로 `toyVentureGoR301~306` 상수 목록을 읽어 본문이 쓰는 `BackToResultLink`·`SelectedSchool`·`ClosureEmpty`·`DataDateUnknown` 포함을 확인했다).
- A2: 사용하는 심볼은 스텁이 export 한다(Grep 으로 확인). `scheduleClassifier.ts` 의 분류 함수 전부, `validateReport`(`validation.ts`), `formatKoreanDateLabel`(`calendarDate.ts`), `createHttpPlannerApi`·`PlannerOffline`·`PlannerServerError`(`plannerApi.ts`), `createFixtureGuideDataSource`·`guideLines`(`guideData.ts`), `planBreak`(`breakPlanner.ts`). 스텁은 던지지 않고 빈 값을 돌려준다(`classifySchedule` 은 `period: null` 인 빈 뷰). 그래서 순수 함수를 직접 부르는 단언은 `AssertionError` 로 실패한다. 이 문서는 스텁의 시그니처와 반환 형태만 보았다. 기대값은 TC 본문에서만 옮긴다.
- A3: TASK-0a 과도기 꼴(`context/TASK-0a.md` 3절)로 스텁 화면은 r2 Key 를 그린다. 그래서 `openResult`·`openReport` 안의 `expectPresent(…, toyVentureGoR301LeaveDaysInput)` 가 `AssertionError` 로 먼저 실패한다. 이 기대는 스텁 상태에 대한 가정이다. batch 마다 JSON 리포트로 확인한다(근거가 약하면 그 TC 앞에 `expectPresent` 를 더 둔다).
- A4: 도움 파일은 TASK-0d 가 만든 것을 그대로 쓴다. `r3Helpers.tsx`(`calA~D`·`createFakeApi`(별칭 `fakeApi`)·`deferred`·`mountApp`·`reenter`·`openResult`·`openReport`·`dateButton`·`submitDated`·`expectPresent`·`el`·`all`·`text` 등), `r3E2eHelpers.ts`(`ux`·`installApiLog`·`installGa4Log`·`eventNames`·`countEvents`·`prepare`·`expectPath`·`e2eCalculate` 등), `fakes.dart`(`R3ServerRig`·`FakeNeis`·`FakeHolidays` 등). 이름은 TC 본문과 맞는다. 모자란 것은 둘이다. Dart `postJson`(batch 1)과 e2e 쪽 `elementTexts`·표시·가격 안내·누출 세기(batch 9·10). `r3Helpers.tsx` 는 고치지 않는다. `openResult`/`openReport` 의 `options.api`·`options.consent` 로 가짜 API 와 동의 상태를 넘긴다.
- A5: TC 본문의 「새로 그린 화면」. 위젯 `MemoryPlannerApp` 은 `currentPath()` 를 전역으로 쥐므로 한 시험 안에서 화면을 다시 그리기 전에 앞 화면을 `unmount()` 한다(`reenter` 가 하는 일). TC-011 은 `const m = await openReport(2, calA, { api }); await submitDated(d, m); … m.unmount()` 를 날짜마다 되풀이하고 `api` 하나로 호출을 이어 쌓는다. TC-018(다)와 TC-021 도 같은 방식이다.
- A6: `user.click(x)` 앞은 항상 `expectPresent` 다. `dateButton` 은 달력 요소가 없으면 `expectPresent` 로 먼저 실패한다.
- A7: GA4 수집 요청의 매개변수 인코딩(`ep.`·`epn.` 접두와 한 요청에 이벤트 여럿)은 구현이 정한다. TC-031 은 요청마다 쿼리와 본문 줄을 따로 떼어 디코딩한 `chunk` 로 보고 `en=plan_calculated` 를 가진 chunk 에서 `closure_days=1`·`partial_grade_days=1`·`data_load_date=2027-04-28` 정규식(접두 무관)을 찾는다. TC-031 본문의 「매개변수 문자열에 … 값이 있다」 를 그대로 옮긴 것이다.
- A8: V2 의 task 명령은 리포트를 `test-results/ultra-acceptance-report.json`(앱 `.gitignore` 에 `test-results` 있음)에 쓴다. batch 중간 확인은 저장소 밖 `/tmp/r3-0b-<n>.json` 에 쓴다. 최종(batch 10)에 task 원문 명령도 한 번 돌린다.
- A9: 새 화면 task 도 결함 수정 task 도 아니라 컨테이너 대안 표와 근본 원인 표는 뺐다. 공통 머리(`beforeEach` 등)는 파일마다 두지 않는다. 정리는 `r3Helpers.tsx` 의 `afterEach` 와 `vitest.setup.ts` 의 `cleanup` 이 맡는다.

## 2. 영향 파일

경로의 상위 디렉토리와 참조 파일은 Glob·Read 로 실재를 확인했다. 새 파일은 현재 없다(Glob 결과에 없음). 출처는 직접 읽어 찾은 것이라 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/test/acceptance/r3/scheduleClassifier.test.tsx` | 신규 | TC-001·002 (widget: 분류 규칙과 신고 화면 종류 문구) | read |
| `apps/holiday-planner-web/test/acceptance/r3/resultScreen.test.tsx` | 신규 | TC-003~008 (widget: 추천 구간·두 목록·자료 날짜) | read |
| `apps/holiday-planner-web/test/acceptance/r3/reportScreen.test.tsx` | 신규 | TC-009~012 (widget: 신고 화면 달력·접수·검사) | read |
| `apps/holiday-planner-web/test/acceptance/r3/guideCalculator.test.tsx` | 신규 | TC-015 (widget: 안내 페이지 계산) | read |
| `apps/holiday-planner-web/test/acceptance/r3/events.test.tsx` | 신규 | TC-017~019 (widget: 새 이벤트 매개변수) | read |
| `apps/holiday-planner-web/test/acceptance/r3/consentAnalytics.test.tsx` | 신규 | TC-020·021 (widget: 동의 전후와 거절) | read |
| `apps/holiday-planner-web/test/acceptance/r3/alertPanel.test.tsx` | 신규 | TC-022 (widget: 가격 안내와 사전 등록) | read |
| `apps/holiday-planner-web/test/acceptance/r3/reportStates.test.tsx` | 신규 | TC-023~025 (widget: 진행·실패·끊김) | read |
| `apps/holiday-planner-web/test/acceptance/r3/guideLines.test.ts` | 신규 | TC-029 (widget: 빌드 없이 안내 문구) | read |
| `apps/holiday-planner-web/e2e/acceptance/r3/guidePage.spec.ts` | 신규 | TC-013·014 (integration 웹: 처음 받은 HTML과 구간 안내) | read |
| `apps/holiday-planner-web/e2e/acceptance/r3/ga4Leak.spec.ts` | 신규 | TC-026 (integration 웹: GA4 누출 0) | read |
| `apps/holiday-planner-web/e2e/acceptance/r3/overflow.spec.ts` | 신규 | TC-027 (integration 웹: 375px 가로 넘침) | read |
| `apps/holiday-planner-web/e2e/acceptance/r3/consent.spec.ts` | 신규 | TC-031 (integration 웹: 동의 전후와 거절) | read |
| `apps/holiday-planner-web/e2e/acceptance/r3/r3E2eHelpers.ts` | 수정 | 모자란 도움 함수를 더한다(batch 9 `elementTexts`, batch 10 표시·가격 안내·누출 세기). 기존 export 는 건드리지 않는다 | read |
| `test/acceptance/toy_venture_go_r3/calendar_rows_test.dart` | 신규 | TC-016 (integration 서버: `scheduleRows`) | read |
| `test/acceptance/toy_venture_go_r3/report_route_test.dart` | 신규 | TC-030 (integration 서버: `/api/reports`) | read |
| `test/acceptance/toy_venture_go_r3/fakes.dart` | 수정 | `postJson` 도움 함수를 더한다(batch 1). 기존 export 는 건드리지 않는다 | read |

**손대지 말 것**(읽기만 하거나 건드리면 회귀가 난다):

- 쓰기 범위 밖: `src/**`·`app/**`·`lib/**`·`bin/**`·`package.json`·`vitest.config.ts`·`playwright.config.ts`·`dart_test.yaml`(`acceptance` 태그 선언은 3행에서 확인했다). 구현 코드는 읽지 않는다.
- TASK-0d 가 옮긴 r2 인수 시험: `test/acceptance/*.test.tsx`(r3 밖)·`e2e/acceptance/*.spec.ts`·`acceptanceHelpers.tsx`·`e2eHelpers.ts`·`fixtures/guide-data.json`, Source 루트 `test/acceptance/toy_venture_go/`. r3 파일은 이들을 import 하지 않는다.
- `r3Helpers.tsx`: 고치지 않는다. 모자라면 시험 파일 안에 지역 함수로 둔다.
- `r3/` 밖에 이름이 같은 r2 파일(`guideCalculator.test.tsx`·`events.test.tsx`·`ga4Leak.spec.ts` 등)은 다른 파일이다. 경로의 `r3/` 를 확인하고 쓴다.

## 3. Commit 로드맵

한 batch = 한 커밋이다. 파일 5개와 200줄 안에서 끊고 넘으면 TC 단위로 더 쪼갠다. 중간 검증은 아래 3.2 의 명령 묶음을 쓴다. 이 task 는 시험 코드 자체가 산출물이라 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 는 없다. 별도 "새 테스트 파일" 칸은 두지 않는다. 모든 batch 의 포함 파일이 곧 시험 파일이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 서버 integration TC-016·030 | `test/acceptance/toy_venture_go_r3/fakes.dart`(수정), `test/acceptance/toy_venture_go_r3/calendar_rows_test.dart`, `test/acceptance/toy_venture_go_r3/report_route_test.dart` | red-first(서버): `flutter test --tags acceptance test/acceptance/toy_venture_go_r3 --file-reporter json:/tmp/r3-0b-1.json`. 두 TC 가 실패하고 3.2 의 Dart 검사로 모두 `TestFailure`(`isFailure:true`)이며 컴파일 오류·skip 이 0. `flutter analyze` 이슈 0건 |
| 2 | 분류 규칙 widget TC-001·002 와 안내 문구 TC-029 | `test/acceptance/r3/scheduleClassifier.test.tsx`, `test/acceptance/r3/guideLines.test.ts` | red-first(widget): 3.2 의 `--only` 두 파일과 JSON 리포트 검사. TC-001·002·029 가 모두 `AssertionError`. typecheck·lint 0건 |
| 3 | 결과 화면 TC-003~005 | `test/acceptance/r3/resultScreen.test.tsx`(신규) | `--only resultScreen.test.tsx` 와 JSON 검사. 세 TC 모두 `AssertionError` |
| 4 | 결과 화면 TC-006~008 | `test/acceptance/r3/resultScreen.test.tsx`(3 에 이어 더함) | 같은 검사. TC-003~008 여섯 개 모두 `AssertionError`. 같은 파일에서 `it` 이름이 겹치지 않는지 |
| 5 | 신고 화면 TC-009~012 | `test/acceptance/r3/reportScreen.test.tsx` | `--only reportScreen.test.tsx` 와 JSON 검사. 네 TC 모두 `AssertionError` |
| 6 | 신고 상태 TC-023~025 와 안내 페이지 계산 TC-015 | `test/acceptance/r3/reportStates.test.tsx`, `test/acceptance/r3/guideCalculator.test.tsx` | `--only` 두 파일과 JSON 검사. 네 TC 모두 `AssertionError`. TC-025 의 HTTP 층 마지막 부분(`PlannerOffline` 거절)은 스텁에서도 통과하므로 `it` 맨 뒤에 두어 앞 단언으로 실패하는지 본다 |
| 7 | 이벤트 TC-017~019 와 알림 칸 TC-022 | `test/acceptance/r3/events.test.tsx`, `test/acceptance/r3/alertPanel.test.tsx` | `--only` 두 파일과 JSON 검사. 네 TC 모두 `AssertionError` |
| 8 | 동의 TC-020·021 | `test/acceptance/r3/consentAnalytics.test.tsx` | `--only consentAnalytics.test.tsx` 와 JSON 검사. 두 TC 모두 `AssertionError`. 마지막에 `test/acceptance/r3` 전체 JSON 리포트로 widget 23개가 모두 실패 · skip 0 · 로딩 오류 0 인지 본다(V2) |
| 9 | 웹 integration TC-013·014·027 | `e2e/acceptance/r3/r3E2eHelpers.ts`(수정: `elementTexts`), `e2e/acceptance/r3/guidePage.spec.ts`, `e2e/acceptance/r3/overflow.spec.ts` | `npm --prefix apps/holiday-planner-web run build:fixture` 뒤 3.2 의 e2e 명령으로 `guidePage.spec.ts`·`overflow.spec.ts` 만 돌려 세 TC 모두 실패. typecheck·lint 0건 |
| 10 | 웹 integration TC-026·031 과 마감 검증 | `e2e/acceptance/r3/r3E2eHelpers.ts`(수정: 표시·가격 안내·누출 세기), `e2e/acceptance/r3/ga4Leak.spec.ts`, `e2e/acceptance/r3/consent.spec.ts` | e2e 명령으로 `e2e/acceptance/r3` 전체를 돌려 다섯 TC 모두 실패(V4). `playwright test --list e2e/acceptance/r3` 에 다섯 TC-ID. 이어서 V1·V2(task 원문 명령)·V3·V5·V6·V7 마감 검증과 최종 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` green |

### 3.1 TC 별 쓰는 법 (TC 본문은 `context/TASK-0b.md` 2절이 정본)

기대값은 모두 그 본문에서 그대로 옮긴다. 아래는 본문에 없는 쓰기 방법과 red 가드만 적는다. `it`/`test` 이름은 `TC-toy-venture-go-r3-NNN <TC 제목>` 으로 시작한다.

| TC | 파일(batch) | 쓰는 법 | red 가드(스텁에서 먼저 터지는 assertion) |
|---|---|---|---|
| 001 | scheduleClassifier(2) | `classifySchedule({ today, calendar: calA, level: 'elementary' })` 의 `days.map(d => d.kind)` 를 9개 목록과 `toEqual`. `kindOf` 둘과 `isPartialGradeRow(rowsA[3]/[2]/[5], 'elementary')` 셋. 화면은 `openReport()` 뒤 `dateButton(d, container)` 를 날짜 순으로 `user.click` 하고 그때마다 `text(expectPresent(container, toyVentureGoR304DateKind))` 를 모아 `dateKindLabel(view.days[i].kind)` 와 대조 | `view.days` 가 9개가 아님(`toHaveLength(9)`)과 `openReport` 의 `expectPresent` |
| 002 | scheduleClassifier(2) | 같은 구조로 `calB`. `closureDates`·`partialDates` `toEqual`, 화면 문구 `'학교 휴업일'` | `kindOf` 가 `'closure'` 아님 |
| 003 | resultScreen(3) | `view` 는 TC-001 과 같게 만든다. `planInputOf(view, calA, today).schoolClosures` 를 `toEqual(['2027-05-03'])` 로 먼저 단언한 뒤 `planBreak({ ...input, leaveDays: 2 })` 를 `toEqual({ start, end, days, leaveDates })`. 화면 `text(expectPresent(…BreakRange))`·`LeaveDates`·`LeaveUsed`. `LeaveDates` 문구에 `'2027-05-04'`·`'2027-05-06'` 이 없음은 `not.toContain` | `schoolClosures` 단언 |
| 004 | resultScreen(3) | 003 과 같은 구조로 `calB`, 값만 다름 | 같음 |
| 005 | resultScreen(3) | 목록 요소는 `expectPresent` 로 잡고 안의 항목은 `list.querySelectorAll(byUxKey(item))` 길이 1. 제목은 목록 요소 `text(...)` 가 `toContain`. `toyVentureGoR302ClosureEmpty` 는 `el(…)` 가 `toBeNull`. `closureLines(view)`·`partialLines(view)` `toEqual` | `openResult` 의 `expectPresent` |
| 006 | resultScreen(4) | `openResult(2, calC)`. 목록과 항목은 `all(…).length` 0. `BreakRange` 문구 `'2027-05-01 ~ 2027-05-02, 2일'` | `ClosureEmpty` 요소 없음 |
| 007 | resultScreen(4) | `openResult(2)` 뒤 `DataDate`·`SchoolNotice` 문구, `DataDateUnknown` 은 `el(…)` `toBeNull`. 순수 함수 둘 | `DataDate` 요소 없음 |
| 008 | resultScreen(4) | 한 `it` 안에서 `openResult(2, calD)` 단언 후 `m.unmount()`, 이어서 옛 서버 응답 꼴 `legacyCalendar`(`{ scheduleEnd: '2027-05-09', schoolClosures: ['2027-05-03'], holidays: ['2027-05-05'] }`, `scheduleRows` 없음, `PlannerCalendar` 타입)로 `openResult(2, legacyCalendar)` 단언. 화면 전체 `container.textContent` 에 `'NEIS 자료'` `not.toContain` | `DataDateUnknown` 요소 없음 |
| 009 | reportScreen(5) | 이전·다음 달 버튼을 뺀 날짜 버튼은 달력 요소 안 `button` 중 `data-ux-key` 속성이 없는 것으로 가른다(날짜 버튼에는 Key 가 없다). 접근 이름 목록(`getAttribute('aria-label')` 또는 `textContent`)을 9개 `toEqual`. `disabled` 는 `(btn as HTMLButtonElement).disabled` `toBe(true)` (jest-dom 이 없다) | `DateCalendar` 요소 없음 |
| 010 | reportScreen(5) | 화면 부분은 `const m = await openReport()` 후 `ReasonWrongSchedule` 클릭, `dateButton('2027-05-04', m.container)` 클릭, `aria-pressed`·`SelectedDate`·`DateKind` 단언, `ReportSubmitButton` 클릭, `m.api.calls.submitReport` `toEqual([{…}])`. HTTP 층은 `createHttpPlannerApi({ fetchImpl })` 의 `fetchImpl: typeof fetch` 가 `{ url, method, body }` 를 쌓고 `new Response('{}', { status: 201 })` 를 돌려준다. `JSON.parse(body)` 를 정확히 `{ reason, wrong_date, date_kind }` 와 `toEqual` | `dateButton` 쪽 `expectPresent`. 스텁 HTTP 본문이 `{reason}` 뿐이라 `toEqual` 실패 |
| 011 | reportScreen(5) | A5 방식. 날짜 4개 배열을 `for…of` 로 돌며 새 화면, `submitDated(d, m)`, `waitFor` `ReportDone`, `m.unmount()` 순서. `api.calls.submitReport.map(c => c.dateKind)` `toEqual([…])` | `openReport` 의 `expectPresent` |
| 012 | reportScreen(5) | 사유만 고르고 보내면 `calls` 길이 0 · `DateRequired` 문구 · `calendarEl.contains(document.activeElement)` `toBe(true)`. 이어서 `ReasonNotFit` 으로 바꿔 다시 보내면 `calls` `toEqual([{ reason: 'not_fit', wrongDate: null, dateKind: null }])` · `ReportDone`. `validateReport` 네 호출 `toEqual` | `openReport` 의 `expectPresent` |
| 015 | guideCalculator(6) | `mountApp({ initialPath: '/schools/7010001', guideSchool: school })`. `fetchCalendar` 호출 `toEqual([[school, today]])`, `currentPath()` `toBe('/result')`, 두 항목 문구는 TC-005 와 같은 문자열. `[currentPath(), ...m.navigated.filter(p => !p.startsWith('/schools/'))].join('\n')` 에 `leakStrings` 가 `not.toContain` | `toyVentureGoR306SelectedSchool` 요소 없음 |
| 016 | calendar_rows(1) | Dart. `R3ServerRig()` 로 `rig.handler`, `postJson(rig.handler, '/api/calendar', {'school': school.toJson(), 'from': '2027-05-01'})`. 응답을 `jsonDecode` 한 `Map` 에 `containsPair`·`isA`·`hasLength(9)`·`equals`. `PlannerCalendar.fromJson` 을 쓰기 전에 `rows` 길이를 먼저 단언해 `RangeError`·`StateError` 로 끝나지 않게 한다. 칸 없는 JSON 은 `Map.of(decoded)..remove('scheduleRows')` 로 만든다 | `containsPair('scheduleRows', …)` 또는 길이 9 |
| 017 | events(7) | `openResult(2, calA, { consent: 'granted' })` 뒤 신고 링크 클릭과 `/report` 확인, `BackToResultLink` 클릭과 `/result` 확인. `sent.filter(e => e.name === 'plan_calculated')` 길이 1(돌아온 뒤에도), `params` `toEqual` 정확히 7개 키, `JSON.stringify(params)` 에 `leakStrings` `not.toContain`, `pageLocation` `toBe('https://test.local/result')` | `openResult` 의 `expectPresent` |
| 018 | events(7) | (가)(나)(다) 순서. `api = createFakeApi({ submitReport: () => gate.promise })` 에 `deferred<void>()` 를 쥐어 응답 전에는 이름 목록에 `schedule_report_submit` 이 없고 `gate.resolve()` 뒤 `ReportDone` 을 기다리면 생김을 단언한다. 이름 목록은 `sent.map(e => e.name).filter(n => n !== 'school_select_view' && n !== 'plan_calculated')`. (다)는 `m.unmount()` 뒤 새 `openReport(2, calA, { consent: 'granted' })` | `openReport` 의 `expectPresent` |
| 019 | events(7) | `openResult(2, calD, { consent: 'granted' })`. `plan_calculated` 길이 1과 `params.data_load_date` `toBe('unknown')`. `dataLoadDateParam` 둘 | `data_load_date` 불일치 |
| 020 | consentAnalytics(8) | 동의 안 고른 상태 `openReport()`(`consent` 없음) 뒤 `submitDated`, `ReportDone` 이 보이면 `m.createTransport` 호출 수와 `m.transport.sent` 를 적는다. `expectPresent(…ConsentAcceptButton)` 클릭 후 `waitFor` 이름 목록 4개. 4개 params 단언은 TC-017·018(나)와 같은 객체 | `openReport` 의 `expectPresent` |
| 021 | consentAnalytics(8) | `store.saveSchool(school)` 뒤 `mountApp({ store })`, `ConsentRejectButton` 클릭, 지역 함수 `runFlow(m)`(연차 `user.clear` 후 `'2'` · 계산 · 가격 보기 · 구매 버튼 · 동의 칸 · 이메일 · 등록 · 신고 링크 · `submitDated`)을 부른다. `reenter(m)` 한 화면에서 `runFlow` 한 번 더. 두 `m` 의 `createTransport` `toHaveBeenCalledTimes(0)` · `transport.sent` `toEqual([])` · `store.loadConsent()` `toBe('denied')`. 다시 그린 화면의 `ConsentBanner` 는 `el(…)` `toBeNull` | `ConsentRejectButton` 요소 없음 |
| 022 | alertPanel(7) | `openResult(2, calA, { consent: 'granted' })` 뒤 TC 동작 순서대로. `document.activeElement?.getAttribute('data-ux-key')` `toBe('ux.toy_venture_go_r3.03.email_input')`. `m.api.calls.preregister` `toEqual([['parent@example.com']])`. 세 항목 params 문자열에 `'parent@example.com'` 과 `leakStrings` 가 `not.toContain` | `AlertTitle` 요소 없음 |
| 023 | reportStates(6) | `deferred<void>()` 로 `submitReport` 를 쥔다. 응답 전 `(submit as HTMLButtonElement).disabled` `toBe(true)` · 문구 `toContain('보내는 중')`. 한 번 더 `user.click` 하면 `calls` 길이 1. `gate.resolve()` 뒤 `ReportDone` | `openReport` 의 `expectPresent` |
| 024 | reportStates(6) | `let n = 0; submitReport: () => (n++ === 0 ? Promise.reject(new PlannerServerError(500)) : Promise.resolve())`. `checked` 는 지역 함수 `isChecked(e)`(요소가 `input` 이면 그 `checked`, 아니면 안의 `input` 의 `checked`)로 읽는다. 재시도 뒤 `calls` `toEqual([payload, payload])` | `openReport` 의 `expectPresent` |
| 025 | reportStates(6) | (가) 끊김 `openReport` 후 `submitDated`, `RequestError` 문구와 `isChecked(radio)`. (나) `m.unmount()` 뒤 `store.saveSchool(school)`, `mountApp({ api: createFakeApi({ fetchCalendar: () => Promise.reject(new PlannerOffline()) }), store })`, 연차 `'2'`, 계산, `toyVentureGoR301RequestError` 문구, `currentPath()` `'/'`, 연차 칸 `(input as HTMLInputElement).value` `'2'`. (다) `createHttpPlannerApi({ isOnline: () => false, fetchImpl })` 의 `submitReport` 가 `rejects.toBeInstanceOf(PlannerOffline)` 이며 `fetchImpl` 호출 0. (다)는 스텁에서도 통과하므로 `it` 맨 뒤에 둔다 | `openReport` 의 `expectPresent` |
| 013 | guidePage(9) | `request.get('/schools/7010001')` 의 `status()` 200 과 `await res.text()` 를 `elementTexts(html, '06.page_title')` 등으로 대조. `closure_item` 목록 `toContain('2027-05-03 재량휴업일')`. 어느 항목에도 `'2027-05-06'` 이 없음은 `every(t => !t.includes(…))`. `out/schools/7010001.html` 존재와 `out/sitemap.xml` 정규식은 `fs.existsSync`·`fs.readFileSync(path.resolve(process.cwd(), 'out', …))` | `page_title` 문구 불일치 |
| 014 | guidePage(9) | `page.goto('/schools/7010001')` 뒤 `expect(page.locator(ux('06.break_item'))).toHaveCount(1)` · `toHaveText('2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요')` · 날짜 두 개 `not.toContainText` | `toHaveCount(1)` |
| 026 | ga4Leak(10) | `test.setTimeout(120_000)`. 첫 줄에 동의 안내(`[data-sdlc-consent=accept]`)와 `ux('01.school_search_input')` 가 보이는지 `expect` 로 단언한 뒤 흐름. `countLeaks`(`r3E2eHelpers` 에 더함)는 URL·`postData` 와 각각의 디코딩 값에서 세 탐지 문자열(`'parent%40example.com'` 포함)을 센다. `apiLog.filter(r => r.path.endsWith('/api/reports'))` 길이 2. 각 본문 키 `Object.keys(JSON.parse(body)).sort()` `toEqual(['date_kind', 'reason', 'wrong_date'])` | 학교 검색 칸 가시성과 `en=plan_calculated` 없음 |
| 027 | overflow(9) | `test.use({ viewport: { width: 375, height: 812 } })`. (가) `ConsentBanner` 보임, `e2eCalculate`, `02.closure_list`·`02.partial_list`·`02.data_date` 보임, `scrollWidth`. (나) 신고 링크, `04.date_calendar` 의 `getByRole('button', { name: '2027년 5월 4일' })` 클릭, `04.date_kind` 보임, `scrollWidth`. (다) `goto('/schools/7010001')`, `scrollWidth`. 세 값 `toBeLessThanOrEqual(375)` | 학교 검색 칸 가시성 또는 `02.closure_list` 가시성 |
| 029 | guideLines(2) | `.ts` 파일(JSX 없음)이 `./r3Helpers` 의 `school`·`calA`·`calD` 를 import. `guideLines({ school, calendar: calA }, '2027-05-01')` `toEqual` 정확히 네 칸. `guideD` 는 `dataDate` `toBeNull` 과 나머지 셋이 `guideSchool` 결과의 같은 칸과 `toEqual`. 임시 fixture 는 `fs.mkdtempSync(path.join(os.tmpdir(), 'r3-guide-'))` 에 `{ builtOn: '2027-05-01', schools: [{ school, calendar: calA }] }` 를 쓰고 `createFixtureGuideDataSource(file).load('2027-05-01')` 의 `schools[0].calendar.scheduleRows?.length` 를 `toBe(9)`. 끝에 `fs.rmSync` | `guideLines` 결과 `toEqual` |
| 030 | report_route(1) | Dart. `R3ServerRig()` 로 `postJson` 다섯 번. 상태 코드와 `await res.readAsString()` 문자열(`'{}'` · `'{"error":"bad_request"}'`)을 먼저 단언하고 `rig.reports.documents` `hasLength(2)`. 첫째와 둘째 문서 `equals`. 키는 `unorderedEquals(['reason','wrong_date','date_kind','received_on'])` | 첫 요청 상태 201 |
| 031 | consent(10) | `test.setTimeout(150_000)`. 동의 쪽은 `context`·`page`를 쓰고 거절 쪽은 `browser.newContext({ baseURL, timezoneId: 'Asia/Seoul' })` 를 쓴다(`browser` fixture 는 `use` 설정을 상속하지 않는다). `eventNames`·`countEvents` 와 `chunks`(A7)로 단언. 누르기 전 `ga4Log` `toEqual([])`. 누른 뒤는 `expect.poll(…, { timeout: 15_000 })` 로 기다린 뒤 정확히 1개씩. 거절은 새 페이지로 `/` 를 다시 열어 `e2eCalculate` 를 한 번 더 하고 마지막에 `ga4Log` `toEqual([])` | 학교 검색 칸 가시성과 이벤트 수 |

### 3.2 batch 마다 돌리는 검증 명령

widget(batch 2~8, 포함 파일의 `<파일>` 만 바꾼다):

```text
bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/test/acceptance/r3/<파일>
npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3 --reporter=json --outputFile.json=/tmp/r3-0b-<batch>.json
python3 -I -c "import json,sys; r=json.load(open(sys.argv[1])); bad=[(f['name'].split('/')[-1],t['title'][:40],(t['failureMessages'] or ['통과'])[0][:60]) for f in r['testResults'] for t in f['assertionResults'] if t['status']!='failed' or not t['failureMessages'][0].startswith('AssertionError')]; load=[f['name'] for f in r['testResults'] if f['status']=='failed' and not f['assertionResults']]; print('bad',len(bad),bad); print('load_errors',len(load),load)" /tmp/r3-0b-<batch>.json
```

- `--only` 의 기대 결과는 `GATE_PARTIAL_RESULT=red` 다. 그 밖의 값(`green`·`error`)이면 고친다.
- 리포트 검사의 `bad` 와 `load_errors` 는 모두 0 이다. `bad` 는 통과했거나 `AssertionError` 로 시작하지 않는 실패 항목이다.

서버(batch 1):

```text
flutter test --tags acceptance test/acceptance/toy_venture_go_r3 --file-reporter json:/tmp/r3-0b-1.json
python3 -I -c "import json,sys; ev=[json.loads(l) for l in open(sys.argv[1]) if l.strip()]; err=[e for e in ev if e.get('type')=='error']; print('non_failure',[e['error'][:80] for e in err if not e.get('isFailure')]); print('failures',len(err)); print('skipped',[e for e in ev if e.get('type')=='testDone' and e.get('skipped')])" /tmp/r3-0b-1.json
```

- `non_failure` 는 빈 목록, `failures` 는 2, `skipped` 는 빈 목록이다. 컴파일·import 오류는 `isFailure: false` 로 나온다.

웹 integration(batch 9·10):

```text
npm --prefix apps/holiday-planner-web run build:fixture
npm --prefix apps/holiday-planner-web run test:e2e -- e2e/acceptance/r3 --reporter=list
npm --prefix apps/holiday-planner-web exec -- playwright test --list e2e/acceptance/r3
```

- `package.json` 에 `build:fixture`·`test:e2e`·`test`·`typecheck`·`lint` 가 실재한다(Grep 으로 확인). 다섯 TC 모두 실패여야 하며 실패 줄이 `Error: expect(` 꼴인지 훑는다. `Test timeout of` 로 끝난 TC 가 있으면 그 spec 앞머리 `expect` 가드를 보강한다. batch 9 에서는 `guidePage.spec.ts`·`overflow.spec.ts` 경로만 인자로 준다.

공통(매 batch 끝): `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건. Dart batch 는 `flutter analyze` 이슈 0건. 포함 파일 밖 변경이 없는지 `git status --short`.

## 4. 검증 매핑

task 의 V1~V7 을 모두 배정했다. 게이트는 `verification-gates.md` 값만 쓴다. 이 task 에는 범위 밖(deferred)으로 적힌 V 가 없어 `out-of-scope` 행이 없다. V2~V4 의 red-first 는 「스텁 위에서 시험이 실패한다」 를 확인하는 것이라 해당 층 시험 실행기(widget·integration)로 배정했다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~10 (마감 10) | static | batch 마다 새 TC-ID 가 파일에 있는지 Grep. batch 10 에서 `grep -rhoE "TC-toy-venture-go-r3-[0-9]{3}" apps/holiday-planner-web/test/acceptance/r3 apps/holiday-planner-web/e2e/acceptance/r3 test/acceptance/toy_venture_go_r3 \| sort -u` 가 `authors` 30개와 같은지. 층도 3.1 표 파일 배치와 같은지 | 자동 TC 30개마다 그 TC-ID 로 시작하는 테스트가 하나 이상 있고 층이 테스트 계획과 같다. `grep -rhoE "TC-toy-venture-go-r3-[0-9]{3}" apps/holiday-planner-web/test/acceptance/r3 apps/holiday-planner-web/e2e/acceptance/r3 test/acceptance/toy_venture_go_r3 | sort -u` 의 결과가 frontmatter `authors` 30개와 같다(static 층). |
| V2 | 2~8 | widget | batch 마다 3.2 widget 명령과 JSON 검사로 그 batch 의 TC 가 `AssertionError`. batch 8 끝에 `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json` 를 task 원문대로 돌려 `test/acceptance/r3/` 23개 모두 실패 · skip 0 · 로딩 오류 0 | red-first(widget). TASK-0a 스텁 위에서 `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json`(CIC-0009)을 돌린다. 로딩·컴파일 오류가 0건이고 `test/acceptance/r3/` 의 widget TC 23개의 모든 테스트가 assertion(`AssertionError`)으로 실패하며 skip 이 0 이다. |
| V3 | 1 | integration | 3.2 서버 명령. TC-016·030 이 `TestFailure` 이고 `non_failure` 빈 목록. batch 10 마감에서 task 원문 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 를 한 번 더 돌린다 | red-first(서버). `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`(CIC-0003)에서 TC-016·030 이 컴파일 오류 없이 `expect` 실패(`TestFailure`)로 끝난다. |
| V4 | 9, 10 | integration | `build:fixture` 뒤 e2e 명령으로 TC-013·014·026·027·031 모두 실패. `playwright test --list e2e/acceptance/r3` 출력에 다섯 TC-ID | red-first(웹 integration). `npm --prefix apps/holiday-planner-web run build:fixture` 뒤 `npm --prefix apps/holiday-planner-web run test:e2e -- e2e/acceptance/r3 --reporter=list` 에서 TC-013·014·026·027·031 이 모두 실패하고 `npm --prefix apps/holiday-planner-web exec -- playwright test --list e2e/acceptance/r3` 에 다섯 TC-ID 가 모두 나온다. `build:fixture` 는 측정 ID 를 주지 않는다. CI 의 CIC-0010 job 은 `GA4_MEASUREMENT_ID` 를 준다. |
| V5 | 1~10 (마감 10) | static | 모든 batch 의 리포트에서 통과(`passed`)한 r3 TC 가 0 인지 본다(JSON 검사 `bad` 가 통과 항목을 잡는다). 하나라도 스텁 위에서 green 이면 green 허용으로 풀지 않고 blocked 로 두고 상류 결함으로 보고한다. 마감에서 세 층 리포트를 합쳐 30개 모두 실패인지 센다 | 승인된 테스트 계획에는 `baseline: green` 을 단 TC 가 없다. 스텁 위에서 green 으로 지나는 TC 가 있으면 이 task 에서 green 허용으로 풀지 않고 테스트 계획을 고칠 상류 결함으로 보고 이 task 를 blocked 로 둔다. |
| V6 | 1~10 (마감 10) | static | batch 마다 `typecheck`·`lint`·`flutter analyze` 오류 0건. 마감에서 `git diff --name-only origin/epic/toy-venture-go-r3` 의 코드 경로가 `apps/holiday-planner-web/test/acceptance/r3/`·`apps/holiday-planner-web/e2e/acceptance/r3/`·`test/acceptance/toy_venture_go_r3/` 아래뿐 | 필수 체크에서 빠지는지 확인한다. `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 시험 파일을 포함해 오류 0건이다. `flutter analyze`(CIC-0001) 이슈 0건. |
| V6 | 10 | unit | `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008) green 이고 실행 목록에 `test/acceptance/r3/` 파일이 없다. `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002) green. 최종 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` green | 필수 체크에서 빠지는지 확인한다. `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이고 실행 목록에 `test/acceptance/r3/` 파일이 없다. `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002) green 이다. |
| V7 | 7, 8, 10 (마감 10) | static | batch 10 에서 V1 목록에 TC-017·018·019·020·022·031 이 있고 해당 테스트 이름이 TC-ID 로 시작한다. 이벤트 TC 가 파일에 배치됐는지(017~019 `events.test.tsx`, 020 `consentAnalytics.test.tsx`, 022 `alertPanel.test.tsx`, 031 `consent.spec.ts`) 확인 | 이벤트 TC 가 들어 있다. analytics-spec 의 EVT 를 `observes` 로 잇는 자동 TC(TC-017·018·019·020·022·031, EVT-01~07)가 V1 의 목록에 있다(plan-qa-06). |

## 5. 리스크·트레이드오프

- 리스크: red 이유가 assertion 이 아님(스텁이 던지거나 import 오류·시간 초과가 난다). 대응: 모든 요소 조작 앞에 `expectPresent` 를 두고 순수 함수 단언은 반환 값 `toEqual` 만 쓴다. 프로퍼티 접근(`plan.start`)은 하지 않는다. Dart 는 `scheduleRows[3]`·`rows.first` 앞에 길이 단언을 둔다. batch 마다 3.2 JSON 검사로 확인한다.
- 리스크: 스텁 위에서 한 TC 가 green 으로 지난다(V5). 대응: 스텁에서도 통과할 단언(TC-025 의 (다)와 TC-018(나)의 「응답 전 submit 이벤트 없음」)은 한 `it` 의 뒤에 두어 앞쪽 단언이 실패하게 한다. 그래도 green 이면 blocked 로 보고한다.
- 리스크: TC 본문과 구현 사이의 해석 차. 제출 전 `back_to_result_link`(TC-017·018), `checked` 가 radio 요소 자체인지 안의 `input` 인지(TC-024·025), 날짜 버튼을 `data-ux-key` 없음으로 가르는 방법(TC-009). 대응: 본문 그대로 쓰고 해석은 시험 파일 지역 함수 한 곳에 둔다. 첫째는 미결 사안 표에 올렸다.
- 리스크: e2e 가 CI 에서 흔들림(GA4 `gtag.js` 실제 네트워크와 한 요청에 이벤트가 묶이는 동작). 대응: r2 TC-040 이 쓰던 `expect.poll`(15초)과 고정 대기를 따른다. 이 흔들림은 구현 task 가 green 으로 만들 때 드러나므로 red-first 에는 영향이 없다.
- 트레이드오프: 같은 파일을 두 번 커밋하는 분할은 한 번에 쓰면 200줄을 넘기기 쉬워서다. TC-029 임시 파일은 `finally` 에서 `fs.rmSync` 로 지운다.
- 공용 심볼 fan-in: graphify skip 사유는 신규 시험 파일과 시험 도움 파일에 export 를 더하는 변경뿐이어서다. 기존 export 와 `src/`·`lib/` 공용 심볼은 수정하지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · integration test/acceptance/toy_venture_go_r3 (TC-016·030 둘 다 TestFailure, isFailure:true 2건, 로딩 오류·skip 0). V1 충족(이 batch의 TC-016·030 ID가 파일에 있음, static Grep). V5 충족(통과한 r3 TC 0). V6 충족 · static (게이트 래퍼 green, analyze 이슈 0). V2·V4·V7 은 이 batch 몫이 아님 | skip: 신규 시험 파일과 fakes.dart 에 export 를 더하는 변경뿐이고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: TC-016 은 `contains 'scheduleRows'` 불일치, TC-030 은 첫 요청이 `(404, {"error":"not_found"})` 라 `(201, '{}')` 와 불일치 | 테스트: calendar_rows_test.dart, report_route_test.dart ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(TC-016 빈 행과 칸 없는 JSON)·화면 동작 0 (나머지는 서버 응답 계약 판정)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3·TC 본문 대응 (TC 하나가 요청 하나 또는 다섯 개로 한 응답 계약을 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · widget test/acceptance/r3/scheduleClassifier.test.tsx, guideLines.test.ts (TC-001·002·029 모두 failed, 실패 메시지가 전부 AssertionError: 001 은 `expected [] to have a length of 9`, 002 는 `expected null to be 'closure'`, 029 는 `guideLines` 결과 toEqual 불일치. 로딩 오류 0, skip 0, passed 0). V1 충족(세 TC-ID 가 파일에 있음). V5 충족(통과한 r3 TC 0). V6 충족 · static (게이트 래퍼 GATE_VERIFY_RESULT=green: typecheck·lint 오류 0). 래퍼 `--only scheduleClassifier.test.tsx` 는 GATE_PARTIAL_RESULT=red. V3·V4·V7 은 이 batch 몫이 아님 | skip: 신규 시험 파일만 더하고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: 위 AssertionError 세 건이 곧 판별자 | 테스트: scheduleClassifier.test.tsx, guideLines.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (TC 본문이 정한 분류 판정과 안내 문구 판정을 화면과 순수 함수로 함께 본다)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2·TC 본문 대응 (TC 하나가 입력 하나와 관측 결과 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · widget test/acceptance/r3/resultScreen.test.tsx (TC-003·004·005 모두 failed, 전부 AssertionError: 003 은 `expected [] to deeply equal [ '2027-05-03' ]`, 004 는 `expected null to deeply equal { start: ... }`, 005 는 `leave_days_input 요소가 있어야 한다`. 로딩 오류 0, skip 0, passed 0). V1 충족(세 TC-ID 가 파일에 있음). V5 충족(통과한 r3 TC 0). V6 충족 · static (batch 2 에서 돌린 전체 게이트 green 뒤 시험 파일만 더함. 마감 게이트에서 다시 확인). 래퍼 `--only resultScreen.test.tsx` 는 GATE_PARTIAL_RESULT=red | skip: 신규 시험 파일만 더하고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: 위 AssertionError 세 건이 곧 판별자 | 테스트: resultScreen.test.tsx ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (추천 구간·연차 날짜·두 목록을 화면과 순수 함수로 함께 본다)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2·TC 본문 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · widget test/acceptance/r3/resultScreen.test.tsx (TC-003~008 여섯 개 모두 failed, 전부 AssertionError. 006·007·008 은 스텁 화면이 r2 Key 만 그려 `leave_days_input 요소가 있어야 한다`(expectPresent)로 먼저 실패. 로딩 오류 0, skip 0, passed 0, 전체 r3 리포트 9건 중 9건 failed). V1 충족(TC-006·007·008 ID 가 파일에 있고 같은 파일에서 `it` 이름 겹침 없음). V5 충족(통과한 r3 TC 0). V6 충족 · static (마감 게이트에서 다시 확인). 래퍼 `--only resultScreen.test.tsx` 는 GATE_PARTIAL_RESULT=red | skip: 신규 시험 파일에 케이스만 더하고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: 위 AssertionError 세 건이 곧 판별자 | 테스트: resultScreen.test.tsx ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(TC-008 적재 시각 없음과 옛 응답 꼴)·화면 동작 2 (빈 목록 안내와 자료 날짜 표시)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2·TC 본문 대응 (TC-008 은 한 결과 「확인 못 함 안내」를 두 입력으로 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족 · widget test/acceptance/r3/reportScreen.test.tsx (TC-009~012 네 개 모두 failed, 전부 AssertionError: 스텁 화면이 r2 Key 만 그려 `leave_days_input 요소가 있어야 한다`(expectPresent)로 먼저 실패. 로딩 오류 0, skip 0, passed 0. 전체 r3 리포트 13건 중 13건 failed, TypeError·ReferenceError·모듈 오류·시간 초과 0). V1 충족(TC-009~012 ID 가 파일에 있음). V5 충족(통과한 r3 TC 0). V6 충족 · static (`--only 없는` 게이트 래퍼 GATE_VERIFY_RESULT=green, typecheck·lint 오류 0, 새 시험 파일 포함). 래퍼 `--only reportScreen.test.tsx` 는 GATE_PARTIAL_RESULT=red | skip: 신규 시험 파일만 더하고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: 네 TC 모두 `openReport` 안 expectPresent 의 AssertionError 가 판별자 | 테스트: reportScreen.test.tsx ← V2 — 케이스 4개 / 경계값 1(TC-009 계산 기간 안 날짜만 받고 4월 30일·5월 10일은 없음)·단위 변환 0·판정 순서 0·null 빈값 1(TC-012 날짜 없는 신고)·화면 동작 2 (TC-010 날짜 선택과 접수, TC-011 네 종류 신고)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2·TC 본문 대응 (TC-012 는 날짜 없는 거절과 사유 변경 뒤 접수를 한 흐름으로 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 충족 · widget test/acceptance/r3/reportStates.test.tsx, guideCalculator.test.tsx (TC-023·024·025·015 네 개 모두 failed, 전부 AssertionError: 023·024·025 는 스텁 화면이 r2 Key 만 그려 `leave_days_input 요소가 있어야 한다`(openReport 안 expectPresent)로 먼저 실패, 015 는 `06.selected_school 요소가 있어야 한다`. 로딩 오류 0, skip 0, passed 0. 전체 r3 리포트 17건 중 17건 failed, TypeError·ReferenceError·모듈 오류·시간 초과 0). V1 충족(네 TC-ID 가 파일에 있음). V5 충족(통과한 r3 TC 0. TC-025 (다)의 HTTP 층은 `it` 맨 뒤라 앞 단언이 먼저 실패해 통과로 새지 않음). V6 충족 · static (마감 게이트에서 다시 확인). 래퍼 `--only` 두 파일 모두 GATE_PARTIAL_RESULT=red | skip: 신규 시험 파일만 더하고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: 네 TC 의 expectPresent AssertionError 가 판별자 | 테스트: reportStates.test.tsx, guideCalculator.test.tsx ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4 (전송 중 버튼 잠금, 실패 뒤 입력 유지와 재시도, 끊김 안내, 안내 페이지 계산 이동)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2·TC 본문 대응 (TC-025 는 신고 끊김·계산 끊김·HTTP 층 거절을 한 결과 「끊기면 연결 안내」 로 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 충족 · widget test/acceptance/r3/events.test.tsx, alertPanel.test.tsx (TC-017·018·019·022 네 개 모두 failed, 전부 AssertionError: 스텁 화면이 r2 Key 만 그려 `leave_days_input 요소가 있어야 한다`(openResult/openReport 안 expectPresent)로 먼저 실패. 로딩 오류 0, skip 0, passed 0. 전체 r3 리포트 21건 중 21건 failed, 실패 메시지가 전부 AssertionError 로 시작, TypeError·ReferenceError·모듈 오류·시간 초과 0). V1 충족(네 TC-ID 가 파일에 있음). V7 일부 충족(이 batch 몫 TC-017·018·019·022 가 events.test.tsx·alertPanel.test.tsx 에 있고 이름이 TC-ID 로 시작. 마감 대조는 batch 10). V5 충족(통과한 r3 TC 0. TC-018 의 「응답 전 submit 이벤트 없음」 단언은 openReport 뒤라 앞 단언이 먼저 실패). V6 충족 · static (마감 게이트에서 다시 확인). 래퍼 `--only` 두 파일 모두 GATE_PARTIAL_RESULT=red. TC-017·018(가)의 제출 전 `back_to_result_link` 는 impl 문서 미결 사안대로 TC 본문(정본)을 따랐다 | skip: 신규 시험 파일만 더하고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: 네 TC 의 expectPresent AssertionError 가 판별자 | 테스트: events.test.tsx, alertPanel.test.tsx ← V2·V7 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1(TC-018 응답이 온 뒤에 접수 이벤트)·null 빈값 1(TC-019 자료 날짜 없음 unknown)·화면 동작 2 (TC-017 돌아온 뒤에도 계산 이벤트 1개, TC-022 가격 안내와 사전 등록) (이벤트 이름·매개변수는 TC 본문이 정한 관측 결과라 단언한다)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2·V7·TC 본문 대응 (TC-018 은 보내기 전 돌아옴·날짜 있는 신고·날짜 없는 신고를 한 결과 「날짜를 고른 신고에만 접수 이벤트」 로 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 충족 · widget test/acceptance/r3/consentAnalytics.test.tsx (TC-020·021 두 개 모두 failed, 전부 AssertionError: 020 은 `leave_days_input 요소가 있어야 한다`(openReport 안 expectPresent), 021 은 `consent_reject_button 요소가 있어야 한다`. 로딩 오류 0, skip 0, passed 0). 전체 r3 widget 리포트(`npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3 --reporter=json --outputFile.json=/tmp/r3-widget-acc.json`) numTotalTests 23 · numPassedTests 0 · numFailedTests 23 · numPendingTests 0 · numTodoTests 0, 실패 메시지 23건 전부 AssertionError, TypeError·ReferenceError·모듈 오류·시간 초과 0, 로딩 오류 0(TC-001~012·015·017~025·029 widget 23개 전부 red). task 원문 명령(`test/acceptance` 전체, test-results 리포트)은 감독 지시에 따라 돌리지 않고 같은 r3 범위의 위 명령으로 갈음했다. V1 충족(TC-020·021 ID 가 파일에 있음). V7 충족(이벤트 TC 중 widget 몫: 017~019 events.test.tsx, 020 consentAnalytics.test.tsx, 022 alertPanel.test.tsx 에 배치. 031 은 batch 10 몫). V5 충족(통과한 r3 TC 0). V6 충족 · static (`--only` 없는 마감 게이트에서 확인, 아래 보고 참조). 래퍼 `--only consentAnalytics.test.tsx` 는 GATE_PARTIAL_RESULT=red | skip: 신규 시험 파일만 더하고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: 두 TC 의 expectPresent AssertionError 가 판별자 | 테스트: consentAnalytics.test.tsx ← V2·V7 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1(TC-020 동의 전에는 전송 0, 동의 뒤에 쌓인 순서대로 전송)·null 빈값 0·화면 동작 1(TC-021 거절 뒤 계산·구매·등록·신고 흐름 전체에서 전송 0) (이벤트 이름·매개변수는 TC 본문이 정한 관측 결과라 단언한다)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V2·V7·TC 본문 대응 (TC-021 은 거절 직후 흐름과 다시 들어온 흐름을 한 결과 「어디서도 전송 0」 로 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V4 일부 충족 · integration e2e/acceptance/r3/guidePage.spec.ts, overflow.spec.ts (`build:fixture` 뒤 `test:e2e -- e2e/acceptance/r3 --reporter=list`: TC-013·014·027 세 개 모두 실패, 전부 expect 단언 실패이고 시간 초과·TypeError 0. 013 은 `06.page_title` 글자가 빈 문자열이라 `toContain('예시초등학교')` 불일치, 014 는 `06.break_item` `toHaveCount(1)` 에서 0개, 027 은 `01.consent_banner` `toBeVisible` 에서 요소 없음). V1 충족(TC-013·014·027 ID 가 파일에 있음). V5 충족(통과한 r3 웹 TC 0). V6 충족 · static (`--only` 없는 게이트 래퍼 GATE_VERIFY_RESULT=green, typecheck·lint 오류 0. tsconfig include 에 e2e 가 있어 새 spec 도 포함). V4 의 TC-026·031 과 `playwright --list` 는 batch 10 몫 | skip: 신규 spec 과 r3E2eHelpers.ts 에 export 를 더하는 변경뿐이고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: 위 expect 실패 세 건이 곧 판별자 | 테스트: guidePage.spec.ts, overflow.spec.ts ← V4 — 케이스 3개 / 경계값 1(TC-027 가로 폭 375 이하)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2 (TC-013 처음 받은 HTML 의 목록·자료 날짜, TC-014 구간 안내 문구)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V4·TC 본문 대응 (TC-027 은 결과·신고·안내 세 화면의 가로 폭을 한 결과 「넘침 없음」 으로 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V3 유지 · integration `flutter test --tags acceptance test/acceptance/toy_venture_go_r3/calendar_rows_test.dart`: TC-016 이 여전히 `contains 'scheduleRows'` 불일치(TestFailure)로 실패 | skip: 시험 파일 단언 한 줄만 바꿈 | 해당 없음. 스텁 위 red 로 갈음 | 테스트: calendar_rows_test.dart ← V3 — 케이스 수 그대로<br>결정 기록: TC-016 본문(context/TASK-0b.md 210행)은 빈 행(05-01)의 `loadedAt` 을 null 로 적는다. 같은 계획의 공통 준비(49행 `blank(d, loadedAt = '20270420090000')`, 80행 「NEIS 꼴 행 값은 rowsA 와 같다」)와 ADR 시그니처 사본(context/TASK-0a.md 77행 `loadedAt // LOAD_DTM 그대로`)은 그 값을 '20270420090000' 으로 정한다. null 단언은 맞는 구현도 지날 수 없어 ADR 과 공통 준비를 따라 '20270420090000' 을 견주게 바꿨다. 테스트 계획 TC-016 문구 정정은 상류 요청이다<br>주석 문체: 직역·의인화·자리 0건 |
| 마감(메인) | V2 충족 · task 원문 명령 `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json`: numTotalTests 47 · passed 0 · failed 47 · pending 0 · todo 0, TypeError·ReferenceError·모듈 오류·시간 초과·SyntaxError 0건(r3 widget 23 + r2 인수 24). V3 충족 · task 원문 명령 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`: r3 TC-016·030 만 expect 불일치로 실패, r2 서버 인수 36건 통과. V1 충족 · static Grep 고유 TC-ID 30개(widget 23·웹 5·서버 2) = authors. V6 충족 · 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=251 skipped=0`. `verify_reported_tests.py` `REPORTED_TESTS=green diff=15 missing=0` | skip: 시험 파일만 더함 | 해당 없음 | 테스트: 위 batch 기록과 같음<br>주석 문체: 해당 없음 |
| 10 | V4 충족 · integration e2e/acceptance/r3 (`build:fixture` 뒤 `test:e2e -- e2e/acceptance/r3 --reporter=list`: 5 failed, TC-013·014·026·027·031 모두 실패, 전부 expect 단언 실패이고 `Test timeout of` 0. 026·031 은 `01.school_search_input` `toBeVisible` 에서 요소 없음, 027 은 `01.consent_banner`, 013 은 `06.page_title` 글자 불일치, 014 는 `06.break_item` 개수 0). `playwright test --list e2e/acceptance/r3` 에 TC-013·014·026·027·031 다섯 ID 모두 나옴, Total 5 tests in 4 files. V1 충족(고유 TC-ID 30개 = task authors 30개, 028 없음, 차이 0. 층: widget 23 `test/acceptance/r3`, 웹 5 `e2e/acceptance/r3`, 서버 2 `test/acceptance/toy_venture_go_r3`). V7 충족(017·018·019 events.test.tsx, 020 consentAnalytics.test.tsx, 022 alertPanel.test.tsx, 031 consent.spec.ts 에 배치되고 이름이 TC-ID 로 시작). V5 충족(웹 5개 모두 실패. 위젯 23개는 batch 8, 서버 2개는 batch 1 에서 모두 실패 확인). V6 충족 · static (`--only` 없는 마감 게이트 래퍼 마지막 줄 `GATE_VERIFY_RESULT=green checks=6 tests_run=251 skipped=0`: flutter analyze·acceptance 제외 flutter test·typecheck·lint·acceptance 제외 vitest 모두 ok, r3 파일은 실행 목록 밖). V2·V3 의 task 원문 명령(vitest·flutter test 를 직접 부르는 명령)은 위임 brief 가 테스트 러너 직접 실행을 막아 다시 돌리지 않음(batch 1·8 결과로 갈음) | skip: 신규 spec 과 r3E2eHelpers.ts 에 export 를 더하는 변경뿐이고 기존 export 는 건드리지 않음 | 해당 없음(시험 코드가 산출물). 스텁 위 red 로 갈음: 다섯 TC 의 expect 실패가 판별자 | 테스트: ga4Leak.spec.ts, consent.spec.ts ← V4·V7 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1(TC-031 동의 전 GA4 요청 0건, 누른 뒤 이벤트 이름마다 1개)·null 빈값 0·화면 동작 1(TC-026 신고·가격 안내·사전 등록 흐름 전체에서 학교 정보·이메일 누출 0) (이벤트 이름·매개변수는 TC 본문이 정한 관측 결과라 단언한다)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V4·V7·TC 본문 대응 (TC-031 은 동의 쪽과 거절 쪽을 한 결과 「동의 뒤에만 나가고 거절하면 0건」 으로 본다)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- TC 본문의 정본은 Product 테스트 계획이고 `context/TASK-0b.md` 사본을 읽는다. 3.1 표는 쓰는 법과 red 가드만 적었고 기대값을 다시 옮기지 않았다.
- 한 TC 파일에 여러 task 몫 TC 가 섞인다(`resultScreen.test.tsx` 003~008 은 TASK-3 몫, `scheduleClassifier.test.tsx` 001·002 는 TASK-4 몫). TC 마다 독립 `it`/`test` 로 두어 하네스가 TC 단위로 센다.
