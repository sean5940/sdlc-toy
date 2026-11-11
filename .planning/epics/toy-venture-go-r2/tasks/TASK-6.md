<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-6
deps: [TASK-0m, TASK-5]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r2-005, REQ-toy-venture-go-r2-006, REQ-toy-venture-go-r2-007, REQ-toy-venture-go-r2-015, REQ-toy-venture-go-r2-016, UX-toy-venture-go-r2-02, UX-toy-venture-go-r2-04]
tested-by: [TC-toy-venture-go-r2-006, TC-toy-venture-go-r2-007, TC-toy-venture-go-r2-008, TC-toy-venture-go-r2-009, TC-toy-venture-go-r2-010, TC-toy-venture-go-r2-011, TC-toy-venture-go-r2-012, TC-toy-venture-go-r2-013, TC-toy-venture-go-r2-028, TC-toy-venture-go-r2-031, TC-toy-venture-go-r2-034]
decided-by: [ADR-0005, UXDR-0003]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-6: 결과 화면과 학사일정 오류 신고 화면 (UX-toy-venture-go-r2-02·04)

## 1. 목적

계산 결과 한 장(`/result`)과 오류 신고 화면(`/report`)을 만든다. 결과 화면의 주 요소는 날짜 칸 띠다(UXDR-0003 부연 1).

- 연결되는 brief 능력: brief 5.2·5.4 원문, UXDR-0003 부연 1·4·5, REQ-toy-venture-go-r2-005·006·007·015(`plan_calculated`·`schedule_report_click`)·016
- 끝나면: 계산 뒤 결과 화면이 구간·연차 날짜·쓴 일수·미공개 표시·빈 결과를 보이고, 신고 화면이 사유 하나를 받아 한 번 보낸다

## 2. 범위

- 영향 파일(추정): `src/ui/screens.tsx` 의 `ResultScreen`·`ReportScreen`, `app/result/page.tsx`·`app/report/page.tsx` 본문.
- 규칙(brief 5.2·5.4 원문, `context/TASK-0a.md` 1절 부연 6·9·13):
  - 문구 꼴: `break_range` 「<시작> ~ <끝>, <N>일」, `leave_dates` 날짜를 「, 」 로(0일이면 날짜 없이 「연차 없이 쉬는 구간이에요」), `leave_used` 「연차 <N>일 사용」, `unpublished_note` 「<scheduleEnd 다음 날> 이후 학사일정 미공개」.
  - 날짜 칸 띠: 칸마다 요일·숫자·종류 글자(`dayKind` → 「주말」「휴업」「공휴일」「수업」, 연차 날은 「연차」). 색만으로 구분하지 않는다. 긴 구간은 띠 안 가로 스크롤 상자이고 페이지 넘침이 아니다.
  - `plan === null` 이면 구간·띠·연차 줄 대신 `result_empty`, 공지 안내·신고 링크·알림 칸은 남긴다.
  - 결과 없이 `/result` 에 오면 `navigator.replace('/')`.
  - `plan_calculated` 는 `PlanResult.id` 하나에 한 번(신고 화면에서 돌아와도 다시 보내지 않는다), 매개변수 `region_code`(officeCode)·`school_level`·`leave_days`·`max_streak_days`(`plan?.days ?? 0`). 학교 코드·이름을 싣지 않는다.
  - 신고 링크: `schedule_report_click` 뒤 `/report` 로 push. 신고 화면은 사유 라디오 셋(줄 전체 눌림, 높이 48), 「신고 보내기」 는 늘 누를 수 있고 사유가 없으면 요청 없이 「사유를 하나 골라 주세요」 와 첫 사유로 초점. 고르면 `submitReport(reason)` 한 번, 요청 중 「보내는 중」·`disabled`, 성공하면 「신고가 접수됐어요」 와 「결과로 돌아가기」, 실패·끊김은 버튼 위 안내와 「다시 시도」(고른 사유 유지).
  - 결과 화면의 알림 칸 자리(제목 `02.alert_title`·「가격 보기」 `02.pricing_open_button`)는 이 task 가 두고 펼침 본문은 TASK-7 이다.
  - 주소 `/result`·`/report` 에 학교를 싣지 않는다.
- 명시적 제외(non-goals): 알림 가격 안내 펼침(TASK-7), 신고 서버 경로(서버 수정은 범위 밖).
- 건드리면 회귀 나는 것: `SchoolSearchScreen` 과 그 TC(TASK-5).

## 3. 의존성

- 선행 task: TASK-0m, TASK-5(같은 `screens.tsx`, `openResult` 가 첫 화면에서 계산한다)
- 외부 자원·결정: 신고 접수 경로(INDEX N절 열린 점 4)

## 4. 검증 기준

- [ ] V1: 인수 테스트 TC-toy-venture-go-r2-006~013(widget, CIC-0009)이 green 이다. TASK-1 에서 deferred 였던 006·007·008·010·011 의 화면 단언이 여기서 지난다.
- [ ] V2: TC-toy-venture-go-r2-028(observes EVT-toy-venture-go-r2-02)이 green 이다(`plan_calculated` 한 번, 매개변수, `pageLocation` `https://test.local/result`). TC-toy-venture-go-r2-034 가 green 이다(선택 바꾸기 뒤 계산에서 전송 0).
- [ ] V3: TC-toy-venture-go-r2-031 (다)(신고 「보내는 중」·`disabled`·호출 1회)가 지난다. 사전 등록·안내 페이지 단언은 TASK-7·8 까지 red 로 남는다(deferred).
- [ ] V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. 로컬 게이트(CIC-0006·0007·0008)가 green 이다.
- [ ] V5: 375 폭에서 9칸을 넘는 띠(방학 예: `schoolClosures` 에 평일 열흘)를 그려도 `document.documentElement.scrollWidth` 가 375 이하이고 띠 상자 안에서만 가로 스크롤된다. 단위 시험이나 PR 설명의 측정 기록으로 남긴다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
