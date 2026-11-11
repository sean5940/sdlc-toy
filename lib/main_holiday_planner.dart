import 'package:flutter/material.dart';
import 'package:flutter/semantics.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:web/web.dart' as web;

import 'holiday_planner/analytics/ga4_planner_analytics.dart';
import 'holiday_planner/api/planner_api.dart';
import 'holiday_planner/storage/planner_store.dart';
import 'holiday_planner/ui/holiday_planner_app.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  SemanticsBinding.instance.ensureSemantics();
  final prefs = await SharedPreferences.getInstance();
  final schoolParam = Uri.base.queryParameters['school'];
  final school = (schoolParam == null || schoolParam.isEmpty)
      ? null
      : schoolParam;
  if (school != null) {
    web.window.history.replaceState(null, '', '/');
  }
  runApp(
    HolidayPlannerApp(
      api: HttpPlannerApi(
        client: http.Client(),
        baseUri: Uri.base.resolve('/'),
      ),
      store: SharedPreferencesPlannerStore(prefs),
      analytics: createGa4PlannerAnalytics(
        measurementId: const String.fromEnvironment('GA4_MEASUREMENT_ID'),
      ),
      initialSchoolCode: school,
    ),
  );
}
