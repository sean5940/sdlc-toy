@Tags(['acceptance'])
library;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/closure_calendar/analytics.dart';
import 'package:sdlc_toy/closure_calendar/calendar_keys.dart';
import 'package:sdlc_toy/closure_calendar/closure_calendar_app.dart';
import 'package:sdlc_toy/closure_calendar/closure_dates.dart';
import 'package:sdlc_toy/closure_calendar/library.dart';

final _doksan = geumcheonLibraries[0];
final _gasan = geumcheonLibraries[1];
final _labels = geumcheonLibraries.map((l) => l.calendarLabel).toList();

Future<void> _pumpMonth(WidgetTester tester, int month) async {
  tester.view.physicalSize = const Size(1080, 4000);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    ClosureCalendarApp(
      analytics: const NoopClosureAnalytics(),
      today: DateTime(2026, month, 10),
    ),
  );
}

Finder _labelInDay(int day, String label) => find.descendant(
  of: find.byKey(dayCellKey(day)),
  matching: find.text(label),
);

Future<void> _toggle(WidgetTester tester, Library library) async {
  expect(find.byKey(libraryToggleKey(library.id)), findsOneWidget);
  await tester.tap(find.byKey(libraryToggleKey(library.id)));
  await tester.pumpAndSettle();
}

void _expectNoLabelsInDays(int lastDay) {
  for (var d = 1; d <= lastDay; d++) {
    for (final label in _labels) {
      expect(_labelInDay(d, label), findsNothing);
    }
  }
}

void main() {
  testWidgets(
    'TC-toy-lite-forced-001 처음 열면 도서관을 골라 달라는 안내만 보이고 날짜 칸에는 도서관 이름이 없다',
    (tester) async {
      await _pumpMonth(tester, 11);

      expect(find.text('도서관을 골라 주세요'), findsOneWidget);
      expect(find.byKey(selectPromptKey), findsOneWidget);
      for (var d = 1; d <= 30; d++) {
        expect(find.byKey(dayCellKey(d)), findsOneWidget);
      }
      _expectNoLabelsInDays(30);
      for (final library in geumcheonLibraries) {
        expect(find.byKey(libraryToggleKey(library.id)), findsOneWidget);
        expect(
          tester
              .widget<CheckboxListTile>(
                find.byKey(libraryToggleKey(library.id)),
              )
              .value,
          false,
        );
      }
    },
  );

  testWidgets('TC-toy-lite-forced-002 독산만 켜면 11월 2일과 16일 칸에만 독산이 보인다', (
    tester,
  ) async {
    await _pumpMonth(tester, 11);

    await _toggle(tester, _doksan);

    expect(_labelInDay(2, '독산'), findsOneWidget);
    expect(_labelInDay(16, '독산'), findsOneWidget);
    for (var d = 1; d <= 30; d++) {
      if (d != 2 && d != 16) {
        expect(_labelInDay(d, '독산'), findsNothing);
      }
      for (final label in ['가산', '금나래', '시흥']) {
        expect(_labelInDay(d, label), findsNothing);
      }
    }
  });

  testWidgets('TC-toy-lite-forced-002 켠 독산을 다시 누르면 모든 날짜 칸에서 도서관 이름이 사라진다', (
    tester,
  ) async {
    await _pumpMonth(tester, 11);
    await _toggle(tester, _doksan);
    expect(_labelInDay(2, '독산'), findsOneWidget);

    await _toggle(tester, _doksan);

    _expectNoLabelsInDays(30);
  });

  test('TC-toy-lite-forced-002 독산도서관의 2026년 11월 휴관일은 2일과 16일이다', () {
    expect(closureDaysInMonth(_doksan, 2026, 11), {2, 16});
  });

  testWidgets('TC-toy-lite-forced-003 12월에 독산과 가산을 켜면 25일 칸에 두 도서관만 보인다', (
    tester,
  ) async {
    await _pumpMonth(tester, 12);

    await _toggle(tester, _doksan);
    await _toggle(tester, _gasan);

    expect(_labelInDay(25, '독산'), findsOneWidget);
    expect(_labelInDay(25, '가산'), findsOneWidget);
    expect(_labelInDay(25, '금나래'), findsNothing);
    expect(_labelInDay(25, '시흥'), findsNothing);
  });
}
