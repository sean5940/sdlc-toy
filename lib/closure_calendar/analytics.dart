const String libraryToggleEvent = 'library_toggle';
const String pricingViewEvent = 'pricing_view';
const String alertMonthlyPlan = 'alert_monthly';

abstract interface class ClosureAnalytics {
  void logEvent(String name, Map<String, Object> parameters);
}

class NoopClosureAnalytics implements ClosureAnalytics {
  const NoopClosureAnalytics();

  @override
  void logEvent(String name, Map<String, Object> parameters) {}
}
