<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-0b
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: high
authors: [TC-toy-venture-go-r3-001, TC-toy-venture-go-r3-002, TC-toy-venture-go-r3-003, TC-toy-venture-go-r3-004, TC-toy-venture-go-r3-005, TC-toy-venture-go-r3-006, TC-toy-venture-go-r3-007, TC-toy-venture-go-r3-008, TC-toy-venture-go-r3-009, TC-toy-venture-go-r3-010, TC-toy-venture-go-r3-011, TC-toy-venture-go-r3-012, TC-toy-venture-go-r3-013, TC-toy-venture-go-r3-014, TC-toy-venture-go-r3-015, TC-toy-venture-go-r3-016, TC-toy-venture-go-r3-017, TC-toy-venture-go-r3-018, TC-toy-venture-go-r3-019, TC-toy-venture-go-r3-020, TC-toy-venture-go-r3-021, TC-toy-venture-go-r3-022, TC-toy-venture-go-r3-023, TC-toy-venture-go-r3-024, TC-toy-venture-go-r3-025, TC-toy-venture-go-r3-026, TC-toy-venture-go-r3-027, TC-toy-venture-go-r3-029, TC-toy-venture-go-r3-030, TC-toy-venture-go-r3-031]
decided-by: [ADR-0007]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0b: r3 인수 테스트 작성 (자동 TC 30개)

## 1. 목적

승인된 테스트 계획의 자동 TC(oracle widget 23개·integration 7개)를 인수 테스트로 쓴다. 테스트는 TASK-0a 스텁 대상으로 컴파일되고 assertion 으로 실패해야 한다. 이후 구현 task 는 배정된 TC 를 green 으로 만드는 것으로 끝난다.

- 연결되는 brief 능력: PRD AC-toy-venture-go-r3-001~027 과 NFR-toy-venture-go-r3-01·02 의 자동 검증
- 끝나면: CIC-0003·CIC-0009·CIC-0010 이 이 에픽의 수용 기준을 실행 가능한 시험으로 돌린다

## 2. 범위

- 영향 디렉토리(추정). 파일 이름은 `context/TASK-0b.md` 각 TC 의 「게이트」 줄을 따른다.
  - widget TC 23개(TC-001~012, 015, 017~025, 029): `apps/holiday-planner-web/test/acceptance/r3/` 아래 `scheduleClassifier.test.tsx`, `resultScreen.test.tsx`, `reportScreen.test.tsx`, `guideCalculator.test.tsx`, `events.test.tsx`, `consentAnalytics.test.tsx`, `alertPanel.test.tsx`, `reportStates.test.tsx`, `guideLines.test.ts`.
  - integration(웹) TC 5개(TC-013, 014, 026, 027, 031): `apps/holiday-planner-web/e2e/acceptance/r3/` 아래 `guidePage.spec.ts`, `ga4Leak.spec.ts`, `overflow.spec.ts`, `consent.spec.ts`.
  - integration(서버) TC 2개(TC-016, 030): Source 루트 `test/acceptance/toy_venture_go_r3/` 아래 `calendar_rows_test.dart`, `report_route_test.dart`. 파일 머리에 `@Tags(['acceptance'])`.
  - 공통 준비는 TASK-0d 의 `r3Helpers.tsx`·`r3E2eHelpers.ts`·`fakes.dart` 를 쓴다. 모자란 도움 함수는 같은 파일에 더한다.
- 테스트 이름 규칙: 테스트 이름 문자열 앞머리에 TC-ID 를 둔다. 예: `it('TC-toy-venture-go-r3-003 일부 학년 날을 빼고 3일 구간', ...)`, `test('TC-toy-venture-go-r3-013 ...')`, Dart `test('TC-toy-venture-go-r3-016 ...')`.
- 스텁 위에서 assertion 으로 실패하게 쓰는 규칙: 요소를 누르거나 값을 넣기 전에 `expect(el).not.toBeNull()`(또는 `toBeInTheDocument()`)로 먼저 단언한다. 스텁 화면은 r3 Key 요소를 그리지 않아 단언 없이 누르면 `TypeError` 로 끝나 red-first 의 「assertion 실패」 가 되지 않는다.
- 공통 머리(`beforeEach`·`beforeAll`·`afterEach`)는 준비만 한다. 다른 task 몫 값(문구 상수, 분류 결과, 이벤트 매개변수)을 견주는 단언을 공통 머리에 두지 않는다. 그래야 구현 task 하나로 그 task 에 배정된 TC 가 green 이 된다(INDEX 2절 TC 배정).
- 명시적 제외(non-goals):
  - device_manual TC(028·101·102·103)는 코드로 쓰지 않는다.
  - `src/`·`app/`·`lib/`·`bin/`·설정 파일·`package.json` 은 고치지 않는다. r2 인수 시험은 TASK-0d 가 정리했으므로 다시 고치지 않는다.
- 건드리면 회귀 나는 것: TASK-0d 가 Key 를 옮긴 r2 인수 시험, Source 루트 `test/acceptance/toy_venture_go/`.

## 3. 의존성

- 선행 task:
  - TASK-0a: 스텁 시그니처와 r3 Key 상수
  - TASK-0d: 공통 준비와 fixture
- 외부 자원·결정: 하네스 시험 실행기(`ultra.config.json` 의 `tc_runners`)가 vitest·Playwright·flutter 를 고른다. Playwright 리포트를 판정에 쓰는지는 테스트 계획 N절 상류 확인 요청이다(INDEX N절).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: 자동 TC 30개마다 그 TC-ID 로 시작하는 테스트가 하나 이상 있고 층이 테스트 계획과 같다. `grep -rhoE "TC-toy-venture-go-r3-[0-9]{3}" apps/holiday-planner-web/test/acceptance/r3 apps/holiday-planner-web/e2e/acceptance/r3 test/acceptance/toy_venture_go_r3 | sort -u` 의 결과가 frontmatter `authors` 30개와 같다(static 층).
- [ ] V2: red-first(widget). TASK-0a 스텁 위에서 `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json`(CIC-0009)을 돌린다. 로딩·컴파일 오류가 0건이고 `test/acceptance/r3/` 의 widget TC 23개의 모든 테스트가 assertion(`AssertionError`)으로 실패하며 skip 이 0 이다.
- [ ] V3: red-first(서버). `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`(CIC-0003)에서 TC-016·030 이 컴파일 오류 없이 `expect` 실패(`TestFailure`)로 끝난다.
- [ ] V4: red-first(웹 integration). `npm --prefix apps/holiday-planner-web run build:fixture` 뒤 `npm --prefix apps/holiday-planner-web run test:e2e -- e2e/acceptance/r3 --reporter=list` 에서 TC-013·014·026·027·031 이 모두 실패하고 `npm --prefix apps/holiday-planner-web exec -- playwright test --list e2e/acceptance/r3` 에 다섯 TC-ID 가 모두 나온다. `build:fixture` 는 측정 ID 를 주지 않는다. CI 의 CIC-0010 job 은 `GA4_MEASUREMENT_ID` 를 준다.
- [ ] V5: 승인된 테스트 계획에는 `baseline: green` 을 단 TC 가 없다. 스텁 위에서 green 으로 지나는 TC 가 있으면 이 task 에서 green 허용으로 풀지 않고 테스트 계획을 고칠 상류 결함으로 보고 이 task 를 blocked 로 둔다.
- [ ] V6: 필수 체크에서 빠지는지 확인한다. `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이고 실행 목록에 `test/acceptance/r3/` 파일이 없다. `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 시험 파일을 포함해 오류 0건이다. `flutter analyze`(CIC-0001) 이슈 0건, `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002) green 이다.
- [ ] V7: 이벤트 TC 가 들어 있다. analytics-spec 의 EVT 를 `observes` 로 잇는 자동 TC(TC-017·018·019·020·022·031, EVT-01~07)가 V1 의 목록에 있다(plan-qa-06).

## N. Notes

- TC 본문의 정본은 Product 테스트 계획이고 이 task 는 `context/TASK-0b.md` 사본을 읽는다.
- 한 TC 파일에 여러 task 몫 TC 가 섞일 수 있다(예: `resultScreen.test.tsx` 의 003~008 은 TASK-3, `scheduleClassifier.test.tsx` 의 001·002 는 TASK-4). TC 마다 독립 `it` 로 두어 하네스가 TC 단위로 센다.
