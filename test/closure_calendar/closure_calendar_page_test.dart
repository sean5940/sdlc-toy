import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/closure_calendar/analytics.dart';
import 'package:sdlc_toy/closure_calendar/calendar_keys.dart';
import 'package:sdlc_toy/closure_calendar/closure_calendar_page.dart';

// 한 시험에서 다른 달을 다시 띄울 때 상태를 새로 만들려고 날짜를 키로 준다. 달은 처음 띄울 때 한 번만 정해진다.
Future<void> _pumpPage(WidgetTester tester, DateTime today, Size size) async {
  tester.view.physicalSize = size;
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    MaterialApp(
      home: ClosureCalendarPage(
        key: ValueKey(today),
        analytics: const NoopClosureAnalytics(),
        today: today,
      ),
    ),
  );
}

Future<void> _toggle(WidgetTester tester, String libraryId) async {
  expect(find.byKey(libraryToggleKey(libraryId)), findsOneWidget);
  await tester.tap(find.byKey(libraryToggleKey(libraryId)));
  await tester.pumpAndSettle();
}

double _labelTopInDay(WidgetTester tester, int day, String label) {
  final finder = find.descendant(
    of: find.byKey(dayCellKey(day)),
    matching: find.text(label),
  );
  expect(finder, findsOneWidget);
  return tester.getTopLeft(finder).dy;
}

void main() {
  const wide = Size(1080, 4000);

  testWidgets('2월을 열면 28일 칸까지만 생기고 12월을 열면 31일 칸까지만 생긴다', (tester) async {
    await _pumpPage(tester, DateTime(2026, 2, 10), wide);
    expect(find.byKey(dayCellKey(28)), findsOneWidget);
    expect(find.byKey(dayCellKey(29)), findsNothing);

    await _pumpPage(tester, DateTime(2026, 12, 10), wide);
    expect(find.byKey(dayCellKey(31)), findsOneWidget);
    expect(find.byKey(dayCellKey(32)), findsNothing);
  });

  testWidgets('화요일에 시작하는 2026년 12월을 열면 6일 일요일 칸이 1일 칸보다 왼쪽 열에 놓인다', (
    tester,
  ) async {
    await _pumpPage(tester, DateTime(2026, 12, 10), wide);

    final firstX = tester.getTopLeft(find.byKey(dayCellKey(1))).dx;
    expect(tester.getTopLeft(find.byKey(dayCellKey(8))).dx, firstX);
    expect(tester.getTopLeft(find.byKey(dayCellKey(6))).dx, lessThan(firstX));
  });

  testWidgets('폭 360 에서 시흥부터 거꾸로 넷을 켜면 25일 칸에 목록 순서대로 넘침 없이 쌓인다', (
    tester,
  ) async {
    await _pumpPage(tester, DateTime(2026, 12, 10), const Size(360, 800));

    for (final id in ['siheung', 'geumnarae', 'gasan', 'doksan']) {
      await _toggle(tester, id);
    }

    final doksanY = _labelTopInDay(tester, 25, '독산');
    final gasanY = _labelTopInDay(tester, 25, '가산');
    final geumnaraeY = _labelTopInDay(tester, 25, '금나래');
    final siheungY = _labelTopInDay(tester, 25, '시흥');
    expect(doksanY, lessThan(gasanY));
    expect(gasanY, lessThan(geumnaraeY));
    expect(geumnaraeY, lessThan(siheungY));
    expect(tester.takeException(), isNull);
  });
}
