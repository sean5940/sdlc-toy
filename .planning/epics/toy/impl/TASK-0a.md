<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: toy
task-id: TASK-0a
input-docs:
  - .planning/epics/toy/brief.md
  - .planning/epics/toy/tasks/TASK-0a.md
related:
  - .planning/epics/toy/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0001 6절 인터페이스 스텁과 기존 화면 이름 옮기기

## 판정 요약

- 만드는 것: ADR-0001 6절 시그니처대로 `lib/ux_keys.dart`·`lib/counter/counter_controller.dart`·`lib/counter/counter_screen.dart` 를 새로 만든다. `lib/main.dart` 의 `MyApp`/`MyHomePage` 는 `CounterApp`/`CounterScreen` 으로 옮긴다. 증가는 기존 동작 그대로다. 감소 버튼은 Key 만 단 자리이고 `decrement()` 는 빈 스텁이다. 되돌리기 버튼은 그리지 않는다.
- 지금 판정할 것: 근거 없이 기본값으로 정한 것이 하나 있다. 감소 버튼의 위젯 종류와 자리를 `IconButton(Icons.remove, tooltip 'Decrement')` 로 잡고 카운터 값 아래 가운데 줄에 둔다. ADR-0001 6절은 종류를 `IconButton` 으로만 정했고 자리는 정하지 않았다. UX-toy-01 화면 명세는 이 계획이 읽을 수 있는 입력에 없다. task V·brief·청사진과 다르게 가는 결정은 없다.
- 남은 위험: V3·V4 는 커밋하지 않는 임시 시험으로만 확인하므로 CI 에 회귀 방어가 남지 않는다(task 가 정한 방식). V5 는 소스 문자열 검사라 `static` 으로 적었으나 repo 에 상설 검사는 없고 Grep 도구로 한 번 확인한다. 감소 버튼 탭이 아무 일도 하지 않는 상태가 이 commit 의 앱 동작이다(의도). `verify_gate_mapping.py` 는 task id 가 `TASK-0a` 형식(숫자 뒤 영문)이라 `TASK-N 형식이 아니다` 로 판정을 못 했다(skipped). 그래서 V1~V5 커버와 게이트 값 다섯을 4절 표에서 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면을 띄우는 task 가 아니다. 기존 홈 화면을 `CounterScreen` 으로 이름만 옮겨 `MaterialApp(home:)` 에 그대로 꽂는다. ADR-0001 6절이 `CounterApp` 의 `home: CounterScreen()` 으로 못박았으므로 라우트·모달·바텀시트 대안은 따지지 않는다.
- A2: 증가 버튼은 기존 `FloatingActionButton`(`Icons.add`, tooltip `Increment`)을 그대로 두고 `key: toy01IncrementButton` 만 단다. ADR-0001 N 절("기존 위젯 종류가 다르면 종류는 그대로 두고 Key 만 단다")을 따른다. `IconButton` 으로 바꾸지 않는다. 그래서 기존 smoke test 의 `find.byIcon(Icons.add)` 가 계속 성립한다.
- A3: 감소 버튼은 6절 시그니처대로 `IconButton(key: toy01DecrementButton, onPressed: 늘 non-null)` 이다. 아이콘은 `Icons.remove` 이고 tooltip 은 `Decrement` 다. 자리는 Column 안 값 `Text` 바로 아래다(위 「지금 판정할 것」). `Icons.add` 는 FAB 에만 있어 `find.byIcon(Icons.add)` 는 한 위젯만 찾는다.
- A4: `CounterScreen` 은 `title` 인자가 없다(6절 시그니처는 `{super.key, this.initialValue = 0}`). AppBar 제목은 기존 `MyHomePage` 에 넘기던 문구 `'Flutter Demo Home Page'` 를 `CounterScreen` 안 상수로 옮긴다. 안내 문구 `'You have pushed the button this many times:'` 도 그대로다.
- A5: `CounterApp` 은 기존 `MyApp` 의 `MaterialApp` 을 그대로 옮긴다(title `'Flutter Demo'`, `ColorScheme.fromSeed(seedColor: Colors.deepPurple)`). 안내 주석(TRY THIS 등)은 옮기지 않는다. 현재 코드의 `colorScheme: .fromSeed(...)`·`mainAxisAlignment: .center` 는 dot-shorthand 문법이다. SDK `^3.13.4` 에서 컴파일되므로 문법을 바꾸지 않고 그대로 쓴다.
- A6: `decrement()`·`reset()` 은 본문이 비어 있다. `reset()` 은 값을 바꾸지 않고 예외도 던지지 않는다. `flutter_lints` 6.0 기본 규칙에는 빈 본문 메서드 lint 가 없다고 본다. 걸리면 본문에 `// TASK-1 에서 구현` 한 줄 주석을 둔다.
- A7: 이 task 는 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않는다. `increment()` 는 기존 동작을 옮긴 것이고 `decrement()`/`reset()` 은 빈 스텁이다. 따라서 상설 테스트 파일을 새로 만들지 않는다(test-conventions 「언제 테스트를 쓰는가」 1번 미충족). 증가 경로의 회귀 방어는 기존 `Counter increments smoke test` 가 계속 맡는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/ux_keys.dart` | 신규 | Key 상수 넷. 값은 ADR-0001 6절 최종 값이다 | read |
| `lib/counter/counter_controller.dart` | 신규 | `CounterController extends ValueNotifier<int>`. `increment()` 는 value + 1 이고 `decrement()`·`reset()` 은 빈 스텁 | read |
| `lib/counter/counter_screen.dart` | 신규 | `CounterScreen(initialValue)` 과 State. 컨트롤러 생성·dispose 와 `ValueListenableBuilder<int>` 와 증가 FAB·감소 IconButton | read |
| `lib/main.dart` | 수정 | `MyApp`·`MyHomePage`·`_MyHomePageState` 제거 후 `CounterApp` 추가. `runApp(const CounterApp())` | read |
| `test/widget_test.dart` | 수정 | `MyApp` 을 `CounterApp` 으로만 바꾼다(16행 한 줄). 시험 이름과 관측은 그대로 | read |

임시 시험 `test/tmp_stub_boundary_test.dart`(V4)는 영향 파일이 아니다. 세션 안에서만 만들고 지운다(3절·4절 참조).

**손대지 말 것**: 기존 시험 `Counter increments smoke test` 의 이름과 관측(진입 값 `'0'`, `Icons.add` 탭 뒤 `'1'`). `analysis_options.yaml` 의 `flutter_lints` 규칙. `pubspec.yaml`(의존성 변경 없음. 상태 관리 패키지 금지). `test/acceptance/`·`dart_test.yaml`(TASK-0b 소유).

## 3. Commit 로드맵

한 batch 로 간다. 파일은 5개로 "5개 초과"가 아니다. 추가 줄은 신규 3개 파일 합쳐 100줄 안팎이고 `main.dart` 는 순감소라 diff 가 200줄 아래다. 책임도 하나다("ADR-0001 6절 공개 심볼을 만들고 기존 이름을 옮긴다"). 쪼개면 중간 commit 에서 앱이 깨진다. `main.dart` 가 `CounterScreen` 을 import 하려면 화면 파일이 먼저 있어야 한다. `MyApp` 이름을 지우면 기존 시험이 컴파일되지 않는다. 신설 위젯과 그 화면 배치를 나누지 않는 규칙에도 맞다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | ADR-0001 6절 인터페이스 스텁과 기존 화면 이름 옮기기 | `lib/ux_keys.dart` `lib/counter/counter_controller.dart` `lib/counter/counter_screen.dart` `lib/main.dart` `test/widget_test.dart` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy`(dart format·`flutter analyze`·`flutter test --exclude-tags acceptance`)와 V4 임시 시험과 V5 Grep |

batch 1 작업 순서(워커용):

1. `lib/ux_keys.dart`: `import 'package:flutter/widgets.dart';` 와 `const Key` 넷(6절 값 그대로).
2. `lib/counter/counter_controller.dart`: `ValueNotifier<int>` 를 상속하고 생성자는 `CounterController({int initialValue = 0}) : super(initialValue)`. `increment()` 는 `value = value + 1` 이고 나머지 둘은 빈 본문이다.
3. `lib/counter/counter_screen.dart`: `StatefulWidget`. State 는 `initState` 에서 `CounterController(initialValue: widget.initialValue)` 를 만든다. `dispose` 에서는 `_controller.dispose()` 뒤에 `super.dispose()` 를 부른다. `build` 는 기존 Scaffold 구조(AppBar·Center·Column·FAB)를 옮긴다. 값 `Text` 는 `ValueListenableBuilder<int>` 로 감싸 `Text('$value', key: toy01CounterValue, style: headlineMedium)` 로 그린다. 감소 `IconButton` 은 그 아래에 두고 `onPressed: _controller.decrement` 를 건다. FAB 은 `onPressed: _controller.increment` 와 `key: toy01IncrementButton` 을 건다.
4. `lib/main.dart`: `CounterApp` 하나만 남기고 `home: const CounterScreen()` 으로 한다. import 는 프로젝트 관례(`package:sdlc_toy/...`, ADR-0001 N 절)를 따른다.
5. `test/widget_test.dart` 16행 `const MyApp()` 을 `const CounterApp()` 으로 바꾼다.
6. V4 임시 시험 `test/tmp_stub_boundary_test.dart` 를 만들어 돌린다(4절 V4 행). 확인이 끝나면 `git add test/tmp_stub_boundary_test.dart` 를 한 번 실행한 다음 `git rm -f test/tmp_stub_boundary_test.dart` 로 지운다. 이 환경에서는 `rm` 을 쓸 수 없고 추적되지 않는 파일에는 `git rm -f` 가 듣지 않으므로 `git add` 가 먼저다. 지운 뒤 `git status` 로 이 파일이 working tree 와 index 어디에도 남지 않았는지 확인한다.
7. 게이트 래퍼는 임시 시험을 둔 채 한 번 돌리고 지운 뒤 한 번 더 돌린다. 임시 시험이 있는 상태에서는 그 시험도 `flutter test` 에 잡히므로 V4 결과를 같이 얻는다. 지운 뒤 재실행은 최종 상태가 green 인지 보는 것이다. V5 Grep 은 지운 뒤에 돌린다.

## 4. 검증 매핑

게이트 실행 수단은 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy` 래퍼다. 개별 `dart format`·`flutter analyze`·`flutter test` 를 따로 돌리지 않는다. 래퍼는 내부에서 변경 파일 `dart format` 과 `flutter analyze` 와 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 순으로 돈다.

마지막 열은 task 파일 4절의 V 원문 인용이다. 원문에 연결어미 뒤 쉼표가 있어 해당 행에 문체 면제 표시를 달았다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 래퍼 안의 `flutter analyze` 가 issue 0 건으로 끝나면 통과(CI job `CIC-0001 analyze` 와 같은 명령) | `flutter analyze` 가 issue 0 건으로 끝난다(게이트 층 static, 로컬 게이트 첫 명령이자 CI job `CIC-0001 analyze` 와 같은 명령). | <!-- style-exempt: task V 원문 인용 -->
| V2 | 1 | widget | 래퍼 안의 `flutter test --exclude-tags acceptance ...` 에서 `test/widget_test.dart` 의 `Counter increments smoke test`(진입 값 `'0'`, `Icons.add` 탭 뒤 `'1'`)가 pass 이고 fail 0. `.dart_tool/ultra-test-report.json` 으로 확인 | `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 에서 `test/widget_test.dart` 의 `Counter increments smoke test` 가 pass 이고 fail 0 이다(게이트 층 widget, 로컬 게이트 둘째 명령이자 CI job `CIC-0002 test` 와 같은 명령, ADR-0002 7절). | <!-- style-exempt: task V 원문 인용 -->
| V3 | 1 | widget | V4 의 임시 시험 `test/tmp_stub_boundary_test.dart` 가 `package:sdlc_toy/ux_keys.dart`·`counter/counter_controller.dart`·`counter/counter_screen.dart`·`main.dart` 를 import 해 컴파일된다. Key 네 개는 `expect(toy01ResetButton, const Key('ux.toy.01.reset_button'))` 식으로 값을 단언한다. `CounterApp` 은 `const CounterApp()` 생성으로 존재를 확인한다. 래퍼의 analyze 단계도 import 해석 실패를 잡는다 | ADR-0001 6절의 공개 심볼이 모두 있다. `lib/ux_keys.dart` 의 `toy01ResetButton`·`toy01CounterValue`·`toy01IncrementButton`·`toy01DecrementButton` 값이 각각 `'ux.toy.01.reset_button'`·`'ux.toy.01.counter_value'`·`'ux.toy.01.increment_button'`·`'ux.toy.01.decrement_button'` 이고, `CounterController`(생성자·`increment`·`decrement`·`reset`), `CounterScreen`(`initialValue` 기본값 0), `CounterApp` 이 6절 경로에 있다. 확인 방법: 아래 V4 의 임시 시험이 이 심볼을 모두 import 해 컴파일된다. | <!-- style-exempt: task V 원문 인용 -->
| V4 | 1 | widget | 임시 시험 `test/tmp_stub_boundary_test.dart`(세션 안에서만 쓰고 커밋하지 않음. `acceptance` 태그 없음). 케이스 1: `pumpWidget(MaterialApp(home: CounterScreen(initialValue: 5)))` 뒤에 `tester.widget<Text>(find.byKey(toy01CounterValue)).data == '5'` 이고 `find.byKey(toy01ResetButton)` 은 `findsNothing` 이다. `find.byKey(toy01IncrementButton)`·`find.byKey(toy01DecrementButton)` 은 각각 `findsOneWidget` 이다. 케이스 2: `CounterController(initialValue: -3)..reset()` 의 `value == -3`(스텁)이고 끝에 `dispose()` 를 부른다. 확인이 끝나면 `git add test/tmp_stub_boundary_test.dart` 한 번 다음 `git rm -f test/tmp_stub_boundary_test.dart` 로 지운다. 통과 수치는 PR 본문에 적는다 | 스텁 경계 확인. 세션 안에서만 돌리고 커밋하지 않는 임시 widget 시험으로 다음을 본다. `MaterialApp(home: CounterScreen(initialValue: 5))` 를 띄우면 `tester.widget<Text>(find.byKey(toy01CounterValue)).data` 가 `'5'` 이고, `find.byKey(toy01ResetButton)` 이 `findsNothing` 이며, `find.byKey(toy01IncrementButton)`·`find.byKey(toy01DecrementButton)` 이 각각 `findsOneWidget` 이고, `CounterController(initialValue: -3)..reset()` 의 `value` 가 `-3`(스텁) 이다. 결과를 PR 본문에 적는다. | <!-- style-exempt: task V 원문 인용 -->
| V5 | 1 | static | `lib/` 와 `test/` 에서 `MyApp`·`MyHomePage` 문자열을 센다. 재귀 `grep -rn` 은 hook 이 막으므로 Grep 도구(`pattern: MyApp\|MyHomePage`. `path` 는 `lib` 와 `test` 를 각각)로 확인한다. 0 건이어야 한다. 같은 검사를 상설로 돌리는 스크립트는 repo 에 없다(「남은 위험」 참조) | `lib/` 와 `test/` 에 `MyApp`·`MyHomePage` 문자열이 0 건이다(`grep -rn "MyApp\|MyHomePage" lib test` 출력 없음). |

## 5. 리스크·트레이드오프

- 리스크 1: V3·V4 가 커밋되지 않는 임시 시험이라 CI 회귀 방어가 없다. 스텁 경계(되돌리기 버튼 없음. 감소·증가 버튼 존재. 초기값 반영)를 이후 task 가 깨도 이 task 의 상설 시험은 알려 주지 않는다. 대응: task 가 임시 시험을 지정했다. 상설 방어는 TASK-0b 의 인수 테스트(스텁 위 red-first)와 TASK-1 몫이다. 이 계획은 task 범위를 넓히지 않는다.
- 리스크 2: 임시 시험 파일이 working tree 나 index 에 남아 commit 에 섞일 수 있다. 대응: 3절 6번의 `git add` 다음 `git rm -f` 절차와 `git status` 확인. 지운 뒤 래퍼를 다시 돌린다.
- 리스크 3: 감소 버튼 자리와 아이콘 기본값이 UX-toy-01 화면 명세와 어긋날 수 있다. 대응: 이 task 의 목적은 Key 를 단 자리를 만드는 것이다. 시각 명세 대조는 TASK-1 몫이다. 어긋나도 Key 는 같아서 인수 테스트에는 영향이 없다.
- 리스크 4: `lib/main.dart` 에서 `MyApp` 이 사라지는 공개 심볼 변경이다. graphify skip 사유: `.planning/graphify-out/graph.json` 이 이 worktree 에 없다. 대신 코드가 두 파일뿐이라 직접 확인했다. `MyApp` 을 쓰는 곳은 `lib/main.dart` 자신(4·7행)과 `test/widget_test.dart` 16행 둘뿐이다(caller 1). 둘 다 이 batch 에서 고치므로 영향이 한 batch 안에서 닫힌다. 분할이나 호환 shim 은 필요 없다.
- 리스크 5: 빈 본문 메서드나 dot-shorthand 문법이 `flutter analyze` 에서 걸릴 수 있다. 대응: batch 안에서 고친다(A6 참조).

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
| 1 | V1 충족 · static 래퍼 안 `flutter analyze` issue 0건(`GATE_VERIFY_RESULT=green`)<br>V2 충족 · widget test/widget_test.dart `Counter increments smoke test` pass, fail 0(`MyApp`→`CounterApp` 한 줄만 수정)<br>V3 충족 · widget 임시 시험 test/tmp_stub_boundary_test.dart(삭제함). Key 네 값과 `CounterApp`·`CounterScreen` 기본값 0이 import 해 컴파일되고 단언 통과<br>V4 충족 · widget 같은 임시 시험. `initialValue: 5` 화면의 값 Text `'5'`, 되돌리기 버튼 `findsNothing`, 증가·감소 버튼 각 `findsOneWidget`, `CounterController(initialValue: -3)..reset()` 의 value `-3`. 임시 시험 4케이스(test 3 + testWidgets 1) 통과, 시험 포함 래퍼 `tests_run=5`, 삭제 뒤 `tests_run=1` green<br>V5 충족 · static Grep `MyApp\|MyHomePage` 를 `lib`·`test` 각각 0건 | skip: `.planning/graphify-out/graph.json` 이 이 worktree 에 없다. `MyApp` 삭제의 caller 는 직접 확인한 2곳(`lib/main.dart` 자신, `test/widget_test.dart` 16행)이고 둘 다 이 batch 에서 고쳤다. 신규 심볼은 caller 가 없다 | 판별자: `CounterScreen` 의 감소 `IconButton` 에서 `key: toy01DecrementButton` 한 줄을 뺐다. 결과: red. `tmp_stub_boundary_test.dart` 의 `initialValue 5 화면에 되돌리기 버튼이 없고 증가 감소 버튼이 하나씩 있다` 가 `Found 0 widgets with key [<'ux.toy.01.decrement_button'>]` 로 실패했고 `GATE_VERIFY_RESULT=red`. 한 줄을 되돌리자 트리 해시가 이전 green 과 같은 `f61baba8` 로 돌아와 green. 상설 테스트는 없어서 상설 시험에 대한 revert-to-red 는 해당 없음 | - 테스트: 미작성 — 이 batch 는 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않는다. `increment()` 는 기존 동작을 옮겼고 `decrement()`·`reset()` 은 빈 스텁이다(A7). 증가 경로 회귀 방어는 기존 `Counter increments smoke test` 가 맡는다. V3·V4 는 task 가 정한 대로 커밋하지 않는 임시 시험(`test/tmp_stub_boundary_test.dart`)으로만 확인했고 삭제했다<br>- 수정한 기존 시험: `test/widget_test.dart` `Counter increments smoke test` 에서 `const MyApp()` 을 `const CounterApp()` 으로 한 줄만 바꿨다. 제목·관측은 그대로다<br>- 테스트 이름: 제목 0개 대조(새 상설 시험 없음. 기존 제목은 손대지 않음), 걸린 것 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개 (상설 시험 미작성)<br>- 주석 문체: 직역·의인화·자리 0건 (추가한 주석은 `counter_controller.dart` 의 `// TASK-1 에서 구현` 두 줄뿐) |

## N. Notes

- 기존 앱에는 감소 버튼이 없다. PRD 용어집과 화면 명세는 감소를 "기존"이라 적었으나 Source 에는 없었다(TASK-0a Notes). 이 계획은 ADR-0001 6절을 따라 Key 를 단 감소 버튼 자리를 만든다. 동작은 TASK-1 이 채운다.
- 무인(ultra) 경로라 되묻지 못했다. A3(감소 버튼 아이콘과 자리)은 가장 관습적인 선택(`Icons.remove`, 값 아래)으로 정했다. 달라야 하면 TASK-1 이나 후속 UX 검토에서 바꾼다.
- UX Key 레지스트리 `epics/toy/ux/keys.md` 는 입력 사본 밖이라 읽지 않았다. Key 값은 ADR-0001 6절(task context 인용)을 정본으로 썼다.
- 착수 지점: 0216a7e
