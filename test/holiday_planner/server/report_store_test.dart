import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/server/report_store.dart';

const _docsPath = 'projects/demo/databases/(default)/documents';

const _dated = ScheduleReport(
  reason: 'wrong_schedule',
  wrongDate: CalendarDate(2027, 5, 4),
  dateKind: 'partial_grade',
  receivedOn: CalendarDate(2027, 5, 1),
);

const _undated = ScheduleReport(
  reason: 'not_fit',
  wrongDate: null,
  dateKind: null,
  receivedOn: CalendarDate(2027, 5, 1),
);

http.Response _json(Object body) => http.Response(
  jsonEncode(body),
  200,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

/// 문서 이름 목록을 들고 쪽 단위(2건)로 목록을 돌려주는 Firestore 흉내.
class _FakeFirestore {
  _FakeFirestore(int count)
    : names = [
        for (var i = 1; i <= count; i++) '$_docsPath/schedule_reports/d$i',
      ];

  final List<String> names;
  final List<http.BaseRequest> requests = [];
  String? createdBody;

  Future<http.Response> handle(http.Request request) async {
    requests.add(request);
    final path = Uri.decodeFull(request.url.path);
    if (request.method == 'POST') {
      createdBody = request.body;
      return _json({'name': '$_docsPath/schedule_reports/new'});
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
              'reason': {'stringValue': 'other'},
            },
          },
      ],
      'nextPageToken': ?(more ? '${offset + page.length}' : null),
    });
  }
}

FirestoreReportStore _store(_FakeFirestore fake) => FirestoreReportStore(
  firestore: FirestoreApi(MockClient(fake.handle)),
  projectId: 'demo',
);

Map<String, Object?> _createdFields(_FakeFirestore fake) {
  final body = jsonDecode(fake.createdBody!) as Map<String, Object?>;
  return body['fields']! as Map<String, Object?>;
}

void main() {
  group('메모리 저장소', () {
    test(
      '날짜와 종류가 있는 신고와 없는 신고를 넣으면 키 넷짜리 문서 둘이 순서대로 쌓이고 없는 칸은 null 이다',
      () async {
        final store = InMemoryReportStore();

        await store.add(_dated);
        await store.add(_undated);

        expect(store.documents, [
          {
            'reason': 'wrong_schedule',
            'wrong_date': '2027-05-04',
            'date_kind': 'partial_grade',
            'received_on': '2027-05-01',
          },
          {
            'reason': 'not_fit',
            'wrong_date': null,
            'date_kind': null,
            'received_on': '2027-05-01',
          },
        ]);
      },
    );

    test('신고 둘을 넣고 전부 지우면 2 를 돌려주고 개수와 문서가 비는다', () async {
      final store = InMemoryReportStore();
      await store.add(_dated);
      await store.add(_undated);

      expect(await store.count(), 2);
      expect(await store.deleteAll(), 2);

      expect(await store.count(), 0);
      expect(store.documents, isEmpty);
    });
  });

  group('Firestore 저장소', () {
    test('날짜와 종류가 있는 신고를 넣으면 schedule_reports 컬렉션에 문자열 필드 넷으로 만든다', () async {
      final fake = _FakeFirestore(0);

      await _store(fake).add(_dated);

      final request = fake.requests.single;
      expect(request.method, 'POST');
      expect(
        Uri.decodeFull(request.url.path),
        '/v1/$_docsPath/schedule_reports',
      );
      expect(_createdFields(fake), {
        'reason': {'stringValue': 'wrong_schedule'},
        'wrong_date': {'stringValue': '2027-05-04'},
        'date_kind': {'stringValue': 'partial_grade'},
        'received_on': {'stringValue': '2027-05-01'},
      });
    });

    test('날짜와 종류가 없는 신고를 넣으면 두 칸을 null 값으로 쓰고 칸을 빼지 않는다', () async {
      final fake = _FakeFirestore(0);

      await _store(fake).add(_undated);

      expect(_createdFields(fake), {
        'reason': {'stringValue': 'not_fit'},
        'wrong_date': {'nullValue': 'NULL_VALUE'},
        'date_kind': {'nullValue': 'NULL_VALUE'},
        'received_on': {'stringValue': '2027-05-01'},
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
  });
}
