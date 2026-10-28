import 'dart:convert';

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
  Future<List<School>> searchSchools(String query) async {
    final response = await _post('/api/schools/search', {'query': query});
    final json = _decodeObject(response);
    try {
      final schools = json['schools'] as List<Object?>;
      return [
        for (final school in schools)
          School.fromJson(school as Map<String, Object?>),
      ];
    } on FormatException {
      throw PlannerServerError(statusCode: response.statusCode);
    } on TypeError {
      throw PlannerServerError(statusCode: response.statusCode);
    }
  }

  @override
  Future<School?> lookupSchool(String schoolCode) async {
    final http.Response response;
    try {
      response = await _post('/api/schools/lookup', {'schoolCode': schoolCode});
    } on PlannerServerError catch (error) {
      if (error.statusCode == 404) return null;
      rethrow;
    }
    final json = _decodeObject(response);
    try {
      return School.fromJson(json['school'] as Map<String, Object?>);
    } on FormatException {
      throw PlannerServerError(statusCode: response.statusCode);
    } on TypeError {
      throw PlannerServerError(statusCode: response.statusCode);
    }
  }

  @override
  Future<PlannerCalendar> fetchCalendar(
    School school,
    CalendarDate from,
  ) async {
    final response = await _post('/api/calendar', {
      'school': school.toJson(),
      'from': from.toIso(),
    });
    final json = _decodeObject(response);
    try {
      return PlannerCalendar.fromJson(json);
    } on FormatException {
      throw PlannerServerError(statusCode: response.statusCode);
    } on TypeError {
      throw PlannerServerError(statusCode: response.statusCode);
    }
  }

  @override
  Future<void> preregister({
    required String email,
    required bool consent,
  }) async {
    await _post('/api/preregistrations', {'email': email, 'consent': consent});
  }

  /// 전송 실패는 [PlannerOffline], 2xx 가 아닌 응답은 [PlannerServerError] 로 던진다.
  Future<http.Response> _post(String path, Map<String, Object?> body) async {
    final http.Response response;
    try {
      response = await client.post(
        baseUri.resolve(path),
        headers: {'content-type': 'application/json; charset=utf-8'},
        body: jsonEncode(body),
      );
    } on http.ClientException {
      throw const PlannerOffline();
    } on Object {
      // 전송 실패가 아닌데 응답을 못 받은 경우(본문 인코딩 오류 등)도 서버 오류로 본다.
      throw const PlannerServerError();
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw PlannerServerError(statusCode: response.statusCode);
    }
    return response;
  }

  /// 본문이 JSON 객체가 아니면 [PlannerServerError] 로 던진다.
  Map<String, Object?> _decodeObject(http.Response response) {
    try {
      final decoded = jsonDecode(utf8.decode(response.bodyBytes));
      if (decoded is Map<String, Object?>) return decoded;
    } on FormatException {
      // 아래에서 같은 오류로 던진다.
    }
    throw PlannerServerError(statusCode: response.statusCode);
  }
}
