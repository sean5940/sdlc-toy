import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:sdlc_toy/holiday_planner/api/planner_api.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';

const School _school = School(
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: SchoolLevel.elementary,
);

const CalendarDate _today = CalendarDate(2027, 5, 1);

http.Response _json(Object body, [int status = 200]) => http.Response(
  jsonEncode(body),
  status,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

HttpPlannerApi _apiWith(MockClientHandler handler) => HttpPlannerApi(
  client: MockClient(handler),
  baseUri: Uri.parse('https://example.test/'),
);

Future<Object?> _captureError(Future<Object?> Function() action) async {
  try {
    await action();
  } on Object catch (error) {
    return error;
  }
  return null;
}

void main() {
  group('요청 주소와 본문', () {
    test(
      '네 메서드를 부르면 요청 넷이 모두 example.test 의 /api/ 로 가고 외부 API 호스트는 없다',
      () async {
        final sent = <http.Request>[];
        final api = _apiWith((request) async {
          sent.add(request);
          return switch (request.url.path) {
            '/api/schools/search' => _json({
              'schools': [_school.toJson()],
            }),
            '/api/schools/lookup' => _json({'school': _school.toJson()}),
            '/api/calendar' => _json(
              PlannerCalendar(
                scheduleEnd: const CalendarDate(2027, 5, 4),
                schoolClosures: const {},
                holidays: const {},
              ).toJson(),
            ),
            _ => _json({}, 201),
          };
        });

        await api.searchSchools('예시');
        await api.lookupSchool('7010001');
        await api.fetchCalendar(_school, _today);
        await api.preregister(email: 'parent@example.com', consent: true);

        expect(sent, hasLength(4));
        expect(sent.map((r) => r.method), everyElement('POST'));
        expect(sent.map((r) => r.url.host), everyElement('example.test'));
        expect(sent.map((r) => r.url.path), everyElement(startsWith('/api/')));
        final hosts = sent.map((r) => r.url.host).toSet();
        expect(hosts, isNot(contains('open.neis.go.kr')));
        expect(hosts, isNot(contains('apis.data.go.kr')));
      },
    );

    test('학교 코드·검색어·이메일은 요청 주소에 없고 본문에만 실린다', () async {
      final sent = <http.Request>[];
      final api = _apiWith((request) async {
        sent.add(request);
        return switch (request.url.path) {
          '/api/schools/search' => _json({'schools': []}),
          '/api/schools/lookup' => _json({'school': _school.toJson()}),
          '/api/calendar' => _json({
            'scheduleEnd': '2027-05-04',
            'schoolClosures': [],
            'holidays': [],
          }),
          _ => _json({}, 201),
        };
      });

      await api.searchSchools('예시');
      await api.lookupSchool('7010001');
      await api.fetchCalendar(_school, _today);
      await api.preregister(email: 'parent@example.com', consent: true);

      const secrets = ['7010001', '예시', 'parent@example.com'];
      for (final request in sent) {
        expect(request.url.query, isEmpty);
        final address = Uri.decodeFull(request.url.toString());
        for (final secret in secrets) {
          expect(address, isNot(contains(secret)));
        }
      }
      expect(jsonDecode(sent[0].body), {'query': '예시'});
      expect(jsonDecode(sent[1].body), {'schoolCode': '7010001'});
      expect(sent[2].body, contains('7010001'));
      expect(jsonDecode(sent[3].body), {
        'email': 'parent@example.com',
        'consent': true,
      });
    });
  });

  group('학교 검색·조회 응답', () {
    test('검색 응답의 schools 배열을 School 목록으로 돌려준다', () async {
      final api = _apiWith(
        (request) async => _json({
          'schools': [_school.toJson()],
        }),
      );

      final result = await api.searchSchools('예시');

      expect(result, hasLength(1));
      expect(result.single.schoolCode, '7010001');
      expect(result.single.name, '예시초등학교');
    });

    test('조회가 404 로 답하면 null 이 나온다', () async {
      final api = _apiWith(
        (request) async => _json({'error': 'not_found'}, 404),
      );

      expect(await api.lookupSchool('7010001'), isNull);
    });

    test('조회가 200 으로 답하면 그 학교가 나온다', () async {
      final api = _apiWith(
        (request) async => _json({'school': _school.toJson()}),
      );

      final result = await api.lookupSchool('7010001');

      expect(result?.schoolCode, '7010001');
    });

    test('조회가 500 으로 답하면 상태 코드 500 인 PlannerServerError 가 나온다', () async {
      final api = _apiWith((request) async => http.Response('', 500));

      final error = await _captureError(() => api.lookupSchool('7010001'));

      expect(error, isA<PlannerServerError>());
      expect((error as PlannerServerError).statusCode, 500);
    });

    test('검색 응답에 schools 가 없으면 PlannerServerError 가 나온다', () async {
      final api = _apiWith((request) async => _json({'items': []}));

      final error = await _captureError(() => api.searchSchools('예시'));

      expect(error, isA<PlannerServerError>());
    });
  });
}
