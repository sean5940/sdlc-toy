import 'package:flutter/foundation.dart';

class CounterController extends ValueNotifier<int> {
  CounterController({int initialValue = 0}) : super(initialValue);

  void increment() {
    value = value + 1;
  }

  // TASK-1 에서 구현
  void decrement() {}

  // TASK-1 에서 구현
  void reset() {}
}
