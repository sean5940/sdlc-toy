import 'dart:convert';

import 'package:shelf/shelf.dart';

import '../core/calendar_date.dart';
import '../core/planner_calendar.dart';
import '../core/school.dart';
import '../core/validation.dart';
import 'preregistration_store.dart';
import 'server_logger.dart';
import 'sources.dart';

class _BadRequest implements Exception {
  const _BadRequest();
}

typedef _Outcome = ({Response response, String route, String? errorKind});

Handler createApiHandler({
  required NeisSource neis,
  required HolidaySource holidays,
  required PreregistrationStore preregistrations,
  required ServerLogger logger,
  required Uri siteBaseUrl,
  CalendarDate Function()? today,
}) {
  return (Request request) async {
    final stopwatch = Stopwatch()..start();
    final outcome = await _dispatch(request, neis, holidays, preregistrations);
    logger.request(
      routeTemplate: outcome.route,
      status: outcome.response.statusCode,
      elapsed: stopwatch.elapsed,
      errorKind: outcome.errorKind,
    );
    return outcome.response;
  };
}

Future<_Outcome> _dispatch(
  Request request,
  NeisSource neis,
  HolidaySource holidays,
  PreregistrationStore preregistrations,
) async {
  var route = 'unmatched';
  try {
    final path = request.url.path;
    final isPost = request.method == 'POST';
    if (isPost && path == 'api/schools/search') {
      route = '/api/schools/search';
      return _done(route, await _search(request, neis));
    }
    if (isPost && path == 'api/schools/lookup') {
      route = '/api/schools/lookup';
      return _done(route, await _lookup(request, neis));
    }
    if (isPost && path == 'api/calendar') {
      route = '/api/calendar';
      return _done(route, await _calendar(request, neis, holidays));
    }
    if (isPost && path == 'api/preregistrations') {
      route = '/api/preregistrations';
      return _done(route, await _preregister(request, preregistrations));
    }
    return _done(route, _error(404, 'not_found'));
  } on _BadRequest {
    return _done(route, _error(400, 'bad_request'));
  } on UpstreamFailure {
    return _done(route, _error(502, 'upstream'));
  } catch (_) {
    return _done(route, _error(500, 'internal'));
  }
}

_Outcome _done(String route, ({Response response, String? kind}) result) =>
    (response: result.response, route: route, errorKind: result.kind);

({Response response, String? kind}) _json(int status, Object body) => (
  response: Response(
    status,
    body: jsonEncode(body),
    headers: {'content-type': 'application/json; charset=utf-8'},
  ),
  kind: null,
);

({Response response, String? kind}) _error(int status, String error) => (
  response: Response(
    status,
    body: jsonEncode({'error': error}),
    headers: {'content-type': 'application/json; charset=utf-8'},
  ),
  kind: error,
);

Future<Map<String, Object?>> _readJsonObject(Request request) async {
  try {
    final decoded = jsonDecode(await request.readAsString());
    if (decoded is Map<String, Object?>) return decoded;
  } on FormatException {
    // 아래에서 bad_request 로 바꾼다.
  }
  throw const _BadRequest();
}

String _stringField(Map<String, Object?> body, String key) {
  final value = body[key];
  if (value is! String) throw const _BadRequest();
  return value;
}

Future<({Response response, String? kind})> _search(
  Request request,
  NeisSource neis,
) async {
  final query = _stringField(await _readJsonObject(request), 'query');
  if (!isSearchableQuery(query)) return _error(400, 'query_too_short');
  final found = await neis.searchSchools(query.trim());
  return _json(200, {
    'schools': [for (final s in found) s.toJson()],
  });
}

Future<({Response response, String? kind})> _lookup(
  Request request,
  NeisSource neis,
) async {
  final code = _stringField(await _readJsonObject(request), 'schoolCode');
  final School? found = await neis.findSchool(code);
  if (found == null) return _error(404, 'not_found');
  return _json(200, {'school': found.toJson()});
}

const int _calendarSpanDays = 548;

Future<({Response response, String? kind})> _calendar(
  Request request,
  NeisSource neis,
  HolidaySource holidays,
) async {
  final body = await _readJsonObject(request);
  final School school;
  final CalendarDate from;
  try {
    final schoolJson = body['school'];
    if (schoolJson is! Map<String, Object?>) throw const _BadRequest();
    school = School.fromJson(schoolJson);
    from = CalendarDate.parse(_stringField(body, 'from'));
  } on FormatException {
    throw const _BadRequest();
  }
  final to = from.addDays(_calendarSpanDays);
  final schedule = await neis.fetchSchedule(school, from, to);
  final holidayDates = <CalendarDate>{};
  for (var year = from.year; year <= to.year; year++) {
    holidayDates.addAll(await holidays.holidaysOfYear(year));
  }
  final calendar = PlannerCalendar(
    scheduleEnd: schedule.lastDate,
    schoolClosures: schedule.closures,
    holidays: holidayDates,
  );
  return _json(200, calendar.toJson());
}

Future<({Response response, String? kind})> _preregister(
  Request request,
  PreregistrationStore store,
) async {
  final body = await _readJsonObject(request);
  final email = _stringField(body, 'email');
  final consent = body['consent'];
  if (consent is! bool) throw const _BadRequest();
  final problem = validateSignup(email: email, consent: consent);
  if (problem == SignupProblem.consentMissing) {
    return _error(400, 'consent_required');
  }
  if (problem == SignupProblem.invalidEmail) {
    return _error(400, 'invalid_email');
  }
  await store.add(email);
  return _json(201, <String, Object?>{});
}
