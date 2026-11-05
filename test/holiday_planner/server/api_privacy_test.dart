import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';
import 'package:sdlc_toy/holiday_planner/server/api_handler.dart';
import 'package:sdlc_toy/holiday_planner/server/preregistration_store.dart';
import 'package:sdlc_toy/holiday_planner/server/report_store.dart';
import 'package:sdlc_toy/holiday_planner/server/server_logger.dart';
import 'package:sdlc_toy/holiday_planner/server/sources.dart';
import 'package:shelf/shelf.dart';

const School _school = School(
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: SchoolLevel.elementary,
);

const String _neisKey = 'NEIS-TEST-KEY-1234';
const String _kasiKey = 'KASI-TEST-KEY-5678';

class _FakeNeis implements NeisSource {
  bool failSchedule = false;

  @override
  Future<List<School>> searchSchools(String query) async => [_school];

  @override
  Future<School?> findSchool(String schoolCode) async => _school;

  @override
  Future<List<School>> allSchools() async => [_school];

  @override
  Future<NeisSchedule> fetchSchedule(
    School school,
    CalendarDate from,
    CalendarDate to,
  ) async {
    if (failSchedule) throw const UpstreamFailure();
    return NeisSchedule(
      closures: {
        const CalendarDate(2027, 5, 3),
        const CalendarDate(2027, 5, 4),
      },
      lastDate: const CalendarDate(2027, 5, 9),
    );
  }
}

class _FakeHolidays implements HolidaySource {
  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) async => {};
}

Future<Response> _post(Handler handler, String path, Object body) async =>
    handler(
      Request(
        'POST',
        Uri.parse('https://example.test$path'),
        body: jsonEncode(body),
      ),
    );

Future<Response> _get(Handler handler, String path) async =>
    handler(Request('GET', Uri.parse('https://example.test$path')));

http.Response _json(Object body) => http.Response(
  jsonEncode(body),
  200,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

void main() {
  test('TC-033 요청을 여러 종류 보내도 서버 로그에 학교 코드·이름·검색어·이메일이 없다', () async {
    final neis = _FakeNeis();
    final logger = RecordingServerLogger();
    final handler = createApiHandler(
      neis: neis,
      holidays: _FakeHolidays(),
      preregistrations: InMemoryPreregistrationStore(),
      reports: InMemoryReportStore(),
      logger: logger,
      siteBaseUrl: Uri.parse('https://example.test'),
      today: () => const CalendarDate(2027, 5, 1),
    );
    final calendarBody = {'school': _school.toJson(), 'from': '2027-05-01'};

    await _post(handler, '/api/schools/search', {'query': '예시초'});
    await _post(handler, '/api/schools/lookup', {'schoolCode': '7010001'});
    await _post(handler, '/api/calendar', calendarBody);
    await _post(handler, '/api/preregistrations', {
      'email': 'parent@example.com',
      'consent': true,
    });
    await _get(handler, '/schools/7010001');
    neis.failSchedule = true;
    final failed = await _post(handler, '/api/calendar', calendarBody);

    final lines = logger.lines;
    expect(failed.statusCode, 502);
    expect(lines, hasLength(6));
    expect(lines.last, contains('upstream'));
    for (final line in lines) {
      final keys = (jsonDecode(line) as Map<String, Object?>).keys.toSet();
      expect(
        keys.difference({'routeTemplate', 'status', 'elapsedMs', 'errorKind'}),
        isEmpty,
      );
    }
    final collected = lines.join('\n');
    for (final secret in ['7010001', '예시초등학교', '예시초', 'parent@example.com']) {
      expect(collected, isNot(contains(secret)), reason: "'$secret' 이 로그에 있다");
    }
  });

  test('TC-026 실제 외부 소스를 거친 응답 본문에도 인증키가 없고 외부 호스트는 둘뿐이다', () async {
    final hosts = <String>{};
    final mock = MockClient((request) async {
      hosts.add(request.url.host);
      if (request.url.host == 'open.neis.go.kr') {
        if (request.url.path.contains('SchoolSchedule')) {
          return _json({
            'SchoolSchedule': [
              {
                'head': [
                  {'list_total_count': 1},
                ],
              },
              {
                'row': [
                  {'AA_YMD': '20270503', 'SBTR_DD_SC_NM': '휴업일'},
                ],
              },
            ],
          });
        }
        return _json({
          'schoolInfo': [
            {
              'head': [
                {'list_total_count': 1},
              ],
            },
            {
              'row': [
                {
                  'SD_SCHUL_CODE': '7010001',
                  'SCHUL_NM': '예시초등학교',
                  'SCHUL_KND_SC_NM': '초등학교',
                  'ATPT_OFCDC_SC_CODE': 'B10',
                  'ATPT_OFCDC_SC_NM': '서울특별시교육청',
                },
              ],
            },
          ],
        });
      }
      return _json({
        'response': {
          'body': {
            'items': {
              'item': [
                {'locdate': 20270505, 'isHoliday': 'Y', 'dateName': '어린이날'},
              ],
            },
          },
        },
      });
    });
    final handler = createApiHandler(
      neis: HttpNeisSource(client: mock, apiKey: _neisKey),
      holidays: HttpKasiHolidaySource(client: mock, serviceKey: _kasiKey),
      preregistrations: InMemoryPreregistrationStore(),
      reports: InMemoryReportStore(),
      logger: RecordingServerLogger(),
      siteBaseUrl: Uri.parse('https://example.test'),
      today: () => const CalendarDate(2027, 5, 1),
    );

    final bodies = [
      await (await _post(handler, '/api/schools/search', {
        'query': '예시',
      })).readAsString(),
      await (await _post(handler, '/api/schools/lookup', {
        'schoolCode': '7010001',
      })).readAsString(),
      await (await _post(handler, '/api/calendar', {
        'school': _school.toJson(),
        'from': '2027-05-01',
      })).readAsString(),
      await (await _get(handler, '/schools/7010001')).readAsString(),
    ];

    expect(bodies.first, contains('예시초등학교'));
    for (final body in bodies) {
      expect(body, isNot(contains(_neisKey)));
      expect(body, isNot(contains(_kasiKey)));
    }
    expect(hosts, {'open.neis.go.kr', 'apis.data.go.kr'});
  });

  test('외부 호출이 전송 오류로 실패해도 502 본문에 인증키가 없다', () async {
    final failing = MockClient(
      (request) async => throw http.ClientException('연결 끊김', request.url),
    );
    final handler = createApiHandler(
      neis: HttpNeisSource(client: failing, apiKey: _neisKey),
      holidays: HttpKasiHolidaySource(client: failing, serviceKey: _kasiKey),
      preregistrations: InMemoryPreregistrationStore(),
      reports: InMemoryReportStore(),
      logger: RecordingServerLogger(),
      siteBaseUrl: Uri.parse('https://example.test'),
      today: () => const CalendarDate(2027, 5, 1),
    );

    final response = await _post(handler, '/api/calendar', {
      'school': _school.toJson(),
      'from': '2027-05-01',
    });
    final body = await response.readAsString();

    expect(response.statusCode, 502);
    expect(body, isNot(contains(_neisKey)));
    expect(body, isNot(contains(_kasiKey)));
  });
}
