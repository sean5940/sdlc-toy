<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-0c
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: infra
risk: medium
decided-by: [ADR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: 웹 앱 CI 골격 (holiday-planner-web.yml)과 로컬 게이트 맞춤

## 1. 목적

Source 에는 Flutter 용 `.github/workflows/ci.yml` 만 있고 이 에픽의 Next.js 앱을 돌리는 CI 가 없다. ADR-0005 7절의 새 workflow 와 job 다섯(CIC-0006~0010)을 만들고 로컬 게이트를 필수 체크 셋과 맞춘다. 이 셋이 없으면 TypeScript 코드가 아무 게이트 없이 머지된다(ADR-0005 7절 「CI 에만 있는 검사」).

- 연결되는 brief 능력: ADR-0005 7절 CI 체크와 N절 로컬 게이트 맞춤
- 끝나면: PR 마다 웹 앱의 타입 검사·lint·단위 시험이 필수 체크로 돌고, 인수 테스트 두 묶음이 비필수 체크로 돌아 리포트를 올린다. 워커의 로컬 게이트가 같은 명령을 돈다.

## 2. 범위

- 영향 파일(추정):
  - `.github/workflows/holiday-planner-web.yml`(새 파일): `context/TASK-0c.md` 1·2절 그대로. 트리거 `pull_request`·기본 브랜치 `push`·`workflow_dispatch`, 필수 job 경로 필터 없음, `ubuntu-latest`, Node 22 LTS, 권한 `contents: read`. job id·name 은 CIC 항목의 job 줄과 job name 줄 그대로다.
  - `ultra.config.json`:
    - `gates` 에 지금 Flutter 명령 둘 뒤로 준비 단계 `npm --prefix apps/holiday-planner-web ci` 와 필수 체크 셋(CIC-0006·0007·0008 명령)을 글자 그대로 더한다.
    - `allowlist` 에 워커가 이 앱을 다룰 명령을 더한다: `Bash(npm --prefix apps/holiday-planner-web ci:*)`, `Bash(npm --prefix apps/holiday-planner-web run:*)`, `Bash(npm --prefix apps/holiday-planner-web exec:*)`.
    - `_note` 에 이 변경의 날짜와 근거(ADR-0005 7절·N절)를 한 문장 덧붙인다.
- 명시적 제외(non-goals):
  - `.github/workflows/ci.yml` 의 CIC-0001·0002·0005 수정
  - 브랜치 보호 설정(사람이 한다. 필수 체크에 CIC-0006·0007·0008 job name 을 걸고 CIC-0009·0010 은 걸지 않는다)
  - 배포 workflow·시크릿
- 건드리면 회귀 나는 것: `ci.yml` 의 Flutter job 과 `ultra.config.json` 의 기존 `gates` 두 줄(글자가 CIC-0001·0002 와 같아야 한다).

## 3. 의존성

- 선행 task:
  - TASK-0a: `package.json` scripts 와 `package-lock.json` 이 있어야 `npm ci` 와 필수 job 이 돈다.
  - TASK-0d: `vitest.config.ts` 의 `passWithNoTests`·`e2e/` 제외가 있어야 CIC-0008 이 시험 0개 상태에서 green 이다.
- 외부 자원·결정: 브랜치 보호의 필수 체크 등록은 사람이 한다.

## 4. 검증 기준

- [ ] V1: 이 task 의 PR 에서 `CIC-0006 web typecheck`·`CIC-0007 web lint`·`CIC-0008 web test` 세 job 이 green 이고 `CIC-0009 web acceptance`·`CIC-0010 web e2e acceptance` 두 job 이 돌았다(시험이 아직 없거나 red 여도 된다). 기존 `CIC-0001 analyze`·`CIC-0002 test` 가 green 이다.
- [ ] V2: 게이트 명령 일치(plan-infra-03). `ultra.config.json` 의 `gates` 에 `npm --prefix apps/holiday-planner-web run typecheck`, `npm --prefix apps/holiday-planner-web run lint`, `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'` 세 줄이 workflow 의 CIC-0006·0007·0008 `run:` 줄과 글자까지 같다. 기존 두 줄은 `ci.yml` 의 CIC-0001·0002 `run:` 줄과 그대로 같다. `python3 ~/.ai-config/scripts/verify_gate_mapping.py` 가 있으면 어긋남 0건이다.
- [ ] V3: 인수 테스트 제외(plan-infra-05). CI 필수 job 의 테스트 명령(CIC-0008)과 `ultra.config.json` 의 `gates` 테스트 명령이 둘 다 `--exclude '**/acceptance/**'` 로 인수 테스트를 뺀다. Flutter 쪽 CIC-0002 와 gates 의 `--exclude-tags acceptance` 도 그대로 남아 있다. 인수 테스트 job 두 개는 job id 와 name 에 `acceptance` 가 들어 있는 비필수 job 이다.
- [ ] V4: 리포트 artifact. CIC-0009 는 `apps/holiday-planner-web/test-results/ultra-acceptance-report.json` 을 이름 `ultra-acceptance-report` 로, CIC-0010 은 `apps/holiday-planner-web/test-results/ultra-acceptance-e2e-report.json` 을 이름 `ultra-acceptance-e2e-report` 로 올린다. 두 업로드 단계 모두 `if: always()` 이고 리포트가 없을 때 job 을 실패시키지 않는다(`if-no-files-found: warn`). 이 workflow 안에서 두 이름은 한 job 씩만 쓴다.
- [ ] V5: 필수 job 에 `paths` 필터가 없고 다섯 job 모두 `permissions: contents: read` 다. `workflow_dispatch` 트리거가 있다. `python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/holiday-planner-web.yml'))"` 와 `python3 -m json.tool ultra.config.json` 이 오류 없이 끝난다.

## N. Notes

- 이 Source 에는 이미 `.github/workflows/ci.yml` 이 있다. 그래도 TASK-0c 를 만든 이유: 그 CI 는 Flutter 만 돌고 이 에픽 앱(`apps/holiday-planner-web/`)을 돌리는 CI 가 없다. ADR-0005 7절이 새 workflow 하나를 정했고, `ultra.config.json` 은 인프라 소유라 엔지니어 task 가 고치면 `scope_violation` 이다. 그래서 ADR-0005 N절의 「TASK-0a 가 함께 맞춘다」 를 이 인프라 task 로 옮겼다.
- CIC-0010 의 GA4 가짜 측정 ID 는 job `env` 에 `GA4_MEASUREMENT_ID: G-TESTONLY00` 으로 준다(테스트 계획 1절). 실제 값이 아니다.
