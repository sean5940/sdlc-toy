<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: toy
task-id: TASK-1
input-docs:
  - .planning/epics/toy/brief.md
  - .planning/epics/toy/tasks/TASK-1.md
related:
  - .planning/epics/toy/context/TASK-1.md
supersedes: null
superseded-by: null
---

# Impl: TASK-1 카운터 화면 되돌리기 버튼과 CounterController 동작 구현

## 판정 요약

이 절은 S5 되돌림 1회차(DEF-toy-001, 착수 지점 b33f6f4) 기준이다. 첫 회차(PR #4, batch 1·2)의 기록은 3·4·6절에 그대로 남아 있다.

- 만드는 것: `lib/counter/counter_controller.dart` 의 `reset()` 본문을 `value = 1;` 에서 `value = 0;` 으로 되돌리는 batch 3 하나다. 파일 하나, 한 줄이다. 새 시험 파일은 없다. 기존 V9 단위 시험(`test/counter/counter_controller_test.dart` 의 reset 세 케이스)과 인수 시험 TC-toy-002~006 이 이 결함을 이미 문다. 인수 시험(`test/acceptance/`)과 테스트 실행 환경 잠금 집합은 고치지 않는다.
- 지금 판정할 것: 이번 회차에 task V·brief·청사진과 다르게 가는 결정은 없다. 근본 원인이 확정이라(1절 표) 추정으로 정한 상태도 없다. 첫 회차의 미결 사안(되돌리기 버튼 자리)은 PR #4 가 머지되면서 사람이 이미 받았으므로 이번 PR 의 미결로 다시 세지 않는다. 버튼 자리는 이번 회차에 건드리지 않는다.
- 남은 위험: PR #5(6e9798a)는 V4 대조군으로 reset 을 일부러 깨뜨린 커밋이라, 같은 방식의 변조가 다시 들어오면 이 수정은 되돌려진다. 그 방어는 V9 단위 시험과 인수 시험이 하고 이 task 가 새로 더하는 방어는 없다. V13 은 여전히 상설 검사가 없어 Grep 도구로 한 번 확인한다. V11 은 `takeException()` 이 null 인지만 보는 시험이라 `dispose()` 누락을 잡지 못한다(첫 회차와 같다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면을 띄우는 task 가 아니다. 기존 `CounterScreen` 안에 버튼 하나를 더한다. 컨테이너(라우트·모달·바텀시트) 대안은 해당 없다. 오히려 ADR-0001 2절·task 범위가 되돌리기 경로의 `showDialog`·`showModalBottomSheet`·`ScaffoldMessenger`·`Navigator` 호출을 금지한다(V13).
- A2: `reset()`·`decrement()` 는 동기이고 예외를 던지지 않는다. `ValueNotifier` 가 값이 같으면 리스너를 부르지 않으므로 값 0 에서 `reset()` 은 아무 통지도 하지 않는다(V9). 0 아래로 내려가는 것을 막지 않는다(PRD 5절).
- A3: 되돌리기 버튼은 `TextButton` 이고 `onPressed: _controller.reset` 은 값과 관계없이 늘 non-null 이다. 아이콘은 두지 않는다. 라벨은 `'되돌리기'` 다. 카운터 값 `Text` 와 라벨이 겹치지 않아 기존 `find.text('0')`·`find.text('1')` smoke test 가 계속 하나만 찾는다.
- A4: 버튼 자리는 `Column.children` 의 감소 `IconButton` 다음 항목이다(「지금 판정할 것」). 색·글꼴·간격은 정본이 없어(UXDR-0001 N 절) 지정하지 않고 `TextButton` 기본 스타일을 쓴다. 기본 테스트 화면(800x600)에서 `FloatingActionButton` 과 겹치지 않는다.
- A5: 이 task 는 결함 종류 다섯 중 "경계값(0 에서 reset·0 아래 감소)", "화면 동작 판정(탭 뒤 상태 변경 호출)" 을 새로 쓴다. 그래서 엔지니어 시험을 상설로 남긴다. 되돌리기 탭의 화면 동작 시험은 TASK-0b 가 이미 `test/acceptance/counter_reset_test.dart` 에 썼으므로 batch 2 는 새 시험 파일을 만들지 않고 그 시험을 검증 수단으로 쓴다. 감소 버튼 탭 시험(V10)과 dispose 시험(V11)은 task 가 엔지니어 시험으로 정했다.
- A6: 시험 파일에 `acceptance` 태그를 달지 않는다. 달면 로컬 게이트(`--exclude-tags acceptance`)가 돌리지 않는다. 시험 import 는 프로젝트 관례(`package:sdlc_toy/...`)를 따른다.
- A7: 파일 안 주석에 `showDialog`·`Navigator` 같은 낱말을 쓰지 않는다. V13 의 Grep 이 주석도 센다.
- A8 (S5 되돌림 1회차): 이번 회차는 DEF-toy-001 한 건을 고친다. 고치는 곳은 `reset()` 본문 한 줄이다. `decrement()`·`increment()`·화면 파일은 첫 회차 상태 그대로 맞으므로 건드리지 않는다. 인수 시험이 틀렸다고 보이는 일은 없다(실패 TC 가 모두 `value = 1;` 하나로 설명된다).

결함 수정 회차의 근본 원인(DEF-toy-001):

| 근본 원인 | 내용 |
|---|---|
| 증상(재현 조건) | 되돌리기 버튼을 탭하면 카운터 값이 0 이 아니라 1 이 된다. 시작 값 5·-3·0·10 어디서든 같다. 인수 시험 TC-toy-002·003·004·005·006 이 실패한다. 게이트 래퍼(b33f6f4)는 `GATE_VERIFY_RESULT=red`, `test/counter/counter_controller_test.dart` 의 reset 세 케이스(-3·5·0)가 `Expected: <0> Actual: <1>` 로 실패했다. `flutter analyze` 는 ok |
| 원인 | PR #5(커밋 6e9798a, "V4 대조군 - reset 이 0 대신 1 을 넣게 일부러 깨뜨린다")가 `lib/counter/counter_controller.dart` 의 `reset()` 본문을 `value = 1;` 로 바꿨다. 인수 시험은 건드리지 않았다 |
| 원인 확신도 | 확정. 작업 트리의 `reset()` 본문이 `value = 1;` 인 것을 Read 로 확인했고(14~16행) 단위 시험 실패 메시지(`Expected: <0> Actual: <1>`)가 같은 값을 가리킨다 |
| 수정이 증상 경로에 닿는 근거 | `lib/counter/counter_screen.dart` 55~59행의 `TextButton(key: toy01ResetButton, onPressed: _controller.reset, ...)` 이 이 메서드를 직접 부른다. 화면은 `ValueListenableBuilder<int>(valueListenable: _controller)` 로 그 `value` 를 그린다. 탭에서 표시까지 다른 분기가 없다 |
| 검증 | 재현 조건 그대로: 시작 값 5·-3·0·10 에서 되돌리기 탭 1 회 뒤 표시가 `'0'` 이어야 한다(V2~V6). 단위로는 `CounterController(initialValue: -3\|5\|0)..reset()` 의 `value` 가 0(V9). 게이트 래퍼가 green 이 되고 인수 시험 명령이 fail 0·skip 0 이다 |

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/counter/counter_controller.dart` | 수정 | `reset()` 과 `decrement()` 의 `// TASK-1 에서 구현` 스텁 본문을 채운다 | read |
| `lib/counter/counter_screen.dart` | 수정 | `Column` 에 `TextButton(key: toy01ResetButton, ...)` 추가 | read |
| `test/counter/counter_controller_test.dart` | 신규 | V9 단위 시험(컨트롤러 메서드 셋) | read |
| `test/counter/counter_screen_test.dart` | 신규 | V10 감소 버튼 위젯 시험, V11 dispose 위젯 시험 | read |

이 네 파일은 모두 task 「2. 범위」 추정 경로와 일치하고 앞의 둘은 Read 로 실재를 확인했다. 뒤의 둘은 새로 만드는 파일이다(`test/counter/` 디렉토리는 아직 없다). 위 표는 첫 회차(PR #4) 기준이다.

S5 되돌림 1회차(batch 3)가 손대는 파일은 표의 첫 행 `lib/counter/counter_controller.dart` 하나(수정, 출처 read)다. 이번에 Read 로 다시 확인했다(`reset()` 본문이 `value = 1;`). 시험 두 파일(`test/counter/counter_controller_test.dart`·`test/counter/counter_screen_test.dart`)도 b33f6f4 에 실재하고 이번 회차에 고치지 않는다.

**손대지 말 것**: `test/acceptance/`(`counter_reset_test.dart`·`flutter_test_config.dart`)와 `dart_test.yaml`(TASK-0b 소유. 시험이 틀렸다고 보이면 고치지 않고 blocked 사유로 남긴다). `test/widget_test.dart` 의 `Counter increments smoke test`(회귀 감시 대상. 이름·관측 그대로). `lib/ux_keys.dart` 의 Key 값. `lib/main.dart`. 증가 `FloatingActionButton` 의 종류·아이콘, AppBar 제목·안내 문구. `pubspec.yaml`·`analysis_options.yaml`·`ultra.config.json`. 이번 회차에는 `build.yaml` 도 손대지 않는다(S5 되돌림이 잠금 집합으로 정했다). 위 두 엔지니어 시험 파일과 `lib/counter/counter_screen.dart` 는 결함 원인이 아니라서 건드리지 않는다.

## 3. Commit 로드맵

첫 회차(PR #4)는 두 batch, S5 되돌림 1회차(DEF-toy-001)는 batch 3 하나를 더한다. 첫 회차 batch 1 은 컨트롤러 판정(reset·decrement)과 그 판정을 받는 엔지니어 시험을 한 commit 으로 묶는다. 이미 화면에 연결된 감소 버튼이 batch 1 에서 처음 실제로 동작하므로 화면 시험 V10 도 같은 batch 에 둔다(판정을 바꾼 batch 가 시험을 받는다). batch 2 는 되돌리기 버튼 하나를 화면에 더하는 UI 한 책임이다. 위젯과 그 배치를 나누지 않는다. 각 batch 는 파일 5개 이하, 추가 줄 200 미만이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 컨트롤러 reset·decrement 구현과 엔지니어 시험 | `lib/counter/counter_controller.dart` `test/counter/counter_controller_test.dart` `test/counter/counter_screen_test.dart` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy`(dart format·`flutter analyze`·`flutter test --exclude-tags acceptance`). 새 시험 파일: `test/counter/counter_controller_test.dart`(V9), `test/counter/counter_screen_test.dart`(V10·V11) |
| 2 | 화면 되돌리기 버튼 | `lib/counter/counter_screen.dart` | 같은 게이트 래퍼와 인수 시험 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`(`test/acceptance/counter_reset_test.dart`, 읽기 전용). V13 Grep |
| 3 | S5 되돌림 1회차: reset 본문을 `value = 0;` 으로 되돌림 (DEF-toy-001) | `lib/counter/counter_controller.dart` | 새 시험 파일 없음. 결함 종류 "경계값" 판정(reset 결과 0)은 첫 회차 batch 1 의 `test/counter/counter_controller_test.dart` 가 이미 받고 화면 동작 판정은 `test/acceptance/counter_reset_test.dart` TC-toy-002~006 이 이미 문다. 이번 diff 는 그 판정을 새로 쓰는 것이 아니라 원래 값으로 되돌리는 것이라 시험을 더하면 같은 방향의 중복이다. 게이트 래퍼와 인수 시험 명령(둘 다 감싸지 않은 한 줄), V13 Grep |

batch 1 작업 순서(워커용):

1. `lib/counter/counter_controller.dart`: `decrement()` 본문 `value = value - 1;`, `reset()` 본문 `value = 0;`. `// TASK-1 에서 구현` 주석 두 줄은 지운다. `increment()` 는 건드리지 않는다.
2. `test/counter/counter_controller_test.dart`: `flutter_test` 와 `package:sdlc_toy/counter/counter_controller.dart` 를 import. `test()` 케이스는 이 계획의 기준으로 여섯이다. 워커는 `~/.ai-config/references/test-conventions.md` 「쓴 직후 점검」으로 한 번 더 걸러 중복이면 줄이고 그 이유를 6절에 적는다.
   - `-3` 에서 `reset()` 하면 `value` 가 `0`
   - `5` 에서 `reset()` 하면 `value` 가 `0`
   - `0` 에서 `reset()` 하면 `value` 가 `0` 이고 리스너 호출 수가 `0`(경계값, null 빈값은 아님)
   - `5` 에서 `reset()` 하면 리스너 호출 수가 `1`(위 부정 단언의 양성 대조)
   - 기본 생성자(0) 에서 `decrement()` 하면 `value` 가 `-1`(0 아래로 내려가는 경계)
   - `initialValue: 2` 에서 `increment()` 하면 `value` 가 `3`(V9 가 이름 붙인 케이스)
   - 각 시험 끝에 `addTearDown(controller.dispose)` 를 쓴다. 제목은 「입력 조건 → 반환값」형 한국어 문장으로 쓰고 구현 상수명을 넣지 않는다.
3. `test/counter/counter_screen_test.dart`: `flutter/material.dart`·`flutter_test`·`counter_screen.dart`·`ux_keys.dart` import. `testWidgets` 둘이다.
   - `MaterialApp(home: CounterScreen())` 를 띄우고 `find.byKey(toy01DecrementButton)` 를 한 번 탭하고 `pump()` 하면 `tester.widget<Text>(find.byKey(toy01CounterValue)).data` 가 `'-1'`(V10).
   - `CounterScreen` 을 띄운 뒤 `tester.pumpWidget(const SizedBox())` 하고 `tester.takeException()` 이 null(V11).
4. 게이트 래퍼를 돌린다. 시험 파일에 `acceptance` 태그가 없어 두 파일이 `--exclude-tags acceptance` 게이트에 잡히는지 `.dart_tool/ultra-test-report.json` 에서 확인한다.

batch 2 작업 순서(워커용):

1. `lib/counter/counter_screen.dart`: `IconButton` 다음 항목으로 `TextButton(key: toy01ResetButton, onPressed: _controller.reset, child: const Text('되돌리기'))` 를 추가한다. `showDialog` 등 중간 표시 호출을 넣지 않는다.
2. 게이트 래퍼를 돌린다.
3. 인수 시험 명령(실행 명령은 감싸지 않은 그 한 줄) `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 을 돌려 fail 0·skip 0 이고 보고 JSON 에 TC-toy-001~007 로 시작하는 시험이 모두 실행됐는지 본다.
4. V13 Grep: `pattern: showDialog|showModalBottomSheet|showCupertinoDialog|ScaffoldMessenger|Navigator`, `path: lib/counter` 출력 0 줄.

batch 3 작업 순서(워커용, S5 되돌림 1회차):

1. `lib/counter/counter_controller.dart`: `reset()` 본문 `value = 1;` 을 `value = 0;` 으로 고친다. 이 한 줄뿐이다. 다른 줄, `test/acceptance/`, `dart_test.yaml`, `test/acceptance/flutter_test_config.dart`, `pubspec.yaml`, `analysis_options.yaml`, `build.yaml`, `ultra.config.json` 은 건드리지 않는다.
2. 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy` 를 돌려 `GATE_VERIFY_RESULT=green` 을 본다. b33f6f4 에서는 reset 세 케이스(-3·5·0)가 `Expected: <0> Actual: <1>` 로 실패해 red 였다.
3. 인수 시험 명령(감싸지 않은 그 한 줄) `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 을 돌려 fail 0·skip 0 이고 보고 JSON 에 TC-toy-001~007 로 시작하는 시험이 모두 실행됐는지 본다. 인수 시험이 틀렸다고 보여도 고치지 않고 blocked 사유로 남긴다.
4. V13 Grep: `pattern: showDialog|showModalBottomSheet|showCupertinoDialog|ScaffoldMessenger|Navigator`, `path: lib/counter` 출력 0 줄.
5. revert-to-red: 되돌릴 대상은 이번 수정(`value = 0;`)이다. 판별자는 `lib/counter/counter_controller.dart` 안 `value = 0;` 의 건수다. 수정 직후 건수는 1 이다. 그 한 줄을 `value = 1;` 로 되돌려 건수 0 을 확인하고 게이트 래퍼가 red(reset 케이스 실패)가 되는지 본다. 이어서 다시 `value = 0;` 으로 복구해 건수 1 과 래퍼 green 을 확인한다. 건수가 달라지지 않았으면 되돌림이 실패한 것이니 red 를 근거로 쓰지 않는다. 복구 뒤 tree 해시가 수정 직후 green 과 같은지 6절에 적는다.
6. 6절 batch 3 행을 워커가 채운다. 새 시험 파일을 만들지 않은 사유로 위 3절 batch 3 행의 근거를 옮긴다.

## 4. 검증 매핑

게이트 래퍼는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy` 다. 래퍼가 `dart format`·`flutter analyze`·`flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 순으로 돈다. 인수 시험(`acceptance` 태그)은 래퍼가 돌리지 않으므로 V1~V8 은 래퍼 밖의 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 한 줄로 확인한다. 아래 표 마지막 열은 task 파일 4절의 V 원문이다.

batch 3(S5 되돌림 1회차)은 기존 행의 Batch 칸에 3 을 더해 표시했다. 다시 확인하는 V 는 V2~V7(reset 결과를 직접 보는 인수 시험), V8(두 명령 회귀), V9(단위 시험 reset 케이스), V12(analyze), V13(고치는 파일이 `lib/counter/` 안이라 Grep 한 번 더)다. V1(버튼 존재), V10(감소 버튼), V11(dispose)은 reset 본문과 만나지 않아 batch 3 의 확인 대상으로 세지 않는다. 다만 게이트 래퍼와 인수 시험 명령은 이 시험들도 같이 돌리므로 red 가 나면 그대로 보인다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | widget | `test/acceptance/counter_reset_test.dart` 의 `TC-toy-001`. `CounterApp` 을 띄우고 `find.byKey(toy01ResetButton)`·`find.text('되돌리기')` 가 각 1 개, 버튼 `onPressed` non-null. 인수 시험 명령으로 확인 | TC-toy-001(AC-toy-001, widget) pass. `CounterApp` 화면에서 `find.byKey(toy01ResetButton)` 과 `find.widgetWithText(TextButton, '되돌리기')` 가 각각 정확히 1 개이고 그 `onPressed` 가 null 이 아니다. | <!-- style-exempt: task V 원문 인용 -->
| V2 | 2, 3 | widget | `TC-toy-002`. `CounterScreen(initialValue: 5)` 에서 `toy01ResetButton` 탭 1 회 뒤 `toy01CounterValue` 의 `Text.data` 가 `'0'`. batch 3 은 reset 본문 복구 뒤 같은 인수 시험 명령으로 다시 확인(DEF-toy-001 실패 TC) | TC-toy-002(AC-toy-002, widget) pass. 시작 값 5 에서 되돌리기 탭 1 회 뒤 `toy01CounterValue` 의 `Text.data` 가 `'0'` 이다. | <!-- style-exempt: task V 원문 인용 -->
| V3 | 2, 3 | widget | `TC-toy-003`. 시작 값 -3 에서 같은 방법으로 `'0'`. batch 3 에서 다시 확인(DEF-toy-001 실패 TC) | TC-toy-003(AC-toy-003, widget) pass. 시작 값 -3 에서 같은 방법으로 `'0'` 이다. | <!-- style-exempt: task V 원문 인용 -->
| V4 | 2, 3 | widget | `TC-toy-004`. 시작 값 0 에서 탭 뒤 `'0'`, `tester.takeException()` null, `ErrorWidget`·`Dialog`·`BottomSheet`·`SnackBar` 각 0 개. batch 3 에서 다시 확인(DEF-toy-001 실패 TC) | TC-toy-004(AC-toy-004, widget) pass. 시작 값 0 에서 탭 뒤 `'0'` 이고 `tester.takeException()` 이 null, `ErrorWidget`·`Dialog`·`BottomSheet`·`SnackBar` 가 0 개다. | <!-- style-exempt: task V 원문 인용 -->
| V5 | 2, 3 | widget | `TC-toy-005`. 시작 값 5 에서 탭 뒤 `Dialog`·`CupertinoAlertDialog`·`BottomSheet`·`SnackBar` 각 0 개, `CounterScreen` 1 개, 표시 `'0'`. batch 3 에서 다시 확인(DEF-toy-001 실패 TC) | TC-toy-005(AC-toy-005, widget) pass. 시작 값 5 에서 탭 뒤 `Dialog`·`CupertinoAlertDialog`·`BottomSheet`·`SnackBar` 가 0 개, `CounterScreen` 이 1 개, 표시가 `'0'` 이다. | <!-- style-exempt: task V 원문 인용 -->
| V6 | 2, 3 | widget | `TC-toy-006`. 시작 값 10 에서 탭 정확히 1 회 뒤 `'0'`. batch 3 에서 다시 확인(DEF-toy-001 실패 TC) | TC-toy-006(AC-toy-006, widget) pass. 시작 값 10 에서 되돌리기 탭 정확히 1 회 뒤 `'0'` 이다. | <!-- style-exempt: task V 원문 인용 -->
| V7 | 2, 3 | widget | `TC-toy-007` 여섯 케이스. 표본 -3·0·5·10·1000 과 앱 진입점 경로(증가 3 회 `'3'` 확인 뒤 되돌리기 1 회 `'0'`). 각각 `Dialog`·`BottomSheet` 0 개. batch 3 에서 다시 확인(같은 reset 경로를 쓰므로 인수 시험 명령 전체를 돌린다) | TC-toy-007(NFR-toy-01, widget) pass. 표본 -3·0·5·10·1000 과 앱 진입점 경로(증가 3 회로 `'3'` 확인 뒤 되돌리기 1 회로 `'0'`) 시험이 모두 pass 다. | <!-- style-exempt: task V 원문 인용 -->
| V8 | 2, 3 | widget | 인수 시험 명령 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 의 fail 0·skip 0, 보고 JSON 에서 `TC-toy-001`~`TC-toy-007` 로 시작하는 시험이 모두 실행됨(not-run 0). batch 3 끝에 다시 돌린다 | 두 명령 모두 green. `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 이 fail 0·skip 0 이고 보고 `.dart_tool/ultra-acceptance-report.json` 에 TC-toy-001~007 으로 시작하는 시험이 모두 실행됨(not-run 0)으로 남는다. `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 도 fail 0 이고 `test/widget_test.dart` 의 `Counter increments smoke test` 가 pass 다(회귀). | <!-- style-exempt: task V 원문 인용 -->
| V8 | 1, 2, 3 | widget | 게이트 래퍼 안의 `flutter test --exclude-tags acceptance ...` 가 fail 0. `.dart_tool/ultra-test-report.json` 에서 `test/widget_test.dart` 의 `Counter increments smoke test` pass 를 확인. batch 1·2·3 끝에 각각 돌린다 | 두 명령 모두 green. `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 이 fail 0·skip 0 이고 보고 `.dart_tool/ultra-acceptance-report.json` 에 TC-toy-001~007 으로 시작하는 시험이 모두 실행됨(not-run 0)으로 남는다. `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 도 fail 0 이고 `test/widget_test.dart` 의 `Counter increments smoke test` 가 pass 다(회귀). | <!-- style-exempt: task V 원문 인용 -->
| V9 | 1, 3 | unit | `test/counter/counter_controller_test.dart`. -3·5·0 에서 `reset()` 뒤 `value` 0, 0 에서 `reset()` 의 리스너 호출 수 0 과 5 에서의 호출 수 1(양성 대조), 기본값에서 `decrement()` 뒤 -1, `initialValue: 2` 에서 `increment()` 뒤 3. batch 3 은 시험을 고치지 않고 게이트 래퍼로 다시 돌린다(b33f6f4 에서 reset 세 케이스가 red 였다) | 단위 시험(`test/counter/counter_controller_test.dart`, 게이트 층 unit, 태그 없음, `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 돌린다) pass. `CounterController(initialValue: -3)..reset()`·`(initialValue: 5)..reset()`·`(initialValue: 0)..reset()` 의 `value` 가 모두 0, `CounterController()..decrement()` 의 `value` 가 -1, `CounterController(initialValue: 2)..increment()` 의 `value` 가 3 이다. 값이 0 인 컨트롤러에서 `reset()` 이 리스너를 부르지 않는다(리스너 호출 수 0). | <!-- style-exempt: task V 원문 인용 -->
| V10 | 1 | widget | `test/counter/counter_screen_test.dart`. `MaterialApp(home: CounterScreen())` 에서 `toy01DecrementButton` 탭 1 회, `pump()` 뒤 값 `Text.data` 가 `'-1'` | 감소 버튼 widget 확인(엔지니어 widget 시험, 게이트 층 widget, 태그 없음, `test/counter/` 아래, V9 와 같은 명령이 돌린다). `MaterialApp(home: CounterScreen())` 에서 `toy01DecrementButton` 을 1 회 탭하면 표시가 `'-1'` 이다. | <!-- style-exempt: task V 원문 인용 -->
| V11 | 1 | widget | `test/counter/counter_screen_test.dart`. `CounterScreen` 을 띄우고 `tester.pumpWidget(const SizedBox())` 로 트리에서 뺀 뒤 `tester.takeException()` 이 null | 컨트롤러 dispose(ADR-0001 3절 Risks 둘째 행). `test/counter/` 아래 태그 없는 엔지니어 widget 시험(게이트 층 widget, V9 와 같은 명령)에서 `CounterScreen` 을 띄운 뒤 `tester.pumpWidget(const SizedBox())` 로 트리에서 빼도 `tester.takeException()` 이 null 이다. | <!-- style-exempt: task V 원문 인용 -->
| V12 | 1, 2, 3 | static | 게이트 래퍼 안의 `flutter analyze` 가 issue 0 건. batch 1·2·3 끝에 각각 돌린다(CI job `CIC-0001 analyze` 와 같은 명령) | `flutter analyze` 가 issue 0 건이다(로컬 게이트 첫 명령이자 CI job `CIC-0001 analyze` 와 같은 명령). | <!-- style-exempt: task V 원문 인용 -->
| V13 | 2, 3 | static | batch 3 은 `lib/counter/counter_controller.dart` 를 고치므로 Grep 을 한 번 더 한다. `lib/counter/` 에서 `showDialog\|showModalBottomSheet\|showCupertinoDialog\|ScaffoldMessenger\|Navigator` 를 센다. 재귀 grep 은 hook 이 막으므로 Grep 도구(`path: lib/counter`)로 한 번 확인한다. 출력 0 줄이어야 한다. 같은 검사를 상설로 돌리는 스크립트는 repo 에 없다(「남은 위험」 참조) | 되돌리기 탭 경로에 중간 표시 호출이 없다. `grep -nE "showDialog\|showModalBottomSheet\|showCupertinoDialog\|ScaffoldMessenger\|Navigator" lib/counter/` 출력이 0 줄이다. | <!-- style-exempt: task V 원문 인용 -->

## 5. 리스크·트레이드오프

- 리스크 1: 인수 시험이 처음엔 red 다(TASK-0b 가 스텁 위에서 red-first 로 썼다). batch 2 전까지 인수 명령은 실패가 정상이다. 대응: batch 1 은 래퍼(`--exclude-tags acceptance`)만 보고, 인수 명령은 batch 2 끝에 돈다. 인수 시험이 batch 2 뒤에도 실패하면 코드가 아니라 시험이 틀렸을 가능성을 먼저 의심하되 시험은 고치지 않고 blocked 로 보고한다.
- 리스크 2: 되돌리기 버튼 자리가 UXDR-0001 2절·UX-toy-01 과 어긋날 수 있다(「지금 판정할 것」). 대응: Key·라벨·동작이 시험으로 고정되어 있어 자리가 달라도 시험은 깨지지 않는다. PR 리뷰에서 시안과 대조한다.
- 리스크 3: V11 은 `takeException()` 이 null 인지만 본다. `_controller.dispose()` 를 지워도 통과하므로 dispose 누락을 막는 방어가 아니라, 트리 제거 때 이중 dispose·리스너 해제 순서 오류 같은 예외가 없음을 보는 최소 시험이다. 대응: task 문구를 그대로 따랐다. `dispose` 가 이미 TASK-0a 에서 들어가 있고 이번엔 건드리지 않는다. 더 강한 방어(누수 추적)는 이 task 범위 밖이다.
- 리스크 4: V13 이 상설 검사가 아니라 Grep 한 번이다. 이후 task 가 중간 표시 호출을 넣어도 CI 가 알려 주지 않는다. 대응: 되돌리기 탭 경로의 동작은 TC-toy-004/005/007 이 `Dialog`·`BottomSheet`·`SnackBar` 0 개로 간접 방어한다. 상설 static 검사를 만드는 것은 task 에 없어 범위를 넓히지 않는다.
- 리스크 5: 기존 `Counter increments smoke test` 회귀. 대응: 되돌리기 라벨 `'되돌리기'` 는 `'0'`·`'1'` 문자열과 달라 `find.text` 가 계속 하나만 찾는다. 두 batch 끝의 래퍼가 잡는다.
- 리스크 6: 시험 케이스 중복. V9 가 -3·5·0 세 입력을 직접 이름 붙여서 "같은 방향 3번 쌓기" 기준에 걸릴 수 있다. 대응: 세 입력 중 0 은 리스너 비호출을 단언하는 경계라 방향이 다르다. -3 과 5 는 부호가 반대여서 유지한다. 워커가 점검에서 중복이라 판단하면 줄이고 6절에 이유를 적는다.
- 공용 심볼 fan-in: `CounterController` 는 시그니처를 바꾸지 않고 두 메서드 본문만 채운다. `CounterScreen` 은 `Column` 에 자식 하나만 더한다(생성자 불변). graphify skip 사유: 이 worktree 에서 graphify MCP 가 차단되고 `.planning/graphify-out/graph.json` 도 없다. 대신 직접 확인했다. `CounterController` 를 쓰는 곳은 `lib/counter/counter_screen.dart` 뿐이고(caller 1), `CounterScreen` 은 `lib/main.dart` 와 `test/acceptance/counter_reset_test.dart` 에서 쓴다(caller 2). 둘 다 5 이하이고 호환 shim 은 필요 없다. 호출되지 않는 심볼이라는 주장이 아니라 Read 로 확인한 사용처다.

S5 되돌림 1회차(batch 3) 리스크:

- 리스크 7: 같은 변조가 다시 들어올 수 있다. PR #5 는 reset 본문만 바꿔 단위 시험과 인수 시험이 red 가 되게 만든 대조군이었다. 대응: V9 단위 시험(reset -3·5·0)과 TC-toy-002~006 이 이 변조를 이미 잡는다. b33f6f4 의 래퍼 red 로 확인했다. 새 방어는 더하지 않는다.
- 리스크 8: 한 줄 수정이라 잘못 고칠 여지가 작다. 다만 같은 파일의 `decrement()`·`increment()` 를 같이 건드리면 V9 의 다른 케이스가 깨진다. 대응: batch 3 작업 순서가 `reset()` 본문 한 줄로 한정한다.
- 리스크 9: 게이트 래퍼가 green 이어도 인수 시험은 래퍼 밖이다. 대응: batch 3 끝에 인수 시험 명령을 따로 돌려 V8 을 본다.
- 공용 심볼 fan-in (batch 3): 시그니처가 바뀌지 않는 `reset()` 본문 한 줄 수정이다. graphify skip 사유: worktree 에서 graphify MCP 가 차단된다. 사용처는 위 기록 그대로 `CounterController` caller 1(`lib/counter/counter_screen.dart`)이다. 이번에 `counter_screen.dart` 55~59행에서 `onPressed: _controller.reset` 을 다시 Read 로 확인했다.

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
| 1 | V9 충족 · unit test/counter/counter_controller_test.dart (래퍼 green, tests_run=9)<br>V10 충족 · widget test/counter/counter_screen_test.dart (같은 래퍼)<br>V11 충족 · widget test/counter/counter_screen_test.dart (같은 래퍼. takeException 이 null 인지만 보는 최소 시험)<br>V12 충족 · static 래퍼 안 flutter analyze issue 0<br>V8 회귀분 충족 · 래퍼 fail 0, tests_run=9 에 widget_test.dart smoke 포함. 인수 시험 쪽 V8 과 V1~V7·V13 은 batch 2 몫 | skip: 이 worktree 에서 graphify MCP 가 차단됨. 시그니처 불변이고 두 메서드 본문만 채움. 사용처는 5절의 직접 확인 그대로 caller 1(counter_screen.dart) | `reset()` 의 `value = 0` 과 `decrement()` 의 `value = value - 1` 을 둘 다 `value = value` 로 바꾸자 래퍼 red(실패 5건: reset -3, reset 5, reset 5 리스너 1회, decrement -1, 화면 감소 버튼 -1). 되돌린 파일에서 `value = 0` 건수 0, 복구 뒤 건수 `value = 0`·`value = value - 1` 합 2 와 래퍼 green(tree 해시가 변경 전 green 과 같음). 0 에서 reset 시 리스너 0회 케이스는 이 변이에서도 통과했다(값이 그대로라 통지가 없는 쪽이 정상 동작이라서). 그래서 5 에서의 호출 수 1 케이스가 양성 대조로 필요하다 | 테스트: test/counter/counter_controller_test.dart ← V9 — 케이스 6개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (나머지 3개는 reset 의 기본 동작 -3·5 와 increment 이며 V9 가 이름 붙인 케이스)<br>테스트: test/counter/counter_screen_test.dart ← V10·V11 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V 대응. 결함 종류는 위 합계와 다르다(컨트롤러 파일 합계 3, 케이스 6). 종류 칸이 빈 세 개는 reset -3·reset 5·increment 2→3 으로, 계획이 V9 에서 이름 붙인 입력이라 유지했다. -3 과 5 는 부호가 반대 방향이라 3번 쌓기 기준에 걸리지 않는다고 봤다. increment 케이스는 이번 diff 가 건드리지 않은 메서드라 역변이 기준으로는 중복 후보이나 V9 문구가 명시하므로 남겼다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget test/acceptance/counter_reset_test.dart TC-toy-001 (인수 시험 명령 pass)<br>V2 충족 · widget 같은 파일 TC-toy-002<br>V3 충족 · widget 같은 파일 TC-toy-003<br>V4 충족 · widget 같은 파일 TC-toy-004<br>V5 충족 · widget 같은 파일 TC-toy-005<br>V6 충족 · widget 같은 파일 TC-toy-006<br>V7 충족 · widget 같은 파일 TC-toy-007 여섯 케이스<br>V8 충족 · 인수 시험 12건 모두 pass. fail 0 skip 0 이며 보고 JSON 에 TC-toy-001~007 이 모두 실행됨(not-run 0). 래퍼 `GATE_VERIFY_RESULT=green` tests_run=9 로 widget_test.dart smoke 회귀도 pass<br>V12 충족 · static 래퍼 안 flutter analyze issue 0<br>V13 충족 · static Grep `showDialog\|showModalBottomSheet\|showCupertinoDialog\|ScaffoldMessenger\|Navigator` path lib/counter 0건 (상설 검사 없음 한 번 확인) | skip: 이 worktree 에서 graphify MCP 가 차단됨. 시그니처와 생성자는 그대로이고 `Column` 자식 하나만 더함. 사용처는 5절의 직접 확인 그대로 CounterScreen caller 2 (main.dart 와 test/acceptance/counter_reset_test.dart) | `lib/counter/counter_screen.dart` 에서 되돌리기 `TextButton` 블록을 빼자 인수 시험이 red 가 됨. 판별자 `toy01ResetButton` 건수는 0 이었고 TC-toy-001 이 "Found 0 widgets with key" 로 실패했으며 TC-toy-002~007 도 같은 단언에서 실패함. 복구 뒤 `toy01ResetButton` 건수 1. 래퍼 green (tree 해시 0ab69b3d 로 변경 전 green 과 같음). 인수 시험 12건 green | 테스트: 미작성 — 이 batch 는 화면에 버튼 하나를 더하는 UI 변경이다. 탭 뒤 상태 변경(화면 동작 판정)은 TASK-0b 가 쓴 test/acceptance/counter_reset_test.dart (TC-toy-001~007) 가 이미 소유한다. 같은 동작을 보는 엔지니어 시험을 더하면 같은 방향의 중복이라 새 시험 파일을 만들지 않았다. revert-to-red 로 그 인수 시험이 이 변경을 문다는 것을 확인함<br>주석 문체: 직역·의인화·자리 0건 (이 batch 는 주석과 테스트 이름을 추가하지 않음) |
| 3 | V2 충족 · widget test/acceptance/counter_reset_test.dart TC-toy-002 (인수 시험 명령 pass)<br>V3 충족 · widget 같은 파일 TC-toy-003<br>V4 충족 · widget 같은 파일 TC-toy-004<br>V5 충족 · widget 같은 파일 TC-toy-005<br>V6 충족 · widget 같은 파일 TC-toy-006<br>V7 충족 · widget 같은 파일 TC-toy-007 여섯 케이스<br>V8 충족 · 인수 시험 12건 모두 pass. fail 0 skip 0, TC-toy-001~007 모두 실행됨(not-run 0). 래퍼 `GATE_VERIFY_RESULT=green` tests_run=9 로 widget_test.dart smoke 회귀도 pass<br>V9 충족 · unit test/counter/counter_controller_test.dart (같은 래퍼 green. b33f6f4 에서는 reset 세 케이스가 `Expected: <0> Actual: <1>` 로 red)<br>V12 충족 · static 래퍼 안 flutter analyze issue 0<br>V13 충족 · static Grep `showDialog\|showModalBottomSheet\|showCupertinoDialog\|ScaffoldMessenger\|Navigator` path lib/counter 0건 | skip: 이 worktree 에서 graphify MCP 가 차단됨. 시그니처 불변인 `reset()` 본문 한 줄 수정이라 5절의 직접 확인 그대로 CounterController caller 1(lib/counter/counter_screen.dart) | `reset()` 본문 `value = 0;` 을 `value = 1;` 로 되돌리자 인수 시험 명령이 red(TC-toy-002·003·005·006 과 TC-toy-007 케이스들이 `Expected: '0' Actual: '1'` 로 실패, 출력이 잘려 마지막 집계는 못 봄). 판별자 `lib/counter/counter_controller.dart` 안 `value = 0;` 건수는 수정 직후 1, 되돌림 0, 복구 1. 복구 뒤 래퍼 green 이고 tree 해시 0ac32d55 로 수정 직후 green 과 같음. 복구 뒤 인수 시험 12건 green. 수정 전 b33f6f4 래퍼 red 는 메인이 기록(reset 세 케이스 -3·5·0 실패) | 테스트: 미작성 — 이 batch 는 새 판정을 쓰는 것이 아니라 `reset()` 을 원래 값 0 으로 되돌리는 한 줄 수정이다. 경계값 판정(reset 결과 0)은 첫 회차 batch 1 의 test/counter/counter_controller_test.dart 가, 화면 동작 판정은 test/acceptance/counter_reset_test.dart TC-toy-002~006 이 이미 소유한다. 같은 방향의 시험을 더하면 중복이라 새 시험 파일을 만들지 않았다. revert-to-red 로 두 시험이 이 결함을 문다는 것을 확인함(이번 batch 가 검증에 쓴 기존 파일: test/counter/counter_controller_test.dart, test/acceptance/counter_reset_test.dart)<br>주석 문체: 직역·의인화·자리 0건 (이 batch 는 주석과 테스트 이름을 추가하지 않음) |

## N. Notes

- 착수 지점: 21ed01b
- S5 되돌림 1회차(DEF-toy-001) 착수 지점: b33f6f4 (`origin/epic/toy`). 결함 출처 커밋: 6e9798a (PR #5, "V4 대조군 - reset 이 0 대신 1 을 넣게 일부러 깨뜨린다"). 이번 회차 지시는 task 파일 「S5 되돌림 1회차 (2026-10-09)」 소절이 근거다.
- 위 「착수 지점: 21ed01b」 와 첫 회차 6절 1·2행은 PR #4 의 기록이라 고치지 않는다. batch 3 의 6절 행은 워커가 채운다.
- 무인(ultra) 경로라 되묻지 못했다. 되돌리기 버튼 자리(감소 `IconButton` 아래)는 가장 관습적인 선택으로 정했고 미결 사안 표에 올렸다.
- 감소 버튼 동작은 승인된 REQ 가 아니라 ADR-0001 6절(`decrement()`)과 화면 명세 4절(감소 버튼 Key)이 요구한다(task N 절). 감소가 0 아래로 내려가는 것을 막지 않는다.
- UI task 이지만 디자인/UI 명세 표는 만들지 않았다. UX-toy-01 화면 명세와 UXDR-0001 본문이 이 worktree 안에 없어 이 계획이 읽을 수 있는 입력은 task V 와 context 의 인용뿐이다. 색·글꼴·간격 토큰은 정본이 없다(UXDR-0001 N 절).
