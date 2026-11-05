import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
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
  Set<CalendarDate> closures = {
    const CalendarDate(2027, 5, 3),
    const CalendarDate(2027, 5, 4),
  };
  CalendarDate? lastDate = const CalendarDate(2027, 5, 4);
  List<NeisScheduleRow> rows = const [];
  bool failSchedule = false;
  final List<({CalendarDate from, CalendarDate to})> scheduleCalls = [];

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
    scheduleCalls.add((from: from, to: to));
    return NeisSchedule(closures: closures, lastDate: lastDate, rows: rows);
  }
}

class _FakeHolidays implements HolidaySource {
  final Map<int, Set<CalendarDate>> byYear = {
    2027: {const CalendarDate(2027, 5, 5), const CalendarDate(2027, 5, 9)},
  };
  final List<int> yearCalls = [];

  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) async {
    yearCalls.add(year);
    return byYear[year] ?? {};
  }
}

class _Rig {
  _Rig() {
    handler = createApiHandler(
      neis: neis,
      holidays: holidays,
      preregistrations: InMemoryPreregistrationStore(),
      reports: InMemoryReportStore(),
      logger: RecordingServerLogger(),
      siteBaseUrl: Uri.parse('https://example.test'),
      today: () => const CalendarDate(2027, 5, 1),
    );
  }

  final _FakeNeis neis = _FakeNeis();
  final _FakeHolidays holidays = _FakeHolidays();
  late final Handler handler;

  Future<Response> calendar(Object body) async => handler(
    Request(
      'POST',
      Uri.parse('https://example.test/api/calendar'),
      body: jsonEncode(body),
    ),
  );
}

Map<String, Object?> _request({Object? from = '2027-05-01'}) => {
  'school': _school.toJson(),
  'from': from,
};

Future<Map<String, Object?>> _bodyOf(Response r) async =>
    jsonDecode(await r.readAsString()) as Map<String, Object?>;

void main() {
  test('TC-036 계산 자료 요청은 일정 끝·휴업일·공휴일을 200 으로 돌려준다', () async {
    final rig = _Rig();

    final response = await rig.calendar(_request());

    expect(response.statusCode, 200);
    final calendar = PlannerCalendar.fromJson(await _bodyOf(response));
    expect(calendar.scheduleEnd, const CalendarDate(2027, 5, 4));
    expect(calendar.schoolClosures, {
      const CalendarDate(2027, 5, 3),
      const CalendarDate(2027, 5, 4),
    });
    expect(calendar.holidays, contains(const CalendarDate(2027, 5, 5)));
  });

  test('시작일 548일 뒤까지 학교 일정을 한 번 조회한다', () async {
    final rig = _Rig();

    await rig.calendar(_request());

    expect(rig.neis.scheduleCalls, hasLength(1));
    expect(rig.neis.scheduleCalls.single.from, const CalendarDate(2027, 5, 1));
    expect(rig.neis.scheduleCalls.single.to, const CalendarDate(2028, 10, 30));
  });

  test('조회 기간이 해를 넘으면 걸친 해마다 공휴일을 조회해 합쳐 돌려준다', () async {
    final rig = _Rig();
    rig.holidays.byYear[2028] = {const CalendarDate(2028, 1, 1)};

    final response = await rig.calendar(_request());

    expect(rig.holidays.yearCalls, [2027, 2028]);
    final calendar = PlannerCalendar.fromJson(await _bodyOf(response));
    expect(
      calendar.holidays,
      containsAll([
        const CalendarDate(2027, 5, 5),
        const CalendarDate(2028, 1, 1),
      ]),
    );
  });

  test('학교 일정에 마지막 날이 없으면 scheduleEnd 가 null 이다', () async {
    final rig = _Rig();
    rig.neis.lastDate = null;

    final response = await rig.calendar(_request());

    expect(response.statusCode, 200);
    expect((await _bodyOf(response))['scheduleEnd'], isNull);
  });

  test('학교 일정 행은 기간 밖 행과 같은 날짜 두 행까지 받은 순서 그대로 scheduleRows 에 실린다', () async {
    final rig = _Rig();
    rig.neis.rows = [
      const NeisScheduleRow(
        date: CalendarDate(2027, 5, 4),
        category: '휴업일',
        eventName: '학년 체험학습 휴업',
        grades: ['Y', 'Y', 'N', 'N', 'N', 'N'],
        loadedAt: '20270428101500',
      ),
      const NeisScheduleRow(
        date: CalendarDate(2027, 5, 4),
        category: null,
        eventName: '재량휴업일 안내',
        grades: [null, null, null, null, null, null],
        loadedAt: null,
      ),
      const NeisScheduleRow(
        date: CalendarDate(2029, 1, 2),
        category: '행사',
        eventName: '조회 기간 밖 행사',
        grades: ['N', 'N', 'N', 'N', 'N', 'N'],
        loadedAt: '20270420090000',
      ),
      const NeisScheduleRow(
        date: CalendarDate(2027, 4, 1),
        category: '행사',
        eventName: '시작일보다 앞선 행사',
        grades: ['N', 'N', 'N', 'N', 'N', 'N'],
        loadedAt: '20270420090000',
      ),
    ];

    final response = await rig.calendar(_request());

    expect((await _bodyOf(response))['scheduleRows'], [
      {
        'date': '2027-05-04',
        'category': '휴업일',
        'eventName': '학년 체험학습 휴업',
        'grades': ['Y', 'Y', 'N', 'N', 'N', 'N'],
        'loadedAt': '20270428101500',
      },
      {
        'date': '2027-05-04',
        'category': null,
        'eventName': '재량휴업일 안내',
        'grades': [null, null, null, null, null, null],
        'loadedAt': null,
      },
      {
        'date': '2029-01-02',
        'category': '행사',
        'eventName': '조회 기간 밖 행사',
        'grades': ['N', 'N', 'N', 'N', 'N', 'N'],
        'loadedAt': '20270420090000',
      },
      {
        'date': '2027-04-01',
        'category': '행사',
        'eventName': '시작일보다 앞선 행사',
        'grades': ['N', 'N', 'N', 'N', 'N', 'N'],
        'loadedAt': '20270420090000',
      },
    ]);
  });

  test('학교 일정 행이 없으면 scheduleRows 는 빈 목록이고 지난 세 칸 값은 그대로다', () async {
    final rig = _Rig();

    final response = await rig.calendar(_request());

    final body = await _bodyOf(response);
    expect(body['scheduleRows'], isEmpty);
    expect(body['scheduleEnd'], '2027-05-04');
    expect(body['schoolClosures'], ['2027-05-03', '2027-05-04']);
    expect(body['holidays'], contains('2027-05-05'));
  });

  test('외부 일정 조회가 실패하면 502 upstream 이다', () async {
    final rig = _Rig();
    rig.neis.failSchedule = true;

    final response = await rig.calendar(_request());

    expect(response.statusCode, 502);
    expect(await _bodyOf(response), {'error': 'upstream'});
  });

  test('시작일이 실재하지 않는 날짜이면 400 bad_request 이고 외부를 부르지 않는다', () async {
    final rig = _Rig();

    final response = await rig.calendar(_request(from: '2027-02-30'));

    expect(response.statusCode, 400);
    expect((await _bodyOf(response))['error'], 'bad_request');
    expect(rig.neis.scheduleCalls, isEmpty);
  });

  test('학교 정보가 객체가 아니면 400 bad_request 이다', () async {
    final rig = _Rig();

    final response = await rig.calendar({'school': 'x', 'from': '2027-05-01'});

    expect(response.statusCode, 400);
    expect((await _bodyOf(response))['error'], 'bad_request');
  });
}
