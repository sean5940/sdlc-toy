@Tags(['acceptance'])
library;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'fakes.dart';
import 'harness.dart';

/// 좁은 화면에서는 버튼이 화면 밖일 수 있어 보이게 스크롤한 뒤 탭한다.
Future<void> tapVisible(WidgetTester tester, Key key) async {
  expect(find.byKey(key), findsOneWidget, reason: '$key 위젯이 화면에 하나 있어야 한다');
  await tester.ensureVisible(find.byKey(key));
  await tester.pumpAndSettle();
  await tester.tap(find.byKey(key));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('TC-toy-venture-go-038 360 논리 픽셀 너비에서 화면 넷이 넘치지 않는다', (
    tester,
  ) async {
    useViewSize(tester, const Size(360, 800));

    // (가) 학교 검색 결과
    final searchRig = Rig();
    await pumpApp(tester, searchRig);
    await enterKey(tester, toyVentureGo01SchoolSearchInput, '예시');
    await tapVisible(tester, toyVentureGo01SchoolSearchButton);
    expect(
      find.byKey(toyVentureGo01SchoolResultList),
      findsOneWidget,
      reason: '검색 결과 상태에 도달해야 한다',
    );
    expect(tester.takeException(), isNull);

    // (나) 결과 화면
    await tester.pumpWidget(const SizedBox());
    final resultRig = Rig();
    await resultRig.store.saveSchool(school);
    await pumpApp(tester, resultRig);
    await enterKey(tester, toyVentureGo01LeaveDaysInput, '2');
    await tapVisible(tester, toyVentureGo01CalculateButton);
    expect(
      find.byKey(toyVentureGo02BreakRange),
      findsOneWidget,
      reason: '결과 화면 상태에 도달해야 한다',
    );
    expect(tester.takeException(), isNull);

    // (다) 가격 보기를 연 상태
    await tapVisible(tester, toyVentureGo02PricingOpenButton);
    expect(
      find.byKey(toyVentureGo03PriceText),
      findsOneWidget,
      reason: '가격 안내 시트 상태에 도달해야 한다',
    );
    expect(tester.takeException(), isNull);

    // (라) 신고 대화 상자를 연 상태
    await tapVisible(tester, toyVentureGo03SheetCloseButton);
    await tapVisible(tester, toyVentureGo02ReportLink);
    expect(
      find.byKey(toyVentureGo04ReasonOther),
      findsOneWidget,
      reason: '신고 대화 상자 상태에 도달해야 한다',
    );
    expect(tester.takeException(), isNull);

    // (마) 휴업일 05-06·05-07 을 더해 날짜 칸 띠가 두 줄(9일 구간)이 된 결과 화면
    await tester.pumpWidget(const SizedBox());
    final stripRig = Rig();
    await stripRig.store.saveSchool(school);
    await pumpApp(tester, stripRig);
    await enterKey(tester, toyVentureGo01LeaveDaysInput, '4');
    await tapVisible(tester, toyVentureGo01CalculateButton);
    for (final iso in ['2027-05-06', '2027-05-07']) {
      expect(find.text(iso), findsOneWidget, reason: "'$iso' 보정 줄이 있어야 한다");
      final addButton = keyInRowOf(iso, toyVentureGo02ClosureAddButton);
      expect(addButton, findsOneWidget, reason: "'$iso' 줄에 더하기 버튼이 있어야 한다");
      await tester.ensureVisible(addButton);
      await tester.pumpAndSettle();
      await tester.tap(addButton);
      await tester.pumpAndSettle();
    }
    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-09, 9일',
      reason: '9일 구간 상태에 도달해야 한다',
    );
    expect(tester.takeException(), isNull);
  });
}
