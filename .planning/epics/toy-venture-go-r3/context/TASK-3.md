---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-3
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-3.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-3 맥락: 결과 화면과 화면 Key 전환

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 task 가 따르는 TC 원문의 사본이다. 규칙과 시그니처는 `context/TASK-0a.md` 에 ADR-0007 원문으로 있다. 이 task 가 따르는 절은 그 파일 1절의 부연 5·7·8·9·12 와 2절의 `PlannerProvider.tsx`·`screens.tsx`(`ResultScreen`)·`uxKeys.ts` 블록이다. 화면 문구·요소·Key 는 brief 5.1·5.2·5.3·5.5 원문(UX-toy-venture-go-r3-01·02·03·05)이고 색·서체·단계 토큰은 brief 5.9(DESIGN.md)다.

- 원본 1: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`
- 원본 2: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`
- 원본 3: Product `epics/toy-venture-go-r3/ux/screens/UX-toy-venture-go-r3-02.md`, git_blob `4b2dfe7cd1b2a2bd7237d494a282efd93e426679`(brief 5.2 에 원문)
- 시험 자료 A~D 와 `openResult` 의 값: `context/TASK-0d.md` 1절(테스트 계획 공통 준비 원문)

## 1. TC 원문

### TC-toy-venture-go-r3-003 일부 학년 날을 빼고 계산한 추천 구간이 나온다
verifies: AC-toy-venture-go-r3-003; oracle: widget

- 게이트: CIC-0009, `test/acceptance/r3/resultScreen.test.tsx`
- 전제: 「시험 자료 A」.
- 동작: `planBreak({ ...planInputOf(view, calA, '2027-05-01'), leaveDays: 2 })` 를 부르고(`view` 는 TC-001 과 같다) `openResult(2)` 로 화면에서도 계산한다.
- 관측 결과: `planInputOf(...)` 의 `schoolClosures` 가 `['2027-05-03']` 이다. 반환값이 `{ start: '2027-05-01', end: '2027-05-03', days: 3, leaveDates: ['2027-05-03'] }` 다. 결과 화면 `toyVentureGoR302BreakRange` 문구가 `'2027-05-01 ~ 2027-05-03, 3일'`, `toyVentureGoR302LeaveDates` 문구가 `'2027-05-03'`, `toyVentureGoR302LeaveUsed` 문구가 `'연차 1일 사용'` 이고 `toyVentureGoR302LeaveDates` 문구에 `'2027-05-04'`·`'2027-05-06'` 이 없다.

### TC-toy-venture-go-r3-004 학교 휴업일이 이어지면 연차로 이어 붙인다
verifies: AC-toy-venture-go-r3-004; oracle: widget

- 게이트: CIC-0009, `resultScreen.test.tsx`
- 전제: 「자료 B」.
- 동작: TC-003 과 같은 경로를 `calB` 로 부르고 `openResult(2, calB)` 한다.
- 관측 결과: 반환값이 `{ start: '2027-05-01', end: '2027-05-05', days: 5, leaveDates: ['2027-05-03', '2027-05-04'] }` 다. 결과 화면 `toyVentureGoR302BreakRange` 문구가 `'2027-05-01 ~ 2027-05-05, 5일'`, `toyVentureGoR302LeaveDates` 문구가 `'2027-05-03, 2027-05-04'`, `toyVentureGoR302LeaveUsed` 문구가 `'연차 2일 사용'` 이다.

### TC-toy-venture-go-r3-005 결과 화면에 두 목록이 나뉘어 보인다
verifies: AC-toy-venture-go-r3-005; oracle: widget

- 게이트: CIC-0009, `resultScreen.test.tsx`
- 전제: 「시험 자료 A」.
- 동작: `openResult(2)`. 함께 `closureLines(view)`·`partialLines(view)` 를 부른다.
- 관측 결과: `toyVentureGoR302ClosureList` 안 `toyVentureGoR302ClosureItem` 이 정확히 1개이고 문구가 `'2027-05-03 재량휴업일'` 이다. `toyVentureGoR302PartialList` 안 `toyVentureGoR302PartialItem` 이 정확히 1개이고 문구가 `'2027-05-04 학년 체험학습 휴업(1·2학년)'` 이다. 두 목록 요소의 문구에 각각 제목 `'계산에 넣은 학교 휴업일'`·`'일부 학년만 쉬는 날(계산에서 뺌)'` 이 있다. 두 목록 어디에도 `'2027-05-06'` 이 없다. `toyVentureGoR302ClosureEmpty` 가 없다. `closureLines(view)` 가 `['2027-05-03 재량휴업일']`, `partialLines(view)` 가 `['2027-05-04 학년 체험학습 휴업(1·2학년)']` 이다.

### TC-toy-venture-go-r3-006 계산 기간에 학교 휴업일이 없으면 없음 안내가 보인다
verifies: AC-toy-venture-go-r3-006; oracle: widget

- 게이트: CIC-0009, `resultScreen.test.tsx`
- 전제: 「자료 C」.
- 동작: `openResult(2, calC)`.
- 관측 결과: `toyVentureGoR302ClosureEmpty` 문구가 `'계산 기간에 학교 휴업일이 없어요'` 다. `toyVentureGoR302ClosureList`·`toyVentureGoR302PartialList`·`toyVentureGoR302ClosureItem`·`toyVentureGoR302PartialItem` 이 0개다. `toyVentureGoR302BreakRange` 가 있고 문구가 `'2027-05-01 ~ 2027-05-02, 2일'` 이다(05-03 이 수업일이 되어 연차를 쓸 아이 휴일이 없다).

### TC-toy-venture-go-r3-007 자료 날짜와 공지 확인 안내가 보인다
verifies: AC-toy-venture-go-r3-007; oracle: widget

- 게이트: CIC-0009, `resultScreen.test.tsx`
- 전제: 「시험 자료 A」(가장 늦은 적재 시각 `'20270428101500'`).
- 동작: `openResult(2)`. 함께 `view.dataLoadDate`·`dataDateText('2027-04-28')` 를 본다.
- 관측 결과: `toyVentureGoR302DataDate` 문구가 `'NEIS 자료 2027-04-28 기준'`, `toyVentureGoR302SchoolNotice` 문구가 `'학교 공지로 날짜를 확인하세요'` 이고 두 요소가 같은 화면에 있다. `toyVentureGoR302DataDateUnknown` 이 없다. `view.dataLoadDate` 가 `'2027-04-28'`, `dataDateText('2027-04-28')` 이 `'NEIS 자료 2027-04-28 기준'` 이다.

### TC-toy-venture-go-r3-008 적재 시각이 없으면 확인 못 함 안내가 보인다
verifies: AC-toy-venture-go-r3-008; oracle: widget

- 게이트: CIC-0009, `resultScreen.test.tsx`
- 전제: 「자료 D」.
- 동작: `openResult(2, calD)`. 함께 `classifySchedule({ today: '2027-05-01', calendar: calD, level: 'elementary' }).dataLoadDate` 와 `dataDateText(null)` 을 본다. 옛 서버 응답 꼴(`scheduleRows` 칸 없음, `cal006` 꼴 `{ scheduleEnd: '2027-05-09', schoolClosures: ['2027-05-03'], holidays: ['2027-05-05'] }`)으로도 `openResult(2, ...)` 한다.
- 관측 결과: 두 경우 모두 `toyVentureGoR302DataDateUnknown` 문구가 `'자료 날짜를 확인하지 못했어요'` 이고 `toyVentureGoR302DataDate` 가 없으며 화면 전체 문구에 `'NEIS 자료'` 가 없다. `dataLoadDate` 가 `null`, `dataDateText(null)` 이 `'자료 날짜를 확인하지 못했어요'` 다.

### TC-toy-venture-go-r3-015 학교별 안내 페이지에서 계산하면 같은 결과가 나온다
verifies: AC-toy-venture-go-r3-015; oracle: widget

- 게이트: CIC-0009, `test/acceptance/r3/guideCalculator.test.tsx`
- 전제: 저장된 학교가 없다. `fakeApi.fetchCalendar` 는 `calA`. `MemoryPlannerApp` 을 `initialPath="/schools/7010001"`, `guideSchool={school}` 로 그린다.
- 동작: `toyVentureGoR306SelectedSchool` 문구를 확인하고 `toyVentureGoR306LeaveDaysInput` 에 `'2'` 를 넣어 `toyVentureGoR306CalculateButton` 을 누른다.
- 관측 결과: 누르기 전 `toyVentureGoR306SelectedSchool` 문구에 `'예시초등학교'` 가 있다. `fakeApi.fetchCalendar` 호출 인자가 `(school, '2027-05-01')` 이다. `currentPath()` 가 정확히 `'/result'` 이고 `toyVentureGoR302BreakRange` 문구가 `'2027-05-01 ~ 2027-05-03, 3일'`(TC-003 과 같다), `toyVentureGoR302ClosureItem`·`toyVentureGoR302PartialItem` 문구가 TC-005 와 같다. `currentPath()` 와 `onNavigate` 가 받은 `/schools/` 밖 경로에 `'7010001'`·`'예시초등학교'` 가 없다.

### TC-toy-venture-go-r3-022 결과 화면 아래 가격 안내와 사전 등록이 지난 반복처럼 동작한다
verifies: AC-toy-venture-go-r3-022; oracle: widget; observes: EVT-toy-venture-go-r3-05, EVT-toy-venture-go-r3-06, EVT-toy-venture-go-r3-07

- 게이트: CIC-0009, `test/acceptance/r3/alertPanel.test.tsx`
- 전제: 동의한 상태, 「시험 자료 A」, `fakeApi.preregister` 는 바로 성공한다.
- 동작: `openResult(2)` 뒤 `toyVentureGoR302AlertTitle` 문구를 확인하고 `toyVentureGoR302PricingOpenButton` 을 누른다. `toyVentureGoR303PurchaseButton` 을 누른다. `toyVentureGoR303PrivacyCheckbox` 에 표시하고 `toyVentureGoR303EmailInput` 에 `'parent@example.com'` 을 넣어 `toyVentureGoR303SignupButton` 을 누르고 `toyVentureGoR303SignupDone` 을 기다린다.
- 관측 결과: 알림 칸 제목이 `'학사일정이 바뀌면 알려 드려요'` 이고 두 목록(`toyVentureGoR302ClosureList`·`toyVentureGoR302PartialList`)이 있는 결과 화면에서도 보인다. 가격 보기 뒤 `toyVentureGoR303PricingTitle` 문구에 `'학년도 알림 이용권 3,900원'` 이 있고 `toyVentureGoR303PurchaseButton`·`toyVentureGoR303EmailInput` 이 있다. 구매 버튼 뒤 `currentPath()` 가 `'/result'` 이고 `toyVentureGoR303PurchaseNotice` 문구에 `'아직 결제를 받지 않아요'` 가 있으며 `document.activeElement` 의 `data-ux-key` 가 `'ux.toy_venture_go_r3.03.email_input'` 이다. `fakeApi.preregister` 호출이 정확히 1회이고 인자가 `'parent@example.com'` 이며 `toyVentureGoR303SignupDone` 문구가 `'등록됐어요'` 다. `transport.sent` 의 이름에서 `school_select_view`·`plan_calculated` 를 뺀 목록이 정확히 `['pricing_view', 'purchase_intent_click', 'alert_signup_submit']` 이고 세 항목의 `params` 에 `'parent@example.com'`·`'7010001'`·`'예시초등학교'` 가 없다.
