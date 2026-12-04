<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-08
last-reviewed: 2026-10-09
status: done
epic-key: toy
task-id: TASK-0a
deps: []
kind: scaffold
owner: engineer
risk: low
decided-by: [ADR-0001]
input-docs:
  - .planning/epics/toy/brief.md
related:
  - .planning/epics/toy/context/TASK-0a.md
supersedes: null
superseded-by: null
evidence: verify-toy-TASK-0a-886bb0d70c49
---

# TASK-0a: ADR-0001 6절 인터페이스 스텁과 기존 화면 이름 옮기기

## 1. 목적

인수 테스트(TASK-0b)가 컴파일될 공개 심볼을 ADR-0001 6절 시그니처 그대로 만든다. 기존 `flutter create` 앱의 이름(`MyApp`·`MyHomePage`)이 ADR 이름과 달라 ADR-0001 3절 Risks 첫 행대로 이 task 에서 ADR 이름으로 옮긴다.

- 연결되는 brief 능력 (Capability): S3 승인 DESIGN-toy 의 ADR-0001 6절 공개 API 시그니처
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 앱은 지금처럼 카운터 화면을 띄우고 증가 버튼으로 값을 늘린다. 되돌리기는 아직 없다. QA 는 스텁만 보고 인수 테스트를 쓸 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `lib/ux_keys.dart`(새 파일): Key 상수 넷. 값은 ADR-0001 6절 그대로다(스텁이 아니라 최종 값).
  - `lib/counter/counter_controller.dart`(새 파일): `CounterController extends ValueNotifier<int>`, 생성자 `CounterController({int initialValue = 0})`. `increment()` 는 기존 동작(값 + 1)을 그대로 옮긴다. `decrement()`·`reset()` 은 본문이 빈 스텁이다(값을 바꾸지 않고 예외도 던지지 않는다).
  - `lib/counter/counter_screen.dart`(새 파일): `CounterScreen({super.key, this.initialValue = 0})`. State 가 `initState` 에서 컨트롤러를 만들고 `dispose` 에서 `dispose()` 한다. `ValueListenableBuilder<int>` 로 `Text('<value>', key: toy01CounterValue)` 를 그린다. 증가 버튼은 기존 위젯 종류(FloatingActionButton, `Icons.add`, tooltip `Increment`)를 그대로 두고 `key: toy01IncrementButton` 만 단다(ADR-0001 N 절). 감소 버튼은 `key: toy01DecrementButton` 을 단 버튼으로 두고 `onPressed` 는 스텁 `decrement()` 를 부른다. 기존 제목 문구와 안내 문구는 그대로 옮긴다.
  - `lib/main.dart`: `main()` 이 `runApp(const CounterApp())`. `CounterApp` 은 기존 `MyApp` 의 `MaterialApp`(title·theme 그대로)에 `home: CounterScreen()` 이다. `MyApp`·`MyHomePage`·`_MyHomePageState` 는 없앤다.
  - `test/widget_test.dart`: `MyApp` 을 `CounterApp` 으로만 바꾼다. 시험 이름과 관측 내용은 바꾸지 않는다. `acceptance` 태그를 달지 않는다.
- 명시적 제외 (non-goals):
  - 되돌리기 버튼(`toy01ResetButton` 을 단 위젯)을 그리지 않는다. REQ-toy-001 구현은 TASK-1 몫이다. 스텁 화면에 버튼이 없어야 TASK-0b 의 버튼 존재 확인이 assertion 으로 실패한다.
  - `reset()`·`decrement()` 의 실제 동작. TASK-1 몫이다.
  - `test/acceptance/` 아래 파일과 `dart_test.yaml`. QA(TASK-0b) 소유다.
  - `pubspec.yaml` 의존성 변경. 상태 관리 패키지를 들이지 않는다(ADR-0001 2절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - 기존 시험 `Counter increments smoke test`(`test/widget_test.dart`). 앱 진입 화면 값 `'0'`, `Icons.add` 탭 뒤 `'1'` 이 그대로 성립해야 한다.
  - `analysis_options.yaml` 의 `flutter_lints` 규칙.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: ADR-0001 6절 시그니처, UX Key 레지스트리 `epics/toy/ux/keys.md` 의 Key 값(입력 사본 밖이라 ADR-0001 6절 값을 정본으로 쓴다)

## 4. 검증 기준

- [ ] V1: `flutter analyze` 가 issue 0 건으로 끝난다(게이트 층 static, 로컬 게이트 첫 명령이자 CI job `CIC-0001 analyze` 와 같은 명령).
- [ ] V2: `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 에서 `test/widget_test.dart` 의 `Counter increments smoke test` 가 pass 이고 fail 0 이다(게이트 층 widget, 로컬 게이트 둘째 명령이자 CI job `CIC-0002 test` 와 같은 명령, ADR-0002 7절).
- [ ] V3: ADR-0001 6절의 공개 심볼이 모두 있다. `lib/ux_keys.dart` 의 `toy01ResetButton`·`toy01CounterValue`·`toy01IncrementButton`·`toy01DecrementButton` 값이 각각 `'ux.toy.01.reset_button'`·`'ux.toy.01.counter_value'`·`'ux.toy.01.increment_button'`·`'ux.toy.01.decrement_button'` 이고, `CounterController`(생성자·`increment`·`decrement`·`reset`), `CounterScreen`(`initialValue` 기본값 0), `CounterApp` 이 6절 경로에 있다. 확인 방법: 아래 V4 의 임시 시험이 이 심볼을 모두 import 해 컴파일된다.
- [ ] V4: 스텁 경계 확인. 세션 안에서만 돌리고 커밋하지 않는 임시 widget 시험으로 다음을 본다. `MaterialApp(home: CounterScreen(initialValue: 5))` 를 띄우면 `tester.widget<Text>(find.byKey(toy01CounterValue)).data` 가 `'5'` 이고, `find.byKey(toy01ResetButton)` 이 `findsNothing` 이며, `find.byKey(toy01IncrementButton)`·`find.byKey(toy01DecrementButton)` 이 각각 `findsOneWidget` 이고, `CounterController(initialValue: -3)..reset()` 의 `value` 가 `-3`(스텁) 이다. 결과를 PR 본문에 적는다.
- [ ] V5: `lib/` 와 `test/` 에 `MyApp`·`MyHomePage` 문자열이 0 건이다(`grep -rn "MyApp\|MyHomePage" lib test` 출력 없음).

## N. Notes

- 기존 앱에는 감소 버튼이 없다. ADR-0001 6절과 화면 명세 4절은 감소 버튼과 그 Key 를 요구하므로 이 task 가 Key 를 단 감소 버튼 자리를 만들고 동작은 TASK-1 이 채운다. PRD 용어집과 화면 명세는 감소 버튼을 "기존" 으로 적었으나 Source 에는 없었다. 상류와 Source 의 차이이고 이 계획은 ADR-0001 6절을 따른다.
- 기존 증가 버튼은 FloatingActionButton 이다. ADR-0001 N 절("기존 위젯 종류가 다르면 종류는 그대로 두고 Key 만 단다")에 따라 IconButton 으로 바꾸지 않는다.

### blocked 사유 (2026-10-09)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #2 · head 5ca6a68 · scope: {"git_only": [], "partial": false, "paths": 6, "role": "engineer", "violations": [{"kind": "read_only_wrote", "path": "pipeline.yaml", "repo": "product"}]} · 검증: sdlc_task_verify (2026-10-09)
