<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-0m
deps: [TASK-0a, TASK-0b, TASK-0c, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·0b·0c·0d)의 PR 이 모두 에픽 브랜치에 머지될 때까지 구현 task 를 막는다. 워커는 이 task 를 claim 하지 않는다. L0 가 머지를 확인해 done 을 쓴다.

- 연결되는 brief 능력: 진입 웨이브에서 구현 웨이브로 넘어가는 머지 필수 규칙
- 끝나면: 구현 task 가 스텁·인수 테스트·CI·실행 환경이 갖춰진 에픽 브랜치 위에서 시작한다

## 2. 범위

- 영향 모듈: 없음. 코드를 바꾸지 않는다.
- 명시적 제외(non-goals): 구현과 테스트 작성.
- 건드리면 회귀 나는 것: 없음.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0b, TASK-0c, TASK-0d
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: TASK-0a·0b·0c·0d 의 PR 이 모두 `epic/toy-venture-go-r2` 에 머지돼 있다. 각 PR 의 머지 커밋이 에픽 브랜치 끝의 조상이다.
- [ ] V2: 머지 뒤 에픽 브랜치 끝에서 필수 체크 `CIC-0001 analyze`·`CIC-0002 test`·`CIC-0006 web typecheck`·`CIC-0007 web lint`·`CIC-0008 web test` 가 green 이다.

## N. Notes

_N/A_
