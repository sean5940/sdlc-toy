import 'package:flutter/widgets.dart';

import '../api/planner_api.dart';

class PlannerApiScope extends InheritedWidget {
  const PlannerApiScope({super.key, required this.api, required super.child});

  final PlannerApi api;

  static PlannerApi of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<PlannerApiScope>();
    assert(scope != null, 'PlannerApiScope 가 위젯 트리 위에 없다');
    return scope!.api;
  }

  @override
  bool updateShouldNotify(PlannerApiScope oldWidget) => api != oldWidget.api;
}
