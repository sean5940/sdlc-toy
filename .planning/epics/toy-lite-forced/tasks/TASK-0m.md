<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-27
last-reviewed: 2026-10-27
status: todo
epic-key: toy-lite-forced
task-id: TASK-0m
deps: [TASK-0a, TASK-0c]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·TASK-0c)의 PR 이 epic root 에 모두 머지된 뒤에만 구현 task 가 시작되게 막는다(ADR-0009 2.3). 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.

- 연결되는 brief 능력 (Capability): 해당 없음(파이프라인 게이트).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task TASK-1·TASK-2 가 스텁·인수 테스트·CI 가 들어간 epic root 위에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음. 코드와 문서를 바꾸지 않는다.
- 명시적 제외 (non-goals): 모든 코드 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0c.
- 외부 자원·결정: L0 tick 의 머지 감지.

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0c 의 PR 이 모두 epic root 브랜치 `epic/toy-lite-forced` 에 머지됐다(L0 머지 감지가 확인한다).
- [ ] V2: 머지 뒤 epic root 에서 `flutter test --tags acceptance … test/acceptance/toy_lite_forced` 의 TC 별 테스트 수가 진입 웨이브 잠금 기록에 얼려져 있다(L0 진입 웨이브 해제가 기록한다).

## N. Notes

_N/A_
