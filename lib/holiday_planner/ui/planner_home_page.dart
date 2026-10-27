import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../api/planner_api.dart';
import '../core/calendar_date.dart';
import '../storage/planner_store.dart';

class PlannerHomePage extends StatefulWidget {
  const PlannerHomePage({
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
  State<PlannerHomePage> createState() => _PlannerHomePageState();
}

class _PlannerHomePageState extends State<PlannerHomePage> {
  @override
  Widget build(BuildContext context) => const SizedBox();
}
