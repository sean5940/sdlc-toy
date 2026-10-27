# TASK-0a 맥락: 스텁 시그니처와 인수 테스트 TC

S4b 워커는 Product 를 읽지 못한다. 이 파일은 승인된 S3 묶음(brief.md 3절의 ADR-0003 blob 55d8f6f, test-plan blob e326d47)에서 이 task 에 필요한 부분을 옮긴 것이다. 정본은 Product 원문이다.

## 1. ADR-0003 6절 공개 API 시그니처 (원문)

```text
lib/closure_calendar/library.dart
  sealed class RegularClosureRule
  class NthWeekdayRule extends RegularClosureRule
    const NthWeekdayRule({required this.weekday, required this.nths})
    final int weekday          // DateTime.monday..DateTime.sunday
    final List<int> nths       // 1 부터. 첫째 = 그 달 1일 이후 처음 오는 그 요일
  class LastWeekdayRule extends RegularClosureRule
    const LastWeekdayRule({required this.weekday})
    final int weekday
  class Library
    const Library({required this.id, required this.listLabel, required this.calendarLabel,
                   required this.officialUrl, required this.rule, this.closesOnHolidays = true})
    final String id            // 'doksan' | 'gasan' | 'geumnarae' | 'siheung'
    final String listLabel     // '독산도서관' 등. 체크 목록 문구
    final String calendarLabel // '독산' 등. 날짜 칸 문구
    final String officialUrl
    final RegularClosureRule rule
    final bool closesOnHolidays
  const List<Library> geumcheonLibraries   // 순서: doksan, gasan, geumnarae, siheung

lib/closure_calendar/holidays.dart
  const Set<int> bundledHolidayYears = {2026, 2027};
  const Set<String> bundledHolidayIsoDates   // 'YYYY-MM-DD'. 2026·2027 법정공휴일과 대체공휴일. '2026-12-25' 를 포함한다

lib/closure_calendar/closure_dates.dart
  import 'library.dart'; import 'holidays.dart';
  Set<int> closureDaysInMonth(Library library, int year, int month,
                              {Set<String> holidays = bundledHolidayIsoDates})
  // 그 달의 정기 휴관일 ∪ (closesOnHolidays 이면 holidays 가운데 그 달 날짜). 값은 일(1..31). 예외를 던지지 않는다
  // 예: closureDaysInMonth(doksan, 2026, 11) == {2, 16}; closureDaysInMonth(gasan, 2026, 12) 는 25 를 포함한다

lib/closure_calendar/analytics.dart
  const String libraryToggleEvent = 'library_toggle';
  const String pricingViewEvent = 'pricing_view';
  const String alertMonthlyPlan = 'alert_monthly';
  abstract interface class ClosureAnalytics
    void logEvent(String name, Map<String, Object> parameters)
  class NoopClosureAnalytics implements ClosureAnalytics
    const NoopClosureAnalytics()

lib/closure_calendar/ga4_analytics.dart
  export 'ga4_analytics_stub.dart' if (dart.library.js_interop) 'ga4_analytics_web.dart';
  ClosureAnalytics createGa4Analytics()   // 두 파일이 같은 시그니처로 정의한다
  // web: 전역 gtag 가 함수면 gtag('event', name, parameters), 아니면 no-op. 예외를 던지지 않는다
  // stub: const NoopClosureAnalytics()

lib/closure_calendar/calendar_keys.dart
  import 'package:flutter/widgets.dart';   // Key
  Key libraryToggleKey(String libraryId)   // Key('closure.library_toggle.<id>')
  Key dayCellKey(int day)                  // Key('closure.day.<day>')
  Key officialLinkKey(String libraryId)    // Key('closure.official_link.<id>')
  const Key selectPromptKey = Key('closure.select_prompt');
  const Key closureNoticeKey = Key('closure.notice');
  const Key pricingPanelKey = Key('closure.pricing_panel');
  const Key pricingTextKey = Key('closure.pricing_text');

lib/closure_calendar/closure_calendar_page.dart
  import 'package:flutter/material.dart'; import 'package:url_launcher/link.dart';
  class ClosureCalendarPage extends StatefulWidget
    const ClosureCalendarPage({super.key, required this.analytics, this.today,
                               this.libraries = geumcheonLibraries})
    final ClosureAnalytics analytics
    final DateTime? today        // null 이면 initState 의 DateTime.now()
    final List<Library> libraries
  // 처음에는 아무 도서관도 선택되지 않는다. 그리는 위젯:
  //   CheckboxListTile(key: libraryToggleKey(id), title: Text(listLabel), value: 선택 여부)    도서관마다
  //   Text('도서관을 골라 주세요', key: selectPromptKey)            선택이 0 일 때만
  //   그 달 1..말일 칸마다 위젯(key: dayCellKey(d)) 안에 Text('<d>') 와 그날 쉬는 선택 도서관의 Text(calendarLabel)
  //   Text('정기 휴관 기준이며 임시 휴관은 각 도서관 공식 페이지에서 확인하세요', key: closureNoticeKey)
  //   Link(key: officialLinkKey(id), uri: Uri.parse(officialUrl), builder: … Text('<listLabel> 공식 안내'))  도서관마다
  //   ExpansionTile(key: pricingPanelKey, title: Text('휴관 전날 알림'), initiallyExpanded: false,
  //                 children: [Text('휴관 전날 알림 월 1,000원, 준비 중', key: pricingTextKey)])
  //   가격 안내 칸 안에 TextField·버튼을 두지 않는다
  // 체크 켬: setState 뒤 analytics.logEvent(libraryToggleEvent, {'library_id': id, 'selected_count': 선택 수}) 한 번. 끔: 보내지 않는다
  // 펼침: analytics.logEvent(pricingViewEvent, {'plan': alertMonthlyPlan}) 한 번. 접음: 보내지 않는다
  // logEvent 의 예외는 잡아 버린다. 화면 갱신과 오류 표시에 영향이 없다

lib/closure_calendar/closure_calendar_app.dart
  class ClosureCalendarApp extends StatelessWidget
    const ClosureCalendarApp({super.key, required this.analytics, this.today})
    // MaterialApp(title: '금천구 구립도서관 휴관일 달력', home: ClosureCalendarPage(analytics: analytics, today: today))

lib/main_closure_calendar.dart
  void main()   // runApp(ClosureCalendarApp(analytics: createGa4Analytics()))
```

## 2. 스텁 값 규칙

- `geumcheonLibraries` 는 ADR-0003 2절 표 그대로 채운다(계약 데이터다). `officialUrl` 은 4곳 모두 `https://www.geumcheon.go.kr/edu/contents.do?key=1809`, `closesOnHolidays` 는 기본값 true.

| id | listLabel | calendarLabel | rule |
|---|---|---|---|
| doksan | 독산도서관 | 독산 | `NthWeekdayRule(weekday: DateTime.monday, nths: [1, 3])` |
| gasan | 가산도서관 | 가산 | `NthWeekdayRule(weekday: DateTime.monday, nths: [2, 4])` |
| geumnarae | 금나래도서관 | 금나래 | `LastWeekdayRule(weekday: DateTime.sunday)` |
| siheung | 시흥도서관 | 시흥 | `NthWeekdayRule(weekday: DateTime.friday, nths: [1, 3])` |

- listLabel 의 「금나래도서관」·「시흥도서관」 은 ADR 이 「금나래…」·「시흥…」 으로 줄여 적은 것을 「<짧은 이름>도서관」 꼴로 맞춘 값이다. 인수 테스트는 이 상수에서 listLabel 을 읽어 쓰고 글자를 다시 적지 않는다.
- `bundledHolidayIsoDates = <String>{}`(TASK-1 이 채운다), `closureDaysInMonth` 는 `<int>{}`, `ClosureCalendarPage` State 의 `build` 는 `const Scaffold()`, 두 `createGa4Analytics()` 는 `const NoopClosureAnalytics()`.
- Key 함수·상수와 이벤트 이름 상수는 위 원문 값 그대로다.

## 3. 인수 테스트 TC (테스트 계획 원문 요지)

공통 준비:

- 파일은 `test/acceptance/toy_lite_forced/` 아래, 파일마다 머리에 `@Tags(['acceptance'])` 와 `library;`. 테스트 이름 앞머리가 TC-ID 다(예: `testWidgets('TC-toy-lite-forced-002 독산만 켜면 11월 2일·16일에 독산', ...)`). 태그에 TC-ID 를 두지 않는다.
- 화면: `tester.pumpWidget(ClosureCalendarApp(analytics: recorder, today: DateTime(2026, M, 10)))`. `recorder` 는 시험 파일 안의 `ClosureAnalytics` 가짜로 `(name, parameters)` 를 목록에 쌓는다.
- 화면 크기: `tester.view.physicalSize = const Size(1080, 4000)`, `tester.view.devicePixelRatio = 1.0`, `addTearDown(tester.view.reset)`.
- 체크: `await tester.tap(find.byKey(libraryToggleKey(id))); await tester.pumpAndSettle();` 펼침: `await tester.tap(find.byKey(pricingPanelKey)); await tester.pumpAndSettle();`
- 날짜 칸 안 이름: `find.descendant(of: find.byKey(dayCellKey(d)), matching: find.text(label))`. 짧은 이름 넷(독산·가산·금나래·시흥)을 `labels` 라 부른다.
- 탭하기 전에 대상 위젯을 `expect(…, findsOneWidget)` 로 먼저 단언해 스텁에서 assertion 실패로 끝나게 한다.
- import: `lib/closure_calendar/` 의 `library.dart`·`closure_dates.dart`·`analytics.dart`·`ga4_analytics.dart`·`calendar_keys.dart`·`closure_calendar_app.dart`, `package:url_launcher/link.dart`, `package:flutter/cupertino.dart`. 패키지 이름은 `sdlc_toy`.

| TC | 전제·동작 | 관측 결과 |
|---|---|---|
| TC-toy-lite-forced-001 | 11월, 탭 없음 | `find.text('도서관을 골라 주세요')`·`find.byKey(selectPromptKey)` findsOneWidget. d=1..30 마다 `dayCellKey(d)` findsOneWidget 이고 칸 안 `labels` 모두 findsNothing. 모든 `libraryToggleKey(id)` 의 `CheckboxListTile.value` false |
| TC-toy-lite-forced-002 | 11월, doksan 탭, 관측 뒤 한 번 더 탭 | 켠 뒤 `dayCellKey(2)`·`dayCellKey(16)` 안 '독산' 각 findsOneWidget, 나머지 칸 '독산' findsNothing, 모든 칸 '가산'·'금나래'·'시흥' findsNothing. 끈 뒤 모든 칸 `labels` findsNothing. `closureDaysInMonth(geumcheonLibraries[0], 2026, 11)` 이 `{2, 16}` |
| TC-toy-lite-forced-003 | 12월, doksan·gasan 차례로 탭 | `dayCellKey(25)` 안 '독산'·'가산' 각 findsOneWidget, '금나래'·'시흥' findsNothing |
| TC-toy-lite-forced-004 | 11월, 탭 없음 | `tester.widget<Text>(find.byKey(closureNoticeKey)).data` 가 `'정기 휴관 기준이며 임시 휴관은 각 도서관 공식 페이지에서 확인하세요'`. 4곳마다 `officialLinkKey(id)` findsOneWidget, `tester.widget<Link>(…).uri` 가 null 아님·scheme `https`·host 비어 있지 않음. 각 링크 안 `'<listLabel> 공식 안내'` findsOneWidget. 주소 값 자체는 보지 않는다 |
| TC-toy-lite-forced-005 | 11월. 펼치기 전 `pricingTextKey` findsNothing 확인, `pricingPanelKey` 탭 | `pricingTextKey` Text 가 `'휴관 전날 알림 월 1,000원, 준비 중'`. `find.descendant(of: find.byKey(pricingPanelKey), matching: m)` 이 `find.bySubtype<EditableText>()`·`<ButtonStyleButton>`·`<IconButton>`·`<FloatingActionButton>`·`<MaterialButton>`·`<CupertinoButton>` 마다 findsNothing(`find.byType` 이 아니라 `find.bySubtype`). 오라클 자체 확인: `ExpansionTile(key: pricingPanelKey, children: [FilledButton(onPressed: () {}, child: Text('결제'))])` 를 띄우면 버튼 matcher 가 findsOneWidget. 펼침 머리줄(ListTile·InkWell·아이콘)은 matcher 에 넣지 않는다 |
| TC-toy-lite-forced-006 | 11월, recorder. doksan 탭 후 길이 n 기록, gasan 탭, 관측 뒤 gasan·doksan 탭 | gasan 켠 뒤 새 기록 정확히 하나 `('library_toggle', {'library_id': 'gasan', 'selected_count': 2})`(int). 두 번 끈 뒤 길이 n + 1 그대로 |
| TC-toy-lite-forced-007 | 11월, recorder 빈 상태, `pricingPanelKey` 탭 | 기록 정확히 하나 `('pricing_view', {'plan': 'alert_monthly'})` |
| TC-toy-lite-forced-008 | 11월. (가) `logEvent` 가 늘 예외를 던지는 가짜, (나) `createGa4Analytics()` 결과. 두 테스트 이름 모두 같은 TC-ID 로 시작. doksan 탭, `pricingPanelKey` 탭 | TC-002 켠 뒤 표시와 같음(2일·16일에만 '독산'). `pricingTextKey` 문구 같음. `tester.takeException()` null, `ErrorWidget`·`SnackBar`·`Dialog` findsNothing, doksan `CheckboxListTile.value` true |

- `baseline: green` TC 가 없다. 모든 TC 가 스텁에서 red 여야 한다.
