import 'package:shared_preferences/shared_preferences.dart';

import '../core/planner_calendar.dart';
import '../core/school.dart';

abstract interface class PlannerStore {
  Future<School?> loadSchool();

  Future<void> saveSchool(School school);

  Future<ClosureOverrides> loadOverrides(String schoolCode);

  Future<void> saveOverrides(String schoolCode, ClosureOverrides overrides);
}

class SharedPreferencesPlannerStore implements PlannerStore {
  SharedPreferencesPlannerStore(this.prefs);

  final SharedPreferences prefs;

  @override
  Future<School?> loadSchool() async => null;

  @override
  Future<void> saveSchool(School school) async {}

  @override
  Future<ClosureOverrides> loadOverrides(String schoolCode) async =>
      const ClosureOverrides();

  @override
  Future<void> saveOverrides(
    String schoolCode,
    ClosureOverrides overrides,
  ) async {}
}

class InMemoryPlannerStore implements PlannerStore {
  InMemoryPlannerStore();

  @override
  Future<School?> loadSchool() async => null;

  @override
  Future<void> saveSchool(School school) async {}

  @override
  Future<ClosureOverrides> loadOverrides(String schoolCode) async =>
      const ClosureOverrides();

  @override
  Future<void> saveOverrides(
    String schoolCode,
    ClosureOverrides overrides,
  ) async {}
}
