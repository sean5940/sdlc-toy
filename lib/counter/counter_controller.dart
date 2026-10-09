import 'package:flutter/foundation.dart';

class CounterController extends ValueNotifier<int> {
  CounterController({int initialValue = 0}) : super(initialValue);

  void increment() {
    value = value + 1;
  }

  void decrement() {
    value = value - 1;
  }

  void reset() {
    value = 1;
  }
}
