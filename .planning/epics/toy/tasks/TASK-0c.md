<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-08
last-reviewed: 2026-10-08
status: todo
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
---

# TASK-0c: CI 골격 .github/workflows/ci.yml(CIC-0001 analyze, CIC-0002 test)

## 1. 목적

Source 저장소에 CI 가 없다(`.github/` 없음). ADR-0002 7절의 CI 체크 둘을 workflow 하나의 job 둘로 만든다. S4b task 검증이 CI 필수 체크를 보므로 진입 웨이브에서 먼저 둔다.

- 연결되는 brief 능력 (Capability): S3 승인 DESIGN-toy 의 ADR-0002 7절 CIC-0001·CIC-0002
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: pull request 와 기본 브랜치 push 마다 로컬 게이트와 같은 두 명령이 CI 에서 돌고 결과가 PR 체크로 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml`(새 파일) 하나.
  - 트리거: `pull_request`, 기본 브랜치(`main`) `push`.
  - 권한: `permissions: contents: read` 만.
  - job `analyze`: name `CIC-0001 analyze`, `runs-on: ubuntu-latest`, Flutter SDK 설치, `flutter --version`, `flutter pub get`, `flutter analyze`.
  - job `test`: name `CIC-0002 test`, `runs-on: ubuntu-latest`, Flutter SDK 설치, `flutter --version`, `flutter pub get`, `flutter test --file-reporter json:.dart_tool/ultra-test-report.json`, 이어서 `.dart_tool/ultra-test-report.json` 을 artifact 로 올리는 단계(`if: always()`).
  - Flutter SDK 판은 로컬 판에 고정한다. Source `.metadata` 의 stable revision `6a19cca56475dbfba1478ee68d7bd0c2ef891da1` 에 해당하는 판을 로컬 `flutter --version` 으로 확인해 workflow 에 적는다.
- 명시적 제외 (non-goals):
  - 포매터 체크(`dart format --set-exit-if-changed`). ADR-0002 4절 B 로 거절됐다.
  - 시크릿·서명 키, 배포·스토어 업로드(S6, MVP-2).
  - 브랜치 보호 원격 적용. 사람이 한다(ADR-0002 N 절).
  - `ultra.config.json` 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `ultra.config.json` 의 `gates`·`test_report`. workflow 명령이 이 값과 글자 그대로 같아야 한다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: ADR-0002 7절, Source `ultra.config.json` `gates`, GitHub 호스트 러너 `ubuntu-latest`

## 4. 검증 기준

- [ ] V1: 명령 일치. `ci.yml` 의 `analyze` job 실행 명령이 `flutter analyze` 이고 `test` job 실행 명령이 `flutter test --file-reporter json:.dart_tool/ultra-test-report.json` 이다. `ultra.config.json` `gates` 두 원소와 글자 그대로 같다. 확인: `grep -n "flutter analyze\|flutter test" .github/workflows/ci.yml` 결과를 `ultra.config.json` 과 대조해 PR 본문에 적는다.
- [ ] V2: CIC 앵커. job id 가 `analyze`·`test` 이고 job name 이 각각 `CIC-0001 analyze`·`CIC-0002 test` 로 시작한다(스키마 `[relations.anchored-by]` 의 CIC→JOB, `job:.github/workflows/ci.yml#analyze`·`#test`).
- [ ] V3: 이 task 의 PR 에서 두 job 이 실제로 돌아 PR 체크에 `CIC-0001 analyze`·`CIC-0002 test` 두 줄이 보이고 둘 다 success 다. `test` job 로그에 `flutter --version` 출력이 있고 artifact 에 `ultra-test-report.json` 이 올라와 있다.
- [ ] V4: `ci.yml` 에 `secrets.` 참조가 0 건이고 `permissions` 가 `contents: read` 하나다.

## N. Notes

- 이 task 는 `lib/`·`test/` 를 건드리지 않아 TASK-0a·0b 와 파일이 겹치지 않는다. 그래서 선행 task 가 없다.
- V3 은 이 task PR 시점의 Source(스텁 전이면 기존 앱)에서 green 이다. TASK-0b 머지 뒤 `CIC-0002 test` 가 red 가 되는 것은 INDEX N 절에 적었다.
