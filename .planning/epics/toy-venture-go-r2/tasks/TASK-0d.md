<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 실행 환경 (vitest·Playwright 설정)

## 1. 목적

테스트 계획이 widget(vitest + jsdom)과 integration(Playwright) 두 층을 배정했다. 두 실행기의 설정 파일을 먼저 두어 인수 테스트(TASK-0b)와 구현 task 의 단위 시험이 같은 환경에서 돈다.

- 연결되는 brief 능력: 테스트 계획 1절 층 나누기와 4절 실행 환경
- 끝나면: `npm run test` 가 jsdom 에서 돌고 `e2e/` 를 집지 않는다. `npm run test:e2e` 가 fixture 빌드 산출물 `out/` 을 `serve` 로 띄워 chromium 으로 돈다.

## 2. 범위

- 영향 파일(추정):
  - `apps/holiday-planner-web/vitest.config.ts`: 환경 `jsdom`, `include` 는 `src/**`·`test/**` 의 `*.test.ts(x)`, `exclude` 는 `e2e/**`·`node_modules/**`·`.next/**`·`out/**`. acceptance 디렉토리는 빼지 않는다(필수 체크와 로컬 게이트는 명령의 `--exclude '**/acceptance/**'` 로 뺀다. context/TASK-0c.md 1절). 인수 테스트를 뺀 시험이 아직 없을 때도 CIC-0008 이 green 이도록 `passWithNoTests: true` 를 둔다. 경로 별칭이 있으면 `tsconfig.json` 과 같게 둔다.
  - `apps/holiday-planner-web/vitest.setup.ts`(필요하면): Testing Library 정리(`cleanup`)와 jsdom 보강.
  - `apps/holiday-planner-web/playwright.config.ts`: `testDir` 는 `e2e`, 프로젝트는 chromium 하나, `webServer` 는 `npx serve out -l <포트>`(테스트 계획 1절 공통 준비(integration)), `use.baseURL` 은 그 주소, `timezoneId` 는 `Asia/Seoul`. 리포터는 명령 인자(`--reporter=list,json`)가 정하므로 설정에 고정하지 않는다.
- 명시적 제외(non-goals): 시험 본문과 fixture 자료(TASK-0b), `package.json`(TASK-0a 가 의존 패키지와 scripts 를 넣었다), 앱 코드, CI workflow(TASK-0c).
- 건드리면 회귀 나는 것: Source 루트 `dart_test.yaml`·`test/` 의 Flutter 시험 환경.

## 3. 의존성

- 선행 task: TASK-0a(`package.json`·`tsconfig.json`·시험 도구 devDependencies)
- 외부 자원·결정: 이 설정 파일들이 Product `pipeline.yaml` 의 `owns.qa.source` 에 없을 수 있다(INDEX N절 열린 점 2).

## 4. 검증 기준

- [ ] V1: `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008 과 같은 명령, unit 층)가 시험 0개 상태에서 종료 코드 0 이다. 같은 명령의 실행 목록에 `e2e/` 아래 파일이 없다.
- [ ] V2: `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json`(CIC-0009 명령)이 jsdom 환경으로 돈다. 확인용으로 `test/acceptance/` 아래에 `document` 를 읽는 임시 시험 하나를 두고 돌려 green 인 것을 본 뒤 그 파일을 지우고 커밋하지 않는다.
- [ ] V3: `npm --prefix apps/holiday-planner-web exec -- playwright test --list` 가 설정을 오류 없이 읽는다(`e2e/` 에 시험이 없으면 0개로 끝난다). `webServer` 명령이 `serve out` 이고 `timezoneId` 가 `Asia/Seoul` 이다.
- [ ] V4: `npm --prefix apps/holiday-planner-web run typecheck` 가 두 설정 파일을 포함해 오류 0건이다(CIC-0006, static 층).

## N. Notes

_N/A_
