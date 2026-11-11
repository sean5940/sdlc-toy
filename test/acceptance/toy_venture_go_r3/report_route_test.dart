@Tags(['acceptance'])
library;

import 'package:flutter_test/flutter_test.dart';

import 'fakes.dart';

/// `/api/reports` 에 본문을 보내고 (상태 코드, 본문 문자열) 을 돌려준다.
/// 응답을 읽을 수 없으면 (-1, '') 라 기대값과 다른 값으로 비교된다.
Future<(int, String)> _sendReport(
  R3ServerRig rig,
  Map<String, Object?> body,
) async {
  try {
    final response = await postJson(rig.handler, '/api/reports', body);
    return (response.statusCode, await response.readAsString());
  } on Object {
    return (-1, '');
  }
}

void main() {
  test('TC-toy-venture-go-r3-030 신고 접수 경로가 날짜와 종류를 받아 저장한다', () async {
    final rig = R3ServerRig();

    final first = await _sendReport(rig, {
      'reason': 'wrong_schedule',
      'wrong_date': '2027-05-04',
      'date_kind': 'partial_grade',
    });
    final second = await _sendReport(rig, {
      'reason': 'not_fit',
      'wrong_date': null,
      'date_kind': null,
    });
    final badDateFormat = await _sendReport(rig, {
      'reason': 'wrong_schedule',
      'wrong_date': '2027/05/04',
      'date_kind': 'partial_grade',
    });
    final badKind = await _sendReport(rig, {
      'reason': 'wrong_schedule',
      'wrong_date': '2027-05-04',
      'date_kind': 'weekend',
    });
    final badReason = await _sendReport(rig, {
      'reason': 'bug',
      'wrong_date': null,
      'date_kind': null,
    });

    expect(first, (201, '{}'));
    expect(second, (201, '{}'));
    expect(badDateFormat, (400, '{"error":"bad_request"}'));
    expect(badKind, (400, '{"error":"bad_request"}'));
    expect(badReason, (400, '{"error":"bad_request"}'));

    final documents = rig.reports.documents;
    expect(documents, hasLength(2));
    expect(documents[0], {
      'reason': 'wrong_schedule',
      'wrong_date': '2027-05-04',
      'date_kind': 'partial_grade',
      'received_on': '2027-05-01',
    });
    expect(documents[1], {
      'reason': 'not_fit',
      'wrong_date': null,
      'date_kind': null,
      'received_on': '2027-05-01',
    });
    for (final document in documents) {
      expect(
        document.keys,
        unorderedEquals(['reason', 'wrong_date', 'date_kind', 'received_on']),
      );
    }
  });
}
