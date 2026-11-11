<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-5
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-5.md
  - .planning/epics/toy-venture-go-r3/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 지표 이벤트와 동의 — plan_calculated 새 매개변수와 schedule_report_submit

## 판정 요약

- 만드는 것: 결과 화면의 `plan_calculated` 새 칸 셋을 스텁 값(0·0·`unknown`)에서 분류 결과 값으로 바꾼다. 신고 화면은 날짜를 고른 신고가 접수(2xx)된 뒤 `schedule_report_submit` 을 한 번 보낸다. 파일 4개(코드 1, 단위 시험 3)를 batch 하나로 묶는다.
- 지금 판정할 것: 없음. `events.ts` 의 타입(`PlanCalculatedParams` 일곱 칸·`ScheduleReportSubmitParams`·`scheduleReportSubmitEvent`)은 스텁 task 가 이미 ADR 꼴로 넣어 두어 고치지 않았다. 동의 판과 `ConsentGatedAnalytics` 도 고치지 않았다.
- 남은 위험: 실제 브라우저에서 GA4 로 나가는 요청은 TASK-8 의 TC-031·026 과 배포 뒤 TC-103 몫이다.

## 1. 가정·전제

- `closure_days`·`partial_grade_days` 는 `result.view.closureDates.length`·`partialDates.length` 다. `view` 는 오늘부터 학사일정 끝까지를 분류하므로 ADR 의 「계산 기간」 과 같다.
- `region_code` 는 지난 반복처럼 `school.officeCode` 다.
- 「다시 시도」 는 같은 `submit` 경로를 다시 타므로 성공한 회차에서만 이벤트가 한 번 나간다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/ui/screens.tsx` | 수정 | `ResultScreen` 이벤트 값, `ReportScreen.send` 성공 뒤 이벤트 | read |
| `apps/holiday-planner-web/src/ui/ResultScreen.test.tsx` | 수정 | 스텁 값 기대를 실제 값으로, 학사일정 행 있는 경우 시험 추가 | read |
| `apps/holiday-planner-web/src/ui/ReportScreen.test.tsx` | 수정 | 신고 접수 이벤트 시험 셋 | read |
| `apps/holiday-planner-web/src/analytics/consentAnalytics.test.ts` | 수정 | 새 이벤트가 같은 동의 대기열을 타는지 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과·신고 화면 지표 이벤트에 실제 값을 싣는다 | 위 넷 | 전체 래퍼, V1·V4 인수 시험, V2 Grep, V5 fixture 빌드 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1 | widget | `r3/events.test.tsx`·`r3/consentAnalytics.test.tsx` TC-017~021 |
| V2 | 1 | static | `G-[A-Z0-9]{6,}` 를 `src`·`app` 에서 찾아 0건 |
| V3 | 1 | unit·static | 단위 시험의 키 개수·누출 단언, 전체 래퍼의 typecheck·lint·unit |
| V4 | 1 | widget | `test/acceptance` 에서 r3 를 뺀 r2 회귀 |
| V5 | 1 | static | `build:fixture` 산출물 `out/index.html` 에 `googletagmanager` 0건 |

## 5. 리스크·트레이드오프

- `schedule_report_submit` 은 `setReport({status:'done'})` 뒤에 보낸다. 실패한 신고는 `catch` 에서 끝나 이벤트가 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · widget `npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3/events.test.tsx test/acceptance/r3/consentAnalytics.test.tsx` 5개 green(TC-017·018·019·020·021)<br>V2 충족 · static Grep `G-[A-Z0-9]{6,}` 가 `src`·`app` 에서 0건<br>V3 충족 · unit 새 단위 시험이 `plan_calculated` 일곱 키·`schedule_report_submit` 네 키·학교 코드와 이름 없음을 단언. 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=281`(typecheck·lint 포함)<br>V4 충족 · widget r2 회귀 10개 파일 24개 green<br>V5 충족 · static `build:fixture` 성공, `out/index.html` 에 `googletagmanager` 0건 | skip: export 심볼의 이름·시그니처는 그대로다. `ResultScreen`·`ReportScreen` 안쪽 값과 이벤트 호출만 바꿨다 | 판별자: `schedule_report_submit` 호출을 지우고 `closure_days` 를 0 으로 되돌림 → `ReportScreen.test.tsx` 2개·`ResultScreen.test.tsx` 2개 red(53개 중 4개), 원복 뒤 green | 테스트: src/ui/ResultScreen.test.tsx ← V3 — 케이스 2개(기존 1개 기대값 갱신, 새 1개) / 경계값 0·null 빈값 1(자료 날짜 모름)<br>테스트: src/ui/ReportScreen.test.tsx ← V3·V1 — 케이스 3개 / 판정 순서 1(실패 뒤 다시 시도)·null 빈값 1(날짜 없는 신고)<br>테스트: src/analytics/consentAnalytics.test.ts ← V3(동의 대기열) — 케이스 2개<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개<br>주석 문체: screens.tsx 「날짜를 고른 신고가 접수됐을 때만 보낸다. 학교 코드·이름은 싣지 않는다.」 직역·의인화 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`. decided-by: ADR-0007 2절 부연 11.
- `build:fixture` 와 flutter 도구가 `tsconfig.json`·`next-env.d.ts`·루트 `analysis_options.yaml` 을 바꿔 놓아 원본으로 되돌렸다. 커밋에 넣지 않았다.
- 변경이 작아 impl-plan·impl-worker 하위 세션을 띄우지 않고 메인이 직접 구현했다.
