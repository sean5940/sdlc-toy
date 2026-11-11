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

  static const int maxPending = 10;

  final List<(String, Map<String, Object>)> _pending = [];
  bool _loaded = false;

  @override
  void logEvent(String name, [Map<String, Object> parameters = const {}]) {
    try {
      if (measurementId == '') return;
      final consent = readConsent();
      if (consent == null) {
        _pending.add((name, parameters));
        if (_pending.length > maxPending) _pending.removeAt(0);
        return;
      }
      if (!shouldSendAnalytics(
        consent: consent,
        measurementId: measurementId,
      )) {
        _pending.clear();
        return;
      }
      _flush();
      _ensureLoaded();
      transport.send(name, parameters);
    } catch (_) {
      // 지표 전송 실패가 화면 동작을 막지 않게 삼킨다.
    }
  }

  /// 동의 값이 바뀐 뒤 불러 대기 중인 이벤트를 보내거나 비운다.
  void onConsentChanged() {
    try {
      if (measurementId == '') return;
      final consent = readConsent();
      if (consent == null) return;
      if (consent == 'granted') {
        _flush();
      } else {
        _pending.clear();
      }
    } catch (_) {
      // 지표 전송 실패가 화면 동작을 막지 않게 삼킨다.
    }
  }

  void _ensureLoaded() {
    if (_loaded) return;
    _loaded = true;
    transport.load(measurementId);
  }

  void _flush() {
    if (_pending.isEmpty) return;
    _ensureLoaded();
    final queued = List.of(_pending);
    _pending.clear();
    for (final (name, parameters) in queued) {
      try {
        transport.send(name, parameters);
      } catch (_) {
        // 한 건이 실패해도 나머지는 보낸다.
      }
    }
  }
}

/// 주소창 쿼리에 `sdlc_smoke=1` 이 있으면 이벤트 매개변수에 같은 표식을 더한다.
Map<String, Object> withSmokeMarker(Map<String, Object> params, String search) {
  try {
    final query = search.startsWith('?') ? search.substring(1) : search;
    if (Uri(query: query).queryParameters['sdlc_smoke'] == '1') {
      return {...params, 'sdlc_smoke': '1'};
    }
  } catch (_) {
    // 잘못된 쿼리는 표식 없이 원본을 쓴다.
  }
  return params;
}
