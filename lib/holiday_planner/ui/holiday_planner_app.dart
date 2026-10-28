import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../api/planner_api.dart';
import '../core/calendar_date.dart';
import '../storage/planner_store.dart';
import 'planner_api_scope.dart';
import 'planner_home_page.dart';

class HolidayPlannerApp extends StatelessWidget {
  const HolidayPlannerApp({
    super.key,
    required this.api,
    required this.store,
    required this.analytics,
    this.today,
    this.initialSchoolCode,
  });

  final PlannerApi api;
  final PlannerStore store;
  final PlannerAnalytics analytics;
  final CalendarDate? today;
  final String? initialSchoolCode;

  @override
  Widget build(BuildContext context) => PlannerApiScope(
    api: api,
    child: MaterialApp(
      title: '가족 연휴 계산기',
      home: PlannerHomePage(
        api: api,
        store: store,
        analytics: analytics,
        today: today,
        initialSchoolCode: initialSchoolCode,
      ),
    ),
  );
}
