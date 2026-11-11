@Tags(['acceptance'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'harness.dart';

void main() {
  testWidgets(
    'TC-toy-venture-go-024 결과 화면이 처음 그려질 때 plan_calculated 가 한 번 정한 매개변수로 나간다',
    (tester) async {
      useTallView(tester);
      final rig = Rig();
      await openResult(tester, rig, 2);

      final first = rig.recorder.named('plan_calculated');
      expect(first, hasLength(1));
      expect(first.first.parameters, {
        'region_code': 'B10',
        'school_level': 'elementary',
        'leave_days': 2,
        'max_streak_days': 5,
      });

      await tapClosureButton(
        tester,
        '2027-05-06',
        toyVentureGo02ClosureAddButton,
      );

      expect(rig.recorder.named('plan_calculated'), hasLength(1));
    },
  );

  testWidgets('TC-toy-venture-go-025 나머지 다섯 이벤트가 정한 때에 그 순서로 한 번씩 나간다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();

    await driveSixEventFlow(tester, rig);

    final others = [
      for (final e in rig.recorder.events)
        if (e.name != 'plan_calculated') e,
    ];
    expect(
      [for (final e in others) e.name],
      [
        'school_select_view',
        'schedule_report_click',
        'pricing_view',
        'purchase_intent_click',
        'alert_signup_submit',
      ],
    );
    expect(rig.recorder.events.first.name, 'school_select_view');
    for (final e in others) {
      expect(e.parameters, isEmpty, reason: '${e.name} 의 매개변수는 비어 있어야 한다');
    }
  });
}
