<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: todo
epic-key: toy-venture-go
task-id: TASK-11
deps: [TASK-0m, TASK-1]
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# TASK-11: 날짜 칸 띠 계산 함수 스텁 (DayKind·dayKind·stripDates)

## 1. 목적

S3 재실행이 ADR-0004 6절 `break_planner.dart` 에 더한 공개 API 셋(`DayKind`·`dayKind`·`stripDates`)을 스텁으로 먼저 세운다. QA 가 이 스텁만 보고 TC-toy-venture-go-011·013 의 새 관측을 인수 테스트에 더하고(TASK-12), 구현 task(TASK-14)가 같은 시그니처를 채운다. 첫 S4a 의 TASK-0a 와 같은 역할을 바뀐 부분에만 한다.

- 연결되는 brief 능력: 승인된 S3 재실행 설계(UXDR-0004, ADR-0004 2절 부연 19)의 인터페이스 계약
- 끝나면: 새 관측을 담은 인수 테스트가 컴파일되고 assertion 으로만 실패할 수 있다

## 2. 범위

- 영향 파일(추정): `lib/holiday_planner/core/break_planner.dart` 하나.
- 더하는 것은 `context/TASK-11.md` 2절의 `break_planner.dart` 블록 그대로다.
  - `enum DayKind { weekend, holiday, closure, school }`
  - `DayKind dayKind(CalendarDate date, {required Set<CalendarDate> holidays, required Set<CalendarDate> schoolClosures})`
  - `List<CalendarDate?> stripDates(BreakPlan plan, CalendarDate? scheduleEnd)`
- 스텁 규칙:
  - `stripDates` 는 빈 목록(`const []`)을 돌려준다.
  - `dayKind` 는 enum 이라 타입 기본값이 없다. 늘 `DayKind.school` 을 돌려준다(규칙을 구현하지 않는 고정값).
  - 둘 다 예외를 던지지 않는다.
- 명시적 제외(non-goals):
  - 동작 구현(TASK-14), 테마 파일(TASK-13), 화면 위젯, 테스트 작성(TASK-12).
  - `firebase.json`·빌드 스크립트·`web_holiday_planner/`(맥락 5절).
- 건드리면 회귀 나는 것: 같은 파일의 `planBreak`·`breakHints`·`upcomingClosures`·`BreakPlan`·`BreakHint`. TASK-1 이 구현했고 결과 화면(TASK-6)과 색인 페이지(TASK-3)가 쓴다.

## 3. 의존성

- 선행 task:
  - TASK-0m: 진입 웨이브 머지 게이트(이미 done)
  - TASK-1: `break_planner.dart` 를 만든 task(이미 done)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `lib/holiday_planner/core/break_planner.dart` 에 `DayKind`(값 넷, 순서 weekend·holiday·closure·school)·`dayKind`·`stripDates` 가 `context/TASK-11.md` 2절 시그니처 그대로 있다. `flutter analyze` 가 오류·경고 0건이다(CIC-0001 과 같은 명령, static 층).
- [ ] V2: 스텁이 규칙을 구현하지 않는다. `stripDates(plan, null)` 이 빈 목록이고 `dayKind(CalendarDate(2027, 5, 1), holidays: {}, schoolClosures: {})`(토요일)가 `DayKind.school` 이다. 그래서 TASK-12 의 TC-toy-venture-go-011·013 이 assertion 으로 red 가 될 수 있다.
- [ ] V3: `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green 이다(CIC-0002 와 같은 명령, unit 층). 기존 단위 시험이 그대로 지난다.
- [ ] V4: 이 task 브랜치에서 CIC-0005 명령(`flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`)의 결과가 epic root 끝과 같다. 계산 함수 셋(`planBreak`·`breakHints`·`upcomingClosures`)을 건드리지 않았다는 확인이다(widget·integration 층).

## N. Notes

- 첫 S4a 의 기본 task(TASK-0a·0b·0c·0d·0m)는 모두 done 이고 TASK-0m 본문(deps)은 박제라 새 진입 task 를 그 게이트 뒤에 넣을 수 없다. 그래서 이번 재계획의 스텁·인수 테스트 보강은 번호 task(TASK-11·12)로 두고 deps 사슬로 순서를 지킨다(INDEX N절).
