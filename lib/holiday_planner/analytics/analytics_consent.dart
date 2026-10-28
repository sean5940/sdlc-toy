import 'planner_analytics.dart';

bool shouldSendAnalytics({String? consent, required String measurementId}) =>
    consent == 'granted' && measurementId != '';

abstract interface class Ga4Transport {
  void load(String measurementId);

  void send(String name, Map<String, Object> parameters);
}

class ConsentGatedAnalytics implements PlannerAnalytics {
  ConsentGatedAnalytics({
    required this.measurementId,
    required this.readConsent,
    required this.transport,
  });

  final String measurementId;
  final String? Function() readConsent;
  final Ga4Transport transport;

  bool _loaded = false;

  @override
  void logEvent(String name, [Map<String, Object> parameters = const {}]) {
    try {
      if (measurementId == '') return;
      if (!shouldSendAnalytics(
        consent: readConsent(),
        measurementId: measurementId,
      )) {
        return;
      }
      if (!_loaded) {
        _loaded = true;
        transport.load(measurementId);
      }
      transport.send(name, parameters);
    } catch (_) {
      // 지표 전송 실패가 화면 동작을 막지 않게 삼킨다.
    }
  }
}
