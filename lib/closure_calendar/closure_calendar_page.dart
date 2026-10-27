import 'package:flutter/material.dart';
// ignore: unused_import
import 'package:url_launcher/link.dart';

import 'analytics.dart';
import 'library.dart';

class ClosureCalendarPage extends StatefulWidget {
  const ClosureCalendarPage({
    super.key,
    required this.analytics,
    this.today,
    this.libraries = geumcheonLibraries,
  });

  final ClosureAnalytics analytics;

  /// null 이면 initState 의 DateTime.now()
  final DateTime? today;
  final List<Library> libraries;

  @override
  State<ClosureCalendarPage> createState() => _ClosureCalendarPageState();
}

class _ClosureCalendarPageState extends State<ClosureCalendarPage> {
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}
