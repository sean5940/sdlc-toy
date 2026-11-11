import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/analytics/planner_analytics.dart';
import 'package:sdlc_toy/holiday_planner/api/planner_api.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';
import 'package:sdlc_toy/holiday_planner/storage/planner_store.dart';
import 'package:sdlc_toy/holiday_planner/ui/holiday_planner_app.dart';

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

/// 호출 인자를 종류별로 쌓고, 응답·지연·던질 예외는 시험이 바꾼다.
class FakePlannerApi implements PlannerApi {
  List<School> searchResult = schools3;
  School? lookupResult = school;
  PlannerCalendar? calendar;

  /// 모든 메서드에 같은 지연을 건다. 0이면 기다리지 않는다.
  Duration delay = Duration.zero;

  Object? searchError;
  Object? lookupError;
  Object? calendarError;

  final List<String> searchCalls = [];
  final List<String> lookupCalls = [];
  final List<({School school, CalendarDate from})> calendarCalls = [];

  int get totalCalls =>
      searchCalls.length + lookupCalls.length + calendarCalls.length;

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
    return calendar!;
  }

  @override
  Future<void> preregister({
    required String email,
    required bool consent,
  }) async {}
}

/// 보낸 분석 이벤트를 이름과 매개변수 문자열로 쌓는다.
class RecordingAnalytics implements PlannerAnalytics {
  final List<String> events = [];

  @override
  void logEvent(String name, [Map<String, Object> parameters = const {}]) {
    events.add('$name $parameters');
  }

  String get flattenedText => events.join('\n');
}

/// 큰 화면(1080x4000, 배율 1.0)에 앱을 띄우고 첫 프레임이 멈출 때까지 돌린다.
Future<void> pumpHome(
  WidgetTester tester, {
  required FakePlannerApi api,
  required PlannerStore store,
  PlannerAnalytics? analytics,
  String? initialSchoolCode,
}) async {
  tester.view.physicalSize = const Size(1080, 4000);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    HolidayPlannerApp(
      api: api,
      store: store,
      analytics: analytics ?? RecordingAnalytics(),
      today: today,
      initialSchoolCode: initialSchoolCode,
    ),
  );
  await tester.pumpAndSettle();
}
