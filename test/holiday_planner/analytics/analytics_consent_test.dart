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

    test('동의 전 이벤트는 대기열에 두고 동의 뒤 첫 이벤트에서 순서대로 먼저 보낸다', () {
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

      expect(transport.calls, [
        'load:G-X',
        'send:school_select_view',
        'send:plan_calculated',
      ]);
    });

    test('동의 전에 쌓은 이벤트는 동의 알림을 받으면 로드 한 번 뒤 순서대로 나가고 다시 알려도 중복이 없다', () {
      final transport = _RecordingTransport();
      String? consent;
      final analytics = ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => consent,
        transport: transport,
      );

      analytics.logEvent('school_select_view');
      analytics.logEvent('plan_calculated');
      consent = 'granted';
      analytics.onConsentChanged();
      analytics.onConsentChanged();

      expect(transport.calls, [
        'load:G-X',
        'send:school_select_view',
        'send:plan_calculated',
      ]);
    });

    test('보낼 이벤트가 없으면 동의 알림을 받아도 로드하지 않는다', () {
      final transport = _RecordingTransport();
      ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => 'granted',
        transport: transport,
      ).onConsentChanged();

      expect(transport.calls, isEmpty);
    });

    test('거절로 바뀌면 쌓인 이벤트를 비워서 나중에 동의해도 나가지 않는다', () {
      final transport = _RecordingTransport();
      String? consent;
      final analytics = ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => consent,
        transport: transport,
      );

      analytics.logEvent('school_select_view');
      consent = 'denied';
      analytics.onConsentChanged();
      consent = 'granted';
      analytics.onConsentChanged();

      expect(transport.calls, isEmpty);
    });

    test('동의 전 이벤트가 12개면 동의 뒤 마지막 10개만 순서대로 나간다', () {
      final transport = _RecordingTransport();
      String? consent;
      final analytics = ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => consent,
        transport: transport,
      );

      for (var i = 1; i <= 12; i++) {
        analytics.logEvent('e$i');
      }
      consent = 'granted';
      analytics.onConsentChanged();

      expect(transport.calls, [
        'load:G-X',
        for (var i = 3; i <= 12; i++) 'send:e$i',
      ]);
    });

    test('동의 값이 없을 때 동의 알림을 받아도 전송 계층 호출이 없다', () {
      final transport = _RecordingTransport();
      final analytics = ConsentGatedAnalytics(
        measurementId: 'G-X',
        readConsent: () => null,
        transport: transport,
      );

      analytics.logEvent('school_select_view');
      analytics.onConsentChanged();

      expect(transport.calls, isEmpty);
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

  group('withSmokeMarker', () {
    test('쿼리에 sdlc_smoke=1이 있으면 기존 매개변수를 두고 표식을 더하며 원본은 그대로다', () {
      final original = <String, Object>{'a': 'b'};

      final result = withSmokeMarker(original, '?sdlc_smoke=1&x=2');

      expect(result, {'a': 'b', 'sdlc_smoke': '1'});
      expect(original, {'a': 'b'});
    });

    test('쿼리가 비었거나 sdlc_smoke가 1이 아니면 표식이 없다', () {
      final params = <String, Object>{'a': 'b'};

      expect(withSmokeMarker(params, ''), params);
      expect(withSmokeMarker(params, '?sdlc_smoke=0'), params);
      expect(withSmokeMarker(params, '?x=1'), params);
    });
  });
}
