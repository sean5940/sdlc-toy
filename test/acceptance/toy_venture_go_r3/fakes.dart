@Tags(['acceptance'])
library;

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

// r3 서버 인수 시험이 함께 쓰는 가짜. 값은 context/TASK-0d.md 1절 공통 준비(integration, 서버)에서 옮겼다.
// 지난 반복의 test/acceptance/toy_venture_go/fakes.dart 를 import 하지 않는 독립 파일이다.

/// 2027년 5월의 날짜를 짧게 만든다.
CalendarDate d(int month, int day) => CalendarDate(2027, month, day);

/// 시험 기준일. 2027-05-01 토요일이다.
const CalendarDate today = CalendarDate(2027, 5, 1);

const School school = School(
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: SchoolLevel.elementary,
);

/// 시험 자료 A 의 학사일정 행. 날짜 순으로 아홉 개다.
const List<NeisScheduleRow> rowsA = [
  NeisScheduleRow(
    date: CalendarDate(2027, 5, 1),
    category: null,
    eventName: null,
    grades: [null, null, null, null, null, null],
    loadedAt: '20270420090000',
  ),
  NeisScheduleRow(
    date: CalendarDate(2027, 5, 2),
    category: null,
    eventName: null,
    grades: [null, null, null, null, null, null],
    loadedAt: '20270420090000',
  ),
  NeisScheduleRow(
    date: CalendarDate(2027, 5, 3),
    category: '휴업일',
    eventName: '재량휴업일',
    grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
    loadedAt: '20270420090000',
  ),
  NeisScheduleRow(
    date: CalendarDate(2027, 5, 4),
    category: '휴업일',
    eventName: '학년 체험학습 휴업',
    grades: ['Y', 'Y', 'N', 'N', 'N', 'N'],
    loadedAt: '20270428101500',
  ),
  NeisScheduleRow(
    date: CalendarDate(2027, 5, 5),
    category: null,
    eventName: null,
    grades: [null, null, null, null, null, null],
    loadedAt: '20270420090000',
  ),
  NeisScheduleRow(
    date: CalendarDate(2027, 5, 6),
    category: '기타구분',
    eventName: '학교 행사',
    grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
    loadedAt: '20270420090000',
  ),
  NeisScheduleRow(
    date: CalendarDate(2027, 5, 7),
    category: null,
    eventName: null,
    grades: [null, null, null, null, null, null],
    loadedAt: '20270420090000',
  ),
  NeisScheduleRow(
    date: CalendarDate(2027, 5, 8),
    category: null,
    eventName: null,
    grades: [null, null, null, null, null, null],
    loadedAt: '20270420090000',
  ),
  NeisScheduleRow(
    date: CalendarDate(2027, 5, 9),
    category: null,
    eventName: null,
    grades: [null, null, null, null, null, null],
    loadedAt: '20270420090000',
  ),
];

/// 서버 시험용 NEIS 가짜. 학사일정은 시험 자료 A 를 준다.
class FakeNeis implements NeisSource {
  List<School> searchResult = [school];
  List<School> all = [school];
  NeisSchedule schedule = NeisSchedule(
    closures: {d(5, 3), d(5, 4)},
    lastDate: d(5, 9),
    rows: rowsA,
  );

  /// true 면 학사일정 요청이 외부 실패로 끝난다.
  bool failSchedule = false;

  final List<String> searchCalls = [];
  final List<String> findCalls = [];
  int fetchScheduleCalls = 0;

  @override
  Future<List<School>> searchSchools(String query) async {
    searchCalls.add(query);
    return searchResult;
  }

  @override
  Future<School?> findSchool(String schoolCode) async {
    findCalls.add(schoolCode);
    for (final s in all) {
      if (s.schoolCode == schoolCode) return s;
    }
    return null;
  }

  @override
  Future<List<School>> allSchools() async => all;

  @override
  Future<NeisSchedule> fetchSchedule(
    School school,
    CalendarDate from,
    CalendarDate to,
  ) async {
    fetchScheduleCalls++;
    if (failSchedule) throw const UpstreamFailure();
    return schedule;
  }
}

/// 서버 시험용 공휴일 가짜. 2027-05-05 하나를 준다.
class FakeHolidays implements HolidaySource {
  Set<CalendarDate> holidays = {d(5, 5)};
  final List<int> yearCalls = [];

  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) async {
    yearCalls.add(year);
    return holidays;
  }
}

/// 서버 처리기와 가짜 묶음. 인자로 넘기면 그 가짜로 갈아 끼운다.
class R3ServerRig {
  R3ServerRig({
    FakeNeis? neis,
    FakeHolidays? holidays,
    InMemoryPreregistrationStore? preregistrations,
    InMemoryReportStore? reports,
    RecordingServerLogger? logger,
  }) : neis = neis ?? FakeNeis(),
       holidays = holidays ?? FakeHolidays(),
       preregistrations = preregistrations ?? InMemoryPreregistrationStore(),
       reports = reports ?? InMemoryReportStore(),
       logger = logger ?? RecordingServerLogger() {
    handler = createApiHandler(
      neis: this.neis,
      holidays: this.holidays,
      preregistrations: this.preregistrations,
      reports: this.reports,
      logger: this.logger,
      siteBaseUrl: Uri.parse('https://example.test'),
      today: () => today,
    );
  }

  final FakeNeis neis;
  final FakeHolidays holidays;
  final InMemoryPreregistrationStore preregistrations;
  final InMemoryReportStore reports;
  final RecordingServerLogger logger;
  late final Handler handler;
}

/// 서버 처리기에 JSON 본문 POST 요청을 보낸다.
Future<Response> postJson(Handler handler, String path, Object body) async =>
    handler(
      Request(
        'POST',
        Uri.parse('https://example.test$path'),
        body: jsonEncode(body),
        headers: {'content-type': 'application/json'},
      ),
    );
