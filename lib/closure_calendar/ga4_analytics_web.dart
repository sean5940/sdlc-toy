import 'dart:js_interop';
import 'dart:js_interop_unsafe';

import 'analytics.dart';

class _Ga4Analytics implements ClosureAnalytics {
  const _Ga4Analytics();

  @override
  void logEvent(String name, Map<String, Object> parameters) {
    try {
      final gtag = globalContext.getProperty<JSAny?>('gtag'.toJS);
      if (!gtag.isA<JSFunction>()) return;
      (gtag as JSFunction).callAsFunction(
        null,
        'event'.toJS,
        name.toJS,
        parameters.jsify(),
      );
    } catch (_) {
      // 광고 차단 같은 이유로 전송이 실패해도 화면에는 영향이 없다
    }
  }
}

ClosureAnalytics createGa4Analytics() => const _Ga4Analytics();
