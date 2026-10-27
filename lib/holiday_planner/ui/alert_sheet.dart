import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../api/planner_api.dart';

class AlertSheet extends StatefulWidget {
  const AlertSheet({super.key, required this.api, required this.analytics});

  final PlannerApi api;
  final PlannerAnalytics analytics;

  @override
  State<AlertSheet> createState() => _AlertSheetState();
}

class _AlertSheetState extends State<AlertSheet> {
  @override
  Widget build(BuildContext context) => const SizedBox();
}
