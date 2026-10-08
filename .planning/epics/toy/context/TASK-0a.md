---
doc-type: task-context
created: 2026-10-08
last-reviewed: 2026-10-08
status: active
epic-key: toy
task-id: TASK-0a
input-docs:
  - .planning/epics/toy/brief.md
related:
  - .planning/epics/toy/tasks/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-0a 구현 맥락

## 1. 상류 근거

- ADR-0001 6절 시그니처(정본, 그대로 옮김):

```
lib/ux_keys.dart
  const Key toy01ResetButton = Key('ux.toy.01.reset_button');
  const Key toy01CounterValue = Key('ux.toy.01.counter_value');
  const Key toy01IncrementButton = Key('ux.toy.01.increment_button');
  const Key toy01DecrementButton = Key('ux.toy.01.decrement_button');

lib/counter/counter_controller.dart
  class CounterController extends ValueNotifier<int>
  CounterController({int initialValue = 0}) : super(initialValue)
  void increment()   // value + 1
  void decrement()   // value - 1, 0 아래로 내려갈 수 있다
  void reset()       // value = 0, 동기, 직전 값과 관계없음, 예외를 던지지 않는다

lib/counter/counter_screen.dart
  class CounterScreen extends StatefulWidget
  const CounterScreen({super.key, this.initialValue = 0})
  final int initialValue
  // State 가 initState 에서 CounterController(initialValue: widget.initialValue) 를 만들고 dispose 에서 dispose() 한다

lib/main.dart
  void main()                // runApp(const CounterApp())
  class CounterApp extends StatelessWidget
  const CounterApp({super.key})   // MaterialApp(home: CounterScreen())
```

- ADR-0001 N 절: 기존 위젯 종류가 다르면 종류는 그대로 두고 Key 만 단다. 패키지 import 는 `pubspec.yaml` 이름(`sdlc_toy`)을 따른다.

## 2. Source 현재 상태(2026-10-08, 커밋 10202ba)

- `lib/main.dart` 한 파일에 `MyApp`(MaterialApp, title `'Flutter Demo'`, `ColorScheme.fromSeed(seedColor: Colors.deepPurple)`), `MyHomePage(title: 'Flutter Demo Home Page')`, `_MyHomePageState`(`int _counter`, `setState` 증가)가 있다.
- 화면: AppBar 제목, 가운데 Column(`'You have pushed the button this many times:'`, `'$_counter'` headlineMedium), FloatingActionButton(`Icons.add`, tooltip `'Increment'`).
- 감소 버튼은 없다.
- 기존 시험 `test/widget_test.dart`: `import 'package:sdlc_toy/main.dart'`, `pumpWidget(const MyApp())`, `find.text('0')`·`find.byIcon(Icons.add)`·`find.text('1')`.

## 3. 주의점

- 스텁 화면에 되돌리기 버튼을 두지 않는다. TASK-0b 의 red-first 가 버튼 존재 확인(assertion)에서 실패하도록 정한 경계다.
- `increment()` 는 스텁이 아니라 기존 동작을 옮긴 것이다. 기존 smoke test 가 계속 pass 해야 한다.

## N. Notes

_N/A_
