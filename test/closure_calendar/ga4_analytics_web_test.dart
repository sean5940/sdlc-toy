@TestOn('browser')
library;

import 'dart:js_interop';
import 'dart:js_interop_unsafe';

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/closure_calendar/ga4_analytics_web.dart';

void main() {
  tearDown(() {
    globalContext.delete('gtag'.toJS);
  });

  test('gtag 가 없는 페이지에서 이벤트를 보내도 예외가 나오지 않는다', () {
    final analytics = createGa4Analytics();

    expect(
      () => analytics.logEvent('library_toggle', {'library_id': 'doksan'}),
      returnsNormally,
    );
  });

  test('gtag 가 함수가 아니라 문자열이면 이벤트를 보내도 예외가 나오지 않는다', () {
    globalContext.setProperty('gtag'.toJS, 'not a function'.toJS);
    final analytics = createGa4Analytics();

    expect(
      () => analytics.logEvent('library_toggle', {'library_id': 'doksan'}),
      returnsNormally,
    );
  });

  test('gtag 가 함수이면 event, 이벤트 이름, 매개변수 순서로 인자를 받는다', () {
    final received = <List<Object?>>[];
    globalContext.setProperty(
      'gtag'.toJS,
      ((JSAny? command, JSAny? name, JSAny? parameters) {
        received.add([command.dartify(), name.dartify(), parameters.dartify()]);
      }).toJS,
    );
    final analytics = createGa4Analytics();

    analytics.logEvent('library_toggle', {
      'library_id': 'doksan',
      'selected_count': 2,
    });

    expect(received, [
      [
        'event',
        'library_toggle',
        {'library_id': 'doksan', 'selected_count': 2},
      ],
    ]);
  });

  test('gtag 가 예외를 던져도 이벤트를 보내는 쪽으로 예외가 나오지 않는다', () {
    var callCount = 0;
    void failingGtag(JSAny? command, JSAny? name, JSAny? parameters) {
      callCount++;
      throw StateError('gtag 실패');
    }

    globalContext.setProperty('gtag'.toJS, failingGtag.toJS);
    final analytics = createGa4Analytics();

    expect(
      () => analytics.logEvent('pricing_view', {'plan': 'alert_monthly'}),
      returnsNormally,
    );
    expect(callCount, 1);
  });
}
