@Tags(['acceptance'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'harness.dart';

void main() {
  testWidgets('TC-toy-venture-go-015 결과 화면에 공지 확인 안내와 신고 링크가 있다', (
    tester,
  ) async {
    useTallView(tester);
    await openResult(tester, Rig(), 2);

    expect(
      textIn(toyVentureGo02NoticeCheck, '학교 공지로 날짜를 확인하세요'),
      findsOneWidget,
    );
    expect(textIn(toyVentureGo02ReportLink, '학사일정 오류 신고'), findsOneWidget);
  });

  testWidgets('TC-toy-venture-go-016 신고는 사유를 골라야 보내지고 고른 뒤 접수 안내가 보인다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    await openResult(tester, rig, 2);
    final callsBefore = rig.api.totalCalls;

    await tapKey(tester, toyVentureGo02ReportLink);
    expect(
      textIn(toyVentureGo04ReasonWrongSchedule, '학사일정이 틀렸어요'),
      findsOneWidget,
    );
    expect(
      textIn(toyVentureGo04ReasonNotFit, '추천이 우리 집과 맞지 않아요'),
      findsOneWidget,
    );
    expect(textIn(toyVentureGo04ReasonOther, '기타'), findsOneWidget);

    await tapKey(tester, toyVentureGo04ReportSubmitButton);
    expect(
      buttonOf(tester, toyVentureGo04ReportSubmitButton).onPressed,
      isNull,
    );
    expect(find.byKey(toyVentureGo04ReportDone), findsNothing);

    await tapKey(tester, toyVentureGo04ReasonNotFit);
    await tapKey(tester, toyVentureGo04ReportSubmitButton);
    expect(textIn(toyVentureGo04ReportDone, '신고가 접수됐어요'), findsOneWidget);
    expect(rig.api.totalCalls, callsBefore);
  });
}
