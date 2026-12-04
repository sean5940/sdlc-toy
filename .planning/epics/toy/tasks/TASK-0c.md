<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-08
last-reviewed: 2026-10-09
status: done
epic-key: toy
task-id: TASK-0c
deps: []
kind: scaffold
owner: infra
risk: low
decided-by: [ADR-0002]
input-docs:
  - .planning/epics/toy/brief.md
related:
  - .planning/epics/toy/context/TASK-0c.md
supersedes: null
superseded-by: null
evidence: verify-toy-TASK-0c-bedc8618252c
---

# TASK-0c: CI 골격 .github/workflows/ci.yml(CIC-0001 analyze, CIC-0002 test, CIC-0003 acceptance)

## 1. 목적

Source 저장소에 CI 가 없다(`.github/` 없음). ADR-0002 7절의 CI 체크 셋을 workflow 하나의 job 셋으로 만든다. 필수 체크 둘(analyze·test)은 로컬 게이트와 같은 명령이고 test 는 인수 시험을 뺀다. 인수 시험은 비필수 job acceptance 가 따로 돌린다. S4b task 검증이 CI 필수 체크를 보므로 진입 웨이브에서 먼저 둔다.

- 연결되는 brief 능력 (Capability): S3 승인 DESIGN-toy 의 ADR-0002 7절 CIC-0001·CIC-0002·CIC-0003
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: pull request 와 기본 브랜치 push 마다 로컬 게이트와 같은 두 명령이 필수 체크로 돌고, 인수 시험이 비필수 체크로 돌아 진행 상황이 PR 체크로 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `.github/workflows/ci.yml`(새 파일) 하나.
    - 트리거: `pull_request`, 기본 브랜치(`main`) `push`.
    - 권한: `permissions: contents: read` 만.
    - job `analyze`: name `CIC-0001 analyze`, `runs-on: ubuntu-latest`, Flutter SDK 설치, `flutter --version`, `flutter pub get`, `flutter analyze`.
    - job `test`: name `CIC-0002 test`, `runs-on: ubuntu-latest`, Flutter SDK 설치, `flutter --version`, `flutter pub get`, `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`, 이어서 `.dart_tool/ultra-test-report.json` 을 artifact 로 올리는 단계(`if: always()`).
    - job `acceptance`: name `CIC-0003 acceptance`, `runs-on: ubuntu-latest`, Flutter SDK 설치, `flutter --version`, `flutter pub get`, `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`, 이어서 `.dart_tool/ultra-acceptance-report.json` 을 artifact 로 올리는 단계(`if: always()`). 두 보고의 artifact 이름을 다르게 둔다.
    - Flutter SDK 판은 로컬 판에 고정한다. Source `.metadata` 의 stable revision `6a19cca56475dbfba1478ee68d7bd0c2ef891da1` 에 해당하는 판을 로컬 `flutter --version` 으로 확인해 workflow 에 적는다.
  - `ultra.config.json`(인프라 소유): `gates` 의 테스트 명령이 ADR-0002 7절 CIC-0002 명령과 같은지 확인한다. 2026-10-09 현재 이미 같다(커밋 e950281). 다르면 이 task 가 CIC-0002 명령으로 맞춘다. 다른 칸은 건드리지 않는다.
- 명시적 제외 (non-goals):
  - 포매터 체크(`dart format --set-exit-if-changed`). ADR-0002 4절 B 로 거절됐다.
  - `integration_test/` 를 돌리는 job. CIC-0003 범위 밖이다(ADR-0002 7절).
  - 시크릿·서명 키, 배포·스토어 업로드(S6, MVP-2).
  - 브랜치 보호 원격 적용. 사람이 한다(ADR-0002 N 절). acceptance job 을 필수 체크에 넣지 않는다.
  - `dart_test.yaml`·`test/acceptance/`. QA(TASK-0b) 소유다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `ultra.config.json` 의 `gates`·`test_report`·`format`. workflow 의 analyze·test 명령이 `gates` 두 원소와 글자 그대로 같아야 한다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: ADR-0002 7절, Source `ultra.config.json` `gates`, GitHub 호스트 러너 `ubuntu-latest`

## 4. 검증 기준

- [ ] V1: CI 필수 job 명령 일치. `ci.yml` 의 `analyze` job 실행 명령이 `flutter analyze` 이고 `test` job 실행 명령이 ADR-0002 7절 CIC-0002 명령 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 과 글자 그대로 같다. 확인: `grep -n "flutter analyze\|flutter test" .github/workflows/ci.yml` 결과를 ADR-0002 7절과 대조해 PR 본문에 적는다.
- [ ] V2: 로컬 게이트 명령 일치. Source `ultra.config.json` 의 `gates` 가 `["flutter analyze", "flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json"]` 이고, 둘째 원소가 ADR-0002 7절 CIC-0002 명령과 V1 의 `test` job 명령과 글자 그대로 같다. `test_report` 는 `.dart_tool/ultra-test-report.json` 이다. 확인: `python3 -c "import json;print(json.load(open('ultra.config.json'))['gates'])"` 출력을 PR 본문에 적는다.
- [ ] V3: 인수 시험 job. `acceptance` job 실행 명령이 ADR-0002 7절 CIC-0003 명령 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` 과 같고, job id 와 job name 에 `acceptance` 가 들어 있어 비필수다. `ultra.config.json` `gates` 에 `--tags acceptance` 명령이 없다.
- [ ] V4: CIC 앵커. job id 가 `analyze`·`test`·`acceptance` 이고 job name 이 각각 `CIC-0001 analyze`·`CIC-0002 test`·`CIC-0003 acceptance` 로 시작한다(스키마 `[relations.anchored-by]` 의 CIC→JOB, `job:.github/workflows/ci.yml#analyze`·`#test`·`#acceptance`).
- [ ] V5: 이 task 의 PR 에서 세 job 이 실제로 돌아 PR 체크에 `CIC-0001 analyze`·`CIC-0002 test`·`CIC-0003 acceptance` 세 줄이 보인다. `CIC-0001 analyze`·`CIC-0002 test` 는 success 다. `CIC-0003 acceptance` 는 결과와 관계없이 끝까지 돌고 머지를 막지 않는다. 각 job 로그에 `flutter --version` 출력이 있고 artifact 에 `ultra-test-report.json` 과 `ultra-acceptance-report.json` 이 따로 올라와 있다.
- [ ] V6: `ci.yml` 에 `secrets.` 참조가 0 건이고 `permissions` 가 `contents: read` 하나다.

## N. Notes

- 이 task 는 `lib/`·`test/` 를 건드리지 않아 TASK-0a·0b 와 파일이 겹치지 않는다. 그래서 선행 task 가 없다.
- TASK-0b 머지 전에는 `acceptance` 태그 시험이 없어 `CIC-0003 acceptance` 가 시험 0 건으로 끝나고, TASK-0b 머지 뒤부터 TASK-1 이 끝날 때까지는 red 다. 둘 다 비필수라 머지를 막지 않는다(ADR-0002 7절, ADR-0009 2.3). 필수 체크 `CIC-0002 test` 는 인수 시험을 빼므로 진입 웨이브 동안 green 이다.

### blocked 사유 (2026-10-09)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #1 · head bedc861 · scope: {"git_only": [], "partial": false, "paths": 1, "role": "engineer", "violations": [{"kind": "foreign_owned", "path": ".github/workflows/ci.yml", "repo": "source"}, {"kind": "read_only_wrote", "path": "pipeline.yaml", "repo": "product"}]} · 검증: sdlc_task_verify (2026-10-09)
