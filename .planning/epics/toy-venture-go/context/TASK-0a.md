---
doc-type: task-context
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: toy-venture-go
task-id: TASK-0a
input-docs:
  - .planning/epics/toy-venture-go/brief.md
related:
  - .planning/epics/toy-venture-go/tasks/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a 맥락: ADR-0004 결정 요지와 공개 API 시그니처

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 ADR-0004(`decisions/adr/0004-holiday-planner-architecture.md`, brief 4절 승인 blob `62b22a4b`)의 2절 결정 요지와 6절 시그니처를 옮긴 사본이다. 정본은 Product 의 ADR 이다. 이 에픽의 모든 task 가 이 파일의 시그니처를 기준으로 쓴다.

## 1. 결정 요지 (ADR-0004 2절)

- 계산기 화면은 새 진입점 `lib/main_holiday_planner.dart` 를 둔 Flutter web 정적 빌드다. 외부 API 호출·학교별 색인 페이지·사전 등록은 같은 저장소의 Dart(shelf) 서버 `bin/holiday_planner_server.dart` 하나가 맡는다. 이 서버는 Cloud Run `holiday-planner-api`(`asia-northeast3`)에서 돌고 Firebase Hosting rewrite 뒤에 붙는다. 사전 등록 이메일은 Firestore 컬렉션 `preregistrations` 에 둔다.
- Hosting rewrite: `/api/**`·`/schools/**`·`/sitemap-schools.xml` → 서버. 나머지는 정적이고 `cleanUrls: true` 다.
- 빌드: `sh tool/build_holiday_planner_web.sh` 가 `flutter build web --release -t lib/main_holiday_planner.dart --dart-define=GA4_MEASUREMENT_ID=$GA4_MEASUREMENT_ID` 뒤 `web_holiday_planner/` 의 정적 파일(`index.html`·`faq.html`·`robots.txt`·`llms.txt`·`sitemap.xml`·`sitemap-pages.xml`)을 `build/web/` 에 덮어쓴다. 그 안의 `__SITE_BASE_URL__` 은 `SITE_BASE_URL` 값으로 바꾼다. 공용 `web/index.html` 은 고치지 않는다(다른 에픽 toy-lite-forced 가 쓴다).
- 서버 이미지: `Dockerfile.holiday_planner_server` 가 Flutter SDK 이미지에서 `flutter pub get` 뒤 `dart compile exe bin/holiday_planner_server.dart` 로 만든 실행 파일을 `debian:stable-slim`(ca-certificates 포함)에 담는다.
- 계산 규칙(부연 4): 부모 휴일 = 토·일 ∪ 공휴일·대체공휴일. 아이 휴일 = 부모 휴일 ∪ 학교 휴업일(보정 뒤). 연차가 필요한 날 = 아이 휴일이면서 부모 휴일이 아닌 날. 계산 기간 [오늘, 학사일정 마지막 날] 안에서 아이 휴일만 이어진 구간 가운데, 연차가 필요한 날 수가 입력 연차 일수 이하인 가장 긴 연속 구간을 고른다. 길이가 같으면 시작일이 가장 이른 것이다(구간마다 두 포인터). 계산 기간이 비면 `null` 이다.
- NEIS(부연 5): 학사일정 `SchoolSchedule` 을 오늘부터 548일 뒤까지 받는다. `SBTR_DD_SC_NM == '휴업일'` 인 날이 학교 휴업일이고, 받은 행 가운데 가장 늦은 `AA_YMD` 가 학사일정 마지막 날이다. 공휴일은 특일 정보 `getRestDeInfo` 의 `isHoliday == Y` 이고 해마다 서버 메모리에 24시간 둔다. 학교 목록은 `schoolInfo` 에서 `SCHUL_KND_SC_NM` 이 초등학교·중학교·고등학교인 것만 쓴다.
- 저장(부연 6): 고른 학교와 학교별 보정은 `shared_preferences`(웹에서는 localStorage)에 둔다. 다시 들어올 때 서버를 부르지 않는다.
- 새지 않게(부연 7): 학교 코드·검색어·이메일은 POST 본문으로만 보낸다. 서버 로그는 `ServerLogger` 하나로 경로 틀·상태·걸린 시간·오류 종류만 적는다. `/schools/<code>` 응답에는 `Cache-Control: public, max-age=3600, s-maxage=86400` 을 단다.
- 색인 페이지 → 계산기(부연 8): `/?school=<code>` 로 들어오면 `POST /api/schools/lookup` 뒤 저장하고, `history.replaceState` 로 주소를 `/` 로 바꾼다. GA4 는 자동 page_view 를 끄고 `page_location` 을 사이트 루트로 고정한다.
- GA4 와 동의(부연 9): 측정 ID 는 `--dart-define=GA4_MEASUREMENT_ID` 로 받는다. 값이 비면 no-op 이다. localStorage `analytics_consent == 'granted'` 일 때만 gtag.js 를 그때 처음 불러온다. 동의 전 이벤트는 버리고, 거절하면 끝까지 보내지 않는다. `logEvent` 는 예외를 던지지 않는다.
- 화면 Key(부연 10): `ux/keys.md` 의 Key 마다 `lib/holiday_planner/ui/ux_keys.dart` 에 `Key` 상수 하나를 둔다. 같은 요소에 `Semantics(identifier: <코드 Key 문자열>)` 를 달고, 앱 시작 때 `SemanticsBinding.instance.ensureSemantics()` 를 부른다. 색인 페이지 HTML 은 `data-ux-key` 속성을 쓴다.
- 오류(부연 11): 전송 실패는 `PlannerOffline`(「연결이 끊겼어요」), 2xx 가 아니거나 읽을 수 없는 응답은 `PlannerServerError`(「잠시 후 다시 시도해 주세요」)다. 서버는 외부 실패와 5초 초과를 502 로 돌려준다. 요청 중에는 버튼이 `onPressed: null` 이고 입력값은 지우지 않는다.
- 사전 등록(부연 12·13): 양쪽 모두 `validateSignup` 으로 본다. Firestore 문서의 필드는 `email` 하나다. 중복은 막지 않는다. 폐기는 `dart run bin/purge_preregistrations.dart --project <id> --yes` 로 하고, 지운 개수만 출력한다.
- 오류 신고(부연 14): `schedule_report_click` 만 보내고 서버로는 보내지 않는다.
- 검색 노출(부연 15): 색인 페이지는 서버 렌더 HTML(JS 없음)이다. 랜딩은 `web_holiday_planner/index.html` 의 `<body>` 안 정적 `<main id="seo-landing">` 이고 Flutter 첫 프레임 뒤에 숨긴다. FAQ 는 정적 `faq.html`(`FAQPage` JSON-LD)이다. 랜딩 JSON-LD 는 `WebApplication`, 색인 페이지는 `WebPage` 다. `sitemap.xml` 은 sitemap index 이고 `sitemap-pages.xml` 과 서버의 `/sitemap-schools.xml` 을 가리킨다. robots 는 전부 허용하되 `/api/` 만 막고 `Sitemap:` 줄을 둔다.
- 새 의존 패키지(부연 16): `http`, `shared_preferences`, `shelf`, `shelf_router`, `googleapis`, `googleapis_auth`, `web`. 상태 관리 패키지는 들이지 않는다(`StatefulWidget`).

## 2. 공개 API 시그니처 (ADR-0004 6절 원문)

```text
lib/holiday_planner/core/calendar_date.dart
  class CalendarDate implements Comparable<CalendarDate>   // 시간대 없는 날짜. == 와 hashCode 는 연·월·일
    const CalendarDate(this.year, this.month, this.day)
    final int year; final int month; final int day
    factory CalendarDate.parse(String iso)      // 'YYYY-MM-DD'. 꼴이 아니면 FormatException
    factory CalendarDate.fromDateTime(DateTime d)
    String toIso()                              // 'YYYY-MM-DD'
    int get weekday                             // DateTime.monday..DateTime.sunday
    bool get isWeekend
    CalendarDate addDays(int n)
    int daysUntil(CalendarDate other)           // other - this
  String koreanWeekdayLabel(CalendarDate d)     // '월'..'일'

lib/holiday_planner/core/school.dart
  enum SchoolLevel { elementary, middle, high }   // GA4 school_level 값은 name
  String schoolLevelLabel(SchoolLevel level)      // '초등학교' | '중학교' | '고등학교'
  class School
    const School({required this.schoolCode, required this.officeCode, required this.officeName,
                  required this.name, required this.level})
    final String schoolCode   // NEIS SD_SCHUL_CODE
    final String officeCode   // NEIS ATPT_OFCDC_SC_CODE. GA4 region_code 값
    final String officeName
    final String name
    final SchoolLevel level
    Map<String, Object> toJson(); factory School.fromJson(Map<String, Object?> json)

lib/holiday_planner/core/planner_calendar.dart
  class PlannerCalendar      // 서버 /api/calendar 응답
    const PlannerCalendar({required this.scheduleEnd, required this.schoolClosures, required this.holidays})
    final CalendarDate? scheduleEnd          // 학사일정 자료가 있는 마지막 날. 없으면 null
    final Set<CalendarDate> schoolClosures   // NEIS 학교 휴업일
    final Set<CalendarDate> holidays         // 공휴일·대체공휴일
    Map<String, Object?> toJson(); factory PlannerCalendar.fromJson(Map<String, Object?> json)
  class ClosureOverrides
    const ClosureOverrides({this.added = const {}, this.removed = const {}})
    final Set<CalendarDate> added; final Set<CalendarDate> removed
    ClosureOverrides add(CalendarDate d)      // removed 에 있으면 거기서 빼고, 아니면 added 에 넣는다
    ClosureOverrides remove(CalendarDate d)   // added 에 있으면 거기서 빼고, 아니면 removed 에 넣는다
    Set<CalendarDate> apply(Set<CalendarDate> neisClosures)   // (neis ∪ added) − removed
    Map<String, Object> toJson(); factory ClosureOverrides.fromJson(Map<String, Object?> json)

lib/holiday_planner/core/break_planner.dart
  class BreakPlan
    final CalendarDate start; final CalendarDate end
    final int days                       // end - start + 1
    final List<CalendarDate> leaveDates  // 오름차순
    int get leaveUsed                    // leaveDates.length
  BreakPlan? planBreak({required CalendarDate today, required CalendarDate? scheduleEnd,
                        required Set<CalendarDate> holidays, required Set<CalendarDate> schoolClosures,
                        required int leaveDays})
  // 2절 부연 4의 규칙. schoolClosures 는 보정을 적용한 뒤의 값. 계산 기간이 비면 null. 예외를 던지지 않는다
  // 예(AC-toy-venture-go-006 자료): today 2027-05-01, scheduleEnd 2027-05-09, holidays {05-05},
  //   closures {05-03, 05-04}, leaveDays 2 → start 05-01, end 05-05, days 5, leaveDates [05-03, 05-04]
  class BreakHint
    final CalendarDate start; final CalendarDate end; final int days; final int leaveNeeded
  List<BreakHint> breakHints({required CalendarDate today, required CalendarDate? scheduleEnd,
                              required Set<CalendarDate> holidays, required Set<CalendarDate> schoolClosures,
                              int minDays = 3})
  // 계산 기간 안 아이 휴일만 이어진 구간 가운데 days >= minDays 인 것 전부, 시작일 순. leaveNeeded = 그 구간의 연차가 필요한 날 수
  List<CalendarDate> upcomingClosures({required CalendarDate today, required CalendarDate? scheduleEnd,
                                       required Set<CalendarDate> schoolClosures})
  // 계산 기간 안 학교 휴업일 가운데 평일(토·일 아님)만, 오름차순

lib/holiday_planner/core/validation.dart
  int? parseLeaveDays(String input)   // 공백을 떼고 0..25 정수면 그 값, 아니면 null('-1'·'26'·'2.5'·'' → null)
  const int minSearchLength = 2
  bool isSearchableQuery(String query) // 공백을 뗀 길이가 2 이상
  enum SignupProblem { consentMissing, invalidEmail }
  SignupProblem? validateSignup({required String email, required bool consent})
  // 동의가 없으면 consentMissing 을 먼저 낸다. 이메일 꼴: 공백 없이 로컬부@도메인이고 도메인에 점이 하나 이상('parent@' → invalidEmail)

lib/holiday_planner/api/planner_api.dart
  sealed class PlannerApiException implements Exception
  final class PlannerOffline extends PlannerApiException        // 전송 실패. 화면 문구 '연결이 끊겼어요'
  final class PlannerServerError extends PlannerApiException    // 2xx 아닌 응답·읽을 수 없는 응답. '잠시 후 다시 시도해 주세요'
    final int? statusCode
  abstract interface class PlannerApi
    Future<List<School>> searchSchools(String query)
    Future<School?> lookupSchool(String schoolCode)               // 없으면 null
    Future<PlannerCalendar> fetchCalendar(School school, CalendarDate from)
    Future<void> preregister({required String email, required bool consent})
    // 모두 실패하면 PlannerApiException 만 던진다
  class HttpPlannerApi implements PlannerApi
    HttpPlannerApi({required http.Client client, required Uri baseUri})

lib/holiday_planner/storage/planner_store.dart
  abstract interface class PlannerStore
    Future<School?> loadSchool()
    Future<void> saveSchool(School school)
    Future<ClosureOverrides> loadOverrides(String schoolCode)   // 없으면 빈 값
    Future<void> saveOverrides(String schoolCode, ClosureOverrides overrides)
  class SharedPreferencesPlannerStore implements PlannerStore
    SharedPreferencesPlannerStore(SharedPreferences prefs)
  class InMemoryPlannerStore implements PlannerStore   // 시험용. 같은 객체를 두 번 pumpWidget 에 넘기면 다시 들어온 것과 같다
    InMemoryPlannerStore()

lib/holiday_planner/analytics/planner_analytics.dart
  const String schoolSelectViewEvent = 'school_select_view';
  const String planCalculatedEvent = 'plan_calculated';
  const String scheduleReportClickEvent = 'schedule_report_click';
  const String pricingViewEvent = 'pricing_view';
  const String purchaseIntentClickEvent = 'purchase_intent_click';
  const String alertSignupSubmitEvent = 'alert_signup_submit';
  abstract interface class PlannerAnalytics
    void logEvent(String name, [Map<String, Object> parameters = const {}])
  class NoopPlannerAnalytics implements PlannerAnalytics
    const NoopPlannerAnalytics()

lib/holiday_planner/analytics/ga4_planner_analytics.dart
  export 'ga4_planner_analytics_stub.dart' if (dart.library.js_interop) 'ga4_planner_analytics_web.dart';
  PlannerAnalytics createGa4PlannerAnalytics({required String measurementId})   // 두 파일이 같은 시그니처
  // web: measurementId 가 비면 no-op. localStorage 'analytics_consent' == 'granted' 일 때만 gtag.js 를 처음 불러오고
  //      gtag('config', id, {send_page_view: false, page_location: <origin>/}) 뒤 gtag('event', name, parameters).
  //      동의 전 이벤트는 버린다. 예외를 던지지 않는다
  // stub: const NoopPlannerAnalytics()

lib/holiday_planner/ui/ux_keys.dart
  import 'package:flutter/widgets.dart';
  // ux/keys.md 의 UX-toy-venture-go-01~04 Key 마다 상수 하나. 이름은 계약 5절 Dart 식별자 규칙, 값은 uxkey: 를 뗀 코드 Key
  const Key toyVentureGo01SchoolSearchInput = Key('ux.toy_venture_go.01.school_search_input');
  const Key toyVentureGo02PricingOpenButton = Key('ux.toy_venture_go.02.pricing_open_button');
  const Key toyVentureGo03EmailInput = Key('ux.toy_venture_go.03.email_input');
  // … 레지스트리의 01~04 Key 전부(43개)를 같은 꼴로
  String uxKeyValue(Key key)   // 그 Key 의 코드 Key 문자열. Semantics(identifier:) 에 쓴다

lib/holiday_planner/ui/holiday_planner_app.dart
  import 'package:flutter/material.dart';
  class HolidayPlannerApp extends StatelessWidget
    const HolidayPlannerApp({super.key, required this.api, required this.store, required this.analytics,
                             this.today, this.initialSchoolCode})
    final PlannerApi api
    final PlannerStore store
    final PlannerAnalytics analytics
    final CalendarDate? today          // null 이면 기기 지역 시간의 오늘
    final String? initialSchoolCode    // 색인 페이지에서 온 school 쿼리 값. 있으면 api.lookupSchool 뒤 store.saveSchool
    // MaterialApp(title: '가족 연휴 계산기', home: PlannerHomePage(...)). 결과 화면은 Navigator.push 라 주소가 바뀌지 않는다

lib/holiday_planner/ui/planner_home_page.dart       // UX-toy-venture-go-01
  class PlannerHomePage extends StatefulWidget
    const PlannerHomePage({super.key, required this.api, required this.store, required this.analytics,
                           this.today, this.initialSchoolCode})
  // 첫 프레임 뒤 analytics.logEvent(schoolSelectViewEvent) 한 번
  // 검색: 검색 버튼(FilledButton, key toyVentureGo01SchoolSearchButton). isSearchableQuery 가 거짓이면 api 를 부르지 않는다.
  //   검색 중 버튼 onPressed == null, 자식에 CircularProgressIndicator 와 Text('찾는 중')
  // 목록: ListView(key toyVentureGo01SchoolResultList) 의 줄마다 Text(학교 이름)·Text(시도교육청 이름)·Text(schoolLevelLabel)
  //   와 고르기 버튼(key toyVentureGo01SchoolPickButton) 또는 고른 학교 표시(key toyVentureGo01SelectedSchoolBadge)
  // 연차 칸: TextField(key toyVentureGo01LeaveDaysInput), 학교가 골라진 동안만 있다
  // 계산 버튼(FilledButton, key toyVentureGo01CalculateButton): parseLeaveDays 가 null 이면 api 를 부르지 않고
  //   도움말 Text(key toyVentureGo01LeaveDaysHint) 의 style.color 를 Theme colorScheme.error 로 바꾼다.
  //   값이 맞으면 api.fetchCalendar(school, today) 뒤 PlanResultPage 를 push 한다. 요청 중 onPressed == null, Text('계산하는 중')
  // 실패: Text(key toyVentureGo01RequestError) 문구는 PlannerOffline 이면 '연결이 끊겼어요', 아니면 '잠시 후 다시 시도해 주세요'.
  //   다시 시도 버튼(key toyVentureGo01RetryButton)은 실패한 요청을 같은 값으로 다시 보낸다. 입력값은 지우지 않는다

lib/holiday_planner/ui/plan_result_page.dart        // UX-toy-venture-go-02
  class PlanResultPage extends StatefulWidget
    const PlanResultPage({super.key, required this.school, required this.leaveDays, required this.today,
                          required this.calendar, required this.store, required this.analytics})
    final School school; final int leaveDays; final CalendarDate today
    final PlannerCalendar calendar; final PlannerStore store; final PlannerAnalytics analytics
  // 처음 그려질 때 store.loadOverrides 를 적용해 planBreak 를 부르고 analytics.logEvent(planCalculatedEvent,
  //   {'region_code': school.officeCode, 'school_level': school.level.name, 'leave_days': leaveDays,
  //    'max_streak_days': plan?.days ?? 0}) 를 이 화면 하나에 한 번만 보낸다(보정 뒤 다시 계산 때는 보내지 않는다)
  // Text(key toyVentureGo02BreakRange)  '<시작일> ~ <끝일>, <N>일'
  // Text(key toyVentureGo02LeaveDates)  '<날짜>, <날짜>' (연차 0일이면 빈 문자열)
  // Text(key toyVentureGo02LeaveUsed)   '연차 <N>일 사용'
  // plan == null 이면 위 셋과 보정 목록 대신 Text(key toyVentureGo02NoScheduleMessage)
  // 보정 줄: 학교 휴업일 줄마다 빼기 버튼(key toyVentureGo02ClosureRemoveButton), 수업일 평일 줄마다
  //   휴업일로 더하기 버튼(key toyVentureGo02ClosureAddButton). 누르면 store.saveOverrides 뒤 setState 로 다시 계산. api 를 부르지 않는다
  //   줄마다 Text('<YYYY-MM-DD>') 가 있어 시험은 그 줄 안의 버튼을 찾는다
  // 계산 기간 뒤: Text('<scheduleEnd 다음 날> 이후') 와 Text('학사일정 미공개', key toyVentureGo02UnpublishedLabel)
  // 신고 링크(key toyVentureGo02ReportLink): logEvent(scheduleReportClickEvent) 뒤 ReportDialog 를 showDialog
  // 가격 보기 버튼(key toyVentureGo02PricingOpenButton): AlertSheet 를 showModalBottomSheet
  // 학교·연차 바꾸기(key toyVentureGo02EditInputsLink): Navigator.pop

lib/holiday_planner/ui/alert_sheet.dart             // UX-toy-venture-go-03
  class AlertSheet extends StatefulWidget
    const AlertSheet({super.key, required this.api, required this.analytics})
  // 열릴 때(initState) analytics.logEvent(pricingViewEvent) 한 번
  // 구매 버튼(key toyVentureGo03PurchaseButton): logEvent(purchaseIntentClickEvent), 결제 미운영 안내
  //   Text(key toyVentureGo03NoPaymentNotice) 를 보이고 이메일 TextField(key toyVentureGo03EmailInput)의 focusNode 에 초점을 준다.
  //   api 를 부르지 않고 주소를 바꾸지 않는다
  // 동의 칸 Checkbox(key toyVentureGo03ConsentCheckbox), 등록 버튼(key toyVentureGo03SignupButton):
  //   validateSignup 이 문제를 내면 api 를 부르지 않고 Text(key toyVentureGo03ConsentError) 나 Text(key toyVentureGo03EmailError) 를 보인다.
  //   통과하면 api.preregister. 요청 중 onPressed == null 과 Text('등록하는 중'). 성공하면 Text(key toyVentureGo03SignupDone)
  //   와 logEvent(alertSignupSubmitEvent) 한 번. 실패는 Text(key toyVentureGo03RequestError) 와 다시 시도 버튼(key toyVentureGo03RetryButton)
  // 닫기(key toyVentureGo03SheetCloseButton): Navigator.pop

lib/holiday_planner/ui/report_dialog.dart           // UX-toy-venture-go-04
  class ReportDialog extends StatefulWidget
    const ReportDialog({super.key})
  // RadioListTile 셋(key toyVentureGo04ReasonWrongSchedule·ReasonNotFit·ReasonOther)
  // 보내기 버튼(key toyVentureGo04ReportSubmitButton): 사유 전 onPressed == null. 누르면 Text(key toyVentureGo04ReportDone)
  // 닫기(key toyVentureGo04ReportCloseButton). 서버로 아무것도 보내지 않는다

lib/main_holiday_planner.dart
  void main()   // SemanticsBinding.instance.ensureSemantics(); school 쿼리를 읽고 history.replaceState('/');
                // runApp(HolidayPlannerApp(api: HttpPlannerApi(client: http.Client(), baseUri: Uri.base.resolve('/')),
                //   store: SharedPreferencesPlannerStore(...), analytics: createGa4PlannerAnalytics(
                //   measurementId: const String.fromEnvironment('GA4_MEASUREMENT_ID')), initialSchoolCode: <school 쿼리>))

lib/holiday_planner/server/sources.dart
  abstract interface class NeisSource
    Future<List<School>> searchSchools(String query)        // 초·중·고만
    Future<School?> findSchool(String schoolCode)
    Future<List<School>> allSchools()                       // 초·중·고 전부. sitemap 용
    Future<NeisSchedule> fetchSchedule(School school, CalendarDate from, CalendarDate to)
  class NeisSchedule
    const NeisSchedule({required this.closures, required this.lastDate})
    final Set<CalendarDate> closures; final CalendarDate? lastDate
  abstract interface class HolidaySource
    Future<Set<CalendarDate>> holidaysOfYear(int year)
  class UpstreamFailure implements Exception                // 외부 API 실패·5초 초과
  class HttpNeisSource implements NeisSource
    HttpNeisSource({required http.Client client, required String apiKey})
  class HttpKasiHolidaySource implements HolidaySource
    HttpKasiHolidaySource({required http.Client client, required String serviceKey})

lib/holiday_planner/server/preregistration_store.dart
  abstract interface class PreregistrationStore
    Future<void> add(String email)            // 필드가 email 하나인 문서 하나
    Future<int> count()
    Future<int> deleteAll()                   // 지운 개수
  class FirestorePreregistrationStore implements PreregistrationStore
    FirestorePreregistrationStore({required FirestoreApi firestore, required String projectId})  // 컬렉션 'preregistrations'
  class InMemoryPreregistrationStore implements PreregistrationStore
    InMemoryPreregistrationStore()
    List<Map<String, Object>> get documents   // 시험이 저장된 문서의 필드를 본다

lib/holiday_planner/server/server_logger.dart
  abstract interface class ServerLogger
    void request({required String routeTemplate, required int status, required Duration elapsed, String? errorKind})
  class StdoutServerLogger implements ServerLogger   // Cloud Logging 구조화 JSON 한 줄
  class RecordingServerLogger implements ServerLogger // 시험용
    List<String> get lines                           // 실제로 쓸 줄과 같은 문자열

lib/holiday_planner/server/api_handler.dart
  import 'package:shelf/shelf.dart';
  Handler createApiHandler({required NeisSource neis, required HolidaySource holidays,
                            required PreregistrationStore preregistrations, required ServerLogger logger,
                            required Uri siteBaseUrl, CalendarDate Function()? today})
  // 경로(모두 이 처리기 하나):
  //   POST /api/schools/search   {"query": String}  → 200 {"schools": [School.toJson]} | 400 {"error": "query_too_short"}
  //   POST /api/schools/lookup   {"schoolCode": String} → 200 {"school": School.toJson} | 404 {"error": "not_found"}
  //   POST /api/calendar         {"school": School.toJson, "from": "YYYY-MM-DD"} → 200 PlannerCalendar.toJson
  //                              (from..from+548일, 걸친 해의 공휴일)
  //   POST /api/preregistrations {"email": String, "consent": bool} → 201 {} |
  //                              400 {"error": "consent_required" | "invalid_email"}
  //   GET  /schools/<schoolCode> → 200 text/html renderSchoolIndexPage | 404 text/html
  //   GET  /sitemap-schools.xml  → 200 application/xml renderSchoolSitemap
  //   외부 API 실패는 502 {"error": "upstream"}. 본문이 JSON 이 아니면 400 {"error": "bad_request"}
  //   로그는 logger.request 만. 요청 본문·학교·이메일을 적지 않는다

lib/holiday_planner/server/school_pages.dart
  const String uxKeyAttribute = 'data-ux-key';
  String renderSchoolIndexPage({required School school, required List<CalendarDate> upcomingClosures,
                                required List<BreakHint> hints, required Uri siteBaseUrl})
  // 완전한 HTML 문서. <title> 와 data-ux-key="ux.toy_venture_go.05.page_title" 인 <h1> 에 '<학교 이름> 재량휴업일',
  // 휴업일마다 data-ux-key="ux.toy_venture_go.05.closure_item" 인 <li> '<YYYY-MM-DD> (<요일>)',
  // 구간마다 data-ux-key="ux.toy_venture_go.05.break_hint" 인 <li> '<시작일> ~ <끝일>, 연차 <N>일이면 함께 쉬어요',
  // 빈 목록이면 05.no_closure_message·05.no_break_message 안내, data-ux-key="ux.toy_venture_go.05.calculate_link"
  // 인 <a href="/?school=<schoolCode>"> '내 연차로 계산하기'. canonical·og:*·WebPage JSON-LD. <script> 는 JSON-LD 하나뿐
  String renderSchoolSitemap({required List<School> schools, required Uri siteBaseUrl})
  // urlset. 학교마다 <loc><siteBaseUrl>/schools/<schoolCode></loc>
  Uri schoolPageUri(Uri siteBaseUrl, String schoolCode)

bin/holiday_planner_server.dart
  Future<void> main()   // 환경 변수 PORT, NEIS_API_KEY, KASI_SERVICE_KEY, SITE_BASE_URL, GOOGLE_CLOUD_PROJECT 를 읽어
                        // createApiHandler 를 shelf_io 로 0.0.0.0:PORT 에 띄운다

bin/purge_preregistrations.dart
  Future<void> main(List<String> args)   // --project <id> --yes. Application Default Credentials 로
                                         // FirestorePreregistrationStore.deleteAll() 뒤 '<n> deleted' 한 줄. --yes 가 없으면 지우지 않고 종료 코드 2

tool/build_holiday_planner_web.sh        // 2절 부연 2의 빌드. 환경 변수 GA4_MEASUREMENT_ID(빌 수 있음), SITE_BASE_URL(필수)
web_holiday_planner/                     // index.html(Flutter 부트스트랩 + 정적 seo-landing), faq.html, robots.txt, llms.txt,
                                         // sitemap.xml(sitemap index), sitemap-pages.xml. __SITE_BASE_URL__ 자리표시
Dockerfile.holiday_planner_server
firebase.json                            // hosting.public build/web, cleanUrls, rewrites /api/**·/schools/**·/sitemap-schools.xml
                                         // → run.serviceId holiday-planner-api, region asia-northeast3
```

## 3. Key 상수 43개

`ux_keys.dart` 의 상수 이름은 코드 Key 값 `ux.toy_venture_go.<NN>.<element>` 를 `toyVentureGo<NN><Element 의 camelCase 첫 글자 대문자>` 로 바꾼 것이다(예: `ux.toy_venture_go.02.break_range` → `toyVentureGo02BreakRange`). 전체 목록은 brief 5절 「UX 요지」의 01~04 표 43행이다. 05 의 Key 는 HTML `data-ux-key` 속성값으로만 쓰고 Dart 상수를 두지 않는다.

## N. Notes

- 2026-10-28 S4a 첫 반복에서 ADR-0004 승인본으로 옮겼다. 시그니처가 바뀌면 S3 CR 로 ADR 을 고친 뒤 이 사본을 다시 쓴다.
