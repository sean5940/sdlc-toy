<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-0d
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-0d.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 실행 환경 (vitest·Playwright 설정)

## 판정 요약

- 만드는 것: `apps/holiday-planner-web/` 에 `vitest.config.ts`·`vitest.setup.ts`·`playwright.config.ts` 를 두고, `tsconfig.json` 의 `include` 에 이 세 파일을 더한다. UI task 가 아니다.
- 지금 판정할 것: `tsconfig.json` 은 task 영향 파일 목록에 없다. 지금 `include` 가 `src`·`app`·`test`·`e2e` 만 잡아 루트의 설정 파일을 타입 검사하지 않으므로, V4(두 설정 파일 포함 오류 0건)를 지키려고 세 줄을 더했다. 경로 별칭·컴파일 옵션은 건드리지 않았다.
- 남은 위험: (1) 이 설정 파일들이 QA 소유 경로(`owns.qa.source`)에 없을 수 있다(INDEX N절 열린 점 2). 검증이 `scope_violation` 으로 막으면 소유 경로를 넓히는 결정이 필요하다. (2) `playwright test --list` 는 `e2e/` 에 시험이 없으면 "No tests found" 로 종료 코드 1 이다. 설정은 오류 없이 읽힌다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: Playwright `webServer` 포트는 테스트 계획에 값이 없어 Vite 미리보기 관습값 4173 으로 둔다. 주소는 `http://127.0.0.1:4173` 이다.
- A2: vitest globals 를 켜지 않는다. 그래서 Testing Library 자동 정리가 등록되지 않아 `vitest.setup.ts` 에서 `afterEach(cleanup)` 을 직접 건다.
- A3: JSX 변환은 `esbuild.jsx: 'automatic'` 으로 tsconfig 의 `react-jsx` 와 맞춘다. 경로 별칭 `@` 는 tsconfig `paths` 의 `@/*` -> `./*` 와 같다.
- A4: `reuseExistingServer` 는 CI 밖에서만 켠다. 로컬에서 이미 띄운 `serve` 를 다시 쓰게 하려는 관습값이다.

## 2. 영향 파일

| 파일 | 변경 | 이유 |
|---|---|---|
| `apps/holiday-planner-web/vitest.config.ts` | 신규 | jsdom·include·exclude·passWithNoTests |
| `apps/holiday-planner-web/vitest.setup.ts` | 신규 | 시험마다 Testing Library 정리 |
| `apps/holiday-planner-web/playwright.config.ts` | 신규 | testDir e2e·chromium·serve out·Asia/Seoul |
| `apps/holiday-planner-web/tsconfig.json` | 수정 | 세 설정 파일을 타입 검사에 넣는다(V4) |

## 3. Commit 로드맵

| batch | 커밋 | 파일 |
|---|---|---|
| 1 | test: 휴일 플래너 웹앱 vitest·Playwright 실행 설정을 둔다 | 위 4개 |

## 4. 검증 매핑

| V | 게이트 | 확인 방법 |
|---|---|---|
| V1 | unit | `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'` 종료 코드 0, `e2e/` 임시 파일이 집히지 않음 |
| V2 | unit | CIC-0009 명령을 `test/acceptance/` 임시 시험(document 읽기)으로 돌려 green, 임시 파일 커밋 안 함 |
| V3 | static | `npm --prefix apps/holiday-planner-web exec -- playwright test --list` |
| V4 | static | `npm --prefix apps/holiday-planner-web run typecheck` |

## 5. 리스크·트레이드오프

- fan-in: graphify skip. 새 설정 파일과 tsconfig `include` 세 줄뿐이고 기존 심볼을 고치지 않는다.
- Source 루트 Flutter 시험 환경(`dart_test.yaml`·`test/`)은 건드리지 않는다. 로컬 게이트로 그대로 green 인지 본다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit 시험 0개에서 "No test files found, exiting with code 0", exclude 에 `e2e/**`. 임시 `e2e/probe.test.ts`(늘 실패)를 둔 채 필터 없는 `npm run test` 도 그 파일을 집지 않음<br>V2 충족 · unit 임시 `test/acceptance/probe.test.tsx`(render 뒤 `document.body` 읽기, 다음 시험에서 빈 body 확인) 2건 통과, JSON 리포트 기록. 임시 파일 삭제<br>V3 충족 · static 설정 읽기 오류 없음("Total: 0 tests in 0 files", 시험이 없어 종료 코드 1). 임시 `e2e/probe.spec.ts` 를 두면 1건이 목록에 잡힘. 삭제<br>V4 충족 · static typecheck 오류 0건, lint 오류 0건 | skip: 신규 설정 파일, 기존 심볼 수정 없음 | 해당 없음(설정 batch, 판정 로직 없음) | 없음(설정 batch). 임시 탐침 셋은 커밋 안 함 |

## N. Notes

- `playwright test --list` 를 시험 0개에서 종료 코드 0 으로 끝내려면 명령에 `--pass-with-no-tests` 를 붙여야 한다. 설정 파일로는 바꿀 수 없어 그대로 둔다. 인수 시험(TASK-0b)이 들어오면 문제가 사라진다.
