---
doc-type: task-context
created: 2026-10-08
last-reviewed: 2026-10-09
status: active
epic-key: toy
task-id: TASK-0c
input-docs:
  - .planning/epics/toy/brief.md
related:
  - .planning/epics/toy/tasks/TASK-0c.md
supersedes: null
superseded-by: null
---

# TASK-0c 구현 맥락

## 1. 상류 근거

- ADR-0002 7절(S3 승인 DESIGN-toy, 2026-10-08 S3 재개 반영):

| CIC | job | 명령 | 필수 | 비고 |
|---|---|---|---|---|
| CIC-0001 analyze | `.github/workflows/ci.yml#analyze` | `flutter analyze` | 필수 | checks 링크 없음 |
| CIC-0002 test | `.github/workflows/ci.yml#test` | `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` | 필수 | 태그 없는 widget·단위 시험. 보고를 artifact 로 올린다(실패해도) |
| CIC-0003 acceptance | `.github/workflows/ci.yml#acceptance` | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json` | 비필수 | checks NFR-toy-01, AC-toy-001~006. 보고를 artifact 로 올린다(실패해도). `integration_test/` 는 돌리지 않는다 |

- 트리거는 pull request 와 기본 브랜치 push, 러너 `ubuntu-latest`, 세 job 모두 `flutter pub get` 뒤 명령. 권한 `contents: read`, 시크릿 없음.
- CIC-0003 은 job id 와 이름에 `acceptance` 가 들어 있어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 뺀다. 브랜치 보호의 필수 체크에도 넣지 않는다.
- ADR-0002 3절 Risks: CI 의 `flutter --version` 을 job 로그에 남긴다.

## 2. Source 현재 상태

- `.github/` 가 없다.
- `ultra.config.json`(커밋 e950281) `gates`: `flutter analyze`, `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`. `test_report`: `.dart_tool/ultra-test-report.json`. ADR-0002 7절 CIC-0001·CIC-0002 명령과 이미 같다.
- Flutter SDK: `.metadata` 에 stable revision `6a19cca56475dbfba1478ee68d7bd0c2ef891da1` 만 있고 판 번호 파일은 없다. `pubspec.yaml` 의 Dart SDK 제약은 `^3.13.4` 다.
- `dart_test.yaml` 은 아직 없다. QA(TASK-0b)가 `acceptance` 태그를 선언한다.

## 3. 주의점

- 브랜치 보호의 필수 체크 이름은 job name 이다. job name 을 `CIC-0001 analyze`·`CIC-0002 test`·`CIC-0003 acceptance` 에서 바꾸지 않는다.
- 두 시험 보고의 경로와 artifact 이름을 나눠 서로 덮지 않는다.

## N. Notes

_N/A_
