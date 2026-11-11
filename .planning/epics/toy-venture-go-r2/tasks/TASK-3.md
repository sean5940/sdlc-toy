<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-3
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r2-013, REQ-toy-venture-go-r2-018, NFR-toy-venture-go-r2-03]
tested-by: [TC-toy-venture-go-r2-022, TC-toy-venture-go-r2-024]
decided-by: [ADR-0005, UXDR-0003]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 앱 틀 — Provider·메모리 앱·공통 머리글과 바닥글·테마 토큰·없는 페이지·Hosting 설정

## 1. 목적

여섯 화면이 올라설 공통 틀을 만든다. 실제 앱(`app/layout.tsx`)과 시험 앱(`MemoryPlannerApp`)이 같은 화면 컴포넌트와 같은 `PlannerProvider` 를 쓰게 한다. 새 이름 「가족 연휴 계산기」, 테마 토큰, 없는 페이지 안내, 새 Hosting 사이트 설정을 함께 둔다.

- 연결되는 brief 능력: ADR-0005 2절 부연 1·3·4, REQ-toy-venture-go-r2-013(이름·없는 경로)·018(정적 내보내기), NFR-toy-venture-go-r2-03(토큰 밖 색 0)
- 끝나면: 다섯 경로(`/`·`/result`·`/report`·`/about`·없는 경로)가 공통 머리글·바닥글과 함께 정적 HTML 로 나온다. 화면 본문은 뒤 task 가 채운다.

## 2. 범위

- 영향 파일(추정):
  - `src/ui/PlannerProvider.tsx`: `usePlanner()`, `calculate`(fetchCalendar → planBreak → saveSchool → result 저장 → `navigator.push('/result')`, 실패는 `PlannerApiError` 를 그대로 던진다). `PlanResult.id` 는 결과마다 새 값이다(이벤트 한 번 규칙의 열쇠, TASK-6).
  - `src/ui/MemoryPlannerApp.tsx`: 경로를 메모리로 바꾸는 `PlannerNavigator`, `currentPath()`, `onNavigate`, `initialPath` 다섯 꼴. 공통 틀은 실제 layout 과 같은 컴포넌트다.
  - `src/ui/screens.tsx` 의 `SiteHeader`·`SiteFooter`(Key `<NN>.service_name`·`<NN>.service_guide_link`, 서비스 이름 링크는 첫 화면으로 replace).
  - `app/layout.tsx`(`<html lang="ko">`, Pretendard `next/font/local`, 실제 구현 주입: `createHttpPlannerApi()`·`createLocalStoragePlannerStore()`·`next/navigation` 라우터), 각 `page.tsx` 의 `metadata.title`(모든 화면에 「가족 연휴 계산기」), `app/not-found.tsx`(「찾는 페이지가 없어요」, `<a href="/">계산기로 가기</a>`).
  - `app/globals.css`·Tailwind 설정: DESIGN.md 역할 토큰(canvas·ink·hairline·focus·주 행동·보조 전경, `references/ui-quality.md` 4절 표)과 shadcn 테마 변수. 화면 코드는 역할 토큰 클래스만 쓴다.
  - Pretendard woff2 파일(앱 안). 외부 글꼴 요청을 내지 않는다.
  - 정적 내보내기가 동적 경로의 빈 `generateStaticParams` 를 받지 않으므로 빌드가 서도록 `src/build/guideData.ts` 의 `createFixtureGuideDataSource`·`loadGuideData`(fixture 갈래만)와 `app/schools/[schoolCode]/page.tsx` 의 `generateStaticParams`(학교 코드 목록)·`dynamicParams = false` 를 이 task 가 먼저 채운다. 안내 페이지 본문과 서버 갈래(`createApiGuideDataSource`)·`guideLines` 는 TASK-8 이다.
  - `next.config.ts`(`output: 'export'`, `trailingSlash: false`, `images.unoptimized`, `env.GA4_MEASUREMENT_ID`), Source 루트 `firebase.json`(ADR-0005 2절 부연 1: `hosting.public` `apps/holiday-planner-web/out`, `cleanUrls: true`, `trailingSlash: false`, rewrite `/api/**` → `run` `holiday-planner-api`·`asia-northeast3` 하나).
- 명시적 제외(non-goals): 화면 본문(TASK-4~8), 동의 안내 판(TASK-4), SEO 메타·JSON-LD·sitemap(TASK-9), 법적 링크(TASK-10), 실제 배포.
- 건드리면 회귀 나는 것: `firebase.json` 의 옛 `hosting.public build/web` 과 rewrite 셋은 이 task 로 바뀐다. 옛 Flutter 빌드(`tool/build_holiday_planner_web.sh`)·서버 코드·`Dockerfile.holiday_planner_server` 는 그대로 둔다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`PlannerApi`·`PlannerStore`)
- 외부 자원·결정: DESIGN.md 토큰 값이 Source 에 없다(INDEX N절 열린 점 5). Pretendard 글꼴 파일(SIL OFL)을 앱 안에 넣는다.

## 4. 검증 기준

- [ ] V1: `HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build` 가 성공하고 `out/index.html`·`out/result.html`·`out/report.html`·`out/about.html`·`out/404.html` 이 있고 fixture 학교 둘의 `out/schools/7010001.html`·`out/schools/7010004.html` 이 있다. 각 파일의 `<title>` 에 「가족 연휴 계산기」 가 있고 `404.html` 에 「찾는 페이지가 없어요」 와 `href="/"` 인 「계산기로 가기」 링크가 있다(static 층).
- [ ] V2: 인수 테스트 TC-toy-venture-go-r2-024(integration, CIC-0010)가 green 이 되는 데 필요한 것 가운데 이 task 몫(404 안내와 링크)이 지난다. 링크 뒤 `01.school_search_input` 단언은 TASK-5 까지 red 로 남는다(deferred). TC-toy-venture-go-r2-022 의 제목·머리글 단언은 화면별 task 와 TASK-11 에서 모두 지난다.
- [ ] V3: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 의 위반이 0 이다(`raw_color`·`ai_tell_hex` 포함, `globals.css`·Tailwind 설정은 테마 파일이라 검사 밖).
- [ ] V4: `firebase.json` 을 `python3 -m json.tool` 로 읽을 수 있고 `hosting.public` 이 `apps/holiday-planner-web/out`, rewrite 가 `/api/**` 하나다. `MemoryPlannerApp` 단위 시험이 `initialPath` 다섯 꼴의 `currentPath()` 와 `navigator.push` 뒤 `onNavigate` 호출을 본다. `typecheck`·`lint`·`test -- --exclude '**/acceptance/**'`(로컬 게이트)가 green 이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 화면 Key 번호: 결과 화면의 펼침(UX-03)은 머리글·바닥글 Key 를 따로 두지 않고 `02.*` 를 쓴다(테스트 계획 TC-022).
