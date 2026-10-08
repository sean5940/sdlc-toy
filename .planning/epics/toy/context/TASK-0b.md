---
doc-type: task-context
created: 2026-10-08
last-reviewed: 2026-10-09
status: active
epic-key: toy
task-id: TASK-0b
input-docs:
  - .planning/epics/toy/brief.md
related:
  - .planning/epics/toy/tasks/TASK-0b.md
supersedes: null
superseded-by: null
---

# TASK-0b 구현 맥락

## 1. 상류 근거

- 테스트 계획 `epics/toy/test-plan.md`(S3 승인 DESIGN-toy) 2·3절이 TC 별 전제·동작·관측 결과의 정본이다. 요약:

| TC | verifies | 시작 | 핵심 관측 |
|---|---|---|---|
| TC-toy-001 | AC-toy-001 | `const CounterApp()` | 되돌리기 버튼 Key·라벨 각 1 개, `onPressed` non-null |
| TC-toy-002 | AC-toy-002 | `initialValue: 5` | 탭 1 회 뒤 `'0'` |
| TC-toy-003 | AC-toy-003 | `initialValue: -3` | 탭 1 회 뒤 `'0'` |
| TC-toy-004 | AC-toy-004 | `initialValue: 0` | `'0'`, 예외·ErrorWidget·Dialog·BottomSheet·SnackBar 없음 |
| TC-toy-005 | AC-toy-005 | `initialValue: 5` | Dialog·CupertinoAlertDialog·BottomSheet·SnackBar 없음, CounterScreen 1 개, `'0'` |
| TC-toy-006 | AC-toy-006 | `initialValue: 10` | 되돌리기 탭 정확히 1 회 뒤 `'0'` |
| TC-toy-007 | NFR-toy-01 | 표본 -3·0·5·10·1000, 앱 진입점 | 탭 1 회 뒤 `'0'`, Dialog·BottomSheet 없음. 앱 진입점은 증가 3 회로 `'3'` 뒤 되돌리기 1 회 |

- 공통 관측: 표시는 `tester.widget<Text>(find.byKey(toy01CounterValue)).data`. 탭은 `tester.tap(find.byKey(toy01ResetButton))` 뒤 `pumpAndSettle()`.
- 코드 앵커: 시험 이름 문자열 앞머리에 TC-ID. Dart 태그에는 두지 않는다.
- 태그(테스트 계획 1·4절): `test/acceptance/` 의 파일마다 머리에 `@Tags(['acceptance'])` 와 `library;`. `dart_test.yaml` 에 `tags:` 아래 `acceptance:` 를 선언한다. 태그 이름은 `acceptance` 하나뿐이다.
- 명령(ADR-0002 7절):

| 쓰임 | 명령 | 보고 |
|---|---|---|
| 인수 시험(CIC-0003, 비필수) | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` | `.dart_tool/ultra-acceptance-report.json` |
| 로컬 게이트·필수 체크(CIC-0002) | `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` | `.dart_tool/ultra-test-report.json` |

## 2. Source 현재 상태

- 스텁(TASK-0a) 뒤 화면에는 카운터 값 표시·증가·감소 버튼이 있고 되돌리기 버튼은 없다. `reset()`·`decrement()` 는 값을 바꾸지 않는다. `increment()` 는 동작한다.
- `dart_test.yaml` 과 `test/acceptance/` 는 아직 없다(2026-10-09, 커밋 8c0046d). 기존 시험은 `test/widget_test.dart` 하나이고 태그가 없다.

## 3. 주의점

- red-first 판정은 assertion 실패만 인정한다. 되돌리기 탭 앞에 `expect(find.byKey(toy01ResetButton), findsOneWidget)` 를 두어 스텁에서 `tester.tap` 이 finder 예외로 실패하지 않게 한다.
- 태그를 한 파일이라도 빠뜨리면 그 시험이 `--exclude-tags acceptance` 명령에 섞여 로컬 게이트와 필수 체크가 red 가 된다.

## N. Notes

_N/A_
