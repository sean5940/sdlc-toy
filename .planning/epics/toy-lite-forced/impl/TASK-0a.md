<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-27
last-reviewed: 2026-10-27
status: draft
epic-key: toy-lite-forced
task-id: TASK-0a
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
  - .planning/epics/toy-lite-forced/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 휴관일 달력 공개 API 스텁과 인수 테스트

## 판정 요약

- 만드는 것: ADR-0003 6절 시그니처대로 `lib/closure_calendar/` 스텁 10개와 `lib/main_closure_calendar.dart`, `url_launcher` 의존 한 줄, TC-toy-lite-forced-001~008 인수 테스트 4파일. 스텁에서 인수 테스트는 red 다.
- 지금 판정할 것: 없음. task V·brief·ADR 와 다르게 가는 결정은 없다. 스텁 값 규칙(빈 집합·빈 `Scaffold`·`NoopClosureAnalytics`)은 context/TASK-0a.md 2절을 그대로 따른다.
- 남은 위험: (1) 스텁 `build` 가 빈 `Scaffold` 라 모든 TC 가 탭 전 `expect` 에서 떨어져야 한다. 탭 전 단언이 빠지면 "finder found zero widgets" 오류로 끝난다(V4). (2) `dart_test.yaml` 이 없어 `acpt` 태그 미선언 경고가 난다. 동작에는 영향이 없다. (3) 인수 테스트의 TC-005 오라클 자체 확인만 green 이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 구현 근거의 정본은 `.planning/epics/toy-lite-forced/context/TASK-0a.md`(ADR-0003 6절 시그니처, 스텁 값, TC 원문)다. 이 문서는 그 값을 다시 적지 않고 가리킨다.
- A2: 새 화면을 띄우는 task 지만 컨테이너는 ADR 가 `MaterialApp(home: ClosureCalendarPage)` 로 고정했다(라우트·모달·시트 대안 없음). 이 task 는 스텁이라 화면 배치를 정하지 않는다.
- A3: `flutter pub add url_launcher` 로 판이 정해진다. `ultra.config.json` 의 `deny_examples` 에 의존성 편집이 있지만 task N절이 이 한 줄을 허용한다. 다른 의존성이 바뀌면 중단한다.
- A4: 패키지 이름은 `sdlc_toy` 다. 인수 테스트는 `package:sdlc_toy/closure_calendar/...` 로 import 한다.
- A5: 인수 테스트의 `ClosureAnalytics` 가짜(recorder, 예외 던지는 가짜)는 파일마다 안에 둔다. 공용 헬퍼 파일을 만들지 않아 모든 시험 파일 머리 규칙(V3)이 그대로 적용된다.
- A6: `closureDaysInMonth(geumcheonLibraries[0], 2026, 11) == {2, 16}` 단언(TC-002)은 스텁에서 실패해야 한다. 스텁이 빈 집합이라 자연스럽게 red 다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `pubspec.yaml` | 수정 | dependencies 에 `url_launcher` 한 줄(`flutter pub add`) | read |
| `pubspec.lock` | 수정 | `flutter pub add` 가 갱신(손으로 고치지 않는다) | read |
| `lib/closure_calendar/library.dart` | 신규 | `RegularClosureRule`·`NthWeekdayRule`·`LastWeekdayRule`·`Library`·`geumcheonLibraries` 4곳 | read |
| `lib/closure_calendar/holidays.dart` | 신규 | `bundledHolidayYears = {2026, 2027}`, `bundledHolidayIsoDates = <String>{}` | read |
| `lib/closure_calendar/closure_dates.dart` | 신규 | `closureDaysInMonth` 스텁(`<int>{}`) | read |
| `lib/closure_calendar/analytics.dart` | 신규 | 이벤트 이름 상수 셋, `ClosureAnalytics`, `NoopClosureAnalytics` | read |
| `lib/closure_calendar/ga4_analytics.dart` | 신규 | stub/web 조건부 export | read |
| `lib/closure_calendar/ga4_analytics_stub.dart` | 신규 | `createGa4Analytics()` 가 `const NoopClosureAnalytics()` | read |
| `lib/closure_calendar/ga4_analytics_web.dart` | 신규 | 같은 시그니처, 스텁은 `const NoopClosureAnalytics()` | read |
| `lib/closure_calendar/calendar_keys.dart` | 신규 | Key 함수 셋과 Key 상수 넷 | read |
| `lib/closure_calendar/closure_calendar_page.dart` | 신규 | `ClosureCalendarPage` 필드·생성자, State `build` 는 `const Scaffold()` | read |
| `lib/closure_calendar/closure_calendar_app.dart` | 신규 | `MaterialApp(title: '금천구 구립도서관 휴관일 달력', home: ClosureCalendarPage(...))` | read |
| `lib/main_closure_calendar.dart` | 신규 | `runApp(ClosureCalendarApp(analytics: createGa4Analytics()))` | read |
| `test/acceptance/toy_lite_forced/calendar_display_test.dart` | 신규 | TC-001·002·003 | read |
| `test/acceptance/toy_lite_forced/notice_links_test.dart` | 신규 | TC-004 | read |
| `test/acceptance/toy_lite_forced/pricing_panel_test.dart` | 신규 | TC-005(오라클 자체 확인 포함) | read |
| `test/acceptance/toy_lite_forced/analytics_events_test.dart` | 신규 | TC-006·007·008(가)(나) | read |

신규 파일은 실재 검사 대상이 아니다. `pubspec.yaml`·`pubspec.lock` 은 실재를 확인했고 `lib/closure_calendar/`·`test/acceptance/` 는 아직 없다(`lib/main.dart`·`test/widget_test.dart` 만 있음).

**손대지 말 것**: `lib/main.dart`(카운터 앱), `test/widget_test.dart`, `ultra.config.json`(`gates`), `web/`, CI workflow, `dart_test.yaml`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | url_launcher 의존 추가 | `pubspec.yaml`, `pubspec.lock` | `flutter pub get` 오류 없음, `git diff pubspec.yaml` 이 `url_launcher` 줄만 더함 |
| 2 | 데이터·키·분석 계약 스텁 | `library.dart`, `holidays.dart`, `closure_dates.dart`, `analytics.dart`, `calendar_keys.dart` | `flutter analyze` 가 `No issues found!` |
| 3 | GA4 팩토리와 페이지 스텁 | `ga4_analytics.dart`, `ga4_analytics_stub.dart`, `ga4_analytics_web.dart`, `closure_calendar_page.dart` | `flutter analyze` 가 `No issues found!` |
| 4 | 앱 셸과 진입점 스텁 | `closure_calendar_app.dart`, `main_closure_calendar.dart` | `flutter analyze` 가 `No issues found!`, 게이트 래퍼 green |
| 5 | 인수 테스트: 표시·안내 (TC-001~004) | `calendar_display_test.dart`, `notice_links_test.dart` | acceptance 실행이 컴파일 오류 없이 돌고 001~004 가 expect 실패 |
| 6 | 인수 테스트: 가격 칸·이벤트 (TC-005~008) | `pricing_panel_test.dart`, `analytics_events_test.dart` | acceptance 실행에서 005 오라클 자체 확인만 green, 나머지 expect 실패 |

위 batch 모두 신규 파일 위주라 batch 당 200줄 이내를 목표로 한다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작) 중 하나를 새로 쓰거나 고치는 판정은 없다(스텁은 판정을 구현하지 않는다). 인수 테스트는 5·6 batch 에 이미 들어 있다. batch 4 와 5 사이에 스텁 전부가 있어야 5·6 이 컴파일된다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3, 4 | static | `flutter analyze` 가 `No issues found!`. 파일 경로·이름·매개변수는 context/TASK-0a.md 1절과 대조(analyze 는 인수 테스트 import 로도 시그니처를 점검) | context/TASK-0a.md 1절의 ADR-0003 6절 시그니처가 같은 파일 경로·이름·매개변수로 모두 있고 2절 스텁 값 규칙을 따른다. `flutter analyze` 출력이 `No issues found!` 다. |
| V2 | 1 | static | `flutter pub get` 종료 코드 0, `git diff pubspec.yaml` 이 `url_launcher` 줄만 추가 | `pubspec.yaml` dependencies 에 `url_launcher` 가 있고 `flutter pub get` 이 오류 없이 끝난다. 다른 의존성은 바뀌지 않는다(`git diff pubspec.yaml` 이 `url_launcher` 줄만 더한다). |
| V3 | 5, 6 | widget | `test/acceptance/toy_lite_forced/*_test.dart` 4파일: 머리 `@Tags(['acceptance'])` 와 `library;`, 테스트 이름이 `TC-toy-lite-forced-NNN` 으로 시작, 008 은 (가)(나) 두 테스트, 005 는 오라클 자체 확인 포함. 실행 보고 JSON 의 테스트 이름으로 001~008 존재 확인 | `test/acceptance/toy_lite_forced/` 아래 모든 시험 파일 머리에 `@Tags(['acceptance'])` 와 `library;` 가 있고 테스트 이름이 TC-ID 로 시작한다. TC-toy-lite-forced-001~008 마다 테스트가 하나 이상이고 TC-toy-lite-forced-008 은 (가) 예외를 던지는 가짜·(나) `createGa4Analytics()` 두 테스트, TC-toy-lite-forced-005 는 오라클 자체 확인(`FilledButton` 을 넣은 `ExpansionTile` 에 버튼 matcher 가 `findsOneWidget`)을 함께 둔다. 관측 내용은 context/TASK-0a.md 3절의 TC 문장을 그대로 옮긴다. |
| V4 | 5, 6 | widget | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced`. 보고 JSON 으로 001~008 마다 실패 하나 이상, 실패 사유가 모두 expect assertion 인지, 그린은 005 오라클 자체 확인뿐인지 확인 | red-first. `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced` 가 컴파일 오류 없이 돌고 TC-toy-lite-forced-001~008 마다 실패 테스트가 하나 이상이며 실패는 모두 `expect` assertion 실패다(위젯을 탭하기 전에 `expect(find.byKey(…), findsOneWidget)` 로 먼저 단언해 "finder found zero widgets" 탭 오류로 끝나지 않게 한다). 승인된 테스트 계획에 `baseline: green` TC 가 없으므로 green 으로 허용하는 TC 는 없다(TC-005 오라클 자체 확인 테스트만 green 이다). |
| V5 | 4, 6 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-lite-forced` green. 보고 JSON `.dart_tool/ultra-test-report.json` 에 `TC-toy-lite-forced-` 로 시작하는 테스트 0개. `git diff ultra.config.json` 비어 있음 | 인수 테스트를 CI 필수 체크와 로컬 게이트에서 빼는 명령이 유지된다. 로컬 게이트 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(ADR-0003 7절 CIC-0002 명령, `ultra.config.json` 의 `gates[1]` 과 글자까지 같다)이 이 task 뒤 green 이고 인수 테스트를 하나도 돌리지 않는다(보고 JSON 에 `TC-toy-lite-forced-` 로 시작하는 테스트가 0개). `ultra.config.json` 은 바뀌지 않는다. |
| V6 | 4, 6 | widget | `git diff -- lib/main.dart test/widget_test.dart` 가 비어 있음. 기존 `test/widget_test.dart` 카운터 시험이 V5 게이트에서 green | `lib/main.dart` 와 `test/widget_test.dart` 의 diff 가 비어 있고 카운터 시험이 V5 게이트에서 green 이다. |

## 5. 리스크·트레이드오프

- 리스크: 인수 테스트가 탭 전 단언을 빠뜨리면 스텁에서 assertion 대신 탭 오류로 떨어져 V4 가 깨진다. 대응: 모든 `tester.tap(find.byKey(...))` 앞에 같은 key 의 `expect(..., findsOneWidget)` 를 둔다.
- 리스크: TC-005 본 테스트가 스텁(빈 `Scaffold`)에서 "버튼 없음" 단언만으로 green 이 될 수 있다. 대응: 본 테스트는 `pricingPanelKey` 탭 전 `expect(find.byKey(pricingPanelKey), findsOneWidget)` 를 먼저 두어 스텁에서 떨어지게 한다. 오라클 자체 확인은 별도 `testWidgets` 로 둔다.
- 리스크: 조건부 export(`dart.library.js_interop`)의 web 파일이 VM analyze 에서 별도로 점검되지 않는다. 대응: 스텁 값이 stub 과 같아 컴파일 위험이 작다. 실제 gtag 호출은 TASK-2 가 연다.
- 리스크: `deny_examples` 가 의존성 편집을 막는 hook 이 있으면 `flutter pub add` 가 거부된다. 대응: 거부되면 `blocked` 로 오케스트레이터에 올리고 pubspec 을 손으로 고치지 않는다.
- 리스크: 선언 없는 `acceptance` 태그 경고. 대응: 알려진 상태이고 `dart_test.yaml` 은 QA 소유라 이 task 에서 만들지 않는다.
- 트레이드오프: 공용 recorder 헬퍼 대신 파일마다 가짜 클래스를 중복해 둔다(A5). 대신 V3 머리 규칙과 편집 경계가 단순해진다.
- graphify skip 사유: 변경이 신규 파일뿐이고 기존 공용 심볼 수정이 없다(`pubspec.yaml` 외 기존 파일 변경 없음). worktree 에서 graphify hook 이 막기도 한다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다 — 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | | | | |
| 2 | V1 일부 충족 · static gate_verify.sh (flutter analyze ok, 시그니처 5개 파일 context 1절과 대조) | skip: 신규 파일뿐, 기존 공용 심볼 변경 없음 | 안 돌림: 스텁이라 판정 없음 | 테스트: 새 테스트 없음 (스텁, 판정 미구현)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 일부 충족 · static gate_verify.sh (flutter analyze ok). page 의 url_launcher/link.dart import 는 스텁에서 안 쓰여 `// ignore: unused_import` 로 유지 | skip: 신규 파일뿐, 기존 공용 심볼 변경 없음 | 안 돌림: 스텁이라 판정 없음 | 테스트: 새 테스트 없음 (스텁, 판정 미구현)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static gate_verify.sh GATE_VERIFY_RESULT=green (analyze ok, 비인수 테스트 1개 green). V5·V6 의 batch 4 몫: lib/main.dart·test/widget_test.dart 미수정, 게이트 green. V5 보고 JSON 의 TC 접두 0개는 인수 테스트가 아직 없어 자명 | skip: 신규 파일뿐, 기존 공용 심볼 변경 없음 | 안 돌림: 스텁이라 판정 없음 | 테스트: 새 테스트 없음 (스텁, 판정 미구현)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족(batch 5 몫) · widget calendar_display_test.dart, notice_links_test.dart (머리 `@Tags(['acceptance'])`·`library;`, 이름 TC-toy-lite-forced-001~004 시작). V4 충족(batch 5 몫) · 인수 테스트 확인 명령 실행: 컴파일 오류 없음, 001·002(3개)·003·004(2개) 모두 실패이고 사유는 전부 expect assertion(finder 0건 "Expected: exactly one matching candidate", 순수 함수는 Expected Set:[2, 16] Actual Set:[]). 보고 JSON `.dart_tool/ultra-acceptance-toy-lite-forced-report.json` 으로 확인. V5 충족 · gate_verify.sh GATE_VERIFY_RESULT=green | skip: 신규 테스트 파일뿐, 공용 심볼 변경 없음 | 안 돌림: red-first 인수 테스트라 스텁에서 실패하는 것이 정상(구현 task 가 green 으로 바꾼다) | 테스트: test/acceptance/toy_lite_forced/calendar_display_test.dart, notice_links_test.dart ← V3·V4 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 7 (TC-001·002 세 개·003·004 두 개, 002 한 개는 순수 함수 단언)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 충족(batch 6 몫) · widget pricing_panel_test.dart, analytics_events_test.dart (머리 규칙 같음, TC-toy-lite-forced-005~008, 008 은 (가) 예외 던지는 가짜·(나) createGa4Analytics() 두 테스트, 005 는 오라클 자체 확인 포함). V4 충족(batch 6 몫) · 005 본 테스트 둘·006 둘·007·008 둘이 모두 expect assertion 으로 실패(탭 전 key 존재 단언 "Found 0 widgets with key"), 005 오라클 자체 확인 테스트만 success. V5 충족 · gate_verify.sh GATE_VERIFY_RESULT=green(tests_run=1, 카운터 시험만), 보고 JSON ultra-test-report.json 의 TC-toy-lite-forced- 매치 0건 | skip: 신규 테스트 파일뿐, 공용 심볼 변경 없음 | 안 돌림: red-first 인수 테스트라 스텁에서 실패하는 것이 정상 | 테스트: test/acceptance/toy_lite_forced/pricing_panel_test.dart, analytics_events_test.dart ← V3·V4 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 8 (TC-005 세 개(오라클 자체 확인 포함)·006 둘·007·008 둘)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 (red_first_missing 재작업) | V3·V4 다시 확인. 막힌 까닭: red-first 판정이 테스트 leaf 이름의 첫 토큰으로 TC 를 세는데 오라클 자체 확인 테스트 이름이 `TC-toy-lite-forced-005` 로 시작해 TC-005 의 green 테스트로 세였다(판정 `tc_verdict` 가 유지 아닌 green 을 막는다). 고친 것: 오라클 자체 확인을 `group('TC-toy-lite-forced-005', …)` 안으로 옮기고 leaf 이름을 「오라클 자체 확인: …」 로 바꿨다. 전체 이름은 여전히 `TC-toy-lite-forced-005 오라클 자체 확인: …` 으로 TC-ID 로 시작한다(V3). 인수 테스트 명령 재실행: 숨기지 않은 테스트 15개 가운데 실패 14개는 모두 TestFailure(assertion), success 1개는 group 아래 오라클 자체 확인뿐이다. TC-001~008 마다 assertion 실패 1개 이상(TC-005 는 본 테스트 둘). V5 · gate_verify.sh GATE_VERIFY_RESULT=green(tests_run=1) | skip: 테스트 이름 구조만 바꿨고 공용 심볼 변경 없음 | 안 돌림: 오라클 자체 확인 본문은 그대로이고 이름 구조만 바꿨다 | 테스트: test/acceptance/toy_lite_forced/pricing_panel_test.dart ← V3·V4 — 케이스 3개 그대로(TC-005 본 테스트 둘 + group 아래 오라클 자체 확인 하나)<br>테스트 이름: 제목 1개 대조(group 이름 + leaf 로 전체 이름이 전과 같다), 걸린 것 없음<br>케이스 판단: 케이스 수·단언 변경 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 인수 테스트 공통 준비(화면 크기 1080x4000, `pumpWidget(ClosureCalendarApp(analytics: recorder, today: DateTime(2026, M, 10)))`, 날짜 칸 안 이름 finder)는 context/TASK-0a.md 3절을 따른다.
