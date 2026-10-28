import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

void main() {
  test('core 폴더의 소스는 package:flutter 와 dart:ui 를 import 하지 않는다', () {
    final files = Directory('lib/holiday_planner/core')
        .listSync(recursive: true)
        .whereType<File>()
        .where((file) => file.path.endsWith('.dart'))
        .toList();
    expect(files.length, greaterThanOrEqualTo(5));

    final importPattern = RegExp(
      r'''^\s*(import|export)\s+['"](package:flutter/|dart:ui)''',
      multiLine: true,
    );
    final offenders = [
      for (final file in files)
        if (importPattern.hasMatch(file.readAsStringSync())) file.path,
    ];
    expect(offenders, isEmpty);
  });
}
