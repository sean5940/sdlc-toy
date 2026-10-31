<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-6
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-6.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 결과 화면과 학사일정 오류 신고 화면 (UX-toy-venture-go-r2-02·04)

## 판정 요약

- 만드는 것: 스텁(`<div />`)인 `ResultScreen`·`AlertPanel`·`ReportScreen` 에 몸통을 채웁니다. 결과 화면은 머리 줄·구간·날짜 칸 띠·연차 줄·미공개 표시·공지 안내·신고 링크·알림 칸 자리를 그립니다. `plan_calculated` 는 계산 결과 하나에 한 번 보냅니다. 신고 화면은 사유 라디오 셋·사유 누락 안내·보내는 중·접수 완료·실패와 다시 시도를 그립니다. `app/result/page.tsx`·`app/report/page.tsx`·`uxKeys.ts`·`PlannerProvider.tsx` 는 필요한 것을 이미 갖고 있어 고치지 않습니다(Read 로 확인). UI task 이고 batch 1 부터 결과 화면이 보입니다.
- 지금 판정할 것(task V·brief 와 다르게 가거나 근거 없이 정한 것):
  1. 알림 칸 「설명 한 줄」 문구가 brief 5.2 default 에 없습니다. 추측으로 채우지 않고 제목 「학사일정이 바뀌면 알려 드려요」 와 「가격 보기」 버튼만 둡니다. 펼침은 TASK-7 몫이라 이 task 의 버튼은 눌러도 아무 일이 없습니다.
  2. 띠에 넣는 칸 범위입니다. brief 는 「추천 구간 앞뒤를 포함해 하루 한 칸」 이라고만 적고 앞뒤 일수를 정하지 않았습니다. 구간 시작 전날부터 끝 다음 날까지로 정합니다(추측). 오늘 이전 날짜도 같은 규칙으로 그립니다.
  3. 「학사일정 미공개」 표시는 `plan !== null` 이면서 `calendar.scheduleEnd !== null` 일 때만 그립니다. brief 5.2 empty 원문은 남기는 것을 공지 안내·신고 링크·알림 칸으로 적고 이 표시를 넣지 않았습니다. 해석이라 추측입니다.
  4. 연차 0일 결과에서도 「연차 0일 사용」 줄은 그립니다. brief 는 날짜 목록 자리를 「연차 없이 쉬는 구간이에요」 로 바꾼다고만 적었습니다. TC-007 은 `leave_dates` 의 글자만 봅니다. 추측입니다.
  5. 연차를 쓰는 날 칸은 종류 글자 자리에 「연차」 를 둡니다. task 2절은 「연차 날은 「연차」」 라고 적고 brief 는 「연차 글자를 칸에 더한다」 고 적어 대체인지 추가인지 갈립니다. task 문구를 따라 대체로 갑니다. 연차 날은 아이만 쉬는 날이라 대체해도 「휴업」 정보는 잃지 않습니다.
  6. 휴일 빨강은 `text-destructive` 이고 「함께 쉬는 N일」 남색 막대는 `bg-primary text-primary-foreground` 입니다. `globals.css` 에 휴일·action 전용 토큰이 없어 가장 가까운 토큰을 씁니다(TASK-5 판정 2 와 같은 이유).
  7. 결과 없이 `/report` 로 직접 들어오는 경우가 brief 에 없습니다. 신고는 결과 없이도 접수합니다. 「결과로 돌아가기」 는 `/result` 로 push 하고 거기서 결과 화면이 `/` 로 돌려보냅니다. 추측입니다.
  8. `plan_calculated` 중복 방지 열쇠입니다. 신고 화면에서 돌아오면 `ResultScreen` 이 다시 마운트되므로 컴포넌트 `ref` 로는 못 막습니다. 공용 파일 `PlannerProvider.tsx` 를 건드리지 않고 `screens.tsx` 모듈 안의 `WeakMap<PlannerAnalytics, Set<결과 id>>` 로 막습니다. 결과 id 는 전역 증가 카운터라 시험끼리 겹치지 않습니다. provider 에 `markLogged` 를 더하는 대안은 공용 심볼 수정이라 배제했습니다.
  9. brief 대조입니다. 결과 화면 Key 11 가운데 머리글·바닥글 둘은 TASK-3 `AppFrame` 몫이고 나머지 9 가 이 task 입니다. 신고 화면 Key 11 도 같은 구성입니다. 문구 원문(「함께 쉬는 가장 긴 연휴」·「연차 쓸 날」·「학교 공지로 날짜를 확인하세요」·「학사일정 오류 신고」·「어떤 점이 맞지 않았나요?」)과 사유 셋·높이 48·초점 이동·고른 사유 유지는 brief 와 일치합니다. 다른 곳은 위 1~7 입니다. 02·04 아트보드 이미지는 입력으로 받지 못해 대조하지 못했고 brief 요지 문장만 대조했습니다.
- 남은 위험: V5 의 375 폭 실측은 jsdom 이 레이아웃을 계산하지 않아 `scrollWidth` 를 못 잽니다. 단위 시험은 띠 상자의 클래스 계약(`overflow-x-auto`·조상 `min-w-0`·칸 `shrink-0`)과 12칸 렌더만 단언합니다. 실제 폭은 `e2e/acceptance/overflow.spec.ts`(TC-036 CI)와 PR 본문의 측정 기록(「미확인」)에 맡깁니다. V3 의 TC-031 은 (다)까지만 이 task 몫이고 뒤의 사전 등록 줄은 TASK-7·8 까지 red 입니다(task V3 가 deferred 로 적음). 그 부분은 4절에서 `out-of-scope` 행으로 올렸습니다. worktree 에 `graphify-out/graph.json` 이 없어 `graphify explain` 을 못 돌렸고 Grep 으로 호출자를 확인했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 알림 칸 설명 한 줄의 문구 | 사람 확인(brief 5.2 default 에 문구 없음. 아트보드 미수신) | 문구가 오면 `AlertPanel` 제목 아래 `<p>` 한 줄을 더한다. 그 전에는 넣지 않는다 |
| 띠 칸 범위(구간 앞뒤 일수) | 사람 확인(brief 가 「앞뒤를 포함」 만 적음) | 기본은 앞뒤 하루. 달라지면 상수 하나(`stripPadDays`)만 바꾼다 |
| 연차 날 칸의 종류 글자 | 사람 확인(brief 와 task 문구 차이) | 기본은 「연차」 로 대체. 함께 보이려면 칸에 줄 하나를 더한다 |
| 휴일 빨강·남색 막대 토큰 | 사람 확인(DESIGN.md 확정 전 잠정 토큰) | 기본은 `text-destructive`·`bg-primary`. 전용 토큰이 생기면 클래스만 바꾼다 |

## 1. 가정·전제

- A1: 컨테이너는 새 화면이 아니라 이미 정해진 라우트 `/result`·`/report` 의 본문입니다(TASK-0a 부연 4). 신고를 모달이나 바텀시트로 띄우는 대안은 신고가 사유 제출과 결과 복귀라는 독립 흐름이어서 배제합니다. 알림 칸의 펼침만 같은 화면 안 요소(TASK-7)입니다. 주소에 학교를 싣지 않습니다.
- A2: 화면은 `usePlanner()` 에서 `result`·`analytics`·`navigator`·`api` 를 받습니다. 결과 화면이 읽는 `PlanResult` 는 `{ id, school, leaveDays, calendar, today, plan }` 입니다(`PlannerProvider.tsx` 20줄). `dayKind` 는 `{ today, scheduleEnd, holidays, schoolClosures }` 를 받으므로 `result.today` 와 `result.calendar` 로 만듭니다.
- A3: `result === null` 이면 마운트 effect 에서 `navigator.replace('/')` 를 부르고 렌더는 `null` 입니다. 서버 렌더와 정적 내보내기에서도 `result` 가 `null` 이라 빈 본문이 나옵니다(`app/result/page.tsx` 는 `metadata.title` 만 가진 서버 컴포넌트).
- A4: 결과 화면 순서(위에서 아래)는 이렇습니다. 머리 줄 `<p>` 「`<학교 이름>`, 연차 `<N>`일 기준」. 제목 h1 「함께 쉬는 가장 긴 연휴」. `break_range`(큰 날짜 글씨). 날짜 칸 띠. 연차 줄 둘(`leave_dates`·`leave_used`). `unpublished_note`. `school_notice` 와 `report_link`. `AlertPanel`. 빈 결과(`plan === null`)는 구간·띠·연차 줄·미공개 표시 대신 `result_empty` 한 줄을 그립니다. 공지·신고 링크·알림 칸은 그대로 둡니다.
- A5: 구간 문구는 `` `${plan.start} ~ ${plan.end}, ${plan.days}일` `` 입니다(TC-006·007·009). `leave_dates` 요소의 글자는 날짜를 `', '` 로 이은 값입니다. 0일이면 「연차 없이 쉬는 구간이에요」 입니다. 「연차 쓸 날」 라벨은 요소 밖 형제 `<span>` 입니다(TC-009 가 `toBe('2027-05-03, 2027-05-04')`). `leave_used` 는 「연차 `<N>`일 사용」 이며 `N` 은 `plan.leaveDates.length` 입니다(TC-008 은 연차 5일을 넣어도 2일만 씁니다).
- A6: 미공개 표시는 `` `${addDays(scheduleEnd, 1)} 이후 학사일정 미공개` `` 입니다. TC-010 이 `2027-05-05` 와 「학사일정 미공개」 를 둘 다 포함하는지 봅니다. `addDays` 는 `core/calendarDate.ts` 에 있습니다.
- A7: 날짜 칸 띠는 `<ol>` 안 `<li>` 한 칸씩입니다. 칸은 세 줄입니다. 요일(`koreanWeekdayShort`)과 날 숫자(`date.slice(8)` 의 앞 0 제거)와 종류 글자(「주말」「휴업」「공휴일」「수업」 또는 「연차」)입니다. 일요일(`weekdayOf === 0`)과 공휴일의 숫자는 `text-destructive` 입니다. 추천 구간 안 칸(`start`~`end`)은 칸 아래에 `h-1.5 bg-primary` 막대 조각을 둡니다. 구간 첫 칸 아래 줄에 글자 「함께 쉬는 `<days>`일」 을 `bg-primary text-primary-foreground` 로 둡니다. 색만으로 구분하지 않도록 종류 글자와 막대 글자가 늘 같이 있습니다.
- A8: V5 입니다. 띠 바깥 상자는 `overflow-x-auto max-w-full min-w-0` 이고 안쪽 목록은 `flex w-max gap-1` 이며 칸은 `shrink-0 w-12` 입니다. 결과 화면 최상위 래퍼는 `mx-auto flex min-w-0 max-w-2xl flex-col` 입니다(TASK-5 와 같은 꼴). `AppFrame` 의 `main` 은 `flex-1` 이라 `min-w-0` 가 없습니다. 래퍼가 `min-w-0` 와 `max-w-2xl` 을 가지므로 띠가 페이지 폭을 밀지 않습니다.
- A9: `plan_calculated` 는 마운트 effect 에서 `analytics.logEvent(planCalculatedEvent, params)` 한 번입니다. `params` 는 `{ region_code: result.school.officeCode, school_level: result.school.level, leave_days: result.leaveDays, max_streak_days: result.plan?.days ?? 0 }` 입니다. 이미 보낸 id 는 판정 요약 8 의 `WeakMap` 으로 건너뜁니다. 학교 코드와 이름은 싣지 않습니다. 동의 전 대기와 거절 뒤 0 전송은 `ConsentGatedAnalytics` 가 맡으므로(TC-034) 화면은 동의 상태를 모릅니다. `pageLocation` 은 분석 객체가 읽습니다.
- A10: 신고 링크는 `<a href="/report">` 입니다. `onClick` 에서 `preventDefault` 를 부르고 `analytics.logEvent(scheduleReportClickEvent)` 를 낸 뒤 `navigator.push('/report')` 를 부릅니다(`SiteFooter` 와 같은 꼴이라 Enter 도 같은 경로). 이벤트 매개변수는 없습니다.
- A11: 신고 화면 상태는 `idle | sending | done | error(offline)` 와 `reason: ReportReason | null` 과 `required: boolean` 입니다. 사유 셋은 `fieldset` 안 `<label>` 줄이며 줄마다 `<input type="radio" name="report-reason">` 를 품고 label 에 Key(`reason_wrong_schedule`·`reason_not_fit`·`reason_other`)를 답니다. 클릭하면 label 이 라디오를 고르므로 줄 전체가 눌립니다(TC-013 이 Key 요소를 클릭). 줄 높이는 `min-h-12`(48)입니다. 값은 `wrong_schedule`·`not_fit`·`other` 입니다(`api.calls.submitReport` 가 `['not_fit']` 인지 봅니다).
- A12: 제출은 `<form onSubmit>` 입니다. `sending` 이면 무시합니다. `reason === null` 이면 요청 없이 `required` 를 켜고 첫 라디오 `ref.focus()` 를 부릅니다. 안내 `reason_required` 는 `fieldset` 아래 `<p role="alert" className="text-sm font-bold text-destructive">` 「사유를 하나 골라 주세요」 입니다. 사유를 고르면 `required` 를 끕니다. 「신고 보내기」 버튼은 평소 `disabled` 가 아닙니다. `sending` 일 때만 `disabled` 와 `aria-busy` 와 글자 「보내는 중」 을 둡니다(TC-031 (다)).
- A13: `api.submitReport(reason)` 가 성공하면 `done` 입니다. `fieldset` 과 버튼 자리에 `report_done`(「신고가 접수됐어요」)와 `back_to_result_link`(「결과로 돌아가기」 `<a href="/result">` 이며 `onClick` 으로 `navigator.push('/result')`)를 둡니다. 실패는 `PlannerOffline` 이면 「연결이 끊겼어요」 이고 그 밖은 「잠시 후 다시 시도해 주세요」 입니다. `error` 에서는 버튼 바로 위에 `request_error`(`role="alert"`)와 `retry_button`(「다시 시도」)을 두고 고른 사유는 상태에 남깁니다. 「다시 시도」 는 상태의 `reason` 으로 다시 보냅니다. Key 가 04 용(`toyVentureGoR204RequestError`·`...RetryButton`)이라 01 용과 섞이지 않습니다.
- A14: 접근성입니다. 신고 사유는 `fieldset` 과 `legend`(「어떤 점이 맞지 않았나요?」)로 묶습니다. 신고 제목은 h1 「학사일정 오류 신고」 입니다. 버튼은 `screenButtonClass`(`min-h-11` 과 `focus-visible:ring-2`)를 따릅니다. 라디오 줄에는 `focus-within:ring-2 focus-within:ring-ring` 를 달아 키보드 초점이 보입니다. 색은 토큰 클래스만 씁니다(임의 hex 금지 ui_lint).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/ui/screens.tsx` | 수정 | `ResultScreen`·`AlertPanel`·`ReportScreen` 몸통(305~315줄 스텁). 비공개 보조(`planStrip`·`StripCell`·`ReasonRow`)와 중복 방지 `WeakMap` 을 같은 파일에 더한다. import 에 `breakPlanner`·`calendarDate`·`events`·`PlannerAnalytics`·uxKeys 02/04 상수를 더한다. `SchoolSearchScreen`·`SchoolRow`·`ConsentBanner`·`AboutScreen`·`SiteHeader`·`SiteFooter`·`useConsent` 는 건드리지 않는다 | qmd, read |
| `apps/holiday-planner-web/src/ui/ResultScreen.test.tsx` | 신규 | 로컬 게이트는 인수 테스트를 뺀다(`--exclude '**/acceptance/**'`). 그 빈자리를 메운다. 띠 칸 종류·연차 날·빈 결과·미공개 표시·결과 없음 돌려보내기·`plan_calculated` 한 번·375 폭 클래스 계약을 건다 | read |
| `apps/holiday-planner-web/src/ui/ReportScreen.test.tsx` | 신규 | 사유 없이 보내기·초점·보내는 중 중복 제출·실패 문구 구분·다시 시도의 사유 유지를 건다 | read |

읽고 바꾸지 않기로 확인한 파일(실재 확인됨):
- `apps/holiday-planner-web/app/result/page.tsx`와 `app/report/page.tsx`: 이미 `<ResultScreen />`·`<ReportScreen />` 과 `metadata.title` 을 가집니다. task 2절의 「`app/*/page.tsx` 본문」 추정은 해당 없습니다.
- `src/ui/uxKeys.ts`: 02 와 04 Key 상수가 이미 있습니다.
- `src/ui/PlannerProvider.tsx`: `PlanResult` 와 `usePlanner().result/analytics/navigator/api` 가 있습니다.
- `src/ui/MemoryPlannerApp.tsx`와 `src/ui/AppFrame.tsx`: `/result`·`/report` 에서 두 화면을 이미 호출하고 머리글·바닥글 Key 도 02·04 로 정합니다.
- `src/core/breakPlanner.ts`(`BreakPlan`·`dayKind`)와 `src/core/calendarDate.ts`(`addDays`·`weekdayOf`·`koreanWeekdayShort`)와 `src/api/plannerApi.ts`(`ReportReason`·`PlannerOffline`)와 `src/analytics/events.ts`(`planCalculatedEvent`·`scheduleReportClickEvent`).
- 인수 테스트(읽기만): `test/acceptance/breakPlanner.test.tsx`와 `resultScreen.test.tsx`와 `report.test.tsx`와 `events.test.tsx`와 `aboutConsent.test.tsx`와 `requestStates.test.tsx`와 `acceptanceHelpers.tsx`.

**손대지 말 것**: `SchoolSearchScreen`·`SchoolRow`(TASK-5 회귀 금지)와 그 시험 `SchoolSearchScreen.test.tsx`. `GuideCalculator`(TASK-8). 알림 가격 안내 펼침과 사전 등록 본문(TASK-7. 이 task 는 `AlertPanel` 의 제목과 「가격 보기」 버튼 자리까지). `app/globals.css`와 `PlannerProvider.tsx`. `test/acceptance/**`와 `e2e/acceptance/**`(인수 테스트는 고치지 않음). 신고 서버 경로(범위 밖).

호출자(fan-in): `ResultScreen` 은 `app/result/page.tsx` 와 `src/ui/MemoryPlannerApp.tsx` 둘뿐이고 `ReportScreen` 은 `app/report/page.tsx` 와 `MemoryPlannerApp.tsx` 둘뿐입니다(Grep 으로 확인. 인자 없는 시그니처를 유지하므로 영향이 없습니다). `AlertPanel` 은 지금 호출자가 없고 이 task 에서 `ResultScreen` 이 처음 부릅니다(TASK-7 이 본문을 채움). graphify skip 사유는 worktree 에 `graphify-out/graph.json` 이 없어 `graphify explain` 이 파일 없음 오류를 낸 것입니다. `screens.tsx` 의 다른 export 는 고치지 않아 공용 심볼 영향이 없습니다. `MemoryPlannerApp.test.tsx` 는 `/` 의 머리글·바닥글 Key 만 봅니다. batch 1 래퍼 실행에서 확인합니다.

## 3. Commit 로드맵

게이트와 테스트는 이 래퍼로만 돌립니다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2`. 인수 테스트 확인용으로 허용된 형태는 `npm --prefix apps/holiday-planner-web run test -- test/acceptance/breakPlanner.test.tsx` 처럼 파일을 지정하는 것입니다. 커밋 메시지 끝 줄은 앞 task 관례대로 `Refs: TASK-toy-venture-go-r2-6` 입니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 화면: 구간·날짜 칸 띠·연차 줄·미공개 표시·빈 결과·공지·신고 링크·알림 칸 자리·결과 없음 돌려보내기 | `apps/holiday-planner-web/src/ui/screens.tsx`, `apps/holiday-planner-web/src/ui/ResultScreen.test.tsx` | 래퍼 green(새 시험 포함). 인수: `npm --prefix apps/holiday-planner-web run test -- test/acceptance/breakPlanner.test.tsx` 의 TC-006~008 green. `... -- test/acceptance/resultScreen.test.tsx` 의 TC-009~012 green. ui_lint 위반 0 |
| 2 | 분석 이벤트: `plan_calculated` 계산 결과당 한 번과 신고 링크의 `schedule_report_click` 뒤 `/report` 이동 | `apps/holiday-planner-web/src/ui/screens.tsx`, `apps/holiday-planner-web/src/ui/ResultScreen.test.tsx` | 래퍼 green. 인수: `... -- test/acceptance/events.test.tsx` 의 TC-028 green(TC-029 는 TASK-7 까지 red 이며 이 task 몫이 아님). `... -- test/acceptance/aboutConsent.test.tsx` 의 TC-034 green. ui_lint 위반 0 |
| 3 | 신고 화면: 사유 라디오·사유 누락 안내·보내는 중·접수 완료·실패와 다시 시도 | `apps/holiday-planner-web/src/ui/screens.tsx`, `apps/holiday-planner-web/src/ui/ReportScreen.test.tsx` | 래퍼 green. 인수: `... -- test/acceptance/report.test.tsx` 의 TC-013 green. `... -- test/acceptance/requestStates.test.tsx` 의 TC-031 (다) 줄(신고 「보내는 중」·`disabled`·호출 1회)까지 green(뒤의 사전 등록 줄은 TASK-7 까지 red). ui_lint 위반 0 |

batch 1 은 결과 화면이 처음 화면에 보이는 단위입니다(위젯 신설과 배치를 나누지 않았습니다). 이벤트는 같은 화면에 붙는 부수 효과라 책임을 따로 잡아 batch 2 로 뺐습니다. 각 batch 의 `screens.tsx` 변경은 약 80~160줄입니다. 시험이 더해져 200줄을 넘기면 batch 1 의 띠 시험을 `ResultStrip.test.tsx` 로 따로 신설해도 됩니다. 이 경우 포함 파일에 적고 Notes 에 남깁니다.

결함 종류 다섯 중 batch 1 은 경계값(연차 0일과 9칸을 넘는 띠)과 null 빈값(`plan === null`과 `scheduleEnd === null`)과 화면 동작 판정(결과 없음일 때 `replace('/')`과 연차 날 칸 글자)을 씁니다. batch 2 는 화면 동작 판정(결과 id 하나에 한 번)을 씁니다. batch 3 은 화면 동작 판정(사유 없음 요청 0과 중복 제출 무시와 실패 뒤 사유 유지)을 씁니다. 그래서 세 batch 모두 새 시험 파일을 포함 파일에 두었습니다.

### batch 1 상세

- 예상 diff: `screens.tsx` +130~160줄(`ResultScreen`·`planStrip`·`StripCell`·`AlertPanel` 껍데기). 시험 +90줄.
- 구현 순서: (1) `result === null` 돌려보내기. (2) 머리 줄·제목·구간·연차 줄. (3) `planStrip(result)` 가 `{ date, kind, isLeave, inRange }[]` 를 순수 함수로 돌려주고 `StripCell` 이 그립니다(시험은 순수 함수와 렌더를 둘 다 봄). (4) 미공개 표시와 빈 결과. (5) 공지 안내와 신고 링크 요소(클릭 동작은 batch 2)와 `AlertPanel`(제목과 「가격 보기」).
- 시험(`ResultScreen.test.tsx`)이 인수 테스트와 겹치지 않게 둘 것: 칸 글자(주말·휴업·공휴일·수업·연차)와 일요일·공휴일 숫자의 `text-destructive` 클래스. 연차 날 칸에 「연차」 가 있고 그 칸에 종류 글자가 없음. `plan` 이 없으면 구간·띠·연차 줄·미공개 표시가 없고 공지·신고 링크·`alert_title`·`pricing_open_button` 이 있음. `result` 가 없을 때 마지막 경로가 `/` 임. `scheduleEnd` 가 `null` 이면 미공개 표시가 없음. 12칸 띠에서 띠 상자에 `overflow-x-auto` 가 있고 본문 래퍼에 `min-w-0` 가 있고 칸에 `shrink-0` 가 있음(V5 의 jsdom 쪽 계약).
- 커밋 메시지 초안:

```text
feat: 계산 결과 화면에 연휴 구간과 날짜 칸 띠를 보인다

추천 구간과 쓴 연차 날짜와 일수를 보이고 구간 앞뒤를 하루 한 칸씩 요일과 종류
글자가 있는 띠로 그린다. 긴 구간은 띠 안에서만 가로로 스크롤된다. 학사일정이
없으면 빈 결과 안내만 보이고 공지 안내와 신고 링크는 남긴다. 결과 없이 들어오면
첫 화면으로 돌려보낸다.

Refs: TASK-toy-venture-go-r2-6

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
```

### batch 2 상세

- 예상 diff: `screens.tsx` +25~35줄(중복 방지 `WeakMap`과 effect와 링크 `onClick`). 시험 +40줄.
- 시험이 인수 테스트와 겹치지 않게 둘 것: 같은 `result.id` 로 `ResultScreen` 을 다시 마운트해도 `logEvent('plan_calculated')` 가 한 번(가짜 분석 객체). 새 `calculate` 로 id 가 바뀌면 한 번 더. `StrictMode` 에서도 한 번. 신고 링크 클릭이 `logEvent('schedule_report_click')` 한 번 뒤 `navigator.push('/report')` 한 번. `plan === null` 이면 `max_streak_days` 가 0.
- 커밋 메시지 초안:

```text
feat: 결과 화면이 처음 그려질 때 계산 이벤트를 한 번 보낸다

연휴 계산 결과마다 지역 코드와 학교급과 연차 일수와 가장 긴 연휴 일수를 한 번만
보낸다. 신고 화면에서 돌아와도 다시 보내지 않고 학교 코드와 이름은 싣지 않는다.
학사일정 오류 신고 링크를 누르면 클릭 이벤트를 내고 신고 화면으로 옮긴다.

Refs: TASK-toy-venture-go-r2-6

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
```

### batch 3 상세

- 예상 diff: `screens.tsx` +100~130줄(`ReportScreen`과 `ReasonRow`. 실패 문구는 TASK-5 의 `failureMessage` 를 재사용). 시험 +80줄.
- 구현 순서: (1) 제목·질문·사유 셋·「신고 보내기」 버튼. (2) 사유 없이 보내면 안내와 초점. (3) 보내는 중 상태. (4) 접수 완료와 「결과로 돌아가기」. (5) 실패·끊김과 「다시 시도」.
- 시험(`ReportScreen.test.tsx`)이 인수 테스트와 겹치지 않게 둘 것: 사유 없이 두 번 눌러도 요청 0 이고 초점이 첫 라디오에 있음(`document.activeElement`). 사유를 고르면 안내가 사라짐. 요청 중 두 번 눌러도 호출 1회. 요청 중에도 고른 사유가 유지됨. `PlannerServerError` 는 「잠시 후 다시 시도해 주세요」 이고 `PlannerOffline` 은 「연결이 끊겼어요」. 안내가 DOM 순서에서 `report_submit_button` 앞에 있음. 「다시 시도」 가 같은 사유로 다시 부르고 성공하면 접수 완료. 줄 라벨 클래스에 `min-h-12`. 접수 완료의 「결과로 돌아가기」 가 `navigator.push('/result')` 를 부름.
- 커밋 메시지 초안:

```text
feat: 학사일정 오류를 사유 하나와 함께 신고한다

사유 셋 가운데 하나를 골라야 신고가 한 번 나간다. 사유 없이 누르면 요청 없이
안내를 보이고 첫 사유로 초점을 옮긴다. 보내는 동안 버튼을 막고 접수되면 완료
안내와 결과로 돌아가는 링크를 보인다. 실패나 끊김이면 고른 사유를 남긴 채 다시
시도한다.

Refs: TASK-toy-venture-go-r2-6

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
```

## 4. 검증 매핑

task 의 V1~V5 를 요약 없이 옮깁니다. V1·V2·V3 은 한 V 를 인수 테스트(widget)와 로컬 게이트용 새 시험(widget)이 함께 받습니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | `test/acceptance/breakPlanner.test.tsx` TC-006(연차 2 → `break_range` 가 `2027-05-01`·`2027-05-05`·`5일` 포함)·TC-007(연차 0 → `2027-05-01 ~ 2027-05-02`·`2일`·`2027-05-08` 없음. `leave_dates` 글자에 `2027-` 없음)·TC-008(연차 5 → `leave_used` 「연차 2일 사용」. `leave_dates` 에 `2027-05-06`·`07` 없음). `resultScreen.test.tsx` TC-009(구간·연차 날짜·쓴 일수)·TC-010(`unpublished_note` 에 `2027-05-05` 와 「학사일정 미공개」. `break_range` 에 `2027-05-05` 없음)·TC-011(`result_empty` 「이 학교의 다음 학사일정이 아직 공개되지 않았어요」. 날짜 목록과 구간 없음)·TC-012(`school_notice` 「학교 공지로 날짜를 확인하세요」와 `report_link` 「학사일정 오류 신고」) | V1: 인수 테스트 TC-toy-venture-go-r2-006~013(widget, CIC-0009)이 green 이다. TASK-1 에서 deferred 였던 006·007·008·010·011 의 화면 단언이 여기서 지난다. |
| V1 | 3 | widget | `test/acceptance/report.test.tsx` TC-013(신고 링크 → `/report`. 사유 셋 글자. 사유 없이 누르면 요청 0 과 「사유를 하나 골라 주세요」. `not_fit` 을 고르면 `submitReport` 가 `['not_fit']` 한 번과 「신고가 접수됐어요」. 경로 문자열에 학교 코드·이름 없음) | V1: 인수 테스트 TC-toy-venture-go-r2-006~013(widget, CIC-0009)이 green 이다. TASK-1 에서 deferred 였던 006·007·008·010·011 의 화면 단언이 여기서 지난다. |
| V1 | 1 | widget | `src/ui/ResultScreen.test.tsx`(새 시험): 칸 종류 글자·연차 날 칸·빈 결과·`scheduleEnd` 없음·결과 없음 돌려보내기. 인수 테스트는 로컬 게이트에서 빠지므로 같은 판정을 한 번 더 건다 | V1: 인수 테스트 TC-toy-venture-go-r2-006~013(widget, CIC-0009)이 green 이다. TASK-1 에서 deferred 였던 006·007·008·010·011 의 화면 단언이 여기서 지난다. |
| V1 | 3 | widget | `src/ui/ReportScreen.test.tsx`(새 시험): 사유 없음 요청 0·초점 이동·중복 제출 무시·사유 유지 | V1: 인수 테스트 TC-toy-venture-go-r2-006~013(widget, CIC-0009)이 green 이다. TASK-1 에서 deferred 였던 006·007·008·010·011 의 화면 단언이 여기서 지난다. |
| V2 | 2 | widget | `test/acceptance/events.test.tsx` TC-028: 동의한 채 결과를 열면 `plan_calculated` 한 번. 신고 화면에 갔다 「결과로 돌아가기」 로 돌아와도 한 번. `params` 는 `{ region_code: 'B10', school_level: 'elementary', leave_days: 2, max_streak_days: 5 }`. 직렬화에 `7010001`·`예시초등학교` 없음. `pageLocation` 은 `https://test.local/result`. `aboutConsent.test.tsx` TC-034: 거절로 바꾼 뒤 계산해 `/result` 까지 가도 전송 수가 그대로 | V2: TC-toy-venture-go-r2-028(observes EVT-toy-venture-go-r2-02)이 green 이다(`plan_calculated` 한 번, 매개변수, `pageLocation` `https://test.local/result`). TC-toy-venture-go-r2-034 가 green 이다(선택 바꾸기 뒤 계산에서 전송 0). |
| V2 | 2 | widget | `src/ui/ResultScreen.test.tsx`(새 시험): 가짜 분석 객체로 같은 id 재마운트 한 번·새 id 면 한 번 더·`StrictMode` 한 번·`plan === null` 이면 `max_streak_days` 0·매개변수 키 네 개뿐 | V2: TC-toy-venture-go-r2-028(observes EVT-toy-venture-go-r2-02)이 green 이다(`plan_calculated` 한 번, 매개변수, `pageLocation` `https://test.local/result`). TC-toy-venture-go-r2-034 가 green 이다(선택 바꾸기 뒤 계산에서 전송 0). |
| V3 | 3 | widget | `requestStates.test.tsx` TC-031 (다): 결과에서 신고 링크 → 「추천이 우리 집과 맞지 않아요」 → 「신고 보내기」 두 번 클릭 → 버튼 `disabled`·글자에 「보내는 중」·`submitReport` 1회. 응답 뒤 `report_done` | V3: TC-toy-venture-go-r2-031 (다)(신고 「보내는 중」·`disabled`·호출 1회)가 지난다. 사전 등록·안내 페이지 단언은 TASK-7·8 까지 red 로 남는다(deferred). |
| V3 | 3 | widget | `src/ui/ReportScreen.test.tsx`(새 시험): 요청 중 중복 제출 무시(호출 1회)와 `disabled`·「보내는 중」 을 인수 테스트 없이도 로컬 게이트에서 건다. 이 task 몫이 아닌 사전 등록·안내 페이지 단언은 쓰지 않는다 | V3: TC-toy-venture-go-r2-031 (다)(신고 「보내는 중」·`disabled`·호출 1회)가 지난다. 사전 등록·안내 페이지 단언은 TASK-7·8 까지 red 로 남는다(deferred). |
| V3 | 3 | out-of-scope | TC-031 의 사전 등록 줄(`pricing_open_button` 이후)과 학교별 안내 페이지 줄은 task V3 가 스스로 TASK-7·8 까지 red(deferred)라고 적은 부분입니다. 이 task 에서 지나기를 기대하지 않고 `requestStates.test.tsx` 는 (다)까지의 단언 통과만 확인합니다 | V3: TC-toy-venture-go-r2-031 (다)(신고 「보내는 중」·`disabled`·호출 1회)가 지난다. 사전 등록·안내 페이지 단언은 TASK-7·8 까지 red 로 남는다(deferred). |
| V4 | 3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0(임의 hex·토큰 밖 색 등). 화면 클래스는 토큰 클래스만 쓴다. batch 1·2·3 끝마다 한 번씩 돌린다 | V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. 로컬 게이트(CIC-0006·0007·0008)가 green 이다. |
| V4 | 3 | static | 로컬 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` 가 green(CIC-0006·0007·0008에 해당하는 타입 검사·린트·인수 제외 시험·빌드). 빌드가 `/result`·`/report` 정적 내보내기를 포함하므로 `result === null` 서버 렌더가 깨지지 않는지도 여기서 걸린다 | V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. 로컬 게이트(CIC-0006·0007·0008)가 green 이다. |
| V5 | 1 | widget | `src/ui/ResultScreen.test.tsx`(새 시험): `schoolClosures` 에 평일 열흘을 넣어 9칸을 넘는 띠를 그리고 띠 상자에 `overflow-x-auto` 가 있음을 단언한다. 본문 래퍼와 조상에 `min-w-0` 가 있고 칸에 `shrink-0` 가 있음도 단언한다. jsdom 은 레이아웃을 계산하지 않아 `scrollWidth` 자체는 이 시험으로 못 잰다 | V5: 375 폭에서 9칸을 넘는 띠(방학 예: `schoolClosures` 에 평일 열흘)를 그려도 `document.documentElement.scrollWidth` 가 375 이하이고 띠 상자 안에서만 가로 스크롤된다. 단위 시험이나 PR 설명의 측정 기록으로 남긴다. |
| V5 | 1 | integration | 375 폭 `/result` 의 `document.documentElement.scrollWidth <= 375` 는 `e2e/acceptance/overflow.spec.ts` TC-036(CIC-0010 Playwright)이 `/result`·`/report` 를 이미 봅니다. 무인 워커는 dev 서버와 브라우저를 못 띄워 돌리지 못하므로 방학 예 측정은 PR 본문에 「미확인」 으로 남기고 CI 결과를 따릅니다. 이 task 는 e2e 파일을 고치지 않습니다 | V5: 375 폭에서 9칸을 넘는 띠(방학 예: `schoolClosures` 에 평일 열흘)를 그려도 `document.documentElement.scrollWidth` 가 375 이하이고 띠 상자 안에서만 가로 스크롤된다. 단위 시험이나 PR 설명의 측정 기록으로 남긴다. |

## 5. 리스크·트레이드오프

- R1: V5 의 실측은 jsdom 으로 안 됩니다. 4절의 두 행으로 클래스 계약(widget)과 CI 의 `overflow.spec.ts`(integration)를 나눠 받고 방학 예 측정은 PR 본문 「미확인」 으로 남깁니다. 대응은 띠 상자만 `overflow-x-auto` 이고 그 조상이 모두 `min-w-0 max-w-full` 인 것을 시험이 지키게 하는 것입니다.
- R2: 이벤트 중복 방지를 모듈 `WeakMap` 에 두므로 `PlannerAnalytics` 객체가 바뀌면 같은 결과 id 가 다시 나갈 수 있습니다. 결과는 메모리에만 있고(TASK-0a 부연 8) 새 분석 객체와 새 provider 는 결과도 새로 만들므로 실제 동선에서는 겹치지 않습니다. 시험에서 같은 id 재마운트와 새 id 둘을 모두 단언합니다.
- R3: `ResultScreen` 이 `result === null` 일 때 effect 에서 `navigator.replace('/')` 를 부릅니다. `StrictMode` 가 effect 를 두 번 돌려도 `replace` 는 멱등이라 무해합니다. 시험은 호출 횟수가 아니라 마지막 경로가 `/` 인지만 봅니다. 서버 렌더에서는 effect 가 안 돌아 정적 HTML 이 빈 본문이 됩니다.
- R4: 연차 날 칸 글자를 「연차」 로 대체했는데(판정 요약 5) brief 가 「더한다」 면 칸 한 줄을 더하는 작은 수정입니다. 미결 사안에 올렸고 `StripCell` 하나만 바뀝니다.
- R5: `AlertPanel` 의 「가격 보기」 는 눌러도 아무 일이 없는 상태로 이 task 가 머지됩니다. 알림 인수 테스트(TC-029 등)는 TASK-7 까지 red 입니다(task 2절이 펼침을 TASK-7 로 둠). 버튼에 `onClick` 을 달지 않고 TASK-7 이 `AlertPanel` 의 상태를 채우게 하여 두 task 가 같은 줄을 겹쳐 고치지 않게 합니다. `AlertPanel` 의 호출 자리는 `ResultScreen` 한 곳입니다.
- R6: 같은 `screens.tsx` 를 TASK-7·8 이 이어 고칩니다. 이 task 는 305~315줄 스텁과 import 목록만 건드려 충돌 범위를 줄입니다. 비공개 보조는 `ResultScreen`·`ReportScreen` 바로 아래에 모읍니다.
- R7: `ReportScreen` 은 결과 없이도 열려 신고를 접수합니다. 신고 서버 경로가 운영에 없어 실제 요청은 404 이고 실패 안내가 됩니다(TASK-0a 부연 13). 화면은 실패 경로(「잠시 후 다시 시도해 주세요」)를 정상 상태로 갖췄으므로 서버가 생기면 코드 변경 없이 접수됩니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | verification_failed. 래퍼 `gate_verify.sh --base origin/epic/toy-venture-go-r2` 가 red: `src/ui/MemoryPlannerApp.test.tsx` 의 `/result` 행 2건이 실패한다(결과 없이 `/result` 를 열면 A3 대로 `/` 로 돌려보내 머리글 Key·현재 경로가 01·`/` 로 바뀜. batch 밖 파일이라 못 고침). 인수 `breakPlanner.test.tsx` TC-006~008·`resultScreen.test.tsx` TC-009~012 green(7건). ui_lint 위반 0. V1 코드 반영·인수 widget 충족, 로컬 게이트 미충족이라 satisfied 는 not-yet. V5 widget(클래스 계약) 새 시험 green, integration `overflow.spec.ts` 는 CI 몫으로 미실행 | skip: worktree 에 graphify-out/graph.json 없음. 공용 심볼 시그니처 변경 없음(`ResultScreen` 반환형만 `Element \| null`, 호출자 2곳 `app/result/page.tsx`·`MemoryPlannerApp.tsx`) | 연차 날 칸 글자(`plan.leaveDates.includes(date) ? '연차' : ...`)를 종류 글자로만 바꾸자 `연차를 쓰는 휴업일 칸에는 연차 글자가 있고 휴업 글자는 없다` 가 `expected '월3휴업' to contain '연차'` 로 red. 복구 뒤 green | - 테스트: apps/holiday-planner-web/src/ui/ResultScreen.test.tsx ← V1·V5 — 케이스 8개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 5<br>- 테스트: apps/holiday-planner-web/src/ui/MemoryPlannerApp.test.tsx ← V1 — 메인이 고침. 공통 머리글 `it.each` 에서 `/result` 행을 빼고 `계산 결과 없이 /result 로 열면 첫 화면으로 돌아가 01 번 화면 Key 를 단다` 1건을 더함. 고친 뒤 래퍼 green<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | 래퍼 `gate_verify.sh --base origin/epic/toy-venture-go-r2` GATE_VERIFY_RESULT=green(tests_run=249). 인수 `breakPlanner`(TC-006~008)·`resultScreen`(TC-009~012) green, `aboutConsent`(TC-034) green. V2 의 TC-028 은 `events.test.tsx` 에서 첫 `plan_calculated` 1건 단언과 신고 링크로 `/report` 이동까지 지나고, 이어서 `back_to_result_link`(batch 3 의 ReportScreen)가 없어 실패 — batch 3 이후 재확인 필요라 TC-028 satisfied 는 not-yet(ResultScreen 새 시험 widget 은 yes). TC-029·030 은 TASK-7·8 몫. ui_lint 위반 0 | skip: worktree 에 graphify-out/graph.json 없음. export 시그니처 변경 없음(`ResultScreen` 내부 effect·onClick 추가) | 재마운트 중복 방지(`if (sent.has(result.id)) return;`)를 지우자 `같은 계산 결과 화면을 닫았다 다시 열어도 계산 이벤트는 한 번이다` 가 `expected [...] to have a length of 1 but got 2` 로 red. 복구 뒤 green. 엄격 모드 시험은 가드를 지워도 green(마운트 시점엔 결과가 없어 두 번 도는 효과가 판별하지 못함) | - 테스트: apps/holiday-planner-web/src/ui/ResultScreen.test.tsx ← V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 5<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응. 엄격 모드 케이스는 revert-to-red 에서 판별하지 못해 약한 케이스로 남김<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | 워커 세션은 Bash 가 막혀 검증을 못 돌렸고 메인이 이어서 돌렸다. 첫 실행에서 TC-028 이 `04.back_to_result_link` 를 신고 전 화면에서 못 찾아 실패했다(링크를 접수 뒤에만 그렸음). brief 5.4 「링크가 남는다」와 인수 단언에 맞춰 링크를 상태와 상관없이 늘 그리도록 고쳤다. 그 뒤 래퍼 `gate_verify.sh --base origin/epic/toy-venture-go-r2` GATE_VERIFY_RESULT=green(tests_run=249). 인수 `report`(TC-013)·`events` TC-028·`breakPlanner`(TC-006~008)·`resultScreen`(TC-009~012)·`aboutConsent`(TC-034) green. `requestStates` TC-031 은 신고 부분(다)(보내는 중·disabled·호출 1회·접수·결과로 돌아가기)을 지나 사전 등록 칸 `03.privacy_checkbox`(TASK-7 몫)에서 멈춘다 — deferred. TC-029·030·033 도 TASK-7·8 몫. ui_lint 위반 0 | skip: worktree 에 graphify-out/graph.json 없음(batch 1·2 와 같음). 공용 심볼 변경 없음(`ReportScreen` 시그니처 그대로. `ReasonRow` 는 비공개) | 사유 미선택 가드(`if (reason === null)`)를 `&& false` 로 끄자 `사유를 고르지 않고 신고 보내기를 누르면 요청 없이 안내가 보이고 첫 사유로 초점이 간다` 가 `report_submit_button 가 화면에 없습니다` 로 red(가드 없이 바로 접수됨). 복구 뒤 green | - 테스트: apps/holiday-planner-web/src/ui/ReportScreen.test.tsx ← V1·V3 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 5<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`와 `~/.ai-config/references/ui-quality.md`(task Notes). 이번 세션은 두 문서를 읽지 않았고 task·brief·코드·인수 테스트만 근거로 썼습니다. 워커가 구현 전에 읽고 A8·A14 의 폭·접근성 규칙을 대조합니다.
- 인수 테스트 확인용 허용 명령은 `npm --prefix apps/holiday-planner-web run test -- <파일경로>` 한 줄 형태입니다. 서브셸·파이프·리다이렉트로 감싸지 않습니다.
- 작성 환경 제약: worktree 에 `graphify-out/graph.json` 이 없어 `graphify explain` 을 못 돌렸습니다. `grep -r` 은 hook 이 막아 Grep 도구로 대신했습니다.
