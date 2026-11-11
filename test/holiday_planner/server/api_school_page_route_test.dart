import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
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

class _FakeNeis implements NeisSource {
  bool failSchedule = false;
  final List<String> findCalls = [];

  @override
  Future<List<School>> searchSchools(String query) async => [_school];

  @override
  Future<School?> findSchool(String schoolCode) async {
    findCalls.add(schoolCode);
    return schoolCode == _school.schoolCode ? _school : null;
  }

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
  Future<Set<CalendarDate>> holidaysOfYear(int year) async =>
      year == 2027 ? {const CalendarDate(2027, 5, 5)} : {};
}

class _Rig {
  _Rig() {
    handler = createApiHandler(
      neis: neis,
      holidays: _FakeHolidays(),
      preregistrations: InMemoryPreregistrationStore(),
      reports: InMemoryReportStore(),
      logger: logger,
      siteBaseUrl: Uri.parse('https://example.test'),
      today: () => const CalendarDate(2027, 5, 1),
    );
  }

  final _FakeNeis neis = _FakeNeis();
  final RecordingServerLogger logger = RecordingServerLogger();
  late final Handler handler;

  Future<Response> get(String path) async =>
      handler(Request('GET', Uri.parse('https://example.test$path')));
}

void main() {
  test('TC-017 학교 코드로 색인 페이지를 열면 200 html 에 휴업일과 캐시 헤더가 붙는다', () async {
    final rig = _Rig();

    final response = await rig.get('/schools/7010001');
    final body = await response.readAsString();

    expect(response.statusCode, 200);
    expect(response.headers['content-type'], startsWith('text/html'));
    expect(
      response.headers['cache-control'],
      'public, max-age=3600, s-maxage=86400',
    );
    expect(body, contains('<title>예시초등학교 재량휴업일</title>'));
    expect(body, contains('2027-05-03 (월)'));
    expect(body, contains('2027-05-04 (화)'));
  });

  test('TC-018 색인 페이지에는 3일 이상 이어진 구간 하나만 연차 일수와 함께 나온다', () async {
    final rig = _Rig();

    final body = await (await rig.get('/schools/7010001')).readAsString();

    expect(body, contains('2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요'));
    expect(body, isNot(contains('2027-05-08')));
  });

  test('없는 학교 코드이면 404 html 이고 캐시 헤더가 없으며 본문에 코드가 없다', () async {
    final rig = _Rig();

    final response = await rig.get('/schools/9999999');
    final body = await response.readAsString();

    expect(response.statusCode, 404);
    expect(response.headers['content-type'], startsWith('text/html'));
    expect(response.headers['cache-control'], isNull);
    expect(body, isNot(contains('9999999')));
    expect(rig.neis.findCalls, ['9999999']);
  });

  test('코드 모양이 틀리면 외부를 조회하지 않고 404 이다', () async {
    final rig = _Rig();

    final dash = await rig.get('/schools/7010001-x');
    final tooLong = await rig.get('/schools/${'1' * 21}');

    expect(dash.statusCode, 404);
    expect(tooLong.statusCode, 404);
    expect(rig.neis.findCalls, isEmpty);
  });

  test('학교 일정 조회가 실패하면 색인 페이지는 502 JSON 이고 캐시 헤더가 없다', () async {
    final rig = _Rig();
    rig.neis.failSchedule = true;

    final response = await rig.get('/schools/7010001');

    expect(response.statusCode, 502);
    expect(jsonDecode(await response.readAsString()), {'error': 'upstream'});
    expect(response.headers['cache-control'], isNull);
  });

  test('사이트맵을 요청하면 학교 주소가 든 xml 을 200 으로 돌려준다', () async {
    final rig = _Rig();

    final response = await rig.get('/sitemap-schools.xml');

    expect(response.statusCode, 200);
    expect(response.headers['content-type'], startsWith('application/xml'));
    expect(
      await response.readAsString(),
      contains('<loc>https://example.test/schools/7010001</loc>'),
    );
  });

  test('알 수 없는 경로는 404 not_found JSON 이다', () async {
    final rig = _Rig();

    final response = await rig.get('/nothing/here');

    expect(response.statusCode, 404);
    expect(jsonDecode(await response.readAsString()), {'error': 'not_found'});
  });

  test('색인 페이지 요청의 로그에는 경로 틀 /schools/:code 만 남는다', () async {
    final rig = _Rig();

    await rig.get('/schools/7010001');

    expect(rig.logger.lines, hasLength(1));
    final line = jsonDecode(rig.logger.lines.single) as Map<String, Object?>;
    expect(line['routeTemplate'], '/schools/:code');
    expect(rig.logger.lines.single, isNot(contains('7010001')));
  });
}
