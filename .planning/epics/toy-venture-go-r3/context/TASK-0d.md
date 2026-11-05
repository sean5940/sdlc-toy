---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-0d
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-0d.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# TASK-0d 맥락: 테스트 계획 공통 준비·회귀 보존과 ADR-0007 부연 13

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 task 가 따르는 원문의 사본이다. 이 task 에 배정된 TC 는 없다. 공통 준비 값이 r3 TC 의 전제라 그 원문을 그대로 싣는다.

- 원본 1: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`
- 원본 2: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`

## 1. 테스트 계획 1절 공통 준비 (원문)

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

## 2. 테스트 계획 5절 회귀 보존 (원문)

- Flutter 체크 CIC-0001·CIC-0002 가 green 이어야 한다. 서버 응답에 `scheduleRows` 를 더해 본문 전체를 같음으로 견주는 지난 서버 처리기 시험과 toy-venture-go 서버 인수 시험이 기대값을 바꿔야 한다. 그 일은 서버 task 가 같은 PR 에서 한다(ADR-0007 2절 부연 3). 그 시험들은 검색·사전 등록 경로 뜻이 그대로여서 기대값 칸 하나 밖은 바꾸지 않는다.
- 지난 반복 웹 인수 시험(`test/acceptance/*`, `e2e/acceptance/*` 의 TC-toy-venture-go-r2-NNN)은 첫 task 가 아래처럼 나눈다(ADR-0007 2절 부연 13). 남기는 TC 는 테스트 이름의 TC-ID 를 그대로 두고 Key 상수만 `toyVentureGoR3*` 로 옮긴다.
  - Key 만 옮겨 남김: r2 TC-001~007·009~012(계산 규칙 `planBreak` 와 결과 화면 기본 표시. `cal006` 처럼 `scheduleRows` 없는 자료는 옛 서버 응답 경로(부연 6)로 같은 결과가 나온다), 014~017(알림·사전 등록), 020(「빈 학교」 안내 페이지), 021·022·024·025·026·027·029·030~037·040.
  - 대체해 지움: r2 TC-008(지운 `dayKind` 를 부름. r3 TC-001·003 이 대신함), 013(`submitReport` 인자 꼴. r3 TC-010·012), 018·019·041(안내 페이지 휴업일 줄 꼴과 `closureEntries`. r3 TC-013·014·029), 028(`plan_calculated` 매개변수 넷. r3 TC-017).
  - r2 device_manual TC(023·038·039·101~103)는 지난 반복 서명으로 끝났고 옮기지 않는다.
- 사전 등록 접수 경로의 저장 문서와 본문 꼴(`email`·`consent`)은 바뀌지 않는다(REQ-toy-venture-go-r3-012). r3 TC-022 와 남긴 r2 TC-016 이 본다.
- fixture 파일을 바꾸는 task 는 그 파일을 읽는 남긴 r2 e2e TC(020·022·024·025·035~037·040)를 함께 green 으로 둔다(ADR-0007 7절).

## 3. ADR-0007 2절 부연 13 (원문)

13. 지난 반복 인수 시험. 이번 결정으로 뜻이 바뀌는 지난 반복 TC 가 있다. Key 이름 공간(r2 → r3), `plan_calculated` 매개변수 수, 안내 페이지 휴업일 줄 꼴(요일 표기 → 행사 이름), `submitReport` 인자 꼴, 지운 `closureEntries`·`dayKind`(부연 14)를 쓰는 TC 다. 이것들은 이번 반복 TC 로 대체한다. 이 에픽의 첫 task(인터페이스 스텁)가 r2 인수 시험 가운데 대체되는 파일을 지우거나 r3 Key 로 옮겨서 타입 검사(CIC-0006)를 green 으로 둔다. 뜻이 그대로인 것(검색·저장·연차 입력·동의·알림·사전 등록)은 Key 이름만 옮겨 회귀 보존 TC 로 남긴다(테스트 계획 5절 몫).

## 4. 이 계획의 배정 (원문 아님)

- 「첫 task」 의 정리 일은 QA 소유 파일이라 이 task 가 맡는다. 엔지니어 스텁(TASK-0a)은 과도기 꼴로 컴파일을 지킨다(`context/TASK-0a.md` 3절 표).
- 「fixture 파일을 바꾸는 task 는 남긴 r2 e2e TC 를 함께 green 으로 둔다」: 이 task 뒤 그 TC 들은 Key 가 r3 로 옮겨져 화면 Key 를 바꾸는 TASK-3 전까지 red 다. fixture 값 변경 때문에 단언이 깨지는 r2 e2e TC 가 있으면 이 task 에서 fixture 를 쓰는 부분을 그 TC 의 뜻에 맞게(같은 학교·같은 단언) 남기고, 뜻을 바꿔야만 맞출 수 있으면 그 TC-ID 를 PR 에 적고 blocked 로 둔다. 최종 green 확인은 TASK-8 V3 이다.
- 서버 인수 시험의 「본문 전체를 같음으로 견주는」 기대값: 지금 `test/acceptance/toy_venture_go/` 는 `PlannerCalendar` 칸을 하나씩 보고 본문 전체를 견주지 않는다. 이 task 에서 `createApiHandler` 인자 하나(`reports`)만 더한다.
