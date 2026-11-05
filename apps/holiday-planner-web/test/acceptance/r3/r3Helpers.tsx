// r3 인수 시험 공통 준비. 값은 context/TASK-0d.md 1절 공통 준비에서 옮겼다.
// 지난 반복 도움 파일(test/acceptance/acceptanceHelpers.tsx)을 import 하지 않는 독립 파일이다.
import type { PlannerApi, ReportPayload } from '../../../src/api/plannerApi';
import type { IsoDate } from '../../../src/core/calendarDate';
import type { PlannerCalendar, ScheduleRow } from '../../../src/core/plannerCalendar';
import type { School } from '../../../src/core/school';

export const today: IsoDate = '2027-05-01';

export const school: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};

// 주소와 GA4 요청에 새면 안 되는 탐지 문자열이다.
export const leakStrings = ['7010001', '예시초등학교'];

export function blank(d: IsoDate, loadedAt = '20270420090000'): ScheduleRow {
  return { date: d, category: null, eventName: null, grades: [null, null, null, null, null, null], loadedAt };
}

export const rowsA: ScheduleRow[] = [
  blank('2027-05-01'),
  blank('2027-05-02'),
  {
    date: '2027-05-03',
    category: '휴업일',
    eventName: '재량휴업일',
    grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
    loadedAt: '20270420090000',
  },
  {
    date: '2027-05-04',
    category: '휴업일',
    eventName: '학년 체험학습 휴업',
    grades: ['Y', 'Y', 'N', 'N', 'N', 'N'],
    loadedAt: '20270428101500',
  },
  blank('2027-05-05'),
  {
    date: '2027-05-06',
    category: '기타구분',
    eventName: '학교 행사',
    grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
    loadedAt: '20270420090000',
  },
  blank('2027-05-07'),
  blank('2027-05-08'),
  blank('2027-05-09'),
];

// 시험 자료 A. schoolClosures 는 05-04 를 담지만 분류는 이 칸이 아니라 scheduleRows 로 정한다.
export const calA: PlannerCalendar = {
  scheduleEnd: '2027-05-09',
  schoolClosures: ['2027-05-03', '2027-05-04'],
  holidays: ['2027-05-05'],
  scheduleRows: rowsA,
};

// 시험 자료 B. 05-04 행만 공휴일로 바뀐다.
export const calB: PlannerCalendar = {
  ...calA,
  schoolClosures: ['2027-05-03'],
  scheduleRows: rowsA.map((row) =>
    row.date === '2027-05-04' ? { ...row, category: '공휴일', grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'] } : row,
  ),
};

// 시험 자료 C. 05-03·05-04 행의 구분이 비고 학교 휴업일 목록도 빈다.
export const calC: PlannerCalendar = {
  ...calA,
  schoolClosures: [],
  scheduleRows: rowsA.map((row) =>
    row.date === '2027-05-03' || row.date === '2027-05-04' ? { ...row, category: null } : row,
  ),
};

// 시험 자료 D. 모든 행의 loadedAt 이 비어 있다.
export const calD: PlannerCalendar = {
  ...calA,
  scheduleRows: rowsA.map((row) => ({ ...row, loadedAt: null })),
};

export interface FakeApiCalls {
  searchSchools: string[];
  lookupSchool: string[];
  fetchCalendar: Array<[School, string]>;
  preregister: string[][];
  submitReport: ReportPayload[];
}

export interface FakeApi extends PlannerApi {
  calls: FakeApiCalls;
}

// 메서드마다 인자를 calls 에 쌓은 뒤 partial 에 같은 이름이 있으면 그 반환을 쓴다.
// 정하지 않으면 searchSchools 는 [school], fetchCalendar 는 calA, lookupSchool 은 null, 나머지는 바로 성공한다.
export function createFakeApi(partial: Partial<PlannerApi> = {}): FakeApi {
  const calls: FakeApiCalls = {
    searchSchools: [],
    lookupSchool: [],
    fetchCalendar: [],
    preregister: [],
    submitReport: [],
  };
  return {
    calls,
    searchSchools: (q) => {
      calls.searchSchools.push(q);
      return partial.searchSchools ? partial.searchSchools(q) : Promise.resolve([school]);
    },
    lookupSchool: (code) => {
      calls.lookupSchool.push(code);
      return partial.lookupSchool ? partial.lookupSchool(code) : Promise.resolve(null);
    },
    fetchCalendar: (s, from) => {
      calls.fetchCalendar.push([s, from]);
      return partial.fetchCalendar ? partial.fetchCalendar(s, from) : Promise.resolve(calA);
    },
    preregister: (email) => {
      calls.preregister.push([email]);
      return partial.preregister ? partial.preregister(email) : Promise.resolve();
    },
    submitReport: (report: ReportPayload) => {
      calls.submitReport.push(report);
      return partial.submitReport ? partial.submitReport(report) : Promise.resolve();
    },
  };
}

// 시험 계획 본문이 부르는 이름 fakeApi 도 같은 생성 함수다. 시험마다 fakeApi() 로 새 가짜를 만든다.
export const fakeApi = createFakeApi;

export function deferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
} {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
