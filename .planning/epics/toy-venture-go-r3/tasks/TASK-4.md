<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-4
deps: [TASK-0m, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-toy-venture-go-r3-001, REQ-toy-venture-go-r3-005, REQ-toy-venture-go-r3-006, REQ-toy-venture-go-r3-013, UX-toy-venture-go-r3-04]
tested-by: [TC-toy-venture-go-r3-001, TC-toy-venture-go-r3-002, TC-toy-venture-go-r3-009, TC-toy-venture-go-r3-010, TC-toy-venture-go-r3-011, TC-toy-venture-go-r3-012, TC-toy-venture-go-r3-023, TC-toy-venture-go-r3-024, TC-toy-venture-go-r3-025]
decided-by: [ADR-0007, UXDR-0003, UXDR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# TASK-4: 오류 신고 화면 — 틀린 날짜 달력·날짜 종류 표시·신고 본문

## 1. 목적

오류 신고 화면(UX-toy-venture-go-r3-04)에 계산 기간 안 날짜만 누를 수 있는 늘 펼친 한 달 달력을 두고, 고른 날의 날짜 종류를 글자로 보이며, 사유·틀린 날짜·날짜 종류를 `POST /api/reports` 로 보낸다(ADR-0007 2절 부연 9·10, UXDR-0005 부연 4).

- 연결되는 brief 능력: REQ-toy-venture-go-r3-001(신고 화면의 종류 표시), 005, 006, 013
- 끝나면: 부모가 틀린 날짜를 골라 그 날의 종류와 함께 신고하고, 「학사일정이 틀렸어요」 는 날짜 없이 나가지 않는다

## 2. 범위

- 영향 파일(추정):
  - `apps/holiday-planner-web/src/ui/screens.tsx`: `ReportScreen`(사유 셋, 날짜 묶음, 고른 날짜 줄, `date_kind`, `date_required`, `reason_required`, 보내기·진행·실패·끊김·다시 시도·접수 완료·결과로 돌아가기)과 `ReportCalendar`(한 달 격자, period 안 날짜만 `<button aria-label={formatKoreanDateLabel(d)} aria-pressed>`, 밖 날짜는 버튼이 아닌 글자에 가로줄, 이전·다음 달 버튼은 period 밖 달이면 `disabled`, 화살표 키로 period 안에서만 초점 이동, Enter·Space 로 고름, 여러 달이면 고른 날의 달이나 첫 달부터).
  - `src/api/plannerApi.ts`: `PlannerApi.submitReport(report: ReportPayload): Promise<void>` 로 좁힌다(TASK-0a 과도기 꼴을 닫는다). HTTP 본문은 `{"reason", "wrong_date", "date_kind"}`.
  - 보내기 전 검사는 `validateReport`. 사유 없음은 첫 사유로, 날짜 없음은 달력으로 초점을 옮긴다. 날짜를 골랐으면 어느 사유든 날짜와 종류를 싣는다.
  - 결과가 없으면 첫 화면으로 replace(지난 반복 그대로). 계산 기간이 없는 결과(`view.period === null`)는 달력에 버튼이 없고 PRD 문장 그대로 「학사일정이 틀렸어요」 는 날짜 없이 보낼 수 없다(UXDR-0005 N절 상류 확인 요청의 답 전).
  - 엔지니어 소유 단위 시험(`src/ui/ReportScreen.test.tsx`, `src/api/plannerApi.test.ts`).
- 명시적 제외(non-goals): `schedule_report_submit` 이벤트(TASK-5), 서버 접수 경로(TASK-1), 결과 화면.
- 건드리면 회귀 나는 것: `schedule_report_click` 은 결과 화면 링크에서 지금처럼 난다, 신고 주소 `/report` 에 학교 정보 없음, 375px 넘침(달력 7열 균등 분할).

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(같은 `screens.tsx`, `PlanResult.view`, r3 Key)
- 외부 자원·결정: 학사일정 미공개 결과의 신고 처리는 UXDR-0005 N절 상류 확인 요청(제안 표지 [S2])의 답을 따른다. 답이 오면 이 task 의 해당 동작만 CR 로 다시 정한다.

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: `npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3/scheduleClassifier.test.tsx test/acceptance/r3/reportScreen.test.tsx test/acceptance/r3/reportStates.test.tsx` 에서 TC-toy-venture-go-r3-001·002·009·010·011·012·023·024·025 가 green 이다(widget 층, CIC-0009 와 같은 실행기).
- [ ] V2: `grep -n "submitReport(report: ReportPayload): Promise<void>" apps/holiday-planner-web/src/api/plannerApi.ts` 가 1줄이고 `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 오류 0건이다(static 층).
- [ ] V3: 단위 시험 `src/ui/ReportScreen.test.tsx` 가 키보드 조작(Tab 으로 들어오면 고른 날이나 첫날에 초점, 화살표가 period 밖으로 가지 않음, Enter 로 고름)과 두 달에 걸친 period(예 2027-05-28~2027-06-03)에서 달 넘김 버튼의 `disabled` 를 확인하고, `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이다(unit 층).
- [ ] V4: r2 회귀 widget TC 가 그대로 green 이다. `npm --prefix apps/holiday-planner-web run test -- test/acceptance --exclude 'test/acceptance/r3/**'` 의 실패가 0건이다(widget 층).
- [ ] V5: 쓰기 범위. `git diff --name-only epic/toy-venture-go-r3` 의 경로가 모두 `apps/holiday-planner-web/src/`·`apps/holiday-planner-web/app/` 아래다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 날짜 버튼에는 Key 를 달지 않는다. 시험은 접근 이름 「2027년 5월 4일」 로 찾는다(UXDR-0005 부연 4).
