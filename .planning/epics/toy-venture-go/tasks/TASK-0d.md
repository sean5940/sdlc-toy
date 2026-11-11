<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: toy-venture-go
task-id: TASK-0d
deps: []
kind: scaffold
owner_function: qa
risk: low
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 실행 환경 (acceptance 태그 선언)

## 1. 목적

테스트 계획은 integration 층 TC(017·018·026·030·033~037)를 둔다. 이 TC 들은 HTTP 서버를 띄우지 않고 같은 `flutter test` 안에서 shelf 처리기와 `MockClient` 로 돈다. 이 task 는 인수 테스트가 쓰는 `acceptance` 태그를 실행 환경에 선언한다. 그러면 태그 필터(`--tags`·`--exclude-tags`)가 경고 없이 동작한다.

- 연결되는 brief 능력: 테스트 계획 1절 「게이트 층」·4절 「실행 환경」
- 끝나면: CIC-0002(`--exclude-tags acceptance`)와 CIC-0005(`--tags acceptance`)가 같은 태그 정의를 쓴다

## 2. 범위

- 영향 파일(추정): `dart_test.yaml`(새 파일 또는 기존 파일에 `tags: acceptance:` 를 더한다).
- 명시적 제외(non-goals):
  - 인수 테스트 본문(TASK-0b)
  - `integration_test/`
  - CI workflow(TASK-0c)
- 건드리면 회귀 나는 것: 기존 `test/widget_test.dart` 의 실행. 이 시험은 태그가 없어 CIC-0002 에서 계속 돌아야 한다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `dart_test.yaml` 에 `acceptance` 태그가 선언돼 있다. `flutter test --tags acceptance test/` 를 돌려도 "undeclared tag" 경고가 나지 않는다(unit 층).
- [ ] V2: `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002·로컬 게이트)이 green 이다. 기존 `test/widget_test.dart` 가 실행 목록에 든다(unit 층).
- [ ] V3: `dart_test.yaml` 이 테스트 동시 실행·타임아웃 같은 다른 전역 설정을 바꾸지 않는다. TC-027 의 2초 지연은 `pump` 로 진행하는 가짜 시간이라 기본 타임아웃으로 충분하다.

## N. Notes

_N/A_
