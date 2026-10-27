import 'package:http/http.dart' as http;

import '../core/calendar_date.dart';
import '../core/planner_calendar.dart';
import '../core/school.dart';

sealed class PlannerApiException implements Exception {
  const PlannerApiException();
}

final class PlannerOffline extends PlannerApiException {
  const PlannerOffline();
}

final class PlannerServerError extends PlannerApiException {
  const PlannerServerError({this.statusCode});

  final int? statusCode;
}

abstract interface class PlannerApi {
  Future<List<School>> searchSchools(String query);

  Future<School?> lookupSchool(String schoolCode);

  Future<PlannerCalendar> fetchCalendar(School school, CalendarDate from);

  Future<void> preregister({required String email, required bool consent});
}

class HttpPlannerApi implements PlannerApi {
  HttpPlannerApi({required this.client, required this.baseUri});

  final http.Client client;
  final Uri baseUri;

  @override
  Future<List<School>> searchSchools(String query) async => const [];

  @override
  Future<School?> lookupSchool(String schoolCode) async => null;

  @override
  Future<PlannerCalendar> fetchCalendar(
    School school,
    CalendarDate from,
  ) async => const PlannerCalendar(
    scheduleEnd: null,
    schoolClosures: {},
    holidays: {},
  );

  @override
  Future<void> preregister({
    required String email,
    required bool consent,
  }) async {}
}
