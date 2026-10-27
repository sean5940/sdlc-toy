<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-27
last-reviewed: 2026-10-27
status: todo
epic-key: toy-lite-forced
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
authors: [TC-toy-lite-forced-001, TC-toy-lite-forced-002, TC-toy-lite-forced-003, TC-toy-lite-forced-004, TC-toy-lite-forced-005, TC-toy-lite-forced-006, TC-toy-lite-forced-007, TC-toy-lite-forced-008]
decided-by: [ADR-0003]
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
  - .planning/epics/toy-lite-forced/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 휴관일 달력 공개 API 스텁과 인수 테스트

## 1. 목적

lite 경로(ADR-0028)라 TASK-0b 가 없고 이 task 가 ADR-0003 6절 시그니처 스텁과 테스트 계획 TC 8개의 인수 테스트를 함께 쓴다. 구현 task 는 이 스텁 자리를 채워 인수 테스트를 green 으로 만든다.

- 연결되는 brief 능력 (Capability): S2 PRD-toy-lite-forced 의 AC-toy-lite-forced-001~008 전부(인수 테스트), S3 ADR-0003 6절(스텁).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 가 고정된 공개 API 와 red 인수 테스트를 기준으로 구현한다. 사용자 기능은 아직 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `lib/closure_calendar/` 아래 파일 10개(`library.dart`·`holidays.dart`·`closure_dates.dart`·`analytics.dart`·`ga4_analytics.dart`·`ga4_analytics_stub.dart`·`ga4_analytics_web.dart`·`calendar_keys.dart`·`closure_calendar_page.dart`·`closure_calendar_app.dart`)와 `lib/main_closure_calendar.dart`.
  - `pubspec.yaml` 의 dependencies 에 `url_launcher` 한 줄(`flutter pub add url_launcher`).
  - `test/acceptance/toy_lite_forced/` 아래 인수 테스트 파일.
- 스텁이 돌려주는 값(ADR 6절 시그니처 그대로, 동작은 타입 기본값):
  - 계약 상수는 ADR 값 그대로 둔다: 이벤트 이름 상수 셋, `calendar_keys.dart` 의 Key 함수 셋과 Key 상수 넷, `bundledHolidayYears = {2026, 2027}`, `geumcheonLibraries` 4곳 표(id·listLabel·calendarLabel·officialUrl·rule. 값은 context/TASK-0a.md 2절).
  - `bundledHolidayIsoDates` 는 빈 집합이다(값은 TASK-1 이 출처로 채운다).
  - `closureDaysInMonth` 는 빈 집합을 돌려준다.
  - `ClosureCalendarPage` 의 State `build` 는 빈 `Scaffold` 를 돌려준다. `ClosureCalendarApp` 은 ADR 대로 `MaterialApp(title: …, home: ClosureCalendarPage(…))` 다.
  - `NoopClosureAnalytics.logEvent` 는 아무것도 하지 않는다. `createGa4Analytics()` 는 stub·web 두 파일 모두 `const NoopClosureAnalytics()` 를 돌려준다(web 의 gtag 호출은 TASK-2).
  - `main_closure_calendar.dart` 의 `main()` 은 ADR 대로 `runApp(ClosureCalendarApp(analytics: createGa4Analytics()))` 다.
- 명시적 제외 (non-goals): 휴관 계산·화면·이벤트 동작 구현, `web/` 디렉토리, CI workflow(TASK-0c), `dart_test.yaml`(QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `lib/main.dart`(카운터 앱)와 `test/widget_test.dart`, `ultra.config.json` 의 `gates`.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: pub.dev 의 `url_launcher`(판은 이 task 가 `flutter pub add` 로 정한다). ADR-0003 6절 시그니처와 테스트 계획 2절(사본은 context/TASK-0a.md).

## 4. 검증 기준

- [ ] V1: context/TASK-0a.md 1절의 ADR-0003 6절 시그니처가 같은 파일 경로·이름·매개변수로 모두 있고 2절 스텁 값 규칙을 따른다. `flutter analyze` 출력이 `No issues found!` 다.
- [ ] V2: `pubspec.yaml` dependencies 에 `url_launcher` 가 있고 `flutter pub get` 이 오류 없이 끝난다. 다른 의존성은 바뀌지 않는다(`git diff pubspec.yaml` 이 `url_launcher` 줄만 더한다).
- [ ] V3: `test/acceptance/toy_lite_forced/` 아래 모든 시험 파일 머리에 `@Tags(['acceptance'])` 와 `library;` 가 있고 테스트 이름이 TC-ID 로 시작한다. TC-toy-lite-forced-001~008 마다 테스트가 하나 이상이고 TC-toy-lite-forced-008 은 (가) 예외를 던지는 가짜·(나) `createGa4Analytics()` 두 테스트, TC-toy-lite-forced-005 는 오라클 자체 확인(`FilledButton` 을 넣은 `ExpansionTile` 에 버튼 matcher 가 `findsOneWidget`)을 함께 둔다. 관측 내용은 context/TASK-0a.md 3절의 TC 문장을 그대로 옮긴다.
- [ ] V4: red-first. `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced` 가 컴파일 오류 없이 돌고 TC-toy-lite-forced-001~008 마다 실패 테스트가 하나 이상이며 실패는 모두 `expect` assertion 실패다(위젯을 탭하기 전에 `expect(find.byKey(…), findsOneWidget)` 로 먼저 단언해 "finder found zero widgets" 탭 오류로 끝나지 않게 한다). 승인된 테스트 계획에 `baseline: green` TC 가 없으므로 green 으로 허용하는 TC 는 없다(TC-005 오라클 자체 확인 테스트만 green 이다).
- [ ] V5: 인수 테스트를 CI 필수 체크와 로컬 게이트에서 빼는 명령이 유지된다. 로컬 게이트 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(ADR-0003 7절 CIC-0002 명령, `ultra.config.json` 의 `gates[1]` 과 글자까지 같다)이 이 task 뒤 green 이고 인수 테스트를 하나도 돌리지 않는다(보고 JSON 에 `TC-toy-lite-forced-` 로 시작하는 테스트가 0개). `ultra.config.json` 은 바뀌지 않는다.
- [ ] V6: `lib/main.dart` 와 `test/widget_test.dart` 의 diff 가 비어 있고 카운터 시험이 V5 게이트에서 green 이다.

## N. Notes

- `ultra.config.json` 의 `deny_examples` 에 「pubspec.yaml 의존성 편집」 이 있다. ADR-0003 2절이 새 의존 `url_launcher` 하나를 결정했고 스텁 시그니처(`closure_calendar_page.dart` 의 `package:url_launcher/link.dart`)와 인수 테스트(TC-004 의 `Link`)가 그것을 import 하므로 이 task 가 그 한 줄만 더한다. 워커가 `flutter pub add url_launcher`(allowlist `Bash(flutter pub:*)`)로 더한다.
- `dart_test.yaml` 이 저장소에 없다. 선언하지 않은 태그는 `flutter test` 가 경고만 내고 `--tags`·`--exclude-tags` 는 그대로 동작한다. 선언 파일은 QA 소유이고 이 에픽에 QA task 가 없어 INDEX N절 열린 점으로 남긴다.
