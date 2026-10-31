<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-0a
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0005 Next.js 앱 골격과 공개 API 인터페이스 스텁

## 판정 요약

- 만드는 것: `apps/holiday-planner-web/` 신규 디렉토리에 Next.js(App Router·TypeScript·Tailwind) 골격과 ADR-0005 6절 공개 API 스텁을 둔다. 범위는 `context/TASK-0a.md` 2절의 경로·이름 전부와 `package-lock.json` 이다. UI task 가 아니다. 화면은 `null` 이나 빈 `<div />` 스텁이다. 몸통은 타입 기본값만 돌려준다. 실제 값을 두는 것은 `uxKeys.ts` 74개 상수와 `uxKey`·`byUxKey`·`guideSchoolLevels`·이벤트 이름·저장 키 상수뿐이다.
- 지금 판정할 것: 없음. 아래 가정 A1~A9 는 무인 모드의 관습적 선택이다. task V·brief·ADR 사본과 어긋나는 결정은 없다. UX Key 대조 결과는 다음과 같다. brief 5절 「UX 요지」 표의 UXKEY 는 01=17개 02=11개 03=13개 04=11개 05=6개 06=16개로 합이 74개다. task V3 의 74와 일치한다. 상수 이름은 `ux.toy_venture_go_r2.NN.snake` 를 `toyVentureGoR2NN` + snake 의 PascalCase 로 바꾼 것이다. 화면 번호가 다르면 같은 이름의 Key(`service_name`·`request_error` 등)도 `R201`·`R202` 접두로 서로 다른 상수가 된다.
- 남은 위험: (1) npm 이 무인 워커 허용 목록에 없다(INDEX N절 열린 점). 막히면 사람이 `npm --prefix apps/holiday-planner-web install` 을 대신 돌려야 batch 1 이 끝난다. (2) ADR-0005 원본이 worktree `docs/adr/` 에 없어 `context/TASK-0a.md` 사본을 정본으로 썼다. (3) V4 의 스텁 기본값은 이 task 에 테스트 파일이 없어 임시 확인 파일(커밋하지 않음)로 본다. 인수 테스트의 red 확인은 TASK-0b 몫이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: Next.js 16 계열·React 19·Tailwind v4(`@tailwindcss/postcss`)·TypeScript 5 를 쓴다. 스택 지식(`stacks/nextjs/conventions.md`)은 `next lint` 가 16 에서 제거됐고 flat config 가 기본이라 적는다. 그래서 `lint` 스크립트는 `eslint .` 로 하고 설정은 `eslint.config.mjs` 와 `eslint-config-next` 로 한다. 설치된 버전이 다르면 워커가 설치 결과에 맞춰 export 이름만 고친다.
- A2: React 19 타입에는 전역 `JSX` 네임스페이스가 없다. 시그니처의 `JSX.Element` 는 `React.JSX.Element` 로 쓴다. 같은 타입이라 계약 변경이 아니다.
- A3: `engines.node` 는 `">=22 <23"` 이다. shadcn/ui 가 들이는 패키지는 최소 집합 `@radix-ui/react-slot`·`class-variance-authority`·`clsx`·`tailwind-merge` 로 둔다. ADR 부연 15 는 `@radix-ui/*` 라고만 적었다. 상태 관리 라이브러리는 넣지 않는다.
- A4: scripts 는 `build`·`typecheck`·`lint`·`test`·`test:e2e` 다섯 개다. `test:acceptance` 는 두지 않는다(task 2절). `vitest.config.ts` 와 `playwright.config.ts` 는 TASK-0d 몫이라 만들지 않는다.
- A5: 스텁은 쓰지 않는 매개변수를 시그니처 그대로 받는다. 이름을 `_x` 로 바꾸면 계약이 달라진다. 그래서 `eslint.config.mjs` 에서 `@typescript-eslint/no-unused-vars` 를 `{ args: 'none' }` 으로 둔다.
- A6: Pretendard 글꼴 파일은 TASK-3 에서 들어온다. 이 task 의 `layout.tsx` 는 `next/font/local` 을 아직 부르지 않는다. 파일이 없으면 빌드가 깨지기 때문이다. `<html lang="ko">`·`globals.css`·`PlannerProvider` 자리만 둔다. 실제 구현(api·store·analytics) 주입은 구현 task 몫이다. 스텁 `layout.tsx` 는 `children` 만 감싼다.
- A7: `next-env.d.ts` 는 `next dev` 나 `next build` 가 만들지만 `.gitignore` 하지 않고 직접 만들어 둔다(`/// <reference types="next" />` 와 `/// <reference types="next/image-types/global" />`). `npm ci` 직후의 `typecheck` 가 `.css` import 와 `next` 타입을 풀려면 필요하다. `next build` 가 이 파일을 고쳐 쓰면 그 diff 는 받아들인다.
- A8: 컨테이너 대안 검토는 해당 없음이다. 새 화면을 띄우는 task 가 아니라 라우트 파일 골격이다. 라우트 구성은 ADR 부연 4 가 이미 정했다(`/`·`/result`·`/report`·`/about`·`/schools/[schoolCode]`).
- A9: 원본 ADR-0005 는 worktree `docs/adr/` 에 `0000-template.md` 뿐이다. `context/TASK-0a.md` 2절을 정본으로 쓴다.

## 2. 영향 파일

`apps/` 디렉토리가 worktree 에 아직 없음을 확인했다. 아래는 전부 신규다. 경로는 `context/TASK-0a.md` 2절이 명시한 것이라 출처는 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/package.json` | 신규 | scripts 다섯 개와 engines. 의존 패키지(ADR 부연 15)와 시험 도구를 devDependencies 로 | read |
| `apps/holiday-planner-web/package-lock.json` | 신규 | `npm install` 이 생성한다. `ci` 가 읽는다 | read |
| `apps/holiday-planner-web/tsconfig.json` | 신규 | `include` 는 `next-env.d.ts`·`src`·`app`·`test`·`e2e`·`.next/types/**/*.ts` | read |
| `apps/holiday-planner-web/next.config.ts` | 신규 | `output: 'export'`·`trailingSlash: false`·`images.unoptimized`·`env.GA4_MEASUREMENT_ID` | read |
| `apps/holiday-planner-web/eslint.config.mjs` | 신규 | flat config. `.next`·`out`·`next-env.d.ts` 무시와 A5 규칙 | read |
| `apps/holiday-planner-web/postcss.config.mjs` | 신규 | Tailwind v4 PostCSS 플러그인 | read |
| `apps/holiday-planner-web/next-env.d.ts` | 신규 | A7 | read |
| `apps/holiday-planner-web/.gitignore` | 신규 | `node_modules`·`.next`·`out`·`test-results` | read |
| `apps/holiday-planner-web/src/core/calendarDate.ts` | 신규 | `IsoDate` 와 날짜 함수 여덟 개 스텁 | read |
| `apps/holiday-planner-web/src/core/school.ts` | 신규 | `SchoolLevel`·`School`·`schoolLevelLabel`·`schoolFromJson` | read |
| `apps/holiday-planner-web/src/core/plannerCalendar.ts` | 신규 | `PlannerCalendar`·`calendarFromJson` | read |
| `apps/holiday-planner-web/src/core/breakPlanner.ts` | 신규 | `PlanInput`·`BreakPlan`·`planBreak`·`DayKind`·`dayKind`·`BreakHint`·`breakHints`·`ClosureEntry`·`closureEntries` | read |
| `apps/holiday-planner-web/src/core/validation.ts` | 신규 | `minSearchLength`(2 실제 값)·`normalizeSearchQuery`·`isSearchableQuery`·`parseLeaveDays`·`SignupProblem`·`validateSignup` | read |
| `apps/holiday-planner-web/src/api/plannerApi.ts` | 신규 | `PlannerApiError`·`PlannerOffline`·`PlannerServerError`·`ReportReason`·`PlannerApi`·`createHttpPlannerApi` | read |
| `apps/holiday-planner-web/src/storage/plannerStore.ts` | 신규 | `ConsentChoice`·`PlannerStore`·저장 키 두 개(실제 값)·`createLocalStoragePlannerStore`·`createMemoryPlannerStore` | read |
| `apps/holiday-planner-web/src/analytics/events.ts` | 신규 | 이벤트 이름 상수 여섯 개(실제 값)·`PlanCalculatedParams`·`AnalyticsParams` | read |
| `apps/holiday-planner-web/src/analytics/consentAnalytics.ts` | 신규 | `AnalyticsTransport`·`PlannerAnalytics`·`ConsentGatedAnalytics`·`currentPageLocation`·`RecordingTransport` | read |
| `apps/holiday-planner-web/src/analytics/gtagTransport.ts` | 신규 | `createGtagTransport` 스텁(`null`) | read |
| `apps/holiday-planner-web/src/ui/uxKeys.ts` | 신규 | UX Key 상수 74개와 `uxKey`·`byUxKey`(실제 값) | read |
| `apps/holiday-planner-web/src/ui/PlannerProvider.tsx` | 신규 | `PlannerNavigator`·`PlanResult`·`PlannerProviderProps`·`PlannerProvider`(children 그대로)·`usePlanner`(기본값 반환) | read |
| `apps/holiday-planner-web/src/ui/screens.tsx` | 신규 | `'use client'` 와 화면 컴포넌트 아홉 개 스텁 | read |
| `apps/holiday-planner-web/src/ui/MemoryPlannerApp.tsx` | 신규 | `MemoryPlannerApp`(빈 `<div />`)과 `currentPath()`(`''`) | read |
| `apps/holiday-planner-web/src/build/guideData.ts` | 신규 | 타입들·`guideSchoolLevels`(`['elementary']`)·소스 팩토리 둘·`loadGuideData`·`guideLines` | read |
| `apps/holiday-planner-web/src/build/apiOrigin.ts` | 신규 | `defaultBuildApiOrigin = ''`·`buildApiOrigin`·`siteUrl` | read |
| `apps/holiday-planner-web/app/layout.tsx` | 신규 | `<html lang="ko">`·`globals.css`·`PlannerProvider` 자리(A6) | read |
| `apps/holiday-planner-web/app/globals.css` | 신규 | Tailwind import 와 테마 토큰 자리 | read |
| `apps/holiday-planner-web/app/page.tsx` | 신규 | `/` 의 `metadata.title '가족 연휴 계산기'` 와 `SchoolSearchScreen` 스텁 연결 | read |
| `apps/holiday-planner-web/app/not-found.tsx` | 신규 | 「찾는 페이지가 없어요」와 `<a href="/">계산기로 가기</a>` | read |
| `apps/holiday-planner-web/app/result/page.tsx` | 신규 | `/result` | read |
| `apps/holiday-planner-web/app/report/page.tsx` | 신규 | `/report` | read |
| `apps/holiday-planner-web/app/about/page.tsx` | 신규 | `/about` | read |
| `apps/holiday-planner-web/app/schools/[schoolCode]/page.tsx` | 신규 | `generateStaticParams` 빈 배열·`generateMetadata`·`dynamicParams = false` | read |
| `apps/holiday-planner-web/app/sitemap.ts` | 신규 | `dynamic = 'force-static'` 과 빈 목록 스텁 | read |
| `apps/holiday-planner-web/app/robots.ts` | 신규 | `dynamic = 'force-static'` 스텁 | read |
| `apps/holiday-planner-web/app/llms.txt/route.ts` | 신규 | `dynamic = 'force-static'`. `GET` 이 빈 `text/plain` 을 돌려준다 | read |

**손대지 말 것**: Source 루트 `pubspec.yaml`·`lib/`·`test/`·`bin/`·`web/`·`web_holiday_planner/`·`firebase.json`(Flutter 앱과 Cloud Run 서버)과 `.github/workflows/ci.yml` 이다. `ultra.config.json`(TASK-0c)과 루트 `.gitignore` 도 건드리지 않는다. `git diff --stat` 에 `apps/holiday-planner-web/` 밖 경로가 나오면 안 된다(V5).

## 3. Commit 로드맵

의존 순서는 1 → 2 → 3 → 4 → 5 → 6a → 6b → 6c 다. 각 batch 는 `typecheck` 가 통과하는 상태로 끝난다. 이 task 의 화면은 모두 스텁이라 위젯 신설과 배치를 가르는 제약이 없다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)은 구현하지 않는다. 새 테스트 파일은 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 패키지·설정 골격과 lock | `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `next-env.d.ts`, `.gitignore` (설정 파일이라 줄 수가 작다) | `npm --prefix apps/holiday-planner-web install` 다음 `npm --prefix apps/holiday-planner-web ci` 다음 `npm --prefix apps/holiday-planner-web run typecheck` |
| 2 | `src/core` 스텁 | `src/core/calendarDate.ts`, `src/core/school.ts`, `src/core/plannerCalendar.ts`, `src/core/breakPlanner.ts`, `src/core/validation.ts` | `npm --prefix apps/holiday-planner-web run typecheck` 와 `npm --prefix apps/holiday-planner-web run lint` |
| 3 | `src/api`·`src/storage`·`src/analytics` 스텁 | `src/api/plannerApi.ts`, `src/storage/plannerStore.ts`, `src/analytics/events.ts`, `src/analytics/consentAnalytics.ts`, `src/analytics/gtagTransport.ts` | 같은 typecheck·lint |
| 4 | `src/ui` (uxKeys 74개 포함) | `src/ui/uxKeys.ts`, `src/ui/PlannerProvider.tsx`, `src/ui/screens.tsx`, `src/ui/MemoryPlannerApp.tsx` | typecheck·lint 와 V3 grep |
| 5 | `src/build` | `src/build/guideData.ts`, `src/build/apiOrigin.ts` | typecheck·lint |
| 6a | app 공통 틀 | `app/layout.tsx`, `app/globals.css`, `app/page.tsx`, `app/not-found.tsx` | typecheck·lint |
| 6b | app 화면 경로 | `app/result/page.tsx`, `app/report/page.tsx`, `app/about/page.tsx`, `app/schools/[schoolCode]/page.tsx` | typecheck·lint |
| 6c | app 메타 경로 | `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/route.ts` | typecheck·lint 와 아래 최종 전체 검증 |

최종 전체 검증은 6c 뒤에 한 번 돌린다.

- 게이트 래퍼: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` 한 줄이다. 게이트와 Flutter 테스트는 이 래퍼로만 돌린다.
- npm 명령은 맨 명령 그대로 부른다(파이프·리다이렉트·서브셸 없이). `npm --prefix apps/holiday-planner-web ci` 와 `npm --prefix apps/holiday-planner-web run typecheck` 와 `npm --prefix apps/holiday-planner-web run lint` 다.
- V3: `grep -cE "^export const toyVentureGoR2[0-9]{2}[A-Za-z]+ = 'ux\.toy_venture_go_r2\." apps/holiday-planner-web/src/ui/uxKeys.ts` 의 결과가 74 다.

batch 1 지침: A1~A5 대로 `package.json` 을 쓰고 `install` 로 lock 을 만든다. npm 이 허용되지 않아 막히면 batch 1 을 `blocked` 로 보고한다. 사람이 `install` 을 돌려야 한다. lock 이 없으면 이후 batch 의 `typecheck` 도 돌릴 수 없다.

batch 4 지침: `uxKeys.ts` 상수의 값은 brief 5절 01~06 표의 `uxkey:` 를 뗀 문자열이다. 순서는 표 순서(01 → 06)로 한다. `uxKey(key)` 는 `{ 'data-ux-key': key }` 를 돌려준다. `byUxKey(key)` 는 `` `[data-ux-key="${key}"]` `` 를 돌려준다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~6c | static | `npm --prefix apps/holiday-planner-web ci` 다음 `npm --prefix apps/holiday-planner-web run typecheck` 가 오류 0건이다(CIC-0006 과 같은 명령). 경로·이름 존재는 워커가 2절 파일 표와 `ls` 로 대조한다 | `context/TASK-0a.md` 2절의 파일 경로와 공개 이름이 모두 있다. `npm --prefix apps/holiday-planner-web ci` 뒤 `npm --prefix apps/holiday-planner-web run typecheck` 가 오류 0건이다(CIC-0006 과 같은 명령, static 층). |
| V2 | 1~6c | static | `npm --prefix apps/holiday-planner-web run lint` 가 오류 0건이다(CIC-0007 과 같은 명령) | `npm --prefix apps/holiday-planner-web run lint` 가 오류 0건이다(CIC-0007 과 같은 명령, static 층). |
| V3 | 4 | static | `grep -cE` 명령의 결과가 74 다. 값이 brief 표와 같은지는 워커가 표의 UXKEY 와 `uxKeys.ts` 를 대조한다 | `uxKeys.ts` 에 Key 상수가 정확히 74개 있다. 각 값은 brief 5절 표의 UXKEY 에서 `uxkey:` 를 뗀 문자열이다. `grep -cE "^export const toyVentureGoR2[0-9]{2}[A-Za-z]+ = 'ux\.toy_venture_go_r2\." apps/holiday-planner-web/src/ui/uxKeys.ts` 가 74 다. 상수 이름은 `ux.toy_venture_go_r2.02.break_range` → `toyVentureGoR202BreakRange` 규칙이다. |
| V4 | 2, 5 | unit | 임시 파일 `apps/holiday-planner-web/test/stub-smoke.test.ts` 를 쓴다(커밋하지 않고 확인 뒤 지운다). `npm --prefix apps/holiday-planner-web exec vitest -- run test/stub-smoke.test.ts` 로 돌린다(vitest 기본 설정). 단언: `planBreak(...)` 는 null. `parseLeaveDays('2')` 는 null. `normalizeSearchQuery(' 한빛 초등학교 ')` 는 `''`. `validateSignup(...)` 은 `[]`. `guideLines(...)` 는 `{closures: [], breaks: []}`. 정식 인수 테스트의 red 확인은 TASK-0b 다 | 스텁 몸통이 동작을 구현하지 않는다. `planBreak(...)` 는 `null`, `parseLeaveDays('2')` 는 `null`, `normalizeSearchQuery(' 한빛 초등학교 ')` 는 `''`, `validateSignup(...)` 은 `[]`, `guideLines(...)` 는 두 빈 배열을 돌려준다. 그래서 TASK-0b 의 인수 테스트가 assertion 으로 red 가 될 수 있다. |
| V5 | 6c | unit | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` 가 green 이다(`flutter analyze` 와 `flutter test --exclude-tags acceptance` 를 래퍼가 돌린다) | Flutter 쪽이 그대로다. `flutter analyze` 와 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0001·0002, 지금 로컬 게이트)이 green 이고 `git diff --stat` 에 `apps/holiday-planner-web/` 밖 경로가 없다. |
| V5 | 6c | static | `git diff --stat origin/epic/toy-venture-go-r2` 출력의 경로가 전부 `apps/holiday-planner-web/` 아래이거나 `.planning/` 아래다 | (위 V5 와 같다) |

## 5. 리스크·트레이드오프

- 리스크 1: npm 이 무인 워커 허용 목록에 없다. 대응은 batch 1 에서 막히면 `blocked` 로 보고하는 것이다. 사람이 `install` 을 대신 돌린다. lock 이 없으면 이후 batch 도 못 돈다.
- 리스크 2: Next 16 과 `eslint-config-next` 의 flat config export 이름이나 Tailwind v4 설정이 이 문서의 가정과 다를 수 있다. 대응은 설치된 버전의 문서와 타입을 보고 `eslint.config.mjs` 와 `postcss.config.mjs` 만 고치는 것이다. 스크립트 이름과 lint 명령은 바꾸지 않는다.
- 리스크 3: `tsconfig.json` 의 `include` 에 `test` 와 `e2e` 가 있는데 이 task 에는 그 디렉토리가 없다. `src` 에 파일이 있으니 입력 없음 오류(TS18003)는 나지 않는다. 나면 `next-env.d.ts` 가 입력으로 잡히는지 batch 1 에서 확인한다.
- 리스크 4: V4 임시 확인 파일이 남으면 TASK-0b·0d 의 `test/` 와 충돌한다. 대응은 확인 직후 지우고 `git status` 로 `test/` 가 없는지 보는 것이다.
- 리스크 5: `output: 'export'` 에서 `sitemap.ts`·`robots.ts`·`llms.txt/route.ts` 는 `dynamic = 'force-static'` 이 없으면 빌드가 막힌다. 세 파일에 명시한다. 이 task 의 게이트는 `build` 를 돌리지 않는다. 빌드 성공은 후속 task 가 확인한다.
- 리스크 6: `defaultBuildApiOrigin` 이 빈 문자열이라 운영 빌드는 `HOLIDAY_PLANNER_API_ORIGIN` 이 없으면 실패한다(ADR N절 상류 확인 요청과 INDEX N절). 이 task 는 값을 만들지 않는다.
- fan-in: graphify skip 사유는 신규 디렉토리(`apps/holiday-planner-web/`)라 기존 심볼 수정이 없고 변경이 신규 파일뿐이기 때문이다.
- 트레이드오프: 파일이 38개라 batch 를 8개로 쪼갰다(파일 5개 이하 규칙). batch 1 은 설정 파일 8개를 한 commit 에 담는다. 줄 수가 작고 책임이 하나(패키지·설정 골격과 lock)라서다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 채운다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족(typecheck 오류 0건, 경로·이름 대조는 batch 2~6c 몫) · static `npm --prefix apps/holiday-planner-web run typecheck`<br>V2 부분 충족(lint 오류 0건, 경고 1건) · static `npm --prefix apps/holiday-planner-web run lint`. 최종 충족은 6c 뒤 | skip: 신규 디렉토리, 기존 심볼 수정 없음 | 해당 없음(설정 batch, 판정 로직 없음) | 없음(설정 batch) |
| 2 | V1·V2 부분 충족 · static typecheck·lint 오류 0건<br>V4 충족 · unit 임시 stub-smoke(planBreak null, parseLeaveDays null, normalizeSearchQuery '', validateSignup []) 통과 | skip: 신규 디렉토리, 기존 심볼 수정 없음 | 해당 없음(스텁, 판정 로직 없음) | 없음(스텁). V4 는 임시 stub-smoke 확인, 커밋 안 함 |
| 3 | V1·V2 부분 충족 · static typecheck·lint 오류 0건 | skip: 신규 디렉토리, 기존 심볼 수정 없음 | 해당 없음 | 없음(스텁) |
| 4 | V1·V2 부분 충족 · static typecheck·lint 오류 0건<br>V3 충족 · static grep -cE 결과 74, 값 74개를 brief 5절 표 순서·값과 대조 | skip: 신규 디렉토리, 기존 심볼 수정 없음 | 해당 없음 | 없음(스텁) |
| 5 | V1·V2 부분 충족 · static typecheck·lint 오류 0건<br>V4 충족 · unit 임시 stub-smoke(guideLines 두 빈 배열) 통과 | skip: 신규 디렉토리, 기존 심볼 수정 없음 | 해당 없음 | 임시 stub-smoke 확인, 커밋 안 함 |
| 6a | V1·V2 부분 충족 · static typecheck·lint 오류 0건 | skip: 신규 디렉토리, 기존 심볼 수정 없음 | 해당 없음 | 없음(스텁) |
| 6b | V1·V2 부분 충족 · static typecheck·lint 오류 0건 | skip: 신규 디렉토리, 기존 심볼 수정 없음 | 해당 없음 | 없음(스텁) |
| 6c | V1·V2 충족 · static typecheck·lint 오류 0건<br>V5 충족 · unit gate_verify.sh green(tests_run=249) | skip: 신규 디렉토리, 기존 심볼 수정 없음 | 해당 없음 | 없음(스텁) |

## N. Notes

- 이 문서를 쓰는 동안 셸 권한이 없었다. `python3 ~/.ai-config/scripts/verify_gate_mapping.py toy-venture-go-r2 TASK-0a` 와 `~/.ai-config/scripts/ultra/gate_verify.sh` 의 실재 확인을 돌리지 못했다. 게이트 칸은 `unit`·`static` 두 값만 썼고 V1~V5 를 모두 담았다. 오케스트레이터가 `GATE_MAPPING` 을 한 번 돌려 확인한다.
- ADR-0005 상류 확인 요청 네 건(오류 신고 경로·사전 등록 본문·`defaultBuildApiOrigin`·시험 실행기의 vitest 집계)은 이 task 의 스텁 범위 밖이다.
