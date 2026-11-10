import 'package:flutter/material.dart';

import 'analytics.dart';
import 'closure_calendar_page.dart';

class ClosureCalendarApp extends StatelessWidget {
  const ClosureCalendarApp({super.key, required this.analytics, this.today});

  final ClosureAnalytics analytics;
  final DateTime? today;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '금천구 구립도서관 휴관일 달력',
      home: ClosureCalendarPage(analytics: analytics, today: today),
    );
  }
}
