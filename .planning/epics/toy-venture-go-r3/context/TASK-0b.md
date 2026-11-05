---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-0b
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-0b.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0b 맥락: 테스트 계획 전문 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 테스트 계획의 머리말과 1~5절을 그대로 옮긴 사본이다. 정본은 Product 의 테스트 계획이다. 시그니처는 `context/TASK-0a.md` 2절이다.

- 원본: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`(brief 4절 승인 blob 과 같다)

## 머리말 (원문)

S3 설계에서 QA 가 쓴다. 입력은 PRD, UXDR-0005, UX Key 레지스트리(`ux/keys.md`), ADR-0007 6절 시그니처(여기 없는 심볼은 ADR-0005·ADR-0004 6절)이고 구현 코드는 보지 않는다.
TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
`verifies` 는 AC·NFR 만 가리킨다. REQ 를 바로 가리키지 않는다. `oracle` 은 필수이고 값은 widget·integration·golden·device_manual 가운데 하나다.
코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-toy-venture-go-r3-003 일부 학년 날을 빼고 3일 구간', ...)`, Playwright 는 `test('TC-toy-venture-go-r3-013 ...', ...)`, Dart 는 `test('TC-toy-venture-go-r3-016 ...', ...)`.
oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.
운영 배포가 끝나야 관측할 수 있는 TC(101·102·103)는 링크 줄 끝에 `; phase: post_deploy` 를 붙였다. `baseline: green` 을 단 TC 는 없다(1절 baseline 줄).

## 1. 범위와 전략

- 대상은 PRD 의 AC-toy-venture-go-r3-001~028 과 NFR-toy-venture-go-r3-01~03 이다. AC 마다 같은 번호의 TC 하나(TC-toy-venture-go-r3-001~028)를 두고, 다른 층에서 한 번 더 봐야 하는 것에 TC-029~031 을 더한다. 운영에서만 볼 수 있는 것은 release.json 스모크 TC(101·102)와 GA4 자동 이벤트 TC(103)로 덮는다.
- NFR 은 TC 로 덮는다: NFR-toy-venture-go-r3-01 은 TC-026, 02 는 TC-027, 03 은 TC-028 이 `verifies` 로 함께 가리킨다(3절).
- 층 나누기(ADR-0007 6절 끝 「시험이 화면을 띄우는 꼴」 과 7절):
  - widget: vitest + Testing Library(jsdom). `MemoryPlannerApp` 을 가짜 `PlannerApi`·`createMemoryPlannerStore()`·`ConsentGatedAnalytics`(transport 는 `RecordingTransport`)로 띄운다. 규칙을 보는 TC 는 같은 시험 안에서 순수 함수(`classifySchedule`·`kindOf`·`planInputOf`·`planBreak`·`closureLines`·`partialLines`·`dataDateText`·`dataLoadDateParam`·`dateKindLabel`·`validateReport`·`guideLines`)도 부른다. 파일은 `apps/holiday-planner-web/test/acceptance/r3/` 아래이고 비필수 job `CIC-0009 web acceptance` 가 돌린다. 하네스가 읽는 리포트가 이 job 의 것이라(ADR-0007 7절 「알려 둘 하네스 제약」) jsdom 으로 볼 수 있는 AC 는 모두 이 층에 둔다.
  - integration(웹): Playwright(chromium). fixture 로 정적 내보낸 `out/` 을 띄우고 `page.route` 로 `/api/**` 와 GA4 요청을 가로챈다. 처음 받은 HTML·실제 네트워크·실제 폭이 있어야 관측되는 AC 다. 파일은 `apps/holiday-planner-web/e2e/acceptance/r3/` 아래이고 비필수 job `CIC-0010 web e2e acceptance` 가 돌린다.
  - integration(서버): Dart `flutter test --tags acceptance`. `createApiHandler` 에 가짜 `NeisSource`·`HolidaySource`·`PreregistrationStore`·`InMemoryReportStore` 를 넣고 `handler(Request(...))` 를 부른다. 파일은 `test/acceptance/toy_venture_go_r3/` 아래이고 `@Tags(['acceptance'])` 를 단다. 비필수 job `CIC-0003 acceptance` 가 돌린다.
  - golden: 두지 않는다. 배치·색을 픽셀로 요구하는 AC 가 없다.
  - device_manual: 사람이 Source 저장소나 운영 사이트에서 본다. 링크 줄의 `web-path` 가 찍을 경로다.
- baseline: `baseline: green` 을 단 TC 가 없다. 모든 자동 TC 는 새 동작(날짜 종류·목록·자료 날짜·날짜 칸·새 매개변수·`scheduleRows`·`/api/reports` 새 칸)을 보거나 새 계산 경로(`PlannerProvider.calculate` → `classifySchedule` → `planInputOf`, ADR-0007 6절)를 거쳐 결과 화면을 여므로 작성 task 뒤 구현 전까지 red 여야 한다. TC-022(가격 안내·사전 등록)도 알림 칸 동작은 지난 반복 그대로지만 `openResult(2)` 가 새 계산 경로를 타고 두 목록(REQ-toy-venture-go-r3-003)이 있는 결과 화면에서 알림 칸이 보이는지를 함께 단언하므로 red 로 시작한다. 지난 반복 동작만 보는 회귀는 Key 만 옮겨 남기는 r2 TC-014~017(5절)이 맡는다.
- 이벤트(design-qa-05·06): analytics-spec 의 EVT 마다 그 이벤트가 나는지 보는 TC 가 `observes` 로 잇는다. EVT-01~04 는 TC-020·031, EVT-02 는 TC-017 도, EVT-03·04 는 TC-018 도, EVT-05~07 은 TC-022, EVT-08(GA4 자동 `session_start`)과 EVT-01 은 TC-103 이다. criteria.json 의 지표와 조기 중단이 쓰는 이벤트(`plan_calculated`·`school_select_view`·`pricing_view`·`alert_signup_submit`·`schedule_report_click`·`session_start`)가 모두 여기 든다.

공통 준비(widget):

- 날짜: `today="2027-05-01"`(토요일). 2027-05-01 토, 02 일, 03 월, 04 화, 05 수, 06 목, 07 금, 08 토, 09 일이다.
- 시험 학교 `school`: `{ schoolCode: '7010001', officeCode: 'B10', officeName: '서울특별시교육청', name: '예시초등학교', level: 'elementary' }`. 학교 코드 `'7010001'` 과 이름 `'예시초등학교'` 는 주소·GA4 누출 검사에 쓰는 탐지 문자열이다.
- 빈 행 `blank(d, loadedAt = '20270420090000')`: `{ date: d, category: null, eventName: null, grades: [null, null, null, null, null, null], loadedAt }`.
- 「시험 자료 A」 `calA`(PRD 4절): `{ scheduleEnd: '2027-05-09', schoolClosures: ['2027-05-03', '2027-05-04'], holidays: ['2027-05-05'], scheduleRows: rowsA }`. `schoolClosures` 는 지난 반복 서버가 `휴업일` 행만 모은 칸이라 05-04 를 담는다. 분류가 이 칸이 아니라 `scheduleRows` 로 정하는지를 함께 본다. `rowsA` 는 날짜 순으로:
  - `blank('2027-05-01')`, `blank('2027-05-02')`
  - `{ date: '2027-05-03', category: '휴업일', eventName: '재량휴업일', grades: ['Y','Y','Y','Y','Y','Y'], loadedAt: '20270420090000' }`
  - `{ date: '2027-05-04', category: '휴업일', eventName: '학년 체험학습 휴업', grades: ['Y','Y','N','N','N','N'], loadedAt: '20270428101500' }`
  - `blank('2027-05-05')`
  - `{ date: '2027-05-06', category: '기타구분', eventName: '학교 행사', grades: ['Y','Y','Y','Y','Y','Y'], loadedAt: '20270420090000' }`
  - `blank('2027-05-07')`, `blank('2027-05-08')`, `blank('2027-05-09')`
- 「자료 B」 `calB`(AC-002·004): `calA` 에서 05-04 행만 `category: '공휴일'`, `grades: ['Y','Y','Y','Y','Y','Y']` 로 바꾸고 `schoolClosures: ['2027-05-03']`.
- 「자료 C」 `calC`(AC-006): `calA` 에서 05-03·05-04 행의 `category` 를 `null` 로 바꾸고 `schoolClosures: []`.
- 「자료 D」 `calD`(AC-008·019): `calA` 에서 모든 행의 `loadedAt` 을 `null` 로 바꾼다.
- `fakeApi`: 시험 파일 안의 `PlannerApi` 구현. 메서드마다 받은 인자를 호출 목록에 쌓고, 시험이 정한 값을 돌려주거나, 시험이 쥔 deferred promise 로 응답을 늦추거나, `new PlannerOffline()`·`new PlannerServerError(500)` 을 던진다. 따로 정하지 않으면 `searchSchools` 는 `[school]`, `fetchCalendar` 는 `calA`, `submitReport`·`preregister` 는 바로 성공한다.
- `store = createMemoryPlannerStore()`, `transport = new RecordingTransport()`, `analytics = new ConsentGatedAnalytics({ store, createTransport: spy(() => transport), pageLocation: () => 'https://test.local' + currentPath() })`. 「다시 들어오기」 는 `unmount()` 뒤 같은 `store` 와 새 `fakeApi`·새 `RecordingTransport`·새 `ConsentGatedAnalytics` 로 `MemoryPlannerApp` 을 다시 그리는 것이다(ADR-0005 6절, 지난 반복 테스트 계획과 같다).
- 요소 찾기: `container.querySelector(byUxKey(<상수>))`(여럿이면 `querySelectorAll`). 상수 이름은 `src/ui/uxKeys.ts` 의 이름(계약 5절 Dart 식별자 규칙)이다. 예: `ux.toy_venture_go_r3.02.closure_item` → `toyVentureGoR302ClosureItem`. 문구는 요소의 `textContent` 를 공백을 접어 비교한다. 누를 수 없는지는 `disabled` 속성으로 본다.
- 날짜 버튼 `dateButton(d)`: `toyVentureGoR304DateCalendar` 요소 안에서 `getByRole('button', { name: formatKoreanDateLabel(d) })`(예: `'2027년 5월 4일'`). 날짜 버튼에는 Key 가 없다(UXDR-0005 부연 4).
- 결과 화면 열기 `openResult(leave, calendar = calA)`: `store.saveSchool(school)` 뒤 `initialPath="/"` 로 그리고 `toyVentureGoR301LeaveDaysInput` 에 `String(leave)` 를 넣고 `toyVentureGoR301CalculateButton` 을 누른 뒤 `currentPath()` 가 `'/result'` 가 될 때까지 기다린다. `fakeApi.fetchCalendar` 는 `calendar` 를 돌려준다.
- 신고 화면 열기 `openReport(leave = 2, calendar = calA)`: `openResult(leave, calendar)` 뒤 `toyVentureGoR302ReportLink` 를 누르고 `currentPath()` 가 `'/report'` 가 될 때까지 기다린다.
- 날짜를 고른 신고 `submitDated(d = '2027-05-04')`: `toyVentureGoR304ReasonWrongSchedule` 을 고르고 `dateButton(d)` 를 누른 뒤 `toyVentureGoR304ReportSubmitButton` 을 누른다.
- 동의 상태 만들기: 동의한 상태는 그리기 전에 `store.saveConsent('granted')`, 거절은 `'denied'`, 고르지 않음은 아무것도 하지 않는다.

공통 준비(integration, 웹):

- 빌드: CIC-0010 명령대로 `HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm run build`. fixture 파일에 지난 반복의 두 학교(`school`·「빈 학교」 7010004)를 그대로 두고 `school` 의 `calendar` 를 위 `calA`(`scheduleRows` 포함)로 바꾼다. 「빈 학교」 는 지난 반복 회귀 TC 가 쓴다(5절).
- 측정 ID: job 안에서만 쓰는 가짜 값 `G-TESTONLY00` 을 `GA4_MEASUREMENT_ID` 로 빌드에 준다.
- 띄우기: `npx serve out -l <포트>` 를 Playwright `webServer` 로 띄운다. 페이지마다 새 browser context(저장소 빈 상태)에서 시작한다. 브라우저 쪽 오늘은 `page.clock.setFixedTime('2027-05-01T09:00:00+09:00')`.
- `/api/**` 가로채기 `apiLog`: `POST /api/schools/search` 는 `[school]`, `POST /api/calendar` 는 `calA`, `POST /api/preregistrations` 는 201 빈 본문, `POST /api/reports` 는 201 `{}` 를 준다(ADR-0007 2절 부연 10). JSON 키는 ADR-0007 6절 `PlannerCalendar`·`ScheduleRow` 와 같다. 받은 요청(방법·경로·본문)을 쌓는다.
- GA4 가로채기 `ga4Log`: `**googletagmanager.com/**`·`**google-analytics.com/**`·`**analytics.google.com/**` 로 가는 모든 요청을 쌓는다(URL 과 `postData`). `gtag/js` 는 네트워크로 보내고(`route.continue()`), 수집 요청(`/g/collect`)은 쌓은 뒤 204 로 끝낸다. 이벤트 수는 URL 쿼리와 본문 줄마다 `en=` 값을 세어 얻는다.
- 계산 흐름 `e2eCalculate(page)`: `/` 에서 학교 검색 칸에 `'예시'` 를 넣어 찾고 고르기 버튼을 누른 뒤 연차 칸에 `2` 를 넣고 계산 버튼을 눌러 `/result` 를 기다린다.

공통 준비(integration, 서버):

- 가짜 `NeisSource` 는 시험 학교의 학사일정으로 `NeisSchedule(closures: {2027-05-03, 2027-05-04}, lastDate: 2027-05-09, rows: rowsA 의 NEIS 꼴)` 을 돌려준다. NEIS 꼴 행은 `NeisScheduleRow(date, category, eventName, grades, loadedAt)` 이고 값은 `rowsA` 와 같다(`date` 만 `CalendarDate`). 가짜 `HolidaySource` 는 2027-05-05 하나를 준다. `today` 는 `() => CalendarDate(2027, 5, 1)`.

## 2. 테스트 케이스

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

### TC-toy-venture-go-r3-013 학교별 안내 페이지의 처음 받은 HTML 에 새 목록과 자료 날짜가 있다
verifies: AC-toy-venture-go-r3-013; oracle: integration

- 게이트: CIC-0010, `e2e/acceptance/r3/guidePage.spec.ts`
- 전제: 공통 준비(integration, 웹)의 fixture 빌드 산출물.
- 동작: 스크립트를 돌리지 않는 HTTP 요청(`request.get('/schools/7010001')`)으로 HTML 을 받아 파싱한다.
- 관측 결과: 응답 200 이다. `data-ux-key="ux.toy_venture_go_r3.06.page_title"` 문구에 `'예시초등학교'` 가 있다. `06.closure_item` 문구 목록에 `'2027-05-03 재량휴업일'` 이 있고 어느 `06.closure_item` 에도 `'2027-05-06'` 이 없다. `06.partial_list` 문구에 `'일부 학년만 쉬는 날'` 이 있고 그 안 `06.partial_item` 문구가 `'2027-05-04 학년 체험학습 휴업(1·2학년)'` 이다. `06.data_date` 문구가 `'NEIS 자료 2027-04-28 기준'`, `06.school_notice` 문구가 `'학교 공지로 날짜를 확인하세요'` 다. 주소 꼴이 지난 반복과 같아 `out/schools/7010001.html` 이 있고 `out/sitemap.xml` 에 `/schools/7010001` 로 끝나는 `<loc>` 이 있다. 같은 값을 빌드 없이 TC-029 가 본다.

### TC-toy-venture-go-r3-014 학교별 안내 페이지의 구간 안내가 새 규칙을 따른다
verifies: AC-toy-venture-go-r3-014; oracle: integration

- 게이트: CIC-0010, `guidePage.spec.ts`
- 전제: TC-013 과 같다.
- 동작: 브라우저로 `/schools/7010001` 을 연다.
- 관측 결과: `06.break_item` 이 정확히 1개이고 문구가 `'2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요'` 다. 어느 `06.break_item` 에도 `'2027-05-04'`·`'2027-05-05'` 가 없다.

### TC-toy-venture-go-r3-015 학교별 안내 페이지에서 계산하면 같은 결과가 나온다
verifies: AC-toy-venture-go-r3-015; oracle: widget

- 게이트: CIC-0009, `test/acceptance/r3/guideCalculator.test.tsx`
- 전제: 저장된 학교가 없다. `fakeApi.fetchCalendar` 는 `calA`. `MemoryPlannerApp` 을 `initialPath="/schools/7010001"`, `guideSchool={school}` 로 그린다.
- 동작: `toyVentureGoR306SelectedSchool` 문구를 확인하고 `toyVentureGoR306LeaveDaysInput` 에 `'2'` 를 넣어 `toyVentureGoR306CalculateButton` 을 누른다.
- 관측 결과: 누르기 전 `toyVentureGoR306SelectedSchool` 문구에 `'예시초등학교'` 가 있다. `fakeApi.fetchCalendar` 호출 인자가 `(school, '2027-05-01')` 이다. `currentPath()` 가 정확히 `'/result'` 이고 `toyVentureGoR302BreakRange` 문구가 `'2027-05-01 ~ 2027-05-03, 3일'`(TC-003 과 같다), `toyVentureGoR302ClosureItem`·`toyVentureGoR302PartialItem` 문구가 TC-005 와 같다. `currentPath()` 와 `onNavigate` 가 받은 `/schools/` 밖 경로에 `'7010001'`·`'예시초등학교'` 가 없다.

### TC-toy-venture-go-r3-016 서버 응답이 날짜 행마다 새 칸을 넘긴다
verifies: AC-toy-venture-go-r3-016; oracle: integration

- 게이트: CIC-0003, `test/acceptance/toy_venture_go_r3/calendar_rows_test.dart`(`@Tags(['acceptance'])`)
- 전제: 공통 준비(integration, 서버). `InMemoryReportStore()` 를 넣은 `createApiHandler`.
- 동작: 지난 반복과 같은 본문(시험 학교의 시도교육청 코드·학교 코드)으로 `POST /api/calendar` 를 부르고 응답 JSON 을 푼다. 함께 `PlannerCalendar.fromJson` 으로 되읽고, `scheduleRows` 칸을 뺀 JSON 도 `fromJson` 으로 읽는다.
- 관측 결과: 상태 200. 최상위 키에 `scheduleEnd`·`schoolClosures`·`holidays`·`scheduleRows` 가 모두 있고 `scheduleEnd` 가 `'2027-05-09'`, `schoolClosures` 가 `['2027-05-03', '2027-05-04']`, `holidays` 에 `'2027-05-05'` 가 있다(지난 반복 값 그대로). `scheduleRows` 길이가 9 이고 순서가 NEIS 행 순서다. `date` 가 `'2027-05-04'` 인 행이 정확히 `{ "date": "2027-05-04", "category": "휴업일", "eventName": "학년 체험학습 휴업", "grades": ["Y","Y","N","N","N","N"], "loadedAt": "20270428101500" }` 다. 빈 행(05-01)은 `category`·`eventName`·`loadedAt` 이 `null` 이고 `grades` 가 `null` 여섯 칸이다. 되읽은 `PlannerCalendar.scheduleRows[3].category` 가 `'휴업일'` 이고 칸 없는 JSON 을 읽은 `scheduleRows` 는 빈 목록이다.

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

### TC-toy-venture-go-r3-022 결과 화면 아래 가격 안내와 사전 등록이 지난 반복처럼 동작한다
verifies: AC-toy-venture-go-r3-022; oracle: widget; observes: EVT-toy-venture-go-r3-05, EVT-toy-venture-go-r3-06, EVT-toy-venture-go-r3-07

- 게이트: CIC-0009, `test/acceptance/r3/alertPanel.test.tsx`
- 전제: 동의한 상태, 「시험 자료 A」, `fakeApi.preregister` 는 바로 성공한다.
- 동작: `openResult(2)` 뒤 `toyVentureGoR302AlertTitle` 문구를 확인하고 `toyVentureGoR302PricingOpenButton` 을 누른다. `toyVentureGoR303PurchaseButton` 을 누른다. `toyVentureGoR303PrivacyCheckbox` 에 표시하고 `toyVentureGoR303EmailInput` 에 `'parent@example.com'` 을 넣어 `toyVentureGoR303SignupButton` 을 누르고 `toyVentureGoR303SignupDone` 을 기다린다.
- 관측 결과: 알림 칸 제목이 `'학사일정이 바뀌면 알려 드려요'` 이고 두 목록(`toyVentureGoR302ClosureList`·`toyVentureGoR302PartialList`)이 있는 결과 화면에서도 보인다. 가격 보기 뒤 `toyVentureGoR303PricingTitle` 문구에 `'학년도 알림 이용권 3,900원'` 이 있고 `toyVentureGoR303PurchaseButton`·`toyVentureGoR303EmailInput` 이 있다. 구매 버튼 뒤 `currentPath()` 가 `'/result'` 이고 `toyVentureGoR303PurchaseNotice` 문구에 `'아직 결제를 받지 않아요'` 가 있으며 `document.activeElement` 의 `data-ux-key` 가 `'ux.toy_venture_go_r3.03.email_input'` 이다. `fakeApi.preregister` 호출이 정확히 1회이고 인자가 `'parent@example.com'` 이며 `toyVentureGoR303SignupDone` 문구가 `'등록됐어요'` 다. `transport.sent` 의 이름에서 `school_select_view`·`plan_calculated` 를 뺀 목록이 정확히 `['pricing_view', 'purchase_intent_click', 'alert_signup_submit']` 이고 세 항목의 `params` 에 `'parent@example.com'`·`'7010001'`·`'예시초등학교'` 가 없다.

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

### TC-toy-venture-go-r3-026 GA4 요청에 학교 정보와 이메일이 없다
verifies: AC-toy-venture-go-r3-026, NFR-toy-venture-go-r3-01; oracle: integration

- 게이트: CIC-0010, `e2e/acceptance/r3/ga4Leak.spec.ts`
- 측정 방법: 공통 준비(integration, 웹), 가짜 측정 ID 빌드, `ga4Log`, `apiLog`. `/` 에서 동의하고 `e2eCalculate(page)`(AC-017 동작). 결과 화면에서 신고 링크 → 결과로 돌아오기 → 다시 신고 링크 → 사유 「학사일정이 틀렸어요」 와 이름 `'2027년 5월 4일'` 버튼을 골라 보내기 → 접수 안내 대기 → 결과로 돌아오기 → 신고 링크 → 「추천이 우리 집과 맞지 않아요」 로 보내기(AC-018 동작). 결과로 돌아와 가격 보기, 구매 버튼, 동의 칸 표시와 `'parent@example.com'` 사전 등록(AC-022 동작)을 한다. 마지막 수집 요청 뒤 5초 기다린다.
- 기준값: `ga4Log` 의 수집 요청에 `en=plan_calculated`·`en=schedule_report_submit`·`en=pricing_view` 가 있고, 쌓은 모든 GA4 요청의 URL(디코딩한 값)과 `postData` 에서 `'7010001'`·`'예시초등학교'`·`'parent@example.com'`(URL 인코딩 꼴 `parent%40example.com` 포함)이 나오는 횟수가 0 이다. 함께 `apiLog` 의 `POST /api/reports` 본문 두 건의 키가 `reason`·`wrong_date`·`date_kind` 뿐이다(ADR-0007 2절 부연 10).

### TC-toy-venture-go-r3-027 375 픽셀 너비에서 바뀐 화면의 가로 넘침이 없다
verifies: AC-toy-venture-go-r3-027, NFR-toy-venture-go-r3-02; oracle: integration

- 게이트: CIC-0010, `e2e/acceptance/r3/overflow.spec.ts`
- 측정 방법: viewport `{ width: 375, height: 812 }` 에서 동의 안내 판이 떠 있는 빈 저장소 상태로 (가) `e2eCalculate(page)` 뒤 `/result`(두 목록·자료 날짜가 보이는 상태) (나) 신고 링크로 간 `/report` 에서 이름 `'2027년 5월 4일'` 버튼을 누른 상태 (다) `/schools/7010001` 을 차례로 열고 각각 `document.documentElement.scrollWidth` 를 읽는다. (나)에서는 `ux.toy_venture_go_r3.04.date_kind` 가 보이는지도 확인한다.
- 기준값: 세 값이 모두 375 이하다.

### TC-toy-venture-go-r3-028 ui_lint 의 색 리터럴 위반이 0 건이다
verifies: AC-toy-venture-go-r3-028, NFR-toy-venture-go-r3-03; oracle: device_manual; web-path: /result

- 측정 방법: 구현 PR 머지 뒤 Source 저장소에서 사람이 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 를 돌린다. `ui_lint` 는 하네스 스크립트라 Source CI 에 없다(ADR-0007 7절 「CI 체크로 두지 않는 것」). 이어 배포 미리보기나 로컬 운영 빌드에서 시험 학교로 계산한 결과 화면을 열어 두 목록의 날짜 표시(빨강 굵은 날짜·점선 테두리 날짜)와 자료 날짜 도장이 테마 토큰 색으로 그려지는지 눈으로 본다.
- 기준값: 출력에 `raw_color` 줄이 0 줄이다. 출력 전체를 SGN 에 붙인다.

### TC-toy-venture-go-r3-029 학교별 안내 페이지 문구를 빌드 없이 만든다
verifies: AC-toy-venture-go-r3-013, AC-toy-venture-go-r3-014; oracle: widget

- 게이트: CIC-0009, `test/acceptance/r3/guideLines.test.ts`
- 전제: `builtOn = '2027-05-01'`, `guideSchool = { school, calendar: calA }`, `guideD = { school, calendar: calD }`.
- 동작: `guideLines(guideSchool, builtOn)`, `guideLines(guideD, builtOn)` 를 부른다. `scheduleRows` 를 담은 fixture 파일을 임시로 써서 `createFixtureGuideDataSource(<임시 파일>)` 의 `load(builtOn)` 을 부른다.
- 관측 결과: `guideSchool` 결과가 정확히 `{ closures: ['2027-05-03 재량휴업일'], partials: ['2027-05-04 학년 체험학습 휴업(1·2학년)'], breaks: ['2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요'], dataDate: '2027-04-28' }` 다. `guideD` 결과의 `dataDate` 가 `null` 이고 나머지 세 목록은 `guideSchool` 과 같다. fixture 소스가 돌려준 학교의 `calendar.scheduleRows` 길이가 9 다. 이 TC 는 하네스가 셀 수 있는 vitest 층에서 TC-013·014 의 핵심을 다시 본다(N절).

### TC-toy-venture-go-r3-030 신고 접수 경로가 날짜와 종류를 받아 저장한다
verifies: AC-toy-venture-go-r3-010; oracle: integration

- 게이트: CIC-0003, `test/acceptance/toy_venture_go_r3/report_route_test.dart`(`@Tags(['acceptance'])`)
- 전제: 공통 준비(integration, 서버), `reports = InMemoryReportStore()`.
- 동작: `POST /api/reports` 를 (가) `{"reason":"wrong_schedule","wrong_date":"2027-05-04","date_kind":"partial_grade"}` (나) `{"reason":"not_fit","wrong_date":null,"date_kind":null}` (다) `{"reason":"wrong_schedule","wrong_date":"2027/05/04","date_kind":"partial_grade"}` (라) `{"reason":"wrong_schedule","wrong_date":"2027-05-04","date_kind":"weekend"}` (마) `{"reason":"bug","wrong_date":null,"date_kind":null}` 로 차례로 보낸다.
- 관측 결과: (가)·(나) 는 상태 201, 본문 `{}` 다. (다)·(라)·(마) 는 상태 400, 본문 `{"error":"bad_request"}` 다. `reports.documents` 가 2개이고 첫 문서가 정확히 `{ reason: 'wrong_schedule', wrong_date: '2027-05-04', date_kind: 'partial_grade', received_on: '2027-05-01' }`, 둘째가 `{ reason: 'not_fit', wrong_date: null, date_kind: null, received_on: '2027-05-01' }` 다. 두 문서의 키가 이 넷뿐이다.

### TC-toy-venture-go-r3-031 실제 브라우저에서 동의 전후·거절에 따라 새 이벤트가 나가고 막힌다
verifies: AC-toy-venture-go-r3-020, AC-toy-venture-go-r3-021; oracle: integration; observes: EVT-toy-venture-go-r3-01, EVT-toy-venture-go-r3-02, EVT-toy-venture-go-r3-03, EVT-toy-venture-go-r3-04

- 게이트: CIC-0010, `e2e/acceptance/r3/consent.spec.ts`
- 전제: 공통 준비(integration, 웹), 가짜 측정 ID 빌드, `ga4Log`.
- 동작: (동의) 빈 context 에서 동의 안내를 누르지 않고 `e2eCalculate(page)` 한 뒤 신고 링크로 가서 「학사일정이 틀렸어요」 와 `'2027년 5월 4일'` 버튼을 골라 보내고 접수 안내를 기다린다. 5초 기다린 뒤 `[data-sdlc-consent=accept]` 를 누르고 5초 기다린다. (거절) 다른 빈 context 에서 `[data-sdlc-consent=reject]` 를 누른 뒤 같은 계산·날짜를 고른 신고·가격 보기·구매 버튼·사전 등록을 하고 새 페이지로 `/` 를 다시 열어 계산을 한 번 더 한다.
- 관측 결과: (동의) 누르기 전 `ga4Log` 0건(gtag.js 요청 포함)이다. 누른 뒤 수집 요청의 이벤트 이름에 `school_select_view`·`plan_calculated`·`schedule_report_click`·`schedule_report_submit` 이 각각 정확히 1개다. `plan_calculated` 의 매개변수 문자열에 `closure_days` 값 1·`partial_grade_days` 값 1·`data_load_date` 값 `2027-04-28` 이, `schedule_report_submit` 에 `wrong_date` 값 `2027-05-04`·`date_kind` 값 `partial_grade` 가 있다. (거절) 처음부터 다시 연 페이지의 계산까지 `ga4Log` 0건이다.

### TC-toy-venture-go-r3-101 운영 첫 화면과 결과 화면에 새 표시가 보인다
verifies: AC-toy-venture-go-r3-007; oracle: device_manual; web-path: /; phase: post_deploy

- 전제: S6 가 서버와 Hosting 을 운영에 배포했다. release.json 스모크 `{"path": "/", "expect_text": "가족 연휴 계산기"}` 와 같은 확인에 결과 화면 확인을 더한다. 운영 서버(`scheduleRows` 를 주는 새 리비전)와 실제 NEIS 자료가 있어야 관측된다.
- 동작: 운영 사이트 `/?sdlc_smoke=1` 을 Chrome 으로 열고 서울의 초등학교 하나를 골라 연차 2 로 계산한다.
- 관측 결과: 첫 화면 문서 제목과 머리글에 `'가족 연휴 계산기'` 가 있다. 결과 화면에 `'NEIS 자료 '` 로 시작해 `' 기준'` 으로 끝나는 자료 날짜(날짜가 배포일 이전)와 `'학교 공지로 날짜를 확인하세요'` 가 함께 보이고 `'자료 날짜를 확인하지 못했어요'` 는 없다. 두 화면을 SGN 에 붙인다.

### TC-toy-venture-go-r3-102 운영 서비스 안내 화면과 학교별 안내 페이지가 열린다
verifies: AC-toy-venture-go-r3-013; oracle: device_manual; web-path: /about; phase: post_deploy

- 전제: S6 배포가 끝났다. release.json 스모크 `{"path": "/about", "expect_text": "학교 공지로 날짜를 확인하세요"}` 와 같은 확인에 운영 안내 페이지 확인을 더한다. 운영 빌드가 서버에서 받은 학교 목록이 있어야 관측된다.
- 동작: 운영 사이트 `/about` 을 Chrome 으로 연다. 운영 `sitemap.xml` 에서 `/schools/` 아래 주소 하나를 골라 `curl -s` 로 받는다.
- 관측 결과: `/about` 에 `'학교 공지로 날짜를 확인하세요'` 와 머리글 `'가족 연휴 계산기'` 가 보인다. 받은 안내 페이지 HTML 에 `data-ux-key="ux.toy_venture_go_r3.06.data_date"`(문구 `'NEIS 자료 '` 로 시작)나 `06.data_date_unknown` 가운데 하나와 `06.school_notice` 가 있다. 화면과 HTML 일부를 SGN 에 붙인다.

### TC-toy-venture-go-r3-103 동의한 운영 세션에서 GA4 가 session_start 와 school_select_view 를 받는다
verifies: AC-toy-venture-go-r3-020; oracle: device_manual; web-path: /; observes: EVT-toy-venture-go-r3-08, EVT-toy-venture-go-r3-01; phase: post_deploy

- 전제: S6 배포가 끝났고 GA4 속성에 측정 ID 가 이어졌다. 사람이 GA4 DebugView 나 실시간 보고서를 연다.
- 동작: 저장소를 비운 Chrome 창에서 운영 사이트 `/?sdlc_smoke=1` 을 열고 동의를 누른다.
- 관측 결과: GA4 실시간·DebugView 에 그 세션의 `session_start` 와 `school_select_view` 가 하나씩 보이고 이벤트의 `page_location` 이 `/?sdlc_smoke=1` 로 끝난다. 화면을 SGN 에 붙인다.

## 3. 비기능 검증

NFR 셋은 모두 TC 로 덮는다. 항목은 번호 순서를 지키려고 2절에 두었다.

- NFR-toy-venture-go-r3-01(GA4 로 학교 정보·이메일 0회): TC-toy-venture-go-r3-026(integration, 가로챈 GA4 요청 전부의 탐지 문자열 0회). widget 층에서도 TC-017·018·022 가 이벤트 매개변수에 탐지 문자열이 없는지 본다.
- NFR-toy-venture-go-r3-02(375px 가로 넘침 0px): TC-toy-venture-go-r3-027(integration, `scrollWidth` 375 이하).
- NFR-toy-venture-go-r3-03(`raw_color` 0건): TC-toy-venture-go-r3-028(device_manual, 사람이 `ui_lint` 를 돌린다).

## 4. 실행 환경

- 웹 앱 루트: Source `apps/holiday-planner-web/`. 시험 명령은 ADR-0007 7절 CIC-0009·CIC-0010 과 같다. Node 22 LTS, `package-lock.json` 고정 판의 vitest·@testing-library/react·@testing-library/user-event·jsdom·@playwright/test·serve.
- widget TC 파일: `apps/holiday-planner-web/test/acceptance/r3/*.test.ts(x)`. vitest 환경 jsdom.
- integration(웹) TC 파일: `apps/holiday-planner-web/e2e/acceptance/r3/*.spec.ts`, fixture `e2e/acceptance/fixtures/guide-data.json`(지난 반복 파일에 `scheduleRows` 를 더함). 브라우저 chromium.
- integration(서버) TC 파일: Source 루트 `test/acceptance/toy_venture_go_r3/*_test.dart`, `@Tags(['acceptance'])`. Flutter 판은 ADR-0002 고정 판, CIC-0003 명령.
- 시계: widget 은 `today="2027-05-01"` 을 주입하고 실제 시계를 읽지 않는다. 웹 integration 빌드는 `HOLIDAY_PLANNER_TODAY=2027-05-01`, 브라우저는 `page.clock.setFixedTime('2027-05-01T09:00:00+09:00')`. 서버는 `createApiHandler(today: ...)` 로 2027-05-01 을 준다.
- device_manual: Chrome 최신판(데스크톱), 배포 미리보기·로컬 운영 빌드(TC-028)나 운영 사이트(TC-101~103). TC-102 는 `curl`.
- 테스트 루트: Product `pipeline.yaml` 의 `trace.test_roots` 는 지금 `["test/", "integration_test/"]` 다. 서버 TC(016·030)는 `test/` 아래라 덮이지만 웹 TC 는 `apps/holiday-planner-web/test/`·`apps/holiday-planner-web/e2e/` 아래라 덮이지 않는다. 지난 반복과 같은 N절 상류 확인 요청이다.

## 5. 회귀 보존

- Flutter 체크 CIC-0001·CIC-0002 가 green 이어야 한다. 서버 응답에 `scheduleRows` 를 더해 본문 전체를 같음으로 견주는 지난 서버 처리기 시험과 toy-venture-go 서버 인수 시험이 기대값을 바꿔야 한다. 그 일은 서버 task 가 같은 PR 에서 한다(ADR-0007 2절 부연 3). 그 시험들은 검색·사전 등록 경로 뜻이 그대로여서 기대값 칸 하나 밖은 바꾸지 않는다.
- 지난 반복 웹 인수 시험(`test/acceptance/*`, `e2e/acceptance/*` 의 TC-toy-venture-go-r2-NNN)은 첫 task 가 아래처럼 나눈다(ADR-0007 2절 부연 13). 남기는 TC 는 테스트 이름의 TC-ID 를 그대로 두고 Key 상수만 `toyVentureGoR3*` 로 옮긴다.
  - Key 만 옮겨 남김: r2 TC-001~007·009~012(계산 규칙 `planBreak` 와 결과 화면 기본 표시. `cal006` 처럼 `scheduleRows` 없는 자료는 옛 서버 응답 경로(부연 6)로 같은 결과가 나온다), 014~017(알림·사전 등록), 020(「빈 학교」 안내 페이지), 021·022·024·025·026·027·029·030~037·040.
  - 대체해 지움: r2 TC-008(지운 `dayKind` 를 부름. r3 TC-001·003 이 대신함), 013(`submitReport` 인자 꼴. r3 TC-010·012), 018·019·041(안내 페이지 휴업일 줄 꼴과 `closureEntries`. r3 TC-013·014·029), 028(`plan_calculated` 매개변수 넷. r3 TC-017).
  - r2 device_manual TC(023·038·039·101~103)는 지난 반복 서명으로 끝났고 옮기지 않는다.
- 사전 등록 접수 경로의 저장 문서와 본문 꼴(`email`·`consent`)은 바뀌지 않는다(REQ-toy-venture-go-r3-012). r3 TC-022 와 남긴 r2 TC-016 이 본다.
- fixture 파일을 바꾸는 task 는 그 파일을 읽는 남긴 r2 e2e TC(020·022·024·025·035~037·040)를 함께 green 으로 둔다(ADR-0007 7절).

## 이 계획의 배정 (원문 아님)

- 5절 「첫 task 가 나눈다」 와 fixture 변경은 TASK-0d(QA)가 한다. r2 인수 시험이 QA 소유라서다(INDEX N절).
- 이 task 는 r3 TC 만 쓴다. 공통 준비는 TASK-0d 의 `test/acceptance/r3/r3Helpers.tsx`·`e2e/acceptance/r3/r3E2eHelpers.ts`·`test/acceptance/toy_venture_go_r3/fakes.dart` 다.
