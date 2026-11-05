import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';

// scheduleRows 를 JSON 에 싣는 task 가 이 파일을 지운다.
void main() {
  const keysOfLastIteration = ['scheduleEnd', 'schoolClosures', 'holidays'];

  test('학사일정 행 없이 만든 달력을 JSON 으로 내면 지난 반복의 키 셋만 나온다', () {
    const calendar = PlannerCalendar(
      scheduleEnd: null,
      schoolClosures: {},
      holidays: {},
    );
    expect(calendar.toJson().keys, keysOfLastIteration);
  });

  test('학사일정 행을 넣어 만든 달력을 JSON 으로 내도 지난 반복의 키 셋만 나온다', () {
    const calendar = PlannerCalendar(
      scheduleEnd: null,
      schoolClosures: {},
      holidays: {},
      scheduleRows: [
        ScheduleRow(
          date: CalendarDate(2027, 5, 3),
          category: '휴업일',
          eventName: '재량휴업일',
          grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
          loadedAt: '20270428000000',
        ),
      ],
    );
    expect(calendar.toJson().keys, keysOfLastIteration);
  });
}
