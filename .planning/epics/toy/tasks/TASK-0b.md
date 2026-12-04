<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-08
last-reviewed: 2026-10-09
status: done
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
evidence: verify-toy-TASK-0b-407fa6a1baf5
---

# TASK-0b: 인수 테스트 TC-toy-001~007 을 acceptance 태그로 스텁 대상에 쓴다(red-first)

## 1. 목적

승인된 테스트 계획의 TC 일곱을 `acceptance` 태그를 단 widget 시험으로 쓴다. 시험은 TASK-0a 스텁만 보고 쓰며, 스텁 대상으로 컴파일되고 assertion 으로 실패해야 한다. 태그 덕분에 필수 체크 `CIC-0002 test` 와 로컬 게이트는 이 시험을 빼고 green 으로 남고, 비필수 job `CIC-0003 acceptance` 만 이 시험을 돌린다. 구현 task(TASK-1)는 이 시험을 green 으로 만드는 것으로 끝을 판정한다.

- 연결되는 brief 능력 (Capability): S3 승인 DESIGN-toy 의 테스트 계획 1·2·3·4절(TC-toy-001~007, 게이트 층, 태그 선언)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능 변화는 없다. 구현 세션이 AC-toy-001~006·NFR-toy-01 의 충족 여부를 인수 시험 명령 하나로 판정할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/` 아래 시험 파일(파일 나눔은 QA 가 정한다). 파일마다 머리에 `@Tags(['acceptance'])` 와 `library;` 를 둔다(테스트 계획 1절 게이트 층). import 는 `lib/ux_keys.dart`·`lib/counter/counter_screen.dart`·`lib/main.dart` 의 공개 심볼만 쓴다(테스트 계획 1절, 4절).
  - `dart_test.yaml`(새 파일): `tags:` 아래 `acceptance:` 한 항목(테스트 계획 4절).
- 명시적 제외 (non-goals):
  - `lib/` 아래 코드. 스텁이 모자라면 고치지 않고 blocked 사유로 남긴다.
  - `integration_test/`. 테스트 계획이 integration 층을 두지 않았다.
  - `test/widget_test.dart` 등 기존 시험.
  - `CounterController` 를 직접 부르는 시험. 인수 시험은 화면을 거쳐 관측한다(테스트 계획 N 절).
  - `.github/workflows/ci.yml`·`ultra.config.json`. 인프라(TASK-0c) 소유다.
  - TC-ID 를 Dart 태그에 두는 것. 태그는 `acceptance` 하나뿐이다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `test/widget_test.dart` 의 `Counter increments smoke test`, 로컬 게이트와 `CIC-0002 test` 의 green.

## 3. 의존성

- 선행 task: TASK-0a(시험이 컴파일될 스텁)
- 외부 자원·결정: 테스트 계획 `epics/toy/test-plan.md` 2·3절의 TC 별 전제·동작·관측 결과, 1·4절의 태그·명령, ADR-0002 7절 CIC-0002·CIC-0003 명령

## 4. 검증 기준

- [ ] V1: 코드 앵커. `test/acceptance/` 의 시험 이름이 모두 TC-ID 로 시작하고 TC-toy-001~007 이 각각 한 개 이상 있다. TC-toy-007 은 표본 값(-3, 0, 5, 10, 1000)마다와 앱 진입점 경로마다 시험을 따로 두고 이름마다 `TC-toy-007` 을 앞머리에 둔다. 확인: `grep -rhoE "testWidgets\('TC-toy-00[1-7]" test/acceptance | sort | uniq -c` 에 001~007 이 모두 나온다.
- [ ] V2: 태그. `test/acceptance/` 의 모든 `.dart` 파일 머리에 `@Tags(['acceptance'])` 와 `library;` 가 있고(확인: `grep -L "@Tags(\['acceptance'\])" test/acceptance/*.dart` 출력이 0 줄), `dart_test.yaml` 의 `tags:` 에 `acceptance` 가 선언되어 있다. `acceptance` 밖의 태그는 없다.
- [ ] V3: 관측 내용이 테스트 계획과 같다. TC 마다 테스트 계획 2·3절의 관측 결과 항목(finder 와 기대값)이 `expect` 로 하나씩 있다. 예: TC-toy-005 는 `find.byType(Dialog)`·`find.byType(CupertinoAlertDialog)`·`find.byType(BottomSheet)`·`find.byType(SnackBar)` 가 `findsNothing`, `find.byType(CounterScreen)` 이 `findsOneWidget`, 카운터 값 표시가 `'0'` 이다. TC-toy-006·007 은 시험 본문에서 되돌리기 버튼 `tester.tap` 을 정확히 1 회만 부른다(준비 탭인 TC-toy-007 앱 진입점 경로의 증가 탭 3 회는 뺀다).
- [ ] V4: red-first(게이트 층 widget, CI job `CIC-0003 acceptance` 와 같은 명령). 스텁(TASK-0a) 위에서 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 을 돌리면 컴파일 오류가 0 건이고 TC-toy-001~007 시험이 모두 fail 이며, 실패 원인이 모두 `expect` 불일치(TestFailure)다. `StateError`·`FlutterError`(finder 가 위젯을 못 찾은 탭 등)로 실패한 시험이 0 건이다. 이를 위해 되돌리기 버튼을 탭하는 시험은 탭 앞에서 `expect(find.byKey(toy01ResetButton), findsOneWidget)` 로 먼저 확인한다(스텁에는 버튼이 없어 여기서 assertion 으로 실패한다). 확인: 시험 보고 `.dart_tool/ultra-acceptance-report.json` 의 실패 항목 error 문구.
- [ ] V5: 게이트 green(게이트 층 widget, 로컬 게이트 둘째 명령이자 CI job `CIC-0002 test` 와 같은 명령). 같은 Source 에서 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 fail 0 이고, 보고 `.dart_tool/ultra-test-report.json` 에 TC-ID 로 시작하는 시험이 0 건이며 `test/widget_test.dart` 의 `Counter increments smoke test` 는 pass 다.
- [ ] V6: `flutter analyze` 가 issue 0 건이다(로컬 게이트 첫 명령이자 CI job `CIC-0001 analyze` 와 같은 명령).

## N. Notes

- 게이트 층은 TC 일곱 모두 widget 이다(테스트 계획 1절). 인수 시험은 비필수 CI job `CIC-0003 acceptance` 가 돌리고, 필수 체크 `CIC-0002 test` 와 로컬 게이트는 `--exclude-tags acceptance` 로 뺀다(ADR-0002 7절, `ultra.config.json` `gates`).
- 태그를 한 파일이라도 빠뜨리면 그 시험이 필수 체크에 섞여 이 task 의 PR 이 `ci_red` 로 막힌다(테스트 계획 1절). V2·V5 가 이를 막는다.

### blocked 사유 (2026-10-09)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #3 · head 407fa6a · scope: {"git_only": [], "partial": false, "paths": 4, "role": "qa", "violations": [{"kind": "outside_owned", "path": ".planning/epics/toy/impl/TASK-0b.md", "repo": "source"}]} · 검증: sdlc_task_verify (2026-10-09)
