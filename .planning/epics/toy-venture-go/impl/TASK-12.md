<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: draft
epic-key: toy-venture-go
task-id: TASK-12
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-12.md
  - .planning/epics/toy-venture-go/context/TASK-11.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-12 날짜 칸 띠 관측을 인수 테스트에 더한다 (TC-011·013·038)

## 판정 요약

- 만드는 것: 인수 테스트 세 파일의 TC-011·013·038 시험 안에 `context/TASK-11.md` 4절의 굵은 관측을 단언과 상태로 더한다. 새 `testWidgets` 는 없다.
- 지금 판정할 것: 없음. task 2절 규칙과 4절 V 를 그대로 따랐다.
- 남은 위험: TC-038 (마) 상태는 지금 화면(띠 없음)에서도 통과한다. task Notes 대로 띠를 넣은 뒤의 green 은 TASK-14 가 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: TC-011 의 `stripDates` 단언에는 화면과 같은 연차 2일로 계산한 계획을 넘긴다. 기존 연차 25일 계획은 `end` 상한 단언에 그대로 둔다. 둘 다 05-01~05-04 구간이지만 화면이 보여 주는 계획과 같은 입력을 쓰는 편이 관측 문장("그 4일 구간")에 가깝다.
- A2: TC-013 의 9일 계획은 `cal006` 자료에 05-06·05-07 휴업일을 더하고 연차 4일로 `planBreak` 를 불러 얻는다. 화면이 보정 뒤 계산하는 입력과 같다.
- A3: TC-038 (마)는 360 폭이라 버튼이 화면 밖일 수 있다. `openResult`·`tapClosureButton` 대신 `ensureVisible` 뒤 탭하는 같은 파일의 방식을 따른다. 상태 도달은 `toyVentureGo02BreakRange` 가 9일 구간인지로 확인한다.
- A4: 스텁 `dayKind`(늘 school)·`stripDates`(빈 목록)는 예외를 던지지 않아 감쌀 필요 없이 단언 불일치로 red 가 된다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/toy_venture_go/plan_result_test.dart` | 수정 | TC-011 에 `stripDates`·`dayKind` 단언 | read |
| `test/acceptance/toy_venture_go/closure_override_test.dart` | 수정 | TC-013 에 열네 칸 `stripDates`·`함께 쉬는 9일` 단언 | read |
| `test/acceptance/toy_venture_go/layout_test.dart` | 수정 | TC-038 에 (마) 상태 | read |

**손대지 말 것**: `lib/**`, `harness.dart`·`fakes.dart`, 같은 파일의 다른 TC 시험.

## 3. Commit 로드맵

검증은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 와 CIC-0005 명령이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 날짜 칸 띠 관측을 인수 테스트에 더한다 | 2절 세 파일 | gate_verify + CIC-0005 red-first |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | 세 시험의 단언을 context 4절 굵은 문장과 대조 | 칸 날짜·null 개수·종류 넷·문구가 문장과 같다 |
| V2 | 1 | widget | CIC-0005 명령, TC-011·013 이 `TestFailure` 로만 실패 | 컴파일 오류 0건 |
| V3 | 1 | static | 세 파일에서 TC-011·013·038 `testWidgets` 수가 각 1 | - |
| V4 | 1 | unit | gate_verify 의 `--exclude-tags acceptance` green | 세 파일이 실행 목록에 없다 |
| V5 | 1 | static | gate_verify 의 `flutter analyze` 0건 | - |

## 5. 리스크·트레이드오프

- 리스크: (마) 상태가 지금도 green 이라 띠 넘침 회귀를 이 task 에서는 못 본다. 대응: TASK-14 V 가 본다(task Notes).
- fan-in: 공용 도우미를 바꾸지 않았다. graphify skip 사유: 테스트 시험 본문만 바꿈.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · widget 세 시험에 context 4절 굵은 관측을 단언으로 더함(TC-011 일곱 칸·종류 넷, TC-013 열네 칸·「함께 쉬는 9일」, TC-038 (마) 뒤 `takeException` null). V2 충족 · widget CIC-0005 명령을 TASK-11 스텁 위에서 돌려 34 통과 2 실패, 실패 둘은 TC-toy-venture-go-011(`stripDates` 빈 목록)·TC-toy-venture-go-013(`함께 쉬는 9일` 0건) `TestFailure`, 컴파일 오류 0건. V3 충족 · static 세 파일 grep 수 각 1. V4 충족 · unit gate_verify green(tests_run=249 skipped=0), acceptance 태그 제외. V5 충족 · static gate_verify `flutter analyze` green | skip: 시험 본문만 바꿈 | red-first 로 갈음(스텁 위 TestFailure 확인) | 테스트: TC-toy-venture-go-011 학사일정 자료 뒤 날짜는 미공개로 표시하고 계산에서 뺀다, TC-toy-venture-go-013 휴업일 둘을 더하면 9일 구간으로 바뀌고 다시 들어와도 남는다, TC-toy-venture-go-038 360 논리 픽셀 너비에서 화면 넷이 넘치지 않는다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 변경이 시험 셋에 단언을 더하는 일뿐이라 impl-plan·impl-worker subagent 를 띄우지 않고 워커 세션이 직접 썼다.
- `flutter pub get` 이 `analysis_options.yaml` 에 `web/**` 를 더하지만 이 task 범위 밖이라 커밋하지 않았다.
