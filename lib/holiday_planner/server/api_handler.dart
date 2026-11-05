import 'dart:convert';

import 'package:shelf/shelf.dart';

import '../core/break_planner.dart';
import '../core/calendar_date.dart';
import '../core/planner_calendar.dart';
import '../core/school.dart';
import '../core/validation.dart';
import 'preregistration_store.dart';
import 'report_store.dart';
import 'school_pages.dart';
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
  required ReportStore reports,
  CalendarDate Function()? today,
}) {
  final clock = today ?? _koreaToday;
  return (Request request) async {
    final stopwatch = Stopwatch()..start();
    final outcome = await _dispatch(
      request,
      neis,
      holidays,
      preregistrations,
      reports,
      siteBaseUrl,
      clock,
    );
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
  ReportStore reports,
  Uri siteBaseUrl,
  CalendarDate Function() today,
) async {
  var route = 'unmatched';
  try {
    final path = request.url.path;
    final isPost = request.method == 'POST';
    if (request.method == 'GET' && path == 'sitemap-schools.xml') {
      route = '/sitemap-schools.xml';
      return _done(route, await _sitemap(neis, siteBaseUrl));
    }
    if (request.method == 'GET' && path.startsWith('schools/')) {
      route = '/schools/:code';
      final code = _schoolCodePattern.firstMatch(path)?.group(1);
      if (code == null) return _done(route, _schoolNotFound());
      return _done(
        route,
        await _schoolPage(code, neis, holidays, siteBaseUrl, today()),
      );
    }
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
    if (isPost && path == 'api/reports') {
      route = '/api/reports';
      return _done(route, await _report(request, reports, today()));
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
  return _json(
    200,
    (await _calendarFor(neis, holidays, school, from)).toJson(),
  );
}

Future<PlannerCalendar> _calendarFor(
  NeisSource neis,
  HolidaySource holidays,
  School school,
  CalendarDate from,
) async {
  final to = from.addDays(_calendarSpanDays);
  final schedule = await neis.fetchSchedule(school, from, to);
  final holidayDates = <CalendarDate>{};
  for (var year = from.year; year <= to.year; year++) {
    holidayDates.addAll(await holidays.holidaysOfYear(year));
  }
  return PlannerCalendar(
    scheduleEnd: schedule.lastDate,
    schoolClosures: schedule.closures,
    holidays: holidayDates,
    scheduleRows: [
      for (final r in schedule.rows)
        ScheduleRow(
          date: r.date,
          category: r.category,
          eventName: r.eventName,
          grades: r.grades,
          loadedAt: r.loadedAt,
        ),
    ],
  );
}

final RegExp _schoolCodePattern = RegExp(r'^schools/([0-9A-Za-z]{1,20})$');

CalendarDate _koreaToday() => CalendarDate.fromDateTime(
  DateTime.now().toUtc().add(const Duration(hours: 9)),
);

({Response response, String? kind}) _schoolNotFound() => (
  response: Response.notFound(
    '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>학교를 찾을 수 없어요</title></head><body><p>학교를 찾을 수 없어요</p></body></html>',
    headers: {'content-type': 'text/html; charset=utf-8'},
  ),
  kind: 'not_found',
);

Future<({Response response, String? kind})> _schoolPage(
  String code,
  NeisSource neis,
  HolidaySource holidays,
  Uri siteBaseUrl,
  CalendarDate today,
) async {
  final school = await neis.findSchool(code);
  if (school == null) return _schoolNotFound();
  final calendar = await _calendarFor(neis, holidays, school, today);
  final html = renderSchoolIndexPage(
    school: school,
    upcomingClosures: upcomingClosures(
      today: today,
      scheduleEnd: calendar.scheduleEnd,
      schoolClosures: calendar.schoolClosures,
    ),
    hints: breakHints(
      today: today,
      scheduleEnd: calendar.scheduleEnd,
      holidays: calendar.holidays,
      schoolClosures: calendar.schoolClosures,
    ),
    siteBaseUrl: siteBaseUrl,
  );
  return (
    response: Response.ok(
      html,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=3600, s-maxage=86400',
      },
    ),
    kind: null,
  );
}

Future<({Response response, String? kind})> _sitemap(
  NeisSource neis,
  Uri siteBaseUrl,
) async {
  final xml = renderSchoolSitemap(
    schools: await neis.allSchools(),
    siteBaseUrl: siteBaseUrl,
  );
  return (
    response: Response.ok(
      xml,
      headers: {'content-type': 'application/xml; charset=utf-8'},
    ),
    kind: null,
  );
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

const Set<String> _reportReasons = {'wrong_schedule', 'not_fit', 'other'};
const Set<String> _reportDateKinds = {
  'holiday',
  'closure',
  'partial_grade',
  'workday',
};

Future<({Response response, String? kind})> _report(
  Request request,
  ReportStore store,
  CalendarDate today,
) async {
  final body = await _readJsonObject(request);
  final reason = _stringField(body, 'reason');
  if (!_reportReasons.contains(reason)) throw const _BadRequest();
  final wrongDateText = body['wrong_date'];
  final CalendarDate? wrongDate;
  if (wrongDateText == null) {
    wrongDate = null;
  } else if (wrongDateText is String) {
    try {
      wrongDate = CalendarDate.parse(wrongDateText);
    } on FormatException {
      throw const _BadRequest();
    }
  } else {
    throw const _BadRequest();
  }
  final dateKind = body['date_kind'];
  if (dateKind != null &&
      !(dateKind is String && _reportDateKinds.contains(dateKind))) {
    throw const _BadRequest();
  }
  await store.add(
    ScheduleReport(
      reason: reason,
      wrongDate: wrongDate,
      dateKind: dateKind as String?,
      receivedOn: today,
    ),
  );
  return _json(201, <String, Object?>{});
}
