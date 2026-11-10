@Tags(['acceptance'])
library;

import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/closure_calendar/analytics.dart';
import 'package:sdlc_toy/closure_calendar/calendar_keys.dart';
import 'package:sdlc_toy/closure_calendar/closure_calendar_app.dart';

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

Future<void> _expandPanel(WidgetTester tester) async {
  expect(find.byKey(pricingPanelKey), findsOneWidget);
  expect(find.byKey(pricingTextKey), findsNothing);
  await tester.tap(find.byKey(pricingPanelKey));
  await tester.pumpAndSettle();
}

// 펼침 머리줄(ListTile·InkWell·아이콘)은 넣지 않고 입력창과 버튼 계열만 모은다.
List<Finder> _inputAndButtonFinders() => [
  find.bySubtype<EditableText>(),
  find.bySubtype<ButtonStyleButton>(),
  find.bySubtype<IconButton>(),
  find.bySubtype<FloatingActionButton>(),
  find.bySubtype<MaterialButton>(),
  find.bySubtype<CupertinoButton>(),
];

void main() {
  testWidgets('TC-toy-lite-forced-005 가격 칸을 펼치면 월 1,000원 준비 중이라는 문구가 보인다', (
    tester,
  ) async {
    await _pumpNovember(tester);

    await _expandPanel(tester);

    expect(find.byKey(pricingTextKey), findsOneWidget);
    expect(
      tester.widget<Text>(find.byKey(pricingTextKey)).data,
      '휴관 전날 알림 월 1,000원, 준비 중',
    );
  });

  testWidgets('TC-toy-lite-forced-005 가격 칸을 펼쳐도 입력창과 버튼이 없다', (tester) async {
    await _pumpNovember(tester);

    await _expandPanel(tester);

    for (final matcher in _inputAndButtonFinders()) {
      expect(
        find.descendant(of: find.byKey(pricingPanelKey), matching: matcher),
        findsNothing,
      );
    }
  });

  // 오라클 자체 확인은 처음부터 green 인 시험이다. red-first 판정은 leaf 이름의 첫 토큰으로 TC 를 세므로
  // TC-ID 는 group 이름에만 두어 전체 이름은 TC-ID 로 시작하되 TC-005 의 red 판정에는 섞이지 않게 한다.
  group('TC-toy-lite-forced-005', () {
    testWidgets('오라클 자체 확인: 버튼이 든 펼침 칸에서는 버튼 matcher 가 하나를 찾는다', (
      tester,
    ) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: ExpansionTile(
              key: pricingPanelKey,
              title: const Text('휴관 전날 알림'),
              children: [
                FilledButton(onPressed: () {}, child: const Text('결제')),
              ],
            ),
          ),
        ),
      );
      await tester.tap(find.byKey(pricingPanelKey));
      await tester.pumpAndSettle();

      expect(
        find.descendant(
          of: find.byKey(pricingPanelKey),
          matching: find.bySubtype<ButtonStyleButton>(),
        ),
        findsOneWidget,
      );
    });
  });
}
