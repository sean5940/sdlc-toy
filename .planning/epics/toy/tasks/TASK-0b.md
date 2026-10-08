<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-08
last-reviewed: 2026-10-08
status: todo
epic-key: toy
task-id: TASK-0b
deps: [TASK-0a]
kind: scaffold
owner: qa
risk: low
authors: [TC-toy-001, TC-toy-002, TC-toy-003, TC-toy-004, TC-toy-005, TC-toy-006, TC-toy-007]
input-docs:
  - .planning/epics/toy/brief.md
related:
  - .planning/epics/toy/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# TASK-0b: 인수 테스트 TC-toy-001~007 을 스텁 대상으로 쓴다(red-first)

## 1. 목적

승인된 테스트 계획의 TC 일곱을 widget 시험으로 쓴다. 시험은 TASK-0a 스텁만 보고 쓰며, 스텁 대상으로 컴파일되고 assertion 으로 실패해야 한다. 구현 task(TASK-1)는 이 시험을 green 으로 만드는 것으로 끝을 판정한다.

- 연결되는 brief 능력 (Capability): S3 승인 DESIGN-toy 의 테스트 계획 2·3절(TC-toy-001~007)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능 변화는 없다. 구현 세션이 AC-toy-001~006·NFR-toy-01 의 충족 여부를 시험 하나로 판정할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `test/acceptance/` 아래 시험 파일(파일 나눔은 QA 가 정한다). import 는 `lib/ux_keys.dart`·`lib/counter/counter_screen.dart`·`lib/main.dart` 의 공개 심볼만 쓴다(테스트 계획 1절, 4절).
- 명시적 제외 (non-goals):
  - `lib/` 아래 코드. 스텁이 모자라면 고치지 않고 blocked 사유로 남긴다.
  - `integration_test/`. 테스트 계획이 integration 층을 두지 않았다.
  - `test/widget_test.dart` 등 기존 시험.
  - `CounterController` 를 직접 부르는 시험. 인수 시험은 화면을 거쳐 관측한다(테스트 계획 N 절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `test/widget_test.dart` 의 `Counter increments smoke test`.

## 3. 의존성

- 선행 task: TASK-0a(시험이 컴파일될 스텁)
- 외부 자원·결정: 테스트 계획 `epics/toy/test-plan.md` 2·3절의 TC 별 전제·동작·관측 결과

## 4. 검증 기준

- [ ] V1: 코드 앵커. `test/acceptance/` 의 시험 이름이 모두 TC-ID 로 시작하고 TC-toy-001~007 이 각각 한 개 이상 있다. TC-toy-007 은 표본 값(-3, 0, 5, 10, 1000)마다와 앱 진입점 경로마다 시험을 따로 두고 이름마다 `TC-toy-007` 을 앞머리에 둔다. 확인: `grep -rhoE "testWidgets\('TC-toy-00[1-7]" test/acceptance | sort | uniq -c` 에 001~007 이 모두 나온다.
- [ ] V2: 관측 내용이 테스트 계획과 같다. TC 마다 테스트 계획 2·3절의 관측 결과 항목(finder 와 기대값)이 `expect` 로 하나씩 있다. 예: TC-toy-005 는 `find.byType(Dialog)`·`find.byType(CupertinoAlertDialog)`·`find.byType(BottomSheet)`·`find.byType(SnackBar)` 가 `findsNothing`, `find.byType(CounterScreen)` 이 `findsOneWidget`, 카운터 값 표시가 `'0'` 이다. TC-toy-006·007 은 시험 본문에서 되돌리기 버튼 `tester.tap` 을 정확히 1 회만 부른다(준비 탭인 TC-toy-007 앱 진입점 경로의 증가 탭 3 회는 뺀다).
- [ ] V3: red-first. 스텁(TASK-0a) 위에서 `flutter test --file-reporter json:.dart_tool/ultra-test-report.json` 을 돌리면 컴파일 오류가 0 건이고 `test/acceptance/` 의 TC-toy-001~007 시험이 모두 fail 이며, 실패 원인이 모두 `expect` 불일치(TestFailure)다. `StateError`·`FlutterError`(finder 가 위젯을 못 찾은 탭 등)로 실패한 시험이 0 건이다. 이를 위해 되돌리기 버튼을 탭하는 시험은 탭 앞에서 `expect(find.byKey(toy01ResetButton), findsOneWidget)` 로 먼저 확인한다(스텁에는 버튼이 없어 여기서 assertion 으로 실패한다). 확인: 시험 보고 `.dart_tool/ultra-test-report.json` 의 실패 항목 error 문구.
- [ ] V4: 회귀. 같은 실행에서 `test/widget_test.dart` 의 `Counter increments smoke test` 는 pass 다.
- [ ] V5: `flutter analyze` 가 issue 0 건이다(CI job `CIC-0001 analyze` 와 같은 명령).

## N. Notes

- 게이트 층은 TC 일곱 모두 widget 이다(테스트 계획 1절). 로컬 게이트 `flutter test --file-reporter json:.dart_tool/ultra-test-report.json` 과 CI job `CIC-0002 test` 가 돌린다.
- 이 task 를 머지하면 TASK-1 이 끝날 때까지 `flutter test` 가 red 다. 진입 웨이브 머지와 CI 필수 체크 사이의 처리는 INDEX N 절에 적었다.
