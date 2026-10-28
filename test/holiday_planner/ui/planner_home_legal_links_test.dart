import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/storage/planner_store.dart';
import 'package:sdlc_toy/holiday_planner/ui/holiday_planner_app.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'home_page_fakes.dart';

Future<void> pumpNarrowHome(WidgetTester tester, PlannerStore store) async {
  tester.view.physicalSize = const Size(360, 800);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    HolidayPlannerApp(
      api: FakePlannerApi(),
      store: store,
      analytics: RecordingAnalytics(),
      today: today,
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('학교를 고르기 전 첫 화면을 열면 개인정보처리방침과 운영자 정보 링크가 하나씩 보인다', (
    tester,
  ) async {
    await pumpHome(
      tester,
      api: FakePlannerApi(),
      store: InMemoryPlannerStore(),
    );

    expect(find.text('개인정보처리방침'), findsOneWidget);
    expect(find.text('운영자 정보'), findsOneWidget);
    expect(find.byKey(toyVentureGo01CalculateButton), findsNothing);
  });

  testWidgets('저장된 학교로 첫 화면을 열면 두 링크가 계산 버튼보다 아래에 있고 눌러도 예외가 없다', (
    tester,
  ) async {
    final store = InMemoryPlannerStore();
    await store.saveSchool(school);
    await pumpHome(tester, api: FakePlannerApi(), store: store);

    final calculateTop = tester
        .getTopLeft(find.byKey(toyVentureGo01CalculateButton))
        .dy;
    for (final label in ['개인정보처리방침', '운영자 정보']) {
      expect(tester.getTopLeft(find.text(label)).dy, greaterThan(calculateTop));
      await tester.tap(find.text(label));
      await tester.pump();
    }

    expect(tester.takeException(), isNull);
  });

  testWidgets('폭 360에서 학교를 고르기 전 첫 화면에 링크가 보이고 넘침 예외가 없다', (tester) async {
    await pumpNarrowHome(tester, InMemoryPlannerStore());

    await tester.ensureVisible(find.text('운영자 정보'));
    await tester.pump();

    expect(find.text('개인정보처리방침'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('폭 360에서 학교를 고른 첫 화면에 링크가 보이고 넘침 예외가 없다', (tester) async {
    final store = InMemoryPlannerStore();
    await store.saveSchool(school);
    await pumpNarrowHome(tester, store);

    await tester.ensureVisible(find.text('운영자 정보'));
    await tester.pump();

    expect(find.text('개인정보처리방침'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
