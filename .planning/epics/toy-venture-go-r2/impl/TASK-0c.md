<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-0c
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-0c.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c 웹 앱 CI 골격과 로컬 게이트 맞춤

## 판정 요약

- 만드는 것: `.github/workflows/holiday-planner-web.yml`(job 다섯, CIC-0006~0010)을 새로 두고 `ultra.config.json` 의 `gates`·`allowlist`·`_note` 에 웹 앱 명령을 더한다. UI task 가 아니다.
- 지금 판정할 것: 없음. 명령·job 이름·artifact 이름은 `context/TASK-0c.md` 2절을 글자 그대로 옮겼다.
- 남은 위험: (1) CIC-0010 은 인수 시험·fixture 가 아직 없어 red 일 수 있다(비필수라 V1 이 허용한다). (2) 브랜치 보호의 필수 체크 등록은 사람이 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 「기본 브랜치 push」 는 `ci.yml` 과 같이 `branches: [main]` 으로 둔다.
- A2: workflow 최상위와 job 마다 `permissions: contents: read` 를 둔다. V5 가 job 다섯 모두를 요구해 job 수준에도 적었다.
- A3: `actions/setup-node@v4` 에 `node-version: 22` 와 npm 캐시(`apps/holiday-planner-web/package-lock.json`)를 쓴다. 캐시는 관습값이고 결과에 영향이 없다.
- A4: `GA4_MEASUREMENT_ID: G-TESTONLY00` 은 CIC-0010 job `env` 에만 둔다(task N절).

## 2. 영향 파일

| 파일 | 변경 | 이유 |
|---|---|---|
| `.github/workflows/holiday-planner-web.yml` | 신규 | CIC-0006~0010 |
| `ultra.config.json` | 수정 | gates 네 줄·allowlist 세 줄·_note 한 문장 |

## 3. Commit 로드맵

| batch | 커밋 | 파일 |
|---|---|---|
| 1 | ci: 휴일 플래너 웹 앱 CI workflow 를 두고 로컬 게이트를 맞춘다 | 위 2개와 이 문서 |

## 4. 검증 매핑

| V | 게이트 | 확인 방법 |
|---|---|---|
| V1 | integration | PR 의 GitHub Actions 실행에서 CIC-0006·0007·0008 green, CIC-0009·0010 실행, CIC-0001·0002 green |
| V2 | static | gates 세 줄과 workflow `run:` 줄 글자 대조, 기존 두 줄과 `ci.yml` 대조 |
| V3 | static | CIC-0008·gates 테스트 명령의 `--exclude '**/acceptance/**'`, Flutter `--exclude-tags acceptance` 유지, 인수 job id·name 에 acceptance |
| V4 | static | 업로드 단계 경로·이름·`if: always()`·`if-no-files-found: warn` |
| V5 | static | `yaml.safe_load`·`json.tool` 오류 없음, paths 필터 없음, `workflow_dispatch` 있음 |

## 5. 리스크·트레이드오프

- fan-in: graphify skip. 코드 심볼이 없는 CI·설정 파일만 바꾼다.
- `ci.yml` 은 건드리지 않는다. 기존 gates 두 줄도 글자를 바꾸지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 미확인 · integration PR 을 올린 뒤 GitHub Actions 결과로 확인한다<br>V2 충족 · static gates 의 `npm --prefix apps/holiday-planner-web run typecheck`·`run lint`·`run test -- --exclude '**/acceptance/**'` 가 workflow `run:` 줄과 같다. 기존 두 줄은 `ci.yml` CIC-0001·0002 와 같다<br>V3 충족 · static 두 테스트 명령 모두 `--exclude '**/acceptance/**'`, Flutter 줄 유지, job `web_acceptance`·`web_e2e_acceptance`<br>V4 충족 · static 두 업로드 단계 `if: always()`·`if-no-files-found: warn`, 이름 한 번씩<br>V5 충족 · static `yaml.safe_load`·`python3 -m json.tool` 오류 없음. 로컬 래퍼 `GATE_VERIFY_RESULT=green checks=6` | skip: 코드 심볼 없음 | 해당 없음(설정 batch, 판정 로직 없음) | 없음(설정 batch) |

## N. Notes

- `flutter pub get`·`flutter test` 가 `analysis_options.yaml` 의 `analyzer.exclude` 에 `web/**` 를 자동으로 더한다. 이 task 소유 경로 밖이라 커밋하지 않았다.
