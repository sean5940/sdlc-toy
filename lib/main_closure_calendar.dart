import 'package:flutter/material.dart';

import 'closure_calendar/closure_calendar_app.dart';
import 'closure_calendar/ga4_analytics.dart';

void main() {
  runApp(ClosureCalendarApp(analytics: createGa4Analytics()));
}
