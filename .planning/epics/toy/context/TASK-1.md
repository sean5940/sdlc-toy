---
doc-type: task-context
created: 2026-10-08
last-reviewed: 2026-10-09
status: active
epic-key: toy
task-id: TASK-1
input-docs:
  - .planning/epics/toy/brief.md
related:
  - .planning/epics/toy/tasks/TASK-1.md
supersedes: null
superseded-by: null
---

# TASK-1 구현 맥락

## 1. 상류 근거

- PRD(PRD-toy): REQ-toy-001 버튼 하나를 보인다, REQ-toy-002 누르면 직전 값과 관계없이 0, REQ-toy-003 확인 창 없음, NFR-toy-01 탭 1 회 이하. AC-toy-001~006 은 시작 값 5·-3·0·10 에서 관측한다. 범위 밖: 되돌리기 취소·이력·확인 창, 감소의 음수 동작 변경.
- UXDR-0001: 라벨 `되돌리기` 텍스트 버튼 하나, 아이콘 없음, 늘 눌림(0 에서도), 증가·감소 버튼 줄 아래 따로. 스낵바·바텀시트·대화상자 없음. 같은 화면에 머문다.
- ADR-0001 2절: `reset()` 은 동기로 값을 0 으로 둔다. 이미 0 이면 `ValueNotifier` 가 리스너를 부르지 않는다. 버튼은 `TextButton(key: toy01ResetButton, onPressed: …, child: Text('되돌리기'))`. 화면은 `ValueListenableBuilder<int>`. 새 패키지 없음.
- 화면 명세 UX-toy-01 3절: 카운터 값 표시는 단위·접두어 없는 정수 문자열.

## 2. Source 현재 상태

- TASK-0a 뒤: `lib/ux_keys.dart`·`lib/counter/counter_controller.dart`·`lib/counter/counter_screen.dart`·`lib/main.dart` 가 ADR 6절 이름으로 있다. `reset()`·`decrement()` 는 빈 스텁이고 화면에 되돌리기 버튼이 없다. 증가는 기존 FloatingActionButton 이다.
- TASK-0b 뒤: `test/acceptance/` 에 `acceptance` 태그를 단 TC-toy-001~007 시험이 있고 `flutter test --tags acceptance …` 에서 red 다. `dart_test.yaml` 이 태그를 선언한다.
- TASK-0c 뒤: CI job 셋(`CIC-0001 analyze`·`CIC-0002 test` 필수, `CIC-0003 acceptance` 비필수). 로컬 게이트 `gates` 는 `flutter analyze` 와 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이다.

## 3. 주의점

- `test/acceptance/`·`dart_test.yaml` 은 QA 소유라 고치지 않는다.
- 로컬 게이트는 인수 시험을 빼고 돈다. 끝을 판정할 때 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 을 따로 돌려 TC-toy-001~007 이 모두 pass 인지 본다(TASK-1 V8).
- `test/counter/` 아래 엔지니어 시험에는 `acceptance` 태그를 달지 않는다. 달면 로컬 게이트가 그 시험을 돌리지 않는다.
- `find.text('0')` 를 쓰는 기존 smoke test 가 있으므로 화면에 `'0'`·`'1'` 문자열을 새로 그리지 않는다.

## N. Notes

_N/A_
