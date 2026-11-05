@Tags(['acceptance'])
library;

import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/server/api_handler.dart';
import 'package:sdlc_toy/holiday_planner/server/preregistration_store.dart';
import 'package:sdlc_toy/holiday_planner/server/report_store.dart';
import 'package:sdlc_toy/holiday_planner/server/server_logger.dart';
import 'package:sdlc_toy/holiday_planner/storage/planner_store.dart';
import 'package:sdlc_toy/holiday_planner/ui/holiday_planner_app.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';
import 'package:shelf/shelf.dart';

import 'fakes.dart';

// 모든 단계 헬퍼는 동작하기 전에 위젯이 있는지 expect 로 먼저 확인한다.
// 위젯이 아직 없을 때 StateError 가 아니라 단언 실패(TestFailure)로 끝나게 하려는 장치다.

/// 시험 한 번에 쓰는 가짜 묶음.
class Rig {
  Rig({
    FakePlannerApi? api,
    InMemoryPlannerStore? store,
    RecordingAnalytics? recorder,
  }) : api = api ?? FakePlannerApi(),
       store = store ?? InMemoryPlannerStore(),
       recorder = recorder ?? RecordingAnalytics();

  final FakePlannerApi api;
  final InMemoryPlannerStore store;
  final RecordingAnalytics recorder;
}

/// 대부분의 시험이 쓰는 큰 화면(1080x4000, 배율 1.0). 스크롤 없이 모든 위젯이 보인다.
void useTallView(WidgetTester tester) {
  useViewSize(tester, const Size(1080, 4000));
}

void useViewSize(WidgetTester tester, Size size) {
  tester.view.physicalSize = size;
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
}

/// 프레임이 멈출 때까지 돌리고, 프레임워크가 던진 예외가 있으면 단언 실패로 바꾼다.
Future<void> settle(WidgetTester tester) async {
  await tester.pumpAndSettle();
  final exception = tester.takeException();
  if (exception != null) {
    fail('프레임워크 예외: $exception');
  }
}

Future<void> tapKey(
  WidgetTester tester,
  Key key, {
  bool andSettle = true,
}) async {
  expect(find.byKey(key), findsOneWidget, reason: '$key 위젯이 화면에 하나 있어야 한다');
  await tester.tap(find.byKey(key));
  if (andSettle) {
    await settle(tester);
  } else {
    await tester.pump();
  }
}

Future<void> enterKey(WidgetTester tester, Key key, String text) async {
  expect(find.byKey(key), findsOneWidget, reason: '$key 입력 칸이 화면에 하나 있어야 한다');
  await tester.enterText(find.byKey(key), text);
  await tester.pump();
}

Text textWidget(WidgetTester tester, Key key) {
  expect(find.byKey(key), findsOneWidget, reason: '$key 글자가 화면에 하나 있어야 한다');
  return tester.widget<Text>(find.byKey(key));
}

String? textOf(WidgetTester tester, Key key) => textWidget(tester, key).data;

/// Key 가 붙은 버튼 위젯. 눌 수 있는지는 `onPressed` 로 본다.
ButtonStyleButton buttonOf(WidgetTester tester, Key key) {
  expect(find.byKey(key), findsOneWidget, reason: '$key 버튼이 화면에 하나 있어야 한다');
  return tester.widget<ButtonStyleButton>(find.byKey(key));
}

/// `key` 위젯 안에서 `text` 를 찾는 finder.
Finder textIn(Key key, String text) =>
    find.descendant(of: find.byKey(key), matching: find.text(text));

Finder textContainingIn(Key key, String text) =>
    find.descendant(of: find.byKey(key), matching: find.textContaining(text));

bool _hasKeyBelow(Element element, Key key) => collectAllElementsFrom(
  element,
  skipOffstage: false,
).any((e) => e.widget.key == key);

/// 글자(`text`)를 품은 줄 가운데 `key` 위젯을 자손으로 가진 가장 가까운 조상 안의 `key` 위젯.
Finder keyInRowOf(String text, Key key) {
  final row = find
      .ancestor(
        of: find.text(text),
        matching: find.byElementPredicate((e) => _hasKeyBelow(e, key)),
      )
      .first;
  return find.descendant(of: row, matching: find.byKey(key));
}

/// 줄 안의 버튼을 탭한다. 줄과 버튼이 없으면 단언 실패로 끝난다.
Future<void> tapInRow(
  WidgetTester tester,
  String text,
  Key key, {
  bool andSettle = true,
}) async {
  expect(find.text(text), findsOneWidget, reason: "'$text' 줄이 화면에 하나 있어야 한다");
  final button = keyInRowOf(text, key);
  expect(button, findsOneWidget, reason: "'$text' 줄에 $key 버튼이 하나 있어야 한다");
  await tester.tap(button);
  if (andSettle) {
    await settle(tester);
  } else {
    await tester.pump();
  }
}

/// 휴업일 보정 줄(날짜 글자) 안의 더하기·빼기 버튼을 탭한다.
Future<void> tapClosureButton(WidgetTester tester, String iso, Key key) =>
    tapInRow(tester, iso, key);

/// 앱을 띄우고 첫 프레임이 멈출 때까지 돌린다.
Future<void> pumpApp(
  WidgetTester tester,
  Rig rig, {
  String? initialSchoolCode,
}) async {
  await tester.pumpWidget(
    HolidayPlannerApp(
      api: rig.api,
      store: rig.store,
      analytics: rig.recorder,
      today: today,
      initialSchoolCode: initialSchoolCode,
    ),
  );
  await settle(tester);
}

/// 앱을 내렸다가 같은 저장소와 새 가짜로 다시 띄운다. 다시 들어온 것과 같다.
Future<Rig> reenter(WidgetTester tester, Rig before) async {
  await tester.pumpWidget(const SizedBox());
  final after = Rig(store: before.store);
  await pumpApp(tester, after);
  return after;
}

/// 학교를 저장해 둔 채 앱을 띄워 연차를 넣고 계산해 결과 화면을 연다.
Future<void> openResult(
  WidgetTester tester,
  Rig rig,
  int leave, {
  PlannerCalendar? calendar,
}) async {
  rig.api.calendar = calendar ?? cal006;
  await rig.store.saveSchool(school);
  await pumpApp(tester, rig);
  await enterKey(tester, toyVentureGo01LeaveDaysInput, '$leave');
  await tapKey(tester, toyVentureGo01CalculateButton);
}

/// 검색 칸에 `query` 를 넣고 검색 버튼을 탭한다.
Future<void> searchSchoolsFor(WidgetTester tester, String query) async {
  await enterKey(tester, toyVentureGo01SchoolSearchInput, query);
  await tapKey(tester, toyVentureGo01SchoolSearchButton);
}

/// 가격 안내 시트에서 동의 칸을 탭하고 이메일을 넣어 등록 버튼을 탭한다.
Future<void> signUp(WidgetTester tester, String email) async {
  await tapKey(tester, toyVentureGo03ConsentCheckbox);
  await enterKey(tester, toyVentureGo03EmailInput, email);
  await tapKey(tester, toyVentureGo03SignupButton);
}

/// TC-025 흐름. 저장된 학교 없이 시작해 여섯 이벤트가 나가는 조작을 차례로 한다.
Future<void> driveSixEventFlow(WidgetTester tester, Rig rig) async {
  await pumpApp(tester, rig);
  await searchSchoolsFor(tester, '예시');
  await tapInRow(tester, '예시초등학교', toyVentureGo01SchoolPickButton);
  await enterKey(tester, toyVentureGo01LeaveDaysInput, '2');
  await tapKey(tester, toyVentureGo01CalculateButton);
  await tapKey(tester, toyVentureGo02ReportLink);
  await tapKey(tester, toyVentureGo04ReportCloseButton);
  await tapKey(tester, toyVentureGo02PricingOpenButton);
  await tapKey(tester, toyVentureGo03PurchaseButton);
  await signUp(tester, 'parent@example.com');
}

/// 서버 처리기와 가짜 묶음.
class ServerRig {
  ServerRig()
    : neis = FakeNeis(),
      holidays = FakeHolidays(),
      preregistrations = InMemoryPreregistrationStore(),
      reports = InMemoryReportStore(),
      logger = RecordingServerLogger() {
    handler = createApiHandler(
      neis: neis,
      holidays: holidays,
      preregistrations: preregistrations,
      reports: reports,
      logger: logger,
      siteBaseUrl: Uri.parse('https://example.test'),
      today: () => today,
    );
  }

  final FakeNeis neis;
  final FakeHolidays holidays;
  final InMemoryPreregistrationStore preregistrations;
  final InMemoryReportStore reports;
  final RecordingServerLogger logger;
  late final Handler handler;
}

Uri _siteUri(String path) => Uri.parse('https://example.test$path');

Future<Response> postJson(Handler handler, String path, Object body) async =>
    handler(
      Request(
        'POST',
        _siteUri(path),
        body: jsonEncode(body),
        headers: {'content-type': 'application/json'},
      ),
    );

Future<Response> postRaw(Handler handler, String path, String body) async =>
    handler(
      Request(
        'POST',
        _siteUri(path),
        body: body,
        headers: {'content-type': 'application/json'},
      ),
    );

Future<Response> getPath(Handler handler, String path) async =>
    handler(Request('GET', _siteUri(path)));

/// JSON 객체로 읽을 수 없으면 null. 스텁의 빈 본문에서 예외가 새지 않게 한다.
Map<String, Object?>? decodeBody(String body) {
  try {
    final decoded = jsonDecode(body);
    return decoded is Map<String, Object?> ? decoded : null;
  } on FormatException {
    return null;
  }
}

/// `body` 에서 `data-ux-key="<key>"` 요소의 안쪽 글자들을 모은다.
List<String> textsOfUxKey(String html, String key) {
  final pattern = RegExp(
    '<([a-zA-Z0-9]+)[^>]*data-ux-key="${RegExp.escape(key)}"[^>]*>(.*?)</\\1>',
    dotAll: true,
  );
  return [
    for (final m in pattern.allMatches(html))
      m.group(2)!.replaceAll(RegExp('<[^>]*>'), '').trim(),
  ];
}

/// 예외를 던질 수 있는 호출의 결과를 값으로 받는다. 던지지 않으면 null.
Future<Object?> captureError(Future<Object?> Function() action) async {
  try {
    await action();
    return null;
  } catch (e) {
    return e;
  }
}
