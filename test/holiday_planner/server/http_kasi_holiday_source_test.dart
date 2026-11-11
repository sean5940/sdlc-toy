import 'dart:async';
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/server/sources.dart';

const _key = 'KASI-UNIT-KEY-7777';

http.Response _json(Object body) => http.Response(
  jsonEncode(body),
  200,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

Map<String, Object> _body(Object items, {String resultCode = '00'}) => {
  'response': {
    'header': {'resultCode': resultCode},
    'body': {'items': items},
  },
};

Map<String, Object> _item(int locdate, String isHoliday) => {
  'locdate': locdate,
  'isHoliday': isHoliday,
  'dateName': '이름',
};

HttpKasiHolidaySource _source(
  MockClientHandler handler, {
  DateTime Function()? now,
  Duration? timeout,
}) => HttpKasiHolidaySource(
  client: MockClient(handler),
  serviceKey: _key,
  timeout: timeout ?? const Duration(seconds: 5),
  now: now ?? DateTime.now,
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
  expect(text, isNot(contains('apis.data.go.kr')));
}

void main() {
  test('isHoliday 가 Y 인 날만 공휴일 집합에 담는다', () async {
    final source = _source(
      (request) async => _json(
        _body({
          'item': [
            _item(20270505, 'Y'),
            _item(20270506, 'N'),
            _item(20270101, 'Y'),
          ],
        }),
      ),
    );

    expect(await source.holidaysOfYear(2027), {
      const CalendarDate(2027, 5, 5),
      const CalendarDate(2027, 1, 1),
    });
  });

  test('공휴일이 하나뿐이라 item 이 목록이 아닌 객체로 와도 읽는다', () async {
    final source = _source(
      (request) async => _json(_body({'item': _item(20270505, 'Y')})),
    );

    expect(await source.holidaysOfYear(2027), {const CalendarDate(2027, 5, 5)});
  });

  test('items 가 빈 문자열이면 빈 집합을 돌려준다', () async {
    final source = _source((request) async => _json(_body('')));

    expect(await source.holidaysOfYear(2027), isEmpty);
  });

  test('같은 해를 24시간 안에 다시 물으면 외부를 다시 부르지 않는다', () async {
    var calls = 0;
    var clock = DateTime(2027, 5, 1, 9);
    final source = _source((request) async {
      calls++;
      return _json(_body({'item': _item(20270505, 'Y')}));
    }, now: () => clock);

    await source.holidaysOfYear(2027);
    clock = clock.add(const Duration(hours: 23, minutes: 59));
    await source.holidaysOfYear(2027);

    expect(calls, 1);
  });

  test('같은 해를 24시간이 지나 다시 물으면 외부를 다시 부른다', () async {
    var calls = 0;
    var clock = DateTime(2027, 5, 1, 9);
    final source = _source((request) async {
      calls++;
      return _json(_body({'item': _item(20270505, 'Y')}));
    }, now: () => clock);

    await source.holidaysOfYear(2027);
    clock = clock.add(const Duration(hours: 24));
    await source.holidaysOfYear(2027);

    expect(calls, 2);
  });

  test('다른 해를 물으면 캐시를 쓰지 않고 외부를 부른다', () async {
    final years = <String>[];
    final source = _source((request) async {
      years.add(request.url.queryParameters['solYear']!);
      return _json(_body(''));
    });

    await source.holidaysOfYear(2027);
    await source.holidaysOfYear(2028);

    expect(years, ['2027', '2028']);
  });

  test('실패한 응답은 캐시하지 않아 다음 호출이 다시 외부를 부른다', () async {
    var calls = 0;
    final source = _source((request) async {
      calls++;
      if (calls == 1) return http.Response('', 500);
      return _json(_body({'item': _item(20270505, 'Y')}));
    });

    await _expectFailure(() => source.holidaysOfYear(2027));
    final second = await source.holidaysOfYear(2027);

    expect(second, {const CalendarDate(2027, 5, 5)});
  });

  test('resultCode 가 00 이 아니면 UpstreamFailure 를 던진다', () async {
    final source = _source(
      (request) async => _json(_body('', resultCode: '30')),
    );

    await _expectFailure(() => source.holidaysOfYear(2027));
  });

  test('인증키는 serviceKey 쿼리에만 실리고 경로와 헤더에는 없다', () async {
    late http.BaseRequest seen;
    final source = _source((request) async {
      seen = request;
      return _json(_body(''));
    });

    await source.holidaysOfYear(2027);

    expect(seen.url.queryParameters['serviceKey'], _key);
    expect(seen.url.path, isNot(contains(_key)));
    expect(seen.headers.values.join(), isNot(contains(_key)));
  });

  test('서버 오류와 연결 실패와 시간 초과는 키와 호스트가 없는 UpstreamFailure 가 된다', () async {
    await _expectFailure(
      () =>
          _source((request) async => http.Response('', 500))
              .holidaysOfYear(2027),
    );
    await _expectFailure(
      () => _source(
        (request) async => throw http.ClientException('연결 실패', request.url),
      ).holidaysOfYear(2027),
    );
    await _expectFailure(
      () => _source(
        (request) => Completer<http.Response>().future,
        timeout: const Duration(milliseconds: 20),
      ).holidaysOfYear(2027),
    );
  });
}
