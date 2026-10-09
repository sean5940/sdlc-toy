<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: toy
task-id: TASK-0b
input-docs:
  - .planning/epics/toy/brief.md
  - .planning/epics/toy/tasks/TASK-0b.md
related:
  - .planning/epics/toy/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 인수 테스트 TC-toy-001~007 을 acceptance 태그로 스텁 대상에 쓴다(red-first)

## 판정 요약

- 만드는 것: `test/acceptance/counter_reset_test.dart` 한 파일에 TC-toy-001~007 인수 시험 12개(001~006 각 1개, 007 은 표본 값 다섯과 앱 진입점 경로로 6개)를 `acceptance` 태그로 쓴다. `dart_test.yaml` 을 새로 만들어 `acceptance` 태그 하나를 선언한다. `test/acceptance/flutter_test_config.dart` 로 `testWidgets` 의 expect 실패가 JSON 보고에 assertion 실패로 찍히게 한다. `lib/` 는 손대지 않는다.
- 지금 판정할 것: `test/acceptance/flutter_test_config.dart` 를 더한 것을 판정해 주세요. `testWidgets` 는 expect 실패도 binding 이 문자열 오류로 다시 등록해 JSON 보고에 `isFailure: false`·`result: error` 로 찍힌다(이 worktree 에서 실측). ai-config `red_first_check.py` 는 `result: failure` 만 assertion 실패로 세므로 이대로면 12개 모두 `exception_red` 가 되어 `red_first_missing` 으로 막힌다(근거 fixture 는 plain `test()` 로 만든 것이다). 그래서 `reportTestException` 을 바꿔 `TestFailure` 만 원래 객체로 등록하고 나머지 예외는 flutter 기본 보고에 넘겼다. 시험을 끄거나 결과를 바꾸지 않는다. 탐침 시험으로 없는 위젯 탭과 `StateError` 는 그대로 `error` 이고 expect 실패만 `failure` 임을 확인했다. task V 와 다르게 가는 결정은 아니고 task 2절 범위(`test/acceptance/` 아래, QA 소유 실행 환경) 안이다. 검증기 쪽을 고치는 것이 맞다고 보면 이 파일을 빼고 `red_first_check.py` 가 print 이벤트의 `The following TestFailure was thrown` 을 읽게 바꾸면 된다. 그 밖에 근거 문서 두 가지를 정본 대신 썼다. (1) 테스트 계획 원문 `epics/toy/test-plan.md` 는 Product 저장소에 있고 이 머신에서 찾지 못했다. TC 별 시작·관측은 task 4절 V 와 context `TASK-0b.md` 1절 요약표를 그대로 따랐다. (2) TC-toy-001 의 라벨 기대값 `'되돌리기'` 는 UXDR-0001 요약(TASK-1 context 2행)에서 가져왔다. `onPressed` non-null 은 되돌리기 버튼이 Material `ButtonStyleButton`(UXDR-0001 의 "텍스트 버튼" = `TextButton`)이라는 가정 위에서 단언한다. task V·brief 와 다르게 가는 결정은 없다.
- 남은 위험: QA 워커 규칙의 "TC 하나에 테스트 하나"와 task V1 의 "TC-toy-007 은 표본 값마다와 앱 진입점 경로마다 시험을 따로 둔다"가 어긋난다. 더 구체적인 task V1 을 따라 TC-toy-007 을 6개로 나눴다. 검증기가 TC 당 1개를 세면 이 점에서 걸릴 수 있다. `verify_gate_mapping.py` 가 `TASK-0b` 형식을 판정하지 못하면 V1~V6 커버와 게이트 값을 4절 표에서 손으로 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면을 띄우는 task 가 아니다. 시험만 쓴다. 인수 시험은 화면을 거쳐 관측하고 `CounterController` 를 직접 부르지 않는다(task 2절 non-goal).
- A2: 시작 값이 있는 TC 는 `MaterialApp(home: CounterScreen(initialValue: n))` 로 띄운다. `CounterScreen` 의 `initialValue` 인자는 TASK-0a 스텁 공개 시그니처다. 앱 진입점 경로(TC-toy-001, TC-toy-007 진입점)는 `const CounterApp()` 으로 띄운다.
- A3: 카운터 값 관측은 `tester.widget<Text>(find.byKey(toy01CounterValue)).data` 다. 되돌리기 탭은 `tester.tap(find.byKey(toy01ResetButton))` 뒤 `pumpAndSettle()` 이다(context 1절 공통 관측).
- A4: red-first 를 assertion 실패로만 만들기 위해 되돌리기 탭 바로 앞에 `expect(find.byKey(toy01ResetButton), findsOneWidget)` 를 둔다. 스텁에는 버튼이 없어 여기서 `TestFailure` 로 실패하고 `tester.tap` 의 finder 예외(`StateError`)까지 가지 않는다.
- A5: TC-toy-001 의 `onPressed` non-null 은 `expect(tester.widget(find.byKey(toy01ResetButton)), isA<ButtonStyleButton>().having((b) => b.onPressed, 'onPressed', isNotNull))` 로 단언한다. `tester.widget<T>` 로 형을 고정하면 형이 다를 때 cast 예외가 나므로 `isA` matcher 로 assertion 실패가 되게 한다. 이 단언은 Key·라벨 단언 뒤에 있어 스텁에서는 닿지 않는다.
- A6: 시험 이름은 `testWidgets('TC-toy-00N ...'` 처럼 TC-ID 로 시작한다. `dart format` 이 줄을 나누지 않도록 한 줄 80자 안에 들게 짧게 쓴다(V1 확인 grep 이 같은 줄의 `testWidgets('TC-toy-00` 를 찾는다). `group` 으로 감싸지 않는다.
- A7: 되돌리기 탭은 시험 본문에 직접 한 번만 적는다. 도우미 함수로 빼지 않는다(V3 의 "시험 본문에서 정확히 1 회"를 소스에서 바로 셀 수 있게). 화면 띄우기만 도우미 `_pumpScreen(tester, initialValue)` 로 묶는다.
- A8: 이 task 는 `lib/` 의 결함 종류 다섯 판정을 쓰거나 고치지 않는다. 쓰는 시험 자체가 산출물이다.
- A9: red-first 판정(ai-config `red_first_check.py`)은 JSON 보고의 `testDone.result == failure` 만 assertion 실패로 센다. `testWidgets` 기본 보고는 expect 실패도 `error` 로 찍으므로 `test/acceptance/flutter_test_config.dart` 에서 `TestFailure` 만 `registerException(exception, stack)` 으로 원래 객체를 등록한다. 디렉터리 단위 설정이라 `test/widget_test.dart` 에는 닿지 않는다. 이 파일도 `test/acceptance/*.dart` 라서 V2 대로 머리에 태그와 `library;` 를 둔다.
- A10: 값 읽기는 도우미 `_counterText(tester)` 로 묶었다(워커 추가). 탭은 도우미로 빼지 않아 A7 은 그대로다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/counter_reset_test.dart` | 신규 | TC-toy-001~007 인수 시험. 머리에 `@Tags(['acceptance'])` 와 `library;` | read |
| `dart_test.yaml` | 신규 | `tags:` 아래 `acceptance:` 한 항목 | read |
| `test/acceptance/flutter_test_config.dart` | 신규 | expect 실패를 JSON 보고에 `failure` 로 찍는 `testExecutable`(A9). 머리에 `@Tags(['acceptance'])` 와 `library;` | read |

import 대상(읽기만): `lib/ux_keys.dart`(`toy01ResetButton`·`toy01CounterValue`·`toy01IncrementButton`), `lib/counter/counter_screen.dart`(`CounterScreen`), `lib/main.dart`(`CounterApp`). 셋 다 실재를 Read 로 확인했다.

**손대지 말 것**: `lib/` 아래 모든 파일. `test/widget_test.dart` 의 `Counter increments smoke test`. `.github/workflows/ci.yml`·`ultra.config.json`(TASK-0c 소유). `integration_test/`.

## 3. Commit 로드맵

한 batch 다. 파일 3개, 200줄 안쪽이고 책임은 "인수 시험과 그 태그 선언" 하나다. 태그 선언과 시험을 나누면 중간 commit 에서 `acceptance` 태그 미선언 경고가 나거나 태그 없는 시험이 게이트에 섞인다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC-toy-001~007 인수 시험을 acceptance 태그로 쓴다 | `test/acceptance/counter_reset_test.dart` `test/acceptance/flutter_test_config.dart` `dart_test.yaml` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy`(format·analyze·`--exclude-tags acceptance` 시험), `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 로 red-first 확인, Grep 도구로 V1·V2 확인 |

batch 1 시험 목록(워커용). 모든 시험은 `testWidgets` 이고 이름은 TC-ID 로 시작한다.

| 시험 | 시작 | 동작 | 단언(`expect`) |
|---|---|---|---|
| TC-toy-001 | `const CounterApp()` | 없음 | `find.byKey(toy01ResetButton)` findsOneWidget, `find.text('되돌리기')` findsOneWidget, 버튼 위젯이 `isA<ButtonStyleButton>()` 이고 `onPressed` isNotNull |
| TC-toy-002 | `initialValue: 5` | 버튼 확인 뒤 탭 1회 | 값 `'0'` |
| TC-toy-003 | `initialValue: -3` | 버튼 확인 뒤 탭 1회 | 값 `'0'` |
| TC-toy-004 | `initialValue: 0` | 버튼 확인 뒤 탭 1회 | 값 `'0'`, `tester.takeException()` isNull, `ErrorWidget`·`Dialog`·`BottomSheet`·`SnackBar` findsNothing |
| TC-toy-005 | `initialValue: 5` | 버튼 확인 뒤 탭 1회 | `Dialog`·`CupertinoAlertDialog`·`BottomSheet`·`SnackBar` findsNothing, `CounterScreen` findsOneWidget, 값 `'0'` |
| TC-toy-006 | `initialValue: 10` | 버튼 확인 뒤 탭 정확히 1회 | 값 `'0'` |
| TC-toy-007 (표본 -3·0·5·10·1000 각 1개) | `initialValue: n` | 버튼 확인 뒤 탭 1회 | 값 `'0'`, `Dialog`·`BottomSheet` findsNothing |
| TC-toy-007 앱 진입점 | `const CounterApp()` | 증가 버튼(`toy01IncrementButton`) 탭 3회(매번 `pump`), 값 `'3'` 단언, 버튼 확인 뒤 되돌리기 탭 1회 | 값 `'0'`, `Dialog`·`BottomSheet` findsNothing |

## 4. 검증 매핑

로컬 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy` 래퍼 하나로 돈다(변경 파일 `dart format`·`flutter analyze`·`flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`). V4 의 인수 시험 명령만 래퍼 밖에서 따로 돈다.

마지막 열은 task 파일 4절의 V 원문 인용이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | Grep 도구로 `test/acceptance` 에서 `testWidgets\('TC-toy-00[1-7]` 를 찾아 001~007 이 모두 나오고 TC-toy-007 이 6개(표본 다섯 + 앱 진입점)인지 센다 | 코드 앵커. `test/acceptance/` 의 시험 이름이 모두 TC-ID 로 시작하고 TC-toy-001~007 이 각각 한 개 이상 있다. TC-toy-007 은 표본 값(-3, 0, 5, 10, 1000)마다와 앱 진입점 경로마다 시험을 따로 두고 이름마다 `TC-toy-007` 을 앞머리에 둔다. 확인: `grep -rhoE "testWidgets\('TC-toy-00[1-7]" test/acceptance | sort | uniq -c` 에 001~007 이 모두 나온다. | <!-- style-exempt: task V 원문 인용 -->
| V2 | 1 | static | Grep 도구로 `test/acceptance/*.dart` 각 파일에 `@Tags(['acceptance'])` 와 `library;` 가 있는지, `dart_test.yaml` 의 `tags:` 에 `acceptance` 하나만 있는지 확인 | 태그. `test/acceptance/` 의 모든 `.dart` 파일 머리에 `@Tags(['acceptance'])` 와 `library;` 가 있고(확인: `grep -L "@Tags(\['acceptance'\])" test/acceptance/*.dart` 출력이 0 줄), `dart_test.yaml` 의 `tags:` 에 `acceptance` 가 선언되어 있다. `acceptance` 밖의 태그는 없다. | <!-- style-exempt: task V 원문 인용 -->
| V3 | 1 | widget | 3절 시험 목록의 단언이 TC 마다 있다. 되돌리기 `tester.tap(find.byKey(toy01ResetButton))` 이 시험 본문마다 정확히 1회다(Grep 으로 12개 시험에 대해 11회 = TC-toy-001 은 탭 없음) | 관측 내용이 테스트 계획과 같다. TC 마다 테스트 계획 2·3절의 관측 결과 항목(finder 와 기대값)이 `expect` 로 하나씩 있다. 예: TC-toy-005 는 `find.byType(Dialog)`·`find.byType(CupertinoAlertDialog)`·`find.byType(BottomSheet)`·`find.byType(SnackBar)` 가 `findsNothing`, `find.byType(CounterScreen)` 이 `findsOneWidget`, 카운터 값 표시가 `'0'` 이다. TC-toy-006·007 은 시험 본문에서 되돌리기 버튼 `tester.tap` 을 정확히 1 회만 부른다(준비 탭인 TC-toy-007 앱 진입점 경로의 증가 탭 3 회는 뺀다). | <!-- style-exempt: task V 원문 인용 -->
| V4 | 1 | widget | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 을 돌려 컴파일 오류 0, 12개 시험 모두 fail, 실패 error 문구가 모두 `Expected: exactly one matching candidate` 류의 `TestFailure`(`isFailure: true`·`result: failure`)이고 `StateError`·`FlutterError` 가 0건인지 보고 파일에서 확인 | red-first(게이트 층 widget, CI job `CIC-0003 acceptance` 와 같은 명령). 스텁(TASK-0a) 위에서 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 을 돌리면 컴파일 오류가 0 건이고 TC-toy-001~007 시험이 모두 fail 이며, 실패 원인이 모두 `expect` 불일치(TestFailure)다. `StateError`·`FlutterError`(finder 가 위젯을 못 찾은 탭 등)로 실패한 시험이 0 건이다. 이를 위해 되돌리기 버튼을 탭하는 시험은 탭 앞에서 `expect(find.byKey(toy01ResetButton), findsOneWidget)` 로 먼저 확인한다(스텁에는 버튼이 없어 여기서 assertion 으로 실패한다). 확인: 시험 보고 `.dart_tool/ultra-acceptance-report.json` 의 실패 항목 error 문구. | <!-- style-exempt: task V 원문 인용 -->
| V5 | 1 | widget | 래퍼 안의 `flutter test --exclude-tags acceptance ...` 가 fail 0 이고 `.dart_tool/ultra-test-report.json` 에 `TC-` 로 시작하는 시험 이름이 0건, `Counter increments smoke test` 가 pass | 게이트 green(게이트 층 widget, 로컬 게이트 둘째 명령이자 CI job `CIC-0002 test` 와 같은 명령). 같은 Source 에서 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 fail 0 이고, 보고 `.dart_tool/ultra-test-report.json` 에 TC-ID 로 시작하는 시험이 0 건이며 `test/widget_test.dart` 의 `Counter increments smoke test` 는 pass 다. | <!-- style-exempt: task V 원문 인용 -->
| V6 | 1 | static | 래퍼 안의 `flutter analyze` 가 issue 0건 | `flutter analyze` 가 issue 0 건이다(로컬 게이트 첫 명령이자 CI job `CIC-0001 analyze` 와 같은 명령). |

## 5. 리스크·트레이드오프

- 리스크 1: 테스트 계획 원문을 못 읽어 관측 항목이 원문과 어긋날 수 있다. 대응: context 요약표는 원문 2·3절을 요약했다고 스스로 밝힌다. task V3 도 TC-toy-005 의 finder 를 원문 그대로 적었다. 요약표의 항목을 빠짐없이 `expect` 로 옮겼다. PR 본문에 근거 문서를 적는다.
- 리스크 2: TC-toy-001 의 `ButtonStyleButton` 단언이 TASK-1 구현 위젯 종류와 어긋나면 TASK-1 이 green 을 못 만든다. 대응: UXDR-0001 이 "텍스트 버튼"으로 정했고 Flutter Material 의 텍스트 버튼은 `TextButton`(ButtonStyleButton 하위)이다. 다른 종류로 가면 TASK-1 에서 이 단언을 맞출지 판정한다.
- 리스크 3: `dart format` 이 긴 시험 이름 줄을 나누면 V1 grep 이 그 시험을 못 찾는다. 대응: A6 대로 이름을 짧게 쓰고 래퍼 format 뒤 V1 Grep 을 다시 돈다.
- 리스크 4: `dart_test.yaml` 의 `acceptance:` 값이 비어 있을 때 test 러너가 설정 오류를 낼 수 있다. 대응: 두 시험 명령을 실제로 돌려 확인한다. 오류면 `acceptance: {}` 로 바꾼다.
- 리스크 5: `flutter_test_config.dart` 의 `reportTestException` 교체가 flutter 다음 버전에서 동작을 바꿀 수 있다. 대응: 교체는 `TestFailure` 한 형만 건드리고 나머지는 원래 reporter 에 넘긴다. binding 은 시험 전후 값이 같은지만 보므로(`_verifyReportTestExceptionUnset`) 시험 밖 `testExecutable` 에서 한 번 바꾸는 것은 허용된다. 깨지면 인수 실행이 `result: error` 로 돌아가 red-first 판정이 바로 알려 준다.
- graphify skip 사유: 신규 시험 파일과 설정 파일뿐이고 공용 심볼을 수정하지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static Grep: `testWidgets('TC-toy-00[1-7]` 가 001~007 모두 나오고 TC-toy-007 은 6건. 시험은 모두 12개다(001~006 각 1개 + 007 6개)<br>V2 충족 · static Grep: 시험 파일 1행 `@Tags(['acceptance'])`·2행 `library;`. `dart_test.yaml` 의 tags 는 acceptance 하나<br>V3 충족 · widget 래퍼 소스 확인: 되돌리기 탭 `tester.tap(find.byKey(toy01ResetButton))` 11건(TC-toy-001 제외 11개 시험에 각 1회). 4절 셈은 메인이 12개 시험·11회로 고쳤다. TC 별 단언은 3절 표대로 모두 있다<br>V4 충족 · widget(메인 실행) `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`: +0 -12, 로딩 오류 0. 보고의 error 이벤트 12건이 모두 `isFailure: true`, testDone 12건이 모두 `result: failure`, 원인은 모두 `Expected: exactly one matching candidate`(되돌리기 버튼 Key 0개). `StateError`·`FlutterError`·`Bad state` 0건. `flutter_test_config.dart` 를 넣기 전 첫 실행은 같은 12개가 모두 `isFailure: false`·`result: error` 였다(A9)<br>V5 충족 · widget 래퍼 안 `flutter test --exclude-tags acceptance`: tests_run=1 skipped=0 fail 0(`Counter increments smoke test` 한 개만 돌았고 TC- 시험은 섞이지 않음)<br>V6 충족 · static 래퍼 안 `flutter analyze` issue 0건. `GATE_VERIFY_RESULT=green` | skip: 신규 시험·설정 파일뿐, 공용 심볼 수정 없음 | 판별자: 시험 파일에서 `@Tags(['acceptance'])` 줄을 잠깐 뺀 뒤 래퍼 실행. 결과: `GATE_VERIFY_RESULT=red` tests_run=13. 인수 시험 12개가 모두 게이트에 섞여 fail 했고 실패 원인은 `Expected: exactly one matching candidate` TestFailure. 줄을 되돌린 뒤 `GATE_VERIFY_RESULT=green` tests_run=1 로 처음 green 과 같은 tree 해시<br>판별자 2(메인): `flutter_test_config.dart` 가 assertion 실패와 다른 예외를 가르는지. 임시 탐침 `test/acceptance/tmp_probe_test.dart`(없는 Key 탭, `throw StateError`, `expect(1, 2)` 세 시험)를 돌렸다. 앞의 둘은 기본 보고 "Test failed. See exception logs above."(error) 그대로였고 셋째만 TestFailure 로 찍혔다. 탐침은 `git add` 뒤 `git rm -f` 로 지웠다. 설정 파일 없이 돌린 첫 인수 실행은 12개 모두 `result: error` 여서 설정 파일을 빼면 red-first 판정이 깨지는 것도 확인됐다 | 테스트: test/acceptance/counter_reset_test.dart ← V1·V3·V4 — 케이스 12개. test/acceptance/flutter_test_config.dart 는 시험이 아니라 실행 환경이다(A9) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 12. 이 task 는 인수 시험 자체가 산출물이라 task 의 TC 매핑이 케이스 근거다(A8)<br>테스트 이름: 제목 12개 대조. 리뷰에서 TC-toy-007 표본 시험 다섯 제목에 탭 동작이 빠진 것이 걸려 "되돌리기를 누르면"을 넣었다(메인 수정, 커밋 a3709d1 에 amend)<br>케이스 판단: 시나리오 12개 = 케이스 12개. TC-toy-007 표본 -3·0·5·10 은 TC-toy-003·004·002·006 과 시작 값이 같지만 관측(확인창 없음)이 달라 task V1 이 시험을 따로 두라고 정했다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 무인(ultra) 경로라 되묻지 못했다. 시험 파일을 하나로 둔 것과 이름 문구는 QA 재량(task 2절 "파일 나눔은 QA 가 정한다")으로 정했다.
- 착수 지점: 6712cf6
