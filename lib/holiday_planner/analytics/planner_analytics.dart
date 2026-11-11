const String schoolSelectViewEvent = 'school_select_view';
const String planCalculatedEvent = 'plan_calculated';
const String scheduleReportClickEvent = 'schedule_report_click';
const String pricingViewEvent = 'pricing_view';
const String purchaseIntentClickEvent = 'purchase_intent_click';
const String alertSignupSubmitEvent = 'alert_signup_submit';

abstract interface class PlannerAnalytics {
  void logEvent(String name, [Map<String, Object> parameters = const {}]);
}

class NoopPlannerAnalytics implements PlannerAnalytics {
  const NoopPlannerAnalytics();

  @override
  void logEvent(String name, [Map<String, Object> parameters = const {}]) {}
}
