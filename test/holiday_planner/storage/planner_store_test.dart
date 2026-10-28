import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';
import 'package:sdlc_toy/holiday_planner/storage/planner_store.dart';
import 'package:shared_preferences/shared_preferences.dart';

const School _school = School(
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: SchoolLevel.elementary,
);

final ClosureOverrides _overrides = ClosureOverrides(
  added: {const CalendarDate(2027, 5, 3)},
  removed: {const CalendarDate(2027, 5, 4)},
);

Future<PlannerStore> _sharedPreferencesStore() async {
  SharedPreferences.setMockInitialValues({});
  return SharedPreferencesPlannerStore(await SharedPreferences.getInstance());
}

Future<PlannerStore> _inMemoryStore() async => InMemoryPlannerStore();

void main() {
  final factories = <String, Future<PlannerStore> Function()>{
    'SharedPreferencesPlannerStore': _sharedPreferencesStore,
    'InMemoryPlannerStore': _inMemoryStore,
  };

  for (final entry in factories.entries) {
    group(entry.key, () {
      test('아무것도 저장하지 않으면 불러온 학교가 null 이다', () async {
        final store = await entry.value();

        expect(await store.loadSchool(), isNull);
      });

      test('학교를 저장하면 같은 학교가 다시 불러와진다', () async {
        final store = await entry.value();

        await store.saveSchool(_school);
        final loaded = await store.loadSchool();

        expect(loaded?.schoolCode, _school.schoolCode);
        expect(loaded?.officeCode, _school.officeCode);
        expect(loaded?.officeName, _school.officeName);
        expect(loaded?.name, _school.name);
        expect(loaded?.level, _school.level);
      });

      test('보정을 저장하면 그 학교의 추가·제외 날짜가 다시 불러와진다', () async {
        final store = await entry.value();

        await store.saveOverrides('7010001', _overrides);
        final loaded = await store.loadOverrides('7010001');

        expect(loaded.added, _overrides.added);
        expect(loaded.removed, _overrides.removed);
      });

      test('보정을 저장한 적 없는 학교의 추가·제외 날짜는 비어 있다', () async {
        final store = await entry.value();

        final loaded = await store.loadOverrides('9999999');

        expect(loaded.added, isEmpty);
        expect(loaded.removed, isEmpty);
      });

      test('한 학교의 보정을 저장해도 다른 학교의 보정은 비어 있다', () async {
        final store = await entry.value();

        await store.saveOverrides('7010001', _overrides);
        final other = await store.loadOverrides('7010002');

        expect(other.added, isEmpty);
        expect(other.removed, isEmpty);
      });
    });
  }

  group('SharedPreferencesPlannerStore 저장소 값', () {
    test('같은 저장소로 새 store 를 만들어도 저장한 학교와 보정이 남아 있다', () async {
      SharedPreferences.setMockInitialValues({});
      final prefs = await SharedPreferences.getInstance();
      final first = SharedPreferencesPlannerStore(prefs);
      await first.saveSchool(_school);
      await first.saveOverrides('7010001', _overrides);

      final second = SharedPreferencesPlannerStore(prefs);
      final school = await second.loadSchool();
      final overrides = await second.loadOverrides('7010001');

      expect(school?.schoolCode, '7010001');
      expect(overrides.added, _overrides.added);
      expect(overrides.removed, _overrides.removed);
    });

    test('저장된 학교 값이 깨졌으면 예외 없이 null 이다', () async {
      SharedPreferences.setMockInitialValues({
        'holiday_planner.school': 'JSON 아님',
      });
      final jsonNotObject = SharedPreferencesPlannerStore(
        await SharedPreferences.getInstance(),
      );
      SharedPreferences.setMockInitialValues({
        'holiday_planner.school': '{"schoolCode": "7010001"}',
      });
      final fieldsMissing = SharedPreferencesPlannerStore(
        await SharedPreferences.getInstance(),
      );

      expect(await jsonNotObject.loadSchool(), isNull);
      expect(await fieldsMissing.loadSchool(), isNull);
    });

    test('저장된 보정 값이 깨졌으면 예외 없이 빈 값이다', () async {
      SharedPreferences.setMockInitialValues({
        'holiday_planner.overrides.7010001': '[1, 2]',
      });
      final store = SharedPreferencesPlannerStore(
        await SharedPreferences.getInstance(),
      );

      final loaded = await store.loadOverrides('7010001');

      expect(loaded.added, isEmpty);
      expect(loaded.removed, isEmpty);
    });

    test('저장된 값이 문자열이 아니면 예외 없이 학교는 null, 보정은 빈 값이다', () async {
      SharedPreferences.setMockInitialValues({
        'holiday_planner.school': 42,
        'holiday_planner.overrides.7010001': true,
      });
      final store = SharedPreferencesPlannerStore(
        await SharedPreferences.getInstance(),
      );

      final school = await store.loadSchool();
      final loaded = await store.loadOverrides('7010001');

      expect(school, isNull);
      expect(loaded.added, isEmpty);
      expect(loaded.removed, isEmpty);
    });
  });
}
