<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-08
last-reviewed: 2026-10-08
status: done
epic-key: toy
task-id: TASK-0m
deps: [TASK-0a, TASK-0b, TASK-0c]
kind: gate
owner: null
risk: low
input-docs:
  - .planning/epics/toy/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-toy-TASK-0m
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·0b·0c)가 모두 머지된 뒤에만 구현 웨이브가 열리게 한다. 워커가 claim 하지 않는다. L0 가 머지를 확인하고 테스트 실행 환경 잠금 해시를 쓴 뒤 done 으로 연다.

- 연결되는 brief 능력 (Capability): _N/A_ (파이프라인 게이트)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task(TASK-1)를 claim 할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음. 코드 변경이 없다.
- 명시적 제외 (non-goals): 워커 claim, 코드·시험 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0b, TASK-0c
- 외부 자원·결정: 진입 웨이브 PR 머지(사람)

## 4. 검증 기준

- [ ] V1: TASK-0a·0b·0c 의 PR 이 모두 `epic/toy` 에 머지되어 있다. 확인: 상태 디렉토리 `S4b.merges.json` 에 세 task 의 지금 PR 번호 머지가 있다.
- [ ] V2: 원장에 `gate_task_done` 행(id `gate-toy-TASK-0m`)이 있고 `stages/toy/S4b.lock.json` 에 테스트 실행 환경 잠금 해시가 있다. 이 행을 `--evidence` 로 붙여 done 이 쓰였다.

## N. Notes

- TASK-0d(테스트 실행 환경)는 만들지 않았다. 테스트 계획 1·4절이 integration 층을 두지 않았다.
