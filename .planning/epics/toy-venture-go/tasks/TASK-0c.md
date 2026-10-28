<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: toy-venture-go
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: medium
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI 골격 (.github/workflows/ci.yml)

## 1. 목적

대상 저장소에 CI 가 없다. 이 worktree 에는 `.github/` 가 없다. ADR-0004 7절의 CI 체크를 돌리는 workflow 를 만든다. 필수 체크 명령은 로컬 게이트와 같게 둔다. 인수 테스트는 비필수 job 으로만 돌린다.

- 연결되는 brief 능력: ADR-0004 7절(CIC-0001·0002 필수, CIC-0005 비필수)
- 끝나면: 모든 PR 에 필수 체크 둘이 돌고, 이 에픽의 인수 테스트 보고가 artifact 로 남는다

## 2. 범위

- 영향 파일(추정): `.github/workflows/ci.yml`(새 파일), `ultra.config.json`(확인만, 이미 맞으면 고치지 않는다).
- job 셋(job id 와 이름은 아래와 같고, 이름 앞머리의 CIC-ID 가 추적 앵커다):

| job id | job name | 명령 | 필수 |
|---|---|---|---|
| `analyze` | `CIC-0001 analyze` | `flutter analyze` | 필수 |
| `test` | `CIC-0002 test` | `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` | 필수 |
| `acceptance_toy_venture_go` | `CIC-0005 acceptance toy-venture-go` | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go` | 비필수 |

- 세 job 공통:
  - `ubuntu-latest` 에서 Flutter SDK 설정 뒤 `flutter pub get` 을 돌린다.
  - 권한은 `contents: read` 만 쓴다. 시크릿은 쓰지 않는다.
  - pull request 와 기본 브랜치 push 에서 돈다.
- CIC-0005 는 `if: always()` 로 보고 파일을 artifact 로 올린다. 아직 `test/acceptance/toy_venture_go` 가 없으면 테스트 명령은 건너뛰고 job 이 성공으로 끝나게 한다(디렉토리 존재 검사).
- 명시적 제외(non-goals):
  - 웹 빌드·서버 이미지 빌드·배포 명령(S6 범위)
  - 배포 시크릿
  - 다른 에픽의 CIC-0003(ADR-0002)·CIC-0004(ADR-0003) job
  - 브랜치 보호 설정(사람 몫)
- 건드리면 회귀 나는 것: `ultra.config.json` 의 `gates` 두 줄. 이미 ADR 7절 명령과 글자가 같다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: GitHub 저장소 브랜치 보호의 필수 체크에 `CIC-0001 analyze`·`CIC-0002 test` 를 넣는 일은 사람이 한다. CIC-0005 는 넣지 않는다.

## 4. 검증 기준

- [ ] V1: 필수 job 의 테스트 명령과 로컬 게이트 명령이 ADR-0004 7절 명령과 글자까지 같다.
  - 필수 job `test` 의 명령은 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이다.
  - `ultra.config.json` 의 `gates` 테스트 명령도 같은 글자다. `--exclude-tags acceptance` 로 인수 테스트를 뺀다.
  - `grep -F` 로 두 파일에서 같은 문자열을 찾는다.
- [ ] V2: 필수 job `analyze` 의 명령이 `flutter analyze` 이고 `ultra.config.json` 의 `gates` 첫 줄과 같다.
- [ ] V3: 인수 테스트 job 은 비필수다.
  - job id 는 `acceptance_toy_venture_go`, 이름은 `CIC-0005 acceptance toy-venture-go` 다. 둘 다 acceptance 를 품어 필수 체크에서 빠진다.
  - 명령은 위 표와 같다.
  - 보고 파일 artifact 단계가 `if: always()` 다.
- [ ] V4: 세 job 이름이 각각 `CIC-0001`·`CIC-0002`·`CIC-0005` 로 시작한다. 추적 앵커 anchored-by 가 job name 앞머리를 읽는다.
- [ ] V5: 이 task 의 PR 에서 세 job 이 모두 돈다. `analyze`·`test` 가 green 이다. 인수 테스트가 아직 없으면 `acceptance_toy_venture_go` 도 green 이다.

## N. Notes

- ADR-0004 7절은 ADR-0002 의 `ci.yml` 을 그대로 쓴다고 적었다. 하지만 이 에픽 브랜치에는 그 파일이 없다.
- 다른 에픽이 먼저 `ci.yml` 을 main 에 올렸으면 그 job 을 그대로 두고 CIC-0005 job 만 더한다. CIC-0001·0002 의 명령이 위 표와 다르면 막고 사람에게 묻는다.
