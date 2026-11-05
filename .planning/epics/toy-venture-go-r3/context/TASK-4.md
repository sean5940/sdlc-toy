---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-4
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-4.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-4 맥락: 오류 신고 화면

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 task 가 따르는 TC 원문의 사본이다. 규칙과 시그니처는 `context/TASK-0a.md` 에 ADR-0007 원문으로 있다. 이 task 가 따르는 절은 그 파일 1절의 부연 9·10·12 와 2절의 `validation.ts`·`plannerApi.ts`·`calendarDate.ts`·`screens.tsx`(`ReportScreen`·`ReportCalendar`) 블록이다. 화면 문구·요소·Key·키보드 동작은 brief 5.4 원문(UX-toy-venture-go-r3-04)과 UXDR-0005 부연 4(brief 5.8)다.

- 원본 1: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`
- 원본 2: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`
- 원본 3: Product `epics/toy-venture-go-r3/ux/screens/UX-toy-venture-go-r3-04.md`, git_blob `56001d1fda4d6fd2a40b4db00a842e71a760c4ce`(brief 5.4 에 원문. N절 둘째·셋째 줄은 아래)
- 시험 자료 A·B 와 `openReport`·`submitDated`·`dateButton` 의 값: `context/TASK-0d.md` 1절(테스트 계획 공통 준비 원문)

## 1. UX-toy-venture-go-r3-04 N절 (원문 발췌)

- 너비 375px 에서 달력은 7열 균등 분할이라 칸이 폭을 따라 줄고 「고른 날짜」 줄은 줄바꿈된다(AC-toy-venture-go-r3-027).
- 계산 기간이 여러 달이면 첫 화면은 고른 날의 달, 없으면 계산 기간 첫 달을 보인다.

## 2. TC 원문

### TC-toy-venture-go-r3-001 시험 자료 A 의 날짜 종류가 규칙대로 정해진다
verifies: AC-toy-venture-go-r3-001; oracle: widget

- 게이트: CIC-0009, `test/acceptance/r3/scheduleClassifier.test.tsx`
- 전제: 「시험 자료 A」.
- 동작: `view = classifySchedule({ today: '2027-05-01', calendar: calA, level: 'elementary' })` 를 부른다. 화면에서는 `openReport()` 뒤 2027-05-01~09 의 `dateButton` 을 하나씩 누르고 그때마다 `toyVentureGoR304DateKind` 문구를 적는다.
- 관측 결과: `view.days` 가 9개이고 `kind` 가 날짜 순으로 `holiday, holiday, closure, partial_grade, holiday, workday, workday, holiday, holiday` 다. `kindOf(view, '2027-05-06')` 이 `'workday'`, `kindOf(view, '2027-05-10')` 이 `null` 이다. `isPartialGradeRow(05-04 행, 'elementary')` 가 true, 05-03 행과 05-06 행은 false 다. 화면의 종류 문구가 차례로 `'공휴일·주말'`, `'공휴일·주말'`, `'학교 휴업일'`, `'일부 학년(계산에서 뺀 날)'`, `'공휴일·주말'`, `'수업일'`, `'수업일'`, `'공휴일·주말'`, `'공휴일·주말'` 이고 각각 `dateKindLabel(view.days[i].kind)` 와 같다.

### TC-toy-venture-go-r3-002 학교 행 구분이 「공휴일」 인 평일은 학교 휴업일이다
verifies: AC-toy-venture-go-r3-002; oracle: widget

- 게이트: CIC-0009, `scheduleClassifier.test.tsx`
- 전제: 「자료 B」.
- 동작: `classifySchedule({ today: '2027-05-01', calendar: calB, level: 'elementary' })` 를 부른다. 화면에서는 `openReport(2, calB)` 뒤 `dateButton('2027-05-04')` 를 누른다.
- 관측 결과: `kindOf(view, '2027-05-04')` 가 `'closure'` 다(`'holiday'` 가 아니다). `view.closureDates` 가 `['2027-05-03', '2027-05-04']`, `view.partialDates` 가 `[]` 다. 화면 `toyVentureGoR304DateKind` 문구가 `'학교 휴업일'` 이다.

### TC-toy-venture-go-r3-009 틀린 날짜 칸은 계산 기간 안 날짜만 받는다
verifies: AC-toy-venture-go-r3-009; oracle: widget

- 게이트: CIC-0009, `test/acceptance/r3/reportScreen.test.tsx`
- 전제: 「시험 자료 A」.
- 동작: `openReport()`.
- 관측 결과: 세 사유 칸(`toyVentureGoR304ReasonWrongSchedule`·`toyVentureGoR304ReasonNotFit`·`toyVentureGoR304ReasonOther`) 문구가 `'학사일정이 틀렸어요'`·`'추천이 우리 집과 맞지 않아요'`·`'기타'` 이고 `toyVentureGoR304DateCalendar` 가 있다. `toyVentureGoR304DateHint` 문구가 `'계산 기간 2027-05-01 ~ 2027-05-09 안에서 하루를 골라요'`, `toyVentureGoR304SelectedDate` 문구가 `'아직 고르지 않았어요'` 이고 `toyVentureGoR304DateKind` 가 없다. 달력 안 버튼 가운데 이전·다음 달 버튼을 뺀 버튼의 접근 이름 목록이 정확히 `'2027년 5월 1일'`~`'2027년 5월 9일'` 9개다. 이름이 `'2027년 4월 30일'`·`'2027년 5월 10일'` 인 버튼이 없다. `toyVentureGoR304CalendarPrevButton`·`toyVentureGoR304CalendarNextButton` 이 둘 다 `disabled` 다(계산 기간이 한 달 안).

### TC-toy-venture-go-r3-010 고른 날짜와 종류가 신고에 실려 접수된다
verifies: AC-toy-venture-go-r3-010; oracle: widget

- 게이트: CIC-0009, `reportScreen.test.tsx`
- 전제: 「시험 자료 A」. HTTP 층 확인용으로 `createHttpPlannerApi({ fetchImpl })` 를 따로 만든다. `fetchImpl` 은 받은 요청을 쌓고 201 `{}` 를 준다.
- 동작: `openReport()` 뒤 `toyVentureGoR304ReasonWrongSchedule` 을 고르고 `dateButton('2027-05-04')` 를 누른다. 종류 문구를 본 뒤 `toyVentureGoR304ReportSubmitButton` 을 누른다. 따로 `httpApi.submitReport({ reason: 'wrong_schedule', wrongDate: '2027-05-04', dateKind: 'partial_grade' })` 를 부른다.
- 관측 결과: 누른 뒤 `dateButton('2027-05-04')` 의 `aria-pressed` 가 `'true'`, `toyVentureGoR304SelectedDate` 문구에 `'2027-05-04'`, `toyVentureGoR304DateKind` 문구가 `'일부 학년(계산에서 뺀 날)'` 이다. 보낸 뒤 `fakeApi.submitReport` 호출이 정확히 1회이고 인자가 `{ reason: 'wrong_schedule', wrongDate: '2027-05-04', dateKind: 'partial_grade' }` 다. `toyVentureGoR304ReportDone` 문구가 `'신고가 접수됐어요'` 다. HTTP 층에서 요청이 1회, `POST`, 경로가 `/api/reports` 로 끝나고 JSON 본문이 정확히 `{ "reason": "wrong_schedule", "wrong_date": "2027-05-04", "date_kind": "partial_grade" }` 다. 서버가 그 본문을 받아 저장하는지는 TC-030 이 본다.

### TC-toy-venture-go-r3-011 네 종류 날짜를 모두 신고할 수 있다
verifies: AC-toy-venture-go-r3-011; oracle: widget

- 게이트: CIC-0009, `reportScreen.test.tsx`
- 전제: 「시험 자료 A」.
- 동작: 날짜 `'2027-05-03'`·`'2027-05-05'`·`'2027-05-04'`·`'2027-05-07'` 마다 새로 그린 화면에서 `openReport()` 뒤 `submitDated(<날짜>)` 를 하고 `toyVentureGoR304ReportDone` 이 보일 때까지 기다린다(같은 `fakeApi` 의 호출 목록을 이어 쌓는다).
- 관측 결과: `fakeApi.submitReport` 호출이 4회이고 인자의 `dateKind` 가 차례로 `'closure'`·`'holiday'`·`'partial_grade'`·`'workday'`, `wrongDate` 가 차례로 위 네 날짜, `reason` 이 모두 `'wrong_schedule'` 이다.

### TC-toy-venture-go-r3-012 학사일정 사유는 날짜 없이 보내지 않는다
verifies: AC-toy-venture-go-r3-012; oracle: widget

- 게이트: CIC-0009, `reportScreen.test.tsx`
- 전제: 「시험 자료 A」.
- 동작: `openReport()` 뒤 `toyVentureGoR304ReasonWrongSchedule` 만 고르고 `toyVentureGoR304ReportSubmitButton` 을 누른다. 그 뒤 `toyVentureGoR304ReasonNotFit` 로 바꿔 날짜 없이 다시 누른다. 함께 `validateReport` 를 부른다.
- 관측 결과: 첫 누름 뒤 `fakeApi.submitReport` 호출 0회이고 `toyVentureGoR304DateRequired` 문구가 `'틀린 날짜를 골라 주세요'` 이며 `document.activeElement` 가 `toyVentureGoR304DateCalendar` 요소 안에 있다. 둘째 누름 뒤 호출이 정확히 1회이고 인자가 `{ reason: 'not_fit', wrongDate: null, dateKind: null }` 이며 `toyVentureGoR304ReportDone` 문구가 `'신고가 접수됐어요'` 다. `validateReport({ reason: 'wrong_schedule', wrongDate: null })` 가 `['date_missing']`, `validateReport({ reason: 'not_fit', wrongDate: null })` 가 `[]`, `validateReport({ reason: null, wrongDate: '2027-05-04' })` 가 `['reason_missing']`, `validateReport({ reason: 'wrong_schedule', wrongDate: '2027-05-04' })` 가 `[]` 다.

### TC-toy-venture-go-r3-023 신고 전송 중에는 진행 표시가 보인다
verifies: AC-toy-venture-go-r3-023; oracle: widget

- 게이트: CIC-0009, `test/acceptance/r3/reportStates.test.tsx`
- 전제: 「시험 자료 A」. `fakeApi.submitReport` 가 시험이 쥔 deferred promise 를 돌려줘 시험이 풀 때까지 끝나지 않는다(2초 지연과 같은 몫).
- 동작: `openReport()` 뒤 `submitDated('2027-05-04')` 한다. 응답 전에 `toyVentureGoR304ReportSubmitButton` 을 한 번 더 누른다. 그 뒤 promise 를 푼다.
- 관측 결과: 응답 전 `toyVentureGoR304ReportSubmitButton` 이 `disabled` 이고 문구에 `'보내는 중'` 이 있다. `toyVentureGoR304SelectedDate` 문구에 `'2027-05-04'` 가 남아 있다. 다시 눌러도 `fakeApi.submitReport` 호출은 1회다. 푼 뒤 `toyVentureGoR304ReportDone` 이 보인다.

### TC-toy-venture-go-r3-024 신고가 실패하면 고른 사유와 날짜가 남는다
verifies: AC-toy-venture-go-r3-024; oracle: widget

- 게이트: CIC-0009, `reportStates.test.tsx`
- 전제: 「시험 자료 A」. `fakeApi.submitReport` 는 첫 호출에 `new PlannerServerError(500)` 을 던지고 그 뒤에는 바로 성공한다.
- 동작: `openReport()` 뒤 `submitDated('2027-05-04')` 한다. 안내가 보이면 `toyVentureGoR304RetryButton` 을 누른다.
- 관측 결과: 실패 뒤 `toyVentureGoR304RequestError` 문구가 `'잠시 후 다시 시도해 주세요'`, `toyVentureGoR304RetryButton` 문구가 `'다시 시도'` 다. `toyVentureGoR304ReasonWrongSchedule` 이 `checked` 이고 `toyVentureGoR304SelectedDate` 문구에 `'2027-05-04'`, `toyVentureGoR304DateKind` 문구가 `'일부 학년(계산에서 뺀 날)'` 이며 `dateButton('2027-05-04')` 의 `aria-pressed` 가 `'true'` 다. `toyVentureGoR304ReportDone` 이 없다. 다시 시도 뒤 `fakeApi.submitReport` 호출이 2회이고 두 호출 인자가 같으며(`{ reason: 'wrong_schedule', wrongDate: '2027-05-04', dateKind: 'partial_grade' }`) `toyVentureGoR304ReportDone` 문구가 `'신고가 접수됐어요'` 다.

### TC-toy-venture-go-r3-025 연결이 끊기면 연결 안내가 보인다
verifies: AC-toy-venture-go-r3-025; oracle: widget

- 게이트: CIC-0009, `reportStates.test.tsx`
- 전제: 「시험 자료 A」. HTTP 층 확인용으로 `createHttpPlannerApi({ isOnline: () => false, fetchImpl })` 를 따로 만든다.
- 동작: (가) `fakeApi.submitReport` 가 `new PlannerOffline()` 을 던지게 하고 `openReport()` 뒤 `submitDated('2027-05-04')` 한다. (나) 새로 그린 화면에서 `fakeApi.fetchCalendar` 가 `new PlannerOffline()` 을 던지게 하고 `store.saveSchool(school)` 뒤 `initialPath="/"` 에서 연차 칸에 `'2'` 를 넣고 계산을 누른다. (다) `httpApi.submitReport({ reason: 'wrong_schedule', wrongDate: '2027-05-04', dateKind: 'partial_grade' })` 를 부른다.
- 관측 결과: (가) `toyVentureGoR304RequestError` 문구가 `'연결이 끊겼어요'` 이고 `toyVentureGoR304RetryButton` 이 있으며 `toyVentureGoR304ReasonWrongSchedule` 이 `checked`, `toyVentureGoR304SelectedDate` 문구에 `'2027-05-04'` 가 있다. (나) `currentPath()` 가 `'/'` 이고 `toyVentureGoR301RequestError` 문구가 `'연결이 끊겼어요'`, `toyVentureGoR301RetryButton` 이 있으며 `toyVentureGoR301SelectedSchoolLabel` 에 `'예시초등학교'` 가 있고 연차 칸 `value` 가 `'2'` 다. (다) 호출이 `PlannerOffline` 인스턴스로 거절되고 `fetchImpl` 호출이 0회다.
