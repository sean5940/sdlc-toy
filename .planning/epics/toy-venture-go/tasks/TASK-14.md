<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: todo
epic-key: toy-venture-go
task-id: TASK-14
deps: [TASK-0m, TASK-12, TASK-13]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-005, UX-toy-venture-go-02]
tested-by: [TC-toy-venture-go-006, TC-toy-venture-go-007, TC-toy-venture-go-008, TC-toy-venture-go-009, TC-toy-venture-go-010, TC-toy-venture-go-011, TC-toy-venture-go-012, TC-toy-venture-go-013, TC-toy-venture-go-014, TC-toy-venture-go-024, TC-toy-venture-go-038]
decided-by: [ADR-0004, UXDR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# TASK-14: 결과 화면의 추천 연휴를 날짜 칸 띠로 보인다 (UX-toy-venture-go-02)

## 1. 목적

결과 화면(UX-toy-venture-go-02)의 추천 연휴를 큰 숫자 카드 대신 날짜 칸 띠로 보인다. 띠는 하루 한 칸에 요일·날짜·종류 글자를 달고, 추천 구간 아래에 막대를 건다(UXDR-0004, ADR-0004 2절 부연 19). 띠가 쓰는 두 순수 함수 `dayKind`·`stripDates` 도 구현한다.

- 연결되는 brief 능력: REQ-toy-venture-go-005(결과 화면 한 장에 구간·연차 날짜·쓴 일수), brief 5.2절 default 둘째 불릿과 5.7절 부연 3·4
- 끝나면:
  - AC-006 자료로 계산하면 띠 일곱 칸과 「함께 쉬는 5일」 막대가 보인다.
  - 휴업일 둘을 더한 9일 구간은 두 줄 열네 칸으로 보이고 360 폭에서 넘치지 않는다.

## 2. 범위

- 영향 파일(추정): `lib/holiday_planner/core/break_planner.dart`(`dayKind`·`stripDates` 구현), `lib/holiday_planner/ui/plan_result_page.dart`.
- 함수 규칙(`context/TASK-11.md` 2절):
  - `dayKind`: 공휴일이면 holiday(주말이어도), 아니면 토·일이면 weekend, 아니면 학교 휴업일이면 closure, 아니면 school.
  - `stripDates`: `plan.start` 부터 `ceil(days / 7) * 7` 칸이다. `scheduleEnd` 뒤 날짜 자리는 null 이다.
- 결과 화면 배치(brief 5.2절, UXDR-0004 부연 4). 위에서부터 쌓는다.
  1. 「학교·연차 바꾸기」 링크와 고른 학교·연차 줄(「예시초등학교 · 연차 2일」 꼴)을 한 줄로 모은다.
  2. 추천 연휴 묶음. 차례는 다음과 같다.
     - 제목 「함께 쉬는 가장 긴 연휴」
     - `break_range`
     - 날짜 칸 띠
     - 「연차 쓸 날」 과 `leave_dates`
     - `leave_used`
  3. 공지 안내·신고 링크
  4. 「학교 휴업일 고치기」
  5. 알림 칸
- 띠 그리기(ADR 부연 19):
  - `stripDates` 의 칸을 7칸씩 `Row` 로 쌓는다. 칸은 `Expanded` 로 나누고 가로 스크롤은 쓰지 않는다.
  - 칸에는 요일(`koreanWeekdayLabel`), 날짜 숫자(tabular figures), `dayKind` 글자(주말·휴업·공휴일·수업)를 단다.
  - 아이 휴일 숫자는 holiday 색이다. 연차 날은 칸 아래 「연차」 를 action 색으로 단다.
  - 추천 구간 칸 아래에는 action 막대와 `Text('함께 쉬는 <N>일')` 을 둔다. 구간 밖 칸에는 막대가 없다.
  - null 칸(계산 기간 뒤)은 글자 없는 빈 칸이다.
  - 띠 글자에는 Key 를 달지 않는다.
  - plan 이 null 이면 띠를 그리지 않는다(empty 상태).
- 색은 TASK-13 의 `theme.dart` 상수와 `Theme.of(context)` 만 쓴다.
- 명시적 제외(non-goals):
  - Key·문구 변경(문구 표에 더한 띠 글자만 쓴다)
  - 색인 페이지
  - 보정·신고·알림 시트 동작 변경
  - `firebase.json`·빌드 스크립트·`web_holiday_planner/`(맥락 5절)
- 건드리면 회귀 나는 것:
  - TASK-6 의 보정 다시 계산(서버를 부르지 않음)과 `plan_calculated` 한 번(TC-024)
  - TC-010 의 390×844 첫 화면 안 세 요소
  - 「학교·연차 바꾸기」 pop 뒤 학교·연차 일수 유지(TC-005)
  - 색인 페이지가 쓰는 `breakHints`

## 3. 의존성

- 선행 task:
  - TASK-0m: 진입 웨이브 머지 게이트(이미 done)
  - TASK-12: 띠 관측을 담은 인수 테스트(TC-011·013·038)
  - TASK-13: `theme.dart` 상수와 화면 테마. 같은 `plan_result_page.dart` 를 고친다.
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `test/holiday_planner/` 아래 단위 시험이 두 함수를 본다(CIC-0002, unit 층).
  - `stripDates` 가 맥락 2절 두 예와 같다. 5일 구간은 05-01..05-07 일곱 칸이고 null 이 없다. 9일 구간은 05-01..05-14 열네 칸이고 05-10..05-14 가 null 이다.
  - `dayKind` 가 05-01 에 weekend, 05-03 에 closure, 05-05 에 holiday, 05-06 에 school 이다. 일요일 공휴일 05-09 는 holiday 다.
- [ ] V2: TC-toy-venture-go-011·013(widget 층)이 CIC-0005 명령(`flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`)으로 green 이다. TASK-12 가 더한 띠 단언과 「함께 쉬는 9일」 단언을 포함한다.
- [ ] V3: TC-toy-venture-go-010·038(widget 층)이 green 이다. 390×844 에서 `break_range`·`leave_dates`·`leave_used` 의 Rect 가 화면 안에 든다. 360×800 의 (가)~(마) 다섯 상태 모두 `takeException()` 이 null 이다.
- [ ] V4: 회귀가 없다. TC-toy-venture-go-006·007·008·009·012·014·024(widget 층)가 green 이다. TC-012 의 학사일정 없음 상태에서는 띠를 그리지 않는다. epic root 끝에서 green 이던 다른 TC 가 red 로 바뀌지 않았다.
- [ ] V5: `test/holiday_planner/` 아래 위젯 단위 시험이 AC-006 자료(연차 2)의 띠를 본다(unit 층).
  - `find.text` 기준 「주말」 2개, 「휴업」 2개, 「공휴일」 1개, 「수업」 2개, 「연차」 2개, 「함께 쉬는 5일」 1개가 결과 화면에 있다.
  - 세로 위치가 아래 차례다: 「함께 쉬는 가장 긴 연휴」 < `break_range` < 띠의 첫 요일 글자 < `leave_dates` < `leave_used`.
  - 화면 안에 가로 스크롤(`Axis.horizontal` 인 `Scrollable`)이 없다.
- [ ] V6: 정적 검사(static 층).
  - `python3 ~/.ai-config/scripts/sdlc/ui_lint.py .` 출력에서 `lib/holiday_planner/` 로 시작하는 위반 줄이 0이다.
  - `flutter analyze` 가 오류·경고 0건이다(CIC-0001).

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`. Flutter web 화면이라 `~/.ai-config/stacks/nextjs/*.md` 는 적용하지 않는다.
- ADR-0004 3절 리스크: 360 폭에서 칸(약 46px)의 종류 글자 「공휴일」 이 잘릴 수 있다. 잘리면 글자 크기를 DESIGN.md 의 작은 단계로 내린다. 색만 남기지 않는다(ui-quality 1절 4). 최종 확인은 S5 화면 확인(폭 360)이다.
- 띠 글자는 Key 가 없어 인수 테스트가 문구(`find.text`)와 순수 함수로 본다(맥락 1절, `ux/keys.md` N절).
