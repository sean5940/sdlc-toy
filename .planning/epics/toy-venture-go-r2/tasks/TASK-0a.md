<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0005 Next.js 앱 골격과 공개 API 인터페이스 스텁

## 1. 목적

`apps/holiday-planner-web/` 에 Next.js 앱 골격을 세우고 ADR-0005 6절의 공개 API 를 스텁으로 둔다. 시그니처는 그대로 두고 몸통은 타입 기본값만 돌려준다. QA 가 이 스텁만 보고 인수 테스트(TASK-0b)를 쓰고, 구현 task 가 같은 시그니처를 채운다.

- 연결되는 brief 능력: 승인된 S3 설계(ADR-0005·UXDR-0003)의 인터페이스 계약
- 끝나면: 인수 테스트가 이 스텁 대상으로 컴파일되고 assertion 으로만 실패할 수 있다

## 2. 범위

- 영향 모듈(추정): `context/TASK-0a.md` 2절의 경로 전부다.
  - `apps/holiday-planner-web/package.json`·`package-lock.json`·`tsconfig.json`·`next.config.ts`·ESLint 설정·`.gitignore`(`node_modules`·`.next`·`out`·`test-results`)
  - `apps/holiday-planner-web/src/{core,api,storage,analytics,ui,build}/` 아래 파일
  - `apps/holiday-planner-web/app/` 아래 경로 파일(`layout.tsx`, `page.tsx`, `result/`, `report/`, `about/`, `schools/[schoolCode]/`, `not-found.tsx`, `sitemap.ts`, `robots.ts`, `llms.txt/route.ts`, `globals.css`)
- `package.json`:
  - `engines.node` 는 Node 22 LTS 범위다(CI 의 `actions/setup-node` 와 같게).
  - scripts: `build`(`next build`), `typecheck`(`tsc --noEmit`), `lint`(Next.js 판에 맞는 ESLint 명령. `next lint` 가 없으면 `eslint .`), `test`(`vitest run`), `test:e2e`(`playwright test`). `test:acceptance` 는 두지 않는다(ADR-0005 7절: 두면 CIC-0009 와 같은 대상이어야 한다. 이 계획은 CIC-0009 명령 하나로 간다).
  - 의존 패키지는 ADR-0005 2절 부연 15 의 목록이다. 시험 도구(`vitest`·`@testing-library/react`·`@testing-library/user-event`·`jsdom`·`@playwright/test`·`serve`)도 devDependencies 로 이 task 가 넣는다. TASK-0d·0b 가 `package.json` 을 고치지 않게 한다.
- `tsconfig.json` 의 `include` 는 `src`·`app`·`test`·`e2e` 를 모두 덮는다. 인수 테스트 파일도 CIC-0006 이 컴파일한다(ADR-0005 7절 CIC-0006).
- 스텁 규칙:
  - 함수·클래스·상수·타입 이름과 매개변수는 6절 그대로다.
  - 반환값은 타입 기본값이다. 예: `null`, `[]`, `0`, `''`, `false`, 빈 필드 객체(`schoolFromJson` 은 빈 문자열 필드의 `School`, `calendarFromJson` 은 `{ scheduleEnd: null, schoolClosures: [], holidays: [] }`). `Promise` 는 그 기본값으로 풀린다.
  - `createHttpPlannerApi` 는 메서드마다 기본값으로 풀리는 객체를 돌려준다. `ConsentGatedAnalytics` 는 아무것도 보내지 않고 `consent` 가 `null` 이다. `RecordingTransport.sent` 는 빈 배열이고 `send` 가 쌓지 않는다.
  - React 컴포넌트(`screens.tsx` 의 아홉, `PlannerProvider`, `MemoryPlannerApp`)는 `null` 이나 빈 `<div />` 를 그린다. `PlannerProvider` 만은 `children` 을 그대로 그린다. `currentPath()` 는 `''` 이다.
  - `guideData.ts` 의 소스들은 `{ builtOn: '', schools: [] }` 로 풀린다. `guideSchoolLevels` 는 실제 값 `['elementary']` 다. `defaultBuildApiOrigin` 은 `''` 이다(INDEX N절 상류 확인 요청).
  - `app/schools/[schoolCode]/page.tsx` 는 `generateStaticParams` 가 빈 목록을 돌려준다.
- `uxKeys.ts`:
  - brief 5절 「UX 요지」 01~06 표의 Key 74개를 상수로 모두 둔다. 값은 `uxkey:` 를 뗀 코드 Key 다. 상수는 계약이라 스텁도 실제 값을 둔다.
  - `uxKey`·`byUxKey` 는 스텁도 실제 값을 돌려준다(시험이 요소를 찾는 도구라 기본값이면 TC 가 assertion 이 아니라 선택자 오류로 실패한다).
- 명시적 제외(non-goals): 동작 구현, 테스트 작성, 시험 설정 파일(`vitest.config.ts`·`playwright.config.ts`, TASK-0d), CI workflow·`ultra.config.json`(TASK-0c), Source 루트 `firebase.json`(TASK-3), Pretendard 글꼴 파일(TASK-3).
- 건드리면 회귀 나는 것:
  - Source 루트 `pubspec.yaml`·`lib/`·`test/`·`bin/`·`web/`·`web_holiday_planner/`·`firebase.json`(Flutter 앱과 Cloud Run 서버, ADR-0005 2절 부연 16)
  - `.github/workflows/ci.yml`

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: npm 레지스트리에서 패키지를 받아 `package-lock.json` 을 만든다. 무인 워커의 허용 목록에 npm 이 없다(INDEX N절 열린 점 3). 워커가 막히면 사람이 `npm --prefix apps/holiday-planner-web install` 을 대신 돌린다.

## 4. 검증 기준

- [ ] V1: `context/TASK-0a.md` 2절의 파일 경로와 공개 이름이 모두 있다. `npm --prefix apps/holiday-planner-web ci` 뒤 `npm --prefix apps/holiday-planner-web run typecheck` 가 오류 0건이다(CIC-0006 과 같은 명령, static 층).
- [ ] V2: `npm --prefix apps/holiday-planner-web run lint` 가 오류 0건이다(CIC-0007 과 같은 명령, static 층).
- [ ] V3: `uxKeys.ts` 에 Key 상수가 정확히 74개 있다. 각 값은 brief 5절 표의 UXKEY 에서 `uxkey:` 를 뗀 문자열이다. `grep -cE "^export const toyVentureGoR2[0-9]{2}[A-Za-z]+ = 'ux\.toy_venture_go_r2\." apps/holiday-planner-web/src/ui/uxKeys.ts` 가 74 다. 상수 이름은 `ux.toy_venture_go_r2.02.break_range` → `toyVentureGoR202BreakRange` 규칙이다.
- [ ] V4: 스텁 몸통이 동작을 구현하지 않는다. `planBreak(...)` 는 `null`, `parseLeaveDays('2')` 는 `null`, `normalizeSearchQuery(' 한빛 초등학교 ')` 는 `''`, `validateSignup(...)` 은 `[]`, `guideLines(...)` 는 두 빈 배열을 돌려준다. 그래서 TASK-0b 의 인수 테스트가 assertion 으로 red 가 될 수 있다.
- [ ] V5: Flutter 쪽이 그대로다. `flutter analyze` 와 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0001·0002, 지금 로컬 게이트)이 green 이고 `git diff --stat` 에 `apps/holiday-planner-web/` 밖 경로가 없다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 지금 로컬 게이트(`ultra.config.json` 의 `gates`)는 Flutter 명령 둘뿐이다. npm 게이트는 TASK-0c 가 더한다. 이 task 의 V1·V2 는 워커가 직접 돌려 확인한다.
