@Tags(['acceptance'])
library;

import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/counter/counter_screen.dart';
import 'package:sdlc_toy/main.dart';
import 'package:sdlc_toy/ux_keys.dart';

Future<void> _pumpScreen(WidgetTester tester, int initialValue) => tester
    .pumpWidget(MaterialApp(home: CounterScreen(initialValue: initialValue)));

String? _counterText(WidgetTester tester) =>
    tester.widget<Text>(find.byKey(toy01CounterValue)).data;

void main() {
  testWidgets('TC-toy-001 첫 화면에 되돌리기 버튼이 보인다', (tester) async {
    await tester.pumpWidget(const CounterApp());

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    expect(find.text('되돌리기'), findsOneWidget);
    expect(
      tester.widget(find.byKey(toy01ResetButton)),
      isA<ButtonStyleButton>().having(
        (b) => b.onPressed,
        'onPressed',
        isNotNull,
      ),
    );
  });

  testWidgets('TC-toy-002 값이 5일 때 되돌리기를 누르면 0이 된다', (tester) async {
    await _pumpScreen(tester, 5);

    // 버튼이 없으면 탭에서 예외가 나므로 먼저 단언으로 실패시킨다
    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
  });

  testWidgets('TC-toy-003 값이 -3일 때 되돌리기를 누르면 0이 된다', (tester) async {
    await _pumpScreen(tester, -3);

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
  });

  testWidgets('TC-toy-004 값이 0일 때 되돌리기를 눌러도 0이고 오류가 없다', (tester) async {
    await _pumpScreen(tester, 0);

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
    expect(tester.takeException(), isNull);
    expect(find.byType(ErrorWidget), findsNothing);
    expect(find.byType(Dialog), findsNothing);
    expect(find.byType(BottomSheet), findsNothing);
    expect(find.byType(SnackBar), findsNothing);
  });

  testWidgets('TC-toy-005 값이 5일 때 되돌리기를 눌러도 안내창이 뜨지 않는다', (tester) async {
    await _pumpScreen(tester, 5);

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(find.byType(Dialog), findsNothing);
    expect(find.byType(CupertinoAlertDialog), findsNothing);
    expect(find.byType(BottomSheet), findsNothing);
    expect(find.byType(SnackBar), findsNothing);
    expect(find.byType(CounterScreen), findsOneWidget);
    expect(_counterText(tester), '0');
  });

  testWidgets('TC-toy-006 값이 10일 때 되돌리기를 한 번 누르면 0이 된다', (tester) async {
    await _pumpScreen(tester, 10);

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
  });

  testWidgets('TC-toy-007 값이 -3일 때 되돌리기를 누르면 확인 없이 0이 된다', (tester) async {
    await _pumpScreen(tester, -3);

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
    expect(find.byType(Dialog), findsNothing);
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('TC-toy-007 값이 0일 때 되돌리기를 누르면 확인 없이 0이 된다', (tester) async {
    await _pumpScreen(tester, 0);

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
    expect(find.byType(Dialog), findsNothing);
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('TC-toy-007 값이 5일 때 되돌리기를 누르면 확인 없이 0이 된다', (tester) async {
    await _pumpScreen(tester, 5);

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
    expect(find.byType(Dialog), findsNothing);
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('TC-toy-007 값이 10일 때 되돌리기를 누르면 확인 없이 0이 된다', (tester) async {
    await _pumpScreen(tester, 10);

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
    expect(find.byType(Dialog), findsNothing);
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('TC-toy-007 값이 1000일 때 되돌리기를 누르면 확인 없이 0이 된다', (tester) async {
    await _pumpScreen(tester, 1000);

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
    expect(find.byType(Dialog), findsNothing);
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('TC-toy-007 앱에서 3번 올린 뒤 되돌리면 확인 없이 0이 된다', (tester) async {
    await tester.pumpWidget(const CounterApp());
    for (var i = 0; i < 3; i++) {
      await tester.tap(find.byKey(toy01IncrementButton));
      await tester.pump();
    }
    expect(_counterText(tester), '3');

    expect(find.byKey(toy01ResetButton), findsOneWidget);
    await tester.tap(find.byKey(toy01ResetButton));
    await tester.pumpAndSettle();

    expect(_counterText(tester), '0');
    expect(find.byType(Dialog), findsNothing);
    expect(find.byType(BottomSheet), findsNothing);
  });
}
