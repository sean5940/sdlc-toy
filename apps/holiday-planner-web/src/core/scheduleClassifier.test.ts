import { describe, expect, it } from 'vitest';
import type { PlannerCalendar, ScheduleRow } from './plannerCalendar';
import {
  classifySchedule,
  closureLines,
  dataDateText,
  dataLoadDateParam,
  gradeCount,
  isPartialGradeRow,
  kindOf,
  partialLines,
  planInputOf,
  stripLabel,
} from './scheduleClassifier';
import type { DateKind, DayInfo } from './scheduleClassifier';

// 시험 자료는 context/TASK-0d.md 1절의 값을 그대로 다시 썼다. 2027-05-01 은 토요일이다.
const today = '2027-05-01';

function blank(date: string, loadedAt: string | null = '20270420090000'): ScheduleRow {
  return { date, category: null, eventName: null, grades: [null, null, null, null, null, null], loadedAt };
}

function rest(date: string, eventName: string | null, grades: (string | null)[], category = '휴업일'): ScheduleRow {
  return { date, category, eventName, grades, loadedAt: '20270420090000' };
}

const allYes = ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'];

const rowsA: ScheduleRow[] = [
  blank('2027-05-01'),
  blank('2027-05-02'),
  rest('2027-05-03', '재량휴업일', allYes),
  { ...rest('2027-05-04', '학년 체험학습 휴업', ['Y', 'Y', 'N', 'N', 'N', 'N']), loadedAt: '20270428101500' },
  blank('2027-05-05'),
  rest('2027-05-06', '학교 행사', allYes, '기타구분'),
  blank('2027-05-07'),
  blank('2027-05-08'),
  blank('2027-05-09'),
];

// schoolClosures 가 05-04 를 담아도 분류는 scheduleRows 로 정해야 한다.
const calA: PlannerCalendar = {
  scheduleEnd: '2027-05-09',
  schoolClosures: ['2027-05-03', '2027-05-04'],
  holidays: ['2027-05-05'],
  scheduleRows: rowsA,
};

function calWithRows(scheduleRows: ScheduleRow[], scheduleEnd = '2027-05-09'): PlannerCalendar {
  return { scheduleEnd, schoolClosures: [], holidays: [], scheduleRows };
}

function classify(calendar: PlannerCalendar, level: 'elementary' | 'middle' | 'high' = 'elementary') {
  return classifySchedule({ today, calendar, level });
}

function dayOf(calendar: PlannerCalendar, date: string, level: 'elementary' | 'middle' | 'high' = 'elementary'): DayInfo {
  const day = classify(calendar, level).days.find((d) => d.date === date);
  if (day === undefined) throw new Error(`${date} 가 계산 기간에 없다`);
  return day;
}

describe('학년 칸', () => {
  it('초등학교는 학년 칸이 여섯이고 중학교와 고등학교는 셋이다', () => {
    expect([gradeCount('elementary'), gradeCount('middle'), gradeCount('high')]).toEqual([6, 3, 3]);
  });

  it('학년 칸에 Y 와 N 이 함께 있는 행만 일부 학년 행이다', () => {
    expect(isPartialGradeRow(rest('2027-05-04', null, ['Y', 'N', null, null, null, null]), 'elementary')).toBe(true);
    expect(isPartialGradeRow(rest('2027-05-04', null, ['Y', '*', null, '', null, null]), 'elementary')).toBe(false);
  });
});

describe('classifySchedule 의 날짜 종류', () => {
  it('시험 자료 A 를 초등학교로 분류하면 아홉 날의 종류와 closureDates·partialDates·자료 날짜가 정해진다', () => {
    const view = classify(calA);
    const expected: DateKind[] = [
      'holiday',
      'holiday',
      'closure',
      'partial_grade',
      'holiday',
      'workday',
      'workday',
      'holiday',
      'holiday',
    ];
    expect(view.days.map((d) => d.kind)).toEqual(expected);
    expect(view.closureDates).toEqual(['2027-05-03']);
    expect(view.partialDates).toEqual(['2027-05-04']);
    expect(view.dataLoadDate).toBe('2027-04-28');
    expect(view.period).toEqual({ start: '2027-05-01', end: '2027-05-09' });
  });

  it('closure 날은 행사 이름이 채워지고 partial_grade 날은 행사 이름과 해당 학년이 채워진다', () => {
    const view = classify(calA);
    expect(view.days.map((d) => [d.eventName, d.grades])).toEqual([
      ['', []],
      ['', []],
      ['재량휴업일', []],
      ['학년 체험학습 휴업', [1, 2]],
      ['', []],
      ['', []],
      ['', []],
      ['', []],
      ['', []],
    ]);
  });

  it('자료 B 처럼 05-04 가 공휴일 구분에 모든 학년 Y 이면 closure 가 된다', () => {
    const rowsB = rowsA.map((r) => (r.date === '2027-05-04' ? { ...r, category: '공휴일', grades: allYes } : r));
    expect(dayOf({ ...calA, scheduleRows: rowsB }, '2027-05-04').kind).toBe('closure');
  });

  it('학년 칸이 모두 N 이거나 모두 비었거나 * 인 쉬는 날 행은 closure 이다', () => {
    const grades = [
      ['N', 'N', 'N', 'N', 'N', 'N'],
      [null, null, null, null, null, null],
      ['*', '*', '*', '*', '*', '*'],
    ];
    const rows = grades.map((g, i) => rest(`2027-05-0${i + 3}`, '휴업', g));
    expect(classify(calWithRows(rows)).closureDates).toEqual(['2027-05-03', '2027-05-04', '2027-05-05']);
  });

  it('쉬는 날 값이 아닌 구분(해당없음·기타구분·null)의 행은 workday 이다', () => {
    const rows = [
      rest('2027-05-03', '가', allYes, '해당없음'),
      rest('2027-05-04', '나', allYes, '기타구분'),
      { ...rest('2027-05-06', '다', allYes), category: null },
    ];
    const view = classify(calWithRows(rows));
    expect(['2027-05-03', '2027-05-04', '2027-05-06'].map((d) => kindOf(view, d))).toEqual(['workday', 'workday', 'workday']);
  });

  it('같은 날짜에 일부 학년 행과 전체 행이 함께 있으면 closure 이고 이름은 전체 행 것만 잇는다', () => {
    const rows = [
      rest('2027-05-04', '체험학습', ['Y', 'N', 'N', 'N', 'N', 'N']),
      rest('2027-05-04', '재량휴업일', allYes),
      rest('2027-05-04', '개교기념일', allYes),
    ];
    expect(dayOf(calWithRows(rows), '2027-05-04')).toEqual({
      date: '2027-05-04',
      kind: 'closure',
      eventName: '재량휴업일, 개교기념일',
      grades: [],
    });
  });

  it('같은 날짜의 일부 학년 행이 여럿이면 이름을 겹치지 않게 쉼표로 잇고 학년은 합집합 오름차순이다', () => {
    const rows = [
      rest('2027-05-04', '체험학습', ['N', 'N', 'Y', 'N', 'N', 'N']),
      rest('2027-05-04', '체험학습', ['Y', 'N', 'N', 'N', 'N', 'N']),
      rest('2027-05-04', null, ['N', 'N', 'N', 'Y', 'N', 'N']),
      rest('2027-05-04', '견학', ['N', 'Y', 'N', 'N', 'N', 'N']),
    ];
    expect(dayOf(calWithRows(rows), '2027-05-04')).toEqual({
      date: '2027-05-04',
      kind: 'partial_grade',
      eventName: '체험학습, 견학',
      grades: [1, 2, 3, 4],
    });
  });

  it('쉬는 날 행이 있어도 주말이거나 holidays 에 있는 날은 holiday 이다', () => {
    const rows = [rest('2027-05-02', '일요일 휴업', allYes), rest('2027-05-04', '공휴일과 겹친 휴업', allYes)];
    const calendar = { ...calWithRows(rows), holidays: ['2027-05-04'] };
    expect([dayOf(calendar, '2027-05-02').kind, dayOf(calendar, '2027-05-04').kind]).toEqual(['holiday', 'holiday']);
  });

  it('중학교는 학년 칸 앞 세 개만 보므로 4~6학년 칸의 N 은 일부 학년으로 세지 않는다', () => {
    const calendar = calWithRows([rest('2027-05-04', '휴업', ['Y', 'Y', 'Y', 'N', 'N', 'N'])]);
    expect([dayOf(calendar, '2027-05-04', 'elementary').kind, dayOf(calendar, '2027-05-04', 'middle').kind]).toEqual([
      'partial_grade',
      'closure',
    ]);
  });

  it('scheduleRows 칸이 없는 옛 응답은 schoolClosures 의 날이 행사 이름 빈 closure 이고 자료 날짜는 null 이다', () => {
    const old: PlannerCalendar = {
      scheduleEnd: '2027-05-09',
      schoolClosures: ['2027-05-03', '2027-05-04', '2027-05-08'],
      holidays: ['2027-05-05'],
    };
    const view = classify(old);
    expect(view.days.map((d) => d.kind)).toEqual([
      'holiday',
      'holiday',
      'closure',
      'closure',
      'holiday',
      'workday',
      'workday',
      'holiday',
      'holiday',
    ]);
    expect(view.days[2]).toEqual({ date: '2027-05-03', kind: 'closure', eventName: '', grades: [] });
    expect(view.dataLoadDate).toBeNull();
  });

  it('scheduleEnd 가 null 이거나 오늘보다 앞서면 period 가 null 이고 날짜 목록이 비며 자료 날짜는 행에서 정한다', () => {
    const noEnd = classify({ ...calA, scheduleEnd: null });
    const past = classify({ ...calA, scheduleEnd: '2027-04-30' });
    const empty = { period: null, days: [], closureDates: [], partialDates: [], dataLoadDate: '2027-04-28' };
    expect([noEnd, past]).toEqual([empty, empty]);
  });

  it('loadedAt 은 앞 여덟 자리가 날짜로 읽히는 값만 후보로 하고 가장 늦은 날을 고른다', () => {
    const loaded = (values: (string | null)[]) =>
      classify({ ...calA, scheduleEnd: null, scheduleRows: values.map((v, i) => blank(`2027-05-0${i + 1}`, v)) });
    const mixed = loaded([null, 'abc', '20271301000000', '2027042', '20270428101500', '20270420090000']);
    expect(mixed.dataLoadDate).toBe('2027-04-28');
    expect(loaded([null, 'abc', '20271301000000']).dataLoadDate).toBeNull();
  });
});

describe('kindOf·planInputOf', () => {
  it('kindOf 는 계산 기간 밖 날짜에 null 을 돌려준다', () => {
    const view = classify(calA);
    expect([kindOf(view, '2027-05-03'), kindOf(view, '2027-04-30'), kindOf(view, '2027-05-10')]).toEqual([
      'closure',
      null,
      null,
    ]);
  });

  it('planInputOf 는 closure 날만 schoolClosures 에 넣고 partial_grade 는 넣지 않는다', () => {
    expect(planInputOf(classify(calA), calA, today)).toEqual({
      today,
      scheduleEnd: '2027-05-09',
      holidays: ['2027-05-05'],
      schoolClosures: ['2027-05-03'],
    });
  });
});

describe('목록 줄', () => {
  it('시험 자료 A 의 휴업일 줄에는 행사 이름이 붙는다', () => {
    expect(closureLines(classify(calA))).toEqual(['2027-05-03 재량휴업일']);
  });

  it('일부 학년 줄은 묶지 않고 날마다 한 줄이다', () => {
    const calendar = calWithRows(
      [
        rest('2027-07-19', '체험학습', ['Y', 'Y', 'N', 'N', 'N', 'N']),
        rest('2027-07-20', '체험학습', ['Y', 'Y', 'N', 'N', 'N', 'N']),
      ],
      '2027-07-21',
    );
    const view = classifySchedule({ today: '2027-07-19', calendar, level: 'elementary' });
    expect(partialLines(view)).toEqual(['2027-07-19 체험학습(1·2학년)', '2027-07-20 체험학습(1·2학년)']);
  });

  it('행사 이름이 같고 사이 날이 모두 holiday 이면 방학 묶음 한 줄이다', () => {
    const weekdays = ['19', '20', '21', '22', '23', '26', '27', '28', '29', '30'];
    const rows = weekdays.map((d) => rest(`2027-07-${d}`, '여름방학', allYes));
    const view = classifySchedule({ today: '2027-07-19', calendar: calWithRows(rows, '2027-07-30'), level: 'elementary' });
    expect(closureLines(view)).toEqual(['2027-07-19 ~ 2027-07-30 여름방학']);
  });

  it('행사 이름이 다르거나 사이에 수업일이 끼면 묶지 않는다', () => {
    const rows = [
      rest('2027-07-19', '여름방학', allYes),
      rest('2027-07-21', '여름방학', allYes),
      rest('2027-07-22', '개교기념일', allYes),
      rest('2027-07-23', '재량휴업일', allYes),
    ];
    const view = classifySchedule({ today: '2027-07-19', calendar: calWithRows(rows, '2027-07-23'), level: 'elementary' });
    expect(closureLines(view)).toEqual([
      '2027-07-19 여름방학',
      '2027-07-21 여름방학',
      '2027-07-22 개교기념일',
      '2027-07-23 재량휴업일',
    ]);
  });

  it('행사 이름이 빈 옛 응답 줄은 날짜만 쓴다', () => {
    const old: PlannerCalendar = {
      scheduleEnd: '2027-07-23',
      schoolClosures: ['2027-07-19', '2027-07-20', '2027-07-21', '2027-07-22', '2027-07-23'],
      holidays: [],
    };
    const view = classifySchedule({ today: '2027-07-19', calendar: old, level: 'elementary' });
    expect(closureLines(view)).toEqual(['2027-07-19 ~ 2027-07-23']);
  });
});

describe('자료 날짜 글자와 띠 글자', () => {
  it('dataDateText 는 자료 날짜가 있으면 기준일을, null 이면 확인하지 못했다는 말을 돌려준다', () => {
    expect([dataDateText('2027-04-28'), dataDateText(null)]).toEqual([
      'NEIS 자료 2027-04-28 기준',
      '자료 날짜를 확인하지 못했어요',
    ]);
  });

  it('dataLoadDateParam 은 자료 날짜가 있으면 그 날짜를, null 이면 unknown 을 돌려준다', () => {
    expect([dataLoadDateParam('2027-04-28'), dataLoadDateParam(null)]).toEqual(['2027-04-28', 'unknown']);
  });

  it('stripLabel 은 주말·공휴일·휴업·일부 학년·수업을 돌려주며 공휴일이 주말이어도 공휴일이다', () => {
    const day = (date: string, kind: DateKind): DayInfo => ({ date, kind, eventName: '', grades: [] });
    const holidays = ['2027-05-05', '2027-05-08'];
    expect([
      stripLabel(day('2027-05-01', 'holiday'), holidays),
      stripLabel(day('2027-05-05', 'holiday'), holidays),
      stripLabel(day('2027-05-08', 'holiday'), holidays),
      stripLabel(day('2027-05-03', 'closure'), holidays),
      stripLabel(day('2027-05-04', 'partial_grade'), holidays),
      stripLabel(day('2027-05-06', 'workday'), holidays),
    ]).toEqual(['주말', '공휴일', '공휴일', '휴업', '일부 학년', '수업']);
  });
});
