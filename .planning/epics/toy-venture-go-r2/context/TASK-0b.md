---
doc-type: task-context
created: 2026-10-31
last-reviewed: 2026-10-31
status: active
epic-key: toy-venture-go-r2
task-id: TASK-0b
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
related:
  - .planning/epics/toy-venture-go-r2/tasks/TASK-0b.md
supersedes: null
superseded-by: null
---

# TASK-0b 맥락: 테스트 계획 1~5절

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 테스트 계획(`epics/toy-venture-go-r2/test-plan.md`, brief 4절 승인 blob `8292d2b0`)의 1~5절을 옮긴 사본이다. 정본은 Product 의 테스트 계획이다. 링크 줄(`verifies`·`oracle`·`observes`·`web-path`)도 원문 그대로다.

코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-toy-venture-go-r2-006 연차 2일로 휴업일 둘을 이어 5일 구간', ...)`, Playwright 는 `test('TC-toy-venture-go-r2-018 ...', ...)`. oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.

## 1. 범위와 전략

- 대상은 PRD 의 AC-toy-venture-go-r2-001~039 와 NFR-toy-venture-go-r2-01~04 다. AC 마다 같은 번호의 TC 하나(TC-toy-venture-go-r2-001~039)를 두고, 같은 AC 를 다른 층에서 한 번 더 봐야 하는 것에 TC-toy-venture-go-r2-040·041 을 더한다. 배포 뒤에만 볼 수 있는 것은 device_manual TC(023·038·039·103)와 release.json 스모크 TC(101·102)로 덮는다.
- NFR 은 TC 로 덮는다: NFR-toy-venture-go-r2-01 은 TC-036, 02 는 TC-037, 03 은 TC-038, 04 는 TC-039 가 `verifies` 로 함께 가리킨다(3절).
- 층 나누기(ADR-0005 6절 끝 「시험이 화면을 띄우는 꼴」 과 7절 CIC-0009·CIC-0010):
  - widget: vitest + Testing Library(jsdom). `MemoryPlannerApp` 을 가짜 `PlannerApi`·`createMemoryPlannerStore()`·`ConsentGatedAnalytics`(transport 는 `RecordingTransport`)로 띄운다. 계산 규칙을 보는 TC 는 같은 시험 안에서 순수 함수(`planBreak`·`parseLeaveDays`·`validateSignup`·`normalizeSearchQuery`·`guideLines`)도 부른다. 파일은 `apps/holiday-planner-web/test/acceptance/` 아래이고 비필수 job `CIC-0009 web acceptance` 가 돌린다. 필수 체크 CIC-0008 과 로컬 게이트는 `--exclude '**/acceptance/**'` 로 뺀다.
  - integration: Playwright(chromium). fixture 로 정적 내보내기한 `out/` 을 `serve` 로 띄우고 `page.route` 로 `/api/**` 와 GA4 요청을 가로챈다. 실제 브라우저·빌드 산출물·네트워크가 있어야 관측되는 AC 다. 파일은 `apps/holiday-planner-web/e2e/acceptance/` 아래이고 비필수 job `CIC-0010 web e2e acceptance` 가 돌린다.
  - golden: 두지 않는다. 배치·색을 픽셀로 요구하는 AC 가 없다. 골든 판정은 CIC-0009 리포트만 쓰므로(ADR-0005 7절) 그쪽에도 골든을 두지 않는다.
  - device_manual: 배포 미리보기나 운영 사이트에서 사람이 Chrome 으로 본다. 링크 줄의 `web-path` 가 찍을 경로다.
- baseline: 앱을 Next.js 로 새로 만들므로 모든 TC 가 새 동작을 본다. `baseline: green` 을 단 TC 가 없다. TASK-0b 가 시험을 쓴 뒤 구현 전까지 자동 TC 는 모두 red 여야 한다.
- 이벤트(design-qa-05·06): analytics-spec 의 EVT 마다 그 이벤트가 나는지 보는 TC 가 `observes` 로 잇는다. EVT-01 은 TC-026·030·040, EVT-02 는 TC-028, EVT-03~06 은 TC-029, EVT-07(GA4 자동 `session_start`)은 TC-103 이다. criteria.json 의 지표와 조기 중단이 쓰는 이벤트(`plan_calculated`·`school_select_view`·`pricing_view`·`alert_signup_submit`·`schedule_report_click`·`session_start`)가 모두 여기 든다.

공통 준비(widget):

- 날짜: `today="2027-05-01"`(토요일). 2027-05-01 토, 02 일, 03 월, 04 화, 05 수, 06 목, 07 금, 08 토, 09 일이다.
- 시험 학교 `school`: `{ schoolCode: '7010001', officeCode: 'B10', officeName: '서울특별시교육청', name: '예시초등학교', level: 'elementary' }`. 학교 코드 `'7010001'` 과 이름 `'예시초등학교'` 는 주소·GA4 누출 검사에 쓰는 탐지 문자열이다.
- 「AC-006 자료」 `cal006`: `{ scheduleEnd: '2027-05-09', schoolClosures: ['2027-05-03', '2027-05-04'], holidays: ['2027-05-05'] }`.
- `fakeApi`: 시험 파일 안의 `PlannerApi` 구현. 메서드마다 받은 인자를 호출 목록에 쌓고, 시험이 정한 값을 돌려주거나, 시험이 쥔 deferred promise 로 응답을 늦추거나, `new PlannerOffline()`·`new PlannerServerError(500)` 을 던진다.
- `store = createMemoryPlannerStore()`, `transport = new RecordingTransport()`, `analytics = new ConsentGatedAnalytics({ store, createTransport: spy(() => transport), pageLocation: () => 'https://test.local' + currentPath() })`. `MemoryPlannerApp` 은 경로를 메모리로만 바꾸고 jsdom 의 `location` 을 바꾸지 않는다(ADR-0005 6절). 그래서 기본값 `currentPageLocation()` 대신 `currentPath()` 를 읽는 `pageLocation` 을 주입해 이벤트가 쌓일 때의 화면 경로를 `RecordingTransport.sent[].pageLocation` 으로 관측한다. 「다시 들어오기」 는 `unmount()` 뒤 같은 `store` 와 새 `fakeApi`·새 `RecordingTransport`·새 `ConsentGatedAnalytics` 로 `MemoryPlannerApp` 을 다시 그리는 것이다(ADR-0005 6절 `createMemoryPlannerStore`).
- 요소 찾기: `container.querySelector(byUxKey(<상수>))`(여럿이면 `querySelectorAll`). 상수 이름은 `src/ui/uxKeys.ts` 의 이름(계약 5절 Dart 식별자 규칙)이다. 예: `ux.toy_venture_go_r2.02.break_range` → `toyVentureGoR202BreakRange`. 문구는 요소의 `textContent` 를 공백을 접어 비교한다. 버튼을 누를 수 없는지는 `disabled` 속성으로 본다.
- 결과 화면 열기 `openResult(leave, calendar = cal006)`: `store.saveSchool(school)` 뒤 `initialPath="/"` 로 그리고 `toyVentureGoR201LeaveDaysInput` 에 `String(leave)` 를 넣고 `toyVentureGoR201CalculateButton` 을 누른 뒤 `currentPath()` 가 `'/result'` 가 될 때까지 기다린다. `fakeApi.fetchCalendar` 는 `calendar` 를 돌려준다.
- 동의 상태 만들기: 동의한 상태는 그리기 전에 `store.saveConsent('granted')`, 거절은 `'denied'`, 고르지 않음은 아무것도 하지 않는다.

공통 준비(integration):

- 빌드: CIC-0010 명령대로 `HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm run build`. fixture 파일 꼴은 ADR-0005 6절 `createFixtureGuideDataSource` 다. 학교 둘을 둔다.
  - `school`(위와 같다)과 `cal006`.
  - 「빈 학교」 `{ schoolCode: '7010004', officeCode: 'B10', officeName: '서울특별시교육청', name: '예시중앙초등학교', level: 'elementary' }` 와 `{ scheduleEnd: '2027-05-09', schoolClosures: [], holidays: [] }`. 계산 기간 안 아이 휴일 구간이 2일짜리 둘(05-01~02, 05-08~09)뿐이라 3일 이상 구간과 휴업일이 없다.
- 측정 ID: job 안에서만 쓰는 가짜 값 `G-TESTONLY00` 을 `GA4_MEASUREMENT_ID` 로 빌드에 준다(AC-025~027·037·040 에만 필요).
- 띄우기: `npx serve out -l <포트>` 를 Playwright `webServer` 로 띄운다. 페이지마다 새 browser context(저장소 빈 상태)에서 시작한다.
- `/api/**` 가로채기: `POST /api/schools/search` 는 `[school]`, `POST /api/calendar` 는 `cal006`, `POST /api/preregistrations` 는 201 빈 본문, `POST /api/reports` 는 204 를 준다. JSON 키는 ADR-0005 6절 `School`·`PlannerCalendar` 인터페이스와 같다. 받은 요청(방법·경로·본문)을 쌓는다.
- GA4 가로채기 `ga4Log`: `**googletagmanager.com/**`·`**google-analytics.com/**`·`**analytics.google.com/**` 로 가는 모든 요청을 쌓는다(URL 과 `postData`). `gtag/js` 는 네트워크로 그대로 보내고(`route.continue()`), 수집 요청(`/g/collect`)은 쌓은 뒤 204 로 끝내 실제 GA4 로 보내지 않는다. 한 수집 요청이 여러 이벤트를 묶을 수 있어 이벤트 수는 URL 쿼리와 본문 줄마다 `en=` 값을 세어 얻는다.

## 2. 테스트 케이스

### TC-toy-venture-go-r2-001 띄어 쓴 학교 이름과 붙여 쓴 학교 이름이 같은 목록을 낸다
verifies: AC-toy-venture-go-r2-001; oracle: widget

- 게이트: CIC-0009, `test/acceptance/schoolSearch.test.tsx`
- 전제: 저장된 학교가 없다. `fakeApi.searchSchools(q)` 는 `q === '한빛초등학교'` 일 때 `[{schoolCode:'7010101', officeCode:'B10', officeName:'서울특별시교육청', name:'한빛초등학교', level:'elementary'}, {schoolCode:'7150101', officeCode:'C10', officeName:'부산광역시교육청', name:'한빛초등학교', level:'elementary'}]`, 그 밖에는 `[]` 를 돌려준다.
- 동작: `toyVentureGoR201SchoolSearchInput` 에 `'한빛 초등학교'` 를 넣고 `toyVentureGoR201SchoolSearchButton` 을 누른다. 목록 줄 문구를 적어 둔 뒤 칸을 지우고 `'한빛초등학교'` 로 다시 검색한다.
- 관측 결과: `fakeApi.searchSchools` 호출 인자가 차례로 `'한빛초등학교'`, `'한빛초등학교'` 다. 첫 검색 뒤 검색 칸의 `value` 는 `'한빛 초등학교'` 그대로다. `toyVentureGoR201SchoolResultList` 안의 줄이 두 번 모두 2개이고 줄마다 `'한빛초등학교'`·교육청 이름(`'서울특별시교육청'`, `'부산광역시교육청'`)·`'초등학교'`(`schoolLevelLabel('elementary')`)가 있으며 두 검색의 줄 문구 목록이 같다. `toyVentureGoR201SchoolPickButton` 이 2개다. 함께 `normalizeSearchQuery(' 한빛 초등학교 ')` 가 `'한빛초등학교'` 다.

### TC-toy-venture-go-r2-002 공백을 빼면 한 글자인 검색어로는 요청하지 않는다
verifies: AC-toy-venture-go-r2-002; oracle: widget

- 게이트: CIC-0009, `schoolSearch.test.tsx`
- 전제: 저장된 학교가 없다.
- 동작: 검색 칸에 `' 한 '` 을 넣고 검색 버튼을 누른다.
- 관측 결과: `fakeApi.searchSchools` 호출 0회. `toyVentureGoR201SearchHint` 문구가 `'두 글자 이상 넣어 주세요'` 다. `toyVentureGoR201SchoolResultList` 가 없다. 함께 `isSearchableQuery(' 한 ')` 가 false, `isSearchableQuery('한 빛')` 이 true, `minSearchLength` 가 2 다.

### TC-toy-venture-go-r2-003 맞는 학교가 없으면 빈 결과 안내가 보인다
verifies: AC-toy-venture-go-r2-003; oracle: widget

- 게이트: CIC-0009, `schoolSearch.test.tsx`
- 전제: `fakeApi.searchSchools` 가 `[]` 를 돌려준다.
- 동작: 검색 칸에 `'없는학교'` 를 넣고 검색한다.
- 관측 결과: `toyVentureGoR201SearchEmpty` 문구가 `'찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요'` 다. `toyVentureGoR201SchoolPickButton` 이 0개다.

### TC-toy-venture-go-r2-004 다시 들어오면 고른 학교가 골라져 있다
verifies: AC-toy-venture-go-r2-004; oracle: widget

- 게이트: CIC-0009, `schoolSearch.test.tsx`
- 전제: `fakeApi.searchSchools` 가 `[school]` 을 돌려준다. 저장된 학교가 없다.
- 동작: `'예시'` 로 검색하고 `toyVentureGoR201SchoolPickButton` 을 누른다. 「다시 들어오기」(같은 `store`)로 `initialPath="/"` 를 다시 그린다.
- 관측 결과: 다시 그린 화면의 `toyVentureGoR201SelectedSchoolLabel` 문구에 `'예시초등학교'` 가 있다. 다시 그린 쪽 `fakeApi.searchSchools` 호출은 0회다. `store.loadSchool()` 의 `schoolCode` 가 `'7010001'` 이다.

### TC-toy-venture-go-r2-005 0~25 정수가 아닌 연차 일수는 계산하지 않는다
verifies: AC-toy-venture-go-r2-005; oracle: widget

- 게이트: CIC-0009, `leaveDays.test.tsx`
- 전제: `store.saveSchool(school)`, `fakeApi.fetchCalendar` 는 `cal006`(AC-toy-venture-go-r2-005, REQ-toy-venture-go-r2-003).
- 동작: `initialPath="/"` 에서 연차 칸에 `'-1'`·`'26'`·`'2.5'` 를 차례로 넣고 그때마다 `toyVentureGoR201CalculateButton` 을 누른다. 그 뒤 `'0'` 을 넣고 누르고, 화면을 `initialPath="/"` 로 다시 그려 `'25'` 를 넣고 누른다(AC-toy-venture-go-r2-005).
- 관측 결과(AC-toy-venture-go-r2-005, ADR-0005 6절 `parseLeaveDays`): 허용 범위를 벗어난 세 번 모두 `currentPath()` 가 `'/'` 이고 `fakeApi.fetchCalendar` 호출이 늘지 않으며 `toyVentureGoR201LeaveDaysHint` 문구가 `'0~25 사이 정수로 넣어 주세요'` 다. `'0'`·`'25'` 는 각각 `currentPath()` 가 `'/result'` 가 된다. 함께 `parseLeaveDays` 가 `'-1'`·`'26'`·`'2.5'`·`''` 에 `null`, `'0'`·`' 25 '` 에 `0`·`25` 를 돌려준다.

### TC-toy-venture-go-r2-006 연차 2일로 휴업일 둘을 이어 5일 구간이 나온다
verifies: AC-toy-venture-go-r2-006; oracle: widget

- 게이트: CIC-0009, `breakPlanner.test.tsx`
- 전제: 「AC-006 자료」.
- 동작: `planBreak({ today: '2027-05-01', scheduleEnd: '2027-05-09', holidays: ['2027-05-05'], schoolClosures: ['2027-05-03', '2027-05-04'], leaveDays: 2 })` 를 부르고, `openResult(2)` 로 화면에서도 계산한다.
- 관측 결과: 반환값이 `{ start: '2027-05-01', end: '2027-05-05', days: 5, leaveDates: ['2027-05-03', '2027-05-04'] }` 다. 결과 화면 `toyVentureGoR202BreakRange` 문구에 `'2027-05-01'`·`'2027-05-05'`·`'5일'` 이 있다.

### TC-toy-venture-go-r2-007 연차 0일이면 길이가 같은 구간 가운데 이른 구간이 나온다
verifies: AC-toy-venture-go-r2-007; oracle: widget

- 게이트: CIC-0009, `breakPlanner.test.tsx`
- 전제: 「AC-006 자료」.
- 동작: TC-006 과 같은 입력에 `leaveDays: 0` 으로 `planBreak` 를 부르고 `openResult(0)` 한다.
- 관측 결과: 반환값이 `{ start: '2027-05-01', end: '2027-05-02', days: 2, leaveDates: [] }` 다. 결과 화면 `toyVentureGoR202BreakRange` 문구에 `'2027-05-01 ~ 2027-05-02'` 와 `'2일'` 이 있고 `'2027-05-08'` 은 없다. `toyVentureGoR202LeaveDates` 안에 날짜 문자열(`2027-` 로 시작하는 낱말)이 없다.

### TC-toy-venture-go-r2-008 수업일에는 연차를 쓰지 않는다
verifies: AC-toy-venture-go-r2-008; oracle: widget

- 게이트: CIC-0009, `breakPlanner.test.tsx`
- 전제: 「AC-006 자료」.
- 동작: `leaveDays: 5` 로 `planBreak` 를 부르고 `openResult(5)` 한다.
- 관측 결과: 반환값이 `{ start: '2027-05-01', end: '2027-05-05', days: 5, leaveDates: ['2027-05-03', '2027-05-04'] }` 다. 결과 화면 `toyVentureGoR202LeaveUsed` 문구가 `'연차 2일 사용'` 이고 `toyVentureGoR202LeaveDates` 문구에 `'2027-05-06'`·`'2027-05-07'` 이 없다. 함께 `dayKind('2027-05-06', input)` 이 `'school'` 이다.

### TC-toy-venture-go-r2-009 결과 화면에 구간·연차 날짜·쓴 일수가 함께 보인다
verifies: AC-toy-venture-go-r2-009; oracle: widget

- 게이트: CIC-0009, `resultScreen.test.tsx`
- 전제: 「AC-006 자료」.
- 동작: `openResult(2)`.
- 관측 결과: 같은 화면에 `toyVentureGoR202BreakRange` 문구 `'2027-05-01 ~ 2027-05-05, 5일'`, `toyVentureGoR202LeaveDates` 문구 `'2027-05-03, 2027-05-04'`, `toyVentureGoR202LeaveUsed` 문구 `'연차 2일 사용'` 이 모두 있다.

### TC-toy-venture-go-r2-010 학사일정이 없는 날짜는 미공개로 표시하고 계산에서 뺀다
verifies: AC-toy-venture-go-r2-010; oracle: widget

- 게이트: CIC-0009, `resultScreen.test.tsx`
- 전제: `cal010 = { scheduleEnd: '2027-05-04', schoolClosures: ['2027-05-03', '2027-05-04'], holidays: ['2027-05-05'] }`(공휴일 자료는 05-05 이후까지 있다).
- 동작: `planBreak({ today: '2027-05-01', ...cal010, leaveDays: 2 })` 를 부르고 `openResult(2, cal010)` 한다.
- 관측 결과: 반환값의 `end` 가 `'2027-05-04'` 이하다(기대 `{ start: '2027-05-01', end: '2027-05-04', days: 4, leaveDates: ['2027-05-03', '2027-05-04'] }`). 결과 화면 `toyVentureGoR202UnpublishedNote` 문구에 `'2027-05-05'` 와 `'학사일정 미공개'` 가 있고 `toyVentureGoR202BreakRange` 문구에 `'2027-05-05'` 가 없다.

### TC-toy-venture-go-r2-011 계산할 학사일정이 없으면 빈 결과 안내가 보인다
verifies: AC-toy-venture-go-r2-011; oracle: widget

- 게이트: CIC-0009, `resultScreen.test.tsx`
- 전제: `cal011 = { scheduleEnd: '2027-04-30', schoolClosures: [], holidays: ['2027-05-05'] }`(오늘 이후 학사일정이 없다).
- 동작: `planBreak({ today: '2027-05-01', ...cal011, leaveDays: 2 })` 를 부르고 `openResult(2, cal011)` 한다.
- 관측 결과: 반환값이 `null` 이다. 결과 화면 `toyVentureGoR202ResultEmpty` 문구가 `'이 학교의 다음 학사일정이 아직 공개되지 않았어요'` 이고 `toyVentureGoR202LeaveDates`·`toyVentureGoR202BreakRange` 가 없다.

### TC-toy-venture-go-r2-012 결과 화면에 공지 확인 안내와 신고 링크가 있다
verifies: AC-toy-venture-go-r2-012; oracle: widget

- 게이트: CIC-0009, `resultScreen.test.tsx`
- 전제: 「AC-006 자료」.
- 동작: `openResult(2)`.
- 관측 결과: `toyVentureGoR202SchoolNotice` 문구가 `'학교 공지로 날짜를 확인하세요'`, `toyVentureGoR202ReportLink` 문구가 `'학사일정 오류 신고'` 다.

### TC-toy-venture-go-r2-013 신고는 사유 하나를 골라야 접수된다
verifies: AC-toy-venture-go-r2-013; oracle: widget

- 게이트: CIC-0009, `report.test.tsx`
- 전제: 「AC-006 자료」, `fakeApi.submitReport` 는 바로 성공한다.
- 동작: `openResult(2)` 뒤 `toyVentureGoR202ReportLink` 를 누른다. 사유를 고르지 않고 `toyVentureGoR204ReportSubmitButton` 을 누른다. `toyVentureGoR204ReasonNotFit` 를 고르고 다시 누른다.
- 관측 결과: 링크를 누른 뒤 `currentPath()` 가 `'/report'` 이고 세 사유 칸의 문구가 `'학사일정이 틀렸어요'`·`'추천이 우리 집과 맞지 않아요'`·`'기타'` 다. 사유 없이 누른 뒤 `fakeApi.submitReport` 호출 0회이고 `toyVentureGoR204ReasonRequired` 문구가 `'사유를 하나 골라 주세요'` 다. 사유를 고르고 누른 뒤 호출이 정확히 1회이고 인자가 `'not_fit'` 이며 `toyVentureGoR204ReportDone` 문구가 `'신고가 접수됐어요'` 다. `currentPath()` 와 `onNavigate` 로 받은 모든 경로에 `'7010001'`·`'예시초등학교'` 가 없다.

### TC-toy-venture-go-r2-014 결과 화면 아래 알림 칸에서 가격 안내가 열린다
verifies: AC-toy-venture-go-r2-014; oracle: widget

- 게이트: CIC-0009, `alertPanel.test.tsx`
- 전제: 「AC-006 자료」.
- 동작: `openResult(2)` 뒤 `toyVentureGoR202AlertTitle` 문구를 확인하고 `toyVentureGoR202PricingOpenButton` 을 누른다.
- 관측 결과: 알림 칸 제목이 `'학사일정이 바뀌면 알려 드려요'`, 가격 보기 버튼 문구가 `'가격 보기'` 다. 누른 뒤 `toyVentureGoR203PricingTitle` 문구에 `'학년도 알림 이용권 3,900원'` 이 있고, `toyVentureGoR203PricingScope` 문구에 `'고른 학교 한 곳'` 과 `'이번 학년도 끝까지 학사일정이 바뀌면 이메일로 알림'` 이 있으며, `toyVentureGoR203PurchaseButton`·`toyVentureGoR203EmailInput`·`toyVentureGoR203PrivacyCheckbox`·`toyVentureGoR203SignupButton` 이 있다. `currentPath()` 는 `'/result'` 그대로다.

### TC-toy-venture-go-r2-015 구매 버튼은 결제 화면으로 가지 않는다
verifies: AC-toy-venture-go-r2-015; oracle: widget

- 게이트: CIC-0009, `alertPanel.test.tsx`
- 전제: 「AC-006 자료」. `vi.spyOn(globalThis, 'fetch')` 로 전역 fetch 호출을 센다.
- 동작: `openResult(2)` 뒤 가격 보기를 열고 `toyVentureGoR203PurchaseButton` 을 누른다.
- 관측 결과: 누른 뒤 `currentPath()` 가 `'/result'` 이고 누른 뒤 `onNavigate` 호출이 없다. 전역 fetch 호출 0회이고 `fakeApi` 의 `preregister`·`submitReport` 호출 0회다. `toyVentureGoR203PurchaseNotice` 문구에 `'아직 결제를 받지 않아요'` 가 있다. `document.activeElement` 의 `data-ux-key` 가 `'ux.toy_venture_go_r2.03.email_input'` 이다.

### TC-toy-venture-go-r2-016 동의하고 올바른 이메일을 넣으면 등록된다
verifies: AC-toy-venture-go-r2-016; oracle: widget

- 게이트: CIC-0009, `alertPanel.test.tsx`
- 전제: 「AC-006 자료」, `fakeApi.preregister` 는 바로 성공한다. HTTP 층 확인용으로 `createHttpPlannerApi({ fetchImpl })` 를 따로 만든다. `fetchImpl` 은 받은 요청을 쌓고 201 을 준다.
- 동작: `openResult(2)` 뒤 가격 보기를 열고 `toyVentureGoR203PrivacyCheckbox` 에 표시하고 `toyVentureGoR203EmailInput` 에 `'parent@example.com'` 을 넣어 `toyVentureGoR203SignupButton` 을 누른다. 따로 `httpApi.preregister('parent@example.com')` 를 부른다.
- 관측 결과: `fakeApi.preregister` 호출이 정확히 1회이고 인자가 `'parent@example.com'` 하나다. `toyVentureGoR203SignupDone` 문구가 `'등록됐어요'` 다. HTTP 층에서 요청이 1회, `POST`, 경로가 `/api/preregistrations` 로 끝나고 JSON 본문의 개인정보 칸이 `email` 하나(`'parent@example.com'`)다. 본문 키는 `email` 과 동의 표지 `consent`(`true`) 뿐이다(ADR-0005 2절 부연 12. N절 상류 확인 요청의 답이 바뀌면 이 줄을 고친다).

### TC-toy-venture-go-r2-017 동의가 없거나 이메일 꼴이 아니면 보내지 않는다
verifies: AC-toy-venture-go-r2-017; oracle: widget

- 게이트: CIC-0009, `alertPanel.test.tsx`
- 전제: 「AC-006 자료」.
- 동작: 가격 안내를 연 뒤 (가) 동의 칸을 비운 채 `'parent@example.com'` 으로 등록을 누른다. (나) 동의 칸에 표시하고 이메일을 `'parent@'` 로 바꿔 등록을 누른다.
- 관측 결과: 두 경우 모두 `fakeApi.preregister` 호출 0회다. (가) 뒤 `toyVentureGoR203PrivacyError` 문구가 `'개인정보 수집·이용에 동의해 주세요'`, (나) 뒤 `toyVentureGoR203EmailError` 문구가 `'이메일 주소를 확인해 주세요'` 다. 함께 `validateSignup({ email: 'parent@example.com', consent: false })` 가 `['consent_missing']`, `validateSignup({ email: 'parent@', consent: true })` 가 `['invalid_email']`, `validateSignup({ email: 'parent@example.com', consent: true })` 가 `[]` 다.

### TC-toy-venture-go-r2-018 학교별 안내 페이지의 처음 받은 HTML 에 내용이 들어 있다
verifies: AC-toy-venture-go-r2-018; oracle: integration

- 게이트: CIC-0010, `e2e/acceptance/guidePage.spec.ts`
- 전제: 공통 준비(integration)의 fixture 빌드 산출물.
- 동작: 스크립트를 돌리지 않는 HTTP 요청(`request.get('/schools/7010001')`)으로 HTML 을 받는다. `out/sitemap.xml` 을 읽는다.
- 관측 결과: 응답 200 이고 `<title>` 에 `'예시초등학교'` 와 `'재량휴업일'` 이 있다. `data-ux-key="ux.toy_venture_go_r2.06.closure_item"` 요소 문구에 `'2027-05-03'`·`'2027-05-04'` 가 있다. `ux.toy_venture_go_r2.06.data_date` 요소 문구에 `'2027-05-01'` 이, `ux.toy_venture_go_r2.06.school_notice` 요소 문구에 `'학교 공지로 날짜를 확인하세요'` 가 있다. `out/sitemap.xml` 에 `/schools/7010001` 로 끝나는 `<loc>` 이 있다. 같은 내용을 빌드 없이 보는 TC-041 이 따로 있다.

### TC-toy-venture-go-r2-019 학교별 안내 페이지가 아이 휴일 구간마다 필요한 연차 일수를 보인다
verifies: AC-toy-venture-go-r2-019; oracle: integration

- 게이트: CIC-0010, `guidePage.spec.ts`
- 전제: TC-018 과 같다.
- 동작: 브라우저로 `/schools/7010001` 을 연다.
- 관측 결과: `ux.toy_venture_go_r2.06.break_item` 요소가 1개이고 문구가 `'2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요'` 다. 페이지 어디에도 `'2027-05-08'` 로 시작하는 구간 줄이 없다.

### TC-toy-venture-go-r2-020 다가오는 휴업일이 없는 학교는 없음 안내를 보인다
verifies: AC-toy-venture-go-r2-020; oracle: integration

- 게이트: CIC-0010, `guidePage.spec.ts`
- 전제: TC-018 과 같다(「빈 학교」 7010004).
- 동작: 브라우저로 `/schools/7010004` 를 연다.
- 관측 결과: `ux.toy_venture_go_r2.06.guide_empty` 문구가 `'다가오는 재량휴업일·방학 정보가 아직 없어요'` 다. `06.closure_item`·`06.break_item` 이 0개다. `06.selected_school`(문구에 `'예시중앙초등학교'`)과 `06.leave_days_input`·`06.calculate_button` 이 보인다.

### TC-toy-venture-go-r2-021 학교별 안내 페이지에서 계산하면 그 학교 결과가 나온다
verifies: AC-toy-venture-go-r2-021; oracle: widget

- 게이트: CIC-0009, `guideCalculator.test.tsx`
- 전제: 저장된 학교가 없다. `fakeApi.fetchCalendar` 는 `cal006`. `MemoryPlannerApp` 을 `initialPath="/schools/7010001"`, `guideSchool={school}` 로 그린다.
- 동작: `toyVentureGoR206SelectedSchool` 문구를 확인하고 `toyVentureGoR206LeaveDaysInput` 에 `'2'` 를 넣어 `toyVentureGoR206CalculateButton` 을 누른다.
- 관측 결과: 누르기 전 `toyVentureGoR206SelectedSchool` 문구에 `'예시초등학교'` 가 있다. `fakeApi.fetchCalendar` 호출 인자가 `(school, '2027-05-01')` 이다. `currentPath()` 가 정확히 `'/result'` 이고 결과 화면 문구가 TC-009 의 세 값과 같다. `currentPath()` 와 `onNavigate` 가 받은 `/schools/` 밖 경로에 `'7010001'`·`'예시초등학교'` 가 없다. `store.loadSchool()` 의 `schoolCode` 가 `'7010001'` 이다.

### TC-toy-venture-go-r2-022 모든 화면에 새 서비스 이름이 보인다
verifies: AC-toy-venture-go-r2-022; oracle: integration

- 게이트: CIC-0010, `serviceName.spec.ts`
- 전제: 공통 준비(integration).
- 동작: `/` 를 열고 학교를 검색해 고르고 연차 2 로 계산해 `/result` 로 간다. 가격 보기를 열고, 신고 링크로 `/report` 에 간다. `/about`, `/schools/7010001` 을 연다.
- 관측 결과: 여섯 화면(UX-01 `/`, UX-02 `/result`, 가격 안내를 연 UX-03, UX-04 `/report`, UX-05 `/about`, UX-06 `/schools/7010001`)마다 `document.title` 에 `'가족 연휴 계산기'` 가 있고 그 화면 번호의 `service_name` 요소(`ux.toy_venture_go_r2.<NN>.service_name`, UX-03 은 펼친 결과 화면의 `02.service_name`) 문구가 `'가족 연휴 계산기'` 다.

### TC-toy-venture-go-r2-023 옛 주소 요청은 새 사이트 같은 경로로 301 을 받는다
verifies: AC-toy-venture-go-r2-023; oracle: device_manual; web-path: /

- 전제: S6 가 새 사이트와 옛 사이트 `sdlc-toy` 의 `redirect_from` 을 배포했다. 운영 `sitemap.xml` 에서 `/schools/` 아래 주소 하나를 고른다.
- 동작: 옛 사이트 기본 주소(`https://sdlc-toy.web.app`)에 대해 `curl -sI` 로 `/` 와 고른 `/schools/<학교 코드>` 를 각각 리디렉트를 따라가지 않고 요청한다.
- 관측 결과: 두 응답 상태가 301 이고 `Location` 머리글이 새 사이트 주소(release.json 의 `site`) 의 같은 경로다. 사람이 두 응답 머리글을 SGN 에 붙인다.

### TC-toy-venture-go-r2-024 새 사이트에 없는 경로는 계산기로 이끈다
verifies: AC-toy-venture-go-r2-024; oracle: integration

- 게이트: CIC-0010, `notFound.spec.ts`
- 전제: 공통 준비(integration). `out/404.html` 이 있다.
- 동작: `/no-such-page-xyz` 를 열고 이름이 `'계산기로 가기'` 인 링크(`getByRole('link', { name: '계산기로 가기' })`)를 누른다.
- 관측 결과: 페이지에 `'찾는 페이지가 없어요'` 가 있다. 링크를 누른 뒤 주소 경로가 `/` 이고 `ux.toy_venture_go_r2.01.school_search_input` 이 보인다.

### TC-toy-venture-go-r2-025 동의 전에는 GA4 요청이 없다
verifies: AC-toy-venture-go-r2-025; oracle: integration

- 게이트: CIC-0010, `consent.spec.ts`
- 전제: 공통 준비(integration), 가짜 측정 ID 빌드, 빈 저장소 context, `ga4Log`.
- 동작: `/` 를 열고 동의 안내 판을 누르지 않은 채 학교를 검색해 고른다. 5초 기다린다.
- 관측 결과: `ga4Log` 가 0건이다(gtag.js 요청 포함). `ux.toy_venture_go_r2.01.consent_banner` 가 보이고 그 안의 `01.consent_accept_button`(문구 `'동의'`, 속성 `data-sdlc-consent="accept"`)과 `01.consent_reject_button`(문구 `'거절'`)의 `boundingBox()` 너비 차와 높이 차가 각각 1px 이하다. `localStorage.getItem('analytics_consent')` 가 `null` 이다.

### TC-toy-venture-go-r2-026 동의하면 동의 전에 난 학교 선택 이벤트가 한 번 나간다
verifies: AC-toy-venture-go-r2-026; oracle: widget; observes: EVT-toy-venture-go-r2-01

- 게이트: CIC-0009, `consentAnalytics.test.tsx`
- 전제: 고르지 않음 상태. `fakeApi.searchSchools` 는 `[school]`.
- 동작: `initialPath="/"` 로 그리고 학교를 검색해 고른다. `toyVentureGoR201ConsentAcceptButton` 을 누른다. 「다시 들어오기」 로 다시 그린다.
- 관측 결과: 동의 전 `createTransport` 호출 0회, `transport.sent` 가 빈 목록이다. 동의 뒤 `createTransport` 호출 1회, `transport.sent` 의 이름 목록이 정확히 `['school_select_view']` 다. `store.loadConsent()` 가 `'granted'` 다. 다시 그린 화면에 `toyVentureGoR201ConsentBanner` 가 없고 새 transport 의 `sent` 이름 목록이 정확히 `['school_select_view']` 다. 실제 네트워크 요청으로 같은 것을 TC-040 이 본다.

### TC-toy-venture-go-r2-027 거절하면 아무 이벤트도 나가지 않는다
verifies: AC-toy-venture-go-r2-027; oracle: widget

- 게이트: CIC-0009, `consentAnalytics.test.tsx`
- 전제: 고르지 않음 상태, 「AC-006 자료」, `fakeApi` 는 모든 요청에 바로 성공한다.
- 동작: `store.saveSchool(school)` 뒤 `initialPath="/"` 로 그리고 `toyVentureGoR201ConsentRejectButton` 을 누른다. 연차 2 로 계산하고 가격 보기·구매 버튼·사전 등록(동의 칸 표시, `'parent@example.com'`)을 한 번씩 한다. 「다시 들어오기」 로 다시 그린다.
- 관측 결과: 처음부터 끝까지 `createTransport` 호출 0회이고 `transport.sent` 가 빈 목록이다. `store.loadConsent()` 가 `'denied'` 다. 다시 그린 화면에 `toyVentureGoR201ConsentBanner` 가 없고 새 analytics 의 `createTransport` 호출도 0회다. 실제 네트워크 요청 0건은 TC-040 이 본다.

### TC-toy-venture-go-r2-028 결과 화면이 처음 그려질 때 plan_calculated 가 한 번 나간다
verifies: AC-toy-venture-go-r2-028; oracle: widget; observes: EVT-toy-venture-go-r2-02

- 게이트: CIC-0009, `events.test.tsx`
- 전제: 동의한 상태, 「AC-006 자료」.
- 동작: `openResult(2)`. 그 뒤 신고 링크로 `/report` 에 갔다가 `toyVentureGoR204BackToResultLink` 로 결과 화면에 돌아온다.
- 관측 결과: `transport.sent` 에서 이름이 `'plan_calculated'` 인 항목이 정확히 1개(돌아온 뒤에도 1개)이고 그 `params` 가 `{ region_code: 'B10', school_level: 'elementary', leave_days: 2, max_streak_days: 5 }` 와 같다. 그 항목의 `params` 값 어디에도 `'7010001'`·`'예시초등학교'` 가 없다. 그 항목의 `pageLocation` 이 `'https://test.local/result'` 다(공통 준비의 주입 `pageLocation`, 결과 화면이 처음 그려질 때의 `currentPath()`).

### TC-toy-venture-go-r2-029 나머지 네 이벤트가 정한 때에 나간다
verifies: AC-toy-venture-go-r2-029; oracle: widget; observes: EVT-toy-venture-go-r2-03, EVT-toy-venture-go-r2-04, EVT-toy-venture-go-r2-05, EVT-toy-venture-go-r2-06

- 게이트: CIC-0009, `events.test.tsx`
- 전제: 동의한 상태, 「AC-006 자료」, `fakeApi.submitReport`·`preregister` 는 바로 성공한다.
- 동작: `openResult(2)` 뒤 `toyVentureGoR202ReportLink` 를 누르고 `toyVentureGoR204BackToResultLink` 로 돌아온다. `toyVentureGoR202PricingOpenButton` 을 누른다. `toyVentureGoR203PurchaseButton` 을 누른다. 동의 칸에 표시하고 `'parent@example.com'` 을 넣어 `toyVentureGoR203SignupButton` 을 누르고 `toyVentureGoR203SignupDone` 이 보일 때까지 기다린다.
- 관측 결과: `transport.sent` 의 이름에서 `school_select_view`·`plan_calculated` 를 뺀 목록이 정확히 `['schedule_report_click', 'pricing_view', 'purchase_intent_click', 'alert_signup_submit']` 다. `alert_signup_submit` 은 `fakeApi.preregister` 가 풀린 뒤에 쌓였다(풀기 전에 세면 없다). 네 항목의 `params` 에 `'parent@example.com'`·`'7010001'`·`'예시초등학교'` 가 없다.

### TC-toy-venture-go-r2-030 학교별 안내 페이지에서도 school_select_view 가 나간다
verifies: AC-toy-venture-go-r2-030; oracle: widget; observes: EVT-toy-venture-go-r2-01

- 게이트: CIC-0009, `events.test.tsx`
- 전제: 동의한 상태.
- 동작: `initialPath="/schools/7010001"`, `guideSchool={school}` 로 그린다.
- 관측 결과: `transport.sent` 의 이름 목록이 정확히 `['school_select_view']` 이고 그 항목의 `pageLocation` 이 `'https://test.local/schools/7010001'` 이다(공통 준비의 주입 `pageLocation`, 학교 선택 칸이 처음 보일 때의 `currentPath()`). 다시 렌더(`rerender`)해도 1개다.

### TC-toy-venture-go-r2-031 요청 중에는 진행 표시가 보인다
verifies: AC-toy-venture-go-r2-031; oracle: widget

- 게이트: CIC-0009, `requestStates.test.tsx`
- 전제: `fakeApi` 의 `searchSchools`·`fetchCalendar`·`submitReport`·`preregister` 가 시험이 쥔 deferred promise 를 돌려줘 시험이 풀 때까지 끝나지 않는다(2초 지연과 같은 몫). 「AC-006 자료」.
- 동작: 네 요청을 차례로 일으킨다. (가) 학교 검색 (나) 학교를 저장한 첫 화면에서 연차 2 로 계산 (다) 결과 화면 → 신고 화면에서 사유를 골라 보내기 (라) 가격 안내에서 사전 등록. 요청마다 응답 전에 같은 버튼을 한 번 더 누르고, 그 뒤 promise 를 푼다.
- 관측 결과: 응답 전에 (가) `toyVentureGoR201SchoolSearchButton` 이 `disabled` 이고 문구에 `'찾는 중'`, (나) `toyVentureGoR201CalculateButton` 이 `disabled` 이고 문구에 `'계산하는 중'`, (다) `toyVentureGoR204ReportSubmitButton` 이 `disabled` 이고 문구에 `'보내는 중'`, (라) `toyVentureGoR203SignupButton` 이 `disabled` 이고 문구에 `'등록하는 중'` 이 있다. 다시 눌러도 각 메서드 호출은 1회다. 풀린 뒤 버튼이 다시 누를 수 있거나 다음 화면으로 넘어간다. 학교별 안내 페이지 계산 버튼(`toyVentureGoR206CalculateButton`)도 (나)와 같이 `'계산하는 중'`·`disabled` 다.

### TC-toy-venture-go-r2-032 실패하면 입력을 남긴 채 다시 시도할 수 있다
verifies: AC-toy-venture-go-r2-032; oracle: widget

- 게이트: CIC-0009, `requestStates.test.tsx`
- 전제: `store.saveSchool(school)`. `fakeApi.fetchCalendar` 는 첫 호출에 `new PlannerServerError(500)` 을 던지고 그 뒤에는 `cal006` 을 돌려준다.
- 동작: `initialPath="/"` 에서 연차 칸에 `'2'` 를 넣고 계산을 누른다. 안내가 보이면 `toyVentureGoR201RetryButton` 을 누른다.
- 관측 결과: 실패 뒤 `currentPath()` 가 `'/'` 이고 `toyVentureGoR201RequestError` 문구가 `'잠시 후 다시 시도해 주세요'`, `toyVentureGoR201RetryButton` 문구가 `'다시 시도'` 다. `toyVentureGoR201SelectedSchoolLabel` 에 `'예시초등학교'` 가 있고 연차 칸 `value` 가 `'2'` 다. 다시 시도 뒤 `fakeApi.fetchCalendar` 호출이 2회이고 두 호출 인자가 같으며 `currentPath()` 가 `'/result'` 다.

### TC-toy-venture-go-r2-033 연결이 끊기면 연결 안내가 보인다
verifies: AC-toy-venture-go-r2-033; oracle: widget

- 게이트: CIC-0009, `requestStates.test.tsx`
- 전제: `fakeApi.searchSchools`·`fakeApi.preregister` 가 `new PlannerOffline()` 을 던진다. 「AC-006 자료」. HTTP 층 확인용으로 `createHttpPlannerApi({ isOnline: () => false, fetchImpl })` 와 `createHttpPlannerApi({ fetchImpl: () => Promise.reject(new TypeError('Failed to fetch')) })` 를 따로 만든다.
- 동작: (가) 검색 칸에 `'예시'` 를 넣고 검색한다. (나) `openResult(2)` 뒤 가격 안내에서 동의 칸에 표시하고 `'parent@example.com'` 으로 등록한다. (다) 두 HTTP api 로 `searchSchools('예시')` 를 부른다.
- 관측 결과: (가) `toyVentureGoR201RequestError` 문구가 `'연결이 끊겼어요'` 이고 `toyVentureGoR201RetryButton` 이 있으며 검색 칸 `value` 가 `'예시'` 다. (나) `toyVentureGoR203SignupError` 문구가 `'연결이 끊겼어요'` 이고 `toyVentureGoR203SignupRetryButton` 이 있으며 이메일 칸 `value` 가 `'parent@example.com'`, 동의 칸이 표시된 그대로다. (다) 두 호출 모두 `PlannerOffline` 인스턴스로 거절된다.

### TC-toy-venture-go-r2-034 서비스 안내 화면에서 동의를 거절로 바꾸면 그때부터 보내지 않는다
verifies: AC-toy-venture-go-r2-034; oracle: widget

- 게이트: CIC-0009, `aboutConsent.test.tsx`
- 전제: 동의한 상태, `store.saveSchool(school)`, 「AC-006 자료」.
- 동작: `initialPath="/"` 로 그리고 `toyVentureGoR201ServiceGuideLink` 를 누른다. `toyVentureGoR205ConsentChangeButton` 을 누른다. `toyVentureGoR205ServiceName` 으로 첫 화면에 돌아가 그 시점의 `transport.sent` 길이를 적어 두고 연차 2 로 계산한다.
- 관측 결과: 링크를 누른 뒤 `currentPath()` 가 `'/about'` 이고 `toyVentureGoR205ConsentStatus` 문구가 `'동의'`, `toyVentureGoR205ConsentChangeButton` 문구가 `'거절로 바꾸기'` 다. 누른 뒤 상태 문구가 `'거절'` 이고 `store.loadConsent()` 가 `'denied'` 다. 그 뒤 계산을 마쳐 `currentPath()` 가 `'/result'` 가 되어도 `transport.sent` 길이가 적어 둔 값 그대로다(`plan_calculated` 0개). 함께 고르지 않음 상태로 `/about` 을 그리면 상태 문구가 `'아직 고르지 않았어요'` 이고 바꾸기 버튼이 없다(UXDR-0003 부연 6).

### TC-toy-venture-go-r2-035 빌드 산출물이 정적 파일만으로 돈다
verifies: AC-toy-venture-go-r2-035; oracle: integration

- 게이트: CIC-0010, `staticExport.spec.ts`
- 전제: 공통 준비(integration), 가짜 측정 ID 빌드. 페이지의 모든 요청을 `page.on('request')` 로 쌓는다.
- 동작: `out/index.html`·`out/about.html`·`out/schools/7010001.html`·`out/schools/7010004.html` 이 있는지 본다. `/` 에서 동의를 누르고 학교를 검색해 고르고 연차 2 로 계산해 결과 화면까지 간다.
- 관측 결과: 네 파일이 모두 있다. 쌓은 요청의 URL 이 모두 (가) 정적 서버 출처의 `/api/` 밖 경로(정적 파일) (나) 같은 출처 `/api/` 아래(가로챈 holiday-planner-api 경로) (다) GA4 호스트(`googletagmanager.com`·`google-analytics.com`·`analytics.google.com`) 가운데 하나다. 외부 글꼴 호스트 요청이 없다.

### TC-toy-venture-go-r2-036 375 픽셀 너비에서 가로 넘침이 없다
verifies: AC-toy-venture-go-r2-036, NFR-toy-venture-go-r2-01; oracle: integration

- 게이트: CIC-0010, `overflow.spec.ts`
- 측정 방법: viewport `{ width: 375, height: 812 }` 에서 동의 안내 판이 떠 있는 빈 저장소 상태로 `/`, 계산 뒤 `/result`, 가격 안내를 연 `/result`, `/report`, `/about`, `/schools/7010001`, `/schools/7010004` 를 차례로 열고 각각 `document.documentElement.scrollWidth` 를 읽는다.
- 기준값: 모든 값이 375 이하다. 날짜 칸 띠의 가로 스크롤 상자 안 넘침은 이 값에 잡히지 않는다(UXDR-0003 Negative).

### TC-toy-venture-go-r2-037 GA4 요청에 학교 정보와 이메일이 없다
verifies: AC-toy-venture-go-r2-037, NFR-toy-venture-go-r2-02; oracle: integration

- 게이트: CIC-0010, `ga4Leak.spec.ts`
- 측정 방법: 공통 준비(integration), 가짜 측정 ID 빌드, `ga4Log`. `/` 에서 동의하고 학교 검색·고르기, 연차 2 로 계산(AC-028 동작), 결과 화면에서 신고 링크 → 사유 골라 보내기 → 결과로 돌아오기, 가격 보기, 구매 버튼, 동의 칸 표시와 `'parent@example.com'` 사전 등록(AC-029 동작)을 한다. 마지막 수집 요청 뒤 5초 기다린다.
- 기준값: `ga4Log` 의 수집 요청이 1건 이상이고(`en=plan_calculated` 포함), 쌓은 모든 요청의 URL(디코딩한 값)과 `postData` 에서 `'7010001'`·`'예시초등학교'`·`'parent@example.com'`(URL 인코딩 꼴 `parent%40example.com` 포함)이 나오는 횟수가 0 이다.

### TC-toy-venture-go-r2-038 ui_lint 의 색 리터럴 위반이 0 건이다
verifies: AC-toy-venture-go-r2-038, NFR-toy-venture-go-r2-03; oracle: device_manual; web-path: /

- 측정 방법: 구현 PR 머지 뒤 Source 저장소에서 사람이 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 를 돌린다. `ui_lint` 는 하네스 스크립트라 Source CI 에 없다(ADR-0005 7절 「checks 에 넣지 않은 것」). 이어 배포 미리보기 `/` 를 열어 테마 토큰 색이 그려지는지 눈으로 본다.
- 기준값: 출력에 `raw_color` 줄이 0 줄이다. 출력 전체를 SGN 에 붙인다.

### TC-toy-venture-go-r2-039 계산 요청에서 결과까지 3초 안이다
verifies: AC-toy-venture-go-r2-039, NFR-toy-venture-go-r2-04; oracle: device_manual; web-path: /

- 측정 방법: 배포 미리보기에서 Chrome 개발자 도구 네트워크 제한 「Fast 4G」 와 CPU 4배 감속을 켠다. 학교를 고르고 연차 2 로 「연휴 계산하기」 를 누른 때부터 결과 화면의 구간 표시(`02.break_range`)가 처음 보일 때까지를 Performance 패널 기록(누름 이벤트와 첫 그림 사이)으로 잰다. 결과 화면에서 첫 화면으로 돌아가 같은 계산을 연속 10회 한다.
- 기준값: 10 값의 90번째 백분위(정렬해 9번째 값)가 3초 이하다. 10 값을 SGN 에 적는다.

### TC-toy-venture-go-r2-040 실제 브라우저에서 동의·거절에 따라 GA4 요청이 나가고 막힌다
verifies: AC-toy-venture-go-r2-026, AC-toy-venture-go-r2-027; oracle: integration; observes: EVT-toy-venture-go-r2-01

- 게이트: CIC-0010, `consent.spec.ts`
- 전제: 공통 준비(integration), 가짜 측정 ID 빌드, `ga4Log`.
- 동작: (동의) 빈 context 에서 `/` 를 열고 학교를 고른 뒤 `[data-sdlc-consent=accept]` 를 누르고 5초 기다린다. 같은 context 에서 새 페이지로 `/` 를 다시 연다. (거절) 다른 빈 context 에서 `/` 를 열고 `[data-sdlc-consent=reject]` 를 누른 뒤 연차 2 로 계산·가격 보기·구매 버튼·사전 등록을 하고 새 페이지로 `/` 를 다시 연다.
- 관측 결과: (동의) 누르기 전 `ga4Log` 0건, 누른 뒤 gtag.js 요청과 수집 요청이 있고 이벤트 `en=school_select_view` 가 정확히 1개다. 다시 연 페이지에 `01.consent_banner` 가 없고 그 페이지의 수집 요청에서 `en=school_select_view` 가 정확히 1개다. (거절) 처음부터 다시 연 페이지까지 `ga4Log` 0건이고 다시 연 페이지에 `01.consent_banner` 가 없다.

### TC-toy-venture-go-r2-041 학교별 안내 페이지 문구를 빌드 없이 만든다
verifies: AC-toy-venture-go-r2-018, AC-toy-venture-go-r2-019, AC-toy-venture-go-r2-020; oracle: widget

- 게이트: CIC-0009, `test/acceptance/guideLines.test.ts`
- 전제: `builtOn = '2027-05-01'`, `guideSchool = { school, calendar: cal006 }`, `emptyGuide = { school: 「빈 학교」, calendar: { scheduleEnd: '2027-05-09', schoolClosures: [], holidays: [] } }`.
- 동작: `guideLines(guideSchool, builtOn)`, `guideLines(emptyGuide, builtOn)`, `closureEntries`·`breakHints` 를 `{ today: builtOn, ...cal006 }` 로 부른다. `createFixtureGuideDataSource(<임시 파일>)` 에 두 학교를 넣은 파일을 주고 `load(builtOn)` 한다.
- 관측 결과: `guideSchool` 의 `closures` 가 `['2027-05-03 월요일 재량휴업일', '2027-05-04 화요일 재량휴업일']`, `breaks` 가 `['2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요']` 다. `emptyGuide` 의 두 목록이 모두 빈 배열이다. `breakHints` 가 `[{ start: '2027-05-01', end: '2027-05-05', days: 5, leaveNeeded: 2 }]` 하나이고 2일짜리 05-08~09 구간이 없다. `closureEntries` 가 `kind: 'closure'` 둘(05-03, 05-04)이다. fixture 소스가 돌려준 `GuideData` 의 `schools` 가 둘이고 학교 코드가 `'7010001'`·`'7010004'` 다. 이 TC 는 하네스가 셀 수 있는 vitest 층에서 TC-018~020 의 핵심을 다시 본다(N절).

### TC-toy-venture-go-r2-101 운영 첫 화면에 서비스 이름이 보인다
verifies: AC-toy-venture-go-r2-022; oracle: device_manual; web-path: /

- 전제: S6 배포가 끝났다. release.json 스모크 `{"path": "/", "expect_text": "가족 연휴 계산기"}` 와 같은 확인이다.
- 동작: 새 사이트 `/` 를 Chrome 으로 연다.
- 관측 결과: 문서 제목과 머리글에 `'가족 연휴 계산기'` 가 있고 학교 검색 칸과 동의 안내 판이 보인다. 화면을 SGN 에 붙인다.

### TC-toy-venture-go-r2-102 운영 서비스 안내 화면이 열린다
verifies: AC-toy-venture-go-r2-022, AC-toy-venture-go-r2-034; oracle: device_manual; web-path: /about

- 전제: S6 배포가 끝났다. release.json 스모크 `{"path": "/about", "expect_text": "학교 공지로 날짜를 확인하세요"}` 와 같은 확인이다.
- 동작: 새 사이트 `/about` 을 Chrome 으로 연다.
- 관측 결과: `'학교 공지로 날짜를 확인하세요'` 와 머리글 `'가족 연휴 계산기'` 가 보이고 「분석 쿠키」 묶음에 지금 선택 값이 보인다. 화면을 SGN 에 붙인다.

### TC-toy-venture-go-r2-103 동의한 운영 세션에서 GA4 가 session_start 와 school_select_view 를 받는다
verifies: AC-toy-venture-go-r2-026; oracle: device_manual; web-path: /; observes: EVT-toy-venture-go-r2-07, EVT-toy-venture-go-r2-01

- 전제: S6 배포가 끝났고 GA4 속성에 측정 ID 가 이어졌다. 사람이 GA4 DebugView 나 실시간 보고서를 연다.
- 동작: 저장소를 비운 Chrome 창에서 새 사이트 `/?sdlc_smoke=1` 을 열고 동의를 누른다.
- 관측 결과: GA4 실시간·DebugView 에 그 세션의 `session_start` 와 `school_select_view` 가 하나씩 보이고 이벤트의 `page_location` 이 `/?sdlc_smoke=1` 로 끝난다(측정이 스모크 세션을 거른다). 화면을 SGN 에 붙인다.

## 3. 비기능 검증

NFR 넷은 모두 TC 로 덮는다. 항목은 번호 순서를 지키려고 2절에 두었다.

- NFR-toy-venture-go-r2-01(375px 가로 넘침 0px): TC-toy-venture-go-r2-036(integration, `scrollWidth` 375 이하).
- NFR-toy-venture-go-r2-02(GA4 로 학교 정보·이메일 0회): TC-toy-venture-go-r2-037(integration, 가로챈 GA4 요청 전부의 탐지 문자열 0회). widget 층에서도 TC-028·029 가 이벤트 매개변수에 탐지 문자열이 없는지 본다.
- NFR-toy-venture-go-r2-03(`raw_color` 0건): TC-toy-venture-go-r2-038(device_manual, 사람이 `ui_lint` 를 돌린다).
- NFR-toy-venture-go-r2-04(Fast 4G·CPU 4배 감속 90번째 백분위 3초): TC-toy-venture-go-r2-039(device_manual, 배포 미리보기에서 10회).

## 4. 실행 환경

- 앱 루트: Source `apps/holiday-planner-web/`. 시험 명령은 ADR-0005 7절 CIC-0009·CIC-0010 과 같다. Node 22 LTS(`package.json` 의 `engines.node`), `package-lock.json` 고정 판의 vitest·@testing-library/react·@testing-library/user-event·jsdom·@playwright/test·serve.
- widget TC 파일: `apps/holiday-planner-web/test/acceptance/*.test.ts(x)`. vitest 환경 jsdom. 이름 앞머리에 TC-ID 를 둔다.
- integration TC 파일: `apps/holiday-planner-web/e2e/acceptance/*.spec.ts`, fixture `e2e/acceptance/fixtures/guide-data.json`. 브라우저 chromium(CIC-0010 의 `playwright install --with-deps chromium`). GA4 수집 요청은 가로채 204 로 끝내고 gtag.js 만 네트워크로 받는다.
- 시계: widget 은 `today="2027-05-01"` 을 주입하고 실제 시계를 읽지 않는다. integration 빌드는 `HOLIDAY_PLANNER_TODAY=2027-05-01`, 브라우저 쪽 오늘은 Playwright `page.clock.setFixedTime('2027-05-01T09:00:00+09:00')` 로 고정한다.
- device_manual: Chrome 최신판(데스크톱), 배포 미리보기나 운영 사이트. TC-023 은 `curl`.
- 테스트 루트: Product `pipeline.yaml` 의 `trace.test_roots` 는 지금 `["test/", "integration_test/"]` 다. 이 에픽의 시험은 `apps/holiday-planner-web/test/`·`apps/holiday-planner-web/e2e/` 아래라 같지 않다. N절 상류 확인 요청이다.

## 5. 회귀 보존

- Flutter 체크 CIC-0001(`flutter analyze`)·CIC-0002(`flutter test --exclude-tags acceptance ...`)가 그대로 green 이어야 한다. 이 에픽은 Flutter 앱과 Cloud Run 서버(`lib/holiday_planner/server/`·`core/`)를 지우거나 고치지 않는다(ADR-0005 2절 부연 16). 서버는 운영 `/api/**` 를 그대로 맡으므로 지난 반복 서버 시험이 깨지면 이 에픽 화면도 깨진다.
- 지난 반복 인수 테스트 `test/acceptance/toy_venture_go/`(비필수 `CIC-0005 acceptance toy-venture-go`)의 서버 쪽 TC(검색·학사일정·사전 등록 경로)가 그대로 green 이어야 한다. 이 에픽 브라우저가 같은 경로·같은 JSON 꼴(ADR-0004 6절)에 기댄다.
- 사전 등록 접수 경로의 저장 문서가 `email` 하나라는 지난 반복 동작이 바뀌지 않아야 한다(REQ-toy-venture-go-r2-010, ADR-0005 2절 부연 12).

## N. Notes

- 2026-10-31 S4a 첫 반복에서 테스트 계획 승인본으로 옮겼다. 테스트 계획 N절의 상류 확인 요청(하네스가 `apps/holiday-planner-web/` 시험을 셀 수 있는가, Playwright 리포트를 읽는가)은 INDEX N절에 옮겨 적었다.
