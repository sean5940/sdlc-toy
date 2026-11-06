import 'dart:async';
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
// ignore: deprecated_member_use
import 'package:googleapis/firestore/v1.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/server/holiday_cache.dart';
import 'package:sdlc_toy/holiday_planner/server/sources.dart';

const _docsPath = 'projects/demo/databases/(default)/documents';

final Set<CalendarDate> _holidays2027 = {
  const CalendarDate(2027, 1, 1),
  const CalendarDate(2027, 5, 5),
};

http.Response _json(Object body, {int status = 200}) => http.Response(
  jsonEncode(body),
  status,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

Map<String, Object> _kasiBody(List<int> locdates) => {
  'response': {
    'header': {'resultCode': '00'},
    'body': {
      'items': {
        'item': [
          for (final d in locdates) {'locdate': d, 'isHoliday': 'Y'},
        ],
      },
    },
  },
};

/// 운영에서 본 모양 그대로 KASI 가 응답하지 않는 소스. 시간 제한만 짧게 줄였다.
HttpKasiHolidaySource _hangingKasi(List<Uri> calls) => HttpKasiHolidaySource(
  client: MockClient((request) {
    calls.add(request.url);
    return Completer<http.Response>().future;
  }),
  serviceKey: 'KASI-UNIT-KEY',
  timeout: const Duration(milliseconds: 50),
);

HttpKasiHolidaySource _answeringKasi(List<Uri> calls) => HttpKasiHolidaySource(
  client: MockClient((request) async {
    calls.add(request.url);
    return _json(_kasiBody([20270101, 20270505]));
  }),
  serviceKey: 'KASI-UNIT-KEY',
);

class _ScriptedHolidays implements HolidaySource {
  _ScriptedHolidays(this.answer);

  Future<Set<CalendarDate>> Function() answer;
  int calls = 0;

  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) {
    calls++;
    return answer();
  }
}

class _BrokenStore implements HolidayYearStore {
  int writes = 0;

  @override
  Future<StoredHolidays?> read(int year) async => throw StateError('읽기 실패');

  @override
  Future<void> write(int year, StoredHolidays entry) async {
    writes++;
    throw StateError('쓰기 실패');
  }
}

void main() {
  group('SharedHolidaySource', () {
    test('KASI 가 응답하지 않는 새 인스턴스도 다른 인스턴스가 저장한 해로 답한다', () async {
      final store = InMemoryHolidayYearStore();
      final warmCalls = <Uri>[];
      final coldCalls = <Uri>[];
      final warm = SharedHolidaySource(
        upstream: _answeringKasi(warmCalls),
        store: store,
      );
      final cold = SharedHolidaySource(
        upstream: _hangingKasi(coldCalls),
        store: store,
      );

      expect(await warm.holidaysOfYear(2027), _holidays2027);
      expect(await cold.holidaysOfYear(2027), _holidays2027);
      expect(coldCalls, isEmpty);
    });

    test('저장된 해가 24시간을 넘었는데 KASI 가 응답하지 않으면 지난 값으로 답한다', () async {
      var clock = DateTime.utc(2026, 11, 5, 12);
      final store = InMemoryHolidayYearStore();
      await store.write(
        2027,
        StoredHolidays(holidays: _holidays2027, storedAt: clock),
      );
      clock = clock.add(const Duration(hours: 30));
      final calls = <Uri>[];
      final source = SharedHolidaySource(
        upstream: _hangingKasi(calls),
        store: store,
        now: () => clock,
      );

      expect(await source.holidaysOfYear(2027), _holidays2027);
      expect(calls, hasLength(1));
    });

    test('저장된 값도 없고 KASI 도 응답하지 않으면 UpstreamFailure 다', () async {
      final source = SharedHolidaySource(
        upstream: _hangingKasi(<Uri>[]),
        store: InMemoryHolidayYearStore(),
      );

      await expectLater(
        source.holidaysOfYear(2027),
        throwsA(isA<UpstreamFailure>()),
      );
    });

    test('KASI 실패 뒤 지난 값으로 답하는 동안 10분 안에는 KASI 를 다시 부르지 않는다', () async {
      var clock = DateTime.utc(2026, 11, 5, 12);
      final store = InMemoryHolidayYearStore();
      await store.write(
        2027,
        StoredHolidays(
          holidays: _holidays2027,
          storedAt: clock.subtract(const Duration(days: 2)),
        ),
      );
      final upstream = _ScriptedHolidays(
        () async => throw const UpstreamFailure(),
      );
      final source = SharedHolidaySource(
        upstream: upstream,
        store: store,
        now: () => clock,
      );

      expect(await source.holidaysOfYear(2027), _holidays2027);
      clock = clock.add(const Duration(minutes: 9));
      expect(await source.holidaysOfYear(2027), _holidays2027);
      expect(upstream.calls, 1);

      clock = clock.add(const Duration(minutes: 2));
      upstream.answer = () async => {const CalendarDate(2027, 3, 1)};
      expect(await source.holidaysOfYear(2027), {
        const CalendarDate(2027, 3, 1),
      });
      expect(upstream.calls, 2);
    });

    test('저장소 읽기·쓰기가 실패해도 KASI 값으로 답한다', () async {
      final store = _BrokenStore();
      final source = SharedHolidaySource(
        upstream: _ScriptedHolidays(() async => _holidays2027),
        store: store,
      );

      expect(await source.holidaysOfYear(2027), _holidays2027);
      expect(store.writes, 1);
    });
  });

  group('FirestoreHolidayYearStore', () {
    test('해마다 문서 하나에 날짜 목록과 저장 시각을 쓴다', () async {
      final requests = <http.Request>[];
      final store = FirestoreHolidayYearStore(
        firestore: FirestoreApi(
          MockClient((request) async {
            requests.add(request);
            return _json({'name': '$_docsPath/holiday_years/2027'});
          }),
        ),
        projectId: 'demo',
      );

      await store.write(
        2027,
        StoredHolidays(
          holidays: {
            const CalendarDate(2027, 5, 5),
            const CalendarDate(2027, 1, 1),
          },
          storedAt: DateTime.utc(2026, 11, 5, 12),
        ),
      );

      expect(requests, hasLength(1));
      expect(requests.single.method, 'PATCH');
      expect(
        Uri.decodeFull(requests.single.url.path),
        '/v1/$_docsPath/holiday_years/2027',
      );
      final fields =
          (jsonDecode(requests.single.body) as Map<String, Object?>)['fields']
              as Map<String, Object?>;
      expect(fields['dates'], {
        'arrayValue': {
          'values': [
            {'stringValue': '2027-01-01'},
            {'stringValue': '2027-05-05'},
          ],
        },
      });
      expect(fields['stored_at'], {
        'timestampValue': '2026-11-05T12:00:00.000Z',
      });
    });

    test('저장된 문서를 날짜 집합과 저장 시각으로 읽는다', () async {
      final store = FirestoreHolidayYearStore(
        firestore: FirestoreApi(
          MockClient(
            (request) async => _json({
              'name': '$_docsPath/holiday_years/2027',
              'fields': {
                'dates': {
                  'arrayValue': {
                    'values': [
                      {'stringValue': '2027-01-01'},
                      {'stringValue': '2027-05-05'},
                    ],
                  },
                },
                'stored_at': {'timestampValue': '2026-11-05T12:00:00Z'},
              },
            }),
          ),
        ),
        projectId: 'demo',
      );

      final entry = await store.read(2027);

      expect(entry!.holidays, _holidays2027);
      expect(entry.storedAt, DateTime.utc(2026, 11, 5, 12));
    });

    test('공휴일이 없는 해는 빈 배열 문서를 빈 집합으로 읽는다', () async {
      final store = FirestoreHolidayYearStore(
        firestore: FirestoreApi(
          MockClient(
            (request) async => _json({
              'name': '$_docsPath/holiday_years/2099',
              'fields': {
                'dates': {'arrayValue': <String, Object>{}},
                'stored_at': {'timestampValue': '2026-11-05T12:00:00Z'},
              },
            }),
          ),
        ),
        projectId: 'demo',
      );

      expect((await store.read(2099))!.holidays, isEmpty);
    });

    test('문서가 없으면 null 이다', () async {
      final store = FirestoreHolidayYearStore(
        firestore: FirestoreApi(
          MockClient(
            (request) async => _json({
              'error': {
                'code': 404,
                'message': 'not found',
                'status': 'NOT_FOUND',
              },
            }, status: 404),
          ),
        ),
        projectId: 'demo',
      );

      expect(await store.read(2027), isNull);
    });
  });
}
