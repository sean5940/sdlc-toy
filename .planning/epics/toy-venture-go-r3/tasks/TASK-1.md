<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r3-009, REQ-toy-venture-go-r3-005]
tested-by: [TC-toy-venture-go-r3-016, TC-toy-venture-go-r3-030]
decided-by: [ADR-0007]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 서버 — 학사일정 응답의 scheduleRows 와 신고 접수 경로 POST /api/reports

## 1. 목적

holiday-planner-api 가 NEIS 학사일정 행을 값을 바꾸지 않고 `scheduleRows` 로 넘기고(REQ-toy-venture-go-r3-009), 오류 신고를 사유·틀린 날짜·날짜 종류와 함께 받아 Firestore `schedule_reports` 에 남긴다(REQ-toy-venture-go-r3-005 의 접수 경로, ADR-0007 2절 부연 10).

- 연결되는 brief 능력: ADR-0007 2절 부연 2·3·10
- 끝나면: 브라우저와 빌드가 날짜 종류를 정할 행 자료를 받고, 날짜를 고른 신고가 서버에 쌓인다

## 2. 범위

- 영향 파일(추정):
  - `lib/holiday_planner/server/sources.dart`: NEIS 학사일정 읽기가 행마다 `AA_YMD`·`SBTR_DD_SC_NM`·`EVENT_NM`·`ONE_GRADE_EVENT_YN`~`SIX_GRADE_EVENT_YN`·`LOAD_DTM` 을 `NeisScheduleRow` 로 남긴다. 받은 행 전부, NEIS 응답 순서. NEIS 가 칸을 주지 않으면 `null`, `grades` 는 늘 여섯 칸. 지금의 `closures`·`lastDate` 계산은 그대로.
  - `lib/holiday_planner/core/planner_calendar.dart`: `ScheduleRow.toJson`/`fromJson`, `PlannerCalendar.toJson` 이 `scheduleRows` 를 더하고 `fromJson` 은 칸이 없으면 빈 목록.
  - `lib/holiday_planner/server/api_handler.dart`: `POST /api/calendar` 응답에 `scheduleRows`. `POST /api/reports` 새 경로(본문 검사 → `ReportStore.add` → `201 {}`, 아니면 `400 {"error": "bad_request"}`). `reports` 인자를 ADR 꼴 `required ReportStore reports` 로 좁힌다(TASK-0a 과도기 꼴을 닫는다). 로그는 `logger.request` 만, 본문은 적지 않는다.
  - `lib/holiday_planner/server/report_store.dart`: `FirestoreReportStore`(컬렉션 `schedule_reports`, 필드 넷 `reason`·`wrong_date`·`date_kind`·`received_on`)와 `InMemoryReportStore` 를 채운다. `received_on` 은 `today()` 의 Asia/Seoul 날짜.
  - `bin/holiday_planner_server.dart`: `reports: FirestoreReportStore(...)` 를 넣는다. 환경 변수는 그대로.
  - 엔지니어 소유 단위 시험 `test/holiday_planner/**`: `createApiHandler` 호출에 `reports` 를 넣고, `/api/calendar` 본문 전체를 같음으로 견주는 시험의 기대값에 `scheduleRows` 를 더한다(ADR-0007 2절 부연 3). 새 단위 시험: `ScheduleRow` JSON 왕복, `/api/reports` 의 400 경우 셋(날짜 꼴, 종류 값, 사유 값), 로그에 본문 문자열이 없음.
- 명시적 제외(non-goals): 웹 앱(`apps/holiday-planner-web/`), 서버 응답을 해석해 날짜 종류를 정하기(ADR-0007 4절 A 거절), Flutter 앱 화면, Dockerfile·배포.
- 건드리면 회귀 나는 것: `scheduleEnd`·`schoolClosures`·`holidays` 칸 이름·뜻·값(AC-toy-venture-go-r3-016), 검색·사전 등록·학교 페이지 경로, `ServerLogger` 의 개인정보 규칙, Source 루트 `test/acceptance/toy_venture_go/` 의 서버 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 신고 접수 경로는 ADR-0007 N절 상류 확인 요청 첫 줄의 (가) 답을 따른다. 답이 (나)·(다)로 오면 이 task 를 다시 계획한다(INDEX N절).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`(CIC-0003, integration 층)에서 TC-toy-venture-go-r3-016·030 이 green 이고 `test/acceptance/toy_venture_go/` 의 지난 서버 인수 시험도 모두 green 이다.
- [ ] V2: `flutter analyze`(CIC-0001)가 이슈 0건이고 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002, unit 층)이 green 이다. 2절의 새 단위 시험이 그 실행 목록에 있다.
- [ ] V3: `grep -n "required ReportStore reports" lib/holiday_planner/server/api_handler.dart` 가 1줄이고 `grep -n "FirestoreReportStore" bin/holiday_planner_server.dart` 가 1줄 이상이다(static 층).
- [ ] V4: 쓰기 범위. `git diff --name-only epic/toy-venture-go-r3` 의 경로가 모두 `lib/holiday_planner/server/`·`lib/holiday_planner/core/planner_calendar.dart`·`bin/holiday_planner_server.dart`·`test/holiday_planner/` 아래다.

## N. Notes

- ADR-0007 3절 Risks 첫 행은 서버 task 가 표본 학교 몇 곳의 실제 `SBTR_DD_SC_NM` 값 목록을 확인해 PR 에 적으라고 한다. 워커가 NEIS 를 부를 수 없으면(키·네트워크) PR 에 「확인 못 함」 과 이유를 적는다. 쉬는 날 값 목록(`restCategories`)은 웹 쪽 상수라 이 task 가 바꾸지 않는다.
- 배포 순서(서버 먼저, Hosting 나중)는 S6 몫이다(ADR-0007 7절 운영).
