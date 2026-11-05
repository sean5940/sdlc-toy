<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-9
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-9.md
  - .planning/epics/toy-venture-go-r3/context/TASK-8.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-8.md
supersedes: null
superseded-by: null
---

# Impl: TASK-9 TC-031 이 쓰는 r3 e2e 도움 함수 두 곳을 테스트 계획대로 고친다

## 판정 요약

- 만드는 것: `apps/holiday-planner-web/e2e/acceptance/r3/r3E2eHelpers.ts` 의 `ga4Chunks` 와 `e2eCalculate` 두 함수만 고친다. 구현 코드·시험 본문(`consent.spec.ts`)·테스트 계획 문서는 바꾸지 않는다.
- 지금 판정할 것: 없다. 두 곳 모두 시험이 테스트 계획 원문보다 좁게 단언하던 곳이라 계획을 바꾸지 않고 맞췄다.
- 남은 위험: `e2eCalculate` 가 고르기 버튼을 못 찾으면 고른 학교 표시만 확인하고 넘어간다. 그래도 그 표시에 학교 이름이 있는지는 계속 단언하므로 학교 선택 회귀는 잡힌다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 원 task 는 TASK-8(PR #61)이다. 그 PR head 트리는 epic root(`origin/epic/toy-venture-go-r3`, 4c26ac6)와 `impl/TASK-8.md` 한 파일만 다르다(`git diff --stat origin/epic/toy-venture-go-r3 FETCH_HEAD`). 그래서 시험 대상 코드는 epic root 와 같고 이 task worktree 에서 돌린 e2e 결과가 그 head 위 결과와 같다.
- A2: QA 규칙대로 구현 코드(`src/**`)는 읽지 않았다. 앱 동작은 TASK-8 구현 문서 결정 기록과 brief 「UX 요지」 로만 판단했다.
- A3: task 2절은 고칠 곳으로 `ga4Chunks` 만 적었지만 원 task 워커의 멈춘 이유와 TASK-8 구현 문서 결정 기록은 같은 파일의 두 곳(`ga4Chunks`·`e2eCalculate`)을 짚는다. 고칠 파일은 2절 목록과 같아 범위 안이다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/e2e/acceptance/r3/r3E2eHelpers.ts` | 수정 | `ga4Chunks` 줄마다 trim, `e2eCalculate` 가 되살아난 고른 학교를 받아들임 | task 2절, TASK-8 impl 결정 기록 |
| `.planning/epics/toy-venture-go-r3/impl/TASK-9.md` | 신규 | 이 문서 | task 2절 |

**손대지 말 것**: `consent.spec.ts` 를 비롯한 시험 본문, `src/**`, 빌드가 바꾸는 `next-env.d.ts`·`tsconfig.json`, 게이트가 바꾸는 `analysis_options.yaml`, 빌드 값을 넘긴 `.env.local`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | r3 e2e 도움 함수 두 곳 수정 | 위 두 파일 | 게이트 래퍼 green, `test:e2e -- e2e/acceptance` 13건 green |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 6절 결정 기록에 고친 줄마다 따른 계획 원문 줄을 적는다 | 없음 |
| V2 | 1 | integration | 측정 ID 빌드 뒤 `test:e2e -- e2e/acceptance` 에서 TC-031 green | 없음 |
| V3 | 1 | static | `git diff --stat origin/epic/toy-venture-go-r3` 가 2절 두 파일뿐 | 없음 |

## 5. 리스크·트레이드오프

- `ga4Chunks` 의 trim 은 줄 앞뒤 공백만 걷는다. 매개변수 값 안의 공백은 퍼센트 인코딩돼 있어 디코딩 전에 trim 하므로 값이 바뀌지 않는다.
- `e2eCalculate` 를 쓰는 다른 TC(026·027 등)는 빈 context 에서 시작해 늘 고르기 버튼을 누르는 이전 경로를 그대로 탄다.
- graphify skip 사유: 시험 도움 파일 하나만 바뀌고 export 시그니처는 그대로다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(아래 결정 기록). V2 충족: `npm --prefix apps/holiday-planner-web run build`(값은 커밋하지 않는 `.env.local` 로 `HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json`·`HOLIDAY_PLANNER_TODAY=2027-05-01`·`GA4_MEASUREMENT_ID=G-TESTONLY00`, ultra.config.json playwright prepare 와 같은 값) 뒤 `npm --prefix apps/holiday-planner-web run test:e2e -- e2e/acceptance --reporter=list` → `13 passed (29.5s)`, 그중 `TC-toy-venture-go-r3-031 ... (22.9s)` 통과. 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` → `GATE_VERIFY_RESULT=green checks=6 tests_run=281 skipped=0`. V3 충족: 변경 파일은 2절 두 파일뿐 | skip: 시험 도움 파일만 변경 | 같은 트리에서 수정 전 TC-031 red 는 TASK-8 구현 문서 결정 기록이 확인했다(측정 ID 빌드, TC-031 만 red). 이 세션에서 다시 되돌려 보지는 않았다 | TC-toy-venture-go-r3-031 (`e2e/acceptance/r3/consent.spec.ts`) |

### 결정 기록: 고친 줄과 따른 테스트 계획 원문

- `ga4Chunks` URL 쿼리·본문 줄에 `.trim()` 을 더했다.
  - 따른 원문: `context/TASK-8.md` TC-toy-venture-go-r3-031 관측 결과 「`plan_calculated` 의 매개변수 문자열에 `closure_days` 값 1·`partial_grade_days` 값 1·`data_load_date` 값 `2027-04-28` 이 … 있다」(`context/TASK-0b.md` 같은 TC 와 같은 글).
  - 낡은 이유: gtag.js 가 본문 마지막 줄 끝을 공백으로 채워 덩어리가 `…data_load_date=2027-04-28` 뒤에 공백을 단다. 시험의 `data_load_date=2027-04-28(&|$)` 가 그 공백 때문에 실패했다. 계획은 값이 있다고만 하므로 끝 채움 공백은 단언 대상이 아니다.
- `e2eCalculate` 가 고르기 버튼과 고른 학교 표시 중 먼저 보이는 것을 기다리고, 고르기 버튼이 보일 때만 누른다. 고른 학교 표시에 학교 이름이 있는지는 전처럼 단언한다.
  - 따른 원문: `context/TASK-8.md` TC-031 동작 「(거절) … 새 페이지로 `/` 를 다시 열어 계산을 한 번 더 한다」 와 `brief.md` 126행 「고른 학교 줄은 「고르기」 자리에 「고른 학교」 글자를 두고 …」.
  - 낡은 이유: 같은 context 에서 다시 연 페이지는 고른 학교가 되살아나 그 줄에 고르기 버튼이 없다. 공통 준비 `e2eCalculate` 정의(`context/TASK-0b.md` 76행 「고르기 버튼을 누른 뒤」)는 빈 저장소에서 시작하는 흐름이고 TC-031 은 학교를 다시 고르라고 하지 않는다. 빈 context 에서는 이전과 같이 고르기 버튼을 누른다.
- 계획 문서와 원 task 명세는 서로 다르지 않아 사람 판단이 필요한 곳은 없다.

## N. Notes

- 일회 worktree 를 따로 만들지 않았다. TASK-8 PR head 트리가 epic root 와 구현 문서 한 파일만 달라(1절 A1) 이 worktree 에서 돌린 결과로 갈음했다. 골든은 이 TC 에 없다.
