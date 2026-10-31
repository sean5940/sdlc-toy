<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-0b
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: high
authors: [TC-toy-venture-go-r2-001, TC-toy-venture-go-r2-002, TC-toy-venture-go-r2-003, TC-toy-venture-go-r2-004, TC-toy-venture-go-r2-005, TC-toy-venture-go-r2-006, TC-toy-venture-go-r2-007, TC-toy-venture-go-r2-008, TC-toy-venture-go-r2-009, TC-toy-venture-go-r2-010, TC-toy-venture-go-r2-011, TC-toy-venture-go-r2-012, TC-toy-venture-go-r2-013, TC-toy-venture-go-r2-014, TC-toy-venture-go-r2-015, TC-toy-venture-go-r2-016, TC-toy-venture-go-r2-017, TC-toy-venture-go-r2-018, TC-toy-venture-go-r2-019, TC-toy-venture-go-r2-020, TC-toy-venture-go-r2-021, TC-toy-venture-go-r2-022, TC-toy-venture-go-r2-024, TC-toy-venture-go-r2-025, TC-toy-venture-go-r2-026, TC-toy-venture-go-r2-027, TC-toy-venture-go-r2-028, TC-toy-venture-go-r2-029, TC-toy-venture-go-r2-030, TC-toy-venture-go-r2-031, TC-toy-venture-go-r2-032, TC-toy-venture-go-r2-033, TC-toy-venture-go-r2-034, TC-toy-venture-go-r2-035, TC-toy-venture-go-r2-036, TC-toy-venture-go-r2-037, TC-toy-venture-go-r2-040, TC-toy-venture-go-r2-041]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0b: 인수 테스트 작성 (자동 TC 38개)

## 1. 목적

승인된 테스트 계획의 자동 TC(oracle widget 28개·integration 10개)를 인수 테스트로 쓴다. 테스트는 TASK-0a 스텁 대상으로 컴파일되고 assertion 으로 실패해야 한다. 이후 구현 task 는 이 테스트를 green 으로 만드는 것으로 끝난다.

- 연결되는 brief 능력: PRD AC-toy-venture-go-r2-001~022·024~037 과 NFR-toy-venture-go-r2-01·02 의 자동 검증
- 끝나면: CIC-0009·CIC-0010 이 이 에픽의 수용 기준을 실행 가능한 시험으로 돌린다

## 2. 범위

- 영향 디렉토리(추정):
  - widget TC 28개: `apps/holiday-planner-web/test/acceptance/` 아래. 파일 이름은 `context/TASK-0b.md` 각 TC 의 「게이트」 줄을 따른다(`schoolSearch.test.tsx`, `leaveDays.test.tsx`, `breakPlanner.test.tsx`, `resultScreen.test.tsx`, `report.test.tsx`, `alertPanel.test.tsx`, `guideCalculator.test.tsx`, `consentAnalytics.test.tsx`, `events.test.tsx`, `requestStates.test.tsx`, `aboutConsent.test.tsx`, `guideLines.test.ts`). 공통 준비(`fakeApi`·`school`·`cal006`·`openResult`)는 같은 디렉토리의 도움 파일 하나에 둔다.
  - integration TC 10개: `apps/holiday-planner-web/e2e/acceptance/` 아래(`guidePage.spec.ts`, `serviceName.spec.ts`, `notFound.spec.ts`, `consent.spec.ts`, `staticExport.spec.ts`, `overflow.spec.ts`, `ga4Leak.spec.ts`)와 fixture `e2e/acceptance/fixtures/guide-data.json`(테스트 계획 1절 공통 준비(integration)의 학교 둘).
- 테스트 이름 규칙: 테스트 이름 문자열 앞머리에 TC-ID 를 둔다. 예: `it('TC-toy-venture-go-r2-006 ...')`, `test('TC-toy-venture-go-r2-018 ...')`. 하네스는 제목의 첫 토큰을 TC-ID 로 읽는다.
- 스텁 위에서 assertion 으로 실패하게 쓰는 규칙: 요소를 누르거나 값을 넣기 전에 `expect(el).not.toBeNull()`(또는 `toBeInTheDocument()`)로 먼저 단언한다. 스텁 화면은 아무것도 그리지 않아 단언 없이 누르면 `TypeError` 로 실패하고 red-first 의 「assertion 실패」 가 되지 않는다.
- 명시적 제외(non-goals):
  - device_manual TC(023·038·039·101·102·103)는 코드로 쓰지 않는다.
  - `src/`·`app/`·설정 파일·`package.json` 은 고치지 않는다.
- 건드리면 회귀 나는 것: Source 루트 `test/` 의 Flutter 시험(특히 `test/acceptance/toy_venture_go/`, 테스트 계획 5절).

## 3. 의존성

- 선행 task:
  - TASK-0a: 스텁 시그니처와 `uxKeys.ts`
  - TASK-0d: vitest·Playwright 설정
- 외부 자원·결정: 하네스 시험 실행기가 이 앱의 vitest 시험을 셀 수 있어야 이 task 의 red-first 가 기계로 판정된다(INDEX N절 열린 점 1).

## 4. 검증 기준

- [ ] V1: 자동 TC 38개마다 그 TC-ID 로 시작하는 테스트가 하나 이상 있다. 층은 테스트 계획과 같다.
  - widget(vitest, `test/acceptance/`): TC-toy-venture-go-r2-001~017, 021, 026~034, 041
  - integration(Playwright, `e2e/acceptance/`): TC-toy-venture-go-r2-018~020, 022, 024, 025, 035~037, 040
  - `grep -rhoE "TC-toy-venture-go-r2-[0-9]{3}" apps/holiday-planner-web/test/acceptance apps/holiday-planner-web/e2e/acceptance | sort -u` 의 결과가 frontmatter `authors` 목록과 같다.
- [ ] V2: red-first(widget). TASK-0a 스텁 위에서 CIC-0009 명령 `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json` 을 돌린다.
  - 로딩·컴파일 오류가 0건이다.
  - widget TC 28개의 모든 테스트가 assertion(`AssertionError`)으로 실패하고 skip 이 0 이다.
  - 승인된 테스트 계획에는 `baseline: green` 을 단 TC 가 없다. 그래서 green 예외는 없다.
- [ ] V3: red-first(integration). TASK-0a 스텁 위에서 CIC-0010 명령을 돌리면 integration TC 10개가 모두 실패한다. 스텁 빌드가 안내 페이지를 만들지 않아 빌드 단계에서 끝나면 그 출력을 PR 설명에 붙인다. `npm --prefix apps/holiday-planner-web exec -- playwright test --list` 에 10개 TC-ID 가 모두 나온다.
- [ ] V4: 스텁 위에서 green 으로 지나는 TC 를 이 task 에서 green 허용으로 풀지 않는다. 그런 TC 가 보이면 테스트 계획을 고칠 상류 결함으로 보고 이 task 를 blocked 로 둔다.
- [ ] V5: 필수 게이트에서 빠지는지 확인한다. `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이고 그 실행 목록에 `test/acceptance/`·`e2e/` 파일이 없다. `npm --prefix apps/holiday-planner-web run typecheck`·`lint`(CIC-0006·0007)가 시험 파일을 포함해 오류 0건이다.
- [ ] V6: 이벤트 TC 가 들어 있다. analytics-spec 의 EVT 를 `observes` 로 잇는 자동 TC 다섯(TC-toy-venture-go-r2-026·028·029·030·040, EVT-01~06)이 V1 의 목록에 있다. 웹 venture 의 지표 이벤트를 인수 테스트가 덮는다는 확인이다(plan-qa-06).

## N. Notes

- TC 본문의 정본은 Product 테스트 계획이고 이 task 는 `context/TASK-0b.md` 사본을 읽는다.
- 한 TC 가 순수 함수와 화면을 함께 본다(TC-006~008·010·011 등). 앞 구현 task(TASK-1)의 검증에서는 그 TC 가 화면 task(TASK-6)를 기다리며 red 로 남는다(deferred). INDEX N절 TC 배정 참고.
