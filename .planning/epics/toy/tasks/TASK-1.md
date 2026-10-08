<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-08
last-reviewed: 2026-10-09
status: todo
epic-key: toy
task-id: TASK-1
deps: [TASK-0a, TASK-0m]
kind: impl
owner: engineer
risk: high
implements: [REQ-toy-001, REQ-toy-002, REQ-toy-003, NFR-toy-01, UX-toy-01]
tested-by: [TC-toy-001, TC-toy-002, TC-toy-003, TC-toy-004, TC-toy-005, TC-toy-006, TC-toy-007]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/toy/brief.md
related:
  - .planning/epics/toy/context/TASK-1.md
supersedes: null
superseded-by: null
---

# TASK-1: 카운터 화면 되돌리기 버튼과 CounterController 동작 구현

## 1. 목적

카운터 화면(UX-toy-01)에 되돌리기 버튼 하나를 더하고, 한 번 누르면 확인 창 없이 카운터 값을 0 으로 바꾼다. 스텁으로 둔 `CounterController.reset()`·`decrement()` 를 ADR-0001 대로 채운다.

- 연결되는 brief 능력 (Capability): REQ-toy-001(버튼을 보인다), REQ-toy-002(누르면 0), REQ-toy-003(확인 창 없음), NFR-toy-01(탭 1 회), 화면 UX-toy-01. 결정은 ADR-0001·UXDR-0001.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 카운터 화면에서 되돌리기 버튼을 한 번 눌러 어떤 카운터 값이든 0 으로 바꾼다. 감소 버튼으로 값을 줄일 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `lib/counter/counter_controller.dart`: `reset()` 은 `value = 0`(동기, 예외 없음). `decrement()` 는 `value - 1`(0 아래로 내려갈 수 있다).
  - `lib/counter/counter_screen.dart`: `TextButton(key: toy01ResetButton, onPressed: controller.reset, child: Text('되돌리기'))` 를 증가·감소 버튼 아래에 따로 둔다(UXDR-0001 2절). `onPressed` 는 값과 관계없이 늘 null 이 아니다. 아이콘은 두지 않는다.
  - `test/counter/counter_controller_test.dart`(새 파일, 엔지니어 단위 시험): 컨트롤러 메서드 셋. `test/counter/` 아래 엔지니어 시험에는 `acceptance` 태그를 달지 않는다.
- 명시적 제외 (non-goals):
  - 되돌리기 취소, 되돌리기 이력, 되돌리기 전 확인 창(PRD 5절 범위 밖).
  - 되돌리기 탭 경로의 `showDialog`·`showModalBottomSheet`·`ScaffoldMessenger`·`Navigator` 호출(ADR-0001 2절).
  - 증가 버튼의 위젯 종류·아이콘, 제목·안내 문구 변경(UXDR-0001 N 절).
  - 감소로 음수가 되는 동작을 막는 것(PRD 5절).
  - `test/acceptance/` 아래 시험과 `dart_test.yaml` 수정. QA(TASK-0b) 소유다. 시험이 틀렸다고 보이면 고치지 않고 blocked 사유로 남긴다.
  - 색·글꼴·간격 토큰(정본 없음, UXDR-0001 N 절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - `test/widget_test.dart` 의 `Counter increments smoke test`. 되돌리기 버튼 라벨이 `'0'`·`'1'` 문자열과 겹치지 않아 `find.text` 가 계속 하나만 찾아야 한다.
  - `lib/ux_keys.dart` 의 Key 값.

## 3. 의존성

- 선행 task: TASK-0a(같은 파일 `lib/counter/*` 의 스텁), TASK-0m(진입 웨이브 머지 게이트)
- 외부 자원·결정: ADR-0001 2·6절, UXDR-0001 2절, 화면 명세 UX-toy-01 2·3·4절

## 4. 검증 기준

모든 TC 의 게이트 층은 widget 이고(테스트 계획 1절) TASK-0b 가 `test/acceptance/` 에 `acceptance` 태그로 쓴 인수 시험이다. V1~V7 은 비필수 CI job `CIC-0003 acceptance` 와 같은 명령 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 으로 확인한다. V9~V11 의 엔지니어 시험은 태그를 달지 않고 로컬 게이트 둘째 명령이자 필수 CI job `CIC-0002 test` 와 같은 명령 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 돌린다(ADR-0002 7절).

- [ ] V1: TC-toy-001(AC-toy-001, widget) pass. `CounterApp` 화면에서 `find.byKey(toy01ResetButton)` 과 `find.widgetWithText(TextButton, '되돌리기')` 가 각각 정확히 1 개이고 그 `onPressed` 가 null 이 아니다.
- [ ] V2: TC-toy-002(AC-toy-002, widget) pass. 시작 값 5 에서 되돌리기 탭 1 회 뒤 `toy01CounterValue` 의 `Text.data` 가 `'0'` 이다.
- [ ] V3: TC-toy-003(AC-toy-003, widget) pass. 시작 값 -3 에서 같은 방법으로 `'0'` 이다.
- [ ] V4: TC-toy-004(AC-toy-004, widget) pass. 시작 값 0 에서 탭 뒤 `'0'` 이고 `tester.takeException()` 이 null, `ErrorWidget`·`Dialog`·`BottomSheet`·`SnackBar` 가 0 개다.
- [ ] V5: TC-toy-005(AC-toy-005, widget) pass. 시작 값 5 에서 탭 뒤 `Dialog`·`CupertinoAlertDialog`·`BottomSheet`·`SnackBar` 가 0 개, `CounterScreen` 이 1 개, 표시가 `'0'` 이다.
- [ ] V6: TC-toy-006(AC-toy-006, widget) pass. 시작 값 10 에서 되돌리기 탭 정확히 1 회 뒤 `'0'` 이다.
- [ ] V7: TC-toy-007(NFR-toy-01, widget) pass. 표본 -3·0·5·10·1000 과 앱 진입점 경로(증가 3 회로 `'3'` 확인 뒤 되돌리기 1 회로 `'0'`) 시험이 모두 pass 다.
- [ ] V8: 두 명령 모두 green. `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 이 fail 0·skip 0 이고 보고 `.dart_tool/ultra-acceptance-report.json` 에 TC-toy-001~007 으로 시작하는 시험이 모두 실행됨(not-run 0)으로 남는다. `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 도 fail 0 이고 `test/widget_test.dart` 의 `Counter increments smoke test` 가 pass 다(회귀).
- [ ] V9: 단위 시험(`test/counter/counter_controller_test.dart`, 게이트 층 unit, 태그 없음, `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 돌린다) pass. `CounterController(initialValue: -3)..reset()`·`(initialValue: 5)..reset()`·`(initialValue: 0)..reset()` 의 `value` 가 모두 0, `CounterController()..decrement()` 의 `value` 가 -1, `CounterController(initialValue: 2)..increment()` 의 `value` 가 3 이다. 값이 0 인 컨트롤러에서 `reset()` 이 리스너를 부르지 않는다(리스너 호출 수 0).
- [ ] V10: 감소 버튼 widget 확인(엔지니어 widget 시험, 게이트 층 widget, 태그 없음, `test/counter/` 아래, V9 와 같은 명령이 돌린다). `MaterialApp(home: CounterScreen())` 에서 `toy01DecrementButton` 을 1 회 탭하면 표시가 `'-1'` 이다.
- [ ] V11: 컨트롤러 dispose(ADR-0001 3절 Risks 둘째 행). `test/counter/` 아래 태그 없는 엔지니어 widget 시험(게이트 층 widget, V9 와 같은 명령)에서 `CounterScreen` 을 띄운 뒤 `tester.pumpWidget(const SizedBox())` 로 트리에서 빼도 `tester.takeException()` 이 null 이다.
- [ ] V12: `flutter analyze` 가 issue 0 건이다(로컬 게이트 첫 명령이자 CI job `CIC-0001 analyze` 와 같은 명령).
- [ ] V13: 되돌리기 탭 경로에 중간 표시 호출이 없다. `grep -nE "showDialog|showModalBottomSheet|showCupertinoDialog|ScaffoldMessenger|Navigator" lib/counter/` 출력이 0 줄이다.

## N. Notes

- REQ 셋·NFR 하나·화면 하나가 같은 두 파일(`counter_controller.dart`·`counter_screen.dart`)의 몇 줄이라 task 하나로 묶었다. 따로 나누면 각각 1 commit 보다 작고 같은 파일 때문에 직렬이 되어 병렬 이득이 없다.
- 감소 버튼 동작은 승인된 REQ 가 아니라 ADR-0001 6절(`decrement()`)과 화면 명세 4절(감소 버튼 Key)이 요구한다. Source 에 감소 버튼이 없었으므로(TASK-0a N 절) 이 task 가 ADR 시그니처대로 채운다. 감소의 음수 동작을 바꾸지 않는다는 PRD 5절과 어긋나지 않는다.
- risk 는 NFR 구현과 ADR 로 결정된 REQ 구현이라 high 로 적었다.
