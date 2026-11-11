import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';

void main() {
  const emptyRow = ScheduleRow(
    date: CalendarDate(2027, 5, 1),
    category: null,
    eventName: null,
    grades: [null, null, null, null, null, null],
    loadedAt: '20270420090000',
  );

  Map<String, Object?> rowJson({Object? date = '2027-05-04', Object? grades}) =>
      {
        'date': date,
        'category': '휴업일',
        'eventName': '학년 체험학습 휴업',
        'grades': grades ?? ['Y', 'Y', 'N', 'N', 'N', 'N'],
        'loadedAt': '20270428101500',
      };

  test('분류·행사명·학년 칸이 비어 있는 행을 JSON 으로 내면 다섯 키가 모두 남고 빈 칸은 null 이다', () {
    expect(emptyRow.toJson(), {
      'date': '2027-05-01',
      'category': null,
      'eventName': null,
      'grades': [null, null, null, null, null, null],
      'loadedAt': '20270420090000',
    });
  });

  test('빈 칸이 있는 행을 JSON 으로 냈다가 다시 읽으면 빈 칸이 null 인 채로 같은 행이 된다', () {
    final restored = ScheduleRow.fromJson(emptyRow.toJson());

    expect(restored.toJson(), emptyRow.toJson());
    expect(restored.date, const CalendarDate(2027, 5, 1));
  });

  test('분류·행사명·적재 시각 키가 없는 JSON 을 읽으면 그 세 칸이 null 이다', () {
    final row = ScheduleRow.fromJson({
      'date': '2027-05-01',
      'grades': <Object?>[],
    });

    expect(row.category, isNull);
    expect(row.eventName, isNull);
    expect(row.loadedAt, isNull);
  });

  test('학년 칸이 여섯 개가 아니어도 길이를 따지지 않고 읽는다', () {
    final row = ScheduleRow.fromJson(rowJson(grades: ['Y', null]));

    expect(row.grades, ['Y', null]);
  });

  test('날짜가 YYYY-MM-DD 꼴이 아니면 읽을 때 FormatException 이 난다', () {
    expect(
      () => ScheduleRow.fromJson(rowJson(date: '2027/05/04')),
      throwsFormatException,
    );
  });

  test('학년 칸 항목이 문자열도 null 도 아니면 읽을 때 FormatException 이 난다', () {
    expect(
      () => ScheduleRow.fromJson(rowJson(grades: ['Y', 1])),
      throwsFormatException,
    );
  });

  test('학사일정 행이 있는 달력을 JSON 으로 내면 scheduleRows 가 넣은 순서대로 나온다', () {
    const later = ScheduleRow(
      date: CalendarDate(2027, 5, 4),
      category: '휴업일',
      eventName: '학년 체험학습 휴업',
      grades: ['Y', 'Y', 'N', 'N', 'N', 'N'],
      loadedAt: '20270428101500',
    );
    const calendar = PlannerCalendar(
      scheduleEnd: null,
      schoolClosures: {},
      holidays: {},
      scheduleRows: [later, emptyRow],
    );

    expect(calendar.toJson()['scheduleRows'], [
      later.toJson(),
      emptyRow.toJson(),
    ]);
  });

  test('빈 칸이 있는 행을 담은 달력을 JSON 으로 냈다가 다시 읽으면 그 행이 순서대로 남는다', () {
    const later = ScheduleRow(
      date: CalendarDate(2027, 5, 4),
      category: '휴업일',
      eventName: '학년 체험학습 휴업',
      grades: ['Y', 'Y', 'N', 'N', 'N', 'N'],
      loadedAt: '20270428101500',
    );
    const calendar = PlannerCalendar(
      scheduleEnd: null,
      schoolClosures: {},
      holidays: {},
      scheduleRows: [emptyRow, later],
    );

    final restored = PlannerCalendar.fromJson(calendar.toJson());

    expect(restored.scheduleRows.map((r) => r.toJson()), [
      emptyRow.toJson(),
      later.toJson(),
    ]);
  });

  test('scheduleRows 키가 없거나 null 인 JSON 으로 달력을 읽으면 학사일정 행이 빈 목록이다', () {
    final withoutKey = PlannerCalendar.fromJson({
      'scheduleEnd': null,
      'schoolClosures': <Object?>[],
      'holidays': <Object?>[],
    });
    final withNull = PlannerCalendar.fromJson({
      'scheduleEnd': null,
      'schoolClosures': <Object?>[],
      'holidays': <Object?>[],
      'scheduleRows': null,
    });

    expect(withoutKey.scheduleRows, isEmpty);
    expect(withNull.scheduleRows, isEmpty);
  });
}
