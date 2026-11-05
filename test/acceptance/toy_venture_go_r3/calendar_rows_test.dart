@Tags(['acceptance'])
library;

import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';

import 'fakes.dart';

/// `/api/calendar` 를 부르고 상태 코드와 JSON 객체를 돌려준다.
/// 응답을 읽을 수 없으면 (-1, null) 이라 기대값과 다른 값으로 비교된다.
Future<(int, Map<String, Object?>?)> _requestCalendar(R3ServerRig rig) async {
  try {
    final response = await postJson(rig.handler, '/api/calendar', {
      'school': school.toJson(),
      'from': '2027-05-01',
    });
    final decoded = jsonDecode(await response.readAsString());
    return (
      response.statusCode,
      decoded is Map<String, Object?> ? decoded : null,
    );
  } on Object {
    return (-1, null);
  }
}

void main() {
  test('TC-toy-venture-go-r3-016 서버 응답이 날짜 행마다 새 칸을 넘긴다', () async {
    final rig = R3ServerRig();

    final (status, json) = await _requestCalendar(rig);

    expect(status, 200);
    expect(json, isNotNull);
    expect(json, containsPair('scheduleEnd', '2027-05-09'));
    expect(
      json,
      containsPair('schoolClosures', equals(['2027-05-03', '2027-05-04'])),
    );
    expect(json, containsPair('holidays', contains('2027-05-05')));
    expect(json, contains('scheduleRows'));

    final rows = json!['scheduleRows'];
    expect(rows, isA<List<Object?>>());
    expect(rows, hasLength(9));
    final rowList = rows! as List<Object?>;
    expect(
      [for (final row in rowList) (row! as Map<String, Object?>)['date']],
      [
        '2027-05-01',
        '2027-05-02',
        '2027-05-03',
        '2027-05-04',
        '2027-05-05',
        '2027-05-06',
        '2027-05-07',
        '2027-05-08',
        '2027-05-09',
      ],
    );
    expect(rowList[3], {
      'date': '2027-05-04',
      'category': '휴업일',
      'eventName': '학년 체험학습 휴업',
      'grades': ['Y', 'Y', 'N', 'N', 'N', 'N'],
      'loadedAt': '20270428101500',
    });
    // 시험 계획 TC-016 본문은 빈 행의 loadedAt 을 null 로 적었다. 같은 계획의 공통 준비는
    // 빈 행을 blank(d, loadedAt = '20270420090000') 로 만들고 ADR 시그니처는 loadedAt 을
    // LOAD_DTM 그대로 넘긴다고 정했다. 그래서 맞게 구현해도 null 단언은 지날 수 없다.
    // ADR 과 공통 준비를 따라 가짜 소스 값을 견주고 계획 정정은 상류에 요청한다.
    expect(rowList[0], {
      'date': '2027-05-01',
      'category': null,
      'eventName': null,
      'grades': [null, null, null, null, null, null],
      'loadedAt': '20270420090000',
    });

    final reread = PlannerCalendar.fromJson(json);
    expect(reread.scheduleRows, hasLength(9));
    expect(reread.scheduleRows[3].category, '휴업일');

    final withoutRows = Map<String, Object?>.of(json)..remove('scheduleRows');
    expect(PlannerCalendar.fromJson(withoutRows).scheduleRows, isEmpty);
  });
}
