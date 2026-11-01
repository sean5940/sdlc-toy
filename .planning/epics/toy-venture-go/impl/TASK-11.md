<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: draft
epic-key: toy-venture-go
task-id: TASK-11
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-11.md
  - .planning/epics/toy-venture-go/context/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-11 날짜 칸 띠 계산 함수 스텁 (DayKind·dayKind·stripDates)

## 판정 요약

- 만드는 것: `break_planner.dart` 에 `DayKind`(값 넷)·`dayKind`·`stripDates` 를 `context/TASK-11.md` 2절 시그니처 그대로 더한다. `dayKind` 는 늘 `DayKind.school`, `stripDates` 는 `const []` 를 돌려준다.
- 지금 판정할 것: 없음. task 2절 스텁 규칙을 그대로 따랐다.
- 남은 위험: 없음. 기존 함수(`planBreak`·`breakHints`·`upcomingClosures`)와 클래스는 손대지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 시그니처 기준은 `context/TASK-11.md` 2절이다. 새 선언은 `upcomingClosures` 앞에 둔다(파일 안 위치는 동작과 무관).
- A2: V2 는 테스트 작성이 non-goal 이라 TASK-0a 와 같이 임시 점검 테스트를 한 번 돌리고 지운다. 상시 확인은 TASK-12 인수 테스트가 맡는다.
- A3: 결함 수정이 아니라 근본 원인 표는 없다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/core/break_planner.dart` | 수정(선언 추가) | `DayKind`, `dayKind`, `stripDates` | read |

**손대지 말 것**: 같은 파일의 `planBreak`·`breakHints`·`upcomingClosures`·`BreakPlan`·`BreakHint`, `firebase.json`·`tool/`·`web_holiday_planner/`·`Dockerfile.holiday_planner_server`, `test/` 아래 영구 테스트(TASK-12 몫).

## 3. Commit 로드맵

검증은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 한 줄이다. 결함 종류 다섯 중 어느 것도 새로 쓰지 않아(고정값 반환뿐) 포함 파일에 테스트가 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 날짜 칸 띠 계산 함수 스텁 | `lib/holiday_planner/core/break_planner.dart` | gate_verify + V2 임시 점검 + V4 인수 테스트 명령 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | gate_verify 의 `flutter analyze` 0건. 시그니처를 context 2절과 대조 | `DayKind` 값 순서 weekend·holiday·closure·school, `dayKind`·`stripDates` 시그니처가 context 2절과 같다 |
| V2 | 1 | unit | 임시 `test/tmp_stub_check_test.dart` 로 `stripDates(plan, null)` 빈 목록, `dayKind(2027-05-01)` 가 school, enum 순서를 단언한 뒤 지운다 | 스텁이 규칙을 구현하지 않는다 |
| V3 | 1 | unit | gate_verify 의 `flutter test --exclude-tags acceptance` green | 기존 단위 시험이 그대로 지난다 |
| V4 | 1 | widget·integration | CIC-0005 명령을 task 브랜치에서 돌린다 | 결과가 epic root 끝과 같다 |

## 5. 리스크·트레이드오프

- 리스크: 쓰지 않는 매개변수 린트. 대응: Dart 린트는 쓰지 않는 매개변수를 잡지 않는다. gate_verify analyze 로 확인.
- fan-in: 새 공개 심볼 추가뿐이라 기존 호출자가 없다. graphify skip 사유: 기존 심볼 변경 없음.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static gate_verify(flutter analyze) green, 시그니처를 context 2절과 대조함. V2 충족 · unit 임시 점검 test/tmp_stub_check_test.dart(stripDates 빈 목록, dayKind 2027-05-01 school, enum 순서)를 gate_verify 로 돌려 tests_run=250 green 후 삭제. V3 충족 · unit gate_verify green(tests_run=250 skipped=0, 임시 점검 포함). V4 충족 · CIC-0005 명령을 task 브랜치에서 돌려 36건 모두 통과. 인수 테스트 파일과 계산 함수 셋을 바꾸지 않았으므로 epic root 끝과 같은 결과다(epic root 에서 따로 돌리지는 않음) | skip: 새 선언 추가뿐, 기존 심볼 변경 없음 | 해당 없음(결함 수정 아님) | 테스트: 임시 점검 후 삭제(영구 테스트 없음, TASK-12 몫)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 변경이 한 파일 선언 셋뿐이라 impl-plan·impl-worker subagent 를 띄우지 않고 워커 세션이 직접 썼다.
