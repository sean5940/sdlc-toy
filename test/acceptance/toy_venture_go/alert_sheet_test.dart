@Tags(['acceptance'])
library;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/validation.dart';
import 'package:sdlc_toy/holiday_planner/ui/alert_sheet.dart';
import 'package:sdlc_toy/holiday_planner/ui/plan_result_page.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'harness.dart';

void main() {
  testWidgets('TC-toy-venture-go-020 알림 칸의 가격 보기로 가격 안내·구매 버튼·이메일 칸이 열린다', (
    tester,
  ) async {
    useTallView(tester);
    await openResult(tester, Rig(), 2);

    expect(
      textIn(toyVentureGo02AlertTitle, '학사일정이 바뀌면 알려 드려요'),
      findsOneWidget,
    );
    expect(textIn(toyVentureGo02PricingOpenButton, '가격 보기'), findsOneWidget);

    await tapKey(tester, toyVentureGo02PricingOpenButton);

    expect(
      textContainingIn(toyVentureGo03PriceText, '학년도 알림 이용권 3,900원'),
      findsOneWidget,
    );
    expect(
      textContainingIn(toyVentureGo03PriceScope, '고른 학교 한 곳'),
      findsOneWidget,
    );
    expect(
      textContainingIn(toyVentureGo03PriceScope, '이메일로 알림'),
      findsOneWidget,
    );
    expect(find.byKey(toyVentureGo03PurchaseButton), findsOneWidget);
    expect(find.byKey(toyVentureGo03EmailInput), findsOneWidget);
    expect(find.byKey(toyVentureGo03ConsentCheckbox), findsOneWidget);
    expect(find.byKey(toyVentureGo03SignupButton), findsOneWidget);
  });

  testWidgets('TC-toy-venture-go-021 구매 버튼은 주소를 바꾸지 않고 결제 미운영 안내와 이메일 칸 초점을 준다', (
    tester,
  ) async {
    useTallView(tester);
    final reports = <MethodCall>[];
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      SystemChannels.navigation,
      (call) async {
        reports.add(call);
        return null;
      },
    );
    addTearDown(
      () => tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
        SystemChannels.navigation,
        null,
      ),
    );
    final rig = Rig();
    await openResult(tester, rig, 2);
    await tapKey(tester, toyVentureGo02PricingOpenButton);
    reports.clear();
    final callsBefore = rig.api.totalCalls;

    await tapKey(tester, toyVentureGo03PurchaseButton);

    final locations = [
      for (final call in reports)
        if (call.method == 'routeInformationUpdated')
          '${(call.arguments as Map)['location'] ?? (call.arguments as Map)['uri']}',
    ];
    expect(
      locations.every((location) => Uri.parse(location).path == '/'),
      isTrue,
      reason: '구매 버튼이 주소를 바꾸면 안 된다: $locations',
    );
    expect(rig.api.totalCalls, callsBefore);
    expect(find.byType(PlanResultPage), findsOneWidget);
    expect(find.byType(AlertSheet), findsOneWidget);
    expect(
      textContainingIn(toyVentureGo03NoPaymentNotice, '아직 결제를 받지 않아요'),
      findsOneWidget,
    );
    expect(find.byKey(toyVentureGo03EmailInput), findsOneWidget);
    final emailField = tester.widget<TextField>(
      find.byKey(toyVentureGo03EmailInput),
    );
    expect(emailField.focusNode?.hasFocus, isTrue);
  });

  testWidgets('TC-toy-venture-go-022 동의하고 올바른 이메일을 넣으면 등록 완료가 보인다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    await openResult(tester, rig, 2);
    await tapKey(tester, toyVentureGo02PricingOpenButton);

    await signUp(tester, 'parent@example.com');

    expect(rig.api.preregisterCalls, hasLength(1));
    expect(rig.api.preregisterCalls.first.email, 'parent@example.com');
    expect(rig.api.preregisterCalls.first.consent, isTrue);
    expect(textIn(toyVentureGo03SignupDone, '등록됐어요'), findsOneWidget);
  });

  testWidgets('TC-toy-venture-go-023 동의가 없거나 이메일 꼴이 아니면 보내지 않고 이유를 보인다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    await openResult(tester, rig, 2);
    await tapKey(tester, toyVentureGo02PricingOpenButton);

    // (가) 동의 없이 올바른 이메일로 등록한다.
    await enterKey(tester, toyVentureGo03EmailInput, 'parent@example.com');
    await tapKey(tester, toyVentureGo03SignupButton);
    expect(
      textIn(toyVentureGo03ConsentError, '개인정보 수집·이용에 동의해 주세요'),
      findsOneWidget,
    );
    expect(rig.api.preregisterCalls, isEmpty);
    expect(find.byKey(toyVentureGo03SignupDone), findsNothing);
    expect(rig.recorder.named('alert_signup_submit'), isEmpty);

    // (나) 동의하고 이메일 꼴이 틀린 값으로 등록한다.
    await tapKey(tester, toyVentureGo03ConsentCheckbox);
    await enterKey(tester, toyVentureGo03EmailInput, 'parent@');
    await tapKey(tester, toyVentureGo03SignupButton);
    expect(textIn(toyVentureGo03EmailError, '이메일 주소를 확인해 주세요'), findsOneWidget);
    expect(rig.api.preregisterCalls, isEmpty);
    expect(find.byKey(toyVentureGo03SignupDone), findsNothing);
    expect(rig.recorder.named('alert_signup_submit'), isEmpty);

    expect(
      validateSignup(email: 'parent@example.com', consent: false),
      SignupProblem.consentMissing,
    );
    expect(
      validateSignup(email: 'parent@', consent: true),
      SignupProblem.invalidEmail,
    );
    expect(
      validateSignup(email: 'parent@', consent: false),
      SignupProblem.consentMissing,
    );
  });
}
