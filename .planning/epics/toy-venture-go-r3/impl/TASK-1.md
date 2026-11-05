<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-1
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 서버 — 학사일정 응답의 scheduleRows 와 신고 접수 경로 POST /api/reports

## 판정 요약

- 만드는 것: NEIS 학사일정 행을 값 그대로 `NeisScheduleRow` 로 남겨 `POST /api/calendar` 응답에 `scheduleRows` 로 싣는다. `POST /api/reports` 는 본문을 검사해 `schedule_reports` 에 네 칸짜리 문서 하나를 쌓는다. `createApiHandler` 의 `reports` 는 `required` 로 좁힌다.
- 지금 판정할 것:
  - 신고 본문 검사 세부 셋은 ADR 이 정하지 않아 이 계획이 기본값을 골랐다. (a) `wrong_date`·`date_kind` 키가 아예 없으면 null 로 본다. (b) 날짜 없이 종류만 오거나 종류 없이 날짜만 와도 받는다. (c) `2027-02-30` 처럼 꼴은 맞고 실재하지 않는 날짜는 400 이다. 원문 위치는 ADR-0007 2절 부연 10(`context/TASK-1.md` 1절)이다. 막고 싶으면 1절 A3 에서 바꾼다.
  - `ScheduleRow.fromJson` 은 `category`·`eventName`·`loadedAt` 키가 없으면 null 로 읽고 `grades` 길이는 검사하지 않는다. NEIS 가 칸 값을 문자열이 아닌 것으로 주면 조용히 null 로 바꾸지 않고 `UpstreamFailure`(502)로 끝낸다. ADR 이 정하지 않은 값이다(A4).
  - task 2절은 "`/api/calendar` 본문 전체를 같음으로 견주는 시험의 기대값에 `scheduleRows` 를 더한다" 고 했으나 그런 시험이 0건이다. 단위 시험(`test/holiday_planner/server/`)과 지난 반복 서버 인수 시험(`test/acceptance/toy_venture_go/`, QA 소유) 모두 `PlannerCalendar.fromJson` 으로 칸을 하나씩 단언하거나 `statusCode` 만 본다. 그래서 기대값을 갱신할 시험은 없다. 대신 `scheduleRows` 를 단언하는 새 시험을 더한다. 지난 반복 인수 시험은 고치지 않아도 green 이다(가짜 NEIS 가 `rows` 를 안 주면 응답에 `"scheduleRows":[]` 가 붙을 뿐).
  - 계획은 batch 5개다. 오케스트레이터가 2~3개를 예로 줬으나 한 batch 에 파일 5개 또는 200줄을 넘기지 않는 규칙(impl-plan 절차 3)에 따르면 `createApiHandler` 시그니처 변경(시험 4개 동시 수정)과 새 경로를 한 batch 로 못 묶는다.
- 남은 위험: 신고 접수 경로가 상류 확인 요청 첫 줄의 (가) 답을 전제한다(미결 표). 실제 Firestore 쓰기는 `MockClient` 로만 검증하며 실서비스에는 S6 배포 뒤에 닿는다. 작업 트리에 미커밋 변경 `analysis_options.yaml`(web/** 제외 1줄)이 이미 있어 V4 명령이 작업 트리를 비교하면 걸린다(미결 표).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 신고 접수 경로를 서버가 갖는다는 결정(ADR-0007 N절 상류 확인 요청 첫 줄)의 답이 (가) 인지 | 상류(Product ADR-0007 N절) | (가) 이면 그대로 진행한다. (나)·(다) 로 오면 이 task 를 다시 계획한다(task 3절, INDEX N절). 이 계획은 (가) 를 가정하고 쓴다 |
| 작업 트리의 미커밋 `analysis_options.yaml` 이 V4 쓰기 범위(`git diff --name-only epic/toy-venture-go-r3`)에 걸리는지 | 오케스트레이터 | 이 변경이 의도한 worktree 설정이면 V4 비교에서 제외한다. 아니면 첫 batch 전에 되돌린다. 워커는 이 파일을 stage 하지 않는다 |
| TC-016 본문(`context/TASK-1.md` 5절)은 빈 행의 `loadedAt` 을 null 로 적었으나 공통 준비(rowsA)·ADR 6절·인수 시험은 `'20270420090000'` (LOAD_DTM 그대로) | 상류 시험 계획 정정(QA 가 인수 시험에 정정 요청을 이미 주석으로 남김) | 구현은 ADR 대로 LOAD_DTM 을 그대로 싣는다. 이 task 안에서 풀 것은 없고 계획 정정만 기다린다 |

## 1. 가정·전제

- A1: 신고 접수 경로는 새 경로 `POST /api/reports` 다. 지금 `api_handler.dart` 에 이 경로가 없다(`_dispatch` 의 POST 분기는 search·lookup·calendar·preregistrations 넷). 경로가 이미 있으면 넓힌다는 ADR 부연 10 의 앞 갈래는 해당 없음.
- A2: TASK-0a 과도기 꼴과 이 task 가 닫는 차이는 아래 표에 적는다. 시그니처는 TASK-0a 가 이미 ADR 6절 꼴로 만들어 두었으므로 이번에는 몸통만 채운다.

  | 파일 | 지금(과도기) | 이 task 이후 |
  |---|---|---|
  | `core/planner_calendar.dart` | `ScheduleRow.fromJson` 은 1970-01-01 빈 값을 돌려주고 `toJson` 은 `{}`. `PlannerCalendar.fromJson` 은 `scheduleRows` 를 읽지 않으며 `toJson` 도 싣지 않는다 | 둘 다 5칸 JSON 왕복. `PlannerCalendar` 가 `scheduleRows` 를 싣고 읽는다 |
  | `server/sources.dart` | `NeisScheduleRow`·`NeisSchedule.rows` 는 선언만 있고 `fetchSchedule` 이 `rows` 를 안 채운다 | 받은 행 전부를 NEIS 응답 순서로 `rows` 에 채운다. `closures`·`lastDate` 계산은 그대로 |
  | `server/report_store.dart` | `FirestoreReportStore`·`InMemoryReportStore` 가 빈 스텁(`documents` 는 `const []`, `count`·`deleteAll` 은 0) | Firestore `schedule_reports` 에 넷 칸 문서를 쓰고 메모리 저장소가 문서를 모은다 |
  | `server/api_handler.dart` | `ReportStore? reports`(선택, 쓰이지 않음). `/api/reports` 경로 없음. `_calendarFor` 가 `scheduleRows` 를 안 채움 | `required ReportStore reports`. `/api/reports` 경로. 응답에 `scheduleRows` |
  | `bin/holiday_planner_server.dart` | `reports` 를 안 넘김 | `FirestoreReportStore` 를 넣는다 |

- A3: 신고 본문 검사는 ADR 부연 10 의 세 규칙(사유 셋 중 하나, 날짜는 ISO 꼴이거나 null, 종류는 넷 중 하나이거나 null)에 아래 세부를 더한다. 판정 요약의 (a)~(c) 와 같은 내용이다.
  - 사유: `wrong_schedule`·`not_fit`·`other` 중 하나인 문자열. 아니면 400.
  - `wrong_date`: 키 없음 또는 null 이면 null. 문자열이면 `CalendarDate.parse` 가 받는 꼴만 통과한다(실재하지 않는 날짜도 `FormatException` 이라 400). 문자열이 아닌 값은 400. 저장값은 `toIso()` 이고 입력과 같은 문자열이다.
  - `date_kind`: 키 없음 또는 null 이면 null. `holiday`·`closure`·`partial_grade`·`workday` 중 하나인 문자열만 통과한다. 아니면 400.
  - 날짜와 종류의 짝은 따지지 않는다. 사유 `wrong_schedule` 에 날짜가 없으면 거절하는 규칙(AC-012)은 브라우저 화면 몫이다. 서버 계약(TC-030 (나))에서도 날짜 없는 `not_fit` 만 보인다. 서버는 사유 값만 본다.
  - JSON 이 아니거나 객체가 아닌 본문은 `_readJsonObject` 가 이미 400 `bad_request` 로 바꾼다.
  - `received_on` 은 처리기가 쓰는 `today()`(기본 `_koreaToday` = UTC+9 날짜)의 ISO 문자열이다.
- A4: `ScheduleRow.fromJson` 과 NEIS 읽기의 관용도. `date` 는 문자열이어야 하며 `CalendarDate.parse` 를 거친다. `category`·`eventName`·`loadedAt` 은 키가 없거나 null 이면 null 이고 문자열이면 그대로이며 그 밖이면 `FormatException` 이다. `grades` 는 리스트여야 하고 항목은 문자열 또는 null 이다. 길이는 검사하지 않는다. NEIS 읽기 쪽은 칸이 없거나 null 이면 null 이고 문자열이면 그대로다(빈 문자열도 그대로). 문자열이 아니면 `UpstreamFailure` 다.
- A5: 응답에 싣는 행은 계산 기간 판정과 상관없이 NEIS 가 준 전부이고 순서도 NEIS 응답 순서다. 정렬·중복 제거·필터를 하지 않는다. NEIS 읽기는 지금처럼 첫 쪽(1000건)만 받는다(기존 동작이며 이 task 가 바꾸지 않는다).
- A6: Firestore 에서 null 칸은 `Value(nullValue: 'NULL_VALUE')` 로 쓴다(googleapis 17.0.0 `v1.dart` 의 `Value.nullValue` 확인). 문서 id 는 Firestore 가 정한다(`createDocument` 의 documentId 생략, `FirestorePreregistrationStore` 와 같다).
- A7: `ScheduleRow`·`PlannerCalendar`·`NeisScheduleRow` 클래스와 `InMemoryReportStore` 생성자 모양은 TASK-0a 가 정한 시그니처를 바꾸지 않는다. 인수 시험(`fakes.dart`)이 그 모양에 기대어 컴파일된다.
- A8: 새 화면 task 도 결함 수정 task 도 아니라 컨테이너 대안 표와 근본 원인 표는 두지 않는다.

기대하는 인수 시험(이미 epic root 에 있으며 QA 소유라 고치지 않는다):

- `test/acceptance/toy_venture_go_r3/calendar_rows_test.dart`(TC-016), `report_route_test.dart`(TC-030), 공용 가짜 `fakes.dart` 가 있다. 현재는 두 시험 모두 red 가 정상(스텁이라서)이며 이 task 가 green 으로 바꾼다.
- 시험이 호출하는 서버 API: `createApiHandler(neis:, holidays:, preregistrations:, reports: InMemoryReportStore(), logger:, siteBaseUrl:, today: () => 2027-05-01)`. `NeisSchedule(closures:, lastDate:, rows: rowsA)` 의 `rowsA` 는 `const NeisScheduleRow` 아홉 개다. `InMemoryReportStore()` 는 인자 없는 생성자이고 `documents` getter 는 `List<Map<String, Object?>>` 로 키 순서와 무관한 동등 비교를 받는다.
- TC-016 이 단언하는 모양: 응답 키 `scheduleEnd`('2027-05-09')·`schoolClosures`(['2027-05-03','2027-05-04'])·`holidays`·`scheduleRows`(길이 9, 날짜 순서). 05-04 행은 정확히 `{date, category:'휴업일', eventName:'학년 체험학습 휴업', grades:[Y,Y,N,N,N,N], loadedAt:'20270428101500'}` 다섯 키다. 빈 행(05-01)은 category·eventName 이 null 이고 grades 는 null 여섯 칸이며 loadedAt 은 `'20270420090000'` 이다. `PlannerCalendar.fromJson(json).scheduleRows` 길이는 9 이고 `[3].category` 는 '휴업일' 이다. `scheduleRows` 를 뺀 JSON 은 빈 목록이다.
- TC-030 이 단언하는 모양: 201 `'{}'` 두 번(가·나)과 400 `'{"error":"bad_request"}'` 세 번(날짜 꼴 `2027/05/04`, 종류 `weekend`, 사유 `bug`). `reports.documents` 길이는 2 이고 첫 문서는 `{reason:'wrong_schedule', wrong_date:'2027-05-04', date_kind:'partial_grade', received_on:'2027-05-01'}`, 둘째는 `{reason:'not_fit', wrong_date:null, date_kind:null, received_on:'2027-05-01'}` 이며 키는 넷뿐이다. 본문 문자열 비교라 `jsonEncode` 가 공백 없이 쓰는 지금 `_json`·`_error` 꼴을 유지해야 한다.

## 2. 영향 파일

모두 worktree 에서 존재를 확인했다(신규는 부모 디렉터리 존재 확인). qmd `codebase` 컬렉션 조회는 0건이라 Glob·Read 로 찾았다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/core/planner_calendar.dart` | 수정 | `ScheduleRow` toJson/fromJson 몸통과 `PlannerCalendar` 의 `scheduleRows` 직렬화·역직렬화(없으면 빈 목록) | read |
| `lib/holiday_planner/server/sources.dart` | 수정 | `HttpNeisSource.fetchSchedule` 이 행마다 9칸을 읽어 `NeisSchedule.rows` 를 채움 | read |
| `lib/holiday_planner/server/report_store.dart` | 수정 | `FirestoreReportStore`(schedule_reports, 넷 칸)와 `InMemoryReportStore` 몸통 | read |
| `lib/holiday_planner/server/api_handler.dart` | 수정 | `required ReportStore reports`, `POST /api/reports`, `_calendarFor` 의 `scheduleRows` | read |
| `bin/holiday_planner_server.dart` | 수정 | `FirestoreReportStore` 를 `reports` 로 넣고 `FirestoreApi` 한 개를 둘이 나눠 씀 | read |
| `test/holiday_planner/core/schedule_row_json_test.dart` | 신규 | `ScheduleRow` JSON 왕복과 null 칸, `PlannerCalendar` 의 `scheduleRows` 칸 | read |
| `test/holiday_planner/core/planner_calendar_stub_test.dart` | 삭제 | 파일 머리 주석이 "scheduleRows 를 JSON 에 싣는 task 가 이 파일을 지운다" 고 정함. 지난 세 키만 단언하는 두 시험이 `toJson` 변경으로 red 가 된다 | read |
| `test/holiday_planner/server/http_neis_source_test.dart` | 수정 | 9칸 매핑·누락 칸 null·전체 행·순서·타입 오류 시험 추가 | read |
| `test/holiday_planner/server/report_store_test.dart` | 신규 | 메모리 저장소 문서 모양과 Firestore 요청 본문·null 칸·쪽 나눔 count/deleteAll | read |
| `test/holiday_planner/server/api_calendar_test.dart` | 수정 | `createApiHandler` 에 `reports` 추가 후 `rows` 를 돌려주는 가짜와 `scheduleRows` 단언 시험 추가 | read |
| `test/holiday_planner/server/api_handler_test.dart` | 수정 | `createApiHandler` 에 `reports: InMemoryReportStore()` 추가 | read |
| `test/holiday_planner/server/api_privacy_test.dart` | 수정 | 같은 호출 3곳에 `reports` 추가(import 포함) | read |
| `test/holiday_planner/server/api_school_page_route_test.dart` | 수정 | 같은 호출 1곳에 `reports` 추가 | read |
| `test/holiday_planner/server/api_reports_test.dart` | 신규 | `/api/reports` 201·400 경우와 저장 문서 모양, 저장소 예외 500, 로그에 본문 문자열 없음 | read |

**손대지 말 것**:

- `scheduleEnd`·`schoolClosures`·`holidays` 칸 이름·뜻·값과 `_calendarFor` 의 휴업일 판정(`SBTR_DD_SC_NM == '휴업일'`)·`lastDate` 계산(AC-016).
- 검색·학교 조회·사전 등록·학교 색인 페이지 경로와 `preregistration_store.dart`, `purge_command.dart`, `server_logger.dart`(개인정보 규칙은 그대로 두며 로그는 `logger.request` 만 쓴다).
- `test/acceptance/**` 전부(QA 소유). 특히 지난 반복 `test/acceptance/toy_venture_go/` 와 이번 반복 `toy_venture_go_r3/` 의 시험·`fakes.dart`·`harness.dart`.
- 웹 앱 `apps/holiday-planner-web/`, Flutter 앱 화면, Dockerfile·배포, 쉬는 날 값 목록 상수(`restCategories`).
- 작업 트리의 미커밋 `analysis_options.yaml`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 학사일정 행 JSON 직렬화(ScheduleRow 와 PlannerCalendar.scheduleRows) | `lib/holiday_planner/core/planner_calendar.dart`, `test/holiday_planner/core/schedule_row_json_test.dart`(신규), `test/holiday_planner/core/planner_calendar_stub_test.dart`(삭제) | 새 시험 `schedule_row_json_test.dart`(null 빈값 결함 종류). `gate_verify.sh` green. 약 90줄 |
| 2 | NEIS 학사일정 읽기가 행을 값 그대로 남김 | `lib/holiday_planner/server/sources.dart`, `test/holiday_planner/server/http_neis_source_test.dart` | 새 시험을 같은 파일에 추가(null 빈값·판정 순서 결함 종류). `gate_verify.sh` green. 약 130줄 |
| 3 | 신고 저장소 구현과 서버 연결 | `lib/holiday_planner/server/report_store.dart`, `test/holiday_planner/server/report_store_test.dart`(신규), `bin/holiday_planner_server.dart` | 새 시험 `report_store_test.dart`(null 빈값). bin 은 `flutter analyze` 로 컴파일 확인. `gate_verify.sh` green. 약 170줄 |
| 4 | createApiHandler 의 reports 를 required 로 좁힘 | `lib/holiday_planner/server/api_handler.dart`, `test/holiday_planner/server/api_calendar_test.dart`, `test/holiday_planner/server/api_handler_test.dart`, `test/holiday_planner/server/api_privacy_test.dart`, `test/holiday_planner/server/api_school_page_route_test.dart` | 판정을 바꾸지 않는 시그니처·인자 변경이라 새 시험 없음. 기존 시험 전부 green 이 증거. `grep -n "required ReportStore reports" lib/holiday_planner/server/api_handler.dart` 1줄. `gate_verify.sh` green. 약 25줄 |
| 5 | scheduleRows 응답과 POST /api/reports 경로 | `lib/holiday_planner/server/api_handler.dart`, `test/holiday_planner/server/api_calendar_test.dart`, `test/holiday_planner/server/api_reports_test.dart`(신규) | 새 시험 `api_reports_test.dart`(경계값·null 빈값·판정 순서: 본문 검사)와 `api_calendar_test.dart` 의 `scheduleRows` 시험. 끝나면 `gate_verify.sh`(analyze + 단위 + 인수 TC-016·030 포함) green. 약 190줄 |

batch 별 구현 메모:

1. `ScheduleRow.toJson` 은 `{'date': date.toIso(), 'category': category, 'eventName': eventName, 'grades': grades, 'loadedAt': loadedAt}` 다섯 키다(null 도 키를 남긴다). `fromJson` 은 A4 대로 읽는다. `PlannerCalendar.toJson` 은 지난 세 칸 뒤에 `'scheduleRows': [for (final r in scheduleRows) r.toJson()]` 를 더한다. `fromJson` 은 키가 없거나 null 이면 `const []` 를 쓴다. 리스트가 아니거나 항목이 `Map<String, Object?>` 가 아니면 `FormatException` 이다.
2. `fetchSchedule` 의 기존 루프에서 `row['AA_YMD']`·`SBTR_DD_SC_NM` 처리와 `closures`·`lastDate` 갱신은 그대로 둔다. 같은 루프 안에서 `NeisScheduleRow` 를 만들어 리스트에 더하고 `NeisSchedule(closures:, lastDate:, rows:)` 로 돌려준다. 칸 읽기 보조 함수 하나(`Object?` 를 `String?` 로 바꾸며 문자열이 아니면 `UpstreamFailure`)와 학년 칸 키 여섯 개 상수(`ONE_GRADE_EVENT_YN`~`SIX_GRADE_EVENT_YN`)를 둔다.
3. `FirestoreReportStore`: `add` 는 `createDocument(Document(fields: {...}), 'projects/$projectId/databases/(default)/documents', 'schedule_reports')` 를 부른다. 필드 넷은 `reason`·`wrong_date`·`date_kind`·`received_on` 이고 null 은 `Value(nullValue: 'NULL_VALUE')` 다. `count`·`deleteAll` 은 `FirestorePreregistrationStore` 의 쪽 나눔 방식을 컬렉션 이름과 `mask_fieldPaths: ['reason']` 만 바꿔 따른다(공용화는 이번 범위 밖이라 복사). `InMemoryReportStore` 는 `_documents` 에 `{reason, wrong_date: wrongDate?.toIso(), date_kind, received_on: receivedOn.toIso()}` 를 더하고 `documents` 는 복사본을 돌려준다. `bin` 은 `final firestore = FirestoreApi(authClient);` 를 한 번 만들어 `FirestorePreregistrationStore`·`FirestoreReportStore` 가 같이 쓴다. 환경 변수와 `ServerConfig` 는 그대로다.
4. `reports` 를 `required ReportStore reports` 로 바꾸고(선택 `ReportStore?` 줄 삭제) `_dispatch` 에 `reports` 를 넘기는 자리만 둔다. 이 batch 에서는 경로 분기를 더하지 않는다. 시험 4개에는 `reports: InMemoryReportStore()` 와 `report_store.dart` import 한 줄만 더한다.
5. `_dispatch` 에 `isPost && path == 'api/reports'` 분기(route `/api/reports`)를 더한다. `_report` 함수가 A3 대로 검사한 뒤 `reports.add(ScheduleReport(...))` 를 부르고 `_json(201, <String, Object?>{})` 를 돌려준다. 검사 실패는 `throw const _BadRequest()` 로 기존 400 경로를 탄다. `_calendarFor` 는 `scheduleRows: [for (final r in schedule.rows) ScheduleRow(date: r.date, category: r.category, eventName: r.eventName, grades: r.grades, loadedAt: r.loadedAt)]` 를 더한다(`_schoolPage` 도 같은 함수를 쓰지만 `rows` 는 쓰지 않는다).

## 4. 검증 매핑

게이트 실행은 매번 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 하나로 한다. 테스트 러너·analyze 를 따로 부르지 않는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | integration | `test/acceptance/toy_venture_go_r3/calendar_rows_test.dart`(TC-016)·`report_route_test.dart`(TC-030)가 green. 게이트가 `--tags acceptance` 로 지난 반복 `test/acceptance/toy_venture_go/` 시험도 함께 돌려 모두 green | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`(CIC-0003, integration 층)에서 TC-toy-venture-go-r3-016·030 이 green 이고 `test/acceptance/toy_venture_go/` 의 지난 서버 인수 시험도 모두 green 이다. |
| V2 | 5 | static | `flutter analyze` 이슈 0건(batch 마다 게이트가 돌리며 마지막 batch 에서 최종 확인) | `flutter analyze`(CIC-0001)가 이슈 0건이고 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002, unit 층)이 green 이다. 2절의 새 단위 시험이 그 실행 목록에 있다. |
| V2 | 1 | unit | `schedule_row_json_test.dart`: 다섯 키 `toJson`, null 칸 보존(`category`·`eventName`·`loadedAt` null 과 `grades` null 여섯), `fromJson` 왕복 동등, `date` 꼴 오류와 `grades` 항목 타입 오류의 `FormatException`, `PlannerCalendar.toJson` 의 `scheduleRows` 키와 순서, 키 없음·null 이면 빈 목록 | `flutter analyze`(CIC-0001)가 이슈 0건이고 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002, unit 층)이 green 이다. 2절의 새 단위 시험이 그 실행 목록에 있다. |
| V2 | 2 | unit | `http_neis_source_test.dart`: 아홉 칸이 다 있는 행이 `NeisScheduleRow` 값 그대로(날짜만 `CalendarDate`). 칸이 없는 행은 세 문자열 null 과 `grades` null 여섯. 휴업일이 아닌 행·같은 날짜 두 행·날짜가 거꾸로 온 응답이 받은 순서 그대로 `rows` 에 남음(`closures`·`lastDate` 는 기존 값). `INFO-200` 은 `rows` 빈 목록. 칸 값이 숫자면 `UpstreamFailure` | `flutter analyze`(CIC-0001)가 이슈 0건이고 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002, unit 층)이 green 이다. 2절의 새 단위 시험이 그 실행 목록에 있다. |
| V2 | 3 | unit | `report_store_test.dart`: 메모리 저장소가 두 신고(둘째는 날짜·종류 null)를 넷 키 문서로 모으고 `count`·`deleteAll` 이 맞음. Firestore 쪽은 `MockClient` 로 요청 경로 `…/documents/schedule_reports` 와 본문 `fields` 키 넷, null 칸의 `nullValue`, 쪽 나눔 count·deleteAll 을 단언 | `flutter analyze`(CIC-0001)가 이슈 0건이고 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002, unit 층)이 green 이다. 2절의 새 단위 시험이 그 실행 목록에 있다. |
| V2 | 5 | unit | `api_reports_test.dart`: 유효 본문 201 `{}` 와 저장 문서 모양·`received_on`. 400 경우(날짜 꼴 `2027/05/04`, 실재하지 않는 `2027-02-30`, 날짜가 숫자, 종류 `weekend`, 사유 `bug`, 사유가 숫자, JSON 아님, 배열 본문)는 저장 0건. 키 없음은 null 저장. 저장소 예외는 500 `internal` 이고 예외 문구 없음. 로그 한 줄에는 경로 틀·상태·시간·오류 종류만 있고 본문에 넣은 사유·날짜 문자열이 없음. `api_calendar_test.dart`: `rows` 를 준 가짜의 응답 `scheduleRows` 가 행 순서·값 그대로이며 기간 밖 행과 같은 날짜 두 행을 포함, `rows` 가 없으면 `[]`, 지난 세 칸 값 불변 | `flutter analyze`(CIC-0001)가 이슈 0건이고 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002, unit 층)이 green 이다. 2절의 새 단위 시험이 그 실행 목록에 있다. |
| V3 | 4 | static | `grep -n "required ReportStore reports" lib/holiday_planner/server/api_handler.dart` 결과가 1줄 | `grep -n "required ReportStore reports" lib/holiday_planner/server/api_handler.dart` 가 1줄이고 `grep -n "FirestoreReportStore" bin/holiday_planner_server.dart` 가 1줄 이상이다(static 층). |
| V3 | 3 | static | `grep -n "FirestoreReportStore" bin/holiday_planner_server.dart` 결과가 1줄 이상(import 는 `report_store.dart` 라 사용 줄이 센다) | `grep -n "required ReportStore reports" lib/holiday_planner/server/api_handler.dart` 가 1줄이고 `grep -n "FirestoreReportStore" bin/holiday_planner_server.dart` 가 1줄 이상이다(static 층). |
| V4 | 5 | static | batch 마다 `git diff --name-only epic/toy-venture-go-r3` 의 경로를 2절 표와 대조한다(워커는 `analysis_options.yaml` 을 stage 하지 않음). 마지막 batch 에서 최종 대조 | 쓰기 범위. `git diff --name-only epic/toy-venture-go-r3` 의 경로가 모두 `lib/holiday_planner/server/`·`lib/holiday_planner/core/planner_calendar.dart`·`bin/holiday_planner_server.dart`·`test/holiday_planner/` 아래다. |

## 5. 리스크·트레이드오프

- 리스크: `PlannerCalendar`·`ScheduleRow` 는 공용 모델이다. fan-in 은 lib 에서 `planner_api.dart`(`fromJson` 호출 1곳, 반환 타입 2곳), `plan_result_page.dart`(필드 타입 1곳), `api_handler.dart`(생성 1곳)이고 test 쪽 호출은 `planner_api_*_test.dart`·`school_calendar_json_test.dart`·`plan_result_test.dart` 등이다. 생성자·필드 시그니처는 그대로이고 JSON 만 넓히므로 호환된다. 변경이 내부 몸통이라 batch 분할 대신 호환 전략(키 없으면 빈 목록, 생성자 기본값 `const []`)으로 막는다. graphify skip 사유: 오케스트레이터 지시로 worktree 의 graphify MCP 를 쓰지 못해 Grep 으로 호출 지점을 직접 세었다.
- 대응: batch 1 시험이 키 없는 JSON 읽기를 못 박는다. 지난 세 칸 값은 batch 5 의 `api_calendar_test.dart` 가 불변을 단언한다.
- 리스크: `stub_test` 삭제 시점. `PlannerCalendar.toJson` 을 바꾸는 batch 1 에서 그 파일의 두 시험이 red 가 되므로 같은 batch 에서 지운다. 지난 반복 호환은 `fromJson` 이 키 없는 JSON 을 받는 시험(batch 1)과 지난 반복 인수 시험 green(batch 5 게이트)이 대신 지킨다.
- 리스크: 응답 크기. 548일 범위의 NEIS 행(최대 1000건)을 필터 없이 실으면 응답이 수십~백수십 KB 로 커진다. ADR-0007 2절이 "받은 그대로 모두 싣는다" 고 정했으므로 이 task 는 줄이지 않는다. 실제 크기는 S6 배포 뒤 관측한다.
- 리스크: 신고 쓰기는 Firestore 에 단위 시험으로만 닿는다(`MockClient`). 서비스 계정 권한은 사전 등록과 같은 프로젝트·같은 범위(`datastoreScope`)라 새 IAM 은 없다. 컬렉션 `schedule_reports` 의 첫 쓰기는 배포 뒤에 확인된다.
- 리스크: 개인정보. 신고는 학교 코드·이름·이메일·IP 를 받지도 저장하지도 않는다. `_report` 는 `logger` 를 부르지 않으며 `request` 로그 경로를 탈 뿐이다. 본문 문자열이 로그에 없다는 시험을 batch 5 에 둔다. 기존 TC-033 시험(`api_privacy_test.dart`)은 로그 줄 수 6 을 단언하며 `/api/reports` 호출을 더하지 않으므로 영향 없다.
- 리스크: 저장소 예외는 `_dispatch` 의 `catch (_)` 가 500 `internal` 로 바꾼다(사전 등록과 동일). 브라우저의 재시도 흐름은 UX 명세 몫이다.
- 트레이드오프: `FirestoreReportStore` 의 쪽 나눔 count·deleteAll 은 `FirestorePreregistrationStore` 와 거의 같은 복사본이다. 공용화는 `preregistration_store.dart` 와 그 시험을 건드려야 해서 이번 범위 밖으로 두고 같은 모양을 유지한다.
- 리스크: V4 가 작업 트리를 비교하면 이미 있는 미커밋 `analysis_options.yaml` 이 걸린다(판정 요약 미결 표). 워커는 이 파일을 건드리지도 stage 하지도 않는다.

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
| 1 | V2 충족 · unit test/holiday_planner/core/schedule_row_json_test.dart + 전체 게이트 green (analyze 0건 단위 258개 GATE_VERIFY_RESULT=green) | skip: export 시그니처 변경 없음(`ScheduleRow`·`PlannerCalendar` 생성자와 필드는 그대로이고 내부 몸통과 JSON 만 넓힘). 호출 지점은 계획 5절이 Grep 으로 셈 | 판별자: `PlannerCalendar.fromJson` 의 `scheduleRows: _scheduleRows(...)` 줄을 지움 → 달력 왕복 시험이 red(실제 `[]`) 줄을 되살려 green. 처음 쓴 시험에는 이 줄을 읽는 케이스가 없어 green 이었다. 그래서 왕복 케이스를 더했다 | - 테스트: test/holiday_planner/core/schedule_row_json_test.dart ← V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 9·화면 동작 0<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 (새 시험에는 주석이 없고 `fromJson` 문서 주석은 서술형이다) |
| 2 | V2 충족 · unit test/holiday_planner/server/http_neis_source_test.dart + 전체 게이트 green (analyze 0건, 단위 263개, GATE_VERIFY_RESULT=green). 인수 TC-016·030 은 batch 5 몫 | skip: export 시그니처 변경 없음(`NeisSchedule`·`NeisScheduleRow` 선언은 그대로이고 `fetchSchedule` 몸통만 `rows` 를 채움) | 판별자: `fetchSchedule` 반환에서 `rows: scheduleRows` 인자를 지움 → 새 시험 3개 red(행 칸·null 칸·받은 순서, 실제 `rows` 빈 목록). 인자를 되살려 green | - 테스트: test/holiday_planner/server/http_neis_source_test.dart ← V2 — 케이스 5개(새 시험, INFO-200 기존 시험에 `rows` 빈 목록 단언 1줄 추가) / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 6개 대조(새 5개와 고친 1개), 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응. 행 순서와 마지막 날은 결과가 달라 나눈 채 둠<br>- 주석 문체: 직역·의인화·자리 0건 (새 시험에는 주석이 없고 `_textOf` 문서 주석은 서술형이다) |
| 3 | V2 충족 · unit test/holiday_planner/server/report_store_test.dart + 전체 게이트 green (analyze 0건, 단위 269개, GATE_VERIFY_RESULT=green). V3 충족 · static `grep -n "FirestoreReportStore" bin/holiday_planner_server.dart` 1줄(Grep 도구로 확인, bin 컴파일은 게이트 analyze 0건). 인수 TC-016·030 은 batch 5 몫 | skip: export 시그니처 변경 없음(`FirestoreReportStore`·`InMemoryReportStore` 의 생성자·메서드 선언은 그대로이고 스텁 몸통만 채움. `documents` getter 타입도 그대로) | 판별자: `_nullableString` 이 null 에 `Value(stringValue: '')` 를 쓰게 바꿈 → null 칸 시험 1개 red(실제 `stringValue: ''`, 기대 `nullValue`). 되돌려 green | - 테스트: test/holiday_planner/server/report_store_test.dart ← V2 — 케이스 6개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 2개는 쪽 나눔 count/deleteAll 외의 계획 지정 케이스인 메모리 deleteAll 1개와 Firestore 날짜 있는 신고 1개. 뒤 것은 null 칸 시험의 양성 대조)<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 메모리 deleteAll 은 결함 종류에 안 들지만 검증 매핑 V2 가 요구한 케이스라 남김<br>- 주석 문체: 직역·의인화·자리 0건 (새 주석은 `_FakeFirestore` 문서 주석 한 줄, 서술형이다) |
| 4 | V3 충족 · static `grep -n "required ReportStore reports" lib/holiday_planner/server/api_handler.dart` 1줄(28행, Grep 도구로 확인) + 전체 게이트 green (analyze 0건, 단위 269개, GATE_VERIFY_RESULT=green). 인수 TC-016·030 은 batch 5 몫 | skip: graphify-out/graph.json 없음(get_neighbors 가 graph.json not found 를 돌려줌). 대신 Grep 으로 호출 지점을 셈 — `createApiHandler(` 호출 10곳(bin 1, 단위 시험 6, 인수 시험 3: `toy_venture_go/api_boundary_test.dart`·`toy_venture_go/harness.dart`·`toy_venture_go_r3/fakes.dart`)이 모두 `reports:` 를 넘기고 analyze 0건이라 컴파일이 깨진 곳 없음. caller > 5 이나 필수 인자 추가를 caller 전수 수정으로 처리함 | 안 돌림: 판정을 바꾸지 않는 시그니처 변경이라 빨간불이 날 시험이 없다(`ReportStore?` 로 되돌려도 `reports:` 를 넘기는 호출이 모두 컴파일됨). 증거는 grep 1줄과 호출 지점 10곳 전수 확인 | - 테스트: 미작성 — 판정(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치지 않는 시그니처·인자 변경이다. `_dispatch` 에 `reports` 를 넘기는 자리만 두고 쓰는 경로는 batch 5 몫<br>- 테스트: test/holiday_planner/server/api_privacy_test.dart·test/holiday_planner/server/api_school_page_route_test.dart·test/holiday_planner/server/api_calendar_test.dart·test/holiday_planner/server/api_handler_test.dart ← V2 — 기존 시험의 `createApiHandler` 호출에 `reports: InMemoryReportStore()` 인자만 더함(케이스 추가·단언 변경 없음)<br>- 테스트 이름: 새로 쓴 제목 0개, 기존 제목은 건드리지 않음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개 (기존 시험 4개 파일에 `reports: InMemoryReportStore()` 인자와 import 한 줄씩만 더함)<br>- 주석 문체: 직역·의인화·자리 0건 (새 주석 없음) |
| 5 | V1 충족 · integration 래퍼 `--only` 로 `test/acceptance/toy_venture_go_r3/calendar_rows_test.dart`(TC-016)·`report_route_test.dart`(TC-030) green (GATE_PARTIAL_RESULT=green files=2), 지난 반복 `test/acceptance/toy_venture_go/` 14개 파일도 같은 `--only` 로 green (files=16). 전체 게이트는 `--exclude-tags acceptance` 라 인수 시험을 안 돌리므로 `--only` 로만 돌릴 수 있었다(`--only` 에 디렉터리는 못 넘기고 파일을 하나씩 줘야 했다). V2 충족 · unit `api_reports_test.dart`·`api_calendar_test.dart` + 전체 게이트 green (analyze 0건, 단위 281개, GATE_VERIFY_RESULT=green). V4 충족 · static `git status` 변경 경로가 `lib/holiday_planner/server/api_handler.dart` 와 `test/holiday_planner/server/` 아래 둘뿐(`analysis_options.yaml` 은 계획 미결 표의 기존 변경이며 건드리지 않음) | skip: export 시그니처 변경 없음(`_report`·`_reportReasons`·`_reportDateKinds` 는 private 이고 `createApiHandler` 시그니처는 batch 4 에서 끝남. `_calendarFor` 도 private 이며 `PlannerCalendar` 생성자에 이미 있는 `scheduleRows` 인자만 채움) | 판별자: `_report` 의 `date_kind` 허용 목록 검사를 지움 → `api_reports_test.dart` 의 종류 허용 목록 시험 1개 red (기대 400, 실제 201). 검사를 되살려 green. `scheduleRows` 채우기는 지난 반복·이번 반복 인수 시험(TC-016)과 `api_calendar_test.dart` 가 같이 잡으므로 별도로 지워 보지 않음 | - 테스트: test/holiday_planner/server/api_reports_test.dart ← V2 — 케이스 10개 / 경계값 5·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 3개는 V2 매핑이 요구한 케이스: 유효 신고 저장은 400 케이스들의 양성 대조, 저장소 예외 500, 로그에 본문 문자열 없음)<br>- 테스트: test/holiday_planner/server/api_calendar_test.dart ← V2 — 새 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0 (기간 밖·같은 날짜 행을 거르지 않고 받은 순서로 싣는지, 행이 없으면 빈 목록인지)<br>- 테스트 이름: 제목 12개 대조(새 12개), 걸린 것 없음<br>- 케이스 판단: 시나리오 12개 = 케이스 12개, 입력 범위 거절(날짜 실재 여부·날짜 타입·종류 목록·사유 타입·JSON 객체 여부)은 분기가 서로 달라 나눈 채 둠. 사유가 목록 밖 문자열(`bug`)인 경우는 인수 시험 TC-030 이 보므로 단위 시험에는 사유가 문자열이 아닌 경우만 둠<br>- 주석 문체: 직역·의인화·자리 0건 (새 시험에는 주석이 없다) |

## N. Notes

- ADR-0007 3절 Risks 첫 행: 표본 학교 몇 곳의 실제 `SBTR_DD_SC_NM` 값 목록을 PR 에 적는다. 이 worktree 에서 NEIS 키와 네트워크로 부를 수 있으면 확인해 적는다. 부를 수 없으면 PR 에 「확인 못 함」 과 이유를 적는다. 쉬는 날 값 목록(`restCategories`)은 웹 쪽 상수라 이 task 가 바꾸지 않는다.
- 배포 순서(서버 먼저, Hosting 나중)는 S6 몫이다(ADR-0007 7절).
- 지난 반복 인수 시험 `test/acceptance/toy_venture_go/harness.dart` 의 `ServerRig` 는 이미 `reports: InMemoryReportStore()` 를 넘기고 있어 `required` 로 좁혀도 컴파일된다(TASK-0a 가 넣음).
