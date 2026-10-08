---
doc-type: task-context
created: 2026-10-08
last-reviewed: 2026-10-08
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

- ADR-0002 7절(S3 승인 DESIGN-toy):

| CIC | job | 명령 | 필수 | 비고 |
|---|---|---|---|---|
| CIC-0001 analyze | `.github/workflows/ci.yml#analyze` | `flutter analyze` | 필수 | checks 링크 없음 |
| CIC-0002 test | `.github/workflows/ci.yml#test` | `flutter test --file-reporter json:.dart_tool/ultra-test-report.json` | 필수 | checks NFR-toy-01, AC-toy-001~006. 보고를 artifact 로 올린다(실패해도) |

- 트리거는 pull request 와 기본 브랜치 push, 러너 `ubuntu-latest`, 두 job 모두 `flutter pub get` 뒤 명령. 권한 `contents: read`, 시크릿 없음.
- ADR-0002 3절 Risks: CI 의 `flutter --version` 을 job 로그에 남긴다.

## 2. Source 현재 상태

- `.github/` 가 없다.
- `ultra.config.json` `gates`: `flutter analyze`, `flutter test --file-reporter json:.dart_tool/ultra-test-report.json`. `test_report`: `.dart_tool/ultra-test-report.json`.
- Flutter SDK: `.metadata` 에 stable revision `6a19cca56475dbfba1478ee68d7bd0c2ef891da1` 만 있고 판 번호 파일은 없다. `pubspec.yaml` 의 Dart SDK 제약은 `^3.13.4` 다.

## 3. 주의점

- 브랜치 보호의 필수 체크 이름은 job name 이다. job name 을 `CIC-0001 analyze`·`CIC-0002 test` 에서 바꾸지 않는다.

## N. Notes

_N/A_
