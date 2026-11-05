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

const School _school = School(
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: SchoolLevel.elementary,
);

class _FakeNeis implements NeisSource {
  final List<String> searchCalls = [];
  Object? searchError;

  @override
  Future<List<School>> searchSchools(String query) async {
    searchCalls.add(query);
    final error = searchError;
    if (error != null) throw error;
    return [_school];
  }

  @override
  Future<School?> findSchool(String schoolCode) async =>
      schoolCode == _school.schoolCode ? _school : null;

  @override
  Future<List<School>> allSchools() async => [_school];

  @override
  Future<NeisSchedule> fetchSchedule(
    School school,
    CalendarDate from,
    CalendarDate to,
  ) async => const NeisSchedule(closures: {}, lastDate: null);
}

class _FakeHolidays implements HolidaySource {
  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) async => {};
}

class _ThrowingStore implements PreregistrationStore {
  @override
  Future<void> add(String email) async => throw StateError('저장소 장애');

  @override
  Future<int> count() async => 0;

  @override
  Future<int> deleteAll() async => 0;
}

class _Rig {
  _Rig({PreregistrationStore? store})
    : store = store ?? InMemoryPreregistrationStore() {
    handler = createApiHandler(
      neis: neis,
      holidays: _FakeHolidays(),
      preregistrations: this.store,
      reports: InMemoryReportStore(),
      logger: logger,
      siteBaseUrl: Uri.parse('https://example.test'),
      today: () => const CalendarDate(2027, 5, 1),
    );
  }

  final _FakeNeis neis = _FakeNeis();
  final PreregistrationStore store;
  final RecordingServerLogger logger = RecordingServerLogger();
  late final Handler handler;

  Future<Response> post(String path, Object body) async => handler(
    Request(
      'POST',
      Uri.parse('https://example.test$path'),
      body: body is String ? body : jsonEncode(body),
    ),
  );
}

Future<Map<String, Object?>?> _bodyOf(Response r) async {
  final decoded = jsonDecode(await r.readAsString());
  return decoded is Map<String, Object?> ? decoded : null;
}

void main() {
  group('학교 검색', () {
    test('TC-002 검색어가 한 글자이면 400 query_too_short 이고 NEIS 를 부르지 않는다', () async {
      final rig = _Rig();

      final response = await rig.post('/api/schools/search', {'query': '예'});

      expect(response.statusCode, 400);
      expect((await _bodyOf(response))?['error'], 'query_too_short');
      expect(rig.neis.searchCalls, isEmpty);
    });

    test('TC-002 검색어가 공백뿐이면 400 query_too_short 이다', () async {
      final rig = _Rig();

      final response = await rig.post('/api/schools/search', {'query': '  '});

      expect(response.statusCode, 400);
      expect((await _bodyOf(response))?['error'], 'query_too_short');
    });

    test('TC-002 앞뒤 공백을 떼면 두 글자인 검색어는 200 이고 뗀 값이 NEIS 로 간다', () async {
      final rig = _Rig();

      final response = await rig.post('/api/schools/search', {'query': ' 예시 '});

      expect(response.statusCode, 200);
      expect(rig.neis.searchCalls, ['예시']);
      expect(((await _bodyOf(response))?['schools'] as List).length, 1);
    });

    test('검색어가 문자열이 아니면 400 bad_request 이다', () async {
      final rig = _Rig();

      final response = await rig.post('/api/schools/search', {'query': 12});

      expect(response.statusCode, 400);
      expect((await _bodyOf(response))?['error'], 'bad_request');
    });
  });

  group('학교 조회', () {
    test('있는 학교 코드이면 200 으로 그 학교를 돌려준다', () async {
      final rig = _Rig();

      final response = await rig.post('/api/schools/lookup', {
        'schoolCode': '7010001',
      });

      expect(response.statusCode, 200);
      expect((await _bodyOf(response))?['school'], _school.toJson());
    });

    test('없는 학교 코드이면 404 not_found 이다', () async {
      final rig = _Rig();

      final response = await rig.post('/api/schools/lookup', {
        'schoolCode': '9999999',
      });

      expect(response.statusCode, 404);
      expect((await _bodyOf(response))?['error'], 'not_found');
    });
  });

  group('사전 등록', () {
    test('TC-034 네 요청을 차례로 보내면 한 건만 저장되고 거절은 사유별 400 이다', () async {
      final rig = _Rig();
      final memory = rig.store as InMemoryPreregistrationStore;
      const path = '/api/preregistrations';

      final saved = await rig.post(path, {
        'email': 'parent@example.com',
        'consent': true,
      });
      expect(saved.statusCode, 201);
      expect(memory.documents, [
        {'email': 'parent@example.com'},
      ]);

      final noConsent = await rig.post(path, {
        'email': 'parent@example.com',
        'consent': false,
      });
      expect(noConsent.statusCode, 400);
      expect((await _bodyOf(noConsent))?['error'], 'consent_required');

      final badEmail = await rig.post(path, {
        'email': 'parent@',
        'consent': true,
      });
      expect(badEmail.statusCode, 400);
      expect((await _bodyOf(badEmail))?['error'], 'invalid_email');

      final notJson = await rig.post(path, 'not json');
      expect(notJson.statusCode, 400);
      expect((await _bodyOf(notJson))?['error'], 'bad_request');

      final arrayBody = await rig.post(path, ['a']);
      expect(arrayBody.statusCode, 400);
      expect((await _bodyOf(arrayBody))?['error'], 'bad_request');

      expect(await memory.count(), 1);
    });

    test('동의가 없고 이메일도 틀리면 consent_required 가 먼저 나온다', () async {
      final rig = _Rig();

      final response = await rig.post('/api/preregistrations', {
        'email': 'parent@',
        'consent': false,
      });

      expect((await _bodyOf(response))?['error'], 'consent_required');
    });

    test('저장소가 예외를 던지면 500 internal 이고 예외 문구는 응답에 없다', () async {
      final rig = _Rig(store: _ThrowingStore());

      final response = await rig.post('/api/preregistrations', {
        'email': 'parent@example.com',
        'consent': true,
      });

      expect(response.statusCode, 500);
      final text = await response.readAsString();
      expect(jsonDecode(text), {'error': 'internal'});
      expect(text, isNot(contains('저장소 장애')));
    });
  });

  group('요청 로그', () {
    test('요청 한 건에 로그 한 줄이 남고 경로 틀과 오류 종류만 든다', () async {
      final rig = _Rig();

      await rig.post('/api/schools/search', {'query': '예'});

      expect(rig.logger.lines, hasLength(1));
      final line = jsonDecode(rig.logger.lines.single) as Map<String, Object?>;
      expect(line['routeTemplate'], '/api/schools/search');
      expect(line['status'], 400);
      expect(line['errorKind'], 'query_too_short');
    });

    test('모르는 경로는 404 not_found 이고 로그에 요청 경로가 들어가지 않는다', () async {
      final rig = _Rig();

      final response = await rig.handler(
        Request('GET', Uri.parse('https://example.test/secret-path-1')),
      );

      expect(response.statusCode, 404);
      expect(rig.logger.lines.single, contains('unmatched'));
      expect(rig.logger.lines.single, isNot(contains('secret-path-1')));
    });

    test('외부 실패는 502 upstream 이다', () async {
      final rig = _Rig();
      rig.neis.searchError = const UpstreamFailure();

      final response = await rig.post('/api/schools/search', {'query': '예시'});

      expect(response.statusCode, 502);
      expect((await _bodyOf(response))?['error'], 'upstream');
    });
  });
}
