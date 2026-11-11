---
doc-type: task-context
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: toy-venture-go
task-id: TASK-0b
input-docs:
  - .planning/epics/toy-venture-go/brief.md
related:
  - .planning/epics/toy-venture-go/tasks/TASK-0b.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0b 맥락: 승인된 테스트 계획 본문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 테스트 계획(`epics/toy-venture-go/test-plan.md`, brief 4절 승인 blob `f082c86f`)의 1~5절을 옮긴 사본이다. 정본은 Product 의 테스트 계획이다. 이 에픽의 구현 task 는 자기 V 에 적힌 TC 의 본문을 여기서 찾는다. 시그니처는 `context/TASK-0a.md` 에 있다.

코드 앵커: 테스트 이름 문자열의 앞머리에 TC-ID 를 둔다. 예: `testWidgets('TC-toy-venture-go-006 연차 2일로 휴업일 둘을 이어 5일 구간', ...)`. Dart 테스트 태그에는 두지 않는다. oracle 이 device_manual 인 TC(031·032·101·102·103)는 테스트 코드를 쓰지 않는다.

## 1. 범위와 전략

- 대상은 PRD 의 AC-toy-venture-go-001~033 과 NFR-toy-venture-go-01~03 이다. AC 마다 번호가 같은 TC 를 하나씩 둔다(TC-toy-venture-go-001~033). 서버 쪽 처리를 따로 봐야 하는 AC 에는 TC-toy-venture-go-034~038 을 더한다. 배포 뒤 브라우저에서만 볼 수 있는 것은 device_manual TC(031·032·103)와 release.json 스모크 TC(101·102)로 덮는다.
- 층 나누기:
  - widget: 화면 동작을 본다. `HolidayPlannerApp` 을 가짜 `PlannerApi`·`PlannerStore`·`PlannerAnalytics` 로 띄운다. 계산 규칙을 보는 TC 는 같은 시험 안에서 순수 함수 `planBreak`·`parseLeaveDays`·`validateSignup` 도 함께 부른다.
  - integration: 서버와 경계를 본다. `createApiHandler` 를 가짜 `NeisSource`·`HolidaySource`·`InMemoryPreregistrationStore`·`RecordingServerLogger` 로 만들고 `handler(Request(...))` 의 응답을 본다. `HttpPlannerApi`·`HttpNeisSource` 는 `package:http/testing.dart` 의 `MockClient` 로 요청·응답을 고정한다. HTTP 서버를 띄우지 않고 같은 `flutter test` 안에서 돈다.
  - golden: 두지 않는다.
  - device_manual: 배포 미리보기에서 사람이 Chrome 으로 본다.
- 게이트 층: widget·integration TC 는 모두 `test/acceptance/toy_venture_go/` 아래 파일에 둔다. 파일마다 머리에 `@Tags(['acceptance'])` 와 `library;` 를 둔다. 이 TC 들은 비필수 job `CIC-0005 acceptance toy-venture-go` 가 돌린다. 필수 체크 CIC-0002 와 로컬 게이트는 `--exclude-tags acceptance` 로 뺀다. `integration_test/` 아래에는 두지 않는다. 태그를 빠뜨리면 red 시험이 필수 체크에 섞이므로 빠짐없이 단다.
- baseline: `baseline: green` 을 단 TC 가 없다. TASK-0b 가 시험을 쓴 뒤 구현 전까지 자동 TC 는 모두 red 여야 한다.
- 이벤트: TC-024(EVT-02)와 TC-025(EVT-01·03·04·05·06)가 `observes` 로 analytics-spec 의 EVT 를 잇는다. 동의 뒤에만 gtag 를 부르는 웹 구현은 VM 시험으로 볼 수 없어 덮지 않는다.

공통 준비:

- 날짜: `today: CalendarDate(2027, 5, 1)`(토요일). 2027-05-01 토, 02 일, 03 월, 04 화, 05 수, 06 목, 07 금, 08 토, 09 일이다.
- 시험 학교 `school`: `School(schoolCode: '7010001', officeCode: 'B10', officeName: '서울특별시교육청', name: '예시초등학교', level: SchoolLevel.elementary)`. 검색 목록용으로 `'예시중학교'`(middle, '7010002')·`'예시고등학교'`(high, '7010003')를 더한 셋을 `schools3` 라 부른다.
- 「AC-006 자료」 `cal006`: `PlannerCalendar(scheduleEnd: CalendarDate(2027,5,9), schoolClosures: {2027-05-03, 2027-05-04}, holidays: {2027-05-05})`.
- `fakeApi`: 시험 파일 안의 `PlannerApi` 구현이다. 메서드마다 받은 인자를 호출 목록에 쌓는다. 시험이 정한 값을 돌려주거나, 정한 시간만큼 늦추거나, `PlannerOffline()`·`PlannerServerError(500)` 을 던진다.
- `recorder`: `PlannerAnalytics` 구현. `logEvent` 가 받은 `(name, parameters)` 를 목록에 쌓는다.
- `store`: `InMemoryPlannerStore()`. 「다시 들어오기」 는 `tester.pumpWidget(const SizedBox())` 로 앱을 내린 뒤, 같은 `store` 와 새 `fakeApi`·`recorder` 로 `HolidayPlannerApp` 을 다시 띄우는 것이다.
- 화면 크기: TC-010·TC-038 밖에서는 시험 시작 때 `tester.view.physicalSize = const Size(1080, 4000)`·`tester.view.devicePixelRatio = 1.0` 으로 두고 `addTearDown(tester.view.reset)` 한다.
- 결과 화면 열기 `openResult(leave, {calendar = cal006})`: `await store.saveSchool(school)` 뒤 앱을 띄운다. `toyVentureGo01LeaveDaysInput` 에 `'$leave'` 를 넣고 `toyVentureGo01CalculateButton` 을 탭한 뒤 `pumpAndSettle` 한다. `fakeApi.fetchCalendar` 는 `calendar` 를 돌려준다.
- 보정 줄 버튼: 날짜 Text(`'2027-05-06'` 등)의 조상 가운데, 그 Key(`toyVentureGo02ClosureAddButton` 이나 `...RemoveButton`)를 자손으로 가진 가장 가까운 조상을 찾는다. 그 안의 그 Key 버튼을 탭한다.
- Key 상수는 `lib/holiday_planner/ui/ux_keys.dart` 의 이름을 쓴다. 예: `ux.toy_venture_go.02.break_range` → `toyVentureGo02BreakRange`.
- 버튼 문구는 `find.descendant(of: find.byKey(k), matching: find.text(s))` 로 본다. Key 가 붙은 Text 는 `tester.widget<Text>(find.byKey(k)).data` 로 본다. 누를 수 있는지는 그 Key 위젯(ButtonStyleButton 하위)의 `onPressed == null` 로 본다.
- 서버 준비 `makeHandler()`: `createApiHandler(neis: fakeNeis, holidays: fakeHolidays, preregistrations: InMemoryPreregistrationStore(), logger: RecordingServerLogger(), siteBaseUrl: Uri.parse('https://example.test'), today: () => CalendarDate(2027, 5, 1))`. `fakeNeis`·`fakeHolidays` 는 시험 파일 안의 `NeisSource`·`HolidaySource` 구현이다. `fakeNeis.fetchSchedule` 은 `NeisSchedule(closures: {05-03, 05-04}, lastDate: 2027-05-09)` 를, `fakeHolidays.holidaysOfYear(2027)` 은 `{2027-05-05}` 를 돌려준다.

## 2. 테스트 케이스

### TC-toy-venture-go-001 두 글자 검색이면 학교마다 이름·교육청·학교급이 한 줄씩 보인다
verifies: AC-toy-venture-go-001; oracle: widget

- 파일: `school_search_test.dart`
- 전제: `fakeApi.searchSchools` 가 `schools3` 를 돌려준다. 저장된 학교가 없다.
- 동작: `toyVentureGo01SchoolSearchInput` 에 `'예시'` 를 넣고 `toyVentureGo01SchoolSearchButton` 을 탭한 뒤 `pumpAndSettle`.
- 관측: `fakeApi.searchSchools` 호출은 `['예시']` 하나다. `find.byKey(toyVentureGo01SchoolResultList)` 안에서 다음을 본다.
  - `'예시초등학교'`·`'예시중학교'`·`'예시고등학교'` 가 각 `findsOneWidget`
  - `'서울특별시교육청'` 이 `findsNWidgets(3)`
  - `'초등학교'`·`'중학교'`·`'고등학교'` 가 각 `findsOneWidget`
  - `toyVentureGo01SchoolPickButton` 이 `findsNWidgets(3)`

### TC-toy-venture-go-002 한 글자로는 검색 요청이 가지 않고 두 글자 안내가 보인다
verifies: AC-toy-venture-go-002; oracle: widget

- 파일: `school_search_test.dart`
- 동작: 검색 칸에 `'예'` 를 넣고 검색 버튼을 탭한 뒤 `pumpAndSettle`.
- 관측(화면):
  - `fakeApi.searchSchools` 호출 0회
  - `toyVentureGo01SearchHint` 의 `data` 가 `'두 글자 이상 넣어 주세요'`
  - `toyVentureGo01SchoolResultList` 가 `findsNothing`
- 관측(순수 함수): `isSearchableQuery('예')` 가 false, `isSearchableQuery(' 예시 ')` 가 true.
- 관측(서버): `makeHandler()` 에 `POST /api/schools/search {"query": "예"}` 를 보낸다. 응답은 400 `{"error": "query_too_short"}` 이고 `fakeNeis.searchSchools` 호출은 0회다.

### TC-toy-venture-go-003 검색 결과가 0건이면 빈 결과 안내가 보인다
verifies: AC-toy-venture-go-003; oracle: widget

- 파일: `school_search_test.dart`
- 전제: `fakeApi.searchSchools` 가 빈 목록을 돌려준다.
- 동작: `'없는학교'` 로 검색.
- 관측: `find.byKey(toyVentureGo01SearchEmpty)` 안에 `'찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요'` 가 `findsOneWidget`. `toyVentureGo01SchoolPickButton` 이 `findsNothing`.

### TC-toy-venture-go-004 고른 학교가 다시 들어와도 골라져 있고 그사이 학교 정보가 밖으로 나가지 않는다
verifies: AC-toy-venture-go-004; oracle: widget

- 파일: `school_search_test.dart`
- 동작: TC-001 처럼 검색한 뒤 `'예시초등학교'` 줄의 `toyVentureGo01SchoolPickButton` 을 탭한다. 그다음 `fakeApi2`·`recorder2` 로 다시 들어온다.
- 관측(고른 직후): `toyVentureGo01SelectedSchoolBadge` 가 `findsOneWidget`, `store.loadSchool()` 의 `schoolCode` 가 `'7010001'`.
- 관측(다시 띄운 뒤):
  - 배지가 `findsOneWidget`, `'예시초등학교'` 가 `findsWidgets`, `toyVentureGo01LeaveDaysInput` 이 `findsOneWidget`
  - `fakeApi2` 의 호출 목록이 비어 있다
  - `recorder2` 의 매개변수 값 문자열에 `'7010001'`·`'예시초등학교'` 가 없다

### TC-toy-venture-go-005 범위 밖 연차 일수는 계산하지 않고 0 과 25 는 계산한다
verifies: AC-toy-venture-go-005; oracle: widget

- 파일: `leave_input_test.dart`
- 전제: `store` 에 `school` 이 저장돼 있다. `fetchCalendar` 는 `cal006` 을 돌려준다.
- 동작:
  - 연차 칸에 `'-1'`·`'26'`·`'2.5'` 를 차례로 넣는다. 그때마다 계산 버튼을 탭하고 `pumpAndSettle` 한다.
  - `'0'` 으로 계산한다. `toyVentureGo02EditInputsLink` 로 돌아온다.
  - `'25'` 로 계산한다.
- 관측(범위 밖 세 번마다):
  - `find.byType(PlanResultPage)` 가 `findsNothing`
  - `fetchCalendar` 호출 0회
  - `toyVentureGo01LeaveDaysHint` 의 `data` 가 `'0~25 사이 정수로 넣어 주세요'`
  - 그 Text 의 `style?.color` 가 `Theme.of(...).colorScheme.error`
- 관측(`'0'`·`'25'` 뒤): 각각 `PlanResultPage` 가 `findsOneWidget`.
- 관측(순수 함수): `parseLeaveDays` 가 `'-1'`·`'26'`·`'2.5'`·`''` 에 null, `'0'`→0, `'25'`→25.

### TC-toy-venture-go-006 연차 2일로 휴업일 둘을 이어 5일 구간이 나온다
verifies: AC-toy-venture-go-006; oracle: widget

- 파일: `plan_result_test.dart`
- 동작: `openResult(2)`.
- 관측:
  - `toyVentureGo02BreakRange` 가 `'2027-05-01 ~ 2027-05-05, 5일'`
  - `toyVentureGo02LeaveDates` 가 `'2027-05-03, 2027-05-04'`
  - `planBreak(today: 05-01, scheduleEnd: 05-09, holidays: {05-05}, schoolClosures: {05-03, 05-04}, leaveDays: 2)` 의 start·end·days·leaveDates 가 05-01·05-05·5·[05-03, 05-04]

### TC-toy-venture-go-007 연차 1일이면 그 안에서 가장 긴 3일 구간이 나온다
verifies: AC-toy-venture-go-007; oracle: widget

- 파일: `plan_result_test.dart`
- 동작: `openResult(1)`.
- 관측: BreakRange 가 `'2027-05-01 ~ 2027-05-03, 3일'`, LeaveDates 가 `'2027-05-03'`. 같은 자료의 `planBreak(leaveDays: 1)` 이 05-01~05-03, `leaveDates` [05-03].

### TC-toy-venture-go-008 연차 0일이면 길이가 같은 두 구간 가운데 이른 구간이 나온다
verifies: AC-toy-venture-go-008; oracle: widget

- 파일: `plan_result_test.dart`
- 동작: `openResult(0)`.
- 관측:
  - BreakRange 가 `'2027-05-01 ~ 2027-05-02, 2일'`
  - LeaveDates 의 `data` 가 `''`
  - LeaveUsed 가 `'연차 0일 사용'`
  - `planBreak(leaveDays: 0)` 이 05-01~05-02 이고 `leaveDates` 가 비어 있다

### TC-toy-venture-go-009 연차가 남아도 수업일에는 연차를 쓰지 않는다
verifies: AC-toy-venture-go-009; oracle: widget

- 파일: `plan_result_test.dart`
- 동작: `openResult(5)`.
- 관측:
  - BreakRange 가 `'2027-05-01 ~ 2027-05-05, 5일'`
  - LeaveUsed 가 `'연차 2일 사용'`
  - LeaveDates 에 `'2027-05-06'`·`'2027-05-07'` 이 없다
  - `planBreak(leaveDays: 5)` 의 `leaveUsed` 가 2

### TC-toy-venture-go-010 결과 화면 첫 화면에 구간·연차 날짜·쓴 일수가 함께 보인다
verifies: AC-toy-venture-go-010; oracle: widget

- 파일: `plan_result_test.dart`
- 전제: `physicalSize = const Size(390, 844)`·`devicePixelRatio = 1.0`. 스크롤하지 않는다.
- 동작: `openResult(2)`.
- 관측:
  - BreakRange·LeaveDates·LeaveUsed 의 `data` 가 `'2027-05-01 ~ 2027-05-05, 5일'`·`'2027-05-03, 2027-05-04'`·`'연차 2일 사용'`
  - 셋의 `tester.getRect(...)` 가 모두 `Rect.fromLTWH(0, 0, 390, 844)` 안에 든다

### TC-toy-venture-go-011 학사일정 자료 뒤 날짜는 미공개로 표시하고 계산에서 뺀다
verifies: AC-toy-venture-go-011; oracle: widget

- 파일: `plan_result_test.dart`
- 전제: `calendar = PlannerCalendar(scheduleEnd: 2027-05-04, schoolClosures: {05-03, 05-04}, holidays: {05-05, 05-09})`.
- 동작: `openResult(2, calendar: ...)`.
- 관측:
  - `find.text('2027-05-05 이후')` 가 `findsOneWidget`
  - `toyVentureGo02UnpublishedLabel` 의 `data` 가 `'학사일정 미공개'`
  - BreakRange 가 `'2027-05-01 ~ 2027-05-04, 4일'`
  - `planBreak(scheduleEnd: 05-04, holidays: {05-05, 05-09}, ..., leaveDays: 25)` 의 `end` 가 05-04 를 넘지 않는다

### TC-toy-venture-go-012 계산할 학사일정이 없으면 빈 결과 안내만 보인다
verifies: AC-toy-venture-go-012; oracle: widget

- 파일: `plan_result_test.dart`
- 전제: `calendar = PlannerCalendar(scheduleEnd: null, schoolClosures: {}, holidays: {05-05})`.
- 동작: `openResult(2, calendar: ...)`.
- 관측:
  - `toyVentureGo02NoScheduleMessage` 가 `'이 학교의 다음 학사일정이 아직 공개되지 않았어요'`
  - BreakRange·LeaveDates·LeaveUsed 가 `findsNothing`
  - `planBreak` 가 `scheduleEnd: null` 과 `scheduleEnd: 2027-04-30` 둘 다에서 null

### TC-toy-venture-go-013 휴업일 둘을 더하면 9일 구간으로 바뀌고 다시 들어와도 남는다
verifies: AC-toy-venture-go-013; oracle: widget

- 파일: `closure_override_test.dart`
- 동작:
  - `openResult(4)`.
  - `'2027-05-06'`·`'2027-05-07'` 줄의 `toyVentureGo02ClosureAddButton` 을 차례로 탭한다.
  - 다시 들어와 `openResult(4)`.
- 관측(처음): BreakRange 가 `'2027-05-01 ~ 2027-05-05, 5일'`.
- 관측(두 날을 더한 뒤):
  - BreakRange 가 `'2027-05-01 ~ 2027-05-09, 9일'`
  - LeaveDates 가 `'2027-05-03, 2027-05-04, 2027-05-06, 2027-05-07'`
  - `fetchCalendar` 호출 수가 늘지 않는다
  - `store.loadOverrides('7010001')` 의 `added` 가 {05-06, 05-07}
- 관측(다시 들어온 뒤): 결과가 `'2027-05-01 ~ 2027-05-09, 9일'`.

### TC-toy-venture-go-014 휴업일 하나를 빼면 그날을 아이 휴일로 보지 않는다
verifies: AC-toy-venture-go-014; oracle: widget

- 파일: `closure_override_test.dart`
- 동작: `openResult(2)` 뒤 `'2027-05-04'` 줄의 `toyVentureGo02ClosureRemoveButton` 을 탭한다.
- 관측:
  - BreakRange 가 `'2027-05-01 ~ 2027-05-03, 3일'`, LeaveDates 가 `'2027-05-03'`
  - `store.loadOverrides('7010001')` 의 `removed` 가 {05-04}
  - `ClosureOverrides().remove(05-04).apply({05-03, 05-04})` 가 {05-03}

### TC-toy-venture-go-015 결과 화면에 공지 확인 안내와 신고 링크가 있다
verifies: AC-toy-venture-go-015; oracle: widget

- 파일: `report_test.dart`
- 동작: `openResult(2)`.
- 관측: 다음 둘이 각 `findsOneWidget` 이다.
  - `toyVentureGo02NoticeCheck` 안의 `'학교 공지로 날짜를 확인하세요'`
  - `toyVentureGo02ReportLink` 안의 `'학사일정 오류 신고'`

### TC-toy-venture-go-016 신고는 사유를 골라야 보내지고 고른 뒤 접수 안내가 보인다
verifies: AC-toy-venture-go-016; oracle: widget

- 파일: `report_test.dart`
- 동작:
  - `openResult(2)` 뒤 `toyVentureGo02ReportLink` 를 탭한다.
  - 사유 없이 `toyVentureGo04ReportSubmitButton` 을 탭한다.
  - `toyVentureGo04ReasonNotFit` 을 탭하고 보내기를 탭한다.
- 관측:
  - `ReasonWrongSchedule`·`ReasonNotFit`·`ReasonOther` 안에 `'학사일정이 틀렸어요'`·`'추천이 우리 집과 맞지 않아요'`·`'기타'` 가 각 하나
  - 사유 전에는 보내기의 `onPressed == null` 이고 `toyVentureGo04ReportDone` 이 `findsNothing`
  - 고른 뒤 보내면 `toyVentureGo04ReportDone` 안에 `'신고가 접수됐어요'`
  - `fakeApi` 호출 수가 늘지 않는다

### TC-toy-venture-go-017 학교별 색인 페이지가 고유 주소로 열리고 사이트맵에 있다
verifies: AC-toy-venture-go-017; oracle: integration

- 파일: `school_index_page_test.dart`
- 전제: `makeHandler()`. `fakeNeis.findSchool('7010001')` 이 `school`, `allSchools()` 가 `[school]` 을 돌려준다.
- 동작: `GET /schools/7010001`, `GET /sitemap-schools.xml`.
- 관측(색인 페이지 응답):
  - 200 이고 `content-type` 이 `text/html` 로 시작한다
  - `<title>예시초등학교 재량휴업일</title>` 이 있다
  - `data-ux-key="ux.toy_venture_go.05.page_title"` 요소의 글자가 `예시초등학교 재량휴업일`
  - `05.closure_item` `<li>` 가 둘이고 글자가 `2027-05-03 (월)`·`2027-05-04 (화)`
- 관측(사이트맵 응답): 200 이고 `<loc>https://example.test/schools/7010001</loc>` 가 있다.
- 같은 값이 `renderSchoolIndexPage`·`renderSchoolSitemap` 을 바로 불러도 나온다.

### TC-toy-venture-go-018 색인 페이지에 3일 이상 구간과 필요한 연차 일수만 보인다
verifies: AC-toy-venture-go-018; oracle: integration

- 파일: `school_index_page_test.dart`
- 동작: `GET /schools/7010001`.
- 관측:
  - `05.break_hint` `<li>` 가 하나이고 글자가 `2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요`
  - 본문에 `2027-05-08` 이 없다
  - `breakHints(today: 05-01, scheduleEnd: 05-09, holidays: {05-05}, schoolClosures: {05-03, 05-04})` 가 `[BreakHint(05-01, 05-05, days 5, leaveNeeded 2)]` 하나

### TC-toy-venture-go-019 색인 페이지 버튼이 학교가 골라진 계산기를 연다
verifies: AC-toy-venture-go-019; oracle: widget

- 파일: `school_index_page_test.dart`
- 전제: `fakeApi.lookupSchool('7010001')` 이 `school`. 저장된 학교가 없다.
- 동작:
  - `renderSchoolIndexPage(...)` 에서 `05.calculate_link` `<a>` 의 `href` 와 글자를 읽는다.
  - `HolidayPlannerApp(..., initialSchoolCode: '7010001')` 로 띄운다.
- 관측:
  - `href` 가 `/?school=7010001`, 글자가 `내 연차로 계산하기`
  - `lookupSchool` 호출이 `['7010001']` 하나
  - 배지 `findsOneWidget`, `'예시초등학교'` `findsWidgets`, 연차 칸 `findsOneWidget`
  - `store.loadSchool()` 의 `schoolCode` 가 `'7010001'`

### TC-toy-venture-go-020 알림 칸의 가격 보기로 가격 안내·구매 버튼·이메일 칸이 열린다
verifies: AC-toy-venture-go-020; oracle: widget

- 파일: `alert_sheet_test.dart`
- 동작: `openResult(2)` 뒤 `toyVentureGo02PricingOpenButton` 을 탭한다.
- 관측(탭 전): `toyVentureGo02AlertTitle` 안에 `'학사일정이 바뀌면 알려 드려요'`, `PricingOpenButton` 안에 `'가격 보기'`.
- 관측(탭 뒤):
  - `toyVentureGo03PriceText` 안에 `textContaining('학년도 알림 이용권 3,900원')`
  - `toyVentureGo03PriceScope` 안에 `textContaining('고른 학교 한 곳')` 과 `textContaining('이메일로 알림')`
  - `PurchaseButton`·`EmailInput`·`ConsentCheckbox`·`SignupButton` 이 각 하나

### TC-toy-venture-go-021 구매 버튼은 주소를 바꾸지 않고 결제 미운영 안내와 이메일 칸 초점을 준다
verifies: AC-toy-venture-go-021; oracle: widget

- 파일: `alert_sheet_test.dart`
- 전제: `tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.navigation, ...)` 로 경로 보고를 목록에 쌓는다.
- 동작: `openResult(2)` 뒤 가격 보기를 탭한다. 목록을 비운다. `toyVentureGo03PurchaseButton` 을 탭한다.
- 관측:
  - `routeInformationUpdated` 보고가 없거나 모두 `location == '/'`
  - `fakeApi` 호출 수가 늘지 않는다
  - `PlanResultPage`·`AlertSheet` 가 각 하나
  - `toyVentureGo03NoPaymentNotice` 안에 `textContaining('아직 결제를 받지 않아요')`
  - `toyVentureGo03EmailInput` TextField 의 `focusNode!.hasFocus` 가 true

### TC-toy-venture-go-022 동의하고 올바른 이메일을 넣으면 등록 완료가 보인다
verifies: AC-toy-venture-go-022; oracle: widget

- 파일: `alert_sheet_test.dart`
- 동작:
  - 가격 보기를 연다.
  - 동의 칸을 탭하고 `'parent@example.com'` 을 넣는다.
  - 등록 버튼을 탭한다.
- 관측: `fakeApi.preregister` 호출이 `(email: 'parent@example.com', consent: true)` 하나. `toyVentureGo03SignupDone` 안에 `'등록됐어요'`.

### TC-toy-venture-go-023 동의가 없거나 이메일 꼴이 아니면 보내지 않고 이유를 보인다
verifies: AC-toy-venture-go-023; oracle: widget

- 파일: `alert_sheet_test.dart`
- 동작: (가) 동의 없이 `'parent@example.com'` 으로 등록. (나) 동의 칸을 탭하고 `'parent@'` 로 등록.
- 관측(화면):
  - (가) 뒤 `toyVentureGo03ConsentError` 안에 `'개인정보 수집·이용에 동의해 주세요'`
  - (나) 뒤 `toyVentureGo03EmailError` 안에 `'이메일 주소를 확인해 주세요'`
  - 두 경우 모두 `preregister` 0회, `SignupDone` `findsNothing`, `recorder` 에 `alert_signup_submit` 이 없다
- 관측(`validateSignup`):
  - `(email: 'parent@example.com', consent: false)` → `consentMissing`
  - `(email: 'parent@', consent: true)` → `invalidEmail`
  - `(email: 'parent@', consent: false)` → `consentMissing`

### TC-toy-venture-go-024 결과 화면이 처음 그려질 때 plan_calculated 가 한 번 정한 매개변수로 나간다
verifies: AC-toy-venture-go-024; oracle: widget; observes: EVT-toy-venture-go-02

- 파일: `analytics_events_test.dart`
- 동작: `openResult(2)` 뒤 `'2027-05-06'` 줄의 휴업일 더하기를 탭한다.
- 관측:
  - `'plan_calculated'` 기록이 하나다
  - 매개변수가 정확히 `{'region_code': 'B10', 'school_level': 'elementary', 'leave_days': 2, 'max_streak_days': 5}`
  - 보정 뒤에도 기록은 하나다

### TC-toy-venture-go-025 나머지 다섯 이벤트가 정한 때에 그 순서로 한 번씩 나간다
verifies: AC-toy-venture-go-025; oracle: widget; observes: EVT-toy-venture-go-01, EVT-toy-venture-go-03, EVT-toy-venture-go-04, EVT-toy-venture-go-05, EVT-toy-venture-go-06

- 파일: `analytics_events_test.dart`
- 전제: 저장된 학교가 없다. `searchSchools` 는 `schools3`, `fetchCalendar` 는 `cal006`, `preregister` 는 성공한다.
- 동작(단계마다 `pumpAndSettle`):
  1. 앱을 띄운다.
  2. `'예시'` 로 검색해 `'예시초등학교'` 를 고른다.
  3. 연차 `'2'` 로 계산한다.
  4. `toyVentureGo02ReportLink` 를 탭하고 `toyVentureGo04ReportCloseButton` 으로 닫는다.
  5. 가격 보기를 탭한다.
  6. 구매 버튼을 탭한다.
  7. 동의 칸을 탭하고 `'parent@example.com'` 으로 등록한다.
- 관측:
  - `'plan_calculated'` 를 뺀 이름 목록이 정확히 `['school_select_view', 'schedule_report_click', 'pricing_view', 'purchase_intent_click', 'alert_signup_submit']`
  - `'school_select_view'` 가 첫 기록이다
  - 다섯 기록의 매개변수가 모두 비어 있다

### TC-toy-venture-go-026 브라우저 쪽 요청은 모두 자기 서버의 /api/ 로만 가고 응답에 인증키가 없다
verifies: AC-toy-venture-go-026; oracle: integration

- 파일: `api_boundary_test.dart`
- 전제(클라이언트):
  - `MockClient` 가 받은 `Request` 를 쌓고 정상 JSON 을 돌려준다.
  - `api = HttpPlannerApi(client: mock, baseUri: Uri.parse('https://example.test/'))`.
- 전제(서버):
  - `HttpNeisSource(client: upstreamMock, apiKey: 'NEIS-TEST-KEY-1234')` 와 `HttpKasiHolidaySource(client: upstreamMock, serviceKey: 'KASI-TEST-KEY-5678')` 를 넣은 `createApiHandler` 를 쓴다.
  - `upstreamMock` 은 NEIS·특일 정보 꼴의 고정 응답을 돌려준다.
- 동작:
  - `api.searchSchools('예시')`·`lookupSchool('7010001')`·`fetchCalendar(school, 2027-05-01)`·`preregister(email: 'parent@example.com', consent: true)` 를 부른다.
  - 서버에는 `POST /api/schools/search`·`/api/schools/lookup`·`/api/calendar` 와 `GET /schools/7010001` 을 보낸다.
- 관측:
  - `mock` 이 받은 요청이 넷이다. 모두 `host == 'example.test'` 이고 `path` 가 `/api/` 로 시작한다.
  - `open.neis.go.kr`·`apis.data.go.kr` 로 간 요청은 0건이다.
  - 서버 응답 본문 넷에 `'NEIS-TEST-KEY-1234'`·`'KASI-TEST-KEY-5678'` 이 없다.

### TC-toy-venture-go-027 요청 중에는 진행 표시가 보이고 같은 버튼을 다시 누를 수 없다
verifies: AC-toy-venture-go-027; oracle: widget

- 파일: `request_state_test.dart`
- 전제: `searchSchools`·`fetchCalendar`·`preregister` 가 각 2초 뒤에 응답한다.
- 동작: 세 경우 모두 같은 순서로 한다. 버튼 탭 → `pump(1s)` → 다시 탭 → `pump(1s)` → `pumpAndSettle`.
  - (가) 검색
  - (나) 학교를 고르고 연차 `'2'` 로 계산
  - (다) 가격 보기 → 동의·이메일 → 등록
- 관측:
  - 1초 시점에 `SchoolSearchButton`·`CalculateButton`·`SignupButton` 의 `onPressed == null` 이다.
  - 그 버튼 안에 `CircularProgressIndicator` 와 `'찾는 중'`·`'계산하는 중'`·`'등록하는 중'` 이 있다.
  - 메서드 호출 수가 1 이다.
  - 응답 뒤에는 진행 표시가 없다.

### TC-toy-venture-go-028 계산이 실패하면 입력을 남긴 채 다시 시도로 결과를 연다
verifies: AC-toy-venture-go-028; oracle: widget

- 파일: `request_state_test.dart`
- 전제: `store` 에 `school` 이 저장돼 있다. `fetchCalendar` 가 처음에는 `PlannerServerError(502)` 를 던진다.
- 동작: 연차 `'2'` 로 계산한다. 그다음 `fetchCalendar` 가 `cal006` 을 돌려주게 바꾸고 `toyVentureGo01RetryButton` 을 탭한다.
- 관측(실패 뒤):
  - `toyVentureGo01RequestError` 가 `'잠시 후 다시 시도해 주세요'`
  - RetryButton 안에 `'다시 시도'`
  - 배지가 하나
  - 연차 칸 글자가 `'2'`
- 관측(다시 시도 뒤): `PlanResultPage` 가 하나이고 `fetchCalendar` 호출 둘의 인자가 같다.

### TC-toy-venture-go-029 연결이 끊기면 검색어와 이메일을 남긴 채 연결 안내가 보인다
verifies: AC-toy-venture-go-029; oracle: widget

- 파일: `request_state_test.dart`
- 전제: `searchSchools`·`preregister` 가 `PlannerOffline()` 을 던지고, `fetchCalendar` 는 `cal006` 을 돌려준다.
- 동작:
  - (가) 저장된 학교 없이 `'예시'` 로 검색한다.
  - (나) `openResult(2)` → 가격 보기 → 동의 → `'parent@example.com'` → 등록.
- 관측(가): `toyVentureGo01RequestError` 가 `'연결이 끊겼어요'`, RetryButton 이 하나, 검색 칸 글자가 `'예시'`.
- 관측(나):
  - `toyVentureGo03RequestError` 안에 `'연결이 끊겼어요'`
  - `toyVentureGo03RetryButton` 이 하나
  - 이메일 칸 글자가 `'parent@example.com'`
  - `recorder` 에 `alert_signup_submit` 이 없다

### TC-toy-venture-go-030 삭제 절차 한 번으로 사전 등록 이메일이 모두 지워진다
verifies: AC-toy-venture-go-030; oracle: integration

- 파일: `preregistration_server_test.dart`
- 전제: `InMemoryPreregistrationStore()` 에 a·b·c `@example.com` 셋을 `add`.
- 동작: `deleteAll()` 한 번.
- 관측: 돌려준 값이 3, `count()` 가 0, `documents` 가 비어 있다.

### TC-toy-venture-go-034 서버가 사전 등록을 이메일 칸 하나로 저장하고 조건이 안 맞으면 거절한다
verifies: AC-toy-venture-go-022, AC-toy-venture-go-023; oracle: integration

- 파일: `preregistration_server_test.dart`
- 동작: `POST /api/preregistrations` 에 다음 넷을 차례로 보낸다.
  1. `{"email": "parent@example.com", "consent": true}`
  2. `{"email": "parent@example.com", "consent": false}`
  3. `{"email": "parent@", "consent": true}`
  4. 본문 `not json`
- 관측:
  - 1번은 201 이고 `documents` 가 `[{'email': 'parent@example.com'}]` 다.
  - 2번은 400 `consent_required`, 3번은 400 `invalid_email`, 4번은 400 `bad_request` 다.
  - 넷을 보낸 뒤 `count()` 가 1 이다.

### TC-toy-venture-go-035 NEIS 학교 검색 응답에서 초·중·고만 남기고 유치원은 뺀다
verifies: AC-toy-venture-go-001; oracle: integration

- 파일: `neis_source_test.dart`
- 전제: `MockClient` 가 NEIS `schoolInfo` 꼴 응답(`{"schoolInfo": [{"head": [...]}, {"row": [...]}]}`)을 돌려준다. 행 넷의 `SCHUL_NM`/`SCHUL_KND_SC_NM` 은 다음과 같다.
  - 예시초등학교/초등학교
  - 예시중학교/중학교
  - 예시고등학교/고등학교
  - 예시유치원/유치원
- 행마다 `SD_SCHUL_CODE`·`ATPT_OFCDC_SC_CODE`(`B10`)·`ATPT_OFCDC_SC_NM`(`서울특별시교육청`)이 있다.
- 동작: `HttpNeisSource(client: mock, apiKey: 'k').searchSchools('예시')`.
- 관측:
  - 셋을 돌려주고 `level` 이 elementary·middle·high 다.
  - `officeCode` 는 `B10`, `officeName` 은 `서울특별시교육청` 이다.
  - 유치원이 없다.

### TC-toy-venture-go-036 학사일정 응답에서 휴업일과 마지막 날을 읽어 계산 자료로 돌려준다
verifies: AC-toy-venture-go-006, AC-toy-venture-go-011; oracle: integration

- 파일: `neis_source_test.dart`
- 전제(NEIS 응답): `MockClient` 가 `SchoolSchedule` 꼴 응답을 돌려준다. 행의 `AA_YMD`/`SBTR_DD_SC_NM` 은 `20270503`/`휴업일`, `20270504`/`휴업일`, `20270430`/`해당없음` 이다.
- 전제(서버):
  - `fakeNeis.fetchSchedule` 이 `NeisSchedule(closures: {05-03, 05-04}, lastDate: 2027-05-04)` 를 돌려준다.
  - `fakeHolidays.holidaysOfYear(2027)` 이 `{05-05, 05-09}` 를 돌려준다.
- 동작:
  - `HttpNeisSource(...).fetchSchedule(school, 2027-04-30, 2027-10-30)` 을 부른다.
  - 처리기에 `POST /api/calendar {"school": school.toJson(), "from": "2027-05-01"}` 를 보낸다.
- 관측(`fetchSchedule`): `closures` 가 {05-03, 05-04}, `lastDate` 가 2027-05-04.
- 관측(처리기): 200 이다. `PlannerCalendar.fromJson` 으로 읽으면 `scheduleEnd` 2027-05-04, `schoolClosures` {05-03, 05-04} 이고 `holidays` 에 05-05 가 든다.

### TC-toy-venture-go-037 클라이언트가 전송 실패와 서버 오류를 두 예외로 나눈다
verifies: AC-toy-venture-go-028, AC-toy-venture-go-029; oracle: integration

- 파일: `api_boundary_test.dart`
- 동작(클라이언트): `mock` 을 아래 셋으로 두고 그때마다 `fetchCalendar(school, 2027-05-01)` 을 부른다.
  - (가) `http.ClientException` 을 던진다
  - (나) 502 를 돌려준다
  - (다) 200 에 JSON 이 아닌 본문을 돌려준다
- 동작(서버): `fakeNeis.fetchSchedule` 이 `UpstreamFailure` 를 던지게 두고 `POST /api/calendar` 를 보낸다.
- 관측(클라이언트):
  - (가) `PlannerOffline`
  - (나) `statusCode == 502` 인 `PlannerServerError`
  - (다) `PlannerServerError`
  - 다른 예외는 없다
- 관측(서버): 502 `{"error": "upstream"}`.

### TC-toy-venture-go-101 배포된 첫 주소에 정적 랜딩 본문이 있다
oracle: device_manual; web-path: /

- 동작: 배포 미리보기에서 `/` 를 연다. 자바스크립트를 끈 탭에서도 연다.
- 관측: 200 이고 첫 응답 HTML 의 `<main id="seo-landing">` 안에 「가족 연휴 계산기」 가 있다. JS 를 켜면 계산기 첫 화면이 뜬다.

### TC-toy-venture-go-102 배포된 FAQ 주소에 재량휴업일 본문이 있다
oracle: device_manual; web-path: /faq

- 관측: `/faq` 가 200 이고 첫 응답 HTML 본문에 「재량휴업일」 이 있다.

### TC-toy-venture-go-103 배포된 계산기가 외부 API 를 바로 부르지 않고 산출물에 인증키가 없다
verifies: AC-toy-venture-go-026; oracle: device_manual; web-path: /

- 관측:
  - Network 기록에 `open.neis.go.kr`·`apis.data.go.kr` 로 가는 요청이 0건이다.
  - 계산 요청은 같은 사이트의 `/api/` 로 간다.
  - `build/web/` 의 어느 파일에도, Network 응답 본문에도 두 키 값이 없다.

## 3. 비기능 검증

### TC-toy-venture-go-031 배포 미리보기에서 계산 요청부터 결과까지 p90 3초 이하다
verifies: AC-toy-venture-go-031, NFR-toy-venture-go-01; oracle: device_manual; web-path: /

- 조건: Chrome 「Fast 4G」, CPU 「4x slowdown」. 연차 2 로 10회 계산한다. 회마다 클릭부터 추천 구간 카드의 첫 프레임까지 잰다.
- 기준: 9번째 값이 3.0초 이하.

### TC-toy-venture-go-032 360 픽셀 너비에서 세 페이지 모두 가로 스크롤이 없다
verifies: AC-toy-venture-go-032, NFR-toy-venture-go-02; oracle: device_manual; web-path: /

- 조건: 너비 360px. 다음 넷에서 `document.documentElement.scrollWidth` 를 읽는다.
  - 검색 화면
  - 결과 화면
  - 가격 보기를 연 상태
  - 색인 페이지
- 기준: 모두 360 이하.

### TC-toy-venture-go-033 이벤트 매개변수와 서버 로그에 학교 코드·이름·이메일이 없다
verifies: AC-toy-venture-go-033, NFR-toy-venture-go-03; oracle: integration

- 파일: `privacy_log_test.dart`
- 측정(화면): TC-025 의 동작을 그대로 한 뒤 `recorder` 의 이름과 매개변수 값을 문자열로 모은다.
- 측정(서버): `makeHandler()` 의 `RecordingServerLogger` 로 다음 요청을 보낸 뒤 `logger.lines` 를 모은다.
  - `POST /api/schools/search {"query": "예시초"}`
  - `POST /api/schools/lookup {"schoolCode": "7010001"}`
  - `POST /api/calendar`
  - `POST /api/preregistrations {"email": "parent@example.com", "consent": true}`
  - `GET /schools/7010001`
  - 외부 실패를 일으킨 `POST /api/calendar`
- 기준:
  - 모은 문자열에 `'7010001'`·`'예시초등학교'`·`'예시초'`·`'parent@example.com'` 이 0회 나온다.
  - 외부 실패 요청의 응답은 502 `{"error": "upstream"}` 이고 그 로그 줄에 `upstream` 이 있다.

### TC-toy-venture-go-038 360 논리 픽셀 너비에서 화면 넷이 넘치지 않는다
verifies: NFR-toy-venture-go-02; oracle: widget

- 파일: `layout_test.dart`
- 측정: `physicalSize = const Size(360, 800)`·`devicePixelRatio = 1.0`. 다음 상태마다 `pumpAndSettle` 한다.
  - (가) TC-001 의 검색 결과
  - (나) `openResult(2)`
  - (다) 가격 보기를 연 상태
  - (라) 신고 대화 상자를 연 상태
- 기준: 각 상태 뒤 `tester.takeException()` 이 null 이다.

## 4. 실행 환경

- 자동 TC 는 모두 `test/acceptance/toy_venture_go/` 아래에 둔다.
- 실행 명령: `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`(CIC-0005).
- 시험 의존: `package:flutter_test`, `package:shelf`(`Request`), `package:http/testing.dart`(`MockClient`). 외부 API·Firestore·GA4 를 부르지 않는다.

## 5. 회귀 보존

- `test/` 아래 기존 시험 전부(`flutter test --exclude-tags acceptance`)가 그대로 green 이어야 한다.
- 이 에픽은 공용 `web/index.html` 을 고치지 않는다.
- 새 의존 패키지를 더한 뒤 `flutter analyze` 가 경고 없이 지나야 한다.

## N. Notes

- 2026-10-28 S4a 첫 반복에서 승인된 테스트 계획을 옮겼다. 기대 값과 화면 문구는 원문 그대로이고, 되풀이되는 Key 이름은 접두(`toyVentureGo0N`)를 줄여 적은 곳이 있다. 다르게 읽히면 Product 정본이 이긴다.
