<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-0a
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0007 공개 API 인터페이스 스텁 (과도기 꼴)

## 판정 요약

- 만드는 것: ADR-0007 6절의 새 심볼과 바뀐 시그니처를 몸통 없는 스텁으로 둔다. 파일 19개(웹 14개와 서버 5개)를 8개 batch 로 나눠 고친다. 신규 파일은 4개다. 화면 동작은 그대로다. `ReportCalendar` 는 `null` 을 그리고 분류·검증 함수는 빈 값을 돌려준다.
- 지금 판정할 것:
  - (1) 과도기 꼴 `submitReport(report: ReportPayload | ReportReason)` 이 QA 소유 `apps/holiday-planner-web/test/acceptance/acceptanceHelpers.tsx:99-101` 에서 타입 오류를 낼 수 있다. 그 줄의 `calls.submitReport.push(reason)` 는 `ReportReason[]` 에 넣는다. 합집합으로 바뀐 `reason` 은 거기에 들어가지 않는다. 그러면 V1(`typecheck`)이 이 줄 하나 때문에 red 가 된다. 이 세션은 컴파일러를 돌리지 못해 타입 규칙으로 읽은 추정이다. 워커가 batch 3 직후 `typecheck` 로 확인한다. 이 줄만 red 이면 QA 파일을 고치지 않고 멈춰 보고한다(원문 위치: task 2절 「과도기 꼴」 첫 항목과 V1·V6).
  - (2) task 2절은 기존 단위 시험을 「컴파일 맞춤」으로만 적었다. 그런데 스텁 규칙(`plan_calculated` 새 매개변수 셋과 `guideLines` 새 칸 둘)은 `ResultScreen.test.tsx:224` 와 `guideData.test.ts:243,255` 의 `toEqual` 기대값을 런타임에서 깨뜨린다. V2 green 을 지키려고 이 세 곳의 기대 객체에 새 칸의 기본값을 더한다. 스텁 규칙과 V2 가 함께 요구하는 변경이라 task 와 어긋나지는 않는다. QA 파일 `acceptance/guideLines.test.ts` 의 같은 단언은 고치지 않는다(V2 가 acceptance 를 뺀다).
  - (3) UXKEY 개수: brief 5절 UXKEY 표를 세어 91개(01 17개 02 18개 03 13개 04 18개 05 6개 06 19개)가 나왔다. task V4 의 91과 같다. 지금 `uxKeys.ts` 의 r2 상수도 74개로 V4 와 같다. 어긋남 없음.
  - (4) 워커 결정(메인 지시 B안, 맥락 3절 표와 다름): batch 3 직후 typecheck 가 (1)의 줄 하나에서 red 였다(`test/acceptance/acceptanceHelpers.tsx(100,31): error TS2345`). 그래서 `PlannerApi.submitReport` 의 매개변수를 `any` 별칭 `ReportArg` 로 두었다. `createHttpPlannerApi` 와 `ReportScreen.test.tsx` 의 가짜 API 는 `ReportPayload | ReportReason` 으로 받는다. 신고 화면을 좁히는 task(TASK-4)가 별칭을 지우고 `ReportPayload` 로 바꾼다.
- 남은 위험:
  - 위 (1)의 V1 red 가능성.
  - `bin/holiday_planner_server.dart` 는 이 task 가 건드리지 않아 `reports` 를 넘기지 않는다. `reports` 가 선택이라 컴파일은 된다.
  - 몸통을 구현하지 않아 r2 인수 시험 `acceptance/guideLines.test.ts` 의 `toEqual` 이 런타임에서 red 가 된다. QA(TASK-0d) 몫이고 게이트는 acceptance 를 뺀다.
  - `device`·`out-of-scope` 행은 없다. 모든 V 가 기계 게이트를 받는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `submitReport` 합집합 꼴이 QA 의 `acceptanceHelpers.tsx:100` 에서 타입 오류를 내면 V1 을 맞출 수 없다 | 오케스트레이터(사람) | 둘 중 하나를 고른다. A) TASK-0d(QA)가 그 줄을 먼저 고치도록 순서를 바꾼다. B) 인터페이스 매개변수를 `any` 로 두어 문맥 타입을 푼다(`// eslint-disable-next-line @typescript-eslint/no-explicit-any` 필요). 합집합 꼴보다 약하다. 워커는 판정 전에 어느 쪽도 하지 않는다 |

## 1. 가정·전제

- A1: 스텁은 동작을 구현하지 않는다. 몸통은 task 2절 「스텁 규칙」의 기본값을 쓴다. 분류·묶음·검증 로직을 쓰면 V5 가 깨진다.
- A2: 이미 동작하는 함수는 동작을 바꾸지 않는다. `calendarFromJson` 은 `scheduleRows` 를 읽지 않고 그대로 둔다. `breakPlanner.ts` 는 건드리지 않는다. `PlannerProvider.calculate` 의 `planBreak` 입력도 지금처럼 `calendar` 의 세 칸이다. 스텁 `planInputOf` 는 `schoolClosures` 가 빈 배열이라 이것을 넘기면 r2 연휴 계산이 깨진다.
- A3: `createHttpPlannerApi.submitReport` 는 합집합 인자를 받는다. 문자열이면 지금처럼 `{ reason }` 을 보낸다. `ReportPayload` 객체면 `{ reason: report.reason }` 만 보낸다. 새 본문 `wrong_date`·`date_kind` 는 TASK-4 가 만든다. task 가 적지 않은 부분의 최소 선택이다.
- A4: r3 상수는 r2 상수를 지우지 않고 r2 블록 끝(74행)과 `export function uxKey` 사이에 더한다. 화면의 `data-ux-key` 는 r2 상수 그대로다. `screens.tsx` 의 `uxKey(...)` 인자는 바꾸지 않는다.
- A5: 새 단위 시험 두 개(`scheduleClassifier.stub.test.ts`, `planner_calendar_stub_test.dart`)는 스텁 임을 확인하는 임시 시험이다. 몸통을 구현하는 task 가 지운다.
- A6: 새 화면을 띄우지 않는다. 컨테이너(라우트·모달·시트) 대안 검토는 해당 없다. 디자인/UI 명세 표와 근본 원인 표도 넣지 않는다.

## 2. 영향 파일

모든 경로를 Read 또는 Grep 으로 확인했다. 신규 4개는 부모 디렉토리 실재를 확인했다. 경로는 worktree 루트 기준이다. 시그니처 원문은 `.planning/epics/toy-venture-go-r3/context/TASK-0a.md` 2절이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/ui/uxKeys.ts` | 수정 | r3 Key 상수 91개를 더한다. r2 74개와 `uxKey`·`byUxKey` 는 그대로 | read |
| `apps/holiday-planner-web/src/core/scheduleClassifier.ts` | 신규 | `DateKind`·`restCategories`·`gradeCount`·`isPartialGradeRow`·`DayInfo`·`ScheduleView`·`classifySchedule`·`kindOf`·`planInputOf`·`closureLines`·`partialLines`·`dataDateText`·`dataLoadDateParam`·`dateKindLabel`·`stripLabel` 스텁 | read |
| `apps/holiday-planner-web/src/core/scheduleClassifier.stub.test.ts` | 신규 | V5. 분류·목록·검증 스텁이 빈 값임을 확인 | read |
| `apps/holiday-planner-web/src/core/plannerCalendar.ts` | 수정 | `ScheduleRow` interface export 와 `PlannerCalendar.scheduleRows?` 선택 칸. `calendarFromJson` 본문은 그대로 | read |
| `apps/holiday-planner-web/src/core/calendarDate.ts` | 수정 | `formatKoreanDateLabel`·`formatKoreanMonth`(`''`)와 `monthsInPeriod`(`[]`) 추가 | read |
| `apps/holiday-planner-web/src/core/validation.ts` | 수정 | `ReportProblem` 타입과 `validateReport`(`[]`) 추가 | read |
| `apps/holiday-planner-web/src/api/plannerApi.ts` | 수정 | `ReportPayload` export 와 `submitReport(report: ReportPayload \| ReportReason)`. HTTP 구현은 A3 대로 두 갈래 | read |
| `apps/holiday-planner-web/src/ui/ReportScreen.test.tsx` | 수정 | 가짜 API 의 `submitReport` 가 합집합 인자를 받아도 `sent: ReportReason[]` 에 사유만 넣도록 좁힌다(컴파일 맞춤) | read |
| `apps/holiday-planner-web/src/analytics/events.ts` | 수정 | `scheduleReportSubmitEvent` 와 `PlanCalculatedParams` 새 칸 셋과 `ScheduleReportSubmitParams` | read |
| `apps/holiday-planner-web/src/ui/screens.tsx` | 수정 | `plan_calculated` 객체 리터럴에 새 칸 셋(`0`·`0`·`'unknown'`)과 `ReportCalendar` 스텁 export. 다른 화면 동작은 그대로 | read |
| `apps/holiday-planner-web/src/ui/ResultScreen.test.tsx` | 수정 | 224행 `toEqual` 기대 객체에 새 칸 셋을 더하고 테스트 이름의 「네 개만」을 「일곱 개만」으로 바꾼다(런타임 맞춤) | read |
| `apps/holiday-planner-web/src/ui/PlannerProvider.tsx` | 수정 | `PlanResult.view: ScheduleView` 추가. `calculate` 가 스텁 `classifySchedule` 결과를 `view` 에 둔다 | read |
| `apps/holiday-planner-web/src/build/guideData.ts` | 수정 | `GuideLines` export 와 `guideLines` 반환의 `partials: []`·`dataDate: null`. 기존 `closures`·`breaks` 계산은 그대로 | read |
| `apps/holiday-planner-web/src/build/guideData.test.ts` | 수정 | 243·255행 `toEqual` 기대 객체에 `partials: []` 와 `dataDate: null` 을 더한다(런타임 맞춤) | read |
| `lib/holiday_planner/server/sources.dart` | 수정 | `NeisScheduleRow` 신설과 `NeisSchedule.rows`(기본 `const []`). `fetchSchedule` 은 `rows` 를 채우지 않는다 | read |
| `lib/holiday_planner/core/planner_calendar.dart` | 수정 | `ScheduleRow`(toJson `{}`) 신설과 `PlannerCalendar.scheduleRows`(기본 `const []`). `toJson`·`fromJson` 은 그대로 | read |
| `test/holiday_planner/core/planner_calendar_stub_test.dart` | 신규 | V5 Dart. `PlannerCalendar(...).toJson()` 키가 셋 | read |
| `lib/holiday_planner/server/report_store.dart` | 신규 | `ScheduleReport`·`ReportStore`·`FirestoreReportStore`·`InMemoryReportStore` 스텁 | read |
| `lib/holiday_planner/server/api_handler.dart` | 수정 | `createApiHandler` 에 `ReportStore? reports` 선택 인자만 더한다. 라우팅과 본문은 그대로 | read |

**손대지 말 것**:

- `apps/holiday-planner-web/src/core/breakPlanner.ts`: `DayKind`·`dayKind`·`ClosureEntry`·`closureEntries` 를 지우지 않는다(TASK-2 가 지운다). `planBreak`·`breakHints` 시그니처도 그대로다.
- QA 소유 경로 `apps/holiday-planner-web/test/acceptance/**`·`apps/holiday-planner-web/e2e/**`·`test/acceptance/**`: 읽기만 한다(V6).
- `bin/holiday_planner_server.dart`와 시험 설정 파일(`vitest.config.ts` 등)과 `ultra.config.json`과 CI workflow.
- `HttpNeisSource.fetchSchedule` 몸통과 `calendarFromJson` 몸통과 `SchoolGuideView.tsx`와 `app/schools/[schoolCode]/page.tsx`와 Flutter 앱 `lib/holiday_planner/ui/`.
- 서버 응답의 지금 칸 셋(`scheduleEnd`·`schoolClosures`·`holidays`)과 `PlannerCalendar.toJson` 키. 새 칸을 싣지 않는다.

## 3. Commit 로드맵

batch 8개다. 순서는 의존을 따른다. 1은 어디든 올 수 있다. 3·4·5·6은 2 뒤에 온다. 8은 7 뒤에 온다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치는 batch 는 없다. 스텁이 판정을 구현하지 않기 때문이다. 그래서 새 시험은 V5 의 두 파일뿐이고 나머지는 기존 시험의 기대값 맞춤이다.

중간 확인은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only <시험 파일>` 이다. `~` 는 풀지 않는다. 커밋 전 마지막 한 번은 `--only` 없이 전체를 돌린다. 테스트 러너와 analyze 는 직접 부르지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | uxKeys r3 상수 91개 | `apps/holiday-planner-web/src/ui/uxKeys.ts` | V4 의 grep 두 줄(r3 91, r2 74). 시험 파일은 없다. 마지막 전체 게이트의 `typecheck`·`lint` |
| 2 | 웹 core 스텁과 V5 시험 | `apps/holiday-planner-web/src/core/scheduleClassifier.ts` `apps/holiday-planner-web/src/core/scheduleClassifier.stub.test.ts` `apps/holiday-planner-web/src/core/plannerCalendar.ts` `apps/holiday-planner-web/src/core/calendarDate.ts` `apps/holiday-planner-web/src/core/validation.ts` | `--only apps/holiday-planner-web/src/core/scheduleClassifier.stub.test.ts`. 회귀로 `plannerCalendar.test.ts`·`calendarDate.test.ts`·`validation.test.ts` 도 `--only` 로 돌린다 |
| 3 | submitReport 과도기 꼴 | `apps/holiday-planner-web/src/api/plannerApi.ts` `apps/holiday-planner-web/src/ui/ReportScreen.test.tsx` | `--only apps/holiday-planner-web/src/ui/ReportScreen.test.tsx` 와 `--only apps/holiday-planner-web/src/api/plannerApi.test.ts`. 이어서 전체 게이트의 `typecheck` 로 판정 요약 (1)을 확인 |
| 4 | 분석 이벤트와 신고 달력 스텁 | `apps/holiday-planner-web/src/analytics/events.ts` `apps/holiday-planner-web/src/ui/screens.tsx` `apps/holiday-planner-web/src/ui/ResultScreen.test.tsx` | `--only apps/holiday-planner-web/src/ui/ResultScreen.test.tsx` |
| 5 | PlanResult.view | `apps/holiday-planner-web/src/ui/PlannerProvider.tsx` | `--only apps/holiday-planner-web/src/ui/PlannerProvider.test.tsx` |
| 6 | guideLines 반환 꼴 | `apps/holiday-planner-web/src/build/guideData.ts` `apps/holiday-planner-web/src/build/guideData.test.ts` | `--only apps/holiday-planner-web/src/build/guideData.test.ts` |
| 7 | 서버 NEIS 행과 달력 스텁 | `lib/holiday_planner/server/sources.dart` `lib/holiday_planner/core/planner_calendar.dart` `test/holiday_planner/core/planner_calendar_stub_test.dart` | `--only test/holiday_planner/core/planner_calendar_stub_test.dart`. 회귀로 `test/holiday_planner/core/school_calendar_json_test.dart` 와 `test/holiday_planner/server/http_neis_source_test.dart` |
| 8 | ReportStore 스텁과 핸들러 인자 | `lib/holiday_planner/server/report_store.dart` `lib/holiday_planner/server/api_handler.dart` | `--only test/holiday_planner/server/api_handler_test.dart` 와 `--only test/holiday_planner/server/api_calendar_test.dart` |

### batch 별 구현 지시

batch 1. UXKEY 91개를 brief 표에서 그대로 옮긴다.

- 출처는 `.planning/epics/toy-venture-go-r3/brief.md` 5절 「UX 요지」 각 소절의 `UXKEY` 표다. 행 꼴은 `| uxkey:ux.toy_venture_go_r3.NN.name | 설명 |` 이다.
- 표 위치(brief 행 번호): 5.1 화면 01 은 179-195(17개) 5.2 화면 02 는 272-289(18개) 5.3 화면 03 은 345-357(13개) 5.4 화면 04 는 430-447(18개) 5.5 화면 05 는 484-489(6개) 5.6 화면 06 은 558-576(19개). 합계 91개다.
- 계획 단계에서 `^\| uxkey:ux\.toy_venture_go_r3\.[0-9]{2}\.[a-z_]+ \|` 로 brief 를 세어 91을 얻었다. 워커도 같은 패턴을 brief 에 Grep(count)해서 91인지 먼저 본다.
- 값은 표의 `uxkey:` 를 뗀 문자열 `ux.toy_venture_go_r3.NN.name` 이다.
- 이름 규칙은 `toyVentureGoR3` + 화면 번호 `NN` + 이름 부분의 각 낱말(`_` 로 가른 것) 첫 글자를 대문자로 이은 것이다. 예시:
  - `ux.toy_venture_go_r3.02.closure_item` → `toyVentureGoR302ClosureItem`
  - `ux.toy_venture_go_r3.01.school_search_input` → `toyVentureGoR301SchoolSearchInput`
  - `ux.toy_venture_go_r3.04.calendar_prev_button` → `toyVentureGoR304CalendarPrevButton`
- 화면 번호가 이름에 들어가므로 서로 다른 화면의 같은 요소 이름(`service_name`·`retry_button` 등)도 이름이 겹치지 않는다.
- 한 줄 꼴은 r2 줄과 같다. `export const <이름> = '<값>';` (작은따옴표 사용, 줄 끝 세미콜론). V4 정규식이 줄 맨 앞의 `export const toyVentureGoR3` 를 본다. 순서는 표 순서(01에서 06)다.
- 위치는 74행(마지막 r2 상수) 뒤 빈 줄 하나를 두고 `export function uxKey` 앞이다. r2 줄은 손대지 않는다.
- 이름이 겹치면 `typecheck` 가 중복 선언으로 막는다.

batch 2. 스텁 몸통은 task 2절 「스텁 규칙」 값이다.

- `scheduleClassifier.ts`는 시그니처를 context 2절 `scheduleClassifier.ts` 블록 그대로 옮긴다. 몸통은 아래와 같다.
  - `classifySchedule` → `{ period: null, days: [], closureDates: [], partialDates: [], dataLoadDate: null }`
  - `kindOf` → `null`
  - `planInputOf` → `{ today, scheduleEnd: null, holidays: [], schoolClosures: [] }`
  - `closureLines`·`partialLines` → `[]`
  - `dataDateText`·`dataLoadDateParam`·`dateKindLabel`·`stripLabel` → `''`
  - `gradeCount` → `0`
  - `isPartialGradeRow` → `false`
  - `restCategories: readonly string[] = ['휴업일', '공휴일']` 는 계약이라 실제 값이다.
  - 쓰는 import 만 가져온다. `@typescript-eslint/no-unused-vars` 는 미사용 import 를 오류로 본다. 매개변수는 `args: 'none'` 이라 안 써도 된다.
- `plannerCalendar.ts`는 `ScheduleRow` 를 context 2절 그대로 export 하고 `PlannerCalendar` 에 `scheduleRows?: ScheduleRow[]` 를 더한다. `calendarFromJson` 은 그대로 둔다. `plannerCalendar.test.ts:12` 의 `toEqual(valid)` 가 계속 맞는다.
- `calendarDate.ts`는 `formatKoreanDateLabel`·`formatKoreanMonth` 가 `''` 를 `monthsInPeriod` 가 `[]` 를 돌려준다. 기존 함수는 그대로다.
- `validation.ts`는 `export type ReportProblem = 'reason_missing' | 'date_missing'` 과 `validateReport(input)`(`[]` 반환)을 더한다. `ReportReason` 은 `import type ... from '../api/plannerApi'` 로 가져온다.
- `scheduleClassifier.stub.test.ts`(V5)는 세 가지를 단언한다.
  - `classifySchedule({ today: '2027-05-01', calendar: { scheduleEnd: '2027-05-09', schoolClosures: [], holidays: [] }, level: 'elementary' }).days` 가 `[]`
  - 위 결과를 넣은 `closureLines(...)` 가 `[]`
  - `validateReport({ reason: null, wrongDate: null })` 가 `[]`
  - 테스트 이름과 주석은 자연스러운 한국어로 쓰고 「구현 task 가 이 파일을 지운다」 한 줄을 적는다.

batch 3.

- `plannerApi.ts`는 `import type { DateKind } from '../core/scheduleClassifier'` 를 더하고 `export interface ReportPayload { reason: ReportReason; wrongDate: IsoDate | null; dateKind: DateKind | null }` 를 export 한다. `PlannerApi.submitReport(report: ReportPayload | ReportReason): Promise<void>` 로 바꾼다. HTTP 구현은 `(report) => post('/api/reports', { reason: typeof report === 'string' ? report : report.reason }, ignoreBody)` 다. 보내는 본문은 지금과 같다.
- `ReportScreen.test.tsx`는 32-34행 가짜 API 의 `sent.push(reason)` 를 `sent.push(typeof reason === 'string' ? reason : reason.reason)` 로 바꾼다. 다른 단언은 그대로다.

batch 4.

- `events.ts`는 `export const scheduleReportSubmitEvent = 'schedule_report_submit';` 을 더한다. `PlanCalculatedParams` 에 `closure_days: number; partial_grade_days: number; data_load_date: string;` 를 더하고 `ScheduleReportSubmitParams { wrong_date: IsoDate; date_kind: DateKind; region_code: string; data_load_date: string }` 를 export 한다. `IsoDate`·`DateKind` 는 `import type` 이다.
- `screens.tsx`는 438-443행 `params` 에 `closure_days: 0` `partial_grade_days: 0` `data_load_date: 'unknown'` 을 더한다. 문자열은 `dataLoadDateParam` 호출이 아니라 리터럴이다. 스텁은 `''` 를 돌려주어 task 2절의 `'unknown'` 과 달라진다. 파일 끝쪽에 `export function ReportCalendar(props: { period: { start: IsoDate; end: IsoDate } | null; selected: IsoDate | null; onSelect(date: IsoDate): void }): React.JSX.Element | null { return null; }` 를 둔다. `ReportScreen` 은 건드리지 않는다.
- `ResultScreen.test.tsx`는 220-230행 테스트의 기대 객체에 `closure_days: 0` `partial_grade_days: 0` `data_load_date: 'unknown'` 을 더한다. 제목의 「네 개만」은 「일곱 개만」으로 고친다. 이 값은 스텁 동작의 기록이고 TASK-3 이 실제 값으로 바꾼다.

batch 5.

- `PlannerProvider.tsx`는 `import { classifySchedule } from '../core/scheduleClassifier'` 와 `import type { ScheduleView } from '../core/scheduleClassifier'` 를 더한다. `PlanResult` 에 `view: ScheduleView` 를 더한다. `calculate` 는 `calendar` 를 받은 뒤 `const view = classifySchedule({ today, calendar, level: school.level })` 를 만들어 `setResult({ id, school, leaveDays, calendar, today, plan, view })` 로 넣는다. `planBreak` 호출 인자는 A2 대로 그대로 둔다.

batch 6.

- `guideData.ts`는 `export interface GuideLines { closures: string[]; partials: string[]; breaks: string[]; dataDate: IsoDate | null }` 를 더하고 `guideLines` 반환 타입을 `GuideLines` 로 바꾼다. 반환은 `{ closures, partials: [], breaks, dataDate: null }` 이다. `closureEntries` 기반 계산은 그대로다. `loadGuideData` 의 `scheduleRows` 0건 검사는 이 task 에서 넣지 않는다.
- `guideData.test.ts`는 243-246행과 255행 기대 객체에 `partials: []` 와 `dataDate: null` 을 더한다.

batch 7.

- `sources.dart`는 `NeisScheduleRow`(context 2절의 필드 다섯과 `required` 다섯인 `const` 생성자)를 더한다. `NeisSchedule` 생성자는 `const NeisSchedule({required this.closures, required this.lastDate, this.rows = const []})` 로 바꾸고 필드 `final List<NeisScheduleRow> rows;` 를 더한다. `HttpNeisSource.fetchSchedule` 은 `rows` 를 넘기지 않아 `rows` 는 늘 빈 목록이다.
- `planner_calendar.dart`는 `class ScheduleRow`(필드 다섯과 `const` 생성자)를 더한다. `toJson()` 은 `const <String, Object?>{}` 를 돌려준다. `factory ScheduleRow.fromJson(Map<String, Object?> json)` 은 날짜만 채운 빈 값 `ScheduleRow(date: CalendarDate(1970, 1, 1), category: null, eventName: null, grades: const [], loadedAt: null)` 을 돌려준다. `PlannerCalendar` 는 생성자에 `this.scheduleRows = const []` 와 필드 `final List<ScheduleRow> scheduleRows;` 만 더한다. `fromJson`·`toJson` 은 손대지 않는다.
- `planner_calendar_stub_test.dart`는 `PlannerCalendar(scheduleEnd: null, schoolClosures: {}, holidays: {}).toJson().keys` 가 `scheduleEnd`·`schoolClosures`·`holidays` 셋뿐임을 확인한다. `scheduleRows` 를 넣어 만든 달력도 키가 셋이다.

batch 8.

- `report_store.dart`는 `googleapis` 의 `FirestoreApi` import 에 `preregistration_store.dart` 1-3행과 같은 `// ignore: deprecated_member_use` 주석을 붙인다. 내용은 아래와 같다.
  - `ScheduleReport`는 필드 넷(`reason`·`wrongDate`·`dateKind`·`receivedOn`)이다.
  - `abstract interface class ReportStore`는 `add`·`count`·`deleteAll` 셋이다.
  - `FirestoreReportStore({required this.firestore, required this.projectId})`는 `add` 가 아무것도 안 하고 `count`·`deleteAll` 은 `0` 이다.
  - `InMemoryReportStore()`는 `List<Map<String, Object?>> get documents => const []` 이고 `add` 는 무동작이며 `count`·`deleteAll` 은 `0` 이다.
- `api_handler.dart`는 named 인자에 `ReportStore? reports` 를 더하고 `import 'report_store.dart';` 를 넣는다. `_dispatch` 에는 넘기지 않는다. 쓰지 않는 값을 전달하지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1-6 | static | 전체 게이트의 `npm --prefix apps/holiday-planner-web run typecheck`(CIC-0006)와 `npm --prefix apps/holiday-planner-web run lint`(CIC-0007)가 오류 0건. context 2절 TypeScript 공개 이름을 Grep 으로 하나씩 확인해 자가검증 기록에 옮긴다. 이름 목록은 `ScheduleRow` `PlannerCalendar` `DateKind` `restCategories` `gradeCount` `isPartialGradeRow` `DayInfo` `ScheduleView` `classifySchedule` `kindOf` `planInputOf` `closureLines` `partialLines` `dataDateText` `dataLoadDateParam` `dateKindLabel` `stripLabel` `formatKoreanDateLabel` `formatKoreanMonth` `monthsInPeriod` `ReportProblem` `validateReport` `ReportReason` `ReportPayload` `scheduleReportSubmitEvent` `PlanCalculatedParams` `ScheduleReportSubmitParams` `PlanResult` `ReportCalendar` `GuideLines` 와 uxKeys 91개 | `npm --prefix apps/holiday-planner-web run typecheck`(CIC-0006)와 `npm --prefix apps/holiday-planner-web run lint`(CIC-0007)가 오류 0건이다(static 층). `context/TASK-0a.md` 2절 6절 사본의 TypeScript 공개 이름이 모두 export 돼 있다. |
| V2 | 2-6 | unit | 전체 게이트의 `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`. batch 3 의 `ReportScreen.test.tsx` 와 batch 4·6 의 기대 객체 맞춤(`ResultScreen.test.tsx`·`guideData.test.ts`)이 green 이어야 한다 | `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이다(unit 층). |
| V3 | 7-8 | static | 전체 게이트의 `flutter analyze` 이슈 0건. `lib/holiday_planner/server/sources.dart`(`NeisScheduleRow`)와 `lib/holiday_planner/core/planner_calendar.dart`(`ScheduleRow`)와 `lib/holiday_planner/server/report_store.dart`(`ScheduleReport`·`ReportStore`·`FirestoreReportStore`·`InMemoryReportStore`)에 클래스가 있음을 Grep 으로 확인 | `flutter analyze`(CIC-0001)가 이슈 0건이고 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002)가 green 이다. `NeisScheduleRow`·`ScheduleRow`·`ScheduleReport`·`ReportStore`·`FirestoreReportStore`·`InMemoryReportStore` 가 6절 경로에 있다(static 층). |
| V3 | 7-8 | unit | 전체 게이트의 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` green. `reports` 없이 `createApiHandler` 를 부르는 기존 서버 시험과 `NeisSchedule(closures:, lastDate:)` 를 만드는 기존 시험이 컴파일돼 돈다 | `flutter analyze`(CIC-0001)가 이슈 0건이고 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002)가 green 이다. `NeisScheduleRow`·`ScheduleRow`·`ScheduleReport`·`ReportStore`·`FirestoreReportStore`·`InMemoryReportStore` 가 6절 경로에 있다(static 층). |
| V4 | 1 | static | `grep -cE "^export const toyVentureGoR3[0-9]{2}[A-Za-z]+ = 'ux\.toy_venture_go_r3\." apps/holiday-planner-web/src/ui/uxKeys.ts` 가 91. `grep -cE "^export const toyVentureGoR2[0-9]{2}[A-Za-z]+ = " apps/holiday-planner-web/src/ui/uxKeys.ts` 가 74. 값 대조는 brief 표 행 수(91)와 같은지 Grep(count)으로 본다 | `grep -cE "^export const toyVentureGoR3[0-9]{2}[A-Za-z]+ = 'ux\.toy_venture_go_r3\." apps/holiday-planner-web/src/ui/uxKeys.ts` 가 91 이고 `grep -cE "^export const toyVentureGoR2[0-9]{2}[A-Za-z]+ = " apps/holiday-planner-web/src/ui/uxKeys.ts` 가 74 다. r3 값은 brief 5절 「UX 요지」 표의 UXKEY 에서 `uxkey:` 를 뗀 문자열이고 이름은 `ux.toy_venture_go_r3.02.closure_item` → `toyVentureGoR302ClosureItem` 규칙이다(static 층). |
| V5 | 2 | unit | `apps/holiday-planner-web/src/core/scheduleClassifier.stub.test.ts` 한 파일. `classifySchedule(...).days` 가 `[]` 이고 `closureLines(...)` 가 `[]` 이고 `validateReport({ reason: null, wrongDate: null })` 가 `[]`. `--only` 로 단독 green 을 확인 | 스텁이 동작을 구현하지 않는다. 새 단위 시험 `apps/holiday-planner-web/src/core/scheduleClassifier.stub.test.ts` 하나가 `classifySchedule(...)` 의 `days` 가 `[]`, `closureLines(...)` 가 `[]`, `validateReport({ reason: null, wrongDate: null })` 가 `[]` 임을 확인하고 green 이다(TASK-2 가 이 파일을 지운다). Dart 쪽은 `PlannerCalendar(...).toJson()` 의 키가 지금처럼 셋이다(unit 층). |
| V5 | 7 | unit | `test/holiday_planner/core/planner_calendar_stub_test.dart`. `PlannerCalendar(...).toJson()` 키가 `scheduleEnd`·`schoolClosures`·`holidays` 셋. `--only` 로 단독 green 을 확인 | 스텁이 동작을 구현하지 않는다. 새 단위 시험 `apps/holiday-planner-web/src/core/scheduleClassifier.stub.test.ts` 하나가 `classifySchedule(...)` 의 `days` 가 `[]`, `closureLines(...)` 가 `[]`, `validateReport({ reason: null, wrongDate: null })` 가 `[]` 임을 확인하고 green 이다(TASK-2 가 이 파일을 지운다). Dart 쪽은 `PlannerCalendar(...).toJson()` 의 키가 지금처럼 셋이다(unit 층). |
| V6 | 1-8 | static | `git diff --name-only epic/toy-venture-go-r3 -- apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e test/acceptance` 가 빈 출력. 마지막 batch 커밋 뒤에 돌린다 | QA 소유 시험을 고치지 않았다. `git diff --name-only epic/toy-venture-go-r3 -- apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e test/acceptance` 가 빈 출력이다. |

게이트 한 줄은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 이다(`~` 는 풀지 않는다). V1·V2·V3 는 이 한 줄이 gates 여섯 개를 차례로 돌려 받는다. V4 grep 과 V6 git diff 는 위 원문 명령을 그대로 돌린다. 허용 목록 밖이라 거부되면 Grep(count)으로 같은 숫자를 세어 대신하고 그 사실을 자가검증 기록에 남긴다.

## 5. 리스크·트레이드오프

- 리스크 1(핵심): 합집합 `submitReport` 가 QA 파일 `apps/holiday-planner-web/test/acceptance/acceptanceHelpers.tsx:99-101` 에서 `push(reason)` 타입 오류를 낸다고 읽었다. 같은 블록의 `partial.submitReport(reason)` 는 합집합 인자라 통과한다. `FakeApiCalls.submitReport` 는 `ReportReason[]` 이다. tsconfig `include` 에 `test` 가 있어 `tsc --noEmit` 이 이 파일을 본다. 대응은 batch 3 직후 `typecheck` 확인이다. 이 줄만 red 이면 미결 사안 표대로 멈춘다. 다른 오류가 함께 나오면 이 task 안에서 고친다.
- 리스크 2: `PlanResult.view` 가 필수 칸이라 `PlanResult` 를 직접 만드는 코드가 있으면 컴파일이 깨진다. Grep 으로 확인한 결과 객체를 만드는 곳은 `PlannerProvider.calculate` 하나다. `screens.tsx`(29·376행)는 타입만 참조하고 시험 파일에는 만드는 곳이 없다.
- 리스크 3(공용 심볼 fan-in): graphify skip 사유는 worktree 에 `graphify-out/graph.json` 이 없다는 것이다(`graphify explain` 이 파일 없음 오류). 대신 Grep 으로 호출자를 셌다.
  - `PlannerApi.submitReport`는 호출이 `screens.tsx:690` 하나다. 가짜 구현은 단위 시험 9곳(`PlannerProvider`·`SchoolSearchScreen`·`ResultScreen` 2곳·`AboutScreen`·`AlertPanel`·`ReportScreen`·`MemoryPlannerApp`·`ConsentBanner` 시험)과 QA 파일 2곳(`acceptanceHelpers.tsx`·`requestStates.test.tsx`)이다. 인자를 받지 않는 `async () => {}` 는 영향이 없다. 인자를 쓰는 곳은 `ReportScreen.test.tsx` 와 `acceptanceHelpers.tsx` 둘이다. 호출자 5곳을 넘지만 변경이 타입 확장이라 batch 분할 대신 합집합 꼴을 쓴다.
  - `guideLines`는 호출이 `app/schools/[schoolCode]/page.tsx:38` 하나다. 시험은 단위 2곳과 QA 1곳이다. `SchoolGuideView` 의 `lines` prop 은 `{closures, breaks}` 라 확장된 `GuideLines` 를 구조적으로 받는다.
  - `createApiHandler`는 호출 시험이 단위 4곳과 인수 2곳이다. 새 인자가 선택이라 모두 컴파일된다.
- 리스크 4: 스텁 값(`'unknown'`·`partials: []`)을 단언하는 시험이 남는다. 대응은 시험 이름이나 주석에 스텁 값임을 적는 것이다. TASK-3·TASK-5 가 실제 값으로 바꾼다.
- 리스크 5: 사용처 없는 r3 상수 91개가 `lint` 를 깨는지는 batch 1 직후 확인한다. export 된 상수라 미사용 규칙에 걸리지 않을 것으로 본다.
- 트레이드오프: 단위 시험 맞춤을 task 의 「컴파일 맞춤」보다 넓게 읽어 세 곳의 기대 객체까지 고친다(판정 요약 (2)). 고치지 않으면 V2 가 red 가 된다.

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
| 1 | V4 충족 · static `grep -cE "^export const toyVentureGoR3..."` = 91, `grep -cE "^export const toyVentureGoR2..."` = 74, brief 표 Grep(count) 91 과 같다 / V1 충족 · static 전체 게이트 `typecheck`·`lint` ok(`GATE_VERIFY_RESULT=green checks=6 sha=5567537`) / V6 충족 · static `git diff --name-only origin/epic/toy-venture-go-r3 -- apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e test/acceptance` 빈 출력 | skip: 새 export 상수만 더했고 지운 것·바꾼 것이 없어 호출자가 없다. worktree 에서 graphify MCP 도 막힌다 | 해당 없음 — 시험 파일이 없다. 이름이 겹치면 typecheck 가 막는데 typecheck 가 green 이다 | - 테스트: 미작성 — 상수 선언만 더했고 결함 종류 다섯에 해당하는 판정이 없다. V4 grep 이 개수를 확인한다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V5 충족 · unit apps/holiday-planner-web/src/core/scheduleClassifier.stub.test.ts `--only` green / V2 충족 · unit 회귀 `plannerCalendar.test.ts`·`calendarDate.test.ts`·`validation.test.ts` `--only` green, 전체 게이트 vitest(`--exclude '**/acceptance/**'`) ok / V1 충족 · static 전체 게이트 `typecheck`·`lint` ok, 공개 이름 Grep: `scheduleClassifier.ts` 15개(`DateKind`~`stripLabel`), `ScheduleRow`·`PlannerCalendar`(plannerCalendar.ts), `formatKoreanDateLabel`·`formatKoreanMonth`·`monthsInPeriod`(calendarDate.ts), `ReportProblem`·`validateReport`(validation.ts) 모두 export | skip: worktree 에서 graphify MCP 가 막힌다. 새 심볼만 더했고 `PlannerCalendar.scheduleRows` 는 선택 칸이라 기존 호출이 그대로 컴파일된다(typecheck green) | `classifySchedule` 이 `days` 에 `eventName: 'REVERT_PROBE'` 원소 하나를 넣게 Edit → `--only` red(`Tests 1 failed \| 2 passed`, `GATE_PARTIAL_RESULT=red`). 판별자 `Grep -c REVERT_PROBE scheduleClassifier.ts` = 1(임시 변경 중) → 0(Edit 로 복구 뒤). 복구 뒤 `git diff --stat` 에 batch 1·2 변경과 이 batch 앞부터 있던 `analysis_options.yaml` 만 남음 | - 테스트: apps/holiday-planner-web/src/core/scheduleClassifier.stub.test.ts ← V5 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음 (「계산 기간이 있는 달력을 분류해도 날짜 목록이 비어 있다」, 「분류 결과로 휴업일 줄을 만들면 빈 목록이 나온다」, 「사유와 날짜가 모두 없는 신고를 검사해도 문제 목록이 비어 있다」)<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V5·null 빈값 대응. 함수가 서로 달라 한 함수만 몸통을 채우는 변이는 그 케이스만 잡는다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · unit apps/holiday-planner-web/src/ui/ReportScreen.test.tsx·apps/holiday-planner-web/src/api/plannerApi.test.ts `--only` green, 전체 게이트 vitest ok / V1 충족 · static 전체 게이트 `typecheck`·`lint` ok(B안 적용 뒤). `ReportReason`·`ReportPayload` export Grep 확인 | skip: worktree 에서 graphify MCP 가 막힌다. 계획 리스크 3의 Grep 집계로 대신한다. 호출은 `screens.tsx` 하나, 가짜 구현은 단위 시험 9곳과 QA 2곳이다. 매개변수 타입만 `any` 별칭으로 넓혀 호출자 수정이 필요 없다(별칭 위 주석에 적음) | 해당 없음 — 새 시험을 쓰지 않았다(기존 가짜 API 의 컴파일 맞춤) | - 테스트: 미작성 — 보내는 본문은 지금과 같고 결함 종류 다섯에 해당하는 판정을 새로 쓰지 않았다. `ReportScreen.test.tsx` 의 가짜 API 를 합집합 인자로 받도록 컴파일 맞춤만 했다<br>- submitReport 꼴: 계획대로 합집합을 먼저 두고 전체 게이트를 돌렸다. typecheck red 한 줄 `test/acceptance/acceptanceHelpers.tsx(100,31): error TS2345: Argument of type 'ReportReason \| ReportPayload' is not assignable to parameter of type 'ReportReason'.` 다른 오류는 없었다. 메인 지시대로 B안(`export type ReportArg = any` 와 eslint-disable 주석)으로 바꿨고 다시 돌린 전체 게이트가 green 이다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · unit apps/holiday-planner-web/src/ui/ResultScreen.test.tsx `--only` green, 전체 게이트 vitest ok / V1 충족 · static 전체 게이트 `typecheck`·`lint` ok, `scheduleReportSubmitEvent`·`PlanCalculatedParams`·`ScheduleReportSubmitParams`(events.ts)·`ReportCalendar`(screens.tsx) export Grep 확인 | skip: worktree 에서 graphify MCP 가 막힌다. `PlanCalculatedParams` 에 필수 칸 셋을 더했고 그 꼴로 객체를 만드는 곳은 `screens.tsx` 하나라 같은 batch 에서 고쳤다(typecheck green) | 해당 없음 — 새 시험을 쓰지 않았다(기대 객체 맞춤) | - 테스트: 미작성 — 스텁 리터럴 `0`·`0`·`'unknown'` 을 더했을 뿐 판정을 새로 쓰지 않았다. `ResultScreen.test.tsx` 기대 객체에 새 칸 셋을 더하는 런타임 맞춤만 했다<br>- 테스트 이름: 제목 1개 고침 「…가장 긴 연휴 일수 네 개만 싣는다」 → 「…가장 긴 연휴 일수에 새 칸 셋을 더한 일곱 개만 싣는다」<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족 · unit apps/holiday-planner-web/src/ui/PlannerProvider.test.tsx `--only` green, 전체 게이트 vitest ok / V1 충족 · static 전체 게이트 `typecheck` ok, `PlanResult` export Grep 확인 | skip: worktree 에서 graphify MCP 가 막힌다. `PlanResult` 에 필수 칸 `view` 를 더했고 객체를 만드는 곳은 `PlannerProvider.calculate` 하나다(typecheck green) | 해당 없음 — 새 시험을 쓰지 않았다 | - 테스트: 미작성 — 스텁 `classifySchedule` 결과를 담기만 하고 `planBreak` 입력은 그대로라 판정이 바뀌지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 충족 · unit apps/holiday-planner-web/src/build/guideData.test.ts `--only` green, 전체 게이트 vitest ok / V1 충족 · static 전체 게이트 `typecheck`·`lint` ok, `GuideLines` export Grep 확인 | skip: worktree 에서 graphify MCP 가 막힌다. `guideLines` 반환에 칸 둘을 더했고 호출은 `page.tsx` 하나다. `SchoolGuideView` 의 `lines` prop 이 넓어진 꼴을 그대로 받는다(typecheck green) | 해당 없음 — 새 시험을 쓰지 않았다(기대 객체 맞춤) | - 테스트: 미작성 — 스텁 값 `partials: []`·`dataDate: null` 만 더했다. `guideData.test.ts` 두 기대 객체에 새 칸을 더하는 런타임 맞춤만 했다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V3 충족 · static 전체 게이트 `flutter analyze` 이슈 0건, `NeisScheduleRow`(sources.dart)·`ScheduleRow`(planner_calendar.dart) 클래스 Grep 확인 / V3 충족 · unit 전체 게이트 `flutter test --exclude-tags acceptance` green(tests_run=251), `NeisSchedule(closures:, lastDate:)` 를 만드는 기존 시험이 컴파일돼 돈다 / V5(Dart) 충족 · unit test/holiday_planner/core/planner_calendar_stub_test.dart `--only` green / V6 충족 · static `git diff --name-only epic/toy-venture-go-r3 -- apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e test/acceptance` 빈 출력 | skip: worktree 에서 graphify MCP 가 막혀 호출하지 못했다. 바뀐 공용 심볼은 `NeisSchedule` 생성자(선택 인자 `rows` 추가)와 `PlannerCalendar` 생성자(선택 인자 `scheduleRows` 추가)다. 선택 인자라 기존 호출은 그대로 컴파일되고 전체 게이트가 이를 확인했다 | `toJson` 에 `scheduleRows` 키를 임시로 넣어 `--only` 를 돌림 → red(시험 둘 다 실패, `GATE_PARTIAL_RESULT=red`). 판별자 `Grep -c scheduleRows planner_calendar.dart` = 4(임시 변경 중) → 3(복구 뒤). 복구 뒤 `git diff --stat` 에 시험·소스 변경만 남음 | - 테스트: test/holiday_planner/core/planner_calendar_stub_test.dart ← V5 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음 (「학사일정 행 없이 만든 달력을 JSON 으로 내면 지난 반복의 키 셋만 나온다」, 「학사일정 행을 넣어 만든 달력을 JSON 으로 내도 지난 반복의 키 셋만 나온다」)<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V5·결함 종류 대응. 전제가 다르다(행 없음과 행 있음). `scheduleRows` 가 비어 있지 않을 때만 키를 싣는 변이는 둘째만 잡는다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V3 충족 · static 전체 게이트 `flutter analyze` 이슈 0건, `ScheduleReport`·`ReportStore`·`FirestoreReportStore`·`InMemoryReportStore`(report_store.dart) Grep 확인 / V3 충족 · unit 전체 게이트 `flutter test --exclude-tags acceptance` green, `reports` 없이 `createApiHandler` 를 부르는 기존 서버 시험이 컴파일돼 돈다 / V6 충족 · static batch 7 과 같은 빈 출력 | skip: worktree 에서 graphify MCP 가 막혀 호출하지 못했다. 바뀐 공용 심볼은 `createApiHandler` 의 선택 인자 `ReportStore? reports` 추가 하나다. 기존 호출은 그대로 컴파일되고 전체 게이트가 확인했다. 호출 수는 세지 못했다 | 해당 없음 — 새 시험을 쓰지 않았다 | - 테스트: 미작성 — 스텁이라 판정을 새로 쓰거나 고치지 않는다(결함 종류 다섯 해당 없음). 기존 `api_handler_test.dart`·`api_calendar_test.dart` 가 선택 인자 추가에 컴파일·동작 회귀를 막는다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`(task N절). 이 task 는 스텁이라 스택 문서에서 따로 가져온 규칙은 없다.
- 이 문서를 쓰며 읽은 입력은 task 파일과 `context/TASK-0a.md` 와 brief 의 UXKEY 표 여섯 소절(5.1-5.6)이다. 다른 TASK 파일과 INDEX 는 읽지 않았다.
- V6 의 기준 ref `epic/toy-venture-go-r3` 는 로컬 브랜치로 존재한다(`git rev-parse --verify` 로 확인). 게이트 래퍼의 `--base` 는 `origin/epic/toy-venture-go-r3` 다.
- 스텁 시험 두 개는 몸통을 구현하는 task 가 지운다. Dart 쪽은 `toJson` 에 `scheduleRows` 를 싣는 task 가 지운다. task V5 는 웹 쪽만 TASK-2 로 못박았다.
- r2 인수 시험 중 런타임 red 후보(QA 몫이라 이 task 는 고치지 않는다)는 `apps/holiday-planner-web/test/acceptance/guideLines.test.ts:33,37` 이다. `guideLines` 에 새 칸 둘이 생기기 때문이다.
