@Tags(['acceptance'])
library;

import 'package:flutter_test/flutter_test.dart';

import 'fakes.dart';
import 'harness.dart';

// 화면 흐름(driveSixEventFlow)이 위젯 시험 도구를 요구해 testWidgets 로 쓴다.
// 서버 요청은 가짜 시계 밖에서 돌리려고 runAsync 로 감싼다.
void main() {
  testWidgets('TC-toy-venture-go-033 이벤트 매개변수와 서버 로그에 학교 코드·이름·이메일이 없다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    await driveSixEventFlow(tester, rig);

    // 아무것도 안 보냈는데 "없다"가 통과하지 않도록, 여섯 이벤트가 나갔는지 먼저 본다.
    expect(rig.recorder.events, hasLength(6));
    final eventText = rig.recorder.flattenedText;

    final server = ServerRig();
    final failedStatus = await tester.runAsync(() async {
      await postJson(server.handler, '/api/schools/search', {'query': '예시초'});
      await postJson(server.handler, '/api/schools/lookup', {
        'schoolCode': '7010001',
      });
      final calendarBody = {'school': school.toJson(), 'from': '2027-05-01'};
      await postJson(server.handler, '/api/calendar', calendarBody);
      await postJson(server.handler, '/api/preregistrations', {
        'email': 'parent@example.com',
        'consent': true,
      });
      await getPath(server.handler, '/schools/7010001');
      server.neis.failSchedule = true;
      final failed = await postJson(
        server.handler,
        '/api/calendar',
        calendarBody,
      );
      return (failed.statusCode, decodeBody(await failed.readAsString()));
    });

    final lines = server.logger.lines;
    expect(lines, isNotEmpty, reason: '서버가 요청을 로그로 남겨야 한다');
    expect(failedStatus?.$1, 502);
    expect(failedStatus?.$2, {'error': 'upstream'});
    expect(
      lines.any((line) => line.contains('upstream')),
      isTrue,
      reason: '외부 실패 요청의 로그 줄에 upstream 이 있어야 한다',
    );

    final collected = '$eventText\n${lines.join('\n')}';
    for (final secret in ['7010001', '예시초등학교', '예시초', 'parent@example.com']) {
      expect(
        collected,
        isNot(contains(secret)),
        reason: "'$secret' 이 이벤트나 서버 로그에 나오면 안 된다",
      );
    }
  });
}
