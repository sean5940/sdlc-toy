<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-4
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-4.md
  - .planning/epics/toy-venture-go-r3/context/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 오류 신고 화면 — 틀린 날짜 달력·날짜 종류 표시·신고 본문

## 판정 요약

- 만드는 것: `submitReport` 를 `ReportPayload` 하나로 좁히고 HTTP 본문을 `{reason, wrong_date, date_kind}` 로 보낸다(batch 1). 신고 화면에 늘 펼친 한 달 달력과 「고른 날짜」 줄·날짜 종류 글자를 그린다(batch 2). 달력에 키보드 조작을 더한다(batch 3). 보내기 전 검사로 날짜 없는 「학사일정이 틀렸어요」 를 막고 초점을 달력으로 옮긴다(batch 4). 파일 6개(신규 1개 수정 5개)를 batch 4개로 나눈다.
- 지금 판정할 것: 여섯 건이다. (1)~(3)은 task·brief 원문과 다르거나 원문에 없는 것을 이 plan 이 정했다. (2)는 필수 상태를 근거 없이 정했다.
  - (1) 달력 위치. task 2번과 ADR-0007 2절은 `ReportCalendar` 를 `screens.tsx` 에 둔다. 이 plan 은 새 파일 `src/ui/ReportCalendar.tsx` 에 두고 `screens.tsx` 에 `export { ReportCalendar } from './ReportCalendar'` 한 줄을 남긴다. `screens.tsx` 가 1024줄이고 TASK-3 도 같은 파일을 고쳐 병합 충돌을 겪어서다. 시그니처에 선택 속성 `containerRef` 를 더한다(ADR 시그니처의 확장이다. 날짜 누락 때 초점을 달력으로 옮기려면 화면이 달력 요소를 알아야 한다).
  - (2) 계산 기간이 없는 결과(`view.period === null`). task 2번은 「달력에 버튼이 없고 「학사일정이 틀렸어요」 는 날짜 없이 보낼 수 없다」 까지만 적었다. 이 plan 은 날짜 도움말과 달 머리·격자를 그리지 않고 Key 만 달린 빈 달력 요소(`tabIndex=-1`)와 「아직 고르지 않았어요」 줄만 둔다. 새 문구는 없다. 이 학교에서 「학사일정이 틀렸어요」 를 고르면 보낼 길이 없고 다른 사유로 바꿔야 한다. 상류 확인 요청(UXDR-0005 N절, 제안 표지 [S2])의 답이 오면 이 동작만 CR 로 다시 정한다(미결 사안 1).
  - (3) 결과가 없을 때 첫 화면으로 replace. ADR-0007 부연 9 와 task 2번을 따라 `ReportScreen` 이 `ResultScreen` 과 같은 효과를 가진다. 지금 코드에는 없다. 그래서 task 영향 파일 밖인 `MemoryPlannerApp.test.tsx` 의 `/report` 시험 둘(경로가 `/report` 로 읽힘 / 머리글 누름 뒤 이동 알림이 `['/']` 하나)이 깨진다. 같은 batch 에서 `/report` 를 `/result` 처럼 별도 시험으로 빼고 머리글 누름 시험은 `/about` 에서 연다. 04 번 머리글 Key 는 QA e2e `serviceName.spec` 이 본다.
  - (4) 오류 안내를 지우는 때. brief 가 적지 않았다. 날짜를 고르거나 사유를 「학사일정이 틀렸어요」 밖으로 바꾸면 「틀린 날짜를 골라 주세요」 를 지운다(관습).
  - (5) 토큰. DESIGN.md hex 는 `app/globals.css` 잠정 토큰과 값이 다르다. TASK-3 plan 처럼 기존 토큰 이름으로만 쓰고 새 색을 더하지 않는다. 포커스 링은 DESIGN.md 의 3px·2px 띄움 대신 화면의 기존 관습 `ring-2` 를 쓴다(미결 사안 2).
  - (6) brief 5.4 대조. 배치(제목 / 사유 묶음 / 사유 안내 / 틀린 날짜 묶음 / 요청 안내 / 보내기 버튼 / 돌아가기 링크)와 요소와 문구와 Key 17개를 견줬다. Key 는 `uxKeys.ts` 에 모두 있어 손대지 않는다. 다르게 가는 곳은 (1)(2)(4)(5) 뿐이다. ADR-0007 과 UXDR-0003·0005 가 시험과 갈리는 곳은 찾지 못했다.
- 남은 위험: 375px 넘침은 jsdom 에서 못 잰다(클래스 단언뿐이고 QA e2e `r3/overflow.spec` 몫). `r3/reportScreen.test.tsx` 는 TC-009~012 가 한 파일이라 batch 4 에서야 파일 단위로 green 이다. TASK-5 가 `ReportScreen.send` 성공 지점에 `schedule_report_submit` 을 더하면 `screens.tsx` 병합 충돌이 날 수 있다. 그래프가 없어 fan-in 은 Grep 으로 셌다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 계산 기간이 없는 결과(학사일정 미공개)에서 신고 화면의 날짜 칸 처리 | 상류 확인 요청 답(UXDR-0005 N절, 제안 표지 [S2]) | 답이 오면 `ReportCalendar` 빈 상태와 `validateReport` 호출부만 CR 로 다시 정한다. 그때까지 위 (2) 대로 둔다 |
| DESIGN.md 색 hex 를 `app/globals.css` 잠정 토큰에 옮기는 담당 task | 오케스트레이터(다른 task 파일은 이 문서가 읽지 않는다. TASK-3 plan 이 같은 사안을 올렸다) | 담당 task 를 정한다. 그때까지 기존 토큰 이름으로만 쓴다 |

## 1. 가정·전제

이미 있는 `/report` 화면에 요소를 더하는 일이라 컨테이너 대안(모달·시트)은 해당 없다. 달력은 화면 안 늘 펼친 요소다(UXDR-0005 부연 4). 결함 수정 task 가 아니라 근본 원인 표는 뺐다.

- A1: 이미 있는 것은 안 고치고 부르기만 한다. `validateReport`(`src/core/validation.ts:36`, `reason_missing` 이 `date_missing` 보다 앞), `ReportPayload`(`plannerApi.ts:26`), `kindOf`·`dateKindLabel`(`scheduleClassifier.ts:114,168`), `formatKoreanDateLabel`·`formatKoreanMonth`·`monthsInPeriod`·`weekdayOf`·`addDays`·`daysBetween`(`calendarDate.ts`), `PlanResult.view`(`PlannerProvider.tsx:29`)를 읽어 확인했다.
- A2: 보내는 값은 `{ reason, wrongDate, dateKind }` 이다. `dateKind` 는 `kindOf(result.view, wrongDate)` 이고 날짜가 없으면 둘 다 `null` 이다. 날짜를 골랐으면 어느 사유든 싣는다(REQ-005). HTTP 본문은 `{"reason","wrong_date","date_kind"}` 이고 값이 없으면 `null` 이다(ADR-0007 부연 10).
- A3: `ReportScreen` 은 `usePlanner().result` 를 읽는다. 훅을 모두 부른 뒤 `result === null` 이면 `null` 을 돌려주고 `useEffect` 가 `navigator.replace('/')` 를 부른다(`ResultScreen` 358-387행과 같은 짜임).
- A4: `ReportCalendar` 는 보이는 달을 안에서 `useState` 로 쥔다. 처음 달은 `selected` 가 계산 기간 안이면 그 달 아니면 `period.start` 의 달이다. 이전·다음 달 버튼은 `monthsInPeriod(start, end)` 목록에서 보이는 달이 처음·끝이면 `disabled` 다.
- A5: 격자는 `grid grid-cols-7` 에 칸 높이 `h-11` 이고 앞쪽 빈 칸은 1일의 `weekdayOf` 만큼 빈 `div` 다. 계산 기간 안 날짜는 `<button type="button" data-date aria-label={formatKoreanDateLabel(d)} aria-pressed={selected === d}>` 에 날짜 숫자 글자다. 밖 날짜는 `<span className="text-muted-foreground line-through">` 다. 날짜 버튼에 `data-ux-key` 는 없다(UXDR-0005 부연 4). 고른 날은 `bg-primary text-primary-foreground` 이고 칸은 `border border-secondary rounded-[4px]` 이며 포커스는 `focus-visible:ring-2 focus-visible:ring-ring` 이다.
- A6: 바깥 요소 `date_calendar` 는 `tabIndex=-1` `role="group"` 이다. 요일 머리(일~토)는 `aria-hidden` 이다. 달 이름은 `formatKoreanMonth`.
- A7: 키보드(batch 3). 한 번에 하나만 `tabIndex=0` 이다(roving). 고른 날이 보이는 달에 있으면 그날 아니면 보이는 달에서 계산 기간에 든 첫날이다. 화살표 왼쪽·오른쪽은 하루 위·아래는 이레를 옮기고 목적지가 계산 기간 밖이면 움직이지 않는다. 다른 달이면 보이는 달을 바꾸고 다음 그리기 뒤 그 날에 초점을 준다(`pendingFocus` ref 와 `useEffect`, 상태 설정 없음). Enter·Space 는 `<button>` 기본 동작이 클릭으로 바꾼다.
- A8: `ReportCalendar.tsx` 가 `focusCalendarEntry(containerEl)` 을 export 한다. `button[data-date][tabindex="0"]` 이 있으면 그것에 없으면(계산 기간 없음) 달력 요소 자신에게 `focus()` 한다.
- A9: 「고른 날짜」 줄은 라벨 `span`(Key 없음) 옆에 `selected_date` 와 날짜가 있을 때만 `date_kind`(`dateKindLabel(kind)`, `border border-dashed border-muted-foreground rounded-[4px] px-1`)를 둔다. `flex flex-wrap gap-2` 라 375px 에서 줄이 바뀐다. `date_required` 는 이 줄 아래 `role="alert" text-sm font-bold text-destructive` 다.
- A10: `submit` 은 `validateReport({reason, wrongDate})` 를 먼저 부른다. `['reason_missing']` 이면 `setRequired(true)` 와 첫 사유 초점(지금 그대로)이다. `['date_missing']` 이면 `setDateRequired(true)` 와 `focusCalendarEntry` 다. 빈 배열이면 `send(payload)` 다. 「다시 시도」 는 상태로 만든 같은 payload 를 다시 보낸다.
- A11: `schedule_report_submit` 은 TASK-5 몫이라 넣지 않는다. Key 17개는 이미 `uxKeys.ts:49-66` 에 있다.
- A12: 시험은 `src/ui/ReportScreen.test.tsx` 와 `src/api/plannerApi.test.ts` 에 둔다. QA 의 `r3Helpers.tsx` 는 import 하지 않고(앱 전체와 최상위 `afterEach` 를 끌어온다) 자료를 인라인으로 만든다. 결과는 `ResultScreen.test.tsx:44-76` 의 `Probe` + `act(() => calculate(...))` 패턴이다. 두 달 계산 기간(2027-05-28 ~ 2027-06-03)은 `ReportCalendar` 를 속성만으로 직접 그려 시험한다.

### 화면 명세

문구는 brief 5.4(UX-toy-venture-go-r3-04) 「보이는 문구」 표 원문 그대로 쓴다(`na:` 상태는 empty). 날짜 종류 글자는 `dateKindLabel` 이 돌려주는 값이고 새 문구는 없다. 요소와 Key 는 아래 표다. 상수는 `uxKeys.ts` 의 `toyVentureGoR304<이름>` 이다.

| 요소 | 상수 이름 | DOM·배치 |
|---|---|---|
| 서비스 이름과 바닥글 링크 | `ServiceName` `ServiceGuideLink` | `SiteHeader`·`SiteFooter`(화면 번호 `04`). 지금 그대로 |
| 사유 셋 | `ReasonWrongSchedule` `ReasonNotFit` `ReasonOther` | 라디오 `label`. 지금 그대로 |
| 사유 누락 안내 | `ReasonRequired` | 사유 묶음 아래 `p`. 지금 그대로 |
| 날짜 도움말 | `DateHint` | 날짜 묶음 제목 아래 `p`. `period` 가 있을 때만 |
| 고른 날짜 줄 | `SelectedDate` `DateKind` | A9. `DateKind` 는 날짜가 있을 때만 |
| 날짜 누락 안내 | `DateRequired` | 고른 날짜 줄 아래 `p`. `dateRequired` 일 때만 |
| 달력 | `DateCalendar` `CalendarPrevButton` `CalendarNextButton` | A4~A7. 이전·다음 버튼은 달력 요소 안 달 머리에 |
| 보내기와 요청 안내 | `ReportSubmitButton` `RequestError` `RetryButton` | 지금 그대로. 안내는 버튼 위 |
| 접수 완료와 돌아가기 | `ReportDone` `BackToResultLink` | 지금 그대로 |

## 2. 영향 파일

경로는 Read 로 실재를 확인했다(앞 `apps/holiday-planner-web/` 생략). `qmd` 코드베이스 질의는 0건이라 `read` 로 찾았다. 이 worktree 에 그래프가 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `src/api/plannerApi.ts` | 수정 | 32-37행 과도기 `ReportArg`(`any`)와 eslint 비활성 주석을 지운다. `PlannerApi.submitReport(report: ReportPayload): Promise<void>` 로 좁힌다. 153-155행 본문을 `{reason, wrong_date, date_kind}` 로 바꾼다 | read |
| `src/api/plannerApi.test.ts` | 수정 | 102-108행·246행이 `submitReport('wrong_schedule')` 문자열을 넘겨 좁힌 타입에서 오류가 난다. 객체로 바꾸고 날짜 있음·없음 본문 시험을 더한다 | read |
| `src/ui/screens.tsx` | 수정 | `ReportScreen`(603-706행)에 결과 읽기·replace·날짜 상태·고른 날짜 줄·달력·검사를 더하고 `send` 가 payload 를 받는다. 1017-1024행 `ReportCalendar` 스텁을 지우고 re-export 한 줄과 import 를 더한다 | read |
| `src/ui/ReportCalendar.tsx` | 신규 | 한 달 격자·달 머리·roving 초점·화살표·`focusCalendarEntry`(A4~A8). 형제 `DateStrip.tsx` 와 같은 짜임(`'use client'`) | read |
| `src/ui/ReportScreen.test.tsx` | 수정 | 가짜 API 가 `ReportPayload` 를 기록하고 `Probe` 로 결과를 만들도록 `mount` 를 고친다. 달력·종류·키보드·검사 시험을 더한다 | read |
| `src/ui/MemoryPlannerApp.test.tsx` | 수정 | 판정 요약 (3). `screens` 표(51-56행)에서 `/report` 를 빼고 결과 없이 `/report` 를 열면 첫 화면이 되는 시험을 더하며 머리글 누름 시험(128-136행)을 `/about` 에서 연다 | read |

**손대지 말 것**:

- `src/core/` 전체(`validation.ts` 의 `validateReport` 포함. 이미 TC-012 의 네 단언을 만족한다), `uxKeys.ts`(Key 17개가 이미 있다), `PlannerProvider.tsx`(`PlanResult` 모양과 `calculate` 순서), `DateStrip.tsx`·`ResultSections.tsx`·결과 화면(`ResultScreen` 은 TASK-3, `plan_calculated` 값은 TASK-5).
- `schedule_report_click` 이 결과 화면 링크에서 지금처럼 나는 것과 `/report` 주소에 학교 정보가 없는 것. `app/` 아래 전부(`app/report/page.tsx` 는 `<ReportScreen />` 그대로).
- QA 소유 `test/acceptance/**`·`e2e/**`.
- `schedule_report_submit` 이벤트(TASK-5)와 서버 접수 경로(TASK-1).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 신고 요청이 날짜와 날짜 종류를 본문에 싣도록 API 계약을 좁힌다 | `src/api/plannerApi.ts`, `src/api/plannerApi.test.ts`, `src/ui/screens.tsx`(`send` 한 곳: `api.submitReport({ reason: picked, wrongDate: null, dateKind: null })`) | 새 시험 `plannerApi.test.ts`. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/src/api/plannerApi.test.ts` 와 전체 래퍼 |
| 2 | 신고 화면에 늘 펼친 한 달 달력과 고른 날짜·날짜 종류 줄을 그린다 | `src/ui/ReportCalendar.tsx`(신규), `src/ui/screens.tsx`, `src/ui/ReportScreen.test.tsx`, `src/ui/MemoryPlannerApp.test.tsx` | 새 시험 `ReportScreen.test.tsx`. `--only apps/holiday-planner-web/src/ui/ReportScreen.test.tsx --only apps/holiday-planner-web/src/ui/MemoryPlannerApp.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/scheduleClassifier.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/reportStates.test.tsx` (TC-001·002·023·024·025 green). TC-009·010·011 은 `r3/reportScreen.test.tsx` 한 파일에 TC-012 와 같이 있어 파일 단위로는 batch 4 에서 green |
| 3 | 달력을 Tab·화살표·Enter·Space 로 조작하게 한다 | `src/ui/ReportCalendar.tsx`, `src/ui/ReportScreen.test.tsx` | 새 시험 `ReportScreen.test.tsx`. `--only apps/holiday-planner-web/src/ui/ReportScreen.test.tsx` |
| 4 | 보내기 전에 날짜 없는 「학사일정이 틀렸어요」 를 막고 초점을 달력으로 옮긴다 | `src/ui/screens.tsx`, `src/ui/ReportScreen.test.tsx` | 새 시험 `ReportScreen.test.tsx`. `--only apps/holiday-planner-web/src/ui/ReportScreen.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/reportScreen.test.tsx`. 마무리는 아래 |

화면 batch(2 3 4)의 `design_md: .planning/epics/toy-venture-go-r3/brief.md 「5.9 프로젝트 DESIGN.md」`(있다. 승인 blob `2836e95a7d322ca37eaee02cad465ba156b23274`). 「날짜 고르기 달력」 항목의 칸 높이 44·7열 균등·radius 4·raised 1px 테두리·고른 날 action 바탕·고를 수 없는 날 가로줄을 옮긴다. batch 1 은 화면 모양이 안 바뀌어 해당 없다.

마무리(batch 4 뒤)는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 한 번과 4절 V1·V4 의 `--only` 묶음 한 번이다. 전체 게이트는 인수 시험을 뺀 unit 층이라 V1·V4 는 `--only` 로만 확인된다.

커밋 메시지 초안:

1. `feat(holiday-planner-web): 신고 요청 본문에 틀린 날짜와 날짜 종류를 싣는다`
2. `feat(holiday-planner-web): 신고 화면에 틀린 날짜 달력과 고른 날짜 종류 줄을 그린다`
3. `feat(holiday-planner-web): 신고 달력을 키보드로 조작하게 한다`
4. `feat(holiday-planner-web): 날짜 없는 학사일정 신고를 막고 초점을 달력으로 옮긴다`

batch 별 메모:

- batch 1 은 `PlannerApi` 한 줄을 좁히면 `screens.tsx` 호출 한 곳과 `plannerApi.test.ts` 두 곳이 타입 오류가 난다. 셋을 한 커밋에 둬야 batch 마다 typecheck 가 green 이다. `ReportScreen.test.tsx` 의 가짜 API 는 `ReportPayload | ReportReason` 을 받아 좁힌 타입에 대입되므로 batch 2 에서 고친다.
- batch 2 는 크기 가드(200줄·5파일)에 걸릴 수 있다. 걸리면 `ReportCalendar.tsx` 와 화면 배치를 먼저 두고 두 시험 파일을 뒤 커밋으로 가른다. 첫 커밋부터 화면에 보인다. `ReportScreen` 이 결과를 읽으면 `MemoryPlannerApp.test.tsx` 시험이 깨지므로 같은 batch 에서 고친다.
- batch 3 이 끝나도 날짜 누락 검사는 아직 없다. TC-012 는 batch 4 에서 green 이다.
- `screens.tsx` import: batch 1 `ReportPayload`, batch 2 `kindOf`·`dateKindLabel`·`ReportCalendar`, batch 4 `validateReport`·`focusCalendarEntry`. 안 쓰게 되는 import 는 지운다(`no-unused-vars`).

## 4. 검증 매핑

명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3` 가 대신 돌린다. `--only` 는 시험 파일 단위다. V2 의 `grep -n` 한 줄은 단일 파일 Grep 도구로 대신 본다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 4 | widget | QA 소유 `r3/scheduleClassifier.test.tsx` `r3/reportScreen.test.tsx` `r3/reportStates.test.tsx`(수정 금지)를 돌린다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/test/acceptance/r3/scheduleClassifier.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/reportScreen.test.tsx --only apps/holiday-planner-web/test/acceptance/r3/reportStates.test.tsx`. 단언은 아래 「인수 시험 단언 요약」. batch 2 직후 TC-001·002·023·024·025, batch 4 직후 세 파일 전부 | `npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3/scheduleClassifier.test.tsx test/acceptance/r3/reportScreen.test.tsx test/acceptance/r3/reportStates.test.tsx` 에서 TC-toy-venture-go-r3-001·002·009·010·011·012·023·024·025 가 green 이다(widget 층, CIC-0009 와 같은 실행기). |
| V2 | 1 | static | Grep 도구로 패턴 `submitReport\(report: ReportPayload\): Promise<void>` 를 `apps/holiday-planner-web/src/api/plannerApi.ts` 에서 찾아 1줄을 본다. 패턴 `ReportArg` 를 같은 파일에서 찾아 0건을 본다 | `grep -n "submitReport(report: ReportPayload): Promise<void>" apps/holiday-planner-web/src/api/plannerApi.ts` 가 1줄이고 `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 오류 0건이다(static 층). |
| V2 | 1, 2, 3, 4 | static | 전체 래퍼 안의 `typecheck` 와 `lint` 가 batch 마다 오류 0건이다. batch 1 은 문자열 인자 호출 잔존, batch 2 는 안 쓰는 import, batch 3 은 `react-hooks` 규칙(이펙트 안 상태 설정 금지)을 본다 | 위와 같음 |
| V3 | 2 | unit | `ReportScreen.test.tsx` 의 두 달 계산 기간 시험. `ReportCalendar` 를 `period 2027-05-28 ~ 2027-06-03` 으로 직접 그려 5월에서 이전 달 `disabled`·다음 달 활성, 다음 달을 누르면 6월에서 이전 달 활성·다음 달 `disabled` 를 본다 | 단위 시험 `src/ui/ReportScreen.test.tsx` 가 키보드 조작(Tab 으로 들어오면 고른 날이나 첫날에 초점, 화살표가 period 밖으로 가지 않음, Enter 로 고름)과 두 달에 걸친 period(예 2027-05-28~2027-06-03)에서 달 넘김 버튼의 `disabled` 를 확인하고, `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이다(unit 층). <!-- style-exempt: V 문구 원문 --> |
| V3 | 3 | unit | `ReportScreen.test.tsx` 키보드 시험. Tab 진입 초점, 화살표 경계, Enter 와 Space 선택 | 위와 같음 |
| V3 | 1, 2, 3, 4 | unit | 전체 unit 층(`--exclude '**/acceptance/**'`)이 래퍼 안에서 batch 마다 green 이다 | 위와 같음 |
| V4 | 1, 2, 4 | widget | r2 회귀 인수 시험 열 파일을 batch 1·2 직후와 batch 4 직후에 돈다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r3 --only apps/holiday-planner-web/test/acceptance/aboutConsent.test.tsx --only apps/holiday-planner-web/test/acceptance/alertPanel.test.tsx --only apps/holiday-planner-web/test/acceptance/breakPlanner.test.tsx --only apps/holiday-planner-web/test/acceptance/consentAnalytics.test.tsx --only apps/holiday-planner-web/test/acceptance/events.test.tsx --only apps/holiday-planner-web/test/acceptance/guideCalculator.test.tsx --only apps/holiday-planner-web/test/acceptance/leaveDays.test.tsx --only apps/holiday-planner-web/test/acceptance/requestStates.test.tsx --only apps/holiday-planner-web/test/acceptance/resultScreen.test.tsx --only apps/holiday-planner-web/test/acceptance/schoolSearch.test.tsx`. 신고 화면을 지나는 r2 TC 는 `requestStates`(사유 「추천이…」 를 고르고 날짜 없이 보냄)·`alertPanel`·`events` 이다. 부딪쳐 못 고치는 r2 TC 가 있으면 TC-ID 를 6절에 적고 blocked 로 둔다 | r2 회귀 widget TC 가 그대로 green 이다. `npm --prefix apps/holiday-planner-web run test -- test/acceptance --exclude 'test/acceptance/r3/**'` 의 실패가 0건이다(widget 층). |
| V5 | 4 | static | batch 마다 그리고 마무리에서 `git diff --name-only origin/epic/toy-venture-go-r3` 를 읽어 모든 경로가 `apps/holiday-planner-web/src/` 아래임을 본다. 구현 문서 `.planning/epics/toy-venture-go-r3/impl/TASK-4.md`(6절 기록 포함)는 뺀다 | 쓰기 범위. `git diff --name-only epic/toy-venture-go-r3` 의 경로가 모두 `apps/holiday-planner-web/src/`·`apps/holiday-planner-web/app/` 아래다. |

### 인수 시험 단언 요약 (시험 파일을 읽었다. 구현이 맞출 DOM·Key·문구)

공통: `openReport()` 는 결과 화면의 신고 링크를 눌러 `/report` 로 간다(결과가 메모리에 있다). `dateButton(d)` 는 `DateCalendar` 안에서 접근 이름 `2027년 5월 4일` 인 버튼을 찾는다. 계산 기간은 2027-05-01~09 이고 종류는 `holiday holiday closure partial_grade holiday workday workday holiday holiday` 다.

- TC-001·002: 날짜를 누를 때마다 `DateKind` 문구가 `dateKindLabel` 값 하나로 바뀐다. 종류는 `view.days` 에서 읽는다.
- TC-009: `DateHint` 문구, `SelectedDate` 「아직 고르지 않았어요」, `DateKind` 없음, `data-ux-key` 없는 버튼의 `aria-label` 이 5월 1~9일 아홉 개뿐, 이전·다음 버튼 `disabled`(A4·A5).
- TC-010: `aria-pressed` `true`, 고른 날짜와 종류 문구, `submitReport` 1회 `{wrong_schedule, 2027-05-04, partial_grade}`, HTTP 본문 `{reason, wrong_date, date_kind}`(batch 1·2).
- TC-011: 네 날짜의 `dateKind` 가 `closure holiday partial_grade workday`.
- TC-012: 날짜 없이 호출 0에 `DateRequired` 와 초점이 `DateCalendar.contains(document.activeElement)`. 사유를 바꾸면 `{not_fit, null, null}` 1회(batch 4).
- TC-023~025: 보내는 중 `disabled`, 실패·끊김 뒤 사유·날짜·`aria-pressed` 유지, 다시 시도 뒤 같은 인자(지금 `sending`·`error` 처리 그대로). HTTP 층 끊김은 `post` 가 `safeIsOnline` 을 먼저 보는 지금 동작이다.

r2 회귀 인수 시험이 r3 요구와 부딪칠 곳은 찾지 못했다. `requestStates.test.tsx:96-107` 은 결과 화면에서 들어가 사유 「추천이…」 를 날짜 없이 보내고 batch 2 이후에도 결과가 메모리에 있어 replace 되지 않는다. `acceptanceHelpers.tsx:99` 의 가짜 API 는 이미 `ReportPayload` 를 받는다. 그래도 batch 1·2·4 직후 실제로 돈다.

### 쓸 시험 (시험 이름은 상황과 결과를 한 문장으로 쓴다)

batch 1 `src/api/plannerApi.test.ts`(결함 종류는 단위 변환과 null 빈값):

- `submitReport 는 날짜와 날짜 종류를 wrong_date 와 date_kind 로 바꿔 POST /api/reports 에 싣는다`
- `날짜 없이 보낸 신고는 wrong_date 와 date_kind 를 null 로 싣는다`: 키 생략이 아니라 `null` 이다.
- 기존 102-108행 시험은 위 두 시험으로 갈라 없애고 246행은 인자만 객체로 바꾼다.

batch 2 `src/ui/ReportScreen.test.tsx`(결함 종류는 경계값·null 빈값·화면 동작). 기존 5개 시험은 가짜 API 가 `ReportPayload` 를 쌓도록 `mount` 를 고치고 결과는 `Probe` 로 만든다.

- `계산 기간 안 아홉 날만 버튼이고 같은 달의 밖 날짜는 가로줄 글자다`
- `날짜를 누르면 고른 날짜 줄에 그 날짜와 종류 글자가 보이고 날짜 버튼이 눌린 상태가 된다`: 네 종류 각 한 날.
- `날짜를 고르기 전에는 아직 고르지 않았어요가 보이고 종류 글자는 없다`
- `사유가 추천이 맞지 않는 쪽이어도 날짜를 골랐으면 신고에 날짜와 종류가 실린다`
- `결과 없이 열면 첫 화면으로 바꾸고 아무것도 그리지 않는다`
- `계산 기간이 없는 결과는 달력에 날짜 버튼도 날짜 도움말도 없다`
- `계산 기간이 두 달에 걸치면 시작 달을 보이고 이전 달은 막혀 있다가 다음 달로 넘기면 반대가 된다`: `ReportCalendar` 직접.
- `고른 날이 둘째 달에 있으면 그 달을 처음부터 보인다`
- `MemoryPlannerApp.test.tsx`: `계산 결과 없이 /report 로 열면 첫 화면으로 돌아간다`

batch 3 `ReportScreen.test.tsx`(결함 종류는 화면 동작·경계값):

- `고른 날이 없을 때 Tab 으로 달력에 들어오면 계산 기간 첫날에 초점이 간다`
- `고른 날이 있으면 Tab 으로 들어올 때 고른 날에 초점이 간다`
- `오른쪽 화살표는 다음 날로 아래쪽 화살표는 이레 뒤로 초점을 옮기고 계산 기간 끝에서는 더 가지 않는다`
- `왼쪽 화살표는 계산 기간 첫날에서 더 가지 않는다`
- `초점이 있는 날에서 Enter 나 Space 를 누르면 그 날이 골라진다`
- `두 달에 걸친 계산 기간에서 오른쪽 화살표가 달 끝에서 다음 달 첫날로 초점과 보이는 달을 함께 넘긴다`

batch 4 `ReportScreen.test.tsx`(결함 종류는 판정 순서·null 빈값):

- `학사일정이 틀렸어요 사유에 날짜가 없으면 요청 없이 틀린 날짜를 골라 주세요가 보이고 초점이 달력으로 간다`
- `날짜 안내가 보인 뒤 다른 사유로 바꾸거나 날짜를 고르면 안내가 사라진다`
- `사유도 날짜도 없이 보내면 사유 안내만 보이고 날짜 안내는 없다`
- `계산 기간이 없는 결과에서 학사일정이 틀렸어요 사유는 날짜 안내를 보이고 요청하지 않는다`

## 5. 리스크·트레이드오프

- 리스크 1 (fan-in): graphify skip 사유는 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다는 것이다. Grep 으로 셌다. `PlannerApi.submitReport` 호출은 `screens.tsx:613` 한 곳이고 `ReportArg` 사용처는 `plannerApi.ts` 안 둘이다. src 시험의 가짜 구현 아홉 곳 가운데 인자를 받는 곳은 `ReportScreen.test.tsx` 하나이고 QA 헬퍼 둘은 이미 `ReportPayload` 를 받는다. `ReportScreen` 호출은 `MemoryPlannerApp.tsx:59`·`app/report/page.tsx`·시험이고 시그니처가 같다. 모두 5 이하라 분할이나 호환 전략이 필요 없다. 대조군으로 같은 Grep 이 `ResultScreen` 을 `MemoryPlannerApp.tsx`·`app/result/page.tsx` 에서 찾는지 워커가 batch 1 에서 한 번 확인한다.
- 리스크 2 (병합): TASK-5 가 `send` 성공 지점을 건드리면 충돌한다. 달력을 별도 파일에 두고 `send` 를 payload 하나로 모아 면을 줄였다. 충돌하면 두 쪽을 합친다.
- 리스크 3 (결과 없을 때 replace): `/report` 를 새로고침하거나 주소로 열면 첫 화면으로 간다. ADR-0007 부연 9 가 정한 동작이고 `MemoryPlannerApp.test.tsx` 두 시험이 이 때문에 바뀐다.
- 리스크 4 (375px 넘침): 격자 `grid-cols-7` 균등 분할과 칸 `min-w-0`, 「고른 날짜」 줄 `flex-wrap` 으로 막는다. 실제 넘침은 QA e2e 와 사람 확인 몫이다.
- 리스크 5 (roving 초점): 화살표가 달을 넘길 때 초점은 다음 그리기 뒤에 간다. 시험은 `await` 뒤 `document.activeElement` 를 본다.
- 리스크 6 (계산 기간 없는 결과): 상류 답에 따라 바뀌는 코드는 `ReportCalendar` 의 `period === null` 갈래와 `submit` 의 `date_missing` 갈래 두 곳에 모아 둔다.
- 리스크 7 (토큰 값): `globals.css` 잠정 토큰이 DESIGN.md hex 와 달라 색이 시안과 다를 수 있다. 미결 사안 표에 올렸다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · static (Grep `submitReport(report: ReportPayload): Promise<void>` plannerApi.ts:37 1줄, `ReportArg` src 전체 0건. 전체 래퍼의 typecheck·lint 오류 0건)<br>V3 충족 · unit 전체 래퍼 `GATE_VERIFY_RESULT=green` tests_run=281 (batch 1 은 키보드·달 넘김 시험 대상 아님)<br>V4 충족 · widget r2 회귀 인수 시험 10개 파일 `--only` 로 `GATE_PARTIAL_RESULT=green files=10`<br>V1·V5 이 batch 매핑 아님(V1 은 batch 2·4, V5 는 batch 4) | skip: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다(get_neighbors 가 graph.json not found 로 거절). 대신 Grep 으로 셌다. `submitReport` 호출은 `screens.tsx` 한 곳이고 `ReportArg` 는 `plannerApi.ts` 안에서만 쓰였다(5 이하, 호환 전략 불필요). 대조군: 같은 Grep 이 `ResultScreen` 을 `MemoryPlannerApp.tsx`·`app/result/page.tsx`·`screens.tsx` 에서 찾았다 | 판별자: `plannerApi.ts` 본문을 `{ reason: report.reason }` 로 임시로 되돌림 → `plannerApi.test.ts` 두 시험이 red(`GATE_PARTIAL_RESULT=red`, wrong_date·date_kind 누락), 원복 뒤 green | 테스트: src/api/plannerApi.test.ts ← V4(요청 본문 계약) — 케이스 2개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 (이 batch 가 더한 주석 없음. 옛 과도기 주석 블록은 지움) |
| 2 | V1 부분 충족 · widget `--only` r3/scheduleClassifier.test.tsx·r3/reportStates.test.tsx `GATE_PARTIAL_RESULT=green files=2`(TC-001·002·023·024·025 green). r3/reportScreen.test.tsx 는 TC-009·010·011 green, TC-012 red(날짜 누락 검사는 batch 4 몫, 파일 단위 red)<br>V2 충족 · static 전체 래퍼의 typecheck·lint 오류 0건(안 쓰는 import 없음)<br>V3 충족 · unit src/ui/ReportScreen.test.tsx(두 달 계산 기간 달 넘김 `disabled`·둘째 달 처음 보이기) `--only` green 14개, 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6`<br>V4 충족 · widget r2 회귀 인수 시험 10개 파일 `--only` 로 `GATE_PARTIAL_RESULT=green files=10`<br>V5 이 batch 매핑 아님(batch 4). 참고로 `git diff --name-only origin/epic/toy-venture-go-r3` 의 코드 경로는 모두 `apps/holiday-planner-web/src/` 아래다(루트 analysis_options.yaml 은 flutter 도구가 만든 변경) | 판정 불가: worktree 그래프(.planning/graphify-out/graph.json)에 웹 앱 TS 노드가 없다. `graphify explain` 이 `ReportCalendar`·`ReportScreen`·대조군 `ResultScreen` 모두 "No node matching" 이라 그래프 쪽 문제로 본다. Grep 으로 셌다. `ReportScreen`(반환형에 null 추가) 호출은 `MemoryPlannerApp.tsx:59`·`app/report/page.tsx:9` 둘이고 typecheck green. `ReportCalendar`(스텁을 `ReportCalendar.tsx` 로 옮기고 `screens.tsx` 에서 다시 export, 속성 같음) 사용처는 `screens.tsx`·`ReportScreen.test.tsx` 뿐이다(5 이하) | 판별자 1: `submit` 이 날짜·종류를 null 로 보내고 결과 없을 때 `replace('/')` 대신 다른 경로로 가고 처음 달을 늘 첫 달로 고정 → `ReportScreen.test.tsx`·`MemoryPlannerApp.test.tsx` 4개 red(29개 중), 원복 뒤 green<br>판별자 2: 다음 달 버튼 `disabled={false}`·계산 기간 끝 뒤 날짜도 버튼 → `ReportScreen.test.tsx` 3개 red(14개 중), 원복 뒤 green | 테스트: src/ui/ReportScreen.test.tsx ← V3·V1 — 케이스 8개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 2<br>테스트: src/ui/MemoryPlannerApp.test.tsx ← 판정 요약 (3) — 케이스 1개 / 화면 동작 1 (머리글 누름 시험은 `/about` 에서 열도록 고침, `/report` 를 화면 표에서 뺌)<br>기존 ReportScreen 시험 5개는 가짜 API 가 `ReportPayload` 를 쌓도록 기대값만 객체로 바꿈<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: ReportCalendar.tsx 「계산 기간이 없는 결과는 … 둔다」(판단하지 않는 결과를 주어로 세움) → 「계산 기간이 없으면 … 그린다」, ReportScreen.test.tsx 「… 결과를 만든다」(자료를 주어로 세움) → 「학사일정이 아직 공개되지 않은 학교다」. 나머지 직역·의인화·자리 0건 |
| 3 | V3 충족 · unit src/ui/ReportScreen.test.tsx(Tab 진입 초점, 화살표가 계산 기간 밖으로 안 감, Enter·Space 로 고름, 두 달 기간에서 화살표가 달을 넘김) `--only` green 22개, 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6`<br>V2 충족 · static 전체 래퍼의 typecheck·lint 오류 0건(이펙트는 초점만 옮기고 상태를 바꾸지 않는다)<br>V1 이 batch 매핑 아님(batch 2·4). 참고 실행: r3/scheduleClassifier·r3/reportStates `GATE_PARTIAL_RESULT=green files=2`, r3/reportScreen 은 TC-009·010·011 green·TC-012 red(batch 4 몫)<br>V4 이 batch 매핑 아님. 참고 실행: r2 회귀 10개 파일 `GATE_PARTIAL_RESULT=green files=10`<br>V5 이 batch 매핑 아님(batch 4). 참고: 코드 경로는 모두 `apps/holiday-planner-web/src/` 아래(루트 analysis_options.yaml 은 flutter 도구 변경)<br>batch 분할 메모: `focusCalendarEntry` 와 선택 속성 `containerRef`(A8·판정 요약 (1))는 정의 파일 `ReportCalendar.tsx` 가 batch 4 파일 목록에 없어 이 batch 에서 더했다. batch 4 는 `screens.tsx` 에서 import 만 한다 | 판정 불가: `graphify explain` 이 `ReportCalendar`·대조군 `ResultScreen` 모두 "No node matching" 이다(웹 TS 노드 없음). Grep 으로 셌다. `ReportCalendar`(선택 속성 `containerRef` 추가, 기존 호출 그대로 컴파일) 사용처는 `screens.tsx`(호출 1·재export 1)와 `ReportScreen.test.tsx` 이다. 새 export `focusCalendarEntry` 호출은 시험 밖 0곳(batch 4 가 `screens.tsx` 에서 부른다). 모두 5 이하 | 판별자 1: 모든 날짜 버튼 `tabIndex=0`·`focusCalendarEntry` 의 달력 요소 대체 초점 제거 → `ReportScreen.test.tsx` 4개 red(22개 중), 원복 뒤 green<br>판별자 2: 화살표의 계산 기간 경계 검사 제거·달 넘김 뒤 이펙트의 초점 주기 제거 → 2개 red(22개 중, 첫날 왼쪽 경계와 두 달 넘김), 원복 뒤 green | 테스트: src/ui/ReportScreen.test.tsx ← V3 — 케이스 6개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 3<br>테스트: src/ui/ReportScreen.test.tsx ← V1(TC-012 의 초점이 달력으로 감, batch 4 가 부름) — 케이스 2개 / null 빈값 1·화면 동작 1<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응. 4절 계획 6개에 `focusCalendarEntry` 두 갈래(들어올 날 있음·계산 기간 없음) 2개를 더했다. 정의를 이 batch 로 옮겨서다<br>주석 문체: ReportCalendar.tsx 「Tab 이 멈추는 날」(Tab 을 주어로 세움) → 「Tab 으로 갈 수 있는 날」, ReportScreen.test.tsx 「첫 Tab 은 다음 달 버튼에 간다」 → 「첫 Tab 으로는 다음 달 버튼에 초점이 간다」. 나머지 직역·의인화·자리 0건 |
| 4 | V1 충족 · widget `--only` r3/scheduleClassifier·r3/reportScreen·r3/reportStates 세 파일과 src/ui/ReportScreen.test.tsx `GATE_PARTIAL_RESULT=green files=4`(TC-001·002·009·010·011·012·023·024·025 모두 green)<br>V2 충족 · static 전체 래퍼의 typecheck·lint 오류 0건<br>V3 충족 · unit 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6`(acceptance 제외 unit 층 green)<br>V4 충족 · widget r2 회귀 인수 시험 10개 파일(test/acceptance 아래 r3 를 뺀 전부) `--only` 로 `GATE_PARTIAL_RESULT=green files=10`<br>V5 충족 · static `git diff --name-only origin/epic/toy-venture-go-r3` 의 경로가 `apps/holiday-planner-web/src/` 아래 다섯 파일이다. 예외: 구현 문서 `.planning/epics/toy-venture-go-r3/impl/TASK-4.md`, 루트 `analysis_options.yaml`(flutter 도구가 만든 변경) | skip: 이 batch 는 `ReportScreen` 안쪽(상태·`submit`·`pick`)만 바꿨고 export 심볼의 이름·시그니처·속성은 그대로다. 새로 부르는 `validateReport`·`focusCalendarEntry` 는 이미 있는 export 를 import 만 했다 | 판별자 1: `submit` 의 `date_missing` 갈래를 끔 → `ReportScreen.test.tsx` 4개(이번에 쓴 날짜 없음·다른 사유로 바꿈·날짜 고름·계산 기간 없음)와 인수 TC-012 가 red, 원복 뒤 green<br>판별자 2: 사유·날짜가 모두 없을 때도 날짜 안내를 켬, 계산 기간이 없으면 날짜 검사를 건너뜀, 사유 바꿈·날짜 고름에서 안내를 지우지 않음 → `ReportScreen.test.tsx` 4개 red(27개 중), 원복 뒤 green | 테스트: src/ui/ReportScreen.test.tsx ← V1(TC-012 날짜 누락 검사와 초점) — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 2<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 1개 나눔 — 4절 계획의 「다른 사유로 바꾸거나 날짜를 고르면 안내가 사라진다」 는 동작이 둘이라 「다른 사유로 바꾸면」·「날짜를 고르면」 두 시험으로 나눴다(각각 판별자 2 의 다른 줄이 문다)<br>주석 문체: screens.tsx 「… 하나라, 다른 사유로 바꾸면 …」(연결어미 뒤 쉼표) → 「… 하나뿐이다. 그래서 다른 사유로 바꾸면 날짜 안내를 지운다.」. 나머지 직역·의인화·자리 0건 |
| 4(리뷰 후속) | V1 충족 · widget `--only` r3/reportScreen·r3/reportStates·r3/scheduleClassifier `GATE_PARTIAL_RESULT=green files=3`(TC-024 실패 뒤 사유·날짜 유지와 다시 시도 같은 인자 포함)<br>V2 충족 · static 전체 래퍼의 typecheck·lint 오류 0건<br>V3 충족 · unit src/ui/ReportScreen.test.tsx `--only` green(29개), 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=281`<br>V4 충족 · widget r2 회귀 인수 시험 10개 파일 `--only` 로 `GATE_PARTIAL_RESULT=green files=10`(다시 시도를 지나는 requestStates 포함)<br>V5 충족 · static `git diff --stat` 의 코드 경로는 `apps/holiday-planner-web/src/ui/` 아래 셋(screens.tsx·ReportCalendar.tsx·ReportScreen.test.tsx). 예외: 이 구현 문서, 루트 `analysis_options.yaml`(flutter 도구가 만든 변경) | skip: export 심볼의 이름·시그니처·속성은 그대로다. `ReportScreen` 안 「다시 시도」 onClick 을 `submit` 으로 바꾸고 `ReportCalendar` 안쪽 빈 달력 조건만 넓혔다 | 판별자 1: 「다시 시도」 onClick 을 옛 코드(`if (reason !== null) void send({ reason, wrongDate, dateKind })`)로 되돌림 → 새 시험 「날짜 없이 보낸 신고가 실패한 뒤 …」 red(`sent` 에 날짜 없는 `wrong_schedule` 이 둘째로 실림)<br>판별자 2: 빈 달력 조건을 `period === null` 로 되돌림 → 새 시험 「계산 기간의 끝이 시작보다 앞이면 …」 red(`months[monthIndex]` 구조분해 TypeError). 두 판별자를 함께 넣은 회차에서 29개 중 2개 red, 원복 뒤 green | 테스트: src/ui/ReportScreen.test.tsx ← V1(TC-012 날짜 누락 검사가 다시 시도에도 걸림) — 케이스 1개 / 판정 순서 1<br>테스트: src/ui/ReportScreen.test.tsx ← V3(달력이 계산 기간 경계에서 깨지지 않음) — 케이스 1개 / null 빈값 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(「날짜 없이 보낸 신고가 실패한 뒤 학사일정이 틀렸어요로 바꿔 다시 시도를 누르면 요청 없이 날짜 안내가 보이고 초점이 달력으로 간다」, 「계산 기간의 끝이 시작보다 앞이면 날짜 버튼 없는 빈 달력을 그린다」)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: ReportCalendar.tsx 「계산 기간이 없거나 그 안에 든 달이 없으면 고를 날이 없으니 날짜 칸 없이 달력 요소만 그린다.」(기존 주석에 조건만 더함) 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md` 와 `~/.ai-config/references/ui-quality.md`. decided-by: ADR-0007 2절 부연 9·10·12 와 UXDR-0003 과 UXDR-0005 부연 4.
- 날짜 버튼에는 Key 를 달지 않는다. 시험은 접근 이름 「2027년 5월 4일」 로 찾는다(UXDR-0005 부연 4).
- 시험 자료 A·B 와 `openReport` 값 원문은 `context/TASK-0d.md` 1절이다.
- `r3/events.test.tsx`·`r3/consentAnalytics.test.tsx` 의 `schedule_report_submit` 단언은 TASK-5 가 끝나기까지 red 가 정상이다.
- 프로젝트 DESIGN.md 하위 절(brief 5.9)이 있어 화면 batch 는 「Do's and Don'ts」(카드·그림자·이모지 금지)도 따른다.
- 착수 지점: 24b0c18
