import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../core/planner_calendar.dart';
import '../core/school.dart';

abstract interface class PlannerStore {
  Future<School?> loadSchool();

  Future<void> saveSchool(School school);

  Future<ClosureOverrides> loadOverrides(String schoolCode);

  Future<void> saveOverrides(String schoolCode, ClosureOverrides overrides);
}

const _schoolKey = 'holiday_planner.school';
String _overridesKey(String schoolCode) =>
    'holiday_planner.overrides.$schoolCode';

class SharedPreferencesPlannerStore implements PlannerStore {
  SharedPreferencesPlannerStore(this.prefs);

  final SharedPreferences prefs;

  /// 저장된 문자열이 없거나 깨졌으면 null. 브라우저 저장소는 사용자가 고칠 수 있다.
  T? _read<T>(String key, T Function(Map<String, Object?> json) parse) {
    try {
      final raw = prefs.getString(key);
      if (raw == null) {
        return null;
      }
      return parse(jsonDecode(raw) as Map<String, Object?>);
    } on FormatException {
      return null;
    } on TypeError {
      return null;
    }
  }

  @override
  Future<School?> loadSchool() async => _read(_schoolKey, School.fromJson);

  @override
  Future<void> saveSchool(School school) async {
    await prefs.setString(_schoolKey, jsonEncode(school.toJson()));
  }

  @override
  Future<ClosureOverrides> loadOverrides(String schoolCode) async =>
      _read(_overridesKey(schoolCode), ClosureOverrides.fromJson) ??
      const ClosureOverrides();

  @override
  Future<void> saveOverrides(
    String schoolCode,
    ClosureOverrides overrides,
  ) async {
    await prefs.setString(
      _overridesKey(schoolCode),
      jsonEncode(overrides.toJson()),
    );
  }
}

class InMemoryPlannerStore implements PlannerStore {
  InMemoryPlannerStore();

  School? _school;
  final Map<String, ClosureOverrides> _overrides = {};

  @override
  Future<School?> loadSchool() async => _school;

  @override
  Future<void> saveSchool(School school) async {
    _school = school;
  }

  @override
  Future<ClosureOverrides> loadOverrides(String schoolCode) async =>
      _overrides[schoolCode] ?? const ClosureOverrides();

  @override
  Future<void> saveOverrides(
    String schoolCode,
    ClosureOverrides overrides,
  ) async {
    _overrides[schoolCode] = overrides;
  }
}
