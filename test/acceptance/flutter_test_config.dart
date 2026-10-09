@Tags(['acceptance'])
library;

import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';

// testWidgets 는 expect 실패(TestFailure)도 문자열 오류로 다시 등록한다. 그대로 두면 JSON
// 보고에서 assertion 실패와 다른 예외가 똑같이 result error 로 찍혀 red-first 판정이 둘을
// 가르지 못한다. TestFailure 만 원래 객체로 등록하고 나머지 예외는 기본 보고에 넘긴다.
Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  final defaultReporter = reportTestException;
  reportTestException = (details, testDescription) {
    final exception = details.exception;
    if (exception is TestFailure) {
      FlutterError.dumpErrorToConsole(details, forceReport: true);
      registerException(exception, details.stack ?? StackTrace.empty);
      return;
    }
    defaultReporter(details, testDescription);
  };
  await testMain();
}
