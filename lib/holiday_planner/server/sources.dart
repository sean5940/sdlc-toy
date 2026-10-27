import 'package:http/http.dart' as http;

import '../core/calendar_date.dart';
import '../core/school.dart';

abstract interface class NeisSource {
  Future<List<School>> searchSchools(String query);

  Future<School?> findSchool(String schoolCode);

  Future<List<School>> allSchools();

  Future<NeisSchedule> fetchSchedule(
    School school,
    CalendarDate from,
    CalendarDate to,
  );
}

class NeisSchedule {
  const NeisSchedule({required this.closures, required this.lastDate});

  final Set<CalendarDate> closures;
  final CalendarDate? lastDate;
}

abstract interface class HolidaySource {
  Future<Set<CalendarDate>> holidaysOfYear(int year);
}

class UpstreamFailure implements Exception {
  const UpstreamFailure();
}

class HttpNeisSource implements NeisSource {
  HttpNeisSource({required this.client, required this.apiKey});

  final http.Client client;
  final String apiKey;

  @override
  Future<List<School>> searchSchools(String query) async => const [];

  @override
  Future<School?> findSchool(String schoolCode) async => null;

  @override
  Future<List<School>> allSchools() async => const [];

  @override
  Future<NeisSchedule> fetchSchedule(
    School school,
    CalendarDate from,
    CalendarDate to,
  ) async => const NeisSchedule(closures: {}, lastDate: null);
}

class HttpKasiHolidaySource implements HolidaySource {
  HttpKasiHolidaySource({required this.client, required this.serviceKey});

  final http.Client client;
  final String serviceKey;

  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) async => const {};
}
