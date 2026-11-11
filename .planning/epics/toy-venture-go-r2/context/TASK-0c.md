---
doc-type: task-context
created: 2026-10-31
last-reviewed: 2026-10-31
status: active
epic-key: toy-venture-go-r2
task-id: TASK-0c
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
related:
  - .planning/epics/toy-venture-go-r2/tasks/TASK-0c.md
supersedes: null
superseded-by: null
---

# TASK-0c 맥락: ADR-0005 7절 CI 체크

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 승인된 ADR-0005(brief 4절 승인 blob `f0477ee5`) 7절과 N절 로컬 게이트 맞춤 항목을 옮긴 사본이다. 정본은 Product 의 ADR 이다.

## 1. 공통 (ADR-0005 7절 머리)

- 기존 Flutter 체크는 그대로 둔다. `.github/workflows/ci.yml` 의 CIC-0001(`flutter analyze`)·CIC-0002(`flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`)·CIC-0005 를 고치지 않는다.
- 새 workflow `.github/workflows/holiday-planner-web.yml` 하나에 job 다섯(CIC-0006~0010)을 더한다.
- 트리거: `pull_request`, 기본 브랜치 `push`, `workflow_dispatch`(S5 가 `gh workflow run holiday-planner-web.yml --ref epic/toy-venture-go-r2` 로 띄운다). 필수 job 은 경로 필터를 걸지 않는다(걸면 앱을 건드리지 않는 PR 에서 필수 체크가 나오지 않아 task 검증이 `ci_red` 로 막힌다).
- 실행 환경: `ubuntu-latest`, `actions/setup-node` 의 Node 22 LTS(앱 `package.json` 의 `engines.node` 와 같게). 모든 job 은 먼저 `npm --prefix apps/holiday-planner-web ci` 로 설치한다(`package-lock.json` 고정. 준비 단계라 체크가 아니다).
- 권한: 다섯 job 모두 `contents: read` 만. 시크릿·서명 키를 쓰지 않는다.
- 인수 테스트 자리: jsdom 인수 테스트는 `apps/holiday-planner-web/test/acceptance/`, Playwright 시험은 `apps/holiday-planner-web/e2e/acceptance/`. vitest 기본 설정(`vitest.config.ts`)은 acceptance 디렉토리를 빼지 않고 `e2e/` 만 뺀다. 필수 체크는 명령의 `--exclude` 로 인수 테스트를 뺀다.

## 2. CIC 항목 (원문)

### CIC-0006 web typecheck

- job: .github/workflows/holiday-planner-web.yml#web_typecheck
- job name: `CIC-0006 web typecheck`
- 명령: npm --prefix apps/holiday-planner-web run typecheck
- 필수 여부: 필수(머지를 막는다)
- 확인하는 것: 앱 전체의 TypeScript 타입 검사(`tsc --noEmit`). 인수 테스트 파일도 함께 컴파일해 6절 시그니처와 스텁이 어긋나면 막는다.

### CIC-0007 web lint

- job: .github/workflows/holiday-planner-web.yml#web_lint
- job name: `CIC-0007 web lint`
- 명령: npm --prefix apps/holiday-planner-web run lint
- 필수 여부: 필수(머지를 막는다)
- 확인하는 것: 앱 `package.json` 의 `lint` 스크립트가 정한 ESLint 규칙. 스크립트 내용은 앱이 정한다(Next.js 판에 따라 `next lint` 가 없으면 `eslint .`).

### CIC-0008 web test

- job: .github/workflows/holiday-planner-web.yml#web_test
- job name: `CIC-0008 web test`
- 명령: npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'
- 필수 여부: 필수(머지를 막는다)
- 확인하는 것: 인수 테스트를 뺀 vitest 단위·컴포넌트 시험. `--exclude '**/acceptance/**'` 가 Flutter 의 `--exclude-tags acceptance` 와 같은 몫이다(design-infra-05).

### CIC-0009 web acceptance

checks: AC-toy-venture-go-r2-001~017, 021, 026~034

- job: .github/workflows/holiday-planner-web.yml#web_acceptance
- job name: `CIC-0009 web acceptance`
- 명령: npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json
- 필수 여부: 비필수. job id 와 이름에 acceptance 가 들어 있어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 뺀다. 브랜치 보호의 필수 체크에도 넣지 않는다.
- 산출물: `apps/holiday-planner-web/test-results/ultra-acceptance-report.json` 을 artifact 이름 `ultra-acceptance-report` 로 올린다. 업로드 단계는 `if: always()`(design-infra-10). 이 workflow 안에서 이 이름은 이 job 만 쓴다.

### CIC-0010 web e2e acceptance

checks: AC-toy-venture-go-r2-018~020, 022, 024~027, 035~037, NFR-toy-venture-go-r2-01·02

- job: .github/workflows/holiday-planner-web.yml#web_e2e_acceptance
- job name: `CIC-0010 web e2e acceptance`
- 명령: HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build && PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/ultra-acceptance-e2e-report.json npm --prefix apps/holiday-planner-web run test:e2e -- --reporter=list,json
- 준비 단계: `npm --prefix apps/holiday-planner-web exec -- playwright install --with-deps chromium`.
- 필수 여부: 비필수. job id 와 이름에 acceptance 가 들어 있다.
- 빌드가 `SDLC_SITE_URL`·`GA4_MEASUREMENT_ID` 없이도 돌아야 한다. GA4 요청 가로채기 시험에는 job 안에서만 쓰는 가짜 측정 ID(`G-TESTONLY00`, 테스트 계획 1절)를 환경 변수로 준다.
- 산출물: `apps/holiday-planner-web/test-results/ultra-acceptance-e2e-report.json` 을 artifact 이름 `ultra-acceptance-e2e-report` 로 `if: always()` 로 올린다. CIC-0009 리포트와 이름·경로를 나눈다.

## 3. CI 밖과 로컬 게이트

- checks 에 넣지 않은 것: AC-023(옛 사이트 301, 배포 뒤 device_manual), AC-038·NFR-03(`ui_lint`, 하네스 스크립트), AC-039·NFR-04(배포 미리보기 성능, device_manual).
- 로컬 게이트 맞춤(ADR-0005 N절): Source `ultra.config.json` 의 `gates` 에 필수 체크 셋 `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`·`npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'` 를 지금 Flutter 명령 둘 뒤에 글자 그대로 더한다. 설치 `npm --prefix apps/holiday-planner-web ci` 는 준비 단계다.
- CIC-0009·0010 은 로컬 게이트에 넣지 않는다(인수 테스트는 구현이 끝나기 전까지 red 가 정상).
- 포매터는 CI 체크가 아니다(ADR-0002 4절 B).
- 운영 빌드(서버에서 학교 수천 개를 받는 `npm run build`), `firebase deploy`, Cloud Run 배포는 CI 체크가 아니다(S6 범위).

## N. Notes

- 2026-10-31 S4a 첫 반복에서 ADR-0005 승인본으로 옮겼다. checks 링크 목록은 범위 표기로 줄였다. 정본은 ADR 7절의 각 CIC 줄이다.
