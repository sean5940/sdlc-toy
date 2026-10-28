import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/server/server_logger.dart';

void main() {
  test('errorKind 없이 기록하면 키 세 개짜리 JSON 한 줄이 남는다', () {
    final logger = RecordingServerLogger();

    logger.request(
      routeTemplate: '/api/schools',
      status: 200,
      elapsed: const Duration(milliseconds: 42),
    );

    final decoded = jsonDecode(logger.lines.single) as Map<String, dynamic>;
    expect(decoded.keys.toSet(), {'routeTemplate', 'status', 'elapsedMs'});
    expect(decoded['routeTemplate'], '/api/schools');
    expect(decoded['status'], 200);
    expect(decoded['elapsedMs'], 42);
  });

  test('errorKind 를 주면 그 값이 네 번째 키로 남는다', () {
    final logger = RecordingServerLogger();

    logger.request(
      routeTemplate: '/api/calendar',
      status: 502,
      elapsed: const Duration(seconds: 5),
      errorKind: 'upstream',
    );

    final decoded = jsonDecode(logger.lines.single) as Map<String, dynamic>;
    expect(decoded.keys.toSet(), {
      'routeTemplate',
      'status',
      'elapsedMs',
      'errorKind',
    });
    expect(decoded['errorKind'], 'upstream');
    expect(decoded['elapsedMs'], 5000);
  });

  test('표준 출력 로거는 기록용 로거와 같은 문자열을 sink 로 보낸다', () {
    final received = <String>[];
    final stdoutLogger = StdoutServerLogger(sink: received.add);
    final recording = RecordingServerLogger();

    for (final logger in [stdoutLogger, recording]) {
      logger.request(
        routeTemplate: '/api/preregister',
        status: 400,
        elapsed: const Duration(milliseconds: 7),
        errorKind: 'validation',
      );
    }

    expect(received, recording.lines);
  });
}
