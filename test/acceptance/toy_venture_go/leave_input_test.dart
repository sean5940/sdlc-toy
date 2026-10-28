@Tags(['acceptance'])
library;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/validation.dart';
import 'package:sdlc_toy/holiday_planner/ui/plan_result_page.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'fakes.dart';
import 'harness.dart';

void main() {
  testWidgets('TC-toy-venture-go-005 범위 밖 연차 일수는 계산하지 않고 0 과 25 는 계산한다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    rig.api.calendar = cal006;
    await rig.store.saveSchool(school);
    await pumpApp(tester, rig);

    for (final input in ['-1', '26', '2.5']) {
      await enterKey(tester, toyVentureGo01LeaveDaysInput, input);
      await tapKey(tester, toyVentureGo01CalculateButton);

      expect(find.byType(PlanResultPage), findsNothing, reason: input);
      expect(rig.api.calendarCalls, isEmpty, reason: input);
      expect(
        textOf(tester, toyVentureGo01LeaveDaysHint),
        '0~25 사이 정수로 넣어 주세요',
        reason: input,
      );
      final hint = textWidget(tester, toyVentureGo01LeaveDaysHint);
      final errorColor = Theme.of(
        tester.element(find.byKey(toyVentureGo01LeaveDaysHint)),
      ).colorScheme.error;
      expect(hint.style?.color, errorColor, reason: input);
    }

    await enterKey(tester, toyVentureGo01LeaveDaysInput, '0');
    await tapKey(tester, toyVentureGo01CalculateButton);
    expect(find.byType(PlanResultPage), findsOneWidget);

    await tapKey(tester, toyVentureGo02EditInputsLink);
    await enterKey(tester, toyVentureGo01LeaveDaysInput, '25');
    await tapKey(tester, toyVentureGo01CalculateButton);
    expect(find.byType(PlanResultPage), findsOneWidget);

    expect(parseLeaveDays('-1'), isNull);
    expect(parseLeaveDays('26'), isNull);
    expect(parseLeaveDays('2.5'), isNull);
    expect(parseLeaveDays(''), isNull);
    expect(parseLeaveDays('0'), 0);
    expect(parseLeaveDays('25'), 25);
  });
}
