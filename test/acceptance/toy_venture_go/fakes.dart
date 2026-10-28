@Tags(['acceptance'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/analytics/planner_analytics.dart';
import 'package:sdlc_toy/holiday_planner/api/planner_api.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';
import 'package:sdlc_toy/holiday_planner/server/sources.dart';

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

const School middleSchool = School(
  schoolCode: '7010002',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시중학교',
  level: SchoolLevel.middle,
);

const School highSchool = School(
  schoolCode: '7010003',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시고등학교',
  level: SchoolLevel.high,
);

const List<School> schools3 = [school, middleSchool, highSchool];

/// AC-006 자료. 휴업일 05-03·05-04, 공휴일 05-05, 학사일정 마지막 날 05-09.
// CalendarDate 가 ==를 정의하므로 const 집합을 쓸 수 없다.
final PlannerCalendar cal006 = PlannerCalendar(
  scheduleEnd: d(5, 9),
  schoolClosures: {d(5, 3), d(5, 4)},
  holidays: {d(5, 5)},
);

/// NEIS 학교 정보 응답의 행 하나.
Map<String, Object> neisSchoolRow(String name, String kind, String code) => {
  'SD_SCHUL_CODE': code,
  'SCHUL_NM': name,
  'SCHUL_KND_SC_NM': kind,
  'ATPT_OFCDC_SC_CODE': 'B10',
  'ATPT_OFCDC_SC_NM': '서울특별시교육청',
};

/// NEIS `schoolInfo` 꼴 응답 본문. head 와 row 를 따로 담는다.
Map<String, Object> neisSchoolInfoBody(List<Map<String, Object>> rows) => {
  'schoolInfo': [
    {
      'head': [
        {'list_total_count': rows.length},
      ],
    },
    {'row': rows},
  ],
};

/// NEIS `SchoolSchedule` 꼴 응답 본문. 행은 (날짜, 행사명) 쌍이다.
Map<String, Object> neisScheduleBody(List<(String, String)> rows) => {
  'SchoolSchedule': [
    {
      'head': [
        {'list_total_count': rows.length},
      ],
    },
    {
      'row': [
        for (final (date, name) in rows)
          {'AA_YMD': date, 'SBTR_DD_SC_NM': name},
      ],
    },
  ],
};

/// 호출 인자를 종류별로 쌓고, 응답·지연·던질 예외는 시험이 바꾼다.
class FakePlannerApi implements PlannerApi {
  List<School> searchResult = schools3;
  School? lookupResult = school;
  PlannerCalendar calendar = cal006;

  /// 모든 메서드에 같은 지연을 건다. 0이면 기다리지 않는다.
  Duration delay = Duration.zero;

  Object? searchError;
  Object? lookupError;
  Object? calendarError;
  Object? preregisterError;

  final List<String> searchCalls = [];
  final List<String> lookupCalls = [];
  final List<({School school, CalendarDate from})> calendarCalls = [];
  final List<({String email, bool consent})> preregisterCalls = [];

  int get totalCalls =>
      searchCalls.length +
      lookupCalls.length +
      calendarCalls.length +
      preregisterCalls.length;

  Future<void> _wait() async {
    if (delay > Duration.zero) {
      await Future<void>.delayed(delay);
    }
  }

  @override
  Future<List<School>> searchSchools(String query) async {
    searchCalls.add(query);
    await _wait();
    final error = searchError;
    if (error != null) throw error;
    return searchResult;
  }

  @override
  Future<School?> lookupSchool(String schoolCode) async {
    lookupCalls.add(schoolCode);
    await _wait();
    final error = lookupError;
    if (error != null) throw error;
    return lookupResult;
  }

  @override
  Future<PlannerCalendar> fetchCalendar(
    School school,
    CalendarDate from,
  ) async {
    calendarCalls.add((school: school, from: from));
    await _wait();
    final error = calendarError;
    if (error != null) throw error;
    return calendar;
  }

  @override
  Future<void> preregister({
    required String email,
    required bool consent,
  }) async {
    preregisterCalls.add((email: email, consent: consent));
    await _wait();
    final error = preregisterError;
    if (error != null) throw error;
  }
}

class RecordedEvent {
  RecordedEvent(this.name, Map<String, Object> parameters)
    : parameters = Map.of(parameters);

  final String name;
  final Map<String, Object> parameters;
}

/// 보낸 분석 이벤트를 순서대로 쌓는다.
class RecordingAnalytics implements PlannerAnalytics {
  final List<RecordedEvent> events = [];

  @override
  void logEvent(String name, [Map<String, Object> parameters = const {}]) {
    events.add(RecordedEvent(name, parameters));
  }

  List<String> get names => [for (final e in events) e.name];

  List<RecordedEvent> named(String name) => [
    for (final e in events)
      if (e.name == name) e,
  ];

  /// 이벤트 이름과 매개변수 값을 한 문자열로 모은다. 개인정보 유출 단언에 쓴다.
  String get flattenedText =>
      events.map((e) => '${e.name} ${e.parameters}').join('\n');
}

/// 서버 시험용 NEIS 가짜.
class FakeNeis implements NeisSource {
  List<School> searchResult = [school];
  List<School> all = [school];
  NeisSchedule schedule = NeisSchedule(
    closures: {d(5, 3), d(5, 4)},
    lastDate: d(5, 9),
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

/// 서버 시험용 공휴일 가짜.
class FakeHolidays implements HolidaySource {
  Set<CalendarDate> holidays = {d(5, 5)};
  final List<int> yearCalls = [];

  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) async {
    yearCalls.add(year);
    return holidays;
  }
}
