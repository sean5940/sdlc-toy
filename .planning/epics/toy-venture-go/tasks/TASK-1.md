<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: toy-venture-go
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-004, REQ-toy-venture-go-006]
tested-by: [TC-toy-venture-go-006, TC-toy-venture-go-007, TC-toy-venture-go-008, TC-toy-venture-go-009, TC-toy-venture-go-011, TC-toy-venture-go-012, TC-toy-venture-go-014]
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 날짜·학교 값 타입과 연휴 계산 규칙 (순수 Dart)

## 1. 목적

브라우저(결과 화면)와 서버(색인 페이지)가 함께 쓰는 계산 규칙을 순수 Dart 한 곳에 구현한다(ADR-0004 2절 부연 3·4).

- 연결되는 brief 능력: REQ-toy-venture-go-004(가족이 함께 가장 길게 쉬는 구간), REQ-toy-venture-go-006(계산 기간)
- 끝나면: `planBreak`·`breakHints`·`upcomingClosures` 가 AC 자료의 날짜 사례를 맞게 계산한다. 입력 검증 함수도 PRD 규칙대로 판정한다.

## 2. 범위

- 영향 모듈(추정): `lib/holiday_planner/core/` 의 다섯 파일
  - `calendar_date.dart`
  - `school.dart`
  - `planner_calendar.dart`(`PlannerCalendar`·`ClosureOverrides` 의 JSON 왕복 포함)
  - `break_planner.dart`
  - `validation.dart`
- 단위 시험: `test/holiday_planner/core/` 아래에 태그 없는 단위 시험을 더할 수 있다. 이 시험은 CIC-0002 가 돌린다.
- 명시적 제외(non-goals): 화면, 서버, 저장소. 위젯 import 를 하지 않는다.
- 건드리면 회귀 나는 것: TASK-0a 가 정한 공개 이름과 매개변수.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 계산 규칙은 `context/TASK-0a.md` 1절 「계산 규칙(부연 4)」을 따른다.

## 4. 검증 기준

- [ ] V1: 인수 테스트 TC-toy-venture-go-006·007·008·009(widget 층)의 `planBreak` 단언이 모두 통과한다. AC-006 자료로 연차 2·1·0·5일을 넣으면 각각 아래가 나온다.
  - 2일: 05-01~05-05, [05-03, 05-04]
  - 1일: 05-01~05-03, [05-03]
  - 0일: 05-01~05-02, []
  - 5일: 05-01~05-05, leaveUsed 2
  - 위젯 단언은 TASK-6 이 끝나야 green 이다(deferred).
- [ ] V2: TC-toy-venture-go-011(widget 층)의 `planBreak(scheduleEnd: 05-04, ..., leaveDays: 25)` 에서 `end` 가 05-04 이하다. TC-toy-venture-go-012(widget 층)의 `planBreak` 가 `scheduleEnd` null 과 2027-04-30 에서 모두 null 이다.
- [ ] V3: TC-toy-venture-go-014(widget 층)의 `ClosureOverrides().remove(05-04).apply({05-03, 05-04})` 가 {05-03} 이다.
- [ ] V4: 단위 시험으로 아래를 확인한다. CIC-0002 와 같은 명령(`flutter test --exclude-tags acceptance ...`)으로 green 이다(unit 층).
  - `breakHints(AC-006 자료)` 가 `[BreakHint(05-01, 05-05, 5, 2)]` 하나다.
  - `upcomingClosures` 가 평일 휴업일만 오름차순으로 돌려준다.
  - `parseLeaveDays` 가 `'-1'`·`'26'`·`'2.5'`·`''` 에서 null 이다.
  - `validateSignup` 의 세 사례(TC-023 의 값)가 맞다.
- [ ] V5: `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층). `lib/holiday_planner/core/` 가 `package:flutter` 를 import 하지 않는다.

## N. Notes

- `validation.dart` 는 이 task 가 구현한다. 그 함수를 쓰는 화면 TC(005·023)는 TASK-5·7 이 맡는다.
