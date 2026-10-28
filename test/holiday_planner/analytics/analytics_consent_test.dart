import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/analytics/analytics_consent.dart';

class _RecordingTransport implements Ga4Transport {
  final List<String> calls = [];
  bool throwOnSend = false;

  @override
  void load(String measurementId) => calls.add('load:$measurementId');

  @override
  void send(String name, Map<String, Object> parameters) {
    if (throwOnSend) throw StateError('전송 실패');
    calls.add('send:$name');
  }
}

void main() {
  group('shouldSendAnalytics', () {
    test('동의 값이 없으면 측정 ID가 있어도 false다', () {
      expect(shouldSendAnalytics(consent: null, measurementId: 'G-X'), isFalse);
    });

    test('동의 값이 denied이면 false다', () {
      expect(
        shouldSendAnalytics(consent: 'denied', measurementId: 'G-X'),
        isFalse,
      );
    });

    test('측정 ID가 빈 문자열이면 granted여도 false다', () {
      expect(
        shouldSendAnalytics(consent: 'granted', measurementId: ''),
        isFalse,
      );
    });

    test('granted이고 측정 ID가 비지 않았을 때만 true다', () {
      expect(
        shouldSendAnalytics(consent: 'granted', measurementId: 'G-X'),
        isTrue,
      );
    });
  });

  group('ConsentGatedAnalytics', () {
    test('동의 값이 denied이면 이벤트를 보내도 전송 계층 호출이 없다', () {
      final transport = _RecordingTransport();
      ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => 'denied',
        transport: transport,
      ).logEvent('plan_calculated');

      expect(transport.calls, isEmpty);
    });

    test('동의 값이 없으면 이벤트를 보내도 전송 계층 호출이 없다', () {
      final transport = _RecordingTransport();
      ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => null,
        transport: transport,
      ).logEvent('plan_calculated');

      expect(transport.calls, isEmpty);
    });

    test('측정 ID가 비면 동의 값을 읽지도 않고 아무것도 안 한다', () {
      final transport = _RecordingTransport();
      var readCount = 0;
      ConsentGatedAnalytics(
        measurementId: '',
        readConsent: () {
          readCount++;
          return 'granted';
        },
        transport: transport,
      ).logEvent('plan_calculated');

      expect(readCount, 0);
      expect(transport.calls, isEmpty);
    });

    test('동의 뒤 첫 이벤트는 로드한 다음 전송하고 이후 이벤트는 로드 없이 전송한다', () {
      final transport = _RecordingTransport();
      final analytics = ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => 'granted',
        transport: transport,
      );

      analytics.logEvent('school_select_view');
      analytics.logEvent('plan_calculated');

      expect(transport.calls, [
        'load:G-X',
        'send:school_select_view',
        'send:plan_calculated',
      ]);
    });

    test('동의 전에 버린 이벤트는 되살리지 않고 동의 뒤 이벤트부터 나간다', () {
      final transport = _RecordingTransport();
      String? consent;
      final analytics = ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => consent,
        transport: transport,
      );

      analytics.logEvent('school_select_view');
      consent = 'granted';
      analytics.logEvent('plan_calculated');

      expect(transport.calls, ['load:G-X', 'send:plan_calculated']);
    });

    test('전송 계층이 예외를 던져도 이벤트를 보낸 쪽으로 예외가 새지 않는다', () {
      final transport = _RecordingTransport()..throwOnSend = true;
      final analytics = ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => 'granted',
        transport: transport,
      );

      expect(() => analytics.logEvent('plan_calculated'), returnsNormally);
    });
  });
}
