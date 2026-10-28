@Tags(['acceptance'])
library;

import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';
import 'package:sdlc_toy/holiday_planner/server/sources.dart';

import 'fakes.dart';
import 'harness.dart';

http.Response _json(Object body) => http.Response(
  jsonEncode(body),
  200,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

void main() {
  test('TC-toy-venture-go-035 NEIS 학교 검색 응답에서 초·중·고만 남기고 유치원은 뺀다', () async {
    final mock = MockClient(
      (request) async => _json(
        neisSchoolInfoBody([
          neisSchoolRow('예시초등학교', '초등학교', '7010001'),
          neisSchoolRow('예시중학교', '중학교', '7010002'),
          neisSchoolRow('예시고등학교', '고등학교', '7010003'),
          neisSchoolRow('예시유치원', '유치원', '7010004'),
        ]),
      ),
    );

    final found = await HttpNeisSource(
      client: mock,
      apiKey: 'k',
    ).searchSchools('예시');

    expect(found, hasLength(3), reason: '유치원을 뺀 학교 셋이 남아야 한다');
    expect(
      [for (final s in found) s.level],
      [SchoolLevel.elementary, SchoolLevel.middle, SchoolLevel.high],
    );
    expect([for (final s in found) s.officeCode], everyElement('B10'));
    expect([for (final s in found) s.officeName], everyElement('서울특별시교육청'));
    expect([for (final s in found) s.name], isNot(contains('예시유치원')));
  });

  test('TC-toy-venture-go-036 학사일정 응답에서 휴업일과 마지막 날을 읽어 계산 자료로 돌려준다', () async {
    final mock = MockClient(
      (request) async => _json(
        neisScheduleBody([
          ('20270503', '휴업일'),
          ('20270504', '휴업일'),
          ('20270430', '해당없음'),
        ]),
      ),
    );

    final schedule = await HttpNeisSource(
      client: mock,
      apiKey: 'k',
    ).fetchSchedule(school, d(4, 30), d(10, 30));

    expect(schedule.closures, {d(5, 3), d(5, 4)});
    expect(schedule.lastDate, d(5, 4));

    final server = ServerRig();
    server.neis.schedule = NeisSchedule(
      closures: {d(5, 3), d(5, 4)},
      lastDate: d(5, 4),
    );
    server.holidays.holidays = {d(5, 5), d(5, 9)};

    final response = await postJson(server.handler, '/api/calendar', {
      'school': school.toJson(),
      'from': '2027-05-01',
    });

    expect(response.statusCode, 200);
    final json = decodeBody(await response.readAsString());
    expect(json, isA<Map<String, Object?>>());
    final calendar = PlannerCalendar.fromJson(json!);
    expect(calendar.scheduleEnd, d(5, 4));
    expect(calendar.schoolClosures, {d(5, 3), d(5, 4)});
    expect(calendar.holidays, contains(d(5, 5)));
  });
}
