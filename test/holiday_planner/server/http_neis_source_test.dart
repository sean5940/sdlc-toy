import 'dart:async';
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';
import 'package:sdlc_toy/holiday_planner/server/sources.dart';

const _key = 'NEIS-UNIT-KEY-9999';

const _school = School(
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: SchoolLevel.elementary,
);

http.Response _json(Object body) => http.Response(
  jsonEncode(body),
  200,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

Map<String, Object> _schoolRow(String name, String kind, String code) => {
  'SD_SCHUL_CODE': code,
  'SCHUL_NM': name,
  'SCHUL_KND_SC_NM': kind,
  'ATPT_OFCDC_SC_CODE': 'B10',
  'ATPT_OFCDC_SC_NM': '서울특별시교육청',
};

Map<String, Object> _schoolInfo(List<Map<String, Object>> rows) => {
  'schoolInfo': [
    {
      'head': [
        {'list_total_count': rows.length},
        {
          'RESULT': {'CODE': 'INFO-000', 'MESSAGE': '정상 처리되었습니다.'},
        },
      ],
    },
    {'row': rows},
  ],
};

Map<String, Object> _schedule(List<(String, String)> rows) => {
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

Map<String, Object> _noData(String service) => {
  service: [
    {
      'head': [
        {'list_total_count': 0},
        {
          'RESULT': {'CODE': 'INFO-200', 'MESSAGE': '해당하는 데이터가 없습니다.'},
        },
      ],
    },
  ],
};

Map<String, Object> _errorBody(String code) => {
  'RESULT': {'CODE': code, 'MESSAGE': '오류'},
};

HttpNeisSource _source(MockClientHandler handler, {Duration? timeout}) =>
    HttpNeisSource(
      client: MockClient(handler),
      apiKey: _key,
      timeout: timeout ?? const Duration(seconds: 5),
    );

Future<void> _expectFailure(Future<Object?> Function() call) async {
  Object? caught;
  try {
    await call();
  } catch (e) {
    caught = e;
  }
  expect(caught, isA<UpstreamFailure>());
  final text = caught.toString();
  expect(text, isNot(contains(_key)));
  expect(text, isNot(contains('open.neis.go.kr')));
}

void main() {
  test('학교 검색 응답에 유치원이 섞여 있으면 초·중·고 셋만 순서대로 돌려준다', () async {
    final source = _source(
      (request) async => _json(
        _schoolInfo([
          _schoolRow('예시초등학교', '초등학교', '7010001'),
          _schoolRow('예시중학교', '중학교', '7010002'),
          _schoolRow('예시고등학교', '고등학교', '7010003'),
          _schoolRow('예시유치원', '유치원', '7010004'),
        ]),
      ),
    );

    final found = await source.searchSchools('예시');

    expect(
      [for (final s in found) s.level],
      [SchoolLevel.elementary, SchoolLevel.middle, SchoolLevel.high],
    );
    expect([for (final s in found) s.officeCode], everyElement('B10'));
    expect([for (final s in found) s.name], isNot(contains('예시유치원')));
  });

  test('학교 코드로 찾은 행이 유치원뿐이면 null 을 돌려준다', () async {
    final source = _source(
      (request) async =>
          _json(_schoolInfo([_schoolRow('예시유치원', '유치원', '7010004')])),
    );

    expect(await source.findSchool('7010004'), isNull);
  });

  test('학교 검색 결과가 INFO-200 자료 없음이면 빈 목록을 돌려준다', () async {
    final source = _source((request) async => _json(_noData('schoolInfo')));

    expect(await source.searchSchools('없는학교'), isEmpty);
  });

  test('전체 학교 조회는 한 쪽이 1000건이면 다음 쪽을 이어 받는다', () async {
    final pages = <String>[];
    final source = _source((request) async {
      final page = request.url.queryParameters['pIndex']!;
      pages.add(page);
      final rows = page == '1'
          ? [for (var i = 0; i < 1000; i++) _schoolRow('학교$i', '초등학교', 'C$i')]
          : [_schoolRow('마지막학교', '중학교', 'LAST')];
      return _json(_schoolInfo(rows));
    });

    final all = await source.allSchools();

    expect(all, hasLength(1001));
    expect(pages, ['1', '2']);
  });

  test('학사일정 행에서 휴업일만 모으고 가장 늦은 날짜를 마지막 날로 돌려준다', () async {
    final source = _source(
      (request) async => _json(
        _schedule([
          ('20270503', '휴업일'),
          ('20270504', '휴업일'),
          ('20270509', '해당없음'),
        ]),
      ),
    );

    final schedule = await source.fetchSchedule(
      _school,
      const CalendarDate(2027, 4, 30),
      const CalendarDate(2027, 10, 30),
    );

    expect(schedule.closures, {
      const CalendarDate(2027, 5, 3),
      const CalendarDate(2027, 5, 4),
    });
    expect(schedule.lastDate, const CalendarDate(2027, 5, 9));
  });

  test('학사일정 요청에 교육청 코드와 학교 코드와 yyyyMMdd 기간을 싣는다', () async {
    Map<String, String>? query;
    final source = _source((request) async {
      query = request.url.queryParameters;
      return _json(_noData('SchoolSchedule'));
    });

    await source.fetchSchedule(
      _school,
      const CalendarDate(2027, 4, 30),
      const CalendarDate(2027, 10, 30),
    );

    expect(query!['ATPT_OFCDC_SC_CODE'], 'B10');
    expect(query!['SD_SCHUL_CODE'], '7010001');
    expect(query!['AA_FROM_YMD'], '20270430');
    expect(query!['AA_TO_YMD'], '20271030');
  });

  test('학사일정이 INFO-200 자료 없음이면 휴업일은 비고 마지막 날은 null 이다', () async {
    final source = _source((request) async => _json(_noData('SchoolSchedule')));

    final schedule = await source.fetchSchedule(
      _school,
      const CalendarDate(2027, 4, 30),
      const CalendarDate(2027, 10, 30),
    );

    expect(schedule.closures, isEmpty);
    expect(schedule.lastDate, isNull);
  });

  test('NEIS 가 INFO-200 이 아닌 오류 코드를 주면 UpstreamFailure 를 던진다', () async {
    final source = _source((request) async => _json(_errorBody('ERROR-300')));

    await _expectFailure(() => source.searchSchools('예시'));
  });

  test('인증키는 KEY 쿼리에만 실리고 경로와 헤더에는 없다', () async {
    late http.BaseRequest seen;
    final source = _source((request) async {
      seen = request;
      return _json(_schoolInfo([]));
    });

    await source.searchSchools('예시');

    expect(seen.url.queryParameters['KEY'], _key);
    expect(seen.url.path, isNot(contains(_key)));
    expect(seen.headers.values.join(), isNot(contains(_key)));
  });

  test('서버 오류와 연결 실패와 시간 초과는 키와 호스트가 없는 UpstreamFailure 가 된다', () async {
    await _expectFailure(
      () =>
          _source((request) async => http.Response('', 500)).searchSchools('예'),
    );
    await _expectFailure(
      () => _source(
        (request) async => throw http.ClientException('연결 실패', request.url),
      ).searchSchools('예'),
    );
    await _expectFailure(
      () => _source(
        (request) => Completer<http.Response>().future,
        timeout: const Duration(milliseconds: 20),
      ).searchSchools('예'),
    );
  });
}
