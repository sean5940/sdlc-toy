@Tags(['acceptance'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/server/preregistration_store.dart';

import 'harness.dart';

void main() {
  test('TC-toy-venture-go-030 삭제 절차 한 번으로 사전 등록 이메일이 모두 지워진다', () async {
    final store = InMemoryPreregistrationStore();
    await store.add('a@example.com');
    await store.add('b@example.com');
    await store.add('c@example.com');

    final deleted = await store.deleteAll();

    expect(deleted, 3);
    expect(await store.count(), 0);
    expect(store.documents, isEmpty);
  });

  test(
    'TC-toy-venture-go-034 서버가 사전 등록을 이메일 칸 하나로 저장하고 조건이 안 맞으면 거절한다',
    () async {
      final server = ServerRig();
      const path = '/api/preregistrations';

      final saved = await postJson(server.handler, path, {
        'email': 'parent@example.com',
        'consent': true,
      });
      expect(saved.statusCode, 201);
      expect(server.preregistrations.documents, [
        {'email': 'parent@example.com'},
      ]);

      final noConsent = await postJson(server.handler, path, {
        'email': 'parent@example.com',
        'consent': false,
      });
      expect(noConsent.statusCode, 400);
      expect(
        decodeBody(await noConsent.readAsString())?['error'],
        'consent_required',
      );

      final badEmail = await postJson(server.handler, path, {
        'email': 'parent@',
        'consent': true,
      });
      expect(badEmail.statusCode, 400);
      expect(
        decodeBody(await badEmail.readAsString())?['error'],
        'invalid_email',
      );

      final notJson = await postRaw(server.handler, path, 'not json');
      expect(notJson.statusCode, 400);
      expect(decodeBody(await notJson.readAsString())?['error'], 'bad_request');

      expect(await server.preregistrations.count(), 1);
    },
  );
}
