---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-2
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-2.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-2 맥락: 날짜 종류 분류 순수 함수와 안내 페이지 문구

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 task 가 따르는 TC 원문의 사본이다. 규칙과 시그니처는 `context/TASK-0a.md` 에 ADR-0007 원문으로 있다. 이 task 가 따르는 절은 그 파일 1절의 부연 4·5·6·7·8·14 와 2절의 `plannerCalendar.ts`·`scheduleClassifier.ts`·`breakPlanner.ts`·`calendarDate.ts`·`validation.ts`·`guideData.ts` 블록이다.

- 원본 1: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`
- 원본 2: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`
- 시험 자료 A~D 의 값: `context/TASK-0d.md` 1절(테스트 계획 공통 준비 원문)

## 1. 단위 시험이 확인할 6절 예 (ADR-0007 6절 원문 발췌)

```text
  export function classifySchedule(input: { today: IsoDate; calendar: PlannerCalendar; level: SchoolLevel }): ScheduleView
  // 2절 부연 4·6·7. 예(시험 자료 A, level elementary, today '2027-05-01'):
  //   kinds 05-01 holiday, 02 holiday, 03 closure, 04 partial_grade, 05 holiday, 06 workday, 07 workday, 08 holiday, 09 holiday
  //   closureDates ['2027-05-03'], partialDates ['2027-05-04'], dataLoadDate '2027-04-28'
  export function closureLines(view: ScheduleView): string[]     // 2절 부연 7. 예 ['2027-05-03 재량휴업일']
  export function partialLines(view: ScheduleView): string[]     // 예 ['2027-05-04 학년 체험학습 휴업(1·2학년)']
  export function guideLines(data: GuideSchool, builtOn: IsoDate): GuideLines
  // 예(시험 자료 A, builtOn '2027-05-01'): closures ['2027-05-03 재량휴업일'],
  //   partials ['2027-05-04 학년 체험학습 휴업(1·2학년)'], breaks ['2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요'],
  //   dataDate '2027-04-28'
  // loadGuideData: api 출처에서 scheduleRows 가 있는 학교가 0 이면 Error('guide build: server has no scheduleRows')
```

## 2. TC 원문

### TC-toy-venture-go-r3-029 학교별 안내 페이지 문구를 빌드 없이 만든다
verifies: AC-toy-venture-go-r3-013, AC-toy-venture-go-r3-014; oracle: widget

- 게이트: CIC-0009, `test/acceptance/r3/guideLines.test.ts`
- 전제: `builtOn = '2027-05-01'`, `guideSchool = { school, calendar: calA }`, `guideD = { school, calendar: calD }`.
- 동작: `guideLines(guideSchool, builtOn)`, `guideLines(guideD, builtOn)` 를 부른다. `scheduleRows` 를 담은 fixture 파일을 임시로 써서 `createFixtureGuideDataSource(<임시 파일>)` 의 `load(builtOn)` 을 부른다.
- 관측 결과: `guideSchool` 결과가 정확히 `{ closures: ['2027-05-03 재량휴업일'], partials: ['2027-05-04 학년 체험학습 휴업(1·2학년)'], breaks: ['2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요'], dataDate: '2027-04-28' }` 다. `guideD` 결과의 `dataDate` 가 `null` 이고 나머지 세 목록은 `guideSchool` 과 같다. fixture 소스가 돌려준 학교의 `calendar.scheduleRows` 길이가 9 다. 이 TC 는 하네스가 셀 수 있는 vitest 층에서 TC-013·014 의 핵심을 다시 본다(N절).
