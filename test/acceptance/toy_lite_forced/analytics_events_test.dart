@Tags(['acceptance'])
library;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/closure_calendar/analytics.dart';
import 'package:sdlc_toy/closure_calendar/calendar_keys.dart';
import 'package:sdlc_toy/closure_calendar/closure_calendar_app.dart';
import 'package:sdlc_toy/closure_calendar/ga4_analytics.dart';
import 'package:sdlc_toy/closure_calendar/library.dart';

class _RecordingAnalytics implements ClosureAnalytics {
  final events = <(String, Map<String, Object>)>[];

  @override
  void logEvent(String name, Map<String, Object> parameters) {
    events.add((name, parameters));
  }
}

class _ThrowingAnalytics implements ClosureAnalytics {
  @override
  void logEvent(String name, Map<String, Object> parameters) {
    throw StateError('분석 전송 실패');
  }
}

final _doksan = geumcheonLibraries[0];
final _gasan = geumcheonLibraries[1];

Future<void> _pumpNovember(
  WidgetTester tester,
  ClosureAnalytics analytics,
) async {
  tester.view.physicalSize = const Size(1080, 4000);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    ClosureCalendarApp(analytics: analytics, today: DateTime(2026, 11, 10)),
  );
}

Future<void> _toggle(WidgetTester tester, Library library) async {
  expect(find.byKey(libraryToggleKey(library.id)), findsOneWidget);
  await tester.tap(find.byKey(libraryToggleKey(library.id)));
  await tester.pumpAndSettle();
}

Future<void> _expandPanel(WidgetTester tester) async {
  expect(find.byKey(pricingPanelKey), findsOneWidget);
  await tester.tap(find.byKey(pricingPanelKey));
  await tester.pumpAndSettle();
}

Finder _labelInDay(int day, String label) => find.descendant(
  of: find.byKey(dayCellKey(day)),
  matching: find.text(label),
);

// 독산을 켜고 가격 칸을 펼친 뒤, 분석 전송이 어떻게 되든 화면이 정상인지 본다.
Future<void> _expectScreenWorksAfterDoksanAndPanel(
  WidgetTester tester,
  ClosureAnalytics analytics,
) async {
  await _pumpNovember(tester, analytics);

  await _toggle(tester, _doksan);
  await _expandPanel(tester);

  for (var d = 1; d <= 30; d++) {
    expect(
      _labelInDay(d, '독산'),
      d == 2 || d == 16 ? findsOneWidget : findsNothing,
    );
    for (final label in ['가산', '금나래', '시흥']) {
      expect(_labelInDay(d, label), findsNothing);
    }
  }
  expect(
    tester.widget<Text>(find.byKey(pricingTextKey)).data,
    '휴관 전날 알림 월 1,000원, 준비 중',
  );
  expect(tester.takeException(), isNull);
  expect(find.byType(ErrorWidget), findsNothing);
  expect(find.byType(SnackBar), findsNothing);
  expect(find.byType(Dialog), findsNothing);
  expect(
    tester
        .widget<CheckboxListTile>(find.byKey(libraryToggleKey(_doksan.id)))
        .value,
    true,
  );
}

void main() {
  testWidgets(
    'TC-toy-lite-forced-006 독산을 켠 뒤 가산을 켜면 선택 수 2인 도서관 켬 기록이 하나 늘어난다',
    (tester) async {
      final recorder = _RecordingAnalytics();
      await _pumpNovember(tester, recorder);
      await _toggle(tester, _doksan);
      final before = recorder.events.length;

      await _toggle(tester, _gasan);

      expect(recorder.events.length, before + 1);
      expect(recorder.events.last.$1, 'library_toggle');
      expect(recorder.events.last.$2, {
        'library_id': 'gasan',
        'selected_count': 2,
      });
    },
  );

  testWidgets('TC-toy-lite-forced-006 켠 도서관을 다시 끄면 기록이 늘지 않는다', (tester) async {
    final recorder = _RecordingAnalytics();
    await _pumpNovember(tester, recorder);
    await _toggle(tester, _doksan);
    await _toggle(tester, _gasan);
    final afterOn = recorder.events.length;

    await _toggle(tester, _gasan);
    await _toggle(tester, _doksan);

    expect(afterOn, isNonZero);
    expect(recorder.events.length, afterOn);
  });

  testWidgets('TC-toy-lite-forced-007 가격 칸을 펼치면 알림 요금 조회 기록이 하나 남는다', (
    tester,
  ) async {
    final recorder = _RecordingAnalytics();
    await _pumpNovember(tester, recorder);

    await _expandPanel(tester);

    expect(recorder.events.length, 1);
    expect(recorder.events.single.$1, 'pricing_view');
    expect(recorder.events.single.$2, {'plan': 'alert_monthly'});
  });

  testWidgets(
    'TC-toy-lite-forced-008 분석 전송이 늘 예외를 던져도 켠 도서관과 가격 문구가 정상으로 보인다',
    (tester) async {
      await _expectScreenWorksAfterDoksanAndPanel(tester, _ThrowingAnalytics());
    },
  );

  testWidgets(
    'TC-toy-lite-forced-008 기본 GA4 분석 객체를 써도 켠 도서관과 가격 문구가 정상으로 보인다',
    (tester) async {
      await _expectScreenWorksAfterDoksanAndPanel(tester, createGa4Analytics());
    },
  );
}
