<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-08
last-reviewed: 2026-10-09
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

카운터 화면(UX-toy-01)에 되돌리기 버튼 하나를 더하고 한 번 누르면 확인 창 없이 카운터 값을 0 으로 바꾸는 에픽이다(REQ-toy-001~003, NFR-toy-01). 진입 웨이브는 ADR-0001 6절 스텁과 기존 이름 옮기기(TASK-0a), 테스트 계획 TC-toy-001~007 의 `acceptance` 태그 인수 테스트(TASK-0b), ADR-0002 7절 CI 골격 세 job(TASK-0c)이고, 머지 게이트(TASK-0m) 뒤 구현 task 하나(TASK-1)가 전부를 green 으로 만든다. 테스트 계획이 integration 층을 두지 않아 TASK-0d 는 없다.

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
| [TASK-0b](./TASK-0b.md) | 인수 테스트 TC-toy-001~007 을 acceptance 태그로 스텁 대상에 쓴다(red-first) | todo | TASK-0a | 6 |
| [TASK-0c](./TASK-0c.md) | CI 골격 .github/workflows/ci.yml(CIC-0001 analyze, CIC-0002 test, CIC-0003 acceptance) | todo | _N/A_ | 6 |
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
- must AC 덮기: AC-toy-001~006 은 TASK-1 V1~V6, NFR-toy-01 은 V7 이다. 모든 TC 의 게이트 층은 테스트 계획과 같은 widget(인수 시험, CIC-0003)이다.
- 기존 시험: Source 의 기존 시험은 `test/widget_test.dart` 의 `Counter increments smoke test` 하나다(테스트 계획 5절이 S4a 에 넘긴 확인). TASK-0a 가 `MyApp` 을 `CounterApp` 으로 바꾸고 TASK-0a·0b·1 의 V 가 이 시험의 pass 를 확인한다.
- 상류와 Source 의 차이: Source 에 감소 버튼이 없고 화면·앱 이름이 `MyHomePage`·`MyApp` 이었다. ADR-0001 3절 Risks 첫 행대로 TASK-0a 가 ADR 6절 이름으로 옮기고 감소 버튼은 ADR 6절 시그니처대로 TASK-0a(자리)·TASK-1(동작)이 만든다.
- 게이트와 인수 테스트: ADR-0002 7절(2026-10-08 S3 재개)대로 필수 체크 `CIC-0002 test` 와 로컬 게이트(`ultra.config.json` `gates`)는 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이고, 인수 테스트는 비필수 job `CIC-0003 acceptance`(`flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`)가 돌린다. TASK-0b 머지 뒤 TASK-1 이 끝날 때까지 CIC-0003 만 red 이고 필수 체크와 로컬 게이트는 green 이라 진입 웨이브가 `ci_red` 로 막히지 않는다. TASK-0c V1·V2 가 CI 필수 job 명령과 `gates` 테스트 명령을 둘 다 ADR 7절 명령에 맞춘다. `gates` 는 커밋 e950281 에서 이미 이 꼴이다.
- 지난 계획(INDEX-toy@1879854)과의 차이: S3 재개로 ADR-0002 7절에 CIC-0003 이 생기고 CIC-0002 가 인수 테스트를 빼며 테스트 계획이 `acceptance` 태그와 `dart_test.yaml` 선언을 정했다. 그에 맞춰 TASK-0b(태그·`dart_test.yaml`·명령 둘), TASK-0c(job 셋·`gates` 확인), TASK-0a·1(V 명령)을 고쳤다. task 구성과 의존성은 그대로다.
