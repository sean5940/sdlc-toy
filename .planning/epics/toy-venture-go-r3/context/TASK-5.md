---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-5
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-5.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-5 맥락: 지표 이벤트와 동의

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 task 가 따르는 TC 원문의 사본이다. 규칙과 시그니처는 `context/TASK-0a.md` 에 ADR-0007 원문으로 있다. 이 task 가 따르는 절은 그 파일 1절의 부연 11 과 2절의 `events.ts`·`screens.tsx`(`ResultScreen`·`ReportScreen` 의 이벤트 줄) 블록이다.

- 원본 1: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`
- 원본 2: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`
- 시험 자료와 도움 함수의 값: `context/TASK-0d.md` 1절(테스트 계획 공통 준비 원문)

## 1. TC 원문

### TC-toy-venture-go-r3-017 plan_calculated 에 새 매개변수가 실린다
verifies: AC-toy-venture-go-r3-017; oracle: widget; observes: EVT-toy-venture-go-r3-02

- 게이트: CIC-0009, `test/acceptance/r3/events.test.tsx`
- 전제: 동의한 상태, 「시험 자료 A」.
- 동작: `openResult(2)`. 그 뒤 신고 링크로 `/report` 에 갔다가 `toyVentureGoR304BackToResultLink` 로 돌아온다.
- 관측 결과: `transport.sent` 에서 이름이 `'plan_calculated'` 인 항목이 정확히 1개(돌아온 뒤에도 1개)이고 그 `params` 가 정확히 `{ region_code: 'B10', school_level: 'elementary', leave_days: 2, max_streak_days: 3, closure_days: 1, partial_grade_days: 1, data_load_date: '2027-04-28' }` 다(`school_level` 값은 ADR-0007 2절 부연 11). `params` 값 어디에도 `'7010001'`·`'예시초등학교'` 가 없다. 그 항목의 `pageLocation` 이 `'https://test.local/result'` 다.

### TC-toy-venture-go-r3-018 날짜를 고른 신고에만 schedule_report_submit 이 나간다
verifies: AC-toy-venture-go-r3-018; oracle: widget; observes: EVT-toy-venture-go-r3-03, EVT-toy-venture-go-r3-04

- 게이트: CIC-0009, `events.test.tsx`
- 전제: 동의한 상태, 「시험 자료 A」.
- 동작: (가) `openReport()` 뒤 `toyVentureGoR304BackToResultLink` 로 돌아온다. (나) 다시 `toyVentureGoR302ReportLink` 를 누르고 `submitDated('2027-05-04')` 해 `toyVentureGoR304ReportDone` 을 기다린다. (다) 새로 그린 화면에서 `openReport()` 뒤 `toyVentureGoR304ReasonNotFit` 만 골라 보내고 `toyVentureGoR304ReportDone` 을 기다린다. 단계마다 `transport.sent` 를 적는다.
- 관측 결과: (가) 뒤 `school_select_view`·`plan_calculated` 를 뺀 이름 목록이 정확히 `['schedule_report_click']` 다. (나) 뒤 그 목록이 `['schedule_report_click', 'schedule_report_click', 'schedule_report_submit']` 이고 `schedule_report_submit` 의 `params` 가 정확히 `{ wrong_date: '2027-05-04', date_kind: 'partial_grade', region_code: 'B10', data_load_date: '2027-04-28' }` 이며 `fakeApi.submitReport` 가 풀린 뒤에 쌓였다. (다) 의 새 transport 에서 `schedule_report_click` 이 1개이고 `schedule_report_submit` 은 0개다. 모든 항목의 `params` 에 `'7010001'`·`'예시초등학교'` 가 없다.

### TC-toy-venture-go-r3-019 자료 날짜를 모르면 unknown 이 실린다
verifies: AC-toy-venture-go-r3-019; oracle: widget; observes: EVT-toy-venture-go-r3-02

- 게이트: CIC-0009, `events.test.tsx`
- 전제: 동의한 상태, 「자료 D」.
- 동작: `openResult(2, calD)`. 함께 `dataLoadDateParam(null)`·`dataLoadDateParam('2027-04-28')` 을 부른다.
- 관측 결과: `plan_calculated` 항목이 1개이고 `params.data_load_date` 가 `'unknown'` 이다. `dataLoadDateParam(null)` 이 `'unknown'`, `dataLoadDateParam('2027-04-28')` 이 `'2027-04-28'` 이다.

### TC-toy-venture-go-r3-020 동의 전에 난 새 이벤트는 동의 뒤에 나간다
verifies: AC-toy-venture-go-r3-020; oracle: widget; observes: EVT-toy-venture-go-r3-01, EVT-toy-venture-go-r3-02, EVT-toy-venture-go-r3-03, EVT-toy-venture-go-r3-04

- 게이트: CIC-0009, `test/acceptance/r3/consentAnalytics.test.tsx`
- 전제: 고르지 않음 상태, 「시험 자료 A」.
- 동작: `openReport()` 뒤 `submitDated('2027-05-04')` 하고 `toyVentureGoR304ReportDone` 을 기다린다. 그 시점의 기록을 적고 `toyVentureGoR301ConsentAcceptButton`(공통 요소라 신고 화면에도 있다)을 누른다.
- 관측 결과: 동의 전 `createTransport` 호출 0회, `transport.sent` 가 빈 목록이다. 동의 뒤 `createTransport` 호출 1회, `transport.sent` 의 이름 목록이 정확히 `['school_select_view', 'plan_calculated', 'schedule_report_click', 'schedule_report_submit']` 이다. `plan_calculated` 의 `params` 가 TC-017 과 같고 `schedule_report_submit` 의 `params` 가 TC-018 (나)와 같다. `store.loadConsent()` 가 `'granted'` 다. 실제 네트워크 요청으로 같은 것을 TC-031 이 본다.

### TC-toy-venture-go-r3-021 거절하면 새 이벤트도 나가지 않는다
verifies: AC-toy-venture-go-r3-021; oracle: widget

- 게이트: CIC-0009, `consentAnalytics.test.tsx`
- 전제: 고르지 않음 상태, 「시험 자료 A」.
- 동작: `store.saveSchool(school)` 뒤 `initialPath="/"` 로 그리고 `toyVentureGoR301ConsentRejectButton` 을 누른다. 연차 2 로 계산하고 `toyVentureGoR302PricingOpenButton`·`toyVentureGoR303PurchaseButton` 을 누르고 동의 칸 표시와 `'parent@example.com'` 으로 사전 등록을 한다. 신고 링크로 가서 `submitDated('2027-05-04')` 한다. 「다시 들어오기」 로 다시 그려 같은 일(계산·가격 보기·구매 버튼·사전 등록·날짜를 고른 신고)을 한 번 더 한다.
- 관측 결과: 처음부터 끝까지 두 analytics 모두 `createTransport` 호출 0회이고 `transport.sent` 가 빈 목록이다. `store.loadConsent()` 가 `'denied'` 다. 다시 그린 화면에 `toyVentureGoR301ConsentBanner` 가 없다. 실제 네트워크 요청 0건은 TC-031 이 본다.

### TC-toy-venture-go-r3-103 동의한 운영 세션에서 GA4 가 session_start 와 school_select_view 를 받는다
verifies: AC-toy-venture-go-r3-020; oracle: device_manual; web-path: /; observes: EVT-toy-venture-go-r3-08, EVT-toy-venture-go-r3-01; phase: post_deploy

- 전제: S6 배포가 끝났고 GA4 속성에 측정 ID 가 이어졌다. 사람이 GA4 DebugView 나 실시간 보고서를 연다.
- 동작: 저장소를 비운 Chrome 창에서 운영 사이트 `/?sdlc_smoke=1` 을 열고 동의를 누른다.
- 관측 결과: GA4 실시간·DebugView 에 그 세션의 `session_start` 와 `school_select_view` 가 하나씩 보이고 이벤트의 `page_location` 이 `/?sdlc_smoke=1` 로 끝난다. 화면을 SGN 에 붙인다.
