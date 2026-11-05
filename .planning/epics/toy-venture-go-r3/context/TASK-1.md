---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-1
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-1.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-1 맥락: 서버 scheduleRows 와 POST /api/reports

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 task 가 따르는 TC 원문과 ADR 해당 절의 사본이다. ADR-0007 2절 전문과 6절 전문은 `context/TASK-0a.md` 에 있다.

- 원본 1: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`
- 원본 2: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`

## 1. ADR-0007 2절 부연 2·3·10 (원문 발췌)

2. 서버 응답(REQ-toy-venture-go-r3-009). `lib/holiday_planner/server/sources.dart` 의 NEIS 학사일정 읽기가 행마다 `AA_YMD`·`SBTR_DD_SC_NM`·`EVENT_NM`·`ONE_GRADE_EVENT_YN`~`SIX_GRADE_EVENT_YN`·`LOAD_DTM` 을 `NeisScheduleRow` 로 남긴다. `POST /api/calendar` 응답 JSON 에 `scheduleRows` 배열을 더한다. 행 하나는 `{"date": "YYYY-MM-DD", "category": <SBTR_DD_SC_NM>, "eventName": <EVENT_NM>, "grades": [<ONE..SIX_GRADE_EVENT_YN> 여섯 칸], "loadedAt": <LOAD_DTM>}` 다. `date` 만 `AA_YMD` 를 지난 반복과 같은 ISO 꼴로 바꾼다. 나머지 넷은 NEIS 문자열 그대로이고 NEIS 가 칸을 주지 않으면 `null` 이다. 받은 행은 계산 기간 판정과 상관없이 받은 그대로 모두 싣는다(같은 날짜 여러 행 포함, NEIS 응답 순서). 지난 반복 칸 `scheduleEnd`·`schoolClosures`·`holidays` 는 이름·뜻·값을 그대로 둔다(AC-toy-venture-go-r3-016). 옛 클라이언트와 옛 시험이 그대로 돈다.
3. 응답 칸 추가의 시험 영향(design-engineer-03). 새 칸은 Dart·TypeScript 모두 선택 칸이다. Dart `PlannerCalendar` 생성자는 `scheduleRows` 를 기본값 `const []` 인 이름 인자로 받고 `fromJson` 은 칸이 없으면 빈 목록이다. TypeScript `PlannerCalendar.scheduleRows` 는 `?` 칸이다. 지난 반복 시험의 `PlannerCalendar` 고정 값(`cal006` 등)과 그것을 쓰는 타입 검사(CIC-0006)는 고치지 않아도 컴파일된다. 서버 응답 본문 전체를 같음으로 견주는 지난 시험(`test/holiday_planner/` 의 `/api/calendar` 처리기 시험, toy-venture-go 의 서버 인수 시험)은 이번 반복 서버 task 가 같은 PR 에서 기대값에 `scheduleRows` 를 더한다. 칸 하나 때문에 그 TC 들이 빨개지는 일을 서버 task 범위 안에서 닫는다.
10. 오류 신고(REQ-toy-venture-go-r3-005·006·013). (서버 부분) 접수 경로는 ADR-0005 2절 부연 13 이 정한 `POST /api/reports` 다. … 이번 반복은 서버를 어차피 고치므로 서버 task 가 이 경로를 갖춘다. 경로가 이미 있으면 새 두 칸을 받게 넓히고 없으면 만든다. 서버는 본문을 검사해(사유 셋 가운데 하나, 날짜는 ISO 꼴이거나 null, 종류는 넷 가운데 하나이거나 null) 맞으면 Firestore 컬렉션 `schedule_reports` 에 `reason`·`wrong_date`·`date_kind`·`received_on`(서버의 Asia/Seoul 날짜) 넷만 둔 문서 하나를 더하고 `201 {}` 를 준다. 아니면 `400 {"error": "bad_request"}` 다. 학교 코드·이름·이메일·IP 는 받지도 저장하지도 않고 `ServerLogger` 는 지금처럼 경로 틀·상태·시간만 적는다. 같은 Firestore 프로젝트라 새 연동·비용이 없다. N절 상류 확인 요청 첫 줄이 이 결정을 확인받는다.

(이 계획의 주: 지금 Source 의 `api_handler.dart` 에는 `/api/reports` 가 없다. 이 task 가 만든다.)

## 2. ADR-0007 6절 서버 시그니처 (원문 발췌)

```text
lib/holiday_planner/server/sources.dart                         // 서버(Dart). 바뀜
  class NeisScheduleRow
    const NeisScheduleRow({required this.date, required this.category, required this.eventName,
                           required this.grades, required this.loadedAt})
    final CalendarDate date          // AA_YMD
    final String? category           // SBTR_DD_SC_NM 그대로
    final String? eventName          // EVENT_NM 그대로
    final List<String?> grades       // ONE_GRADE_EVENT_YN..SIX_GRADE_EVENT_YN 그대로, 늘 여섯 칸
    final String? loadedAt           // LOAD_DTM 그대로
  class NeisSchedule
    const NeisSchedule({required this.closures, required this.lastDate, this.rows = const []})
    final Set<CalendarDate> closures; final CalendarDate? lastDate
    final List<NeisScheduleRow> rows // 받은 행 전부, NEIS 응답 순서

lib/holiday_planner/core/planner_calendar.dart                  // 바뀜
  class ScheduleRow                 // JSON {"date","category","eventName","grades","loadedAt"}
    const ScheduleRow({required this.date, required this.category, required this.eventName,
                       required this.grades, required this.loadedAt})
    final CalendarDate date; final String? category; final String? eventName
    final List<String?> grades; final String? loadedAt
    Map<String, Object?> toJson(); factory ScheduleRow.fromJson(Map<String, Object?> json)
  class PlannerCalendar
    const PlannerCalendar({required this.scheduleEnd, required this.schoolClosures, required this.holidays,
                           this.scheduleRows = const []})
    final List<ScheduleRow> scheduleRows
    // toJson 은 지난 세 칸에 "scheduleRows" 를 더한다. fromJson 은 칸이 없으면 빈 목록

lib/holiday_planner/server/report_store.dart                    // 새 파일
  class ScheduleReport
    const ScheduleReport({required this.reason, required this.wrongDate, required this.dateKind,
                          required this.receivedOn})
    final String reason              // 'wrong_schedule' | 'not_fit' | 'other'
    final CalendarDate? wrongDate
    final String? dateKind           // 'holiday' | 'closure' | 'partial_grade' | 'workday'
    final CalendarDate receivedOn
  abstract interface class ReportStore
    Future<void> add(ScheduleReport report)   // 필드 넷(reason·wrong_date·date_kind·received_on)인 문서 하나
    Future<int> count()
    Future<int> deleteAll()
  class FirestoreReportStore implements ReportStore
    FirestoreReportStore({required FirestoreApi firestore, required String projectId})  // 컬렉션 'schedule_reports'
  class InMemoryReportStore implements ReportStore
    InMemoryReportStore()
    List<Map<String, Object?>> get documents

lib/holiday_planner/server/api_handler.dart                     // 바뀜
  Handler createApiHandler({required NeisSource neis, required HolidaySource holidays,
                            required PreregistrationStore preregistrations, required ReportStore reports,
                            required ServerLogger logger, required Uri siteBaseUrl, CalendarDate Function()? today})
  //   POST /api/calendar  → 200 PlannerCalendar.toJson(scheduleRows 포함). 나머지 칸·상태 코드는 지난 반복 그대로
  //   POST /api/reports   {"reason", "wrong_date": "YYYY-MM-DD"|null, "date_kind": String|null}
  //                       → 201 {} | 400 {"error": "bad_request"}. 2절 부연 10
  //   나머지 경로는 ADR-0004 6절 그대로. 로그는 logger.request 만

bin/holiday_planner_server.dart                                 // ReportStore 를 FirestoreReportStore 로 넣는다. 환경 변수는 그대로
```

## 3. ADR-0007 7절 서버 체크 (원문 발췌)

| 체크 | job | 명령 | 필수 여부 | 이번 에픽에서 돌리는 것 |
|---|---|---|---|---|
| CIC-0001 analyze(ADR-0002) | .github/workflows/ci.yml#analyze | flutter analyze | 필수 | 서버 `NeisScheduleRow`·`ScheduleRow`·`report_store.dart`·`createApiHandler`·`bin/holiday_planner_server.dart` 의 정적 분석과 컴파일 오류 |
| CIC-0002 test(ADR-0002) | .github/workflows/ci.yml#test | flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json | 필수 | 서버 단위 시험(`scheduleRows` 직렬화, `/api/reports` 본문 검사, `InMemoryReportStore`), 기대값에 `scheduleRows` 를 더한 지난 반복 서버 처리기 시험(2절 부연 3) |
| CIC-0003 acceptance(ADR-0002) | .github/workflows/ci.yml#acceptance | flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json | 비필수 | 서버 인수 시험(AC-toy-venture-go-r3-016 과 `POST /api/reports` 접수). 자리는 `test/acceptance/toy_venture_go_r3/` 이고 `@Tags(['acceptance'])` 를 단다 |

## 4. 테스트 계획 공통 준비(integration, 서버) (원문)

- 가짜 `NeisSource` 는 시험 학교의 학사일정으로 `NeisSchedule(closures: {2027-05-03, 2027-05-04}, lastDate: 2027-05-09, rows: rowsA 의 NEIS 꼴)` 을 돌려준다. NEIS 꼴 행은 `NeisScheduleRow(date, category, eventName, grades, loadedAt)` 이고 값은 `rowsA` 와 같다(`date` 만 `CalendarDate`). 가짜 `HolidaySource` 는 2027-05-05 하나를 준다. `today` 는 `() => CalendarDate(2027, 5, 1)`.

`rowsA` 값은 `context/TASK-0d.md` 1절이다.

## 5. TC 원문

### TC-toy-venture-go-r3-016 서버 응답이 날짜 행마다 새 칸을 넘긴다
verifies: AC-toy-venture-go-r3-016; oracle: integration

- 게이트: CIC-0003, `test/acceptance/toy_venture_go_r3/calendar_rows_test.dart`(`@Tags(['acceptance'])`)
- 전제: 공통 준비(integration, 서버). `InMemoryReportStore()` 를 넣은 `createApiHandler`.
- 동작: 지난 반복과 같은 본문(시험 학교의 시도교육청 코드·학교 코드)으로 `POST /api/calendar` 를 부르고 응답 JSON 을 푼다. 함께 `PlannerCalendar.fromJson` 으로 되읽고, `scheduleRows` 칸을 뺀 JSON 도 `fromJson` 으로 읽는다.
- 관측 결과: 상태 200. 최상위 키에 `scheduleEnd`·`schoolClosures`·`holidays`·`scheduleRows` 가 모두 있고 `scheduleEnd` 가 `'2027-05-09'`, `schoolClosures` 가 `['2027-05-03', '2027-05-04']`, `holidays` 에 `'2027-05-05'` 가 있다(지난 반복 값 그대로). `scheduleRows` 길이가 9 이고 순서가 NEIS 행 순서다. `date` 가 `'2027-05-04'` 인 행이 정확히 `{ "date": "2027-05-04", "category": "휴업일", "eventName": "학년 체험학습 휴업", "grades": ["Y","Y","N","N","N","N"], "loadedAt": "20270428101500" }` 다. 빈 행(05-01)은 `category`·`eventName`·`loadedAt` 이 `null` 이고 `grades` 가 `null` 여섯 칸이다. 되읽은 `PlannerCalendar.scheduleRows[3].category` 가 `'휴업일'` 이고 칸 없는 JSON 을 읽은 `scheduleRows` 는 빈 목록이다.

### TC-toy-venture-go-r3-030 신고 접수 경로가 날짜와 종류를 받아 저장한다
verifies: AC-toy-venture-go-r3-010; oracle: integration

- 게이트: CIC-0003, `test/acceptance/toy_venture_go_r3/report_route_test.dart`(`@Tags(['acceptance'])`)
- 전제: 공통 준비(integration, 서버), `reports = InMemoryReportStore()`.
- 동작: `POST /api/reports` 를 (가) `{"reason":"wrong_schedule","wrong_date":"2027-05-04","date_kind":"partial_grade"}` (나) `{"reason":"not_fit","wrong_date":null,"date_kind":null}` (다) `{"reason":"wrong_schedule","wrong_date":"2027/05/04","date_kind":"partial_grade"}` (라) `{"reason":"wrong_schedule","wrong_date":"2027-05-04","date_kind":"weekend"}` (마) `{"reason":"bug","wrong_date":null,"date_kind":null}` 로 차례로 보낸다.
- 관측 결과: (가)·(나) 는 상태 201, 본문 `{}` 다. (다)·(라)·(마) 는 상태 400, 본문 `{"error":"bad_request"}` 다. `reports.documents` 가 2개이고 첫 문서가 정확히 `{ reason: 'wrong_schedule', wrong_date: '2027-05-04', date_kind: 'partial_grade', received_on: '2027-05-01' }`, 둘째가 `{ reason: 'not_fit', wrong_date: null, date_kind: null, received_on: '2027-05-01' }` 다. 두 문서의 키가 이 넷뿐이다.
