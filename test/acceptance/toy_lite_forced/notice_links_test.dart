@Tags(['acceptance'])
library;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/closure_calendar/analytics.dart';
import 'package:sdlc_toy/closure_calendar/calendar_keys.dart';
import 'package:sdlc_toy/closure_calendar/closure_calendar_app.dart';
import 'package:sdlc_toy/closure_calendar/library.dart';
import 'package:url_launcher/link.dart';

Future<void> _pumpNovember(WidgetTester tester) async {
  tester.view.physicalSize = const Size(1080, 4000);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    ClosureCalendarApp(
      analytics: const NoopClosureAnalytics(),
      today: DateTime(2026, 11, 10),
    ),
  );
}

void main() {
  testWidgets('TC-toy-lite-forced-004 처음 열면 정기 휴관 기준 안내 문구가 보인다', (
    tester,
  ) async {
    await _pumpNovember(tester);

    expect(find.byKey(closureNoticeKey), findsOneWidget);
    expect(
      tester.widget<Text>(find.byKey(closureNoticeKey)).data,
      '정기 휴관 기준이며 임시 휴관은 각 도서관 공식 페이지에서 확인하세요',
    );
  });

  testWidgets('TC-toy-lite-forced-004 도서관 넷마다 https 공식 안내 링크가 있다', (
    tester,
  ) async {
    await _pumpNovember(tester);

    for (final library in geumcheonLibraries) {
      final link = find.byKey(officialLinkKey(library.id));
      expect(link, findsOneWidget);
      final uri = tester.widget<Link>(link).uri;
      expect(uri, isNotNull);
      expect(uri!.scheme, 'https');
      expect(uri.host, isNotEmpty);
      expect(
        find.descendant(
          of: link,
          matching: find.text('${library.listLabel} 공식 안내'),
        ),
        findsOneWidget,
      );
    }
  });
}
