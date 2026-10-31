<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-3
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-3.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 앱 틀 — Provider·메모리 앱·공통 머리글과 바닥글·테마 토큰·없는 페이지·Hosting 설정

## 판정 요약

- 만드는 것: TASK-0a 가 남긴 스텁(`PlannerProvider`·`MemoryPlannerApp`·`SiteHeader`·`SiteFooter`·`guideData` 의 fixture 갈래·학교 안내 페이지의 `generateStaticParams`)에 몸통을 채웁니다. 실제 앱과 시험 앱이 함께 쓰는 공통 틀 `AppFrame` 을 새로 둡니다. 여기에 테마 토큰(`globals.css`)·Pretendard 글꼴·실제 구현 주입(`AppShell`)·세 화면의 `metadata.title`·`firebase.json` 을 더합니다. UI task 입니다. 화면 본문은 없고 공통 틀과 404 가 화면으로 보입니다. 템플릿에 디자인/UI 명세 표가 없어 1절 A14 에 brief 5절과의 대조를 적었습니다.
- 지금 판정할 것: (1) DESIGN.md 토큰 값이 Source 에 없습니다(INDEX 열린 점 5). 잠정값을 잡고 대비를 잰 뒤 Notes 에 남깁니다. 값이 확정되면 `globals.css` 한 곳만 바꿉니다. (2) Pretendard woff2 는 npm 패키지 `pretendard` 에서 받아 `app/fonts/` 에 커밋합니다(외부 요청 0 유지). 받을 수 없는 환경이면 batch 1 에서 멈춥니다. (3) 없는 경로(404)에서도 머리글·바닥글은 보이므로 화면 번호가 필요한데 정할 근거가 없어 `01` 을 씁니다. brief 5.7 의 7번(404 안내는 Key 없음)과 겹쳐 보일 수 있어 올립니다. 404 안내 문구 요소 자체에는 Key 를 달지 않습니다. (4) `firebase.json` 에서 옛 `/schools/**`·`/sitemap-schools.xml` rewrite 를 뺍니다. task 가 rewrite 를 `/api/**` 하나로 정했습니다. 사이트맵은 정적 파일이 맡습니다(TASK-9). (5) `firebase.json` 에 `site` 값을 넣지 않습니다. 새 Hosting 사이트 ID 가 입력에 없습니다.
- 남은 위험: V2 의 링크 뒤 `01.school_search_input` 단언은 TASK-5 까지 red 입니다(task 가 deferred 로 적음). `defaultBuildApiOrigin` 이 비어 있어 fixture 없는 빌드는 학교 목록이 없습니다(이 task 는 fixture 갈래만). `ConsentGatedAnalytics`·`createGtagTransport` 가 아직 스텁이라 실제 앱은 이벤트를 보내지 않습니다. 후속 task 몫이며 이 task 는 생성자 시그니처로만 연결합니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| DESIGN.md 토큰 값(색 역할 쌍 라이트·다크 두 벌 radius·그림자 단계) | Product DESIGN.md 확정(INDEX 열린 점 5) | 값이 오면 `app/globals.css` 만 교체. 그 전에는 잠정값으로 진행하고 대비 4.5:1(본문)·3:1(큰 글자·경계·포커스)을 쟀다고 Notes 에 적는다 |
| Pretendard woff2 입수 경로(npm 패키지 `pretendard`) | 워커 실행 환경의 네트워크 | 받지 못하면 batch 1 에서 멈추고 blocked 로 보고. 임의 대체 글꼴로 넘어가지 않는다 |
| 404 의 머리글 화면 번호 | 사람 확인(brief 5.7 의 7번 해석) | 기본은 `01`. 다르게 정하려면 `SiteHeader` 시그니처를 늘려야 하므로 TASK-0a 사본 변경(S3 CR)이 선행된다 |

## 1. 가정·전제

- A1: 공통 틀은 `src/ui/AppFrame.tsx`(새 파일 `'use client'`) 하나입니다. props 는 `{ path: string; children }` 입니다. 머리글·`<main>`·바닥글·`ConsentBanner` 를 순서대로 그립니다. 화면 번호는 `screenForPath(path)` 가 정합니다. `/` 는 `01`, `/result` 는 `02`, `/report` 는 `04`, `/about` 은 `05`, `/schools/<코드>` 는 `06` 이고 그 밖은 `01` 입니다. 실제 앱은 `usePathname()` 을 넣고 시험 앱은 메모리 경로를 넣습니다. 03(알림 펼침)은 `/result` 안이라 `02` 를 씁니다(TASK-3 N절).
- A2: 두 앱이 같은 파일을 쓰는 지점은 `AppFrame`·`PlannerProvider`·`screens.tsx` 입니다. 두 앱이 갈리는 곳은 주입과 경로 해석입니다. 주입은 실제 앱이 `createHttpPlannerApi()`·`createLocalStoragePlannerStore()`·`ConsentGatedAnalytics`+`createGtagTransport`·`next/navigation` 을 쓰고 시험 앱이 props 를 받는 차이입니다. 경로 해석은 실제 앱에서 Next 라우터가 `children` 을 고르고 시험 앱에서 `MemoryPlannerApp` 이 경로로 화면을 고르는 차이입니다.
- A3: `PlannerProvider.calculate(school, leaveDays)` 의 순서는 `api.fetchCalendar(school, today)` → `planBreak({today, scheduleEnd, holidays, schoolClosures, leaveDays})` → `store.saveSchool(school)` → 결과 상태 저장 → `navigator.push('/result')` 입니다. 앞 단계가 던지면 뒤 단계(저장·결과·이동)는 하지 않고 던진 `PlannerApiError` 를 그대로 올립니다. 예외를 바꾸지 않습니다. 화면이 `PlannerOffline`·`PlannerServerError` 로 문구를 가릅니다. 결과 상태는 `PlannerProvider` 의 React 상태(메모리)라 새로고침하면 사라집니다(UXDR-0003 부연 5).
- A4: `PlanResult.id` 는 모듈 카운터로 만든 `result-<순번>` 입니다. 호출마다 다른 값이면 충분합니다(이벤트 한 번 규칙의 열쇠 TASK-6). `crypto.randomUUID` 는 jsdom 환경 차이를 피하려고 쓰지 않습니다.
- A5: `today` 는 `props.today ?? todayInSeoul()` 을 Provider 가 한 번 정해 상태로 둡니다(`src/core/calendarDate.ts` 의 `todayInSeoul`).
- A6: `MemoryPlannerApp` 은 경로를 `useState` 로 들고 `PlannerNavigator` 를 만듭니다. `push`·`replace` 모두 먼저 모듈 변수 `lastPath` 를 바꾸고 다음에 경로 상태를 바꾼 뒤 `onNavigate(path)` 를 부릅니다. `lastPath` 를 렌더와 핸들러에서 바꾸는 까닭은 effect 순서입니다. 자식 화면의 effect(예: 결과 화면의 `plan_calculated` 의 `pageLocation`)가 부모 effect 보다 먼저 돌아 `currentPath()` 를 읽습니다. 초기 경로는 `useState` 초기화에서 `lastPath` 에 넣습니다. `replace` 도 `onNavigate` 를 부르는 것은 관습적 선택입니다. 인수 테스트는 `push` 로 간 경로만 단언하지만 경로 유출 검사는 두 호출을 모두 봐야 합니다.
- A7: 시험 앱의 경로별 화면은 다음과 같습니다. `/` 는 `SchoolSearchScreen`, `/result` 는 `ResultScreen`, `/report` 는 `ReportScreen`, `/about` 은 `AboutScreen` 입니다. `/schools/*` 는 `GuideCalculator school={guideSchool}` 이고 `guideSchool` 이 없으면 빈 div 입니다. 안내 페이지의 제목과 목록(서버 컴포넌트)은 TASK-8 이라 시험 앱에 넣지 않습니다.
- A8: `SiteHeader` 는 서비스 이름 링크 하나입니다. `<a href="/" {...uxKey(NN.service_name)}>가족 연휴 계산기</a>` 이고 클릭하면 기본 이동을 막고 `navigator.replace('/')` 를 부릅니다. `href="/"` 는 정적 HTML 과 새 탭용으로 남깁니다. `SiteFooter` 는 「서비스 안내」 링크 하나입니다. `<a href="/about" {...uxKey(NN.service_guide_link)}>서비스 안내</a>` 이고 클릭하면 `navigator.push('/about')` 를 부릅니다. 05 화면의 같은 링크는 지금 화면이라 `aria-current="page"` 를 답니다. Key 문자열은 `uxKeys.ts` 의 상수(`toyVentureGoR20{1,2,4,5,6}ServiceName`·`...ServiceGuideLink`)를 `screen` 값으로 골라 씁니다.
- A9: 새 화면·뷰 컨테이너를 띄우는 task 가 아닙니다. 공통 틀은 모든 라우트의 `layout` 안 요소라 라우트·모달·시트 대안 비교는 해당이 없습니다.
- A10: `next.config.ts` 는 이미 `output: 'export'`·`trailingSlash: false`·`images.unoptimized`·`env.GA4_MEASUREMENT_ID` 를 갖고 있어 고치지 않습니다(Read 로 확인).
- A11: 글꼴은 `app/fonts/PretendardVariable.woff2` 와 같은 폴더의 `LICENSE-Pretendard.txt`(SIL OFL)를 커밋합니다. 받는 법은 빈 임시 디렉토리에서 `npm pack pretendard` 로 받은 압축을 풀어 `PretendardVariable.woff2` 만 복사하는 것입니다. 앱 `package.json` 에 의존성을 더하지 않습니다. `next/font/local` 의 `src` 는 `./fonts/PretendardVariable.woff2` 이고 `variable: '--font-pretendard'`·`display: 'swap'` 입니다. `@theme inline` 의 `--font-sans` 가 그 변수를 가리킵니다.
- A12: 테마는 `app/globals.css` 에 `:root` 와 `.dark`(또는 `prefers-color-scheme`) 두 벌의 변수를 두고 `@theme inline` 으로 이름을 잇습니다. 필요한 역할은 brief 5절 문구에서 끌어냈습니다. canvas(`--background`)·ink(`--foreground`)·hairline(`--border`)·focus(`--ring`)·주 행동 남색(`--primary`)·보조 전경(`--muted-foreground`)·올린 면(`--card` UX 문구 「raised 면」)·휴일 빨강(UX 문구 「휴일 빨강 굵은 글씨」 기본은 `--destructive` 매핑)·보조 버튼(`--secondary`)입니다. radius 는 `--radius` 하나에서 단계를 계산합니다. 그림자는 단계 둘 이하입니다. 화면 코드(`.tsx`)에는 hex·`rgb(` 를 쓰지 않습니다(V3). 이 task 의 `.tsx` 는 시맨틱 클래스(`bg-background`·`text-foreground`·`border-border`·`text-muted-foreground`·`focus-visible:ring-ring`)만 씁니다.
- A13: 학교 안내 쪽을 채웁니다. `createFixtureGuideDataSource(path).load(builtOn)` 은 JSON 파일(`{builtOn, schools:[{school, calendar}]}`)을 읽어 `schoolFromJson`·`calendarFromJson` 으로 검증하고 `builtOn` 을 인자 값으로 덮은 `GuideData` 를 돌려줍니다. 파일이 없거나 꼴이 틀리면 던집니다. 빌드가 멈추는 것이 맞습니다. `loadGuideData(env)` 는 `HOLIDAY_PLANNER_FIXTURE` 가 있으면 fixture 갈래로 갑니다. 경로는 `process.cwd()` 기준으로 풀고 `builtOn` 은 `env.HOLIDAY_PLANNER_TODAY ?? 파일의 builtOn` 입니다. 없으면 `createApiGuideDataSource({origin: buildApiOrigin(env)})` 갈래이고 몸통은 TASK-8 이라 지금은 빈 목록입니다. 같은 환경 값으로는 한 번만 읽습니다(모듈 캐시 `Map<키, Promise>`). `generateStaticParams` 는 `data.schools.map(s => ({schoolCode: s.school.schoolCode}))` 입니다. `dynamicParams = false` 는 그대로입니다. 페이지 본문(`<div />`)과 `generateMetadata`(빈 객체)는 TASK-8 이 채웁니다. `<title>` 은 루트 `layout` 의 기본 metadata 가 받쳐 V1 의 안내 페이지 title 조건을 지킵니다.
- A14: brief 5절과의 대조입니다(머리글·바닥글·404·Key). (1) 머리글 서비스 이름과 Key `<NN>.service_name` 그리고 첫 화면 링크는 5.1·5.5 Key 표와 같습니다. (2) 바닥글 「서비스 안내」 링크와 Key `<NN>.service_guide_link` 도 같습니다. (3) 동의 안내 판은 화면 아래 공통 요소(5.1 default 와 5.7 부연 6)라 공통 틀 맨 아래에 `ConsentBanner` 를 둡니다. 본문은 TASK-4 입니다. 스텁이 빈 `div` 라 지금은 보이지 않습니다. (4) 404 는 「찾는 페이지가 없어요」와 「계산기로 가기」 링크이고 안내 요소에 Key 가 없습니다(5.7 의 7번). 같습니다. 다른 곳은 404 에서도 머리글·바닥글이 `01` 번호로 붙는 것입니다(판정 요약 3번). (5) 03 펼침은 `02.*` 를 씁니다. TASK-3 N절과 같습니다. brief 에는 머리글·바닥글의 배치(정렬 높이)와 404 의 모양이 적혀 있지 않습니다. 추측으로 채우지 않고 조용한 서식 종이 톤(5.7 부연 1)에 맞춰 왼쪽 정렬 한 줄 머리글과 한 줄 바닥글만 두며 Notes 에 남깁니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/app/globals.css` | 수정 | 테마 토큰(`:root`·`.dark`·`@theme inline`) | read |
| `apps/holiday-planner-web/app/fonts/PretendardVariable.woff2` | 신규 | 자체 호스팅 글꼴(A11) | read |
| `apps/holiday-planner-web/app/fonts/LICENSE-Pretendard.txt` | 신규 | SIL OFL 고지 | read |
| `apps/holiday-planner-web/src/ui/PlannerProvider.tsx` | 수정 | `PlannerProvider`·`usePlanner`·`calculate` 몸통(A3~A5). 스텁의 export 이름과 시그니처는 그대로 | read |
| `apps/holiday-planner-web/src/ui/PlannerProvider.test.tsx` | 신규 | `calculate` 호출 순서·실패 전파·`id` 갱신·`today` 단위 시험 | read |
| `apps/holiday-planner-web/src/ui/AppFrame.tsx` | 신규 | 두 앱이 함께 쓰는 공통 틀과 `screenForPath`(A1) | read |
| `apps/holiday-planner-web/src/ui/screens.tsx` | 수정 | `SiteHeader`·`SiteFooter` 두 함수의 몸통(A8). 다른 화면 함수는 건드리지 않는다 | read |
| `apps/holiday-planner-web/src/ui/MemoryPlannerApp.tsx` | 수정 | 메모리 `PlannerNavigator`·`currentPath()`·`onNavigate`·`initialPath` 다섯 꼴(A6·A7) | read |
| `apps/holiday-planner-web/src/ui/MemoryPlannerApp.test.tsx` | 신규 | 다섯 경로의 `currentPath()`·머리글 Key·`push` 뒤 `onNavigate`·서비스 이름 `replace` | read |
| `apps/holiday-planner-web/src/ui/AppShell.tsx` | 신규 | 실제 앱 주입 클라이언트 컴포넌트(`'use client'`). 실제 구현 4종과 `next/navigation` | read |
| `apps/holiday-planner-web/app/layout.tsx` | 수정 | Pretendard `next/font/local`·기본 `metadata.title`·`AppShell` 로 children 감싸기 | read |
| `apps/holiday-planner-web/app/not-found.tsx` | 수정 | 토큰 클래스로 모양만 입힘. 문구와 `href="/"` 링크는 그대로 | read |
| `apps/holiday-planner-web/app/result/page.tsx` | 수정 | `metadata.title = '가족 연휴 계산기'` | read |
| `apps/holiday-planner-web/app/report/page.tsx` | 수정 | 같은 이유 | read |
| `apps/holiday-planner-web/app/about/page.tsx` | 수정 | 같은 이유 | read |
| `apps/holiday-planner-web/src/build/guideData.ts` | 수정 | `createFixtureGuideDataSource`·`loadGuideData` fixture 갈래(A13) | read |
| `apps/holiday-planner-web/src/build/guideData.test.ts` | 신규 | fixture 읽기·`builtOn` 덮기·잘못된 파일 시험 | read |
| `apps/holiday-planner-web/app/schools/[schoolCode]/page.tsx` | 수정 | `generateStaticParams` 를 fixture 학교 코드 목록으로 | read |
| `firebase.json` | 수정 | `hosting.public`·`cleanUrls`·rewrite `/api/**` 하나(ADR-0005 2절 부연 1) | read |

`app/page.tsx` 는 `metadata.title` 이 이미 있어 고치지 않습니다(Read). `next.config.ts` 도 A10 대로 그대로입니다. `result`·`report`·`about` 세 `page.tsx` 는 모두 화면 컴포넌트 하나만 그리고 `metadata` 가 없음을 Read 로 확인했습니다.

호출자(fan-in): graphify skip 사유는 `.planning/graphify-out/graph.json` 이 없다는 것입니다(`graphify explain` 도 그래프 파일 없음 오류). 이 앱이 새로 생기는 중이라 TS 노드가 없습니다. 대신 Read 와 qmd 로 확인했습니다. 시그니처를 바꾸지 않고 스텁 몸통만 채우므로 호출자 영향은 없습니다. `PlannerProvider`·`MemoryPlannerApp`·`currentPath` 를 쓰는 곳은 `test/acceptance/acceptanceHelpers.tsx` 와 acceptance 시험들입니다. `SiteHeader`·`SiteFooter` 를 부르는 곳은 이 task 가 만드는 `AppFrame` 뿐입니다. `usePlanner` 는 후속 화면 task(4~8)가 모두 부르는 공용 심볼이라 caller 가 5개를 넘을 것으로 봅니다. 그래서 시그니처를 TASK-0a 사본 그대로 고정하고 batch 2 에서 따로 커밋합니다.

**손대지 말 것**: `firebase.json` 외의 옛 Flutter 빌드(`tool/build_holiday_planner_web.sh`)·서버 코드·`Dockerfile.holiday_planner_server`. 화면 본문(TASK-4~8)과 동의 안내 판 본문(TASK-4). SEO 메타·JSON-LD·sitemap(TASK-9)과 법적 링크(TASK-10). `createApiGuideDataSource`·`guideLines`(TASK-8). 인수 테스트(`e2e/acceptance/**`·`test/**`)와 `e2e/acceptance/fixtures/guide-data.json`(QA 소관). `next.config.ts`·`src/ui/uxKeys.ts`·`src/storage/*`·`src/api/*`·`src/core/*`.

## 3. Commit 로드맵

게이트와 테스트는 이 래퍼로만 돌립니다. 테스트 러너와 타입 검사를 직접 부르지 않습니다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2`. 판정(호출 순서·경로 해석)을 바꾸는 batch 는 새 테스트 파일을 같은 batch 에 둡니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 테마 토큰과 Pretendard 글꼴 | `app/globals.css`, `app/fonts/PretendardVariable.woff2`, `app/fonts/LICENSE-Pretendard.txt` | 래퍼 green. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0 |
| 2 | PlannerProvider 와 calculate | `src/ui/PlannerProvider.tsx`, `src/ui/PlannerProvider.test.tsx` | 래퍼 green(새 시험 포함) |
| 3 | 공통 머리글·바닥글과 메모리 앱 | `src/ui/AppFrame.tsx`, `src/ui/screens.tsx`, `src/ui/MemoryPlannerApp.tsx`, `src/ui/MemoryPlannerApp.test.tsx` | 래퍼 green(새 시험 포함). ui_lint 위반 0 |
| 4 | 실제 앱 틀과 없는 페이지 | `src/ui/AppShell.tsx`, `app/layout.tsx`, `app/not-found.tsx` | 래퍼 green. ui_lint 위반 0 |
| 5 | 세 화면의 문서 제목 | `app/result/page.tsx`, `app/report/page.tsx`, `app/about/page.tsx` | 래퍼 green |
| 6 | 학교 안내 정적 경로 자료 | `src/build/guideData.ts`, `src/build/guideData.test.ts`, `app/schools/[schoolCode]/page.tsx` | 래퍼 green(새 시험 포함). V1 빌드 명령 성공과 `out/` 파일·title·404 문구 확인 |
| 7 | 새 Hosting 설정 | `firebase.json` | `python3 -m json.tool firebase.json` 성공과 `hosting.public`·rewrite 확인. 래퍼 green |

batch 1~3 은 화면에 보이지 않는 토대(토큰·상태·공통 틀)라 먼저 둡니다. 화면에 처음 보이는 것은 batch 4(실제 머리글·바닥글·404 모양)입니다. 위젯 신설(`AppFrame`)과 그 배치(`AppShell`·`MemoryPlannerApp`)는 위젯을 batch 3 한 곳에서만 만들고 batch 4 에서 `AppFrame` 을 고치지 않습니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4~6 | static | `HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build` 성공. 이어서 `out/index.html`·`result.html`·`report.html`·`about.html`·`404.html`·`schools/7010001.html`·`schools/7010004.html` 의 존재와 각 `<title>` 의 「가족 연휴 계산기」 그리고 `404.html` 의 「찾는 페이지가 없어요」와 `href="/"` 「계산기로 가기」를 `ls`·`grep` 으로 본다 | `HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build` 가 성공하고 `out/index.html`·`out/result.html`·`out/report.html`·`out/about.html`·`out/404.html` 이 있고 fixture 학교 둘의 `out/schools/7010001.html`·`out/schools/7010004.html` 이 있다. 각 파일의 `<title>` 에 「가족 연휴 계산기」 가 있고 `404.html` 에 「찾는 페이지가 없어요」 와 `href="/"` 인 「계산기로 가기」 링크가 있다(static 층). |
| V2 | 4 | integration | 위 빌드 뒤 `e2e/acceptance/notFound.spec.ts`(TC-024) 한 파일을 돈다. `/no-such-page-xyz` 본문에 「찾는 페이지가 없어요」가 보이고 「계산기로 가기」를 누르면 경로가 `/` 가 되는 앞 두 단언이 지난다. 마지막 `01.school_search_input` 단언은 TASK-5 까지 red 로 남는다 | 인수 테스트 TC-toy-venture-go-r2-024(integration, CIC-0010)가 green 이 되는 데 필요한 것 가운데 이 task 몫(404 안내와 링크)이 지난다. 링크 뒤 `01.school_search_input` 단언은 TASK-5 까지 red 로 남는다(deferred). |
| V2 | 3 | widget | `MemoryPlannerApp.test.tsx` 에서 `initialPath` 가 `/`·`/result`·`/report`·`/about`·`/schools/7010001` 일 때 머리글 서비스 이름 요소의 `data-ux-key` 번호가 각각 `01`·`02`·`04`·`05`·`06` 이고 글자가 「가족 연휴 계산기」다. 바닥글 링크 Key 도 같은 번호다 | TC-toy-venture-go-r2-022 의 제목·머리글 단언은 화면별 task 와 TASK-11 에서 모두 지난다. |
| V3 | 1, 3, 4 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 종료 코드 0 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 의 위반이 0 이다(`raw_color`·`ai_tell_hex` 포함 `globals.css`·Tailwind 설정은 테마 파일이라 검사 밖). |
| V4 | 7 | static | `python3 -m json.tool firebase.json` 이 성공하고 출력의 `hosting.public` 이 `apps/holiday-planner-web/out` 이며 `hosting.rewrites` 가 `/api/**` 하나다 | `firebase.json` 을 `python3 -m json.tool` 로 읽을 수 있고 `hosting.public` 이 `apps/holiday-planner-web/out` 이며 rewrite 가 `/api/**` 하나다. |
| V4 | 3 | unit | `MemoryPlannerApp.test.tsx` 에서 다섯 `initialPath` 마다 `currentPath()` 가 같은 값이다. 바닥글 「서비스 안내」를 누르면 `currentPath()` 가 `/about` 이고 `onNavigate` 가 `['/about']` 를 받는다. 서비스 이름을 누르면 `/` 로 replace 되고 `onNavigate` 가 받는다. 누르기 전 `onNavigate` 호출은 0 이다 | `MemoryPlannerApp` 단위 시험이 `initialPath` 다섯 꼴의 `currentPath()` 와 `navigator.push` 뒤 `onNavigate` 호출을 본다. |
| V4 | 2 | unit | `PlannerProvider.test.tsx` 에서 `calculate` 가 `fetchCalendar(school, today)` → 저장 → 결과 → `push('/result')` 순서로 돈다. `PlannerOffline` 으로 실패하면 저장과 이동이 0 이고 같은 예외가 올라온다. 두 번 계산하면 `result.id` 가 다르다 | `typecheck`·`lint`·`test -- --exclude '**/acceptance/**'`(로컬 게이트)가 green 이다. |
| V4 | 6 | unit | `guideData.test.ts` 에서 fixture 파일을 읽어 학교 둘의 코드가 `7010001`·`7010004` 이고 `HOLIDAY_PLANNER_TODAY` 가 있으면 `builtOn` 이 그 값이며 없으면 파일 값이다. 파일이 없으면 던진다 | `typecheck`·`lint`·`test -- --exclude '**/acceptance/**'`(로컬 게이트)가 green 이다. |
| V4 | 1~7 | static | 매 batch 래퍼(typecheck·lint·vitest 인수 테스트 제외)가 green 이다 | `typecheck`·`lint`·`test -- --exclude '**/acceptance/**'`(로컬 게이트)가 green 이다. |

V4 의 `typecheck`·`lint`·`test` 는 로컬 게이트(래퍼)가 받습니다. 인수 테스트(`test/acceptance/**`)는 이 task 에서 대부분 red 로 남고 래퍼가 `--exclude` 로 뺍니다(TASK-0b 1절). 이 task 는 인수 테스트 파일을 고치지 않습니다.

## 5. 리스크·트레이드오프

- 리스크 1: Pretendard 가변 폰트 파일이 큽니다(수 MB). 첫 로드가 느려질 수 있습니다. 대응: `next/font/local` 은 빌드 때 `.next/static/media` 로 한 번만 내보내고 `display: swap` 으로 글자는 먼저 보입니다. 부분 폰트(subset) 전환은 값만 바꾸면 되는 후속 최적화로 Notes 에 둡니다.
- 리스크 2: `AppShell` 이 서버 렌더에서 `localStorage` 없이 저장소를 만듭니다. 대응: `createLocalStoragePlannerStore` 는 저장소가 없으면 읽기는 `null` 이고 쓰기는 무시하므로 prerender 가 안전합니다(TASK-2). 하이드레이션 값이 달라질 수 있는 학교·동의 읽기는 이 task 에서 렌더에 쓰지 않습니다. 후속 화면 task 가 effect 로 읽습니다.
- 리스크 3: `today` 를 Provider 가 한 번만 정해 자정을 넘겨 열어 둔 탭은 어제 날짜로 계산합니다. 대응: 허용합니다. 계산기를 한 번 쓰는 용도입니다. 이 한계는 코드 주석으로만 남깁니다.
- 리스크 4: `firebase.json` 의 rewrite 를 `/api/**` 하나로 줄이면 옛 `/schools/**` Cloud Run 안내 경로가 끊깁니다. 대응: 이 에픽의 방향(정적 HTML 로 대체)입니다. 실제 배포는 이 task 밖입니다.
- 리스크 5: fixture 없이 빌드하면 `loadGuideData` 가 빈 목록을 돌려 `generateStaticParams` 가 비고 정적 내보내기가 멈춥니다. 대응: TASK-8 이 서버 갈래를 채울 때까지 이 task 의 빌드 확인은 fixture 로만 합니다(V1 명령 그대로).
- 리스크 6: `currentPath()` 를 모듈 변수로 두면 한 시험 파일 안에서 앱을 여러 번 그릴 때 마지막 것만 가리킵니다. 대응: 계약이 「마지막으로 그린 앱의 경로」입니다(TASK-0a 사본). 충돌하지 않습니다.
- 리스크 7: 404 의 머리글 번호(`01`)가 첫 화면과 같은 `data-ux-key` 를 냅니다. 한 문서 안에 한 번뿐이라 e2e 선택자 충돌은 없습니다.
- 리스크 8: 토큰 잠정값입니다. 대응: 판정 요약의 첫 미결 사안입니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · static ui_lint (globals.css 는 검사 밖, .tsx 변경 없음) · 래퍼 green. 변경: Pretendard woff2 는 받지 않고 시스템 글꼴 스택으로 대체(오케스트레이터 결정) | skip: CSS 만 변경, export 심볼 없음 | 해당 없음: 테스트 대상 판정 없음 | 테스트: 미작성 — 스타일 토큰만 바꾸고 판정 로직이 없다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V4 충족 · unit src/ui/PlannerProvider.test.tsx (calculate 호출 순서·실패 전파·id 갱신) · 래퍼 green | skip: graphify-out 은 있으나 TS 노드가 없다. export 이름·시그니처는 스텁 그대로(usePlanner 반환형만 같은 구조의 interface 로 이름 붙임), 호출자 영향 없음 | 미실행: calculate 의 순서를 바꾸는 변이는 batch 뒤 따로 돌리지 않았다. 순서 단언(toEqual 배열)이 변이를 물도록 쓴 것으로 대신한다 | 테스트: src/ui/PlannerProvider.test.tsx ← V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>모킹: PlannerApi 가짜 ← V4(호출 순서·실패 전파), PlannerStore 호출 기록 ← V4(저장 여부), PlannerNavigator 가짜 ← V4(이동 여부)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · widget src/ui/MemoryPlannerApp.test.tsx (다섯 경로의 머리글·바닥글 Key 번호와 글자) · V4 충족 · unit 같은 파일 (currentPath 다섯 꼴, 서비스 안내 push, 서비스 이름 replace, 누르기 전 onNavigate 0) · V3 ui_lint 위반 0 · 래퍼 green | skip: graphify-out 은 있으나 TS 노드가 없다. 새 export(AppFrame·screenForPath)뿐이고 기존 시그니처는 그대로 | 미실행: 경로 해석 분기를 되돌리는 변이는 따로 돌리지 않았다. it.each 다섯 경로가 번호 매핑을 모두 단언한다 | 테스트: src/ui/MemoryPlannerApp.test.tsx ← V2·V4 — 케이스 4개(it.each 두 개가 경로 5개씩 펼침) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>모킹: 상한 미해당 — 가짜 api·analytics 는 쓰이지 않는 자리 채움이고 onNavigate 하나만 관측점이다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족 · static ui_lint 위반 0 · 래퍼 green. V2(integration notFound.spec.ts)는 이 무인 세션에서 브라우저·빌드를 돌리지 않아 미실행 — 오케스트레이터 몫. V1 빌드 확인도 미실행(batch 6 까지 이어서 확인할 항목) | skip: AppShell 신규, layout·not-found 는 export 시그니처 변경 없음 | 해당 없음: 판정 로직 없는 배선 | 테스트: 미작성 — 실제 구현을 꽂는 배선이라 떼어낼 판정이 없고 notFound.spec.ts 가 소유한다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 일부(세 화면 title) 반영 · static 래퍼 green. 빌드 뒤 title 확인은 batch 6 에서 이어서 한다 | skip: export 시그니처 변경 없음(metadata 상수 추가) | 해당 없음: 판정 로직 없음 | 테스트: 미작성 — 정적 metadata 상수라 판정이 없고 V1 빌드 확인이 소유한다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V4 충족 · unit src/build/guideData.test.ts (학교 코드·기준일 덮기·파일 기준일·없는 파일 던짐) · 래퍼 green. V1 충족 여부는 미실행 — 이 무인 세션에서 빌드 명령이 거부돼 오케스트레이터가 따로 돈다 | skip: loadGuideData·createFixtureGuideDataSource 시그니처는 스텁과 같다(env 기본값만 추가). 호출자는 안내 페이지 하나 | 미실행: 기준일 선택 분기를 되돌리는 변이는 따로 돌리지 않았다. 덮기·파일값 두 케이스가 각각 분기를 문다 | 테스트: src/build/guideData.test.ts ← V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 2개는 fixture 읽기와 없는 파일 던짐)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V4 firebase.json 충족 · static python3 -m json.tool 성공(public 이 apps/holiday-planner-web/out, rewrite 는 /api/** 하나). task 2절의 `trailingSlash: false` 도 더함. 옛 값을 단언하던 Flutter 시험 두 개를 새 값으로 고친 뒤 래퍼 green(sha=c2b6ca1 위 작업트리) | skip: JSON 설정 파일, export 심볼 없음 | 해당 없음: 판정 로직 없음 | 테스트: test/seo/deploy_config_test.dart 「웹 앱 정적 내보내기를 끝 빗금 없는 깔끔한 주소로 서비스한다」·「API 주소 하나만 Cloud Run 으로 보낸다」(옛 단언을 새 값으로 바꿈)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md` 8.1(DESIGN.md → 테마)과 `~/.ai-config/references/ui-quality.md` 4절.
- 토큰 잠정값을 정하면 라이트·다크 각 쌍의 잰 대비를 여기에 적습니다(워커).
- 시험 파일 이름에 인수 TC-ID 를 달지 않습니다(TASK-2 의 관례).
- 인수 테스트와의 접점: `acceptanceHelpers.tsx` 의 `mountApp` 은 `MemoryPlannerApp` 에 `api`·`store`·`analytics`·`today`·`initialPath`·`guideSchool`·`onNavigate` 만 넘깁니다. 이 task 는 그 일곱 props 이외를 요구하지 않습니다.
