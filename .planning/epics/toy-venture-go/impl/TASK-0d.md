<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-0d
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-0d.md
related:
  - .planning/epics/toy-venture-go/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 실행 환경(dart_test.yaml 에 acceptance 태그 선언)

## 판정 요약

- 만드는 것: 저장소 루트에 `dart_test.yaml` 새 파일 하나. `tags:` 아래 `acceptance:` 하나만 선언한다. 동시 실행(`concurrency`)·타임아웃(`timeout`) 같은 다른 전역 키는 넣지 않는다.
- 지금 판정할 것: 없음. 루트에 `dart_test.yaml` 이 없어(`ls -a` 확인) 새로 만든다. 태그 값은 비워 둔 채(설정 없는 태그) 이름만 선언한다.
- 남은 위험: V1(`flutter test --tags acceptance test/` 에서 undeclared tag 경고 없음)은 이 환경에서 테스트 러너를 직접 부를 수 없어 직접 돌려 보지 못한다. 래퍼 `gate_verify.sh` 결과와 `dart_test.yaml` 내용 대조로 갈음한다. 경고 부재의 실측은 CIC-0005 가 처음 도는 PR 의 로그에서 나온다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 태그 선언 형식은 `package:test` 설정 문서의 `tags:` 맵이다. `acceptance:` 값을 비워 두면 그 태그에 붙는 추가 설정(타임아웃·skip 등)이 없다는 뜻이라 V3 를 지킨다.
- A2: 이 task 는 파일을 새로 만든다. 기존 `dart_test.yaml` 이 없으므로 합칠 내용이 없다. 후행 task 가 같은 파일을 고치지 않게 TASK-0b 는 `test/acceptance/**` 만 쓴다(task 2절 non-goals).
- A3: `test/widget_test.dart` 는 태그가 없다. `--exclude-tags acceptance` 는 태그가 붙은 시험만 뺀다. 그래서 이 시험은 CIC-0002 와 로컬 게이트에서 계속 돈다(V2).
- A4: 인수 테스트 파일에 태그를 다는 방법(`@Tags(['acceptance'])`)은 TASK-0b 소관이다. 이 task 는 선언만 한다.
- A5: 이 task 는 새 화면·뷰가 없다(UI task 아님). 컨테이너 대안 검토 대상 아님.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `dart_test.yaml` | 신규 | `tags:` 아래 `acceptance:` 선언. 루트에 없음을 `ls -a` 로 확인 | read |
| `ultra.config.json` | 확인만(변경 없음) | `gates` 둘째 원소가 `--exclude-tags acceptance` 와 `--file-reporter json:.dart_tool/ultra-test-report.json` 을 쓴다. V2 명령과 같은 글자 | read |
| `test/widget_test.dart` | 확인만(변경 없음) | 태그 없는 기존 시험. V2 에서 실행 목록에 들어야 한다 | read |

**손대지 말 것**: `lib/**`(읽지도 쓰지도 않음), `test/acceptance/**`(TASK-0b), `.github/workflows/ci.yml`(TASK-0c), `ultra.config.json`, `pubspec.yaml`, `integration_test/`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | dart_test.yaml 에 acceptance 태그 선언 | `dart_test.yaml`, 이 구현 문서 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` |

작성할 `dart_test.yaml` 내용은 아래 한 덩어리다(주석 한 줄 포함).

```yaml
# 인수 테스트 태그. 필터(--tags / --exclude-tags)가 undeclared tag 경고 없이 동작하게 선언한다.
tags:
  acceptance:
```

결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않아 새 테스트 파일이 없다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `grep -nA1 '^tags:' dart_test.yaml` 이 `acceptance:` 를 한 줄 찾는다. 테스트 러너 직접 호출이 막혀 있어 `flutter test --tags acceptance test/` 의 경고 부재는 래퍼 결과와 이 대조로 갈음한다 | `dart_test.yaml` 에 `acceptance` 태그가 선언돼 있다. `flutter test --tags acceptance test/` 를 돌려도 "undeclared tag" 경고가 나지 않는다(unit 층). |
| V2 | 1 | unit | 래퍼가 돌리는 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green 이어야 한다. 보고 JSON 의 실행 목록에 `test/widget_test.dart` 가 든다 | `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002·로컬 게이트)이 green 이다. 기존 `test/widget_test.dart` 가 실행 목록에 든다(unit 층). |
| V3 | 1 | static | `dart_test.yaml` 의 최상위 키가 `tags` 하나뿐이고 `concurrency`·`timeout`·`platforms` 등이 없음을 `grep -nE '^[a-z_]+:' dart_test.yaml` 로 대조 | `dart_test.yaml` 이 테스트 동시 실행·타임아웃 같은 다른 전역 설정을 바꾸지 않는다. TC-027 의 2초 지연은 `pump` 로 진행하는 가짜 시간이라 기본 타임아웃으로 충분하다. |

verification_commands(이 한 줄만 쓴다): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go`

## 5. 리스크·트레이드오프

- 리스크: V1 의 경고 부재를 직접 돌려 보지 못한다.
- 대응: 선언 형식이 `tags:` 아래 이름 하나뿐이라 모호할 여지가 작다. CIC-0005 첫 실행 로그에서 undeclared tag 경고 유무를 본다.
- 리스크: `acceptance:` 값이 비어 있어 YAML 파서가 null 로 읽는다.
- 대응: `package:test` 는 값이 null 인 태그를 빈 설정으로 받는다. 경고가 나오면 `acceptance: {}` 로 바꾸는 것이 한 줄 수정이다.
- 리스크: 파일이 `.dart_tool` 밖 루트에 새로 생겨 다른 도구와 이름이 겹칠 수 있다.
- 대응: `dart_test.yaml` 은 `package:test` 가 읽는 표준 이름이다. 루트에 같은 이름이 없음을 확인했다.
- graphify skip 사유: 변경이 새 설정 파일 하나뿐이고 코드 심볼(export 된 hook·util·type)이 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static (dart_test.yaml 의 `tags:` 아래 `acceptance:` 한 줄 대조. `--tags acceptance` 경고 부재는 러너 직접 호출 금지라 미실측, CIC-0005 첫 로그에서 확인)<br>V2 충족 · unit (gate_verify.sh 의 `flutter test --exclude-tags acceptance` green, tests_run=1 skipped=0)<br>V3 충족 · static (최상위 키 `tags` 하나뿐, concurrency·timeout·platforms 없음)<br>실행: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` → `GATE_VERIFY_RESULT=green checks=2 sha=7c2c187 tests_run=1 skipped=0` | skip: 코드 심볼 변경 없음(설정 파일 하나 신규) | 안 돌림: 새 테스트·판정 로직이 없다 | 테스트: 새 테스트 없음(기존 test/widget_test.dart 실행 확인)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

_N/A_
