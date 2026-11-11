---
doc-type: task-context
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: toy-venture-go
task-id: TASK-0c
input-docs:
  - .planning/epics/toy-venture-go/brief.md
related:
  - .planning/epics/toy-venture-go/tasks/TASK-0c.md
supersedes: null
superseded-by: null
---

# TASK-0c 맥락: ADR-0004 7절 CI 체크

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 ADR-0004 7절(CI 체크)의 요지를 옮긴 사본이다. 정본은 Product `decisions/adr/0004-holiday-planner-architecture.md` 이다.

## 1. workflow 와 필수 체크

- workflow 파일은 `.github/workflows/ci.yml` 하나다. pull request 와 기본 브랜치 push 에서 돈다.
- 머지를 막는 필수 체크는 둘이고, 두 명령은 로컬 게이트(`ultra.config.json` 의 `gates`)와 글자까지 같다.

| CIC | 명령 | 필수 |
|---|---|---|
| CIC-0001 | `flutter analyze` | 필수 |
| CIC-0002 | `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` | 필수 |
| CIC-0005 | `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go` | 비필수 |

- CIC-0001·0002 는 ADR-0002 가 정했다. ADR-0004 는 CIC-0005 하나만 더한다.
- ADR-0002 에는 CIC-0003(`test/` 전체의 acceptance 태그를 돌리는 비필수 job)도 있다. ADR-0003 에는 CIC-0004(`test/acceptance/toy_lite_forced`)가 있다. 이 둘은 다른 에픽 몫이다.

## 2. CIC-0005 acceptance toy-venture-go

- job: `.github/workflows/ci.yml#acceptance_toy_venture_go`
- job name: `CIC-0005 acceptance toy-venture-go`(이름 앞머리의 CIC-ID 가 추적 앵커다)
- 명령: `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`
- 필수 여부: 비필수다. job id 와 이름에 acceptance 가 들어 있어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 뺀다. 브랜치 보호의 필수 체크에도 넣지 않는다.
- 산출물: 위 보고 파일을 job artifact 로 올린다. 실패해도 올린다(`if: always()`). 다른 job 보고와 경로가 겹치지 않는다.
- 실행 환경: `ubuntu-latest` 에서 Source 가 쓰는 Flutter SDK 로 `flutter pub get` 뒤 실행한다. 외부 API·Firestore·GA4 를 부르지 않는다. 시크릿이 없고 권한은 `contents: read` 만 쓴다.

## 3. CI 체크가 아닌 것

- 웹 빌드(`sh tool/build_holiday_planner_web.sh`), 서버 이미지 빌드, `firebase deploy`·`gcloud run deploy` 는 S6 배포 범위다. 로컬 게이트에 없는 명령을 필수 체크로 두면 로컬에서 통과한 task 가 CI 에서 막힌다.
- 배포 시크릿(`NEIS_API_KEY`·`KASI_SERVICE_KEY`·Firebase 자격 증명)은 CI 에 두지 않는다.
- 포매터 `dart format` 은 CI 체크가 아니다.

## N. Notes

- 2026-10-28 S4a 첫 반복에서 옮겼다. ADR-0004 7절은 ADR-0002 의 `ci.yml` 이 이미 있다고 적었지만, 이 Source worktree(`epic/toy-venture-go`, 커밋 `e950281`)에는 `.github/` 가 없다. 그래서 TASK-0c 가 CI 골격을 만든다.
