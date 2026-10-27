import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

import 'holiday_planner/analytics/ga4_planner_analytics.dart';
import 'holiday_planner/api/planner_api.dart';
import 'holiday_planner/storage/planner_store.dart';
import 'holiday_planner/ui/holiday_planner_app.dart';

void main() {
  runApp(
    HolidayPlannerApp(
      api: HttpPlannerApi(
        client: http.Client(),
        baseUri: Uri.base.resolve('/'),
      ),
      store: InMemoryPlannerStore(),
      analytics: createGa4PlannerAnalytics(
        measurementId: const String.fromEnvironment('GA4_MEASUREMENT_ID'),
      ),
    ),
  );
}
