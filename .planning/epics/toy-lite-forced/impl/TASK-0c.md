<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-27
last-reviewed: 2026-10-27
status: draft
epic-key: toy-lite-forced
task-id: TASK-0c
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
  - .planning/epics/toy-lite-forced/tasks/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI 골격 workflow

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml` 새 파일 하나. 필수 job 둘(CIC-0001 analyze, CIC-0002 test)과 비필수 인수 테스트 job 둘(CIC-0003, CIC-0004)이 PR·push 마다 돈다. 코드와 `ultra.config.json` 은 건드리지 않는다.
- 지금 판정할 것: 승인자가 정할 것은 하나다. job id·이름 뒷부분과 CIC-0003 명령은 context/TASK-0c.md 「제안」 값을 그대로 쓴다. ADR-0002 원문이 입력에 없어 그 값과 같은지 확인하지 못한다. 제안값을 따르는 것은 task V 와 다르게 가는 결정이 아니다. `push` 트리거는 `branches: [main]` 으로 제한한다(가정 A2).
- 남은 위험: V6(PR 에서 CIC-0001·CIC-0002 green)은 로컬에서 확인할 수 없고 이 task 의 PR CI 결과가 유일한 증거다. 인수 테스트 디렉토리(`test/acceptance/toy_lite_forced`)가 TASK-0a 병렬로 아직 없을 수 있어 CIC-0003·CIC-0004 가 실패할 수 있다. 두 job 은 비필수라 괜찮다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| CIC-0003 의 job id(`acceptance`)·명령과 네 job 이름의 뒷부분이 ADR-0002 원문 없이 정한 「제안」 값이다 | 사람(ADR-0002 7절 보유자) | ADR-0002 7절과 다르다고 알려 주면 그 값으로 ci.yml 을 고친다. 앞머리 CIC-ID 와 `acceptance` 포함 규칙은 유지한다. 알림이 없으면 제안값 그대로 간다 |

## 1. 가정·전제

- A1: 트리거는 `pull_request` 와 `push` 둘이다(V1). workflow 수준 `permissions` 는 `contents: read` 하나이고 시크릿 참조는 0개다.
- A2: `push` 는 `branches: [main]` 으로 제한한다. 제한이 없으면 PR 브랜치마다 `pull_request` 와 `push` 가 겹쳐 같은 job 이 두 번 돈다. `pull_request` 는 브랜치 제한을 두지 않아 epic 브랜치를 base 로 하는 PR 도 돈다. 관습적 선택이며 V1 은 "push 에서 돈다" 만 요구하므로 어긋나지 않는다.
- A3: 네 job 은 서로 의존하지 않고(`needs` 없음) 병렬로 돈다. 각 job 은 `runs-on: ubuntu-latest`, `actions/checkout@v4`, `subosito/flutter-action@v2`(`channel: stable`, `cache: true`), `flutter pub get`, 명령, `actions/upload-artifact@v4`(`if: always()`) 순이다.
- A4: stable 채널 최신이 pubspec 의 Dart `^3.13.4` 를 만족한다고 가정한다. 안 맞으면 `flutter pub get` 이 실패해 V6 이 red 가 된다. 그때 `flutter-version` 고정으로 고친다. 이 plan 은 추측으로 버전을 박지 않는다.
- A5: `actions/upload-artifact@v4` 는 숨김 폴더 파일을 기본으로 올리지 않는다(v4.4 이후 `include-hidden-files` 기본 false). 보고 경로가 `.dart_tool/` 아래라 artifact step 모두에 `include-hidden-files: true` 를 넣는다. 빠지면 V4·V5 의 artifact 가 비어 올라간다.
- A6: 인수 테스트 두 job 은 job 수준 `continue-on-error: true` 를 쓰고 artifact step 은 `if-no-files-found: ignore` 를 쓴다. 디렉토리나 보고 파일이 없어도 필수 체크 결과를 흐리지 않는다. 필수 job 의 artifact 는 `if-no-files-found: warn` 이다.
- A7: artifact 이름은 job 마다 다르다: `ultra-test-report`(CIC-0002), `ultra-acceptance-report`(CIC-0003), `ultra-acceptance-toy-lite-forced-report`(CIC-0004). CIC-0001 은 보고 artifact 가 없다.
- A8: 이 task 는 테스트 코드를 쓰지 않는다(task non-goal). 브랜치 보호의 필수 체크 지정도 사람이 GitHub 에서 한다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 신규 | 대상 저장소에 `.github/` 가 없다(`ls` 로 확인). ADR-0003 7절 CI 체크 job 네 개를 담는다 | read |
| `ultra.config.json` | 수정 없음(대조 기준) | `gates[0]`·`gates[1]` 이 CIC-0001·CIC-0002 명령의 글자 기준이다. 읽기만 한다 | read |

**손대지 말 것**: `ultra.config.json` 의 `gates` 두 명령(`flutter analyze` 와 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`), `pubspec.yaml`, `lib/`, `test/`. 이 task 의 쓰기 경로는 `.github/**` 와 이 impl 문서뿐이다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | CI workflow 골격 추가(필수 2 + 비필수 인수 2 job) | `.github/workflows/ci.yml` | 새 판정 로직이 없는 설정 파일이라 결함 종류 다섯에 해당하지 않으므로 새 테스트 파일은 없다. 자가검증은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-lite-forced` 한 줄이다 |

Batch 1 작성 내용(1 책임, 파일 1개, 약 90줄):

- 최상위: `name: CI`, `on:` 에 `pull_request:` 와 `push: branches: [main]`, `permissions: contents: read`.
- `analyze`(name `CIC-0001 analyze`): checkout, flutter-action, `flutter pub get`, `flutter analyze`.
- `test`(name `CIC-0002 test`): 같은 준비 뒤 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`. artifact `ultra-test-report` 에 `.dart_tool/ultra-test-report.json` 을 올린다(`if: always()`).
- `acceptance`(name `CIC-0003 acceptance`, `continue-on-error: true`): `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-report.json`, artifact `ultra-acceptance-report`.
- `acceptance_toy_lite_forced`(name `CIC-0004 acceptance toy-lite-forced`, `continue-on-error: true`): `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced`, artifact `ultra-acceptance-toy-lite-forced-report`.
- 명령 문자열은 task·context 원문을 복사한다. 옵션을 더하거나 `run:` 을 래핑하지 않는다.

검증 절차: ci.yml 을 Read 하고 grep 으로 V1~V5 문구를 대조한 뒤 위 `gate_verify.sh` 한 줄을 돌린다. 테스트 러너와 analyze 를 직접 부르거나 감싸지 않는다.

## 4. 검증 매핑

V1~V5 는 workflow 파일 내용을 대조하는 것이라 기계 검사 수단이 이 task 에 따로 없다. 게이트 칸은 `static` 으로 배정하고 시나리오에 대조 방법(grep·Read)을 적는다. V6 은 GitHub 의 PR CI 결과만 증거라 로컬 확인 대상이 아니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | ci.yml 에서 `pull_request`·`push` 키를 찾고 최상위 `permissions:` 아래가 `contents: read` 한 줄뿐인지 본다. `secrets.` 문자열이 0건인지 grep 으로 센다 | `.github/workflows/ci.yml` 이 있고 `pull_request` 와 `push` 에서 돌며 workflow 수준 `permissions` 가 `contents: read` 하나다. 시크릿 참조(`secrets.`)가 0개다. |
| V2 | 1 | static | `CIC-0001`·`CIC-0002` 로 시작하는 job name 의 `run:` 문자열을 `ultra.config.json` `gates[0]`·`gates[1]` 과 글자 대조한다. 두 job id·name 에 `acceptance` 가 없는지 본다 | 필수 체크 job 둘이 있다. 이름이 `CIC-0001` 로 시작하는 job 의 실행 명령이 `flutter analyze`, 이름이 `CIC-0002` 로 시작하는 job 의 실행 명령이 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이고 각각 `ultra.config.json` 의 `gates[0]`·`gates[1]` 과 글자까지 같다(ADR-0003 7절). 두 job 이름과 id 에 `acceptance` 가 없다. |
| V3 | 1 | static | CIC-0002 `run:` 과 `ultra.config.json` `gates[1]` 에 `--exclude-tags acceptance` 가 모두 있는지 본다. `git diff ultra.config.json` 이 빈 출력인지 본다 | CI 필수 job 의 테스트 명령(CIC-0002)과 Source `ultra.config.json` 의 `gates` 테스트 명령이 둘 다 ADR 7절의 `--exclude-tags acceptance` 꼴이다. `git diff ultra.config.json` 이 비어 있다. |
| V4 | 1 | static | job id `acceptance_toy_lite_forced`, name `CIC-0004 acceptance toy-lite-forced`, 명령, `if: always()` 업로드 step 을 대조한다. CIC-0003 의 id·name 에 `acceptance` 가 있고 세 보고 경로가 모두 다른지 본다 | 인수 테스트 job 이 있다. job id `acceptance_toy_lite_forced`, 이름 `CIC-0004 acceptance toy-lite-forced`, 명령 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced` 이고 보고 파일을 `if: always()` 로 artifact 에 올린다. context/TASK-0c.md 의 CIC-0003 job 도 id·이름에 `acceptance` 가 들고 보고 경로가 CIC-0002·CIC-0004 와 다르다. |
| V5 | 1 | static | 네 job 모두 `runs-on: ubuntu-latest` 와 flutter-action step 이 있고 `flutter pub get` step 이 분석·테스트 step 보다 위에 있는지 Read 로 본다. CIC-0002 업로드 step 의 `if: always()` 와 경로를 본다 | 모든 job 이 `ubuntu-latest` 에서 Flutter SDK 를 설치하고 `flutter pub get` 을 테스트·분석 명령보다 먼저 돈다. CIC-0002 보고 `.dart_tool/ultra-test-report.json` 도 `if: always()` artifact 로 올린다. |
| V6 | 1 | out-of-scope | 로컬에서는 GitHub Actions 를 실행할 수 없다. 이 task 의 PR 에서 CIC-0001·CIC-0002 job 결과를 PR 확인 표에 `미확인` 으로 남긴다. 인수 job(CIC-0003·CIC-0004)은 결과를 묻지 않는다 | 이 task 의 PR 에서 CIC-0001·CIC-0002 job 이 green 이다. 인수 테스트 job(CIC-0003·CIC-0004)은 비필수라 결과를 묻지 않는다(TASK-0a 와 병렬이라 인수 테스트 디렉토리가 아직 없을 수 있다). |

V6 의 `out-of-scope` 는 task V 줄이 스스로 범위 밖이라 적은 것이 아니라 "로컬에서 실행 불가"라는 이 plan 의 판단이다. 가짜 게이트를 만들지 않으려는 선택이며 「남은 위험」에 올렸다. `verify_gate_mapping.py` 가 이 행을 red 로 판정하면 배정 누락으로 남기고 오케스트레이터에 보고한다.

## 5. 리스크·트레이드오프

- 리스크 1: 제안값과 ADR-0002 원문이 다를 수 있다. 대응: 판정 요약 미결 사안으로 올렸고 다르다는 통지가 오면 그 값을 따른다.
- 리스크 2: stable Flutter 가 Dart `^3.13.4` 를 못 맞추면 모든 job 이 `pub get` 에서 실패한다. 대응: A4 대로 V6 에서 드러나므로 `flutter-version` 고정으로 한 줄 고친다.
- 리스크 3: 숨김 폴더 artifact 누락. 대응: A5 의 `include-hidden-files: true`.
- 리스크 4: 인수 테스트 디렉토리가 없으면 CIC-0004 가 실패한다. 대응: `continue-on-error: true` 와 비필수 지정이라 필수 체크와 workflow 결과에 영향이 없다. TASK-0a 머지 뒤 자연히 풀린다.
- 리스크 5: 네 job 이 각각 Flutter 를 설치해 러너 시간을 쓴다. 대응: `cache: true` 로 줄인다. 필수와 비필수를 나눠야 브랜치 보호와 `ci_required.py` 규칙이 맞으므로 job 통합은 하지 않는다.
- 트레이드오프: `push` 를 main 으로만 제한해 중복 실행을 줄이는 대신 main 이 아닌 브랜치 push 는 PR 이 생겨야 CI 가 돈다.
- 공용 심볼 fan-in: 신규 YAML 파일 하나이고 export 된 심볼 수정이 없다. graphify skip 사유: 변경이 신규 파일뿐이고 코드 심볼이 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1~V5 충족 · static (ci.yml Read 대조, secrets. 0건 grep, 명령 문자열을 ultra.config.json gates[0]·gates[1] 과 글자 대조, gate_verify.sh green). V6 은 PR CI 로 확인(로컬 미확인) | skip: 신규 YAML 파일뿐, 코드 심볼 없음 | 안 돌림: 새 테스트 없음 | 테스트: 새 테스트 없음(인프라 task)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 자가검증 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-lite-forced` 한 줄뿐이다.
- 이 task 는 인프라 task 라 시험 코드를 새로 쓰지 않는다(task 2절 non-goal).
