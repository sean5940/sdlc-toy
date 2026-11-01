<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: todo
epic-key: toy-venture-go
task-id: TASK-12
deps: [TASK-0m, TASK-11]
kind: scaffold
owner_function: qa
risk: low
authors: [TC-toy-venture-go-011, TC-toy-venture-go-013]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
  - .planning/epics/toy-venture-go/context/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# TASK-12: 날짜 칸 띠 관측을 인수 테스트에 더한다 (TC-011·013·038)

## 1. 목적

S3 재실행에서 테스트 계획의 TC 셋에 관측이 더해졌다(`context/TASK-11.md` 4절의 굵은 문장). 이 관측을 기존 인수 테스트에 더한다. TC-011·013 은 TASK-11 스텁 위에서 assertion 으로 실패해야 한다(red-first).

- 연결되는 brief 능력: AC-toy-venture-go-011·013, NFR-toy-venture-go-02 의 자동 검증(날짜 칸 띠)
- 끝나면: CIC-0005 가 날짜 칸 띠의 칸 날짜·종류·막대 문구와 두 줄 띠의 넘침을 시험한다

## 2. 범위

- 영향 파일(추정): `test/acceptance/toy_venture_go/` 아래 셋.
  - `plan_result_test.dart`: TC-toy-venture-go-011 시험에 `stripDates`·`dayKind` 단언을 더한다.
  - `closure_override_test.dart`: TC-toy-venture-go-013 시험에 9일 구간 `stripDates` 열네 칸 단언과 `find.text('함께 쉬는 9일')` 단언을 더한다.
  - `layout_test.dart`: TC-toy-venture-go-038 시험에 (마) 상태(9일 구간, 두 줄 띠)를 더한다.
- 규칙:
  - 새 `testWidgets` 를 만들지 않고 TC-ID 로 시작하는 기존 시험 안에 단언과 상태를 더한다. TC 마다 시험 수가 그대로다.
  - 기존 단언은 지우거나 느슨하게 하지 않는다.
  - 파일 머리의 `@Tags(['acceptance'])` 와 `library;` 를 그대로 둔다.
- TC-toy-venture-go-038 은 이 task 의 `authors` 에 넣지 않는다. 이 TC 의 작성 task 는 TASK-0b 다. 이 task 는 (마) 상태를 더하기만 하고, 그 상태의 green 은 TASK-13·14 의 V 가 본다.
- 명시적 제외(non-goals):
  - `lib/` 수정
  - 다른 TC 의 시험 수정
  - device_manual TC
  - 테마 파일 시험. 테스트 계획이 덮지 않는다(맥락 4절 끝).
- 건드리면 회귀 나는 것: 같은 세 파일의 다른 TC 시험(TC-006~010·012·014)과 `harness.dart`·`fakes.dart` 공용 도우미. 도우미를 바꿔야 하면 다른 TC 의 결과가 그대로인지 함께 본다.

## 3. 의존성

- 선행 task:
  - TASK-0m: 진입 웨이브 머지 게이트(이미 done)
  - TASK-11: `DayKind`·`dayKind`·`stripDates` 스텁. 이것이 없으면 새 단언이 컴파일되지 않는다.
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: 세 시험에 `context/TASK-11.md` 4절의 굵은 관측이 모두 단언으로 있다.
  - TC-011: `stripDates(plan, 2027-05-04)` 가 `[05-01, 05-02, 05-03, 05-04, null, null, null]` 이다. `dayKind` 가 05-01·05-02 에 weekend, 05-03 에 closure, 05-09 에 holiday 다.
  - TC-013: `stripDates(plan, 2027-05-09)` 가 열네 칸이고 앞 아홉 칸이 05-01~05-09, 뒤 다섯 칸이 null 이다. 보정 뒤 `find.text('함께 쉬는 9일')` 이 `findsOneWidget` 이다.
  - TC-038: (마) 상태 뒤 `tester.takeException()` 이 null 이다.
- [ ] V2: red-first. TASK-11 스텁 위에서 CIC-0005 명령(`flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`)을 돌린다.
  - 컴파일 오류가 0건이다.
  - TC-toy-venture-go-011·013 이 assertion(`TestFailure`)으로 실패한다.
  - 승인된 테스트 계획에 `baseline: green` 을 단 TC 가 없어 green 예외는 없다.
- [ ] V3: 시험 수가 그대로다. `grep -c "testWidgets('TC-toy-venture-go-0\(11\|13\|38\) "` 를 세 파일에 돌린 수가 이 task 전과 같다(각 1).
- [ ] V4: 필수 게이트에서 빠지는지 확인한다. `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002·로컬 게이트)이 green 이고 세 파일의 시험이 실행되지 않는다.
- [ ] V5: `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층).

## N. Notes

- TC 본문의 정본은 Product 테스트 계획이다. 바뀐 세 TC 는 `context/TASK-11.md` 4절 사본을 읽고 나머지 TC 는 `context/TASK-0b.md` 를 읽는다.
- TC-038 (마) 상태는 지금 화면(띠 없음)에서도 넘치지 않을 수 있다. 그 상태가 이 task 에서 green 이어도 이 task 의 판정 대상이 아니다. 대신 TASK-14 가 띠를 넣은 뒤 green 인지 본다.
