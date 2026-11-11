<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: toy-venture-go
task-id: TASK-6
deps: [TASK-0m, TASK-5]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-005, REQ-toy-venture-go-006, REQ-toy-venture-go-007, REQ-toy-venture-go-008, UX-toy-venture-go-02, UX-toy-venture-go-04]
tested-by: [TC-toy-venture-go-005, TC-toy-venture-go-006, TC-toy-venture-go-007, TC-toy-venture-go-008, TC-toy-venture-go-009, TC-toy-venture-go-010, TC-toy-venture-go-011, TC-toy-venture-go-012, TC-toy-venture-go-013, TC-toy-venture-go-014, TC-toy-venture-go-015, TC-toy-venture-go-016, TC-toy-venture-go-024]
decided-by: [ADR-0004, UXDR-0002]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-6: 결과 화면·휴업일 보정·오류 신고 대화 상자 (UX-toy-venture-go-02·04)

## 1. 목적

계산 결과를 화면 한 장으로 보여 준다. 화면이 하는 일은 다음 셋이다.

- 학교 휴업일 보정을 브라우저 안에서 바로 다시 계산한다.
- 학교 공지 확인 안내를 보인다.
- 오류 신고 대화 상자를 연다.

이 task 의 대응:

- 연결되는 brief 능력:
  - REQ-toy-venture-go-005(결과 화면)
  - REQ-toy-venture-go-006(학사일정 미공개)
  - REQ-toy-venture-go-007(휴업일 보정)
  - REQ-toy-venture-go-008(공지 안내와 신고)
- 끝나면: AC-006 자료로 계산하면 추천 구간·연차 날짜·쓴 일수가 첫 화면에 보인다. 보정과 신고가 서버 요청 없이 동작한다.

## 2. 범위

- 영향 모듈(추정): `lib/holiday_planner/ui/plan_result_page.dart`, `lib/holiday_planner/ui/report_dialog.dart`.
- 배치: brief 5.2절(UX-02)·5.4절(UX-04)과 5.6절 UXDR-0002 부연 1을 따른다. 위에서부터 차례로 쌓는다.
  1. 「학교·연차 바꾸기」 와 고른 학교 줄
  2. 추천 연휴 카드
  3. 공지 안내·신고 링크
  4. 「학교 휴업일 고치기」
  5. 알림 칸(「학사일정이 바뀌면 알려 드려요」·「가격 보기」)
- 「가격 보기」 는 `AlertSheet` 를 `showModalBottomSheet` 로 연다. 시트 본문은 TASK-7 이다.
- 이벤트:
  - `plan_calculated` 는 매개변수 넷과 함께 화면당 한 번 보낸다. 보정 뒤에는 보내지 않는다.
  - 신고 링크는 `schedule_report_click` 을 보낸다.
- Key 12개(02)와 6개(04)를 달고 `Semantics(identifier:)` 도 함께 단다.
- 명시적 제외(non-goals):
  - 알림 시트 본문(TASK-7)
  - 신고의 서버 전송(UXDR-0002 상류 확인 요청으로 열려 있다)
- 건드리면 회귀 나는 것: TASK-5 의 push·pop 흐름. 「학교·연차 바꾸기」 로 돌아와도 학교와 연차 일수가 남는다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-5
- 외부 자원·결정: `PlanResultPage` 의 6절 생성자에는 `api` 가 없다. 그런데 `AlertSheet` 는 `api` 를 받는다. 이 차이는 N절의 결정대로 푼다.

## 4. 검증 기준

- [ ] V1: TC-toy-venture-go-006·007·008·009·010(widget 층)이 green 이다. BreakRange·LeaveDates·LeaveUsed 문구가 테스트 계획과 같다. 390×844 에서 세 요소의 Rect 가 화면 안에 든다.
- [ ] V2: TC-toy-venture-go-011·012(widget 층)가 green 이다. 「2027-05-05 이후」 와 「학사일정 미공개」 가 보인다. 학사일정이 없으면 `NoScheduleMessage` 만 보이고 카드 셋이 없다.
- [ ] V3: TC-toy-venture-go-013·014(widget 층)가 green 이다. 보정 버튼으로 결과가 9일·3일 구간으로 바뀐다. 그동안 `fetchCalendar` 호출 수가 늘지 않는다. `store.loadOverrides` 에 보정이 남고, 다시 들어와도 같다.
- [ ] V4: TC-toy-venture-go-015·016(widget 층)이 green 이다.
  - 공지 문구와 신고 링크가 보인다.
  - 사유 전 보내기가 `onPressed == null` 이다.
  - 사유를 고르고 보내면 「신고가 접수됐어요」 가 보이고 api 호출이 없다.
- [ ] V5: TC-toy-venture-go-024(widget 층, EVT-toy-venture-go-02)가 green 이다. `plan_calculated` 가 정확히 `{'region_code': 'B10', 'school_level': 'elementary', 'leave_days': 2, 'max_streak_days': 5}` 로 한 번 나가고 보정 뒤에도 한 번이다. TC-toy-venture-go-005(widget 층)의 0·25 결과 화면과 되돌아오기 단언도 green 이다.
- [ ] V6: `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층).

## N. Notes

- `AlertSheet` 에 `api` 를 넘기는 방법을 정한다. `HolidayPlannerApp` 이 `PlannerApi` 를 내부 `InheritedWidget` 으로 내려 주고 결과 화면이 그것을 읽는다. 공개 생성자는 6절 그대로 둔다. 인수 테스트는 늘 `HolidayPlannerApp` 으로 띄우므로 이 길로 관측값이 같다.
