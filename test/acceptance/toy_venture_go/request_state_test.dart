@Tags(['acceptance'])
library;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/api/planner_api.dart';
import 'package:sdlc_toy/holiday_planner/ui/plan_result_page.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'fakes.dart';
import 'harness.dart';

const Duration _slow = Duration(seconds: 2);

/// 입력 칸에 들어 있는 글자. 칸이 없으면 단언 실패로 끝난다.
String? fieldText(WidgetTester tester, Key key) {
  expect(find.byKey(key), findsOneWidget, reason: '$key 입력 칸이 화면에 하나 있어야 한다');
  final editable = find.descendant(
    of: find.byKey(key),
    matching: find.byType(EditableText),
  );
  expect(editable, findsOneWidget, reason: '$key 안에 글자 입력 위젯이 하나 있어야 한다');
  return tester.widget<EditableText>(editable).controller.text;
}

/// 버튼을 누르고 1초 뒤 진행 표시와 비활성을 확인한 다음, 다시 눌러도 요청이 늘지 않는지 본다.
Future<void> tapTwiceWhileBusy(
  WidgetTester tester,
  Key button,
  String busyLabel,
  int Function() calls,
) async {
  await tapKey(tester, button, andSettle: false);
  await tester.pump(const Duration(seconds: 1));

  expect(buttonOf(tester, button).onPressed, isNull);
  expect(
    find.descendant(
      of: find.byKey(button),
      matching: find.byType(CircularProgressIndicator),
    ),
    findsOneWidget,
  );
  expect(textIn(button, busyLabel), findsOneWidget);

  await tester.tap(find.byKey(button), warnIfMissed: false);
  await tester.pump(const Duration(seconds: 1));
  await settle(tester);

  expect(calls(), 1);
  expect(find.byType(CircularProgressIndicator), findsNothing);
}

void main() {
  testWidgets('TC-toy-venture-go-027 요청 중에는 진행 표시가 보이고 같은 버튼을 다시 누를 수 없다', (
    tester,
  ) async {
    useTallView(tester);

    // (가) 검색
    final searchRig = Rig();
    searchRig.api.delay = _slow;
    await pumpApp(tester, searchRig);
    await enterKey(tester, toyVentureGo01SchoolSearchInput, '예시');
    await tapTwiceWhileBusy(
      tester,
      toyVentureGo01SchoolSearchButton,
      '찾는 중',
      () => searchRig.api.searchCalls.length,
    );

    // (나) 학교를 고르고 연차 2일로 계산
    await tester.pumpWidget(const SizedBox());
    final calcRig = Rig();
    await pumpApp(tester, calcRig);
    await searchSchoolsFor(tester, '예시');
    await tapInRow(tester, '예시초등학교', toyVentureGo01SchoolPickButton);
    await enterKey(tester, toyVentureGo01LeaveDaysInput, '2');
    calcRig.api.delay = _slow;
    await tapTwiceWhileBusy(
      tester,
      toyVentureGo01CalculateButton,
      '계산하는 중',
      () => calcRig.api.calendarCalls.length,
    );

    // (다) 가격 보기 뒤 동의하고 이메일을 넣어 등록
    await tester.pumpWidget(const SizedBox());
    final signupRig = Rig();
    await openResult(tester, signupRig, 2);
    await tapKey(tester, toyVentureGo02PricingOpenButton);
    await tapKey(tester, toyVentureGo03ConsentCheckbox);
    await enterKey(tester, toyVentureGo03EmailInput, 'parent@example.com');
    signupRig.api.delay = _slow;
    await tapTwiceWhileBusy(
      tester,
      toyVentureGo03SignupButton,
      '등록하는 중',
      () => signupRig.api.preregisterCalls.length,
    );
  });

  testWidgets('TC-toy-venture-go-028 계산이 실패하면 입력을 남긴 채 다시 시도로 결과를 연다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    rig.api.calendarError = const PlannerServerError(statusCode: 502);
    await rig.store.saveSchool(school);
    await pumpApp(tester, rig);

    await enterKey(tester, toyVentureGo01LeaveDaysInput, '2');
    await tapKey(tester, toyVentureGo01CalculateButton);

    expect(textOf(tester, toyVentureGo01RequestError), '잠시 후 다시 시도해 주세요');
    expect(textIn(toyVentureGo01RetryButton, '다시 시도'), findsOneWidget);
    expect(find.byKey(toyVentureGo01SelectedSchoolBadge), findsOneWidget);
    expect(fieldText(tester, toyVentureGo01LeaveDaysInput), '2');

    rig.api.calendarError = null;
    await tapKey(tester, toyVentureGo01RetryButton);

    expect(find.byType(PlanResultPage), findsOneWidget);
    expect(rig.api.calendarCalls, hasLength(2));
    final calls = rig.api.calendarCalls;
    final first = calls[0].school;
    final second = calls[1].school;
    expect(second.schoolCode, first.schoolCode);
    expect(second.officeCode, first.officeCode);
    expect(second.officeName, first.officeName);
    expect(second.name, first.name);
    expect(second.level, first.level);
    expect(calls[1].from, calls[0].from);
  });

  testWidgets('TC-toy-venture-go-029 연결이 끊기면 검색어와 이메일을 남긴 채 연결 안내가 보인다', (
    tester,
  ) async {
    useTallView(tester);

    // (가) 저장된 학교 없이 검색
    final searchRig = Rig();
    searchRig.api.searchError = const PlannerOffline();
    await pumpApp(tester, searchRig);
    await searchSchoolsFor(tester, '예시');
    expect(textOf(tester, toyVentureGo01RequestError), '연결이 끊겼어요');
    expect(find.byKey(toyVentureGo01RetryButton), findsOneWidget);
    expect(fieldText(tester, toyVentureGo01SchoolSearchInput), '예시');

    // (나) 결과 화면의 가격 안내에서 등록
    await tester.pumpWidget(const SizedBox());
    final signupRig = Rig();
    signupRig.api.preregisterError = const PlannerOffline();
    await openResult(tester, signupRig, 2);
    await tapKey(tester, toyVentureGo02PricingOpenButton);
    await signUp(tester, 'parent@example.com');
    expect(
      textContainingIn(toyVentureGo03RequestError, '연결이 끊겼어요'),
      findsOneWidget,
    );
    expect(find.byKey(toyVentureGo03RetryButton), findsOneWidget);
    expect(fieldText(tester, toyVentureGo03EmailInput), 'parent@example.com');
    expect(signupRig.recorder.named('alert_signup_submit'), isEmpty);
  });
}
