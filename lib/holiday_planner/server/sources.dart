import 'dart:convert';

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

class NeisScheduleRow {
  const NeisScheduleRow({
    required this.date,
    required this.category,
    required this.eventName,
    required this.grades,
    required this.loadedAt,
  });

  final CalendarDate date;
  final String? category;
  final String? eventName;
  final List<String?> grades;
  final String? loadedAt;
}

class NeisSchedule {
  const NeisSchedule({
    required this.closures,
    required this.lastDate,
    this.rows = const [],
  });

  final Set<CalendarDate> closures;
  final CalendarDate? lastDate;
  final List<NeisScheduleRow> rows;
}

abstract interface class HolidaySource {
  Future<Set<CalendarDate>> holidaysOfYear(int year);
}

class UpstreamFailure implements Exception {
  const UpstreamFailure();
}

const Duration _defaultTimeout = Duration(seconds: 5);

/// 외부 호출에서 나는 모든 실패를 [UpstreamFailure] 하나로 바꾼다.
/// 원본 예외는 요청 URL(인증키 쿼리 포함)을 문자열에 담을 수 있어 버린다.
Future<T> _guard<T>(Future<T> Function() body) async {
  try {
    return await body();
  } catch (_) {
    throw const UpstreamFailure();
  }
}

Future<Object?> _getJson(http.Client client, Uri uri, Duration timeout) async {
  final response = await client.get(uri).timeout(timeout);
  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw const UpstreamFailure();
  }
  return jsonDecode(utf8.decode(response.bodyBytes));
}

const int _neisPageSize = 1000;
const int _neisMaxPages = 50;

const List<String> _gradeKeys = [
  'ONE_GRADE_EVENT_YN',
  'TW_GRADE_EVENT_YN',
  'THREE_GRADE_EVENT_YN',
  'FR_GRADE_EVENT_YN',
  'FIV_GRADE_EVENT_YN',
  'SIX_GRADE_EVENT_YN',
];

class HttpNeisSource implements NeisSource {
  HttpNeisSource({
    required this.client,
    required this.apiKey,
    this.timeout = _defaultTimeout,
  });

  final http.Client client;
  final String apiKey;
  final Duration timeout;

  @override
  Future<List<School>> searchSchools(String query) => _guard(() async {
    final rows = await _fetchRows('schoolInfo', {'SCHUL_NM': query}, 1);
    return _schoolsOf(rows);
  });

  @override
  Future<School?> findSchool(String schoolCode) => _guard(() async {
    final rows = await _fetchRows('schoolInfo', {
      'SD_SCHUL_CODE': schoolCode,
    }, 1);
    final found = _schoolsOf(rows);
    return found.isEmpty ? null : found.first;
  });

  @override
  Future<List<School>> allSchools() => _guard(() async {
    final all = <School>[];
    for (var page = 1; page <= _neisMaxPages; page++) {
      final rows = await _fetchRows('schoolInfo', const {}, page);
      all.addAll(_schoolsOf(rows));
      if (rows.length < _neisPageSize) return all;
    }
    throw const UpstreamFailure();
  });

  @override
  Future<NeisSchedule> fetchSchedule(
    School school,
    CalendarDate from,
    CalendarDate to,
  ) => _guard(() async {
    final rows = await _fetchRows('SchoolSchedule', {
      'ATPT_OFCDC_SC_CODE': school.officeCode,
      'SD_SCHUL_CODE': school.schoolCode,
      'AA_FROM_YMD': _ymd(from),
      'AA_TO_YMD': _ymd(to),
    }, 1);
    final closures = <CalendarDate>{};
    CalendarDate? lastDate;
    final scheduleRows = <NeisScheduleRow>[];
    for (final row in rows) {
      final date = _parseYmd(row['AA_YMD'] as String);
      if (row['SBTR_DD_SC_NM'] == '휴업일') closures.add(date);
      if (lastDate == null || date.compareTo(lastDate) > 0) lastDate = date;
      scheduleRows.add(
        NeisScheduleRow(
          date: date,
          category: _textOf(row['SBTR_DD_SC_NM']),
          eventName: _textOf(row['EVENT_NM']),
          grades: [for (final key in _gradeKeys) _textOf(row[key])],
          loadedAt: _textOf(row['LOAD_DTM']),
        ),
      );
    }
    return NeisSchedule(
      closures: closures,
      lastDate: lastDate,
      rows: scheduleRows,
    );
  });

  Future<List<Map<String, Object?>>> _fetchRows(
    String service,
    Map<String, String> params,
    int page,
  ) async {
    final uri = Uri.https('open.neis.go.kr', '/hub/$service', {
      'KEY': apiKey,
      'Type': 'json',
      'pIndex': '$page',
      'pSize': '$_neisPageSize',
      ...params,
    });
    return _rowsOf(await _getJson(client, uri, timeout), service);
  }

  /// 자료 없음(INFO-200)은 빈 목록이고 그 밖의 오류 코드는 [UpstreamFailure] 다.
  static List<Map<String, Object?>> _rowsOf(Object? body, String service) {
    final map = body as Map<String, Object?>;
    final sections = map[service];
    if (sections == null) {
      return _emptyOrFail((map['RESULT'] as Map<String, Object?>)['CODE']);
    }
    List<Map<String, Object?>>? rows;
    for (final section in sections as List<Object?>) {
      final entry = section as Map<String, Object?>;
      for (final head in (entry['head'] as List<Object?>?) ?? const []) {
        final result = (head as Map<String, Object?>)['RESULT'];
        if (result == null) continue;
        final code = (result as Map<String, Object?>)['CODE'];
        if (code != 'INFO-000') return _emptyOrFail(code);
      }
      final row = entry['row'];
      if (row != null) {
        rows = [
          for (final r in row as List<Object?>) r as Map<String, Object?>,
        ];
      }
    }
    return rows ?? const [];
  }

  static List<Map<String, Object?>> _emptyOrFail(Object? code) {
    if (code == 'INFO-200') return const [];
    throw const UpstreamFailure();
  }

  /// 초·중·고만 남기고 유치원·특수학교 같은 나머지는 버린다.
  static List<School> _schoolsOf(List<Map<String, Object?>> rows) {
    final schools = <School>[];
    for (final row in rows) {
      final level = switch (row['SCHUL_KND_SC_NM']) {
        '초등학교' => SchoolLevel.elementary,
        '중학교' => SchoolLevel.middle,
        '고등학교' => SchoolLevel.high,
        _ => null,
      };
      if (level == null) continue;
      schools.add(
        School(
          schoolCode: row['SD_SCHUL_CODE'] as String,
          officeCode: row['ATPT_OFCDC_SC_CODE'] as String,
          officeName: row['ATPT_OFCDC_SC_NM'] as String,
          name: row['SCHUL_NM'] as String,
          level: level,
        ),
      );
    }
    return schools;
  }

  /// 칸이 없거나 null 이면 null 이고 문자열이면 그대로다. 문자열이 아니면 [UpstreamFailure] 다.
  static String? _textOf(Object? value) {
    if (value == null) return null;
    if (value is String) return value;
    throw const UpstreamFailure();
  }

  static String _ymd(CalendarDate d) => d.toIso().replaceAll('-', '');

  static CalendarDate _parseYmd(String s) {
    if (s.length != 8) throw const UpstreamFailure();
    return CalendarDate.parse(
      '${s.substring(0, 4)}-${s.substring(4, 6)}-${s.substring(6, 8)}',
    );
  }
}

const Duration _holidayCacheTtl = Duration(hours: 24);

class HttpKasiHolidaySource implements HolidaySource {
  HttpKasiHolidaySource({
    required this.client,
    required this.serviceKey,
    this.timeout = _defaultTimeout,
    this.now = DateTime.now,
  });

  final http.Client client;
  final String serviceKey;
  final Duration timeout;
  final DateTime Function() now;

  final Map<int, ({Set<CalendarDate> holidays, DateTime storedAt})> _cache = {};

  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) async {
    final cached = _cache[year];
    if (cached != null &&
        now().difference(cached.storedAt) < _holidayCacheTtl) {
      return Set.of(cached.holidays);
    }
    final holidays = await _guard(() => _fetch(year));
    _cache[year] = (holidays: holidays, storedAt: now());
    return Set.of(holidays);
  }

  Future<Set<CalendarDate>> _fetch(int year) async {
    final uri = Uri.https(
      'apis.data.go.kr',
      '/B090041/openapi/service/SpcdeInfoService/getRestDeInfo',
      {
        'serviceKey': serviceKey,
        'solYear': '$year',
        'numOfRows': '100',
        '_type': 'json',
      },
    );
    final body = await _getJson(client, uri, timeout);
    final response =
        (body as Map<String, Object?>)['response'] as Map<String, Object?>;
    final header = response['header'] as Map<String, Object?>?;
    if (header != null && '${header['resultCode']}' != '00') {
      throw const UpstreamFailure();
    }
    final items = (response['body'] as Map<String, Object?>)['items'];
    final item = items is Map<String, Object?> ? items['item'] : null;
    final entries = switch (item) {
      null => const <Object?>[],
      List<Object?>() => item,
      _ => [item],
    };
    final holidays = <CalendarDate>{};
    for (final entry in entries) {
      final map = entry as Map<String, Object?>;
      if (map['isHoliday'] != 'Y') continue;
      final locdate = '${map['locdate']}';
      if (locdate.length != 8) throw const UpstreamFailure();
      holidays.add(
        CalendarDate.parse(
          '${locdate.substring(0, 4)}-${locdate.substring(4, 6)}-'
          '${locdate.substring(6, 8)}',
        ),
      );
    }
    return holidays;
  }
}
