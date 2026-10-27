import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../core/calendar_date.dart';
import '../core/planner_calendar.dart';
import '../core/school.dart';
import '../storage/planner_store.dart';

class PlanResultPage extends StatefulWidget {
  const PlanResultPage({
    super.key,
    required this.school,
    required this.leaveDays,
    required this.today,
    required this.calendar,
    required this.store,
    required this.analytics,
  });

  final School school;
  final int leaveDays;
  final CalendarDate today;
  final PlannerCalendar calendar;
  final PlannerStore store;
  final PlannerAnalytics analytics;

  @override
  State<PlanResultPage> createState() => _PlanResultPageState();
}

class _PlanResultPageState extends State<PlanResultPage> {
  @override
  Widget build(BuildContext context) => const SizedBox();
}
