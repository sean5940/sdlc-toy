<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0007]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 실행 환경 — 지난 반복 인수 시험 정리와 r3 공통 시험 준비

## 1. 목적

이 에픽의 인수 시험이 돌 자리를 마련한다. 테스트 계획이 integration 층(Playwright·Dart 서버)을 배정했고, 시험 실행 설정(`vitest.config.ts`·`playwright.config.ts`·`dart_test.yaml`)은 지난 반복에 이미 있어 그대로 쓴다. 이 task 는 그 위에서 셋을 한다.

- 지난 반복(r2) 웹 인수 시험을 테스트 계획 5절대로 나눈다: 대체되는 TC 를 지우고 남기는 TC 의 Key 를 r3 상수로 옮긴다(ADR-0007 2절 부연 13).
- 뒤 구현 task 가 시그니처를 ADR 꼴로 좁혀도 깨지지 않게 QA 소유 도움 파일을 ADR-0007 꼴로 맞춘다.
- r3 인수 시험의 공통 준비(시험 자료 A~D, 가짜 API, 화면 열기 도움 함수, fixture, 가로채기 도움 함수, Dart 가짜 소스)를 둔다.

- 연결되는 brief 능력: 테스트 계획 1절 공통 준비와 5절 회귀 보존
- 끝나면: TASK-0b 가 공통 준비 위에 r3 TC 만 쓰고, 구현 task 가 QA 파일을 고치지 않고 시그니처를 좁힐 수 있다

## 2. 범위

- 지울 r2 TC(테스트 계획 5절 「대체해 지움」): TC-toy-venture-go-r2-008(`test/acceptance/breakPlanner.test.tsx` 의 그 `it` 와 `dayKind` import), 013(`test/acceptance/report.test.tsx` 파일), 018·019(`e2e/acceptance/guidePage.spec.ts` 의 두 `test`, 020 은 남김), 028(`test/acceptance/events.test.tsx` 의 그 `it`), 041(`test/acceptance/guideLines.test.ts` 파일).
- Key 만 옮길 r2 TC(테스트 계획 5절 「Key 만 옮겨 남김」): 001~007, 009~012, 014~017, 020~022, 024~027, 029~037, 040. 테스트 이름의 TC-ID 는 그대로 두고 `toyVentureGoR2*` 상수와 `ux.toy_venture_go_r2.` 문자열을 같은 요소 이름의 r3 꼴로 바꾼다. 단언 값은 바꾸지 않는다. 이 TC 들은 TASK-3 이 화면 Key 를 바꿀 때까지 red 다(INDEX N절).
- 도움 파일 맞춤:
  - `apps/holiday-planner-web/test/acceptance/acceptanceHelpers.tsx` 의 가짜 `PlannerApi.submitReport` 를 ADR-0007 꼴 `submitReport(report: ReportPayload)` 로 바꾸고 `calls.submitReport` 를 `ReportPayload[]` 로 쌓는다. TASK-0a 의 과도기 꼴(넓힌 인자)에도, TASK-4 가 좁힌 꼴에도 컴파일된다.
  - Source 루트 `test/acceptance/toy_venture_go/harness.dart`·`api_boundary_test.dart` 의 `createApiHandler(...)` 에 `reports: InMemoryReportStore()` 를 넣는다. TASK-1 이 `reports` 를 `required` 로 바꿔도 컴파일된다.
  - `e2e/acceptance/fixtures/guide-data.json`: 테스트 계획 1절 공통 준비(integration, 웹)대로 `school`(7010001)의 `calendar` 를 시험 자료 A `calA`(`scheduleRows` 9행 포함)로 바꾸고 「빈 학교」 7010004 는 그대로 둔다. `e2e/acceptance/e2eHelpers.ts` 의 `cal006` 을 쓰는 r2 TC 는 값이 그대로여야 하는 단언만 남는지 확인한다.
- r3 공통 준비(새 파일, 값은 `context/TASK-0d.md` 1절 원문 그대로):
  - `apps/holiday-planner-web/test/acceptance/r3/r3Helpers.tsx`: `today`, `school`, `blank`, `rowsA`, `calA`·`calB`·`calC`·`calD`, `fakeApi`(호출 기록·지연·오류), `mountApp`(store·transport·analytics·다시 들어오기), `openResult`, `openReport`, `submitDated`, `dateButton`, 동의 상태 만들기.
  - `apps/holiday-planner-web/e2e/acceptance/r3/r3E2eHelpers.ts`: `apiLog`(`POST /api/reports` 는 201 `{}`), `ga4Log`, `e2eCalculate`, 고정 시각.
  - `test/acceptance/toy_venture_go_r3/fakes.dart`: 시험 자료 A 의 `NeisScheduleRow` 9행을 돌려주는 가짜 `NeisSource`, 2027-05-05 하나인 가짜 `HolidaySource`, `today` 2027-05-01 로 `createApiHandler` 를 만드는 도움 함수(`reports` 는 `InMemoryReportStore`).
- 설정 확인: `vitest.config.ts` 의 `include` 가 `test/**/*.test.{ts,tsx}` 라 `test/acceptance/r3/` 를 덮고, `playwright.config.ts` 의 `testDir` 이 `e2e` 라 `e2e/acceptance/r3/` 를 덮으며, `dart_test.yaml` 이 `acceptance` 태그를 선언한다. 셋 다 그대로면 고치지 않는다.
- 명시적 제외(non-goals): r3 TC 작성(TASK-0b), `src/`·`app/`·`lib/`·`bin/`·`package.json`·엔지니어 소유 단위 시험 수정, CI workflow.
- 건드리면 회귀 나는 것: Source 루트 `test/acceptance/toy_venture_go/` 의 나머지 Flutter 인수 시험(CIC-0003), r2 e2e 의 「빈 학교」 TC-020.

## 3. 의존성

- 선행 task: TASK-0a(`ReportPayload`·`InMemoryReportStore`·`ScheduleRow`·r3 Key 상수가 있어야 도움 파일이 컴파일된다)
- 외부 자원·결정: 없음

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: 지운 r2 TC 가 없다. `grep -rhoE "TC-toy-venture-go-r2-(008|013|018|019|028|041)" apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e/acceptance` 가 0줄이다. `grep -rhoE "TC-toy-venture-go-r2-[0-9]{3}" apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e/acceptance | sort -u` 가 2절 「Key 만 옮길 r2 TC」 32개와 같다(static 층).
- [ ] V2: 인수 시험에 r2 Key 가 없다. `grep -rlE "toyVentureGoR2|ux\.toy_venture_go_r2" apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e/acceptance` 가 빈 출력이다(static 층).
- [ ] V3: 필수 체크가 green 이다. `npm --prefix apps/holiday-planner-web run typecheck`(CIC-0006)·`npm --prefix apps/holiday-planner-web run lint`(CIC-0007)가 오류 0건, `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green, `flutter analyze`(CIC-0001) 이슈 0건, `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002) green 이다(static·unit 층).
- [ ] V4: 공통 준비가 원문과 같다. `r3Helpers.tsx` 의 `calA.scheduleRows` 가 9행이고 2027-05-04 행이 `{ date: '2027-05-04', category: '휴업일', eventName: '학년 체험학습 휴업', grades: ['Y','Y','N','N','N','N'], loadedAt: '20270428101500' }` 다. fixture `guide-data.json` 의 학교 7010001 `calendar.scheduleRows` 가 같은 9행이고 7010004 는 바뀌지 않았다(`git diff epic/toy-venture-go-r3 -- apps/holiday-planner-web/e2e/acceptance/fixtures/guide-data.json` 에 7010004 줄이 없다). Dart `fakes.dart` 의 행 값도 같다(static 층).
- [ ] V5: Flutter 기존 인수 시험이 그대로 돈다. `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`(CIC-0003)에서 `test/acceptance/toy_venture_go/` 의 결과가 이 task 앞과 같다(통과 수·실패 수가 같다)(integration 층).
- [ ] V6: 쓰기 범위. `git diff --name-only epic/toy-venture-go-r3` 의 경로가 모두 `apps/holiday-planner-web/test/acceptance/`·`apps/holiday-planner-web/e2e/acceptance/`·`test/acceptance/` 아래다.

## N. Notes

- 시험 실행 설정 파일은 지난 반복 TASK-0d 가 만들었고 r3 경로를 이미 덮는다. 이 task 가 설정을 고칠 일이 생기면(예: 새 디렉토리를 덮지 못함) 고친 줄을 PR 에 적는다.
- Key 를 옮긴 r2 TC 는 이 task 뒤 TASK-3 이 화면 Key 를 바꿀 때까지 red 다. 인수 시험은 필수 체크가 아니라 진입 웨이브를 막지 않는다.
