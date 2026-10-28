import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';
import 'package:sdlc_toy/holiday_planner/server/preregistration_store.dart';

const _docsPath = 'projects/demo/databases/(default)/documents';

http.Response _json(Object body) => http.Response(
  jsonEncode(body),
  200,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

/// 문서 이름 목록을 들고 쪽 단위(2건)로 목록을 돌려주는 Firestore 흉내.
class _FakeFirestore {
  _FakeFirestore(int count)
    : names = [
        for (var i = 1; i <= count; i++) '$_docsPath/preregistrations/d$i',
      ];

  final List<String> names;
  final List<http.BaseRequest> requests = [];
  String? createdBody;

  Future<http.Response> handle(http.Request request) async {
    requests.add(request);
    final path = Uri.decodeFull(request.url.path);
    if (request.method == 'POST') {
      createdBody = request.body;
      return _json({'name': '$_docsPath/preregistrations/new'});
    }
    if (request.method == 'DELETE') {
      final name = path.substring('/v1/'.length);
      names.remove(name);
      return _json({});
    }
    final offset = int.parse(request.url.queryParameters['pageToken'] ?? '0');
    final page = names.skip(offset).take(2).toList();
    final more = offset + page.length < names.length;
    return _json({
      'documents': [
        for (final name in page)
          {
            'name': name,
            'fields': {
              'email': {'stringValue': 'x@example.com'},
            },
          },
      ],
      'nextPageToken': ?(more ? '${offset + page.length}' : null),
    });
  }
}

FirestorePreregistrationStore _store(_FakeFirestore fake) =>
    FirestorePreregistrationStore(
      firestore: FirestoreApi(MockClient(fake.handle)),
      projectId: 'demo',
    );

void main() {
  group('메모리 저장소', () {
    test('셋을 넣고 전부 지우면 3 을 돌려주고 개수와 문서가 비는다', () async {
      final store = InMemoryPreregistrationStore();
      await store.add('a@example.com');
      await store.add('b@example.com');
      await store.add('c@example.com');

      expect(await store.count(), 3);
      expect(await store.deleteAll(), 3);

      expect(await store.count(), 0);
      expect(store.documents, isEmpty);
    });

    test('비어 있는 저장소를 전부 지우면 0 을 돌려준다', () async {
      expect(await InMemoryPreregistrationStore().deleteAll(), 0);
    });
  });

  group('Firestore 저장소', () {
    test('이메일을 넣으면 preregistrations 컬렉션에 email 문자열 필드로 만든다', () async {
      final fake = _FakeFirestore(0);

      await _store(fake).add('a@example.com');

      final request = fake.requests.single;
      expect(request.method, 'POST');
      expect(
        Uri.decodeFull(request.url.path),
        '/v1/$_docsPath/preregistrations',
      );
      final body = jsonDecode(fake.createdBody!) as Map<String, Object?>;
      expect(body['fields'], {
        'email': {'stringValue': 'a@example.com'},
      });
    });

    test('목록이 여러 쪽이어도 문서를 모두 세어 돌려준다', () async {
      final fake = _FakeFirestore(5);

      expect(await _store(fake).count(), 5);
    });

    test('목록이 여러 쪽이어도 문서를 빠짐없이 지우고 지운 수를 돌려준다', () async {
      final fake = _FakeFirestore(5);

      final deleted = await _store(fake).deleteAll();

      expect(deleted, 5);
      expect(fake.names, isEmpty);
    });

    test('비어 있는 컬렉션을 전부 지우면 삭제 요청 없이 0 을 돌려준다', () async {
      final fake = _FakeFirestore(0);

      expect(await _store(fake).deleteAll(), 0);
      expect(fake.requests.where((r) => r.method == 'DELETE'), isEmpty);
    });
  });
}
