<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: toy-venture-go
task-id: TASK-0b
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-toy-venture-go-001, TC-toy-venture-go-002, TC-toy-venture-go-003, TC-toy-venture-go-004, TC-toy-venture-go-005, TC-toy-venture-go-006, TC-toy-venture-go-007, TC-toy-venture-go-008, TC-toy-venture-go-009, TC-toy-venture-go-010, TC-toy-venture-go-011, TC-toy-venture-go-012, TC-toy-venture-go-013, TC-toy-venture-go-014, TC-toy-venture-go-015, TC-toy-venture-go-016, TC-toy-venture-go-017, TC-toy-venture-go-018, TC-toy-venture-go-019, TC-toy-venture-go-020, TC-toy-venture-go-021, TC-toy-venture-go-022, TC-toy-venture-go-023, TC-toy-venture-go-024, TC-toy-venture-go-025, TC-toy-venture-go-026, TC-toy-venture-go-027, TC-toy-venture-go-028, TC-toy-venture-go-029, TC-toy-venture-go-030, TC-toy-venture-go-033, TC-toy-venture-go-034, TC-toy-venture-go-035, TC-toy-venture-go-036, TC-toy-venture-go-037, TC-toy-venture-go-038]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0b: 인수 테스트 작성 (자동 TC 36개)

## 1. 목적

승인된 테스트 계획의 자동 TC(oracle widget·integration) 36개를 인수 테스트로 쓴다. 테스트는 TASK-0a 스텁 대상으로 컴파일되고 assertion 으로 실패해야 한다. 이후 구현 task 는 이 테스트를 green 으로 만드는 것으로 끝난다.

- 연결되는 brief 능력: PRD AC-toy-venture-go-001~030·033 과 NFR-toy-venture-go-02·03 의 자동 검증
- 끝나면: CIC-0005 가 이 에픽의 수용 기준을 실행 가능한 시험으로 돌린다

## 2. 범위

- 영향 디렉토리(추정): `test/acceptance/toy_venture_go/` 아래 파일만 쓴다. 파일 이름은 `context/TASK-0b.md` 의 각 TC 「파일」 줄을 따른다. 시험 안의 가짜 구현(`fakeApi`·`recorder`·`fakeNeis`·`fakeHolidays`·`MockClient`)도 같은 디렉토리에 둔다.
- 파일 머리 규칙: 모든 파일 머리에 `@Tags(['acceptance'])` 와 `library;` 를 둔다.
- 테스트 이름 규칙: 테스트 이름 문자열 앞머리에 TC-ID 를 둔다. 예: `'TC-toy-venture-go-006 ...'`.
- 명시적 제외(non-goals):
  - device_manual TC(031·032·101·102·103)는 코드로 쓰지 않는다.
  - `integration_test/` 디렉토리는 쓰지 않는다.
  - `lib/` 는 고치지 않는다.
- 건드리면 회귀 나는 것: `test/widget_test.dart` 와 다른 에픽의 `test/acceptance/` 하위 디렉토리.

## 3. 의존성

- 선행 task:
  - TASK-0a: 스텁 시그니처
  - TASK-0d: `acceptance` 태그를 선언하는 테스트 실행 환경
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: 자동 TC 36개마다 그 TC-ID 로 시작하는 테스트가 하나 이상 있다. 계층은 테스트 계획과 같다.
  - widget(`testWidgets`): TC-toy-venture-go-001~016, 019~025, 027~029, 038
  - integration(`test`, shelf 처리기·`MockClient`): TC-toy-venture-go-017·018·026·030·033~037
  - `grep -rhoE "TC-toy-venture-go-[0-9]{3}" test/acceptance/toy_venture_go | sort -u` 의 결과가 frontmatter `authors` 목록과 같다.
- [ ] V2: red-first. 다음 명령을 TASK-0a 스텁 위에서 돌린다: `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`(CIC-0005 명령). 결과는 다음과 같아야 한다.
  - 컴파일 오류가 0건이다.
  - 36개 TC 가 모두 assertion(`TestFailure`) 으로 실패한다.
  - 승인된 테스트 계획에는 `baseline: green` 을 단 TC 가 없다. 그래서 green 예외는 없다.
- [ ] V3: 스텁 위에서 green 으로 지나는 TC 를 이 task 에서 green 허용으로 풀지 않는다. 그런 TC 가 보이면 테스트 계획을 고칠 상류 결함으로 보고 이 task 를 blocked 로 둔다.
- [ ] V4: 필수 게이트에서 빠지는지 확인한다. `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002·로컬 게이트)이 green 이고, 이 디렉토리의 시험이 실행되지 않는다. 태그를 빠뜨린 파일이 없다는 확인이다.
- [ ] V5: `flutter analyze` 가 오류·경고 0건이다(CIC-0001).
- [ ] V6: 이벤트 TC 가 들어 있다. TC-toy-venture-go-024(EVT-toy-venture-go-02)와 TC-toy-venture-go-025(EVT-toy-venture-go-01·03·04·05·06)가 `analytics_events_test.dart` 에 있다. 웹 venture 의 지표 이벤트를 인수 테스트가 덮는다는 확인이다.

## N. Notes

- TC 본문의 정본은 Product 테스트 계획이고 이 task 는 `context/TASK-0b.md` 사본을 읽는다.
- 같은 TC 의 화면 단언과 서버 단언을 한 파일에 둔다. 예: TC-002 는 화면과 `POST /api/schools/search` 400 을 함께 본다. 앞 task 의 검증에서는 그 TC 가 뒤 task 를 기다리며 red 로 남을 수 있다(deferred).
