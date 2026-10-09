import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/counter/counter_screen.dart';
import 'package:sdlc_toy/ux_keys.dart';

void main() {
  testWidgets('감소 버튼을 한 번 누르면 표시된 값이 -1 이 된다', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: CounterScreen()));

    await tester.tap(find.byKey(toy01DecrementButton));
    await tester.pump();

    expect(tester.widget<Text>(find.byKey(toy01CounterValue)).data, '-1');
  });

  testWidgets('화면을 트리에서 빼도 예외가 나지 않는다', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: CounterScreen()));

    await tester.pumpWidget(const SizedBox());

    expect(tester.takeException(), isNull);
  });
}
