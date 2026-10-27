<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-27
last-reviewed: 2026-10-27
status: todo
epic-key: toy-lite-forced
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: medium
decided-by: [ADR-0003]
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
  - .planning/epics/toy-lite-forced/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI 골격 workflow

## 1. 목적

대상 Source 저장소에 `.github/workflows/` 가 없다. ADR-0003 7절은 ADR-0002 의 `.github/workflows/ci.yml` 하나를 그대로 쓰고 이 에픽의 인수 테스트 job CIC-0004 를 더한다고 정했다. 이 task 가 그 workflow 를 만든다.

- 연결되는 brief 능력 (Capability): S3 ADR-0003 7절(CI 체크)과 그것이 가리키는 ADR-0002 필수 체크 CIC-0001·CIC-0002.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: PR 마다 로컬 게이트와 같은 명령의 필수 체크 둘이 돌고 인수 테스트는 비필수 job 으로 따로 돈다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml` 새 파일 하나.
- 명시적 제외 (non-goals): 브랜치 보호 설정(사람이 GitHub 에서 한다), 웹 빌드·배포 job(ADR-0003 7절이 S6 범위로 뺐다), `ultra.config.json` 수정(이미 ADR 7절 명령이다), 시험 코드.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `ultra.config.json` 의 `gates` 두 명령.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: GitHub Actions 호스트 러너 `ubuntu-latest`, Flutter SDK 설치 action. job 이름·명령은 context/TASK-0c.md 의 표가 정본이다.

## 4. 검증 기준

- [ ] V1: `.github/workflows/ci.yml` 이 있고 `pull_request` 와 `push` 에서 돌며 workflow 수준 `permissions` 가 `contents: read` 하나다. 시크릿 참조(`secrets.`)가 0개다.
- [ ] V2: 필수 체크 job 둘이 있다. 이름이 `CIC-0001` 로 시작하는 job 의 실행 명령이 `flutter analyze`, 이름이 `CIC-0002` 로 시작하는 job 의 실행 명령이 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이고 각각 `ultra.config.json` 의 `gates[0]`·`gates[1]` 과 글자까지 같다(ADR-0003 7절). 두 job 이름과 id 에 `acceptance` 가 없다.
- [ ] V3: CI 필수 job 의 테스트 명령(CIC-0002)과 Source `ultra.config.json` 의 `gates` 테스트 명령이 둘 다 ADR 7절의 `--exclude-tags acceptance` 꼴이다. `git diff ultra.config.json` 이 비어 있다.
- [ ] V4: 인수 테스트 job 이 있다. job id `acceptance_toy_lite_forced`, 이름 `CIC-0004 acceptance toy-lite-forced`, 명령 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced` 이고 보고 파일을 `if: always()` 로 artifact 에 올린다. context/TASK-0c.md 의 CIC-0003 job 도 id·이름에 `acceptance` 가 들고 보고 경로가 CIC-0002·CIC-0004 와 다르다.
- [ ] V5: 모든 job 이 `ubuntu-latest` 에서 Flutter SDK 를 설치하고 `flutter pub get` 을 테스트·분석 명령보다 먼저 돈다. CIC-0002 보고 `.dart_tool/ultra-test-report.json` 도 `if: always()` artifact 로 올린다.
- [ ] V6: 이 task 의 PR 에서 CIC-0001·CIC-0002 job 이 green 이다. 인수 테스트 job(CIC-0003·CIC-0004)은 비필수라 결과를 묻지 않는다(TASK-0a 와 병렬이라 인수 테스트 디렉토리가 아직 없을 수 있다).

## N. Notes

- ADR-0002 원문이 이 S4a 입력 사본에 없다. CIC-0001·CIC-0002 의 명령은 ADR-0003 7절이 옮긴 값이고 job id 와 이름 뒷부분, CIC-0003 의 명령은 context/TASK-0c.md 의 제안값이다. INDEX N절 열린 점을 본다.
