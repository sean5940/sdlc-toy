import 'dart:convert';
import 'dart:js_interop';
import 'dart:js_interop_unsafe';

import 'package:web/web.dart' as web;

import 'analytics_consent.dart';
import 'planner_analytics.dart';

PlannerAnalytics createGa4PlannerAnalytics({required String measurementId}) {
  final analytics = ConsentGatedAnalytics(
    measurementId: measurementId,
    readConsent: _readConsent,
    transport: _WebGa4Transport(),
  );
  try {
    web.window.addEventListener(
      'analytics-consent-change',
      ((web.Event _) => analytics.onConsentChanged()).toJS,
    );
  } catch (_) {
    // 리스너를 못 달아도 다음 이벤트가 동의를 읽어 대기열을 보낸다.
  }
  return analytics;
}

String? _readConsent() {
  try {
    return web.window.localStorage.getItem('analytics_consent');
  } catch (_) {
    return null;
  }
}

Map<String, Object> _withSmoke(Map<String, Object> parameters) {
  try {
    return withSmokeMarker(parameters, web.window.location.search);
  } catch (_) {
    return parameters;
  }
}

class _WebGa4Transport implements Ga4Transport {
  @override
  void load(String measurementId) {
    final id = jsonEncode(measurementId);
    // gtag 는 배열이 아니라 arguments 객체를 dataLayer 에 넣어야 한다.
    final init = web.document.createElement('script') as web.HTMLScriptElement
      ..text =
          'window.dataLayer=window.dataLayer||[];'
          'function gtag(){dataLayer.push(arguments);}'
          "gtag('js', new Date());"
          "gtag('config', $id, "
          "{send_page_view: false, page_location: location.origin + '/'});";
    web.document.head!.append(init);

    final loader = web.document.createElement('script') as web.HTMLScriptElement
      ..async = true
      ..src =
          'https://www.googletagmanager.com/gtag/js?id=${Uri.encodeComponent(measurementId)}';
    web.document.head!.append(loader);
  }

  @override
  void send(String name, Map<String, Object> parameters) {
    globalContext.callMethodVarArgs<JSAny?>('gtag'.toJS, [
      'event'.toJS,
      name.toJS,
      _withSmoke(parameters).jsify(),
    ]);
  }
}
