import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/counter/counter_controller.dart';

void main() {
  test('값이 -3 일 때 reset 하면 값이 0 이 된다', () {
    final controller = CounterController(initialValue: -3);
    addTearDown(controller.dispose);

    controller.reset();

    expect(controller.value, 0);
  });

  test('값이 5 일 때 reset 하면 값이 0 이 된다', () {
    final controller = CounterController(initialValue: 5);
    addTearDown(controller.dispose);

    controller.reset();

    expect(controller.value, 0);
  });

  test('값이 0 일 때 reset 하면 값은 0 그대로이고 리스너를 부르지 않는다', () {
    final controller = CounterController(initialValue: 0);
    addTearDown(controller.dispose);
    var notifyCount = 0;
    controller.addListener(() => notifyCount++);

    controller.reset();

    expect(controller.value, 0);
    expect(notifyCount, 0);
  });

  test('값이 5 일 때 reset 하면 리스너를 한 번 부른다', () {
    final controller = CounterController(initialValue: 5);
    addTearDown(controller.dispose);
    var notifyCount = 0;
    controller.addListener(() => notifyCount++);

    controller.reset();

    expect(notifyCount, 1);
  });

  test('기본 값 0 에서 decrement 하면 0 아래인 -1 이 된다', () {
    final controller = CounterController();
    addTearDown(controller.dispose);

    controller.decrement();

    expect(controller.value, -1);
  });

  test('시작 값이 2 일 때 increment 하면 값이 3 이 된다', () {
    final controller = CounterController(initialValue: 2);
    addTearDown(controller.dispose);

    controller.increment();

    expect(controller.value, 3);
  });
}
