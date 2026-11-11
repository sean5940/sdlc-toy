<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: toy-venture-go
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0004 공개 API 인터페이스 스텁

## 1. 목적

ADR-0004 6절의 공개 API 를 스텁으로 먼저 세운다. 시그니처는 그대로 두고 몸통은 타입 기본값만 돌려준다. QA 가 이 스텁만 보고 인수 테스트(TASK-0b)를 쓰고, 구현 task 가 같은 시그니처를 채운다.

- 연결되는 brief 능력: 승인된 S3 설계(ADR-0004·UXDR-0002)의 인터페이스 계약
- 끝나면: 인수 테스트가 이 스텁 대상으로 컴파일되고 assertion 으로만 실패할 수 있다

## 2. 범위

- 영향 모듈(추정): `context/TASK-0a.md` 2절의 Dart 파일 전부다.
  - `lib/holiday_planner/{core,api,storage,analytics,ui,server}/` 아래 파일
  - `lib/main_holiday_planner.dart`
  - `bin/holiday_planner_server.dart`, `bin/purge_preregistrations.dart`
  - `pubspec.yaml`
- 스텁 규칙:
  - 클래스·함수·상수·enum 이름과 매개변수는 6절 그대로다.
  - 반환값은 타입 기본값이다. 예: `null`, 빈 컬렉션, `0`, `''`, `false`.
  - `Future` 는 그 기본값으로 완료한다.
  - 값 타입(`CalendarDate`·`School`·`PlannerCalendar`·`ClosureOverrides`·`BreakPlan`·`BreakHint`·`NeisSchedule`)은 생성자와 필드만 둔다.
  - `Handler` 는 빈 본문의 501 응답을 돌려준다.
  - 위젯은 `build` 에서 `const SizedBox()` 나 빈 `Scaffold` 를 돌려준다. `HolidayPlannerApp` 은 `MaterialApp(home: PlannerHomePage(...))` 꼴만 둔다.
- `ux_keys.dart`:
  - brief 5절 「UX 요지」 01~04 표의 Key 43개를 상수로 모두 둔다. 값은 `uxkey:` 를 뗀 코드 Key 다.
  - 상수는 계약이라 스텁도 실제 값을 둔다. `uxKeyValue` 만 `''` 을 돌려주는 스텁이다.
- 분석 어댑터: `ga4_planner_analytics.dart` 의 조건부 export 와 `_stub.dart`·`_web.dart` 두 파일을 둔다. 웹 파일도 VM 과 웹 양쪽에서 컴파일만 되면 된다.
- 의존 패키지: `pubspec.yaml` 에 `http`, `shared_preferences`, `shelf`, `shelf_router`, `googleapis`, `googleapis_auth`, `web` 을 더하고 `pubspec.lock` 을 갱신한다(ADR-0004 2절 부연 16).
- 명시적 제외(non-goals): 동작 구현, 테스트 작성, 정적 웹 파일(`web_holiday_planner/`)·`firebase.json`·`Dockerfile`·빌드 스크립트.
- 건드리면 회귀 나는 것:
  - `lib/main.dart` 와 `test/widget_test.dart`
  - 공용 `web/index.html`(toy-lite-forced 에픽이 쓴다)

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 새 의존 패키지 일곱(위 2절). 무인 워커의 `deny_examples` 에 「pubspec.yaml 의존성 편집」이 있다. 워커가 막히면 사람이 `flutter pub add` 를 대신 돌린다(INDEX N절).

## 4. 검증 기준

- [ ] V1: `context/TASK-0a.md` 2절의 파일 경로와 공개 이름이 모두 있다. `flutter analyze` 가 오류·경고 0건이다(CIC-0001 과 같은 명령, static 층).
- [ ] V2: `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green 이다. 기존 `test/widget_test.dart` 가 그대로 통과한다(CIC-0002 와 같은 명령, unit 층).
- [ ] V3: `ux_keys.dart` 에 Key 상수가 정확히 43개 있다. 각 값은 brief 5절 표의 UXKEY 에서 `uxkey:` 를 뗀 문자열이다. `grep -c "^const Key " lib/holiday_planner/ui/ux_keys.dart` 가 43 이다.
- [ ] V4: 스텁 몸통이 동작을 구현하지 않는다. 예를 들어 `planBreak(...)` 는 null, `parseLeaveDays('2')` 는 null, `validateSignup(...)` 은 null 을 돌려준다. 그래서 TASK-0b 의 인수 테스트가 assertion 으로 red 가 될 수 있다.
- [ ] V5: `flutter build web -t lib/main_holiday_planner.dart` 가 컴파일 오류 없이 끝난다. 조건부 export 의 웹 파일이 컴파일된다는 확인이다.

## N. Notes

- Key 상수 이름 규칙: `ux.toy_venture_go.02.break_range` → `toyVentureGo02BreakRange`. 계약 5절 Dart 식별자 규칙과 `ux_key_check.py` 의 `dart_identifier` 를 따른다.
