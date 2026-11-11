<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0007, UXDR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0007 공개 API 인터페이스 스텁 (과도기 꼴)

## 1. 목적

ADR-0007 6절의 새 심볼과 바뀐 시그니처를 스텁으로 둔다. QA 가 이 스텁만 보고 r3 인수 테스트(TASK-0b)를 쓰고, 구현 task 가 같은 시그니처를 채운다. QA 소유 시험 파일을 고치지 않고도 필수 체크가 green 이도록 일부 시그니처는 과도기 꼴(넓힌 인자, 선택 칸, 지우지 않고 남김)로 둔다. 과도기 꼴은 뒤 구현 task 가 ADR 꼴로 좁힌다(`context/TASK-0a.md` 3절 표).

- 연결되는 brief 능력: 승인된 S3 설계(ADR-0007·UXDR-0005)의 인터페이스 계약
- 끝나면: r3 인수 테스트가 이 스텁 대상으로 `tsc`·`flutter analyze` 를 통과해 컴파일되고 assertion 으로만 실패할 수 있다

## 2. 범위

- 영향 모듈(추정): `context/TASK-0a.md` 2절 6절 사본의 경로 전부.
  - 웹: `apps/holiday-planner-web/src/core/scheduleClassifier.ts`(새 파일), `src/core/plannerCalendar.ts`, `src/core/calendarDate.ts`, `src/core/validation.ts`, `src/api/plannerApi.ts`, `src/analytics/events.ts`, `src/ui/PlannerProvider.tsx`, `src/ui/screens.tsx`(`ReportCalendar` 스텁 export 와 `PlanCalculatedParams` 새 칸 자리만), `src/ui/uxKeys.ts`, `src/build/guideData.ts`(`GuideLines` 타입).
  - 서버: `lib/holiday_planner/server/sources.dart`, `lib/holiday_planner/core/planner_calendar.dart`, `lib/holiday_planner/server/report_store.dart`(새 파일), `lib/holiday_planner/server/api_handler.dart`(인자 자리만).
  - 바뀐 시그니처 때문에 컴파일이 깨지는 엔지니어 소유 단위 시험(`apps/holiday-planner-web/src/**/*.test.ts(x)`, `test/holiday_planner/**`)의 컴파일 맞춤.
- 스텁 규칙:
  - 새 함수·클래스·타입 이름과 매개변수는 6절 그대로다. 몸통은 타입 기본값을 돌려준다(`null`, `[]`, `0`, `''`, `false`, 빈 필드 객체). `classifySchedule` 은 `{ period: null, days: [], closureDates: [], partialDates: [], dataLoadDate: null }`, `planInputOf` 는 `{ today, scheduleEnd: null, holidays: [], schoolClosures: [] }`, `kindOf` 는 `null`, `validateReport` 는 `[]`, `closureLines`·`partialLines`·`monthsInPeriod` 는 `[]`, 문자열 함수는 `''`, `gradeCount` 는 `0`, `isPartialGradeRow` 는 `false` 다. `ReportCalendar` 는 `null` 을 그린다.
  - 상수는 계약이라 실제 값을 둔다: `restCategories = ['휴업일', '공휴일']`, `scheduleReportSubmitEvent = 'schedule_report_submit'`, `uxKeys.ts` 의 r3 Key 상수 91개.
  - 이미 동작하는 함수(`planBreak`·`breakHints`·`calendarFromJson`·`guideLines`·`createHttpPlannerApi` 등)는 동작을 바꾸지 않는다. 반환 꼴에 새 칸이 생기면 그 칸만 기본값으로 채운다(`guideLines` 의 `partials: []`·`dataDate: null`, `PlanResult.view` 는 스텁 `classifySchedule` 결과, `plan_calculated` 의 새 매개변수 셋은 `0`·`0`·`'unknown'`).
  - Dart: `NeisScheduleRow`·`ScheduleRow`(toJson/fromJson 은 빈 맵·빈 값), `NeisSchedule.rows`·`PlannerCalendar.scheduleRows` 는 기본값 `const []` 인 이름 인자. `PlannerCalendar.toJson` 은 아직 `scheduleRows` 를 싣지 않는다. `report_store.dart` 의 `InMemoryReportStore.documents` 는 빈 목록, `add` 는 아무것도 하지 않고 `count`·`deleteAll` 은 `0`. `FirestoreReportStore` 도 같은 기본값.
- 과도기 꼴(QA 소유 시험 파일을 이 task 가 고치지 않기 위해서다. 좁히는 task 는 `context/TASK-0a.md` 3절):
  - `PlannerApi.submitReport(report: ReportPayload | ReportReason): Promise<void>`. `ReportPayload` 타입은 6절 그대로 export 한다.
  - `createApiHandler` 의 `reports` 는 `ReportStore? reports`(선택). 나머지 인자는 그대로.
  - `uxKeys.ts` 의 `toyVentureGoR2*` 상수 74개를 지우지 않고 r3 상수 91개를 더한다. 화면의 `data-ux-key` 는 아직 r2 상수다.
  - `breakPlanner.ts` 의 `DayKind`·`dayKind`·`ClosureEntry`·`closureEntries` 를 지우지 않는다.
- 명시적 제외(non-goals): 동작 구현, 인수 테스트 작성과 수정(`apps/holiday-planner-web/test/acceptance/**`·`e2e/acceptance/**`, Source 루트 `test/acceptance/**`), 시험 설정 파일, CI workflow·`ultra.config.json`, `bin/holiday_planner_server.dart`.
- 건드리면 회귀 나는 것: r2 인수 시험 전부(아직 r2 Key 와 지금 시그니처로 컴파일된다), Flutter 앱(`lib/holiday_planner/ui/`)과 서버 응답의 지금 칸 셋(`scheduleEnd`·`schoolClosures`·`holidays`).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 없음

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: `npm --prefix apps/holiday-planner-web run typecheck`(CIC-0006)와 `npm --prefix apps/holiday-planner-web run lint`(CIC-0007)가 오류 0건이다(static 층). `context/TASK-0a.md` 2절 6절 사본의 TypeScript 공개 이름이 모두 export 돼 있다.
- [ ] V2: `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이다(unit 층).
- [ ] V3: `flutter analyze`(CIC-0001)가 이슈 0건이고 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002)가 green 이다. `NeisScheduleRow`·`ScheduleRow`·`ScheduleReport`·`ReportStore`·`FirestoreReportStore`·`InMemoryReportStore` 가 6절 경로에 있다(static 층).
- [ ] V4: `grep -cE "^export const toyVentureGoR3[0-9]{2}[A-Za-z]+ = 'ux\.toy_venture_go_r3\." apps/holiday-planner-web/src/ui/uxKeys.ts` 가 91 이고 `grep -cE "^export const toyVentureGoR2[0-9]{2}[A-Za-z]+ = " apps/holiday-planner-web/src/ui/uxKeys.ts` 가 74 다. r3 값은 brief 5절 「UX 요지」 표의 UXKEY 에서 `uxkey:` 를 뗀 문자열이고 이름은 `ux.toy_venture_go_r3.02.closure_item` → `toyVentureGoR302ClosureItem` 규칙이다(static 층).
- [ ] V5: 스텁이 동작을 구현하지 않는다. 새 단위 시험 `apps/holiday-planner-web/src/core/scheduleClassifier.stub.test.ts` 하나가 `classifySchedule(...)` 의 `days` 가 `[]`, `closureLines(...)` 가 `[]`, `validateReport({ reason: null, wrongDate: null })` 가 `[]` 임을 확인하고 green 이다(TASK-2 가 이 파일을 지운다). Dart 쪽은 `PlannerCalendar(...).toJson()` 의 키가 지금처럼 셋이다(unit 층).
- [ ] V6: QA 소유 시험을 고치지 않았다. `git diff --name-only epic/toy-venture-go-r3 -- apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e test/acceptance` 가 빈 출력이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- ADR-0007 2절 부연 13 은 「첫 task(인터페이스 스텁)가 r2 인수 시험을 지우거나 옮긴다」 고 적었다. r2 인수 시험은 QA 소유라 그 일은 TASK-0d(QA)가 하고 이 task 는 QA 파일을 고치지 않아도 컴파일되는 과도기 꼴을 둔다(INDEX N절).
