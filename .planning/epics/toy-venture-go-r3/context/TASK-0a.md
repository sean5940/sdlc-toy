---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-0a
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a 맥락: ADR-0007 결정과 공개 API 시그니처

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 ADR-0007 의 2절 결정과 6절 시그니처 원문을 옮긴 사본이다. 정본은 Product 의 ADR 이다. 이 에픽의 모든 task 가 이 파일의 시그니처를 기준으로 쓴다.

- 원본: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`(brief 4절 승인 blob 과 같다)

## 1. 결정 (ADR-0007 2절 원문)

**결정**: 서버 `POST /api/calendar` 응답에 받은 NEIS 학사일정 행을 값을 바꾸지 않고 `scheduleRows` 로 더한다. 날짜 종류·목록 줄·자료 날짜는 새 순수 함수 `classifySchedule`(`src/core/scheduleClassifier.ts`)가 정하고 결과 화면(브라우저)과 학교별 안내 페이지(빌드)가 함께 쓴다. 연휴 계산은 지난 반복의 `planBreak`·`breakHints` 를 그대로 두고 분류가 고른 `closure` 날만 그 `schoolClosures` 입력으로 넘긴다.

부연:

1. 배포 대상과 빌드는 ADR-0005 그대로다. Firebase Hosting 사이트 `family-holiday-planner` 를 쓰고 빌드 명령은 `npm --prefix apps/holiday-planner-web ci && npm --prefix apps/holiday-planner-web run build`, 출력 디렉토리는 `apps/holiday-planner-web/out` 이다. `/api/**` 는 Cloud Run `holiday-planner-api`(`asia-northeast3`)로 rewrite 한다. 주소(`/`·`/result`·`/report`·`/about`·`/schools/<학교 코드>`)도 바꾸지 않는다. 이번에는 서버 코드가 바뀐다(부연 2·10). 그래서 S6 가 서버 계약대로 `Dockerfile.holiday_planner_server` 로 다시 올리는 이미지 내용도 바뀐다. 새 연동·새 저장소 종류·새 비용은 없다.
2. 서버 응답(REQ-toy-venture-go-r3-009). `lib/holiday_planner/server/sources.dart` 의 NEIS 학사일정 읽기가 행마다 `AA_YMD`·`SBTR_DD_SC_NM`·`EVENT_NM`·`ONE_GRADE_EVENT_YN`~`SIX_GRADE_EVENT_YN`·`LOAD_DTM` 을 `NeisScheduleRow` 로 남긴다. `POST /api/calendar` 응답 JSON 에 `scheduleRows` 배열을 더한다. 행 하나는 `{"date": "YYYY-MM-DD", "category": <SBTR_DD_SC_NM>, "eventName": <EVENT_NM>, "grades": [<ONE..SIX_GRADE_EVENT_YN> 여섯 칸], "loadedAt": <LOAD_DTM>}` 다. `date` 만 `AA_YMD` 를 지난 반복과 같은 ISO 꼴로 바꾼다. 나머지 넷은 NEIS 문자열 그대로이고 NEIS 가 칸을 주지 않으면 `null` 이다. 받은 행은 계산 기간 판정과 상관없이 받은 그대로 모두 싣는다(같은 날짜 여러 행 포함, NEIS 응답 순서). 지난 반복 칸 `scheduleEnd`·`schoolClosures`·`holidays` 는 이름·뜻·값을 그대로 둔다(AC-toy-venture-go-r3-016). 옛 클라이언트와 옛 시험이 그대로 돈다.
3. 응답 칸 추가의 시험 영향(design-engineer-03). 새 칸은 Dart·TypeScript 모두 선택 칸이다. Dart `PlannerCalendar` 생성자는 `scheduleRows` 를 기본값 `const []` 인 이름 인자로 받고 `fromJson` 은 칸이 없으면 빈 목록이다. TypeScript `PlannerCalendar.scheduleRows` 는 `?` 칸이다. 지난 반복 시험의 `PlannerCalendar` 고정 값(`cal006` 등)과 그것을 쓰는 타입 검사(CIC-0006)는 고치지 않아도 컴파일된다. 서버 응답 본문 전체를 같음으로 견주는 지난 시험(`test/holiday_planner/` 의 `/api/calendar` 처리기 시험, toy-venture-go 의 서버 인수 시험)은 이번 반복 서버 task 가 같은 PR 에서 기대값에 `scheduleRows` 를 더한다. 칸 하나 때문에 그 TC 들이 빨개지는 일을 서버 task 범위 안에서 닫는다.
4. 날짜 종류(REQ-toy-venture-go-r3-001). `classifySchedule` 이 계산 기간 [오늘, `scheduleEnd`] 의 날마다 아래 순서로 정한다. 같은 날짜에 여러 행이 있을 수 있어 규칙을 행 묶음 단위로 적는다.
   - 토·일이거나 `holidays` 에 있으면 `holiday`.
   - 그날 행 가운데 `category` 가 쉬는 날 값(`restCategories` = `휴업일`·`공휴일`)인 행이 없으면 `workday`.
   - 쉬는 날 행 가운데 일부 학년 행이 아닌 행이 하나라도 있으면 `closure` 이고, 모두 일부 학년 행이면 `partial_grade` 다.
   - 일부 학년 행: 그 학교급 학년 칸(초 1~6, 중·고 1~3)의 `grades` 값 가운데 `Y` 가 하나 이상이고 `N` 이 하나 이상인 행. `Y`·`N` 밖의 값(빈 값·`*`·`null`)은 세지 않는다. 그래서 학년 칸이 모두 비거나 모두 `N` 인 쉬는 날 행은 학교 전체 휴업(`closure`)이다(PRD N절의 읽기).
   - 쉬는 날 값 둘은 NEIS `SBTR_DD_SC_NM`(수업공제일명)의 값 셋(`해당없음`·`공휴일`·`휴업일`) 가운데 수업일이 아닌 둘이다. 이 세션은 NEIS 를 부를 수 없어 공식 값 목록을 다시 확인하지 못했다(venture-brief N절과 같다). 다른 값이 오면 `workday` 로 두고 3절 Risks 첫 행으로 지켜본다. 값을 늘리려면 이 상수 하나와 이 ADR 을 고친다.
   - 행사 이름: `closure` 는 일부 학년이 아닌 쉬는 날 행의 `eventName` 을, `partial_grade` 는 쉬는 날 행의 `eventName` 을 응답 순서대로 겹치지 않게 `, ` 로 잇는다. `partial_grade` 의 해당 학년은 그 행들의 `Y` 학년 번호의 합집합을 오름차순으로 둔다.
5. 계산(REQ-toy-venture-go-r3-002). `planBreak`·`breakHints` 의 규칙과 시그니처는 ADR-0005 2절 부연 6 그대로다. `planInputOf` 가 `schoolClosures` 자리에 `closure` 날만 넣는다. 부모 휴일은 지금처럼 주말과 `holidays` 이고 `partial_grade`·`workday` 는 어느 휴일 집합에도 없어 수업일이 된다. 시험 자료 A 에서 이 경로가 AC-toy-venture-go-r3-003(01~03, 연차 03)과 AC-toy-venture-go-r3-004(01~05, 연차 03·04)를 낸다. 계산 함수를 고치지 않아서 지난 반복 `planBreak` 시험이 그대로 green 이다.
6. 옛 서버 응답(`scheduleRows` 칸 없음). 브라우저 분류는 `schoolClosures` 의 날을 행사 이름 빈 `closure` 로 보고 일부 학년 날은 없으며 자료 날짜는 모름이다. 배포 순서상 새 Hosting 이 옛 서버를 잠깐 만나도 지난 반복 결과와 같은 계산이 나오고 화면은 「자료 날짜를 확인하지 못했어요」 를 보인다. 운영 빌드(학교별 안내 페이지)는 다르다. 서버에서 받은 학교 자료 가운데 `scheduleRows` 가 있는 학교가 하나도 없으면 옛 서버로 보고 빌드를 실패시킨다(종료 코드 1, `guide build: server has no scheduleRows` 한 줄). 옛 규칙의 안내 페이지를 새 문구로 배포하지 않으려는 것이다. fixture 빌드는 이 검사를 하지 않는다.
7. 목록과 자료 날짜(REQ-toy-venture-go-r3-003·004·007, UXDR-0005 부연 3·5).
   - 휴업일 줄: `closure` 날을 날짜 순으로 훑는다. 앞 묶음과 행사 이름이 같고 그 사이 날이 모두 `holiday` 면 같은 묶음에 넣는다. 묶음 날이 하나면 `<날짜> <행사 이름>`, 둘 이상이면 `<첫 날> ~ <끝 날> <행사 이름>` 이다. 행사 이름이 비면(옛 응답) 날짜만 쓴다.
   - 일부 학년 줄: `partial_grade` 날마다 `<날짜> <행사 이름>(<학년을 · 로 이은 것>학년)` 이다. 묶지 않는다.
   - 시험 자료 A 의 결과는 휴업일 줄 `['2027-05-03 재량휴업일']`, 일부 학년 줄 `['2027-05-04 학년 체험학습 휴업(1·2학년)']` 이다(AC-toy-venture-go-r3-005·013). 2027-05-06(`기타구분`)은 `workday` 라 어느 목록에도 없다.
   - 자료 날짜: `scheduleRows` 전부의 `loadedAt` 에서 앞 8자리가 `YYYYMMDD` 로 읽히는 값만 날짜로 바꾸고 가장 늦은 것을 고른다. 하나도 없으면 `null`(모름)이다. 결과 화면은 계산 때 받은 응답으로, 안내 페이지는 빌드 때 받은 응답으로 정한다.
   - 결과 화면은 두 목록이 모두 비면 `closure_empty` 를, 한쪽만 비면 빈 목록을 제목까지 그리지 않는다. 안내 페이지는 휴업일 줄과 3일 이상 구간이 모두 비면 `guide_empty` 를 그린다.
8. 날짜 칸 띠(UXDR-0005 부연 2). 칸의 날짜 종류 글자는 `stripLabel` 이 정한다. `holiday` 는 주말이면 「주말」, 공휴일이면 「공휴일」(공휴일이 주말이어도 「공휴일」)이고 `closure` 는 「휴업」, `partial_grade` 는 「일부 학년」, `workday` 는 「수업」 이다. 칸 수와 줄 배치는 지난 반복 띠 구현과 UX-toy-venture-go-r3-02 PNG 를 따른다. 375px 넘침은 AC-toy-venture-go-r3-027 이 본다.
9. 결과 화면에서 오류 신고 화면으로. 계산(`usePlanner().calculate`)이 응답·`planBreak` 결과와 함께 분류 결과 `ScheduleView` 를 `PlanResult.view` 에 메모리로 둔다. `/report` 화면은 그 `view.period` 로 달력을 만들고 `view.days` 로 고른 날의 종류를 보인다. 서버를 다시 부르지 않는다. 결과가 없으면 지난 반복처럼 첫 화면으로 replace 한다.
10. 오류 신고(REQ-toy-venture-go-r3-005·006·013).
    - 보내기 전 검사는 순수 함수 `validateReport` 다. 사유가 없으면 `reason_missing`, 사유가 `wrong_schedule` 이고 날짜가 없으면 `date_missing` 이다. 문제가 있으면 요청하지 않는다.
    - 통과하면 `PlannerApi.submitReport({reason, wrongDate, dateKind})` 를 한 번 부른다. 본문은 `POST /api/reports {"reason": "wrong_schedule"|"not_fit"|"other", "wrong_date": "YYYY-MM-DD"|null, "date_kind": "holiday"|"closure"|"partial_grade"|"workday"|null}` 이다. 날짜를 골랐으면 어느 사유든 날짜와 종류를 싣는다(UXDR-0005 부연 4).
    - 접수 경로는 ADR-0005 2절 부연 13 이 정한 `POST /api/reports` 다. 그 문서 N절의 「신고를 어디로 보내는가」 질문은 답이 기록되지 않았다(r2 questions.md 가 비었다). 서버에 이 경로가 없으면 신고가 늘 실패 안내로 끝난다. 이번 반복은 서버를 어차피 고치므로 서버 task 가 이 경로를 갖춘다. 경로가 이미 있으면 새 두 칸을 받게 넓히고 없으면 만든다. 서버는 본문을 검사해(사유 셋 가운데 하나, 날짜는 ISO 꼴이거나 null, 종류는 넷 가운데 하나이거나 null) 맞으면 Firestore 컬렉션 `schedule_reports` 에 `reason`·`wrong_date`·`date_kind`·`received_on`(서버의 Asia/Seoul 날짜) 넷만 둔 문서 하나를 더하고 `201 {}` 를 준다. 아니면 `400 {"error": "bad_request"}` 다. 학교 코드·이름·이메일·IP 는 받지도 저장하지도 않고 `ServerLogger` 는 지금처럼 경로 틀·상태·시간만 적는다. 같은 Firestore 프로젝트라 새 연동·비용이 없다. N절 상류 확인 요청 첫 줄이 이 결정을 확인받는다.
    - 실패·끊김·진행 표시는 ADR-0005 2절 부연 11 그대로다(`PlannerOffline`·`PlannerServerError`, 진행 중 버튼 `disabled`, 고른 사유·날짜 유지, 「다시 시도」 는 같은 값으로 다시 보냄).
    - 계산 기간이 없는 결과(학사일정 미공개)에서 신고를 열면 달력에 버튼이 없다. 그때 「학사일정이 틀렸어요」 처리는 UXDR-0005 N절 상류 확인 요청(제안 표지 `[S2]`)의 답을 따른다. 답 전에는 PRD 문장 그대로 날짜 없이 그 사유로 보낼 수 없다.
11. 분석 이벤트(REQ-toy-venture-go-r3-010·011). 보내는 길과 동의 처리는 ADR-0005 2절 부연 9 그대로다(`ConsentGatedAnalytics`, 동의 전 메모리 대기열, **동의 전에는 GA4 를 부르지 않는다**, 거절이면 버림). 측정 ID 는 `release.json` 의 `analytics.measurement_env`(`GA4_MEASUREMENT_ID`) 환경 변수로 빌드 때 받고 코드에 적지 않는다.
    - `plan_calculated` 매개변수는 지난 반복 넷(`region_code`·`school_level`·`leave_days`·`max_streak_days`)에 셋을 더한다. `closure_days` 는 계산 기간 `closure` 날 수, `partial_grade_days` 는 `partial_grade` 날 수, `data_load_date` 는 자료 날짜 `YYYY-MM-DD` 이고 모르면 `unknown` 이다. 보내는 때는 지난 반복과 같다(결과 하나마다 결과 화면이 처음 그려질 때 한 번).
    - `school_level` 값은 지난 반복과 같은 `elementary`·`middle`·`high` 다. AC-toy-venture-go-r3-017 의 「`school_level` 초」 는 학교급이 초등학교라는 뜻으로 읽는다. 값 문자열을 `초` 로 바꾸면 hypothesis 머리말의 「반복 사이를 견줄 수 있게」 가 깨진다(N절).
    - `schedule_report_submit` 은 날짜를 고른 신고가 접수(2xx)된 뒤 한 번 보낸다. 매개변수는 `wrong_date`·`date_kind`·`region_code`·`data_load_date` 이고 날짜 없는 신고와 실패한 신고에는 보내지 않는다(AC-toy-venture-go-r3-018). `schedule_report_click` 은 지난 반복처럼 결과 화면의 신고 링크를 누를 때 보낸다.
    - 학교 코드·이름·이메일은 어느 매개변수에도 넣지 않는다. `wrong_date` 는 학교 일정 날짜라 사람을 가리키지 않는다(NFR-toy-venture-go-r3-01, venture-brief A9).
12. 화면 Key. `src/ui/uxKeys.ts` 의 상수를 `ux/keys.md` 의 91개로 바꾼다. 이름은 계약 5절 Dart 식별자 규칙을 따른다(`ux.toy_venture_go_r3.02.closure_item` → `toyVentureGoR302ClosureItem`). `toyVentureGoR2*` 상수는 지운다. 한 요소에는 `data-ux-key` 가 하나뿐이라 두 이름을 함께 둘 수 없다. 오류 신고 달력의 날짜 버튼에는 Key 를 달지 않고 `aria-label` 을 `formatKoreanDateLabel(date)`(`2027년 5월 4일`)로 단다. 고른 날은 `aria-pressed="true"` 이고 계산 기간 밖 날짜는 `<button>` 이 아닌 글자다.
13. 지난 반복 인수 시험. 이번 결정으로 뜻이 바뀌는 지난 반복 TC 가 있다. Key 이름 공간(r2 → r3), `plan_calculated` 매개변수 수, 안내 페이지 휴업일 줄 꼴(요일 표기 → 행사 이름), `submitReport` 인자 꼴, 지운 `closureEntries`·`dayKind`(부연 14)를 쓰는 TC 다. 이것들은 이번 반복 TC 로 대체한다. 이 에픽의 첫 task(인터페이스 스텁)가 r2 인수 시험 가운데 대체되는 파일을 지우거나 r3 Key 로 옮겨서 타입 검사(CIC-0006)를 green 으로 둔다. 뜻이 그대로인 것(검색·저장·연차 입력·동의·알림·사전 등록)은 Key 이름만 옮겨 회귀 보존 TC 로 남긴다(테스트 계획 5절 몫).
14. 바뀌거나 빠지는 TypeScript 심볼. `breakPlanner.ts` 의 `DayKind`·`dayKind`·`ClosureEntry`·`closureEntries` 는 새 분류(`DateKind`·`classifySchedule`·`closureLines`)가 대신해 지운다. `planBreak`·`breakHints`·`PlanInput`·`BreakPlan`·`BreakHint` 는 그대로다. `guideData.ts` 의 `guideLines` 는 반환 꼴이 바뀐다(6절).
15. 검색 노출. ADR-0005 2절 부연 14 와 ADR-0006 그대로다. 안내 페이지 본문(제목·자료 날짜·세 목록·공지 안내)은 처음 받은 HTML 에 있다(AC-toy-venture-go-r3-013). 안내 페이지 `WebPage` JSON-LD 의 `dateModified` 는 지금처럼 빌드 날이다. 자료 날짜는 본문에만 둔다.

## 2. 공개 API 시그니처 (ADR-0007 6절 원문)

경로는 Source 저장소 기준이다. 여기 적지 않은 심볼은 ADR-0005 6절·ADR-0004 6절 그대로다. 날짜는 `IsoDate`(`'YYYY-MM-DD'`)다.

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

apps/holiday-planner-web/src/core/plannerCalendar.ts            // 바뀜
  export interface ScheduleRow { date: IsoDate; category: string | null; eventName: string | null;
                                 grades: (string | null)[]; loadedAt: string | null }
  export interface PlannerCalendar { scheduleEnd: IsoDate | null; schoolClosures: IsoDate[]; holidays: IsoDate[];
                                     scheduleRows?: ScheduleRow[] }   // 없으면 옛 서버(2절 부연 6)
  export function calendarFromJson(json: unknown): PlannerCalendar   // scheduleRows 칸이 있으면 꼴을 보고, 꼴이 아니면 Error

apps/holiday-planner-web/src/core/scheduleClassifier.ts         // 새 파일. 순수 함수만
  export type DateKind = 'holiday' | 'closure' | 'partial_grade' | 'workday'   // GA4 date_kind·신고 본문 값
  export const restCategories: readonly string[] = ['휴업일', '공휴일']
  export function gradeCount(level: SchoolLevel): number            // elementary 6, middle·high 3
  export function isPartialGradeRow(row: ScheduleRow, level: SchoolLevel): boolean
  export interface DayInfo { date: IsoDate; kind: DateKind; eventName: string; grades: number[] }
  // eventName 은 closure·partial_grade 만 채우고 나머지는 ''. grades 는 partial_grade 만 채운다(오름차순)
  export interface ScheduleView {
    period: { start: IsoDate; end: IsoDate } | null   // [today, scheduleEnd]. 비면 null
    days: DayInfo[]                                     // period 의 날마다 하나, 날짜 순
    closureDates: IsoDate[]; partialDates: IsoDate[]
    dataLoadDate: IsoDate | null
  }
  export function classifySchedule(input: { today: IsoDate; calendar: PlannerCalendar; level: SchoolLevel }): ScheduleView
  // 2절 부연 4·6·7. 예(시험 자료 A, level elementary, today '2027-05-01'):
  //   kinds 05-01 holiday, 02 holiday, 03 closure, 04 partial_grade, 05 holiday, 06 workday, 07 workday, 08 holiday, 09 holiday
  //   closureDates ['2027-05-03'], partialDates ['2027-05-04'], dataLoadDate '2027-04-28'
  export function kindOf(view: ScheduleView, date: IsoDate): DateKind | null   // period 밖이면 null
  export function planInputOf(view: ScheduleView, calendar: PlannerCalendar, today: IsoDate): PlanInput
  // { today, scheduleEnd: calendar.scheduleEnd, holidays: calendar.holidays, schoolClosures: view.closureDates }
  export function closureLines(view: ScheduleView): string[]     // 2절 부연 7. 예 ['2027-05-03 재량휴업일']
  export function partialLines(view: ScheduleView): string[]     // 예 ['2027-05-04 학년 체험학습 휴업(1·2학년)']
  export function dataDateText(date: IsoDate | null): string     // 'NEIS 자료 2027-04-28 기준' | '자료 날짜를 확인하지 못했어요'
  export function dataLoadDateParam(date: IsoDate | null): string   // 'YYYY-MM-DD' | 'unknown'
  export function dateKindLabel(kind: DateKind): string
  // '학교 휴업일' | '공휴일·주말' | '일부 학년(계산에서 뺀 날)' | '수업일'(신고 화면 date_kind 문구)
  export function stripLabel(day: DayInfo, holidays: readonly IsoDate[]): string
  // '주말' | '공휴일' | '휴업' | '일부 학년' | '수업'(2절 부연 8)

apps/holiday-planner-web/src/core/breakPlanner.ts               // 바뀜(지움만)
  // planBreak·breakHints·PlanInput·BreakPlan·BreakHint 는 ADR-0005 6절 그대로
  // DayKind·dayKind·ClosureEntry·closureEntries 는 지운다(2절 부연 14)

apps/holiday-planner-web/src/core/calendarDate.ts               // 더함
  export function formatKoreanDateLabel(date: IsoDate): string   // '2027년 5월 4일'(달력 날짜 버튼 접근 이름)
  export function formatKoreanMonth(year: number, month: number): string   // '2027년 5월'
  export function monthsInPeriod(start: IsoDate, end: IsoDate): Array<{ year: number; month: number }>

apps/holiday-planner-web/src/core/validation.ts                 // 더함
  export type ReportProblem = 'reason_missing' | 'date_missing'
  export function validateReport(input: { reason: ReportReason | null; wrongDate: IsoDate | null }): ReportProblem[]
  // 사유 없음 → ['reason_missing'](날짜 검사는 하지 않는다). 'wrong_schedule' 이고 날짜 없음 → ['date_missing']. 그 밖 []

apps/holiday-planner-web/src/api/plannerApi.ts                  // 바뀜
  export type ReportReason = 'wrong_schedule' | 'not_fit' | 'other'
  export interface ReportPayload { reason: ReportReason; wrongDate: IsoDate | null; dateKind: DateKind | null }
  export interface PlannerApi {
    // searchSchools·lookupSchool·fetchCalendar·preregister 는 ADR-0005 6절 그대로
    submitReport(report: ReportPayload): Promise<void>
    // POST /api/reports {"reason", "wrong_date", "date_kind"}. 2xx 면 성공. 실패는 PlannerApiError 만 던진다
  }

apps/holiday-planner-web/src/analytics/events.ts                // 바뀜
  export const scheduleReportSubmitEvent = 'schedule_report_submit'
  export interface PlanCalculatedParams { region_code: string; school_level: SchoolLevel; leave_days: number;
                                          max_streak_days: number; closure_days: number; partial_grade_days: number;
                                          data_load_date: string }   // 'YYYY-MM-DD' | 'unknown'
  export interface ScheduleReportSubmitParams { wrong_date: IsoDate; date_kind: DateKind; region_code: string;
                                                data_load_date: string }
  // 나머지 이벤트 이름 상수는 ADR-0005 6절 그대로

apps/holiday-planner-web/src/ui/PlannerProvider.tsx             // 바뀜
  export interface PlanResult { id: string; school: School; leaveDays: number; calendar: PlannerCalendar;
                                today: IsoDate; plan: BreakPlan | null; view: ScheduleView }
  // calculate: api.fetchCalendar(school, today) → classifySchedule → planBreak(planInputOf(...)) → store.saveSchool
  //   → result 저장 → navigator.push('/result'). 실패하면 PlannerApiError 를 그대로 던진다

apps/holiday-planner-web/src/ui/screens.tsx                     // 'use client'. 바뀜
  export function ResultScreen(): JSX.Element
  // UX-toy-venture-go-r3-02. 처음 그려질 때 plan_calculated(PlanCalculatedParams) 한 번.
  // closure_list/closure_item(closureLines), partial_list/partial_item(partialLines), closure_empty,
  // data_date 또는 data_date_unknown(dataDateText), 띠 칸 글자(stripLabel)
  export function ReportScreen(): JSX.Element
  // UX-toy-venture-go-r3-04. result.view 로 ReportCalendar 와 selected_date·date_kind·date_hint 를 그린다.
  // 보내기: validateReport → 문제면 reason_required/date_required 와 초점 이동, 아니면 api.submitReport 한 번.
  // 성공하면 report_done, wrongDate 가 있으면 schedule_report_submit(ScheduleReportSubmitParams) 한 번
  export function ReportCalendar(props: { period: { start: IsoDate; end: IsoDate } | null; selected: IsoDate | null;
                                          onSelect(date: IsoDate): void }): JSX.Element
  // date_calendar Key 를 단 묶음. 한 달씩 보이고 calendar_prev_button·calendar_next_button 은 period 밖 달이면 disabled.
  // period 안 날짜만 <button aria-label={formatKoreanDateLabel(d)} aria-pressed>. 화살표 키로 period 안에서만 초점을 옮긴다
  // 나머지 화면 컴포넌트(SchoolSearchScreen·AlertPanel·AboutScreen·GuideCalculator·ConsentBanner·SiteHeader·SiteFooter)와
  // MemoryPlannerApp 은 ADR-0005 6절 시그니처 그대로이고 Key 만 r3 상수로 바꾼다

apps/holiday-planner-web/src/ui/uxKeys.ts                       // 바뀜
  // ux/keys.md 의 Key 마다 상수 하나(91개). 이름은 계약 5절 Dart 식별자 규칙, 값은 uxkey: 를 뗀 코드 Key
  export const toyVentureGoR302ClosureItem = 'ux.toy_venture_go_r3.02.closure_item'
  export const toyVentureGoR302PartialItem = 'ux.toy_venture_go_r3.02.partial_item'
  export const toyVentureGoR302DataDate = 'ux.toy_venture_go_r3.02.data_date'
  export const toyVentureGoR304DateCalendar = 'ux.toy_venture_go_r3.04.date_calendar'
  export const toyVentureGoR304DateKind = 'ux.toy_venture_go_r3.04.date_kind'
  export const toyVentureGoR306PartialItem = 'ux.toy_venture_go_r3.06.partial_item'
  // … 레지스트리 전부를 같은 꼴로. toyVentureGoR2* 상수는 지운다. uxKey·byUxKey 는 그대로

apps/holiday-planner-web/src/build/guideData.ts                 // 바뀜
  export interface GuideLines { closures: string[]; partials: string[]; breaks: string[]; dataDate: IsoDate | null }
  export function guideLines(data: GuideSchool, builtOn: IsoDate): GuideLines
  // classifySchedule(level 은 data.school.level) → closureLines·partialLines·breakHints(planInputOf(...), minDays 3).
  // 예(시험 자료 A, builtOn '2027-05-01'): closures ['2027-05-03 재량휴업일'],
  //   partials ['2027-05-04 학년 체험학습 휴업(1·2학년)'], breaks ['2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요'],
  //   dataDate '2027-04-28'
  // loadGuideData: api 출처에서 scheduleRows 가 있는 학교가 0 이면 Error('guide build: server has no scheduleRows')
  // fixture 파일 꼴은 지난 반복과 같고 calendar 에 scheduleRows 를 담을 수 있다
```

시험이 화면을 띄우는 꼴은 ADR-0005 6절 그대로다(`MemoryPlannerApp` + 가짜 `PlannerApi` + `RecordingTransport`, 실제 브라우저가 필요한 것은 fixture 빌드 산출물을 Playwright 로). 서버 쪽은 `createApiHandler` 에 가짜 `NeisSource`·`InMemoryReportStore` 를 넣고 `handler(Request(...))` 를 부른다.

UX Key 91개의 값과 요소 이름은 brief 5절 「UX 요지」 의 UXKEY 표(01 17개, 02 18개, 03 13개, 04 18개, 05 6개, 06 19개)다.

## 3. 과도기 꼴 (이 계획의 결정)

ADR-0007 2절 부연 13 은 첫 task 가 r2 인수 시험을 정리한다고 적었다. r2 인수 시험은 QA 소유라 정리는 TASK-0d(QA)가 하고, 엔지니어 스텁은 QA 파일을 고치지 않아도 필수 체크가 green 이도록 아래 넷을 과도기 꼴로 둔다. 좁히는 task 가 ADR 꼴로 닫는다.

| 심볼 | TASK-0a 과도기 꼴 | ADR 꼴로 좁히는 task | 그 전에 QA 가 맞추는 것(TASK-0d) |
|---|---|---|---|
| `PlannerApi.submitReport` | `submitReport(report: ReportPayload \| ReportReason): Promise<void>` | TASK-4 | `acceptanceHelpers.tsx` 의 가짜 API 를 `ReportPayload` 꼴로 |
| `createApiHandler` 의 `reports` | `ReportStore? reports`(선택) | TASK-1 | `test/acceptance/toy_venture_go/harness.dart`·`api_boundary_test.dart` 에 `reports: InMemoryReportStore()` |
| `uxKeys.ts` 의 `toyVentureGoR2*` 74개 | 남긴다(r3 91개를 더함) | TASK-3 | r2 인수 시험의 Key 를 r3 상수로 |
| `DayKind`·`dayKind`·`ClosureEntry`·`closureEntries` | 남긴다 | TASK-2 | r2 TC-008(`dayKind`)·TC-041(`closureEntries`) 을 지운다 |
