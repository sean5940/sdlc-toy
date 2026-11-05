---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-8
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-8.md
  - .planning/epics/toy-venture-go-r3/context/TASK-0d.md
supersedes: null
superseded-by: null
---

# TASK-8 맥락: 바닥 법적 링크와 통합 흐름

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 task 가 따르는 TC 원문과 ADR 해당 절의 사본이다. 공통 준비(integration, 웹)의 `apiLog`·`ga4Log`·`e2eCalculate` 원문은 `context/TASK-0d.md` 1절이다. 색·단계 토큰과 Components 는 brief 5.9(DESIGN.md)다.

- 원본 1: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`
- 원본 2: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`

## 1. ADR-0007 7절 (원문 발췌)

| 체크 | job | 명령 | 필수 여부 | 이번 에픽에서 돌리는 것 |
|---|---|---|---|---|
| CIC-0009 web acceptance(ADR-0005) | .github/workflows/holiday-planner-web.yml#web_acceptance | npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json | 비필수 | jsdom 인수 시험(`apps/holiday-planner-web/test/acceptance/`). 날짜 종류·계산·두 목록·자료 날짜·신고·이벤트 매개변수 AC. 골든 TC 는 이 자리에만 둔다 |
| CIC-0010 web e2e acceptance(ADR-0005) | .github/workflows/holiday-planner-web.yml#web_e2e_acceptance | HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build && PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/ultra-acceptance-e2e-report.json npm --prefix apps/holiday-planner-web run test:e2e -- --reporter=list,json | 비필수 | Playwright 인수 시험(`apps/holiday-planner-web/e2e/acceptance/`). 안내 페이지 HTML(AC-toy-venture-go-r3-013·014), 가로챈 `/api/reports`·GA4 요청(동의 전후·거절, 학교 정보 없음), 375 폭 넘침(AC-toy-venture-go-r3-027) |

- CIC-0009 는 실패해도 `apps/holiday-planner-web/test-results/ultra-acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 `if: always()` 업로드한다(ADR-0005 그대로, design-infra-10). S4b task 검증과 S5 골든 판정이 이 리포트를 읽는다. CIC-0010 은 `ultra-acceptance-e2e-report` 로 따로 올린다.

CI 체크로 두지 않는 것:

- `ui_lint` `raw_color`(AC-toy-venture-go-r3-028·NFR-toy-venture-go-r3-03): 하네스 스크립트(`~/.ai-config/scripts/sdlc/ui_lint.py`)라 Source CI 에 없다. S4b·S5 가 하네스에서 돌린다.

(이 계획의 주: CIC-0010 의 명령 앞 환경값은 CI job 이 준다. task V 는 접두 없이 `npm --prefix apps/holiday-planner-web run build:fixture` 를 쓰고 측정 ID 가 필요한 판정은 CIC-0010 job 결과로 한다.)

## 2. TC 원문

### TC-toy-venture-go-r3-026 GA4 요청에 학교 정보와 이메일이 없다
verifies: AC-toy-venture-go-r3-026, NFR-toy-venture-go-r3-01; oracle: integration

- 게이트: CIC-0010, `e2e/acceptance/r3/ga4Leak.spec.ts`
- 측정 방법: 공통 준비(integration, 웹), 가짜 측정 ID 빌드, `ga4Log`, `apiLog`. `/` 에서 동의하고 `e2eCalculate(page)`(AC-017 동작). 결과 화면에서 신고 링크 → 결과로 돌아오기 → 다시 신고 링크 → 사유 「학사일정이 틀렸어요」 와 이름 `'2027년 5월 4일'` 버튼을 골라 보내기 → 접수 안내 대기 → 결과로 돌아오기 → 신고 링크 → 「추천이 우리 집과 맞지 않아요」 로 보내기(AC-018 동작). 결과로 돌아와 가격 보기, 구매 버튼, 동의 칸 표시와 `'parent@example.com'` 사전 등록(AC-022 동작)을 한다. 마지막 수집 요청 뒤 5초 기다린다.
- 기준값: `ga4Log` 의 수집 요청에 `en=plan_calculated`·`en=schedule_report_submit`·`en=pricing_view` 가 있고, 쌓은 모든 GA4 요청의 URL(디코딩한 값)과 `postData` 에서 `'7010001'`·`'예시초등학교'`·`'parent@example.com'`(URL 인코딩 꼴 `parent%40example.com` 포함)이 나오는 횟수가 0 이다. 함께 `apiLog` 의 `POST /api/reports` 본문 두 건의 키가 `reason`·`wrong_date`·`date_kind` 뿐이다(ADR-0007 2절 부연 10).

### TC-toy-venture-go-r3-027 375 픽셀 너비에서 바뀐 화면의 가로 넘침이 없다
verifies: AC-toy-venture-go-r3-027, NFR-toy-venture-go-r3-02; oracle: integration

- 게이트: CIC-0010, `e2e/acceptance/r3/overflow.spec.ts`
- 측정 방법: viewport `{ width: 375, height: 812 }` 에서 동의 안내 판이 떠 있는 빈 저장소 상태로 (가) `e2eCalculate(page)` 뒤 `/result`(두 목록·자료 날짜가 보이는 상태) (나) 신고 링크로 간 `/report` 에서 이름 `'2027년 5월 4일'` 버튼을 누른 상태 (다) `/schools/7010001` 을 차례로 열고 각각 `document.documentElement.scrollWidth` 를 읽는다. (나)에서는 `ux.toy_venture_go_r3.04.date_kind` 가 보이는지도 확인한다.
- 기준값: 세 값이 모두 375 이하다.

### TC-toy-venture-go-r3-028 ui_lint 의 색 리터럴 위반이 0 건이다
verifies: AC-toy-venture-go-r3-028, NFR-toy-venture-go-r3-03; oracle: device_manual; web-path: /result

- 측정 방법: 구현 PR 머지 뒤 Source 저장소에서 사람이 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 를 돌린다. `ui_lint` 는 하네스 스크립트라 Source CI 에 없다(ADR-0007 7절 「CI 체크로 두지 않는 것」). 이어 배포 미리보기나 로컬 운영 빌드에서 시험 학교로 계산한 결과 화면을 열어 두 목록의 날짜 표시(빨강 굵은 날짜·점선 테두리 날짜)와 자료 날짜 도장이 테마 토큰 색으로 그려지는지 눈으로 본다.
- 기준값: 출력에 `raw_color` 줄이 0 줄이다. 출력 전체를 SGN 에 붙인다.

### TC-toy-venture-go-r3-031 실제 브라우저에서 동의 전후·거절에 따라 새 이벤트가 나가고 막힌다
verifies: AC-toy-venture-go-r3-020, AC-toy-venture-go-r3-021; oracle: integration; observes: EVT-toy-venture-go-r3-01, EVT-toy-venture-go-r3-02, EVT-toy-venture-go-r3-03, EVT-toy-venture-go-r3-04

- 게이트: CIC-0010, `e2e/acceptance/r3/consent.spec.ts`
- 전제: 공통 준비(integration, 웹), 가짜 측정 ID 빌드, `ga4Log`.
- 동작: (동의) 빈 context 에서 동의 안내를 누르지 않고 `e2eCalculate(page)` 한 뒤 신고 링크로 가서 「학사일정이 틀렸어요」 와 `'2027년 5월 4일'` 버튼을 골라 보내고 접수 안내를 기다린다. 5초 기다린 뒤 `[data-sdlc-consent=accept]` 를 누르고 5초 기다린다. (거절) 다른 빈 context 에서 `[data-sdlc-consent=reject]` 를 누른 뒤 같은 계산·날짜를 고른 신고·가격 보기·구매 버튼·사전 등록을 하고 새 페이지로 `/` 를 다시 열어 계산을 한 번 더 한다.
- 관측 결과: (동의) 누르기 전 `ga4Log` 0건(gtag.js 요청 포함)이다. 누른 뒤 수집 요청의 이벤트 이름에 `school_select_view`·`plan_calculated`·`schedule_report_click`·`schedule_report_submit` 이 각각 정확히 1개다. `plan_calculated` 의 매개변수 문자열에 `closure_days` 값 1·`partial_grade_days` 값 1·`data_load_date` 값 `2027-04-28` 이, `schedule_report_submit` 에 `wrong_date` 값 `2027-05-04`·`date_kind` 값 `partial_grade` 가 있다. (거절) 처음부터 다시 연 페이지의 계산까지 `ga4Log` 0건이다.
