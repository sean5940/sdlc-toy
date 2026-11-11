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

class _UnusedNeis implements NeisSource {
  @override
  Future<List<School>> searchSchools(String query) async => [];

  @override
  Future<School?> findSchool(String schoolCode) async => null;

  @override
  Future<List<School>> allSchools() async => [];

  @override
  Future<NeisSchedule> fetchSchedule(
    School school,
    CalendarDate from,
    CalendarDate to,
  ) async => const NeisSchedule(closures: {}, lastDate: null);
}

class _UnusedHolidays implements HolidaySource {
  @override
  Future<Set<CalendarDate>> holidaysOfYear(int year) async => {};
}

class _FailingReportStore implements ReportStore {
  @override
  Future<void> add(ScheduleReport report) async =>
      throw Exception('저장소 내부 오류 문구');

  @override
  Future<int> count() async => 0;

  @override
  Future<int> deleteAll() async => 0;
}

class _Rig {
  _Rig({ReportStore? store}) : reports = store ?? InMemoryReportStore() {
    handler = createApiHandler(
      neis: _UnusedNeis(),
      holidays: _UnusedHolidays(),
      preregistrations: InMemoryPreregistrationStore(),
      reports: reports,
      logger: logger,
      siteBaseUrl: Uri.parse('https://example.test'),
      today: () => const CalendarDate(2027, 5, 1),
    );
  }

  final ReportStore reports;
  final RecordingServerLogger logger = RecordingServerLogger();
  late final Handler handler;

  List<Map<String, Object?>> get saved =>
      (reports as InMemoryReportStore).documents;

  Future<Response> report(String rawBody) async => handler(
    Request(
      'POST',
      Uri.parse('https://example.test/api/reports'),
      body: rawBody,
    ),
  );

  Future<Response> reportJson(Object body) => report(jsonEncode(body));
}

void main() {
  test('유효한 신고를 보내면 201 빈 객체를 돌려주고 접수일과 함께 문서를 저장한다', () async {
    final rig = _Rig();

    final response = await rig.reportJson({
      'reason': 'wrong_schedule',
      'wrong_date': '2027-05-04',
      'date_kind': 'closure',
    });

    expect(response.statusCode, 201);
    expect(await response.readAsString(), '{}');
    expect(rig.saved, [
      {
        'reason': 'wrong_schedule',
        'wrong_date': '2027-05-04',
        'date_kind': 'closure',
        'received_on': '2027-05-01',
      },
    ]);
  });

  test('날짜와 종류 키를 빼고 보내도 201 이고 두 칸은 null 로 저장된다', () async {
    final rig = _Rig();

    final response = await rig.reportJson({'reason': 'other'});

    expect(response.statusCode, 201);
    expect(rig.saved, [
      {
        'reason': 'other',
        'wrong_date': null,
        'date_kind': null,
        'received_on': '2027-05-01',
      },
    ]);
  });

  test('날짜만 있고 종류가 없는 신고도 201 로 받아 종류는 null 로 저장한다', () async {
    final rig = _Rig();

    final response = await rig.reportJson({
      'reason': 'not_fit',
      'wrong_date': '2027-05-04',
    });

    expect(response.statusCode, 201);
    expect(rig.saved.single['wrong_date'], '2027-05-04');
    expect(rig.saved.single['date_kind'], isNull);
  });

  test('꼴은 맞지만 실재하지 않는 날짜면 400 bad_request 이고 저장하지 않는다', () async {
    final rig = _Rig();

    final response = await rig.reportJson({
      'reason': 'wrong_schedule',
      'wrong_date': '2027-02-30',
    });

    expect(response.statusCode, 400);
    expect(await response.readAsString(), '{"error":"bad_request"}');
    expect(rig.saved, isEmpty);
  });

  test('날짜가 문자열이 아니면 400 bad_request 이고 저장하지 않는다', () async {
    final rig = _Rig();

    final response = await rig.reportJson({
      'reason': 'wrong_schedule',
      'wrong_date': 20270504,
    });

    expect(response.statusCode, 400);
    expect(rig.saved, isEmpty);
  });

  test('종류가 허용 목록 밖이면 400 bad_request 이고 저장하지 않는다', () async {
    final rig = _Rig();

    final response = await rig.reportJson({
      'reason': 'wrong_schedule',
      'wrong_date': '2027-05-04',
      'date_kind': 'weekend',
    });

    expect(response.statusCode, 400);
    expect(rig.saved, isEmpty);
  });

  test('사유가 문자열이 아니면 400 bad_request 이고 저장하지 않는다', () async {
    final rig = _Rig();

    final response = await rig.reportJson({'reason': 1});

    expect(response.statusCode, 400);
    expect(rig.saved, isEmpty);
  });

  test('본문이 JSON 객체가 아니면 400 bad_request 이고 저장하지 않는다', () async {
    final rig = _Rig();

    final notJson = await rig.report('이건 JSON 이 아닙니다');
    final array = await rig.report('["wrong_schedule"]');

    expect(notJson.statusCode, 400);
    expect(array.statusCode, 400);
    expect(rig.saved, isEmpty);
  });

  test('저장소가 예외를 던지면 500 internal 이고 응답에 예외 문구가 없다', () async {
    final rig = _Rig(store: _FailingReportStore());

    final response = await rig.reportJson({'reason': 'other'});

    expect(response.statusCode, 500);
    final body = await response.readAsString();
    expect(body, '{"error":"internal"}');
    expect(body, isNot(contains('저장소 내부 오류 문구')));
  });

  test('신고를 접수하면 로그 한 줄에 경로 틀·상태·오류 종류만 남고 본문 문자열은 없다', () async {
    final rig = _Rig();

    await rig.reportJson({
      'reason': 'wrong_schedule',
      'wrong_date': '2027-05-04',
      'date_kind': 'partial_grade',
    });
    await rig.reportJson({'reason': 'bug', 'wrong_date': '2027-05-05'});

    final lines = rig.logger.lines;
    expect(lines, hasLength(2));
    expect(lines.first, contains('/api/reports'));
    expect(lines.last, contains('bad_request'));
    for (final line in lines) {
      final keys = (jsonDecode(line) as Map<String, Object?>).keys.toSet();
      expect(
        keys.difference({'routeTemplate', 'status', 'elapsedMs', 'errorKind'}),
        isEmpty,
      );
    }
    final collected = lines.join('\n');
    for (final text in [
      'wrong_schedule',
      '2027-05-04',
      '2027-05-05',
      'partial_grade',
    ]) {
      expect(collected, isNot(contains(text)), reason: "'$text' 이 로그에 있다");
    }
  });
}
