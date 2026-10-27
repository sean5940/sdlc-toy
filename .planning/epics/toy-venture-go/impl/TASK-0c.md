<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-0c
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-0c.md
related:
  - .planning/epics/toy-venture-go/context/TASK-0c.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI 골격 .github/workflows/ci.yml(CIC-0001 analyze, CIC-0002 test, CIC-0005 acceptance toy-venture-go)

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 하나. `pull_request` 와 `main` push 에 도는 job 셋(`analyze`·`test`·`acceptance_toy_venture_go`)을 둔다. 각 job 은 Flutter 3.47.5 stable 을 설치해 `flutter --version`·`flutter pub get` 뒤 ADR-0004 7절 명령을 돌린다. 두 시험 job 은 보고 JSON 을 서로 다른 이름의 artifact 로 `if: always()` 로 올린다. `ultra.config.json` 은 이미 CIC-0001·0002 명령과 같아 손대지 않는다.
- 지금 판정할 것: 인수 테스트 디렉터리 `test/acceptance/toy_venture_go` 가 없으면 테스트 단계를 건너뛰고 job 을 성공으로 끝낸다(task 2절 지시). 디렉터리가 생긴 뒤에는 `continue-on-error` 없이 실패가 그대로 red 로 보인다. 비필수라 머지는 막지 않는다.
- 남은 위험: V5(PR 체크 세 줄과 artifact)는 PR 이 열린 뒤 GitHub Actions 가 돌아야 확인된다. 무인 워커는 `gh pr checks` 를 부를 수 없어 오케스트레이터 검증과 사람이 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: Flutter SDK 판은 로컬 SDK 판 파일의 `frameworkVersion: 3.47.5`·`channel: stable` 로 정한다. `frameworkRevision` 이 Source `.metadata` 의 revision(`6a19cca5…`)과 같다.
- A2: SDK 설치는 `subosito/flutter-action@v2`, 체크아웃은 `actions/checkout@v4`, artifact 는 `actions/upload-artifact@v4` 다. 다른 에픽(`toy`)의 TASK-0c ci.yml 과 같은 방식이다.
- A3: `pull_request` 트리거에 브랜치 필터를 두지 않는다. task PR 의 base 가 `epic/toy-venture-go` 라 `main` 으로 좁히면 V5 가 안 돈다.
- A4: main 에 아직 `.github/` 가 없다(`git log origin/main -- .github` 0건). 그래서 task Notes 의 "다른 에픽 ci.yml 에 CIC-0005 만 더한다" 경로가 아니라 새로 만든다. 다른 에픽 ci.yml 과 머지 때 겹치면 CIC-0001·0002 job 은 같은 글자라 한쪽만 남기면 된다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 신규 | ADR-0004 7절 CIC-0001·0002·0005 job 셋 | read |
| `ultra.config.json` | 확인만(변경 없음) | `gates` 두 원소가 CIC-0001·0002 명령과 글자 그대로 같다 | read |

**손대지 말 것**: `ultra.config.json` 의 `gates`·`test_report`·`format`. `dart_test.yaml`·`test/acceptance/`(QA 소유). `lib/`·`test/`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CI workflow 에 CIC-0001·0002·0005 job 셋 추가 | `.github/workflows/ci.yml`, 이 구현 문서 | `grep -nF` 로 test 명령을 ci.yml·ultra.config.json 에서 대조, job id·이름·`if: always()`·secrets 확인, `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` |

결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않아 새 테스트 파일이 없다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `grep -nF "flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json" .github/workflows/ci.yml ultra.config.json` 가 두 파일에서 한 줄씩 찾는다 | 필수 job `test` 명령과 로컬 게이트 명령이 ADR-0004 7절 명령과 글자까지 같다 |
| V2 | 1 | static | ci.yml `analyze` job 명령 줄과 `ultra.config.json` `gates` 첫 원소 대조 | 둘 다 `flutter analyze` 다 |
| V3 | 1 | static | job id `acceptance_toy_venture_go`, 이름 `CIC-0005 acceptance toy-venture-go`, 명령과 artifact 단계 `if: always()` 확인 | 인수 테스트 job 이 비필수 이름 규칙(acceptance 포함)을 지키고 명령이 task 표와 같다 |
| V4 | 1 | static | `name: CIC-` 줄 셋 확인 | 세 job 이름이 `CIC-0001`·`CIC-0002`·`CIC-0005` 로 시작한다 |
| V5 | 1 | static | PR 의 GitHub Actions 체크 세 줄이 돌고 셋 다 success 다. 오케스트레이터 검증이 판정한다 | PR 체크 목록에 세 줄이 보이고 green 이다 |

## 5. 리스크·트레이드오프

- 리스크: 인수 테스트가 생기기 전에는 CIC-0005 artifact 단계가 "파일 없음" 경고를 낸다.
- 대응: `if-no-files-found: warn` 으로 job 을 실패시키지 않는다.
- 리스크: job name 을 바꾸면 브랜치 보호 필수 체크 이름이 어긋난다.
- 대응: name 을 task 표 글자 그대로 고정했다.
- graphify skip 사유: 변경이 새 YAML 파일 하나뿐이고 export 된 심볼이 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static `grep -nF` (ci.yml 41줄, ultra.config.json 9줄이 같은 글자)<br>V2 충족 · static (ci.yml 27줄 `flutter analyze`, gates 첫 원소 `flutter analyze`)<br>V3 충족 · static (50줄 job id `acceptance_toy_venture_go`, 51줄 이름, 72줄 명령이 task 표와 같고 74줄 artifact 단계 `if: always()`)<br>V4 충족 · static (16·30·51줄 `CIC-0001`·`CIC-0002`·`CIC-0005`)<br>V5 미확인 · PR 열린 뒤 CI 에서 확인(워커 범위 밖)<br>secrets 참조 0건, `permissions` 는 `contents: read` 하나<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 마지막 줄 `GATE_VERIFY_RESULT=green` | skip — 새 YAML 하나, export 심볼 없음 | 해당 없음 — 결함 종류 다섯을 새로 쓰거나 고치지 않아 되돌려 볼 판정이 없다 | 테스트: 없음(결함 종류 다섯 해당 없음) |

## N. Notes

- 착수 지점: `epic/toy-venture-go` c5e8f32
