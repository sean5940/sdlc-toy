<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-5
deps: [TASK-0m, TASK-4]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r3-010, REQ-toy-venture-go-r3-011, NFR-toy-venture-go-r3-01]
tested-by: [TC-toy-venture-go-r3-017, TC-toy-venture-go-r3-018, TC-toy-venture-go-r3-019, TC-toy-venture-go-r3-020, TC-toy-venture-go-r3-021, TC-toy-venture-go-r3-103]
decided-by: [ADR-0007]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# TASK-5: 지표 이벤트와 동의 — plan_calculated 새 매개변수와 schedule_report_submit

## 1. 목적

웹 venture 의 지표 이벤트·동의 task 다. `plan_calculated` 에 `closure_days`·`partial_grade_days`·`data_load_date` 를 싣고, 날짜를 고른 신고가 접수되면 `schedule_report_submit` 을 보낸다. 두 이벤트 모두 지난 반복의 동의 처리(동의 전 메모리 대기열, 동의 전에는 GA4 를 부르지 않음, 거절이면 버림)를 그대로 탄다(ADR-0007 2절 부연 11).

- 연결되는 brief 능력: REQ-toy-venture-go-r3-010·011, NFR-toy-venture-go-r3-01, analytics-spec EVT-toy-venture-go-r3-01~04·08
- 끝나면: S7 판정이 쓸 새 매개변수와 신고 날짜 이벤트가 동의한 세션에서만 GA4 로 나간다

## 2. 범위

- 영향 파일(추정):
  - `apps/holiday-planner-web/src/analytics/events.ts`: `PlanCalculatedParams` 일곱 칸, `ScheduleReportSubmitParams`, `scheduleReportSubmitEvent`.
  - `src/ui/screens.tsx`: `ResultScreen` 이 처음 그려질 때 `plan_calculated` 를 한 번(신고 화면에서 돌아와도 다시 보내지 않음). 값은 `view.closureDates.length`, `view.partialDates.length`, `dataLoadDateParam(view.dataLoadDate)`. `school_level` 은 `elementary`·`middle`·`high` 그대로(ADR-0007 2절 부연 11). `ReportScreen` 은 `wrongDate` 가 있는 신고가 2xx 로 접수된 뒤 `schedule_report_submit`(`wrong_date`·`date_kind`·`region_code`·`data_load_date`)을 한 번. 날짜 없는 신고·실패한 신고에는 보내지 않는다.
  - 학교 코드·이름·이메일을 어느 매개변수에도 넣지 않는다. 측정 ID 는 `GA4_MEASUREMENT_ID` 빌드 환경 변수로만 받는다.
  - 동의 안내 판과 `ConsentGatedAnalytics` 는 고치지 않는다. 새 이벤트가 같은 대기열을 타는지만 단위 시험으로 본다.
  - 엔지니어 소유 단위 시험(`src/analytics/*.test.ts`, `src/ui/*.test.tsx`).
- 명시적 제외(non-goals): GA4 속성 설정·전환 표시(S6), 동의 판 문구·모양, 서버.
- 건드리면 회귀 나는 것: `school_select_view`·`schedule_report_click`·`pricing_view`·`purchase_intent_click`·`alert_signup_submit` 의 때와 매개변수, `page_location` 규칙(`sdlc_smoke`), 거절이 저장된 브라우저의 요청 0.

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(같은 `screens.tsx`, 신고 접수 흐름)
- 외부 자원·결정: 운영 측정 ID 는 S6 가 `release.json` 의 `analytics.measurement_env` 로 준다.

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: `npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3/events.test.tsx test/acceptance/r3/consentAnalytics.test.tsx` 에서 TC-toy-venture-go-r3-017·018·019·020·021 이 green 이다(widget 층, CIC-0009 와 같은 실행기).
- [ ] V2: 측정 ID 를 코드에 적지 않았다. `grep -rnE "G-[A-Z0-9]{6,}" apps/holiday-planner-web/src apps/holiday-planner-web/app` 가 0줄이다(static 층).
- [ ] V3: 단위 시험이 `plan_calculated` 의 `params` 키가 정확히 일곱이고 `schedule_report_submit` 의 `params` 키가 정확히 넷이며 어느 값에도 학교 코드·이름이 없음을 확인한다. `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이고 `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 오류 0건이다(unit·static 층).
- [ ] V4: r2 회귀 widget TC(지표·동의 TC-toy-venture-go-r2-026·027·029·030·034 포함)가 green 이다. `npm --prefix apps/holiday-planner-web run test -- test/acceptance --exclude 'test/acceptance/r3/**'` 의 실패가 0건이다(widget 층).
- [ ] V5: TC-toy-venture-go-r3-103(device_manual, `phase: post_deploy`)은 S6 배포 뒤 사람 서명이 최종 확인이다. 이 task 는 전제만 본다: `npm --prefix apps/holiday-planner-web run build:fixture` 산출물의 `out/index.html` 에 `googletagmanager` 문자열이 없다(동의 전 gtag.js 를 부르지 않는다)(static 층).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 실제 브라우저에서 동의 전후·거절을 보는 TC-toy-venture-go-r3-031 과 GA4 누출 TC-026 은 모든 화면이 갖춰진 뒤 TASK-8 이 맡는다.
- AC-toy-venture-go-r3-017 의 「`school_level` 초」 는 값 `elementary` 로 읽는다(ADR-0007 N절, 테스트 계획 N절).
