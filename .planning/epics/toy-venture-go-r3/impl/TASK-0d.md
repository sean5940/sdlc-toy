<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-0d
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-0d.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0d.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 실행 환경 — 지난 반복 인수 시험 정리와 r3 공통 시험 준비

## 판정 요약

- 만드는 것: r2 웹 인수 시험을 5절대로 나눈다. 대체되는 TC 파일 2개와 TC 3개를 지운다. 남는 TC 32개와 도움 파일 2개의 Key 를 r3 상수로 옮긴다. 도움 파일 3건(가짜 `submitReport`, Dart `reports`, fixture `calA`)을 ADR-0007 꼴로 맞추고 r3 공통 준비 새 파일 3개(`r3Helpers.tsx`, `r3E2eHelpers.ts`, `fakes.dart`)를 둔다. `src/`·`app/`·`lib/`·`bin/` 는 건드리지 않는다. 11 batch.
- 지금 판정할 것:
  - Key 대응 확인: r2 상수 74개 모두 같은 요소 이름의 r3 상수가 `uxKeys.ts` 에 있다. `toyVentureGoR2NN` 을 `toyVentureGoR3NN` 으로 바꾸면 된다. 대응 없는 상수는 없다.
  - task 2절이 나열하지 않았지만 V2(`toyVentureGoR2|ux\.toy_venture_go_r2` 0건)를 맞추려면 `acceptanceHelpers.tsx`(상수 2종 4곳)와 `e2eHelpers.ts` 의 `ux()` 문자열 틀(2곳)도 r3 로 옮겨야 한다. QA 소유 범위 안이라 넣었다.
  - fixture 변경으로 단언이 깨지는 남긴 r2 e2e TC 는 없다. 7010001 학교 안내 페이지 내용을 읽는 TC 는 지우는 018·019 뿐이다. 남은 TC(020·022·024·025·035~037·040)는 값이 아니라 파일 존재·서비스 이름·7010004·가로 폭만 본다(1절 A5).
  - V6 해석: `git diff --name-only epic/toy-venture-go-r3` 는 코드 커밋만 본다고 읽었다. 이 구현 문서와 task 상태가 `.planning/` 아래라 글자 그대로 읽으면 V6 은 늘 실패한다(미결 사안 표 첫 행).
- 남은 위험:
  - Key 를 옮긴 r2 TC 는 TASK-3 이 화면 Key 를 바꿀 때까지 red 다(task N절 합의). 이 task 의 gate 가 green 을 요구하는 것은 필수 체크(CIC-0001·0002·0006·0007·0008)뿐이다.
  - fixture 에 `scheduleRows` 를 더하면 `src/build/guideData.test.ts`(엔지니어 소유라 이 task 가 못 고친다)가 그 fixture 를 읽는다. TASK-0a 스텁이 `scheduleRows` 칸을 받는지가 batch 4 에서 갈린다(A4).
  - r3 공통 준비 export 이름은 `context/TASK-0d.md` 1절의 낱말을 따른 내 설계다. TASK-0b 가 다른 이름을 기대하면 맞춰야 한다(미결 사안 표 둘째 행).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V6 의 diff 범위에 `.planning/` 산출물(이 문서, task 상태 전이)이 들어가는지 | 오케스트레이터 | 코드 커밋(`apps/`·`test/`)만 V6 대상이라고 확인하거나 `.planning/` 를 V6 허용 경로에 추가 |
| r3 공통 준비 export 이름(`createFakeApi`·`mountApp`·`reenter`·`openResult`·`openReport`·`submitDated`·`dateButton`·`installApiLog`·`installGa4Log`·`e2eCalculate` 등)이 TASK-0b 의 기대와 같은지 | TASK-0b 작성 시점 | 이 task 는 TASK-0b 맥락을 읽지 않는다. TASK-0b 가 다른 이름을 쓰면 TASK-0b 쪽 import 를 맞추거나 이 task PR 에 별칭 export 를 더한다 |

## 1. 가정·전제

- A1: 대체되는 TC 는 테스트 계획 5절 「대체해 지움」 6개(008·013·018·019·028·041)뿐이다. 남기는 TC 는 32개(`TC-toy-venture-go-r2-001~007·009~012·014~017·020~022·024~027·029~037·040`)이며 현재 코드에서 실제로 확인한 목록과 같다. `test/acceptance` 에 24개 `e2e/acceptance` 에 8개가 있다.
- A2: Key 옮기기는 이름 변환 `toyVentureGoR2(0[1-6])` -> `toyVentureGoR3$1` 과 문자열 `ux.toy_venture_go_r2.` -> `ux.toy_venture_go_r3.` 뿐이다. 단언 값·TC 이름·TC-ID 는 바꾸지 않는다. 변환한 이름이 r3 에 모두 있다는 점은 `uxKeys.ts` 를 읽고 구역별로 대조했다. 01 구역 17/17, 02 구역 11/11(r3 에 7개 더 있다), 03 구역 13/13, 04 구역 11/11(r3 에 7개 더 있다), 05 구역 6/6, 06 구역 16/16(r3 에 3개 더 있다). 합 74/74.
- A3: 과도기 꼴을 가정한다(`context/TASK-0a.md` 3절). 현재 `plannerApi.ts` 의 `submitReport(report: ReportArg)` 는 `ReportArg = any` 라 가짜 API 가 어떤 인자 꼴이어도 컴파일된다. 가짜 API 를 `ReportPayload` 꼴로 쓰면 이후 TASK-4 가 `ReportPayload` 로 좁혀도 컴파일된다. `createApiHandler` 는 `ReportStore? reports`(선택)이며 `InMemoryReportStore`·`NeisScheduleRow`·`NeisSchedule(rows:)` 가 `lib/holiday_planner/server/` 에 스텁으로 있다. TASK-1 이 `required` 로 바꿔도 `reports:` 를 넘기고 있으면 컴파일된다.
- A4: `createFixtureGuideDataSource` 와 `loadGuideData` 는 fixture 의 `calendar.scheduleRows` 를 `calendarFromJson`(TASK-0a 스텁은 `scheduleRows` 칸이 있으면 꼴을 보고 아니면 Error)으로 읽는다고 가정한다. 이 task 는 `src/` 본문을 읽지 않으므로 확정이 아니다. 근거가 약하다. batch 4 에서 `guideData.test.ts` 를 돌려 닫는다(안 닫히면 blocked, 5절).
- A5: fixture 영향 분석이다. 근거는 각 spec 을 읽은 결과다. 브라우저 쪽 `/api/calendar` 응답은 fixture 가 아니라 `e2eHelpers.ts` 의 `installApiRoutes`(`cal006` 고정)가 만든다. fixture 는 빌드(`HOLIDAY_PLANNER_FIXTURE`)로 정적 안내 페이지 `/schools/7010001`·`/schools/7010004` 만 정한다.

  | r2 e2e TC | fixture 를 읽는 부분 | calA 로 바꿔도 단언이 유지되나 |
  |---|---|---|
  | 018 | `closure_item` 의 05-03·05-04 와 `data_date` 2027-05-01 | 지우는 TC (r3 TC-013·014·029 가 대신) |
  | 019 | `break_item` 1개 `2027-05-01 ~ 2027-05-05 연차 2일` | 지우는 TC |
  | 020 | 7010004 만 (바뀌지 않음) | 유지 |
  | 022 | `/schools/7010001` 에서 `06.service_name` 과 제목만 | 유지(값 무관) |
  | 024·025·037·040 | 안내 페이지를 열지 않음 | 유지 |
  | 035 | `out/schools/7010001.html`·`7010004.html` 파일 존재만 | 유지 |
  | 036 | `/schools/7010001`·`7010004` 의 `scrollWidth <= 375` | 유지 가능(줄이 늘 뿐이라 가로로 넘칠 가능성이 낮다). 잔여 위험이며 최종 확인은 TASK-8 V3 |

  뜻을 바꿔야만 맞출 수 있는 TC 는 없어서 blocked 로 둘 TC-ID 도 없다.
- A6: 새 화면·뷰를 띄우는 task 도 결함 수정 task 도 아니라 컨테이너 대안 표와 근본 원인 표는 뺐다.
- A7: r3 공통 준비 새 파일은 r2 도움 파일(`acceptanceHelpers.tsx`, `e2eHelpers.ts`, Dart `toy_venture_go/fakes.dart`)을 import 하지 않는 독립 파일로 둔다. r2 파일이 나중에 지워져도 r3 가 깨지지 않게 하려는 것이다. 대신 같은 값을 복사한다.
- A8: 새 파일 주석에 r2 Key 이름과 문자열을 적지 않는다(V2 grep 이 주석도 센다).

## 2. 영향 파일

경로는 모두 실재를 확인했다(Glob·Read). 출처는 직접 읽어 찾은 것이라 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/test/acceptance/report.test.tsx` | 삭제 | r2 TC-013 하나뿐인 파일. `submitReport` 인자 꼴(r3 TC-010·012 가 대신) | read |
| `apps/holiday-planner-web/test/acceptance/guideLines.test.ts` | 삭제 | r2 TC-041 하나뿐인 파일. `closureEntries`·옛 `guideLines` 꼴(r3 TC-029 가 대신) | read |
| `apps/holiday-planner-web/test/acceptance/breakPlanner.test.tsx` | 수정 | TC-008 `it` 삭제(14 줄 안팎)와 `dayKind` import 삭제. 삭제로 쓰는 곳이 없어진 `toyVentureGoR202LeaveUsed` import 도 삭제. 남는 TC-006·007 의 Key 옮김(상수 2종)은 batch 7 | read |
| `apps/holiday-planner-web/test/acceptance/events.test.tsx` | 수정 | TC-028 `it` 삭제(18 줄 안팎). 나머지 import(`waitFor`·`leakStrings`·`openResult`)는 TC-029·030 이 계속 쓴다. 남는 TC-029·030 의 Key 옮김(상수 9종 18곳)은 batch 7 | read |
| `apps/holiday-planner-web/e2e/acceptance/guidePage.spec.ts` | 수정 | TC-018·019 `test` 삭제와 쓰는 곳이 없어진 `fs`·`path`·`elementTexts` import 삭제. TC-020 은 남긴다(Key 는 `ux()` 도움 함수가 만들어 이 파일의 Key 수정은 없다) | read |
| `apps/holiday-planner-web/test/acceptance/acceptanceHelpers.tsx` | 수정 | batch 2 에서 가짜 `submitReport` 를 `ReportPayload` 꼴로. batch 5 에서 `toyVentureGoR201CalculateButton`·`LeaveDaysInput` 을 r3 로 | read |
| `apps/holiday-planner-web/e2e/acceptance/e2eHelpers.ts` | 수정 | `ux()`(35행)와 `elementTexts()`(148행)의 `ux.toy_venture_go_r2.` 문자열 틀 2곳을 r3 로. `installApiRoutes` 의 `cal006` 과 `/api/reports` 204 는 r2 TC 용이라 그대로 | read |
| `apps/holiday-planner-web/test/acceptance/schoolSearch.test.tsx` | 수정 | Key 옮김: 상수 7종 28곳 | read |
| `apps/holiday-planner-web/test/acceptance/leaveDays.test.tsx` | 수정 | Key 옮김: 상수 3종 8곳 | read |
| `apps/holiday-planner-web/test/acceptance/aboutConsent.test.tsx` | 수정 | Key 옮김: 상수 6종 15곳 | read |
| `apps/holiday-planner-web/test/acceptance/guideCalculator.test.tsx` | 수정 | Key 옮김: 상수 6종 12곳 | read |
| `apps/holiday-planner-web/test/acceptance/requestStates.test.tsx` | 수정 | Key 옮김: 상수 21종 66곳 | read |
| `apps/holiday-planner-web/test/acceptance/consentAnalytics.test.tsx` | 수정 | Key 옮김: 상수 14종 32곳 | read |
| `apps/holiday-planner-web/test/acceptance/alertPanel.test.tsx` | 수정 | Key 옮김: 상수 12종 35곳과 문자열 리터럴 1곳(68행 `ux.toy_venture_go_r2.03.email_input`) | read |
| `apps/holiday-planner-web/test/acceptance/resultScreen.test.tsx` | 수정 | Key 옮김: 상수 7종 17곳 | read |
| `apps/holiday-planner-web/e2e/acceptance/fixtures/guide-data.json` | 수정 | 7010001 의 `calendar` 에 `scheduleRows`(`calA` 9행)를 더한다. `scheduleEnd`·`schoolClosures`·`holidays` 값은 이미 `calA` 와 같아 그대로 둔다. 7010004 는 손대지 않는다 | read |
| `test/acceptance/toy_venture_go/harness.dart` | 수정 | `ServerRig` 에 `InMemoryReportStore reports` 필드를 두고 `createApiHandler(reports: reports)`. import `report_store.dart` 추가 | read |
| `test/acceptance/toy_venture_go/api_boundary_test.dart` | 수정 | 89행 `createApiHandler(...)` 에 `reports: InMemoryReportStore()`. import `report_store.dart` 추가 | read |
| `apps/holiday-planner-web/test/acceptance/r3/r3Helpers.tsx` | 신규 | r3 위젯 층 공통 준비(batch 8·9, 3.1) | read |
| `apps/holiday-planner-web/e2e/acceptance/r3/r3E2eHelpers.ts` | 신규 | r3 브라우저 층 공통 준비(batch 10, 3.2) | read |
| `test/acceptance/toy_venture_go_r3/fakes.dart` | 신규 | r3 서버 인수 시험용 가짜(batch 11, 3.3). r2 의 `toy_venture_go/fakes.dart` 와는 별개 디렉토리 | read |

**손대지 말 것**(읽기만 했다. 변경 없음):

- 설정: `apps/holiday-planner-web/vitest.config.ts`(`include` 에 `test/**/*.test.{ts,tsx}` 가 있어 `test/acceptance/r3/` 를 덮는다), `playwright.config.ts`(`testDir: 'e2e'` 라 `e2e/acceptance/r3/` 를 덮는다), `dart_test.yaml`(`acceptance` 태그 선언). 셋 다 고칠 일이 없다.
- Flutter 나머지 인수 시험(`test/acceptance/toy_venture_go/` 의 다른 파일, CIC-0003). r2 e2e TC-020 의 7010004.
- `apps/holiday-planner-web/src/build/guideData.test.ts`: 엔지니어 소유. fixture 를 읽으므로 batch 4 에서 돌려 본다.
- `src/**`·`app/**`·`lib/**`·`bin/**`·`package.json`·`e2e/smokeLocation.spec.ts`(`e2e/acceptance/` 밖).
- `acceptanceHelpers.tsx` 의 `emptyCalendar`·`emptySchool` 은 `guideLines.test.ts` 삭제로 쓰는 곳이 없어지지만 export 라 lint 에 걸리지 않는다. 지우지 않는다.

## 3. Commit 로드맵

게이트 명령은 전부 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 한 줄이며 batch 중간은 `--only <시험 파일>` 을 쓴다. 재귀 grep 은 hook 이 막으므로 개수 확인은 Grep 도구를 디렉토리별 `-o` 로 쓴다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 대체되는 r2 TC 지움 | `test/acceptance/report.test.tsx`(삭제), `test/acceptance/guideLines.test.ts`(삭제), `test/acceptance/breakPlanner.test.tsx`, `test/acceptance/events.test.tsx`, `e2e/acceptance/guidePage.spec.ts` | `--only` 로 `breakPlanner.test.tsx`·`events.test.tsx` 가 green(아직 r2 Key 라 화면과 맞다). typecheck·lint 0건. Grep 으로 `TC-toy-venture-go-r2-(008\|013\|018\|019\|028\|041)` 0줄 |
| 2 | 가짜 API `submitReport` 를 ADR-0007 꼴로 | `test/acceptance/acceptanceHelpers.tsx` | `--only` 로 `requestStates.test.tsx`·`alertPanel.test.tsx` green(`calls.submitReport` 는 `toHaveLength` 만 쓴다). typecheck 0건 |
| 3 | Dart 서버 도움 파일에 `reports` | `test/acceptance/toy_venture_go/harness.dart`, `test/acceptance/toy_venture_go/api_boundary_test.dart` | 착수 전 `flutter test --tags acceptance test/acceptance/toy_venture_go/` 의 통과·실패 수를 기록하고 수정 뒤 같은지 본다. `flutter analyze` 이슈 0건 |
| 4 | fixture 7010001 을 `calA` 로 | `e2e/acceptance/fixtures/guide-data.json` | `--only` 로 `src/build/guideData.test.ts` green. V4 의 fixture 항목(행 9개와 05-04 행 값, 7010004 줄 없음) |
| 5 | Key 옮김 1: 도움 파일과 소형 시험 | `test/acceptance/acceptanceHelpers.tsx`, `e2e/acceptance/e2eHelpers.ts`, `test/acceptance/schoolSearch.test.tsx`, `test/acceptance/leaveDays.test.tsx`, `test/acceptance/aboutConsent.test.tsx` | typecheck·lint 0건. 해당 파일에서 `toyVentureGoR2`·`toy_venture_go_r2` Grep 0줄. `--only schoolSearch.test.tsx` 는 red 가 정상이며 실패 이유가 "ux.toy_venture_go_r3... 요소가 있어야 한다"(import·타입 오류가 아님)인지 본다 |
| 6 | Key 옮김 2: 큰 시험 | `test/acceptance/requestStates.test.tsx`, `test/acceptance/consentAnalytics.test.tsx`, `test/acceptance/alertPanel.test.tsx` | 위와 같이 Grep 0줄과 typecheck·lint 0건 |
| 7 | Key 옮김 3: 나머지 시험 | `test/acceptance/resultScreen.test.tsx`, `test/acceptance/breakPlanner.test.tsx`, `test/acceptance/events.test.tsx`, `test/acceptance/guideCalculator.test.tsx` | `test/acceptance`·`e2e/acceptance` 두 디렉토리에서 V1·V2 Grep 통과 |
| 8 | r3 위젯 공통 준비: 자료와 가짜 API | `test/acceptance/r3/r3Helpers.tsx`(신규. 3.1 의 자료·`createFakeApi`·`deferred`) | typecheck·lint 0건. 값은 3.1 표와 대조(V4) |
| 9 | r3 위젯 공통 준비: 화면 열기 도움 | `test/acceptance/r3/r3Helpers.tsx`(8 에 이어 더함: `mountApp`·`reenter`·`openResult`·`openReport`·`submitDated`·`dateButton`) | typecheck·lint 0건. vitest 가 이 파일을 시험으로 모으지 않는지(`.test.` 이름이 아님) |
| 10 | r3 브라우저 공통 준비 | `e2e/acceptance/r3/r3E2eHelpers.ts`(신규) | typecheck·lint 0건. V4 의 `calA` 값(행 9개) 대조. Playwright 가 이 파일을 시험으로 모으지 않는지(`.spec.` 이름이 아님) |
| 11 | r3 Dart 가짜 소스 | `test/acceptance/toy_venture_go_r3/fakes.dart`(신규) | `flutter analyze` 이슈 0건. 행 값이 3.1 표와 같은지(V4). `flutter test --tags acceptance` 결과가 새 파일 때문에 바뀌지 않는지(시험 함수가 없는 도움 파일) |

batch 8·9 는 한 파일을 두 번 커밋한다. 합치면 200줄을 넘기기 쉽고 하나는 순수 값이며 다른 하나는 화면 도움이라 책임이 갈린다.

이 task 는 판정 로직이 아니라 시험 코드를 쓰므로 `test-conventions.md` 의 결함 종류 다섯을 새로 쓰거나 고치는 batch 가 없다. 시험 자체가 산출물이라 별도 "새 테스트 파일" 칸을 두지 않는다.

### 3.1 r3 값 원문 (`context/TASK-0d.md` 1절)

`rowsA` 9행. batch 4(JSON)·8(TS)·10(e2e)·11(Dart)이 같은 표를 옮긴다.

| 날짜 | category | eventName | grades(6칸) | loadedAt |
|---|---|---|---|---|
| 2027-05-01 | null | null | 전부 null | `20270420090000` |
| 2027-05-02 | null | null | 전부 null | `20270420090000` |
| 2027-05-03 | `휴업일` | `재량휴업일` | Y,Y,Y,Y,Y,Y | `20270420090000` |
| 2027-05-04 | `휴업일` | `학년 체험학습 휴업` | Y,Y,N,N,N,N | `20270428101500` |
| 2027-05-05 | null | null | 전부 null | `20270420090000` |
| 2027-05-06 | `기타구분` | `학교 행사` | Y,Y,Y,Y,Y,Y | `20270420090000` |
| 2027-05-07 | null | null | 전부 null | `20270420090000` |
| 2027-05-08 | null | null | 전부 null | `20270420090000` |
| 2027-05-09 | null | null | 전부 null | `20270420090000` |

`r3Helpers.tsx` 의 export 와 시그니처(batch 8·9):

| 이름 | 꼴 / 동작 |
|---|---|
| `today` | `'2027-05-01'` |
| `school` | `{ schoolCode: '7010001', officeCode: 'B10', officeName: '서울특별시교육청', name: '예시초등학교', level: 'elementary' }` (`School` 타입) |
| `leakStrings` | `['7010001', '예시초등학교']` |
| `blank(d, loadedAt = '20270420090000')` | `ScheduleRow`: `{ date: d, category: null, eventName: null, grades: [null,null,null,null,null,null], loadedAt }` |
| `rowsA` | 위 9행 날짜 순 |
| `calA` | `{ scheduleEnd: '2027-05-09', schoolClosures: ['2027-05-03','2027-05-04'], holidays: ['2027-05-05'], scheduleRows: rowsA }` |
| `calB` | `calA` 에서 05-04 행만 `category: '공휴일'`, `grades` 전부 `'Y'`. `schoolClosures: ['2027-05-03']`. 행사 이름과 `loadedAt` 은 그대로 |
| `calC` | `calA` 에서 05-03·05-04 행의 `category` 만 `null`. `schoolClosures: []` |
| `calD` | `calA` 에서 모든 행의 `loadedAt` 을 `null` |
| `createFakeApi(partial?)` -> `FakeApi` | `PlannerApi` 구현. `calls` 는 `searchSchools: string[]`, `lookupSchool: string[]`, `fetchCalendar: Array<[School, string]>`, `preregister: string[][]`, `submitReport: ReportPayload[]`. 메서드마다 인자를 `calls` 에 쌓은 뒤 `partial` 에 같은 이름이 있으면 그 반환(deferred promise, `Promise.reject(new PlannerOffline())`, `Promise.reject(new PlannerServerError(500))`)을 쓴다. 기본값은 `searchSchools` -> `[school]`, `fetchCalendar` -> `calA`, `lookupSchool` -> `null`(원문에 없어 r2 와 같게 둔 가정), `preregister`·`submitReport` -> 바로 성공 |
| `deferred<T>()` | `{ promise, resolve, reject }` |
| `mountApp(options)` -> `Mounted` | `options` 는 `api`·`store`·`consent`(`'granted'` 또는 `'denied'`. 없으면 저장하지 않는다. 그리기 전에 `store.saveConsent`)·`initialPath`·`guideSchool`. `store = createMemoryPlannerStore()`, `transport = new RecordingTransport()`, `createTransport = vi.fn(() => transport)`, `analytics = new ConsentGatedAnalytics({ store, createTransport, pageLocation: () => 'https://test.local' + currentPath() })`. `MemoryPlannerApp` 에 `today` 를 넘긴다. 반환은 `container`·`user`·`store`·`transport`·`createTransport`·`analytics`·`navigated`·`api`·`unmount`·`rerender` |
| `reenter(mounted, options?)` | `unmount()` 뒤 같은 `store` 와 새 `createFakeApi()`·새 `RecordingTransport`·새 `ConsentGatedAnalytics` 로 다시 그린다 |
| `openResult(leave, calendar = calA, options?)` | `store.saveSchool(school)`, `initialPath: '/'`, `toyVentureGoR301LeaveDaysInput` 에 `String(leave)`, `toyVentureGoR301CalculateButton` 클릭, `waitFor(currentPath() === '/result')`. 기본 가짜 API 는 `fetchCalendar` 가 `calendar` 를 준다 |
| `openReport(leave = 2, calendar = calA, options?)` | `openResult` 뒤 `toyVentureGoR302ReportLink` 클릭, `waitFor(currentPath() === '/report')` |
| `dateButton(container, d)` | `toyVentureGoR304DateCalendar` 요소 안에서 `within(...).getByRole('button', { name: formatKoreanDateLabel(d) })`. 날짜 버튼에는 Key 가 없다(원문). 달력 요소가 없으면 단언 실패 메시지가 나게 한다 |
| `submitDated(mounted, d = '2027-05-04')` | `toyVentureGoR304ReasonWrongSchedule` 클릭, `dateButton` 클릭, `toyVentureGoR304ReportSubmitButton` 클릭 |
| `expectPresent`·`el`·`all`·`text` | r2 도움 파일의 같은 이름과 동작이 같은 작은 도구(요소 찾기는 `container.querySelector(byUxKey(상수))`, `text` 는 공백을 접는다). 원문은 "요소 찾기" 규칙만 적었다(가정) |

`afterEach(() => vi.restoreAllMocks())` 를 둔다(r2 도움 파일과 같다). `.tsx` 이므로 `MemoryPlannerApp` 을 JSX 로 그린다.

### 3.2 `r3E2eHelpers.ts` 설계 (batch 10)

| 이름 | 동작 |
|---|---|
| `fixedTime` | `'2027-05-01T09:00:00+09:00'` |
| `school`, `calA` | 3.1 표와 같은 JSON 값. `tsx` 를 가져올 수 없으므로 복사해 플레인 객체로 둔다 |
| `ux(id)` | `` `[data-ux-key="ux.toy_venture_go_r3.${id}"]` `` |
| `installApiLog(context, options?)` -> `ApiRequest[]` | `**/api/**` 를 가로챈다. `POST /api/schools/search` 는 200 `[school]`(r2 와 같은 JSON 배열 꼴), `POST /api/calendar` 는 200 `calA`(`options.calendar` 로 바꿀 수 있다), `POST /api/preregistrations` 는 201 빈 본문, `POST /api/reports` 는 201 `{}`(`contentType: 'application/json'`). 그 밖은 404. 받은 요청의 `{ method, path, body: postData() }` 를 쌓는다 |
| `installGa4Log(context)` -> `Ga4Entry[]` | `**googletagmanager.com/**`·`**google-analytics.com/**`·`**analytics.google.com/**` 의 모든 요청을 `{ url, postData }` 로 쌓는다. 경로에 `/collect` 가 들면 쌓은 뒤 204 로 끝내고 아니면 `route.continue()` |
| `eventNames(log)`, `countEvents(log, name)` | URL 쿼리와 본문 줄마다 `en=` 값을 센다 |
| `prepare(context)` -> `{ apiLog, ga4Log }` | `context.clock.setFixedTime(fixedTime)` 뒤 위 두 가로채기를 건다. 페이지를 열기 전에 부른다 |
| `expectPath(page, path)`, `e2eCalculate(page, leave = 2)` | `/` 에서 `ux('01.school_search_input')` 에 `'예시'`, 검색 버튼, 첫 `01.school_pick_button` 클릭, `01.leave_days_input` 에 `String(leave)`, `01.calculate_button` 클릭, `/result` 까지 기다린다 |

r2 파일(`e2eHelpers.ts`)에서 import 하지 않는다. 가로채기 응답의 `calendar` 는 3.1 의 `calA`(`scheduleRows` 9행 포함)이며 JSON 키는 ADR-0007 6절 `PlannerCalendar`·`ScheduleRow` 와 같다.

### 3.3 `fakes.dart` 설계 (batch 11)

위치는 `test/acceptance/toy_venture_go_r3/fakes.dart`. 머리말은 r2 와 같은 `@Tags(['acceptance'])` 와 `library;` 다.

| 이름 | 동작 |
|---|---|
| `d(month, day)`, `today` | `CalendarDate(2027, month, day)`, `const CalendarDate(2027, 5, 1)` |
| `school` | `School(schoolCode: '7010001', officeCode: 'B10', officeName: '서울특별시교육청', name: '예시초등학교', level: SchoolLevel.elementary)` |
| `rowsA` | `const List<NeisScheduleRow>` 9행. 값은 3.1 표(날짜만 `CalendarDate`, `grades` 는 `List<String?>` 6칸) |
| `FakeNeis implements NeisSource` | `searchSchools`·`allSchools` -> `[school]`, `findSchool` -> 코드가 같으면 `school` 아니면 `null`. `fetchSchedule` -> `NeisSchedule(closures: {d(5,3), d(5,4)}, lastDate: d(5,9), rows: rowsA)`. `schedule` 필드를 바꿀 수 있고 `failSchedule` 이 `true` 면 `UpstreamFailure` 를 던진다 |
| `FakeHolidays implements HolidaySource` | `holidaysOfYear` -> `{d(5,5)}` |
| `R3ServerRig` | `FakeNeis`, `FakeHolidays`, `InMemoryPreregistrationStore`, `InMemoryReportStore reports`, `RecordingServerLogger` 를 들고 `createApiHandler(neis, holidays, preregistrations, reports, logger, siteBaseUrl: Uri.parse('https://example.test'), today: () => today)` 로 `handler` 를 만든다. 생성자가 `FakeNeis? neis` 등을 받아 시험이 갈아 끼울 수 있다 |

V4 의 Dart 행 값 대조는 위 표를 기준으로 한다. 시험 함수는 두지 않는다(도움 파일).

## 4. 검증 매핑

task 의 게이트 층 표기를 따랐다. V1·V2·V4·V6 은 파일 내용과 경로를 읽는 검사라 `static` 이다. 이 검사들은 기존 CI 명령이 아니라 batch 마다 직접 Grep·`git diff` 로 돈다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 7 | static | batch 1 뒤 Grep(`TC-toy-venture-go-r2-(008\|013\|018\|019\|028\|041)`)을 `test/acceptance`·`e2e/acceptance` 에 돌려 0줄. batch 7 뒤 `TC-toy-venture-go-r2-[0-9]{3}` 의 고유 값이 A1 의 32개와 같다(테스트 24 + e2e 8) | 지운 r2 TC 가 없다. `grep -rhoE "TC-toy-venture-go-r2-(008\|013\|018\|019\|028\|041)" apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e/acceptance` 가 0줄이다. `grep -rhoE "TC-toy-venture-go-r2-[0-9]{3}" apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e/acceptance \| sort -u` 가 2절 「Key 만 옮길 r2 TC」 32개와 같다(static 층). |
| V2 | 5, 6, 7, 10 | static | 두 디렉토리에서 `toyVentureGoR2\|ux\.toy_venture_go_r2` Grep 이 파일 0개. 새 파일(batch 8~10)에도 이 낱말을 적지 않는다 | 인수 시험에 r2 Key 가 없다. `grep -rlE "toyVentureGoR2\|ux\.toy_venture_go_r2" apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e/acceptance` 가 빈 출력이다(static 층). |
| V3 | 1~11 모두 | static | 매 batch 끝 `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건과 `flutter analyze` 이슈 0건. 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` | 필수 체크가 green 이다. `npm --prefix apps/holiday-planner-web run typecheck`(CIC-0006)·`npm --prefix apps/holiday-planner-web run lint`(CIC-0007)가 오류 0건, `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green, `flutter analyze`(CIC-0001) 이슈 0건, `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002) green 이다(static·unit 층). |
| V3 | 4, 마지막 | unit | CIC-0008 이 `src/build/guideData.test.ts`(fixture 를 읽는 시험)를 포함해 green. CIC-0002 는 `--exclude-tags acceptance` 라 이 task 의 Dart 변경(`acceptance` 태그)과 무관하게 green 이어야 한다 | 위 V3 와 같음 |
| V4 | 4, 8, 9, 10, 11 | static | 파일 4곳을 Grep·Read 로 3.1 표와 대조한다. `r3Helpers.tsx` 의 `calA.scheduleRows` 9행과 05-04 행 `{ date: '2027-05-04', category: '휴업일', eventName: '학년 체험학습 휴업', grades: ['Y','Y','N','N','N','N'], loadedAt: '20270428101500' }`, fixture 7010001 의 `scheduleRows` 9행, `fakes.dart` 의 `rowsA`, `r3E2eHelpers.ts` 의 `calA`. `git diff origin/epic/toy-venture-go-r3 -- apps/holiday-planner-web/e2e/acceptance/fixtures/guide-data.json` 출력에 `7010004` 가 없다 | 공통 준비가 원문과 같다. `r3Helpers.tsx` 의 `calA.scheduleRows` 가 9행이고 2027-05-04 행이 `{ date: '2027-05-04', category: '휴업일', eventName: '학년 체험학습 휴업', grades: ['Y','Y','N','N','N','N'], loadedAt: '20270428101500' }` 다. fixture `guide-data.json` 의 학교 7010001 `calendar.scheduleRows` 가 같은 9행이고 7010004 는 바뀌지 않았다(`git diff epic/toy-venture-go-r3 -- apps/holiday-planner-web/e2e/acceptance/fixtures/guide-data.json` 에 7010004 줄이 없다). Dart `fakes.dart` 의 행 값도 같다(static 층). |
| V5 | 3, 11 | integration | batch 3 착수 전 `flutter test --tags acceptance test/acceptance/toy_venture_go/` 의 통과·실패 수를 기록하고 batch 3·11 뒤와 같은지 본다. 마지막에 전체 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 를 돌려 `test/acceptance/toy_venture_go/` 결과가 같다 | Flutter 기존 인수 시험이 그대로 돈다. `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`(CIC-0003)에서 `test/acceptance/toy_venture_go/` 의 결과가 이 task 앞과 같다(통과 수·실패 수가 같다)(integration 층). |
| V6 | 마지막 | static | `git diff --name-only origin/epic/toy-venture-go-r3` 가 코드 커밋 경로만 보면 모두 `apps/holiday-planner-web/test/acceptance/`·`apps/holiday-planner-web/e2e/acceptance/`·`test/acceptance/` 아래다. `.planning/` 해석은 미결 사안 표 첫 행 | 쓰기 범위. `git diff --name-only epic/toy-venture-go-r3` 의 경로가 모두 `apps/holiday-planner-web/test/acceptance/`·`apps/holiday-planner-web/e2e/acceptance/`·`test/acceptance/` 아래다. |

task 의 V 에는 범위 밖(deferred) 표기가 없어 `out-of-scope` 행이 없다. 남긴 r2 TC 의 최종 green 확인은 TASK-8 V3 몫이다(task N절).

## 5. 리스크·트레이드오프

- 리스크: Key 를 옮긴 r2 TC 대부분이 TASK-3 전까지 red 라 이 task 의 인수 단계 결과가 빨갛다. 대응: task N절이 합의했고 인수 시험은 필수 체크가 아니다. batch 5 에서 red 이유가 "r3 요소가 없음"(단언 실패)인지만 확인해 오타나 import 오류와 구분한다.
- 리스크: fixture 의 `scheduleRows` 를 `guideData.test.ts` 나 빌드가 거부하면(A4) V3 가 깨진다. 대응: batch 4 가 `--only src/build/guideData.test.ts` 로 먼저 닫는다. 거부하면 엔지니어 소유 `src/` 를 못 고치므로 batch 4 를 되돌리고 `blocked` 로 보고한다(TASK-0a 스텁 후속이 필요).
- 리스크: `grep -rhoE` 같은 재귀 명령을 hook 이 막으면 V1·V2 를 같은 명령으로 못 돈다. 대응: 같은 패턴을 Grep 도구로 디렉토리별 실행한다. 판정은 같다.
- 리스크: 일괄 이름 변환의 재타이핑 오타. 대응: `bulk-text-edit.md` 3절 대로 편집 전 사본(`/tmp`)을 떠 두고 파일마다 `Edit`(`replace_all`, 식별자 하나씩)을 쓴다. 같은 파일 안에서 한 이름이 다른 이름의 앞부분인 경우는 없음을 확인했다. 변환 뒤 사본과 비교해 바뀐 줄이 `R2NN`->`R3NN` 뿐인지 본다.
- 리스크: 삭제로 쓰는 곳이 없어지는 import 를 남기면 lint(`no-unused-vars`)가 실패한다. 대응: batch 1 에 `dayKind`·`toyVentureGoR202LeaveUsed`(breakPlanner)와 `fs`·`path`·`elementTexts`(guidePage) 삭제를 명시했고 lint 로 확인한다. `resultScreen`·`guideCalculator` 의 `LeaveUsed` 는 다른 TC 가 계속 쓴다.
- 리스크: `ux()` 가 화면에 없는 id 를 만들 가능성. 대응: 남긴 e2e TC 가 쓰는 id(`01.school_search_input`·`school_search_button`·`school_pick_button`·`selected_school_label`·`leave_days_input`·`calculate_button`·`consent_*`, `02.break_range`·`report_link`·`pricing_open_button`, `03.*` 6종, `04.reason_not_fit`·`report_submit_button`·`report_done`·`back_to_result_link`, 구역별 `service_name`, `06.guide_empty`·`closure_item`·`break_item`·`selected_school`·`leave_days_input`·`calculate_button`)가 r3 `uxKeys.ts` 에 모두 있음을 읽어 확인했다.
- 공용 심볼 fan-in: graphify skip 사유 — `.planning/graphify-out/graph.json` 이 없고 이 task 는 `src/` 의 export 를 수정하지 않는다. 시험 도움 파일 `acceptanceHelpers.tsx` 는 export 이름과 시그니처를 유지하며 `FakeApiCalls.submitReport` 원소 타입만 `ReportPayload` 로 바꾼다. 이 도움 파일을 import 하는 시험 파일이 11개(>5)라 호환 전략을 적는다. `calls.submitReport` 를 읽는 곳은 `requestStates.test.tsx`(`toHaveLength(1)`)와 `alertPanel.test.tsx`(`toHaveLength(0)`) 둘뿐이며 길이만 단언해 타입 변화에 안전하다. 지우는 `report.test.tsx` 의 `toEqual(['not_fit'])` 가 유일한 값 단언이었다. caller 수는 대조군 없이 근거로 쓰지 않았고 import 줄을 직접 읽은 결과다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(static): `TC-toy-venture-go-r2-(008\|013\|018\|019\|028\|041)` 를 `test/acceptance`·`e2e/acceptance` 에서 Grep 한 결과 0줄. 32개 고유값 대조는 batch 7 몫. V3 부분 충족: `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건, `gate_verify.sh --only breakPlanner.test.tsx --only events.test.tsx` 의 `GATE_PARTIAL_RESULT=green checks=1 files=2` | skip: `src/` export 를 바꾸지 않았고 `.planning/graphify-out/graph.json` 이 없다. 삭제한 것은 시험 파일과 시험 안의 `it`·import 뿐이다 | 안 돌림 — 새 판정이나 테스트를 쓰지 않았고 대체되는 시험을 지우는 batch 라서 되돌려 빨개질 대상이 없다 | 테스트: 미작성 — 이 batch 는 r3 TC 가 대신하는 r2 TC 3개와 TC 하나뿐인 파일 2개를 지우는 일이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>바꾼 시험 파일: `breakPlanner.test.tsx`·`events.test.tsx`·`guidePage.spec.ts`(TC-018·019 와 안 쓰는 import 를 지움)<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (삭제만 함)<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 2 | V3 부분 충족(static): `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건. `gate_verify.sh --only requestStates.test.tsx --only alertPanel.test.tsx` 의 `GATE_PARTIAL_RESULT=green checks=1 files=2`. 가짜 `submitReport` 의 매개변수와 `FakeApiCalls.submitReport` 원소가 `ReportPayload` 꼴이다 | skip: `.planning/graphify-out/graph.json` 이 없다. 바꾼 export 는 `FakeApiCalls` 의 원소 타입 하나다. `calls.submitReport` 를 읽는 시험은 `requestStates.test.tsx`(`toHaveLength(1)`)와 `alertPanel.test.tsx`(`toHaveLength(0)`) 둘이고 길이만 단언해 타입 변화에 안전하다 | 안 돌림 — 새 판정 없이 가짜 API 의 인자 타입만 `ReportPayload` 로 바꿨다 | 테스트: 미작성 — 시험 도움 파일의 타입 꼴만 바꿨고 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (도움 파일)<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 3 | V3 충족(static): 전체 `gate_verify.sh` 가 `GATE_VERIFY_RESULT=green checks=6 tests_run=251` 이고 `flutter analyze` 가 통과했다. V5 충족(integration): 수정 전 `test/acceptance/toy_venture_go/` 의 시험 파일 14개를 `--only` 로 돌려 `GATE_PARTIAL_RESULT=green files=14`, 수정 뒤 같은 14개가 같은 결과다. 래퍼가 통과 수·실패 수를 내지 않아 파일 단위 green 으로 같음을 대조했다 | skip: `.planning/graphify-out/graph.json` 이 없다. 바꾼 것은 시험 도움 파일 `ServerRig` 에 `reports` 필드 하나를 더한 것이라 기존 호출자의 시그니처는 그대로다 | 안 돌림 — 새 판정이나 테스트가 없고 도움 파일이 `createApiHandler` 에 선택 인자 `reports` 를 넘기도록 맞췄을 뿐이다 | 테스트: 미작성 — 시험 도움 파일 두 곳에 `reports: InMemoryReportStore()` 를 넘기는 변경이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>바꾼 시험 파일: `harness.dart`·`api_boundary_test.dart`(`createApiHandler` 에 `reports` 인자만 더함)<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (도움 파일)<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 4 | V3 충족(unit): `gate_verify.sh --only apps/holiday-planner-web/src/build/guideData.test.ts` 가 `GATE_PARTIAL_RESULT=green` 이고 이 시험은 `fixture` 상수로 `guide-data.json` 을 읽는다(15·23·61행). 전체 `gate_verify.sh` 가 `GATE_VERIFY_RESULT=green checks=6 tests_run=251`. A4 가정(스텁이 `scheduleRows` 칸을 받는다)은 닫혔다. V4 충족(static): 학교 7010001 `calendar.scheduleRows` 9행이 3.1 표와 같다(2027-05-04 행은 category 휴업일·eventName 학년 체험학습 휴업·grades Y,Y,N,N,N,N·loadedAt 20270428101500). `git diff --stat` 가 이 파일 12줄 추가 1줄 변경(`holidays` 줄 끝 쉼표)이고 7010004 블록은 바뀌지 않았다 | skip: `.planning/graphify-out/graph.json` 이 없다. 코드 심볼이 아니라 JSON 값만 바꿨다 | 안 돌림 — 새 판정이나 테스트가 없다. fixture 를 읽는 기존 단위 시험이 green 인지로 확인했다 | 테스트: 미작성 — 시험 fixture 값을 더하는 변경이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (fixture)<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 5 | V2 부분 충족(static): batch 5 파일 5개(`acceptanceHelpers.tsx`·`e2eHelpers.ts`·`schoolSearch.test.tsx`·`leaveDays.test.tsx`·`aboutConsent.test.tsx`)에서 `toyVentureGoR2\|toy_venture_go_r2` Grep 0건. 옮긴 r3 상수 14종은 `uxKeys.ts` 에 모두 있다. V3 부분 충족(static): `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건. `gate_verify.sh --only schoolSearch.test.tsx` 는 `GATE_PARTIAL_RESULT=red`(예정된 red)이고 실패 이유는 4건 모두 "ux.toy_venture_go_r3.01.school_search_input 요소가 있어야 한다"라 import·타입 오류가 아니다 | skip: `.planning/graphify-out/graph.json` 이 없고 `src/` export 를 바꾸지 않았다. 시험 도움 파일은 export 이름이 그대로이고 안에서 쓰는 상수 이름만 바꿨다 | 안 돌림 — 새 판정이나 테스트 없이 Key 상수 이름만 바꿨다 | 테스트: 미작성 — Key 상수 이름과 문자열 틀만 r3 꼴로 바꾸는 변경이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (Key 이름 변경만 함)<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 6 | V2 부분 충족(static): batch 6 파일 3개(`requestStates.test.tsx`·`consentAnalytics.test.tsx`·`alertPanel.test.tsx`)에서 `toyVentureGoR2\|toy_venture_go_r2` Grep 0건. 옮긴 r3 상수 26종은 `uxKeys.ts` 에 모두 있다(Grep 개수 26/26). `git diff --stat` 의 바뀐 줄 수가 2절 곳 수와 맞는다. V3 부분 충족(static): `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건. `gate_verify.sh --only alertPanel.test.tsx` 는 `GATE_PARTIAL_RESULT=red`(예정된 red)이고 실패 이유는 4건 모두 "ux.toy_venture_go_r3.01.leave_days_input 요소가 있어야 한다"라 import·타입 오류가 아니다 | skip: `.planning/graphify-out/graph.json` 이 없고 `src/` export 를 바꾸지 않았다. 시험 파일 세 개 안에서 쓰는 상수 이름만 바꿨다 | 안 돌림 — 새 판정이나 테스트 없이 Key 상수 이름과 문자열만 바꿨다 | 테스트: 미작성 — Key 상수 이름과 문자열만 r3 꼴로 바꾸는 변경이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (Key 이름 변경만 함)<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 7 | V1 충족(static): `apps/holiday-planner-web/test/acceptance` 에서 `TC-toy-venture-go-r2-[0-9]{3}` 고유값 24개, `e2e/acceptance` 에서 8개를 Grep 으로 모아 합치면 2절 「Key 만 옮길 r2 TC」 32개(001~007·009~012·014~017·020~022·024~027·029~037·040)와 같고 지운 6개(008·013·018·019·028·041)는 없다. V2 충족(static): 두 디렉토리에서 `toyVentureGoR2\|ux\.toy_venture_go_r2\|toy_venture_go_r2` Grep 0건. 옮긴 r3 상수 7종(`02` 구역 6종과 `06SelectedSchool`)은 `uxKeys.ts` 에 모두 있다(Grep 개수 7/7). V3 충족(static·unit): 전체 `gate_verify.sh` 가 `GATE_VERIFY_RESULT=green checks=6 tests_run=251 skipped=0`이고 `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건 | skip: `.planning/graphify-out/graph.json` 이 없고 `src/` export 를 바꾸지 않았다. 시험 파일 네 개 안에서 쓰는 상수 이름만 바꿨다 | 안 돌림 — 새 판정이나 테스트 없이 Key 상수 이름만 바꿨다 | 테스트: 미작성 — Key 상수 이름만 r3 꼴로 바꾸는 변경이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>바꾼 시험 파일: `resultScreen.test.tsx`·`breakPlanner.test.tsx`·`events.test.tsx`·`guideCalculator.test.tsx`(Key 상수 이름만 바꿈)<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (Key 이름 변경만 함)<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 8 | V4 부분 충족(static): `r3Helpers.tsx` 의 `rowsA` 가 9행이고 2027-05-04 행이 `{ date: '2027-05-04', category: '휴업일', eventName: '학년 체험학습 휴업', grades: ['Y','Y','N','N','N','N'], loadedAt: '20270428101500' }` 로 3.1 표와 같다(파일을 읽어 대조). `calB`·`calC`·`calD` 는 `calA` 행을 바꿔 만들고 `schoolClosures` 값이 원문(B `['2027-05-03']`, C `[]`)과 같다. V3 부분 충족(static): `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건. V2: 새 파일에 r2 Key 낱말이 없다 | skip: `.planning/graphify-out/graph.json` 이 없다. 새 파일의 export 만 있고 기존 심볼을 바꾸지 않았다 | 안 돌림 — 새 판정이나 테스트가 없는 시험 도움 파일이다 | 테스트: 미작성 — 시험 도움 파일(자료와 가짜 API)을 만드는 변경이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (도움 파일)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V3 부분 충족(static): `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건. 임시 탐침 시험(`r3/probe.test.tsx`, 커밋하지 않고 `git rm -f` 로 지움)을 `gate_verify.sh --only` 로 돌려 확인했다. 값 탐침(rowsA 9행, 05-04 행, blank, calB·calC·calD 값, `fakeApi === createFakeApi`)과 `mountApp({ consent: 'granted' })`·`reenter`(같은 store, 새 api)가 통과했다. `openResult`·`openReport`·`submitDated`·`dateButton` 은 화면에 r3 요소가 아직 없어 "ux.toy_venture_go_r3.01.leave_days_input 요소가 있어야 한다" 단언 실패로 끝났다(import·타입 오류 아님). `r3Helpers.tsx` 는 `.test.` 이름이 아니라 vitest include 에 걸리지 않는다 | skip: `.planning/graphify-out/graph.json` 이 없다. 새 파일의 export 만 더했고 기존 심볼을 바꾸지 않았다 | 안 돌림 — 새 판정이나 테스트가 없는 시험 도움 파일이다 | 테스트: 미작성 — 화면을 여는 시험 도움 함수를 만드는 변경이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다(탐침은 지웠다)<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (도움 파일)<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V4 부분 충족(static): `r3E2eHelpers.ts` 의 `calA.scheduleRows` 가 9행이고 2027-05-04 행이 `{ date: '2027-05-04', category: '휴업일', eventName: '학년 체험학습 휴업', grades: ['Y','Y','N','N','N','N'], loadedAt: '20270428101500' }` 로 3.1 표와 같다(파일을 읽어 대조. `blankRow` 로 만든 6행은 category·eventName null, grades 6칸 null, loadedAt `20270420090000`). V2 충족(static): 새 파일에 r2 Key 낱말이 없다. V3 부분 충족(static): `npm --prefix apps/holiday-planner-web run typecheck`·`run lint` 오류 0건. `playwright.config.ts` 는 `testDir: 'e2e'` 에 `testMatch` 를 두지 않아 기본값(`*.spec.*`·`*.test.*`)만 모으므로 `r3E2eHelpers.ts` 는 시험으로 잡히지 않는다 | skip: `.planning/graphify-out/graph.json` 이 없다. 새 파일의 export 만 있고 기존 심볼을 바꾸지 않았다 | 안 돌림 — 새 판정이나 테스트가 없는 시험 도움 파일이다 | 테스트: 미작성 — 브라우저 시험 도움 함수를 만드는 변경이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (도움 파일)<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V4 충족(static): `fakes.dart` 의 `rowsA` 가 `NeisScheduleRow` 9행이고 2027-05-04 행이 `date 2027-05-04, category 휴업일, eventName 학년 체험학습 휴업, grades [Y,Y,N,N,N,N], loadedAt 20270428101500` 로 3.1 표와 같다(파일을 읽어 대조). 나머지 행의 category·eventName 은 null, grades 6칸 null 이고 05-03 은 `재량휴업일` Y 6칸, 05-06 은 `기타구분` `학교 행사` Y 6칸이다. `FakeNeis.schedule` 은 `closures {05-03, 05-04}, lastDate 05-09, rows rowsA`, `FakeHolidays.holidays` 는 `{05-05}`, `today` 는 `CalendarDate(2027, 5, 1)`. 4곳 대조: 웹 `r3Helpers.tsx`·`r3E2eHelpers.ts`·fixture(batch 4)·Dart `fakes.dart` 모두 같은 9행. V3 충족(static): `dart analyze test/acceptance/toy_venture_go_r3` 이슈 0건. 전체 `gate_verify.sh --base origin/epic/toy-venture-go-r3` 가 `GATE_VERIFY_RESULT=green checks=6 sha=a24dc81 tests_run=251 skipped=0`(`sha` 는 batch 10 커밋이고 batch 11 파일은 커밋 전 작업트리). V5: 새 파일은 `_test.dart` 가 아니라 시험으로 수집되지 않아 기존 `test/acceptance/toy_venture_go/` 시험 수가 바뀌지 않는다 | skip: `.planning/graphify-out/graph.json` 이 없다. 새 파일의 export 만 있고 기존 심볼을 바꾸지 않았다 | 안 돌림 — 새 판정이나 테스트가 없는 시험 도움 파일이다 | 테스트: 미작성 — 서버 인수 시험용 가짜를 만드는 변경이라 결함 종류 다섯을 새로 쓰거나 고치지 않는다<br>테스트 이름: 제목 0개 대조(새로 쓴 제목 없음), 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 (도움 파일)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 task 는 `qa` 소유라 쓰기 범위가 `apps/holiday-planner-web/test/acceptance/`·`apps/holiday-planner-web/e2e/acceptance/`·`test/acceptance/` 로 제한된다. `src/**`·`lib/**`·`bin/**`·`app/**` 본문은 읽지 않았다. 시그니처는 `context/TASK-0a.md` 와 공개 선언(`plannerApi.ts`·`plannerCalendar.ts`·`uxKeys.ts`·`sources.dart`·`report_store.dart`·`api_handler.dart` 의 선언부)에서만 가져왔다.
- Key 이름 변환은 기계적이다. 확인한 대응 일부는 `toyVentureGoR201LeaveDaysInput` -> `toyVentureGoR301LeaveDaysInput`, `toyVentureGoR202BreakRange` -> `toyVentureGoR302BreakRange`, `toyVentureGoR206ClosureItem` -> `toyVentureGoR306ClosureItem` 이다. r3 에서 뜻이 바뀌는 요소(예: 06 구역 `closure_item` 의 글자 꼴)는 남긴 r2 TC 가 아니라 r3 TC 몫이다.
- r2 `e2eHelpers.ts` 의 `/api/reports` 204 응답은 그대로 둔다. r3 `installApiLog` 가 201 `{}` 를 준다(ADR-0007 2절 부연 10).
- r3 공통 준비 쓰는 법(batch 8~11). 시험 계획 본문의 낱말을 그대로 export 한다.
  - 위젯 `test/acceptance/r3/r3Helpers.tsx`: `import { school, blank, rowsA, calA, calB, calC, calD, today, fakeApi, openResult, openReport, submitDated, dateButton } from './r3/r3Helpers'`. 값 상수(`today`·`school`·`blank`·`rowsA`·`calA`~`calD`·`leakStrings`)는 그대로 쓴다.
  - `fakeApi` 는 `createFakeApi` 와 같은 생성 함수다. 시험마다 `const api = fakeApi({ fetchCalendar: () => deferredValue.promise })` 로 새 가짜를 만들고 `api.calls.submitReport` 같은 호출 목록을 읽는다. 늦은 응답은 `deferred<T>()`, 오류는 `Promise.reject(new PlannerOffline())` 를 `partial` 로 넘긴다.
  - `mountApp({ api, store, consent: 'granted' | 'denied', initialPath, guideSchool })` 는 `Mounted`(`container`·`user`·`store`·`transport`·`createTransport`·`analytics`·`navigated`·`api`·`unmount`·`rerender`)를 돌려준다. 동의를 고르지 않은 상태는 `consent` 를 생략한다. 다시 들어오기는 `reenter(mounted)` 다.
  - `openResult(leave, calendar = calA, options?)`·`openReport(leave = 2, calendar = calA, options?)` 는 `Mounted` 를 돌려준다. 가짜 API 를 바꾸려면 `options.api` 를 쓴다.
  - `dateButton(d)`·`submitDated(d = '2027-05-04')` 는 시험 계획 본문대로 날짜만 받고 가장 최근에 `mountApp` 으로 그린 화면을 쓴다. 다른 화면을 가리키려면 `dateButton(d, container)`·`submitDated(d, mounted)` 로 둘째 인자를 준다. 도움 파일을 import 하면 시험마다 끝난 뒤 `vi.restoreAllMocks()` 가 돈다.
  - 브라우저 `e2e/acceptance/r3/r3E2eHelpers.ts`: `const { apiLog, ga4Log } = await prepare(context)` 가 시계 고정과 두 가로채기를 걸고 두 목록을 돌려준다. 계산 응답을 바꾸려면 `installApiLog(context, { calendar })` 를 따로 쓴다. `e2eCalculate(page, leave = 2)` 는 `/` 에서 시작하고 `/result` 까지 간다. `countEvents(ga4Log, '이벤트이름')`·`eventNames(ga4Log)` 로 GA4 이벤트를 센다. `ux('02.break_range')` 는 r3 문자열 틀 선택자를 만든다.
  - Dart `test/acceptance/toy_venture_go_r3/fakes.dart`: `today`·`school`·`rowsA`·`d(월, 일)`·`FakeNeis`·`FakeHolidays`·`R3ServerRig`. `R3ServerRig()` 가 `handler` 와 가짜 저장소를 만들고, 갈아 끼울 가짜는 생성자 인자(`neis:`·`holidays:`·`preregistrations:`·`reports:`·`logger:`)로 넘긴다. 학사일정을 바꾸려면 `rig.neis.schedule = NeisSchedule(...)`, 외부 실패는 `rig.neis.failSchedule = true`.
  - 사전 리뷰 지적으로 `r3Helpers.tsx` 의 `afterEach` 가 「가장 최근 화면」 기억(`latest`)도 비운다. 그래서 `mountApp` 없이 `submitDated()`·`dateButton(d)` 를 부르면 앞 시험 화면 대신 "mountApp 으로 화면을 먼저 그려야 한다" 오류가 난다.
  - 열기 도움 함수(`openResult` 등)는 화면에 r3 요소가 생기기 전에는 "ux.toy_venture_go_r3.01.leave_days_input 요소가 있어야 한다" 단언 실패로 끝난다. 탐침으로 확인했다.
