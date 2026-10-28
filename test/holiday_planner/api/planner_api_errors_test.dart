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

HttpPlannerApi _apiWith(MockClientHandler handler) => HttpPlannerApi(
  client: MockClient(handler),
  baseUri: Uri.parse('https://example.test/'),
);

http.Response _json(Object body, [int status = 200]) => http.Response(
  jsonEncode(body),
  status,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

Future<Object?> _captureError(Future<Object?> Function() action) async {
  try {
    await action();
  } on Object catch (error) {
    return error;
  }
  return null;
}

Future<Object?> _fetchError(MockClientHandler handler) =>
    _captureError(() => _apiWith(handler).fetchCalendar(_school, _today));

void main() {
  group('fetchCalendar 오류 분류', () {
    test('전송이 끊기면 PlannerOffline 이 나온다', () async {
      final error = await _fetchError(
        (request) async => throw http.ClientException('연결 끊김'),
      );

      expect(error, isA<PlannerOffline>());
    });

    test('서버가 502 로 답하면 상태 코드 502 인 PlannerServerError 가 나온다', () async {
      final error = await _fetchError(
        (request) async => http.Response('', 502),
      );

      expect(error, isA<PlannerServerError>());
      expect((error as PlannerServerError).statusCode, 502);
    });

    test('200 본문이 JSON 이 아니면 PlannerServerError 가 나온다', () async {
      final error = await _fetchError(
        (request) async => http.Response('JSON 아님', 200),
      );

      expect(error, isA<PlannerServerError>());
    });

    test('200 본문이 JSON 문법에 맞지 않으면 PlannerServerError 가 나온다', () async {
      final error = await _fetchError(
        (request) async => http.Response('not json', 200),
      );

      expect(error, isA<PlannerServerError>());
      expect((error as PlannerServerError).statusCode, 200);
    });

    test('200 본문이 JSON 배열이면 PlannerServerError 가 나온다', () async {
      final error = await _fetchError((request) async => _json([1, 2]));

      expect(error, isA<PlannerServerError>());
    });

    test('200 본문의 scheduleEnd 가 날짜 꼴이 아니면 PlannerServerError 가 나온다', () async {
      final error = await _fetchError(
        (request) async => _json({
          'scheduleEnd': 20270504,
          'schoolClosures': [],
          'holidays': [],
        }),
      );

      expect(error, isA<PlannerServerError>());
    });

    test('실패 응답이 무엇이든 PlannerApiException 밖의 예외는 나오지 않는다', () async {
      final handlers = <MockClientHandler>[
        (request) async => throw http.ClientException('연결 끊김'),
        (request) async => http.Response('', 502),
        (request) async => http.Response('JSON 아님', 200),
        (request) async => _json([1, 2]),
      ];

      for (final handler in handlers) {
        expect(await _fetchError(handler), isA<PlannerApiException>());
      }
    });
  });

  group('fetchCalendar 정상 응답', () {
    test('정상 달력 JSON 을 받으면 PlannerCalendar 로 읽는다', () async {
      final calendar = PlannerCalendar(
        scheduleEnd: const CalendarDate(2027, 5, 4),
        schoolClosures: {const CalendarDate(2027, 5, 3)},
        holidays: {const CalendarDate(2027, 5, 5)},
      );
      late http.Request sent;
      final api = _apiWith((request) async {
        sent = request;
        return _json(calendar.toJson());
      });

      final result = await api.fetchCalendar(_school, _today);

      expect(result.scheduleEnd, const CalendarDate(2027, 5, 4));
      expect(result.schoolClosures, {const CalendarDate(2027, 5, 3)});
      expect(sent.url.path, '/api/calendar');
      expect(jsonDecode(sent.body), {
        'school': _school.toJson(),
        'from': '2027-05-01',
      });
    });
  });

  group('preregister', () {
    test('201 로 답하면 예외 없이 끝나고 이메일과 동의를 본문에 싣는다', () async {
      late http.Request sent;
      final api = _apiWith((request) async {
        sent = request;
        return _json({}, 201);
      });

      await api.preregister(email: 'parent@example.com', consent: true);

      expect(sent.url.path, '/api/preregistrations');
      expect(jsonDecode(sent.body), {
        'email': 'parent@example.com',
        'consent': true,
      });
    });

    test('400 으로 답하면 상태 코드 400 인 PlannerServerError 가 나온다', () async {
      final api = _apiWith((request) async => _json({'error': 'invalid'}, 400));

      final error = await _captureError(
        () => api.preregister(email: 'bad', consent: true),
      );

      expect(error, isA<PlannerServerError>());
      expect((error as PlannerServerError).statusCode, 400);
    });
  });
}
