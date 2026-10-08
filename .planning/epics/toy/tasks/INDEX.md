<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-08
last-reviewed: 2026-10-08
status: active
epic-key: toy
input-docs:
  - .planning/epics/toy/brief.md
related: []
supersedes: null
superseded-by: null
---

# toy — Task Index

## 1. 개요

카운터 화면(UX-toy-01)에 되돌리기 버튼 하나를 더하고 한 번 누르면 확인 창 없이 카운터 값을 0 으로 바꾸는 에픽이다(REQ-toy-001~003, NFR-toy-01). 진입 웨이브는 ADR-0001 6절 스텁과 기존 이름 옮기기(TASK-0a), 테스트 계획 TC-toy-001~007 인수 테스트(TASK-0b), ADR-0002 7절 CI 골격(TASK-0c)이고, 머지 게이트(TASK-0m) 뒤 구현 task 하나(TASK-1)가 전부를 green 으로 만든다. 테스트 계획이 integration 층을 두지 않아 TASK-0d 는 없다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync toy     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify toy   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0001 6절 인터페이스 스텁과 기존 화면 이름 옮기기 | todo | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 인수 테스트 TC-toy-001~007 을 스텁 대상으로 쓴다(red-first) | todo | TASK-0a | 5 |
| [TASK-0c](./TASK-0c.md) | CI 골격 .github/workflows/ci.yml(CIC-0001 analyze, CIC-0002 test) | todo | _N/A_ | 4 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0c | 2 |
| [TASK-1](./TASK-1.md) | 카운터 화면 되돌리기 버튼과 CounterController 동작 구현 | todo | TASK-0a, TASK-0m | 13 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0b
  ↓
TASK-0m   (kind: gate, 진입 웨이브 0a·0b·0c 머지 확인)
  ↓
TASK-1
```

## N. Notes

- 소유: TASK-0a·TASK-1 엔지니어, TASK-0b QA, TASK-0c 인프라, TASK-0m 은 L0(워커 claim 없음).
- 추적: TASK-1 이 REQ-toy-001·002·003, NFR-toy-01, UX-toy-01 을 implements 하고 TC-toy-001~007 에 tested-by 로 이어진다. TC-toy-001~007(모두 widget)은 TASK-0b 가 authors 한다.
- must AC 덮기: AC-toy-001~006 은 TASK-1 V1~V6, NFR-toy-01 은 V7 이다. 모든 TC 의 게이트 층은 테스트 계획과 같은 widget 이다.
- 기존 시험: Source 의 기존 시험은 `test/widget_test.dart` 의 `Counter increments smoke test` 하나다(테스트 계획 5절이 S4a 에 넘긴 확인). TASK-0a 가 `MyApp` 을 `CounterApp` 으로 바꾸고 TASK-0a·0b·1 의 V 가 이 시험의 pass 를 확인한다.
- 상류와 Source 의 차이: Source 에 감소 버튼이 없고 화면·앱 이름이 `MyHomePage`·`MyApp` 이었다. ADR-0001 3절 Risks 첫 행대로 TASK-0a 가 ADR 6절 이름으로 옮기고 감소 버튼은 ADR 6절 시그니처대로 TASK-0a(자리)·TASK-1(동작)이 만든다.
- 열린 점: ADR-0002 는 `flutter test` 전체를 CI 필수 체크 `CIC-0002 test` 하나로 둔다. TASK-0b 를 머지하면 TASK-1 이 끝날 때까지 이 체크가 red 다. pipeline.md 8절의 `ci_required.py` 는 acceptance job 을 필수 체크에서 빼는데 ADR-0002 에는 그런 job 이 없어서, S4b task 검증이 TASK-0b PR 을 `ci_red` 로 막을 수 있다. 진입 웨이브 머지 순서(0c 를 0b 보다 먼저 머지)와 TASK-0b PR 의 red 체크 처리는 S4b 사람 머지 판단에 남긴다. 막히면 ADR-0002 를 고치는 CR(acceptance job 분리)이 길이다. 이 계획은 ADR-0002 에 없는 acceptance 전용 job 을 들이지 않는다.
