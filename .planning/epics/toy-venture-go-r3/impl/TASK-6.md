<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-6
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-6.md
  - .planning/epics/toy-venture-go-r3/context/TASK-6.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 학교별 안내 페이지 — 새 규칙의 휴업일 목록·일부 학년 목록·자료 날짜

## 판정 요약

- 만드는 것: `SchoolGuideView` 가 TASK-2 의 `GuideLines`(휴업일·일부 학년·구간 줄과 자료 날짜)를 받아 그린다. 지난 반복의 「자료 기준일」 줄을 결과 화면과 같은 모양의 자료 날짜 도장으로 바꾸고 「일부 학년만 쉬는 날」 목록을 더한다. 휴업일·일부 학년 줄은 결과 화면의 `ListRow` 를 내보내 같은 줄 모양(휴일 빨강 굵게, 점선 테두리)을 쓴다. 파일 4개(신규 1, 수정 3), batch 1개.
- 지금 판정할 것: 아래 두 건이다. task V·brief 와 다르게 가는 결정은 없다.
  - (1) 빈 안내(`guide_empty`)는 brief 「empty」 원문대로 휴업일 목록과 구간 목록이 모두 빌 때만 보인다. 일부 학년 목록은 그와 따로 보인다. 빈 안내는 휴업일 목록 자리(일부 학년 목록 위)에 둔다.
  - (2) `SchoolGuideView` 의 `builtOn` prop 을 뺐다. 도장이 기준일 대신 자료 날짜(`lines.dataDate`)를 쓰기 때문이다. `page.tsx` 의 메타·JSON-LD 는 여전히 `builtOn` 을 쓴다(TASK-7 몫이라 그대로 둠).
- 남은 위험: `app/globals.css` 는 고치지 않았다. 계산 묶음과 메모리 앱(`lines` 없음) 동작은 그대로다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 목록 줄 문구는 TASK-2 의 `closureLines`·`partialLines`·`guideLines` 결과를 그대로 쓴다. 이 task 는 문구를 만들지 않는다.
- A2: 자료 날짜 문구는 결과 화면과 같은 `dataDateText` 를 쓴다(`NEIS 자료 YYYY-MM-DD 기준` / `자료 날짜를 확인하지 못했어요`).
- A3: `partial_list` Key 는 제목·설명·목록을 감싸는 `section` 에 둔다. TC-013 이 이 요소 문구에 제목이 있는지 보기 때문이다(결과 화면 `02.partial_list` 와 같은 자리).

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/holiday-planner-web/src/ui/SchoolGuideView.tsx` | 도장·일부 학년 목록·`GuideLines` prop, `builtOn` prop 제거 |
| `apps/holiday-planner-web/src/ui/ResultSections.tsx` | `ListRow` export(몸통 변경 없음) |
| `apps/holiday-planner-web/app/schools/[schoolCode]/page.tsx` | `builtOn` prop 전달 제거 |
| `apps/holiday-planner-web/src/ui/SchoolGuideView.test.tsx` | 신규 단위 시험 |

## 3. Commit 로드맵

| batch | 내용 | 검증 |
|---|---|---|
| 1 | 위 네 파일 | V1~V4 |

## 4. 검증 매핑

| V | 층 | 시험 |
|---|---|---|
| V1 | integration | `e2e/acceptance/r3/guidePage.spec.ts` TC-013·014 |
| V2 | integration | `e2e/acceptance/guidePage.spec.ts` TC-r2-020 |
| V3 | widget | `test/acceptance/r3/guideLines.test.ts` TC-029 |
| V4 | unit·static | `src/ui/SchoolGuideView.test.tsx`, typecheck·lint |

## 5. 리스크·트레이드오프

- `ResultSections.ListRow` 를 두 화면이 함께 쓴다. 결과 화면 줄 모양을 바꾸면 안내 페이지도 같이 바뀐다. brief 가 두 화면을 「같은 꼴」 로 정해 의도한 결합이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `build:fixture` 종료 0, `test:e2e -- e2e/acceptance/r3/guidePage.spec.ts` TC-013·014 green. V2 충족 · 같은 빌드에서 `e2e/acceptance/guidePage.spec.ts` TC-r2-020 green. V3 충족 · `test/acceptance/r3/guideLines.test.ts` TC-029 green(1 passed). V4 충족 · 부분 래퍼 `GATE_PARTIAL_RESULT=green checks=1 files=1`, 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=281 skipped=0`(flutter analyze·flutter test·npm ci·typecheck·lint·unit 층). 빌드가 바꾼 `tsconfig.json`·`next-env.d.ts` 는 원래 판으로 되돌려 커밋에 넣지 않음 | skip: 공용 심볼 시그니처 변경은 `SchoolGuideView` props 하나이고 호출처는 `page.tsx`·`MemoryPlannerApp.tsx` 둘(Grep). `MemoryPlannerApp` 은 `lines` 없이 불러 영향 없음 | 일부 학년 목록 조건을 `lines !== undefined` 로 바꾸고 빈 안내 조건에서 `lines.breaks.length === 0` 을 빼 임시 교체 → 2개 red(`일부 학년 날이 없으면 일부 학년 목록은 제목까지 없다`, `휴업일 목록만 비고 구간이 있으면 빈 안내가 없다`), `GATE_PARTIAL_RESULT=red`. Edit 로 원복한 뒤 green | - 테스트: apps/holiday-planner-web/src/ui/SchoolGuideView.test.tsx ← V4 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 1<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: V4 의 세 조건(일부 학년 날 없음, `dataDate` null, 두 목록 빔)에 전체 목록·한쪽만 빔·메모리 앱 세 경우를 더함. 한쪽만 빔은 빈 안내 조건의 `&&` 변이를 잡으려고 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V4 충족 · 리뷰 지적(휴일 빨강 굵게·점선 테두리를 아무 시험도 보지 않음)에 단위 시험 1개를 더함. 전체 래퍼 green(아래 PR 직전 실행) | skip: 코드 변경 없음(시험만 추가) | 일부 학년 줄의 `partial` 을 `partial={false}` 로 임시 교체 → 새 시험 1개 red(`expected 'font-bold text-destructive' to contain 'border-dashed'`), `GATE_PARTIAL_RESULT=red`. Edit 로 원복한 뒤 green | - 테스트: apps/holiday-planner-web/src/ui/SchoolGuideView.test.tsx ← V4 보조 — 케이스 1개 추가(합계 7개) / 화면 동작 1<br>- 테스트 이름: `휴업일 줄의 날짜는 휴일 빨강 굵게, 일부 학년 줄의 날짜는 점선 테두리 안에 있다`<br>- 케이스 판단: 두 줄 모양은 같은 `ListRow` 의 `partial` 분기라 한 시험에 묶음<br>주석 문체: 해당 없음(주석 추가 없음) |

## N. Notes

- 계산 묶음(`GuideCalculator`)은 PlannerProvider 가 있어야 돌아서 단위 시험에서 빈 컴포넌트로 바꿨다. 계산 묶음 동작은 TC-r2-020 과 기존 인수 시험이 본다.
