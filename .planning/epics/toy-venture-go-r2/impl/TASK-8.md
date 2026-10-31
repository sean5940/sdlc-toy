<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: active
epic-key: toy-venture-go-r2
task-id: TASK-8
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 학교별 안내 페이지 빌드 자료와 화면 (UX-toy-venture-go-r2-06)

## 판정 요약

- 만드는 것: 빌드 때 서버에서 초등학교 목록과 학사일정을 받는 `createApiGuideDataSource`(재시도·1% 규칙 포함)와 안내 줄 문구 `guideLines`를 만든다. 학교마다 `/schools/<코드>` 정적 HTML(제목·기준일·휴업일 목록·구간 목록·공지 안내·없음 안내)을 그린다. 그 아래에 계산 묶음 `GuideCalculator`(연차 칸·계산·실패 안내·`school_select_view`)가 붙는다. `MemoryPlannerApp` 의 `/schools/<코드>` 경로도 같은 본문 컴포넌트를 그린다.
- 지금 판정할 것(모두 무인 모드 기본값으로 정했다. 다르게 가려면 알려 주세요):
  - 1% 규칙의 분모: 「초등학교로 확인된 학교 수 + 조회에 실패한 학교 수」로 잡았다. 원문(brief 5.6·TASK-0a 부연 5)은 「대상의 1%」뿐이라 분모가 없다. 사이트맵 전체 개수를 분모로 잡으면 중·고교가 섞여 기준이 느슨해진다. 그래서 엄격한 쪽을 골랐다. 「넘는다」는 `빠진 수 / 분모 > 0.01` 이다(100곳 중 1곳 실패는 통과 2곳은 실패).
  - 빌드 실패의 구현: 「종료 코드 1」은 `load()` 가 빠진 개수만 담은 오류를 던지고 `next build` 가 1 로 끝나는 것으로 만든다. `process.exit(1)` 을 직접 부르지 않는다(Next 빌드 워커 안에서 코드가 보장되지 않는다).
  - `createApiGuideDataSource` 옵션에 `timeoutMs`(기본 10000)와 `retryDelaysMs`(기본 `[1000, 2000, 4000]`)를 선택값으로 더한다. TASK-0a 6절 시그니처를 넓히는 것이다. 기본값이 같아 호출부는 안 바뀐다. 시험이 7초씩 기다리지 않게 하려는 것이다.
  - 화면 명세와 다르게 간 곳: 방학 줄은 「여름방학」이 아니라 「<시작> ~ <끝> 방학」이다(TASK 명세 2절이 이미 정했다. 서버 자료에 행사 이름이 없다). 그 밖의 요소·Key 는 brief 5.6 과 같다.
  - `MemoryPlannerApp` 이 받는 것은 `guideSchool`(School)뿐이라 휴업일·구간 줄 문구를 만들 자료가 없다. 공유 본문 `SchoolGuideView` 의 `lines`·`builtOn` 을 선택값으로 둔다. 메모리 앱은 제목과 계산 묶음만 그리고 실제 페이지는 목록까지 그린다. 목록 줄 문구는 `guideLines` unit(TC-041)과 playwright(TC-018~020)가 본다.
  - TC-018 은 끝의 사이트맵 단언(`out/sitemap.xml` 에 `/schools/7010001`)이 TASK-9 전까지 빨갛다. 테스트 파일 하나라 TC-018 은 통째로 green 이 되지 않는다. V2 는 「HTML 단언이 지난다」만 요구하므로 playwright 보고에서 실패 줄이 사이트맵 줄(22행) 하나뿐인지로 판정한다(4절 V2 행 참조).
- 남은 위험: (1) 운영 빌드의 `defaultBuildApiOrigin` 이 아직 `''`(INDEX N절 열린 점 4)이다. `HOLIDAY_PLANNER_API_ORIGIN` 없이는 운영 빌드가 목록을 못 받아 실패한다(의도). (2) V2 의 빌드 명령은 환경 변수 접두(`HOLIDAY_PLANNER_FIXTURE=... HOLIDAY_PLANNER_TODAY=... npm --prefix ...`)로 시작한다. 무인 allowlist 의 `Bash(npm --prefix apps/holiday-planner-web run:*)` prefix 에 안 걸려 막힐 수 있다. 막히면 V2 는 워커가 못 돌린다. 대안은 4절 V2 비고에 적었다. (3) 실제 종료 코드 1 은 단위 시험이 throw 까지만 본다. 운영 빌드(S6)에서야 닿는다. (4) V2 의 사이트맵 단언은 TASK-9 로 deferred(task V2 원문)라 `out-of-scope` 로 뺐다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `defaultBuildApiOrigin` 실제 값 | INDEX N절 열린 점 4(사람) | 값이 오면 상수 한 줄 교체. 그 전까지 `''` 유지 |

## 1. 가정·전제

- A1: 직전 동형 문서 답습(3a)은 쓰지 않았다. 이 task 의 파일은 TASK-3(fixture 갈래·스텁)과 TASK-6·7(screens.tsx)에서 온 것이라 직접 읽어 확인했다.
- A2: 서버 응답 꼴은 `lib/holiday_planner/server/api_handler.dart` 로 확인했다. `POST /api/schools/lookup {"schoolCode"}` 는 200 `{"school": {…}}` 을 주고 없으면 404 다. `POST /api/calendar {"school", "from"}` 는 `PlannerCalendar` JSON 을 준다. `/sitemap-schools.xml` 은 `school_pages.dart` 의 `renderSchoolSitemap` 이 `<url><loc>…/schools/<코드></loc></url>` 로 낸다(코드는 `Uri.encodeComponent`). 코드는 `<loc>` 안 마지막 경로 토막을 `decodeURIComponent` 해서 얻는다.
- A3: `loadGuideData` 의 api 갈래 빌드 날은 `todayInSeoul()` 이다(`HOLIDAY_PLANNER_TODAY` 는 fixture 에서만 쓴다. TASK-0a 부연 5). 지금 스텁은 `today ?? ''` 를 넘기므로 batch 1 에서 고친다.
- A4: 이 task 는 새 화면이 아니라 이미 정해진 정적 라우트 `/schools/[schoolCode]` 의 본문과 계산 묶음을 채운다. 컨테이너 대안 셋을 따졌다. (a) 라우트 페이지는 채택한다. 주소가 계약이고 검색 노출용 HTML 이 필요하다. (b) 모달·시트는 배제한다. 본문 읽기가 목적이라 초점을 가둘 이유가 없고 처음 받은 HTML 에 본문이 있어야 한다. (c) 클라이언트에서 데이터를 받는 화면은 배제한다. AC-018 이 스크립트 없는 HTML 을 요구한다.
- A5: 본문은 서버 컴포넌트 `SchoolGuideView` 이고 계산 묶음만 `'use client'` 인 `screens.tsx` 의 `GuideCalculator` 다. `SchoolGuideView` 는 `node:fs` 를 쓰는 `build/guideData.ts` 를 import 하지 않는다. 줄 문구는 페이지가 `guideLines` 로 만들어 props 로 넘긴다. 클라이언트 번들인 `MemoryPlannerApp` 이 import 해도 안전하게 하려는 것이다.
- A6: `school_notice` 요소는 같은 태그가 중첩되지 않는 `<p>` 로 둔다. TC-018 의 `elementTexts` 정규식이 가장 가까운 닫는 태그에서 끊기 때문이다. `closure_item`(`li`)·`break_item`(`li`)·`data_date`(`p`)·`guide_empty`(`p`)도 같다.
- A7: 머리글·바닥글(Key `06.service_name`·`06.service_guide_link`)은 TASK-3 의 `AppFrame` 이 이미 그린다. 이 task 는 건드리지 않는다. Key `06.*` 열여섯 중 이 task 가 붙이는 것은 열넷이다(`page_title`·`closure_list`·`closure_item`·`break_list`·`break_item`·`data_date`·`school_notice`·`guide_empty`·`selected_school`·`leave_days_input`·`leave_days_hint`·`calculate_button`·`request_error`·`retry_button`).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/build/apiOrigin.ts` | 수정 | 스텁(`buildApiOrigin` 은 `''`, `siteUrl` 은 고정 URL)을 규칙대로 구현한다. `HOLIDAY_PLANNER_API_ORIGIN ?? defaultBuildApiOrigin`(끝 `/` 제거)과 `SDLC_SITE_URL ?? SITE_BASE_URL ?? 'http://localhost:3000'`. `defaultBuildApiOrigin` 은 `''` 유지 | read, qmd |
| `apps/holiday-planner-web/src/build/guideData.ts` | 수정 | `createApiGuideDataSource` 몸통(사이트맵 → lookup → 초등 거르기 → calendar, 동시 8, 10초, 1·2·4초 재시도, 실패 제외, 1% 규칙)과 `guideLines` 몸통을 채운다. `loadGuideData` api 갈래 빌드 날은 `todayInSeoul()`. fixture 갈래·모듈 캐시는 그대로 | read, qmd |
| `apps/holiday-planner-web/src/build/guideData.test.ts` | 수정 | 기존 fixture 갈래 4건은 유지한다. V3 단위 시험(가짜 `fetchImpl`)과 `guideLines` 방학·연차 0 분기 시험을 더한다 | read |
| `apps/holiday-planner-web/src/build/apiOrigin.test.ts` | 신규 | `buildApiOrigin`·`siteUrl` 우선순위·빈 문자열·끝 슬래시 | read |
| `apps/holiday-planner-web/src/ui/SchoolGuideView.tsx` | 신규 | 서버 컴포넌트 본문: h1 제목, 기준일, 두 목록 또는 `guide_empty`, 공지 안내, `GuideCalculator` | read |
| `apps/holiday-planner-web/src/ui/screens.tsx` | 수정 | 스텁 `GuideCalculator` 를 채운다(학교 표시, 연차 칸·도움말, 계산 버튼, 실패 안내·다시 시도, `school_select_view` 한 번). 다른 화면 코드는 건드리지 않는다 | read, qmd |
| `apps/holiday-planner-web/src/ui/MemoryPlannerApp.tsx` | 수정 | `/schools/<코드>` 경로가 `GuideCalculator` 직접 대신 `SchoolGuideView`(lines 없이)를 그린다 | read |
| `apps/holiday-planner-web/app/schools/[schoolCode]/page.tsx` | 수정 | `generateStaticParams` 유지. `generateMetadata` 제목. 본문 `SchoolGuideView` 와 `guideLines` | read, qmd |

**손대지 말 것**: `src/ui/screens.tsx` 의 `SchoolSearchScreen`·`ResultScreen`·`AlertPanel`·`ReportScreen`·`AboutScreen`·`ConsentBanner`·`SiteHeader`·`SiteFooter` 와 그 TC(TASK-6·7). TASK-3 의 fixture 갈래(`createFixtureGuideDataSource`)와 `loadGuideData` 의 fixture 분기·캐시 키. `AppFrame.tsx`·`AppShell.tsx`. `app/sitemap.ts`·`robots.ts`·`llms.txt`·JSON-LD·canonical·OG(TASK-9). 서버 코드(`lib/holiday_planner/server/`). `test/acceptance/**`·`e2e/acceptance/**`(TASK-0b 가 쓴 시험이라 고치지 않는다).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 빌드 자료 소스와 안내 줄 문구 | `src/build/apiOrigin.ts`, `src/build/apiOrigin.test.ts`, `src/build/guideData.ts`, `src/build/guideData.test.ts` | 판정 순서(재시도 → 제외 → 1% 규칙)·경계값(1%)·null 빈값(연차 0·목록 없음)을 새로 쓰므로 새 시험 `src/build/guideData.test.ts`·`src/build/apiOrigin.test.ts`(포함 파일에 있음). `gate_verify.sh` green 과 `npm --prefix apps/holiday-planner-web run test -- test/acceptance/guideLines.test.ts` green(TC-041) |
| 2 | 안내 본문 컴포넌트와 계산 묶음(메모리 앱에서 보임) | `src/ui/screens.tsx`, `src/ui/SchoolGuideView.tsx`, `src/ui/MemoryPlannerApp.tsx` | 화면 동작 판정(계산 호출·이동·진행 표시·이벤트 한 번)은 인수 테스트가 받는다: `npm --prefix apps/holiday-planner-web run test -- test/acceptance/guideCalculator.test.tsx test/acceptance/events.test.tsx test/acceptance/requestStates.test.tsx`. `gate_verify.sh` green 과 `ui_lint.py` 위반 0. 실패 안내 분기는 인수 테스트에 단언이 없다(5절 리스크) |
| 3 | 실제 페이지에 연결(`/schools/<코드>` HTML) | `app/schools/[schoolCode]/page.tsx` | V2 빌드 뒤 `npm --prefix apps/holiday-planner-web exec playwright test -- e2e/acceptance/guidePage.spec.ts` 와 `out/schools/7010001.html` Read. `gate_verify.sh` green 과 `ui_lint.py` 위반 0 |

batch 2 가 먼저 메모리 앱 화면에 보인다. batch 3 이 같은 본문을 실제 페이지로 연결한다. 위젯 신설과 그 배치는 나누지 않았다(`SchoolGuideView` 와 `GuideCalculator` 가 batch 2 에서 같이 배치된다).

batch 1 설계 요점(워커 지침):

- 사이트맵 파싱: `<loc>` 안 문자열의 마지막 `/` 뒤를 `decodeURIComponent` 한다. 중복 코드는 한 번만 센다.
- lookup: 200 이면 `schoolFromJson(body.school)` 로 읽고 `level` 이 `guideSchoolLevels` 에 있으면 대상이다. 404 는 재시도하지 않고 빠진 학교로 센다. 그 밖의 실패(던짐·non-2xx·본문 읽기 실패·10초 초과 `AbortSignal.timeout`)는 `retryDelaysMs` 만큼 기다리며 재시도한다. 끝까지 실패하면 빠진 학교다.
- calendar: `calendarFromJson` 으로 읽는다. 재시도·제외 규칙은 lookup 과 같다.
- 동시 `concurrency`(기본 8) 개씩 풀을 돌린다. 결과는 사이트맵 순서를 유지한다.
- 목록을 못 받거나(재시도 뒤에도) `origin` 이 `''` 이면 던진다. `missing / (대상 학교 수 + lookup 실패 수) > 0.01` 이어도 던진다. 오류 메시지는 개수만 담고(예: 「안내 페이지 대상에서 빠진 학교 N곳」) 학교 이름·코드·URL 을 넣지 않는다. `cause` 도 붙이지 않는다. 정상 종료할 때 빠진 학교 수는 `console.warn` 으로 개수만 낸다.
- `guideLines`: `closureEntries({today: builtOn, scheduleEnd, holidays, schoolClosures})` 의 closure 는 「<날짜> <koreanWeekdayName> 재량휴업일」(공백 하나씩)이다. vacation 은 「<시작> ~ <끝> 방학」이다. `breakHints({…, minDays: 3})` 는 「<시작> ~ <끝>, 연차 <N>일이면 함께 쉬어요」이고 `leaveNeeded === 0` 이면 「<시작> ~ <끝>, 연차 없이 함께 쉬어요」다.

batch 2 설계 요점:

- `GuideCalculator({school})`: `SchoolSearchScreen` 의 `CalcState`·`failureMessage`·`inputClass`·`screenButtonClass`·`parseLeaveDays`·`usePlanner().calculate` 를 그대로 쓴다. raised 면 `section`(제목 「내 연차로 다시 계산하기」) 안에 「학교」 라벨과 `selected_school`(학교 이름만 보이고 바꾸는 칸은 없다)을 둔다. 이어서 연차 입력(`leave_days_input`, 라벨 「쓸 수 있는 연차 일수」, 단위 「일」)과 `leave_days_hint`(규칙 위반이면 `text-destructive font-bold`)를 둔다. 실패하면 계산 버튼 바로 위에 `request_error` 와 `retry_button` 이 보이고 연차 일수는 지우지 않는다. `calculate_button` 은 진행 중 「계산하는 중」·`disabled`·`aria-busy` 다. 다시 시도는 마지막 (school, days) 로 다시 보낸다.
- `school_select_view`: 같은 `useRef` 가드 패턴으로 처음 그려질 때 한 번 `analytics.logEvent(schoolSelectViewEvent)` 를 부른다.
- 결과 주소·이벤트에 학교를 싣지 않는다. `calculate` 가 `store.saveSchool` 과 `navigator.push('/result')` 를 한다.
- `SchoolGuideView({school, builtOn?, lines?})`: h1(`page_title`) 「<학교 이름> 재량휴업일과 방학」. `builtOn` 이 있으면 `data_date` 「자료 기준일 <날짜>」. `lines` 가 있으면 두 목록 소제목 「다가오는 재량휴업일·방학」·「함께 쉬려면 필요한 연차」(`closure_list`/`closure_item`, `break_list`/`break_item`)를 그린다. 두 배열이 모두 비면 `guide_empty` 하나(「다가오는 재량휴업일·방학 정보가 아직 없어요」)가 두 목록 자리를 대신한다. `school_notice` 「학교 공지로 날짜를 확인하세요」. 마지막에 `GuideCalculator`. `lines` 가 없으면(메모리 앱) 기준일·목록·`guide_empty` 를 그리지 않는다.
- `GuideCalculator` 는 학교를 props 로 받으므로 서버 렌더에서 `store` 를 읽지 않는다. 하이드레이션 불일치가 없다.

batch 3 설계 요점:

- 페이지: `params` 는 Promise(Next 16)다. `export default async function SchoolGuidePage({params})` 에서 `loadGuideData()` 로 학교를 찾고 `guideLines(entry, data.builtOn)` 을 `SchoolGuideView` 에 넘긴다. 못 찾으면 `notFound()` 다(`dynamicParams = false` 라 정상 경로에서는 안 닿는다).
- `generateMetadata({params})`: `title: '<학교 이름> 재량휴업일과 방학 - 가족 연휴 계산기'`. description·canonical·openGraph·JSON-LD 는 TASK-9 몫이라 넣지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | `test/acceptance/guideLines.test.ts` TC-041: `guideLines`(예시초등학교는 휴업일 둘·구간 하나 빈 학교는 빈 배열 둘), `breakHints`·`closureEntries`, fixture 소스 로드(학교 둘) | 인수 테스트 TC-toy-venture-go-r2-021·030·041(widget, CIC-0009)이 green 이다. TC-031 은 안내 페이지 계산 버튼 단언까지 여기서 전부 green 이 된다. |
| V1 | 2 | widget | `guideCalculator.test.tsx` TC-021(`selected_school` 에 예시초등학교를 보고 연차 `'2'` 를 넣어 계산하면 `fetchCalendar` 인자 `(school,'2027-05-01')` 과 `/result` 와 결과 문구 셋이 나오고 경로·`onNavigate` 에 학교 코드·이름이 없으며 `store.loadSchool()` 에 학교가 있다). `events.test.tsx` TC-030(`['school_select_view']` 한 개와 `pageLocation` `https://test.local/schools/7010001`, `rerender` 뒤에도 한 개). `requestStates.test.tsx` TC-031(안내 계산 버튼 「계산하는 중」·`disabled`, 다시 눌러도 호출 1회) | 인수 테스트 TC-toy-venture-go-r2-021·030·041(widget, CIC-0009)이 green 이다. TC-031 은 안내 페이지 계산 버튼 단언까지 여기서 전부 green 이 된다. |
| V2 | 3 | integration | 빌드 뒤 `guidePage.spec.ts` TC-019(`/schools/7010001` 의 `06.break_item` 1개와 문구 「2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요」 그리고 `2027-05-08` 로 시작하는 줄 없음), TC-020(`/schools/7010004` 의 `guide_empty` 문구와 목록 0개와 `selected_school` 예시중앙초등학교와 입력·버튼 보임) | fixture 빌드(`HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build`) 뒤 TC-toy-venture-go-r2-019·020(integration, CIC-0010)이 green 이다. |
| V2 | 3 | integration | TC-018 의 HTML 단언: 스크립트 없는 `request.get` 응답의 `<title>`(예시초등학교·재량휴업일), `closure_item`(2027-05-03·04), `data_date`(2027-05-01), `school_notice` 문구. 실패 줄이 사이트맵 단언(spec 22행) 하나뿐이면 HTML 단언은 지난 것으로 본다. 아울러 `out/schools/7010001.html` 을 Read 로 열어 같은 문구가 스크립트 없이 보이는지 확인한다(`curl` 불필요) | TC-toy-venture-go-r2-018 의 HTML 단언(제목·휴업일·기준일·공지 안내)이 지난다. `curl` 없이 `out/schools/7010001.html` 을 읽어도 그 문구가 있다(스크립트 없이 읽힌다). |
| V2 | 3 | out-of-scope | TASK-9 까지 deferred. task V2 원문이 사이트맵 단언은 TASK-9 까지 deferred 라고 적었다. TC-018 의 `out/sitemap.xml` 단언은 이 task 에서 검증하지 않는다 | 사이트맵 단언은 TASK-9 까지 deferred 이다. |
| V3 | 1 | unit | `src/build/guideData.test.ts`: 가짜 `fetchImpl`(경로별 응답)로 (가) 중·고교 lookup 은 제외하고 초등만 남음 (나) 첫 시도 실패 뒤 재시도 성공(`retryDelaysMs: [0,0,0]`) (다) 세 번 재시도 뒤에도 실패한 학교는 결과에서 빠지고 나머지는 남음 (라) 경계: 대상 100곳 중 1곳 실패는 통과 2곳은 던짐 (마) 사이트맵 요청 실패(재시도 소진)는 던짐 (바) `origin` `''` 는 던짐 (사) 던진 오류 메시지에 학교 이름이 없고 빠진 개수가 있음. `src/build/apiOrigin.test.ts`: 우선순위·빈 값 | `createApiGuideDataSource` 단위 시험(가짜 `fetchImpl`)이 초등학교만 거르기 재시도 뒤 성공 실패 학교 제외 1% 초과 시 실패 학교 목록 실패 시 실패 오류 출력에 학교 이름이 없음을 본다. 로컬 게이트(CIC-0006·0007·0008, unit 층)가 green 이다. |
| V3 | 1·2·3 | static | 매 batch 끝 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` 가 typecheck·lint·vitest(acceptance 제외) green(CIC-0006·0007·0008) | 로컬 게이트(CIC-0006·0007·0008, unit 층)가 green 이다. |
| V4 | 2·3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. batch 2·3 끝에 돌린다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. |

V2 비고: 빌드 명령은 위 표 문구 그대로 환경 변수 접두를 쓴다. 무인 allowlist 에서 막히면(남은 위험 2) 워커는 우회 명령을 만들지 않는다. V2 를 「미실행」으로 보고하고 batch 3 의 게이트 결과까지만 남긴다. 환경 변수 접두를 허용하는 allowlist 항목이 필요하며 오케스트레이터가 판단한다. `ultra.config.json` 의 `tc_runners` playwright `prepare` 가 같은 빌드를 하므로 TC 러너 경로가 열려 있으면 그쪽이 대안이다. 빌드가 끝나 `out/` 이 있으면 playwright 는 `exec` 항목으로 돈다.

## 5. 리스크·트레이드오프

- 리스크: 1% 규칙 분모가 원문에 없다(판정 요약 첫 항목). 분모를 바꾸면 `guideData.ts` 한 곳과 경계 시험 두 케이스만 바뀐다.
- 리스크: 공용 심볼 fan-in. 수정하는 export 는 `GuideCalculator`(스텁을 채우는 것이고 시그니처는 불변)와 `MemoryPlannerApp`(경로 분기 한 곳)이다. `src` 안에서 이름으로 센 참조는 `MemoryPlannerApp.tsx` 3건, `screens.tsx` 1건(정의), `MemoryPlannerApp.test.tsx` 3건이다. 모두 5 이하라 분할이나 호환 전략이 필요 없다. 대조군으로 같은 Grep 이 `MemoryPlannerApp` 을 위 세 파일에서 찾는 것을 확인했다. graphify skip 사유: `.planning/graphify-out/graph.json` 이 없고 worktree 에서 MCP 가 막혀 있어 이름 Grep 으로 대신했다.
- 리스크: `MemoryPlannerApp` 이 `GuideCalculator` 대신 `SchoolGuideView` 를 그리면 `MemoryPlannerApp.test.tsx` 의 기존 단언이 깨질 수 있다. batch 2 에서 그 파일을 먼저 돌려 본다. 깨지면 기존 단언을 고치지 말고 `SchoolGuideView` 가 기존 Key 를 그대로 내도록 맞춘다.
- 리스크: 안내 페이지 계산 실패·다시 시도(brief 5.6 error·offline)는 인수 테스트에 단언이 없다(TC-031 은 진행 표시까지만). 새 시험은 TASK-0b 의 테스트 경계를 넘으므로 만들지 않는다. `SchoolSearchScreen` 과 같은 구조로 구현해 같은 코드 경로에 기댄다. 이 한계를 자가검증 기록에 적게 한다.
- 리스크: `fetchImpl` 이 던지는 오류 메시지에 URL(학교 코드)이 들어갈 수 있다. 빌드 출력에 학교 이름이 없어야 하므로 던지는 오류는 개수 메시지로 새로 만든다. 원본 오류는 붙이지 않는다.
- 리스크: Next 16 에서 `params` 는 Promise 다. 동기로 읽으면 빌드가 경고하거나 실패한다. batch 3 에서 `await params` 로 쓴다.
- 대응: 각 batch 끝에 `gate_verify.sh`, batch 2·3 끝에 `ui_lint.py` 를 돌린다. TC-ID 를 앞머리에 둔 기존 인수 테스트는 건드리지 않는다.
- 트레이드오프: 선택 props 로 한 컴포넌트를 두 곳(메모리 앱·실제 페이지)에 쓰는 대신 메모리 앱은 목록을 그리지 않는다. 목록 문구는 순수 함수와 playwright 로 보증한다.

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
| 1 | V1 충족 · widget test/acceptance/guideLines.test.ts TC-041 green (batch 1 몫인 guideLines·fixture 소스). V3 충족 · unit src/build/guideData.test.ts·apiOrigin.test.ts + gate_verify.sh green (tests_run=249). V2·V4 는 batch 2·3 몫 | skip: worktree 에서 graphify MCP 가 막혀 있다. export 시그니처 변화는 createApiGuideDataSource 선택 옵션 2개 추가, buildApiOrigin·siteUrl 인자 기본값 추가뿐이라 호환된다 | 안 돌림 — 무인 워커 시간 제한, 판별자는 1% 경계(100곳 중 1곳 통과, 2곳 던짐) 쌍 | - 테스트: src/build/guideData.test.ts ← V3 — 케이스 10개 / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 0 (나머지 1은 초등 거르기 판정)<br>- 테스트: src/build/apiOrigin.test.ts ← V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 15개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 15개 = 케이스 15개, 모두 V·결함 종류 대응. 모킹은 가짜 fetchImpl 하나(서버 응답 대체)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget test/acceptance/guideCalculator.test.tsx TC-021, events.test.tsx TC-030, requestStates.test.tsx TC-031 green (3파일 7건). V3 충족 · static gate_verify.sh GATE_VERIFY_RESULT=green (tests_run=249). V4 충족 · static ui_lint.py 위반 0. V2 는 batch 3 몫 | skip: GuideCalculator 는 시그니처 불변(스텁을 채움), MemoryPlannerApp 은 내부 분기 한 곳만 바꿨고 worktree 에서 graphify MCP 가 막혀 있다. 이름 Grep 으로 센 참조는 계획 5절 그대로 5 이하 | 안 돌림 — 새 테스트가 없고 인수 테스트(TC-021·030·031)로 갈음 | - 테스트: 새로 쓴 테스트 없음. 인수 테스트 3파일과 기존 src/ui/MemoryPlannerApp.test.tsx(11건 green)로 갈음 ← V1 — 계산 호출·이동·진행 표시·이벤트 한 번은 TASK-0b 인수 테스트가 받는다. 실패 안내(request_error)·다시 시도(retry_button) 분기는 인수 테스트에 단언이 없고 새 테스트도 없어 미검증이다(SchoolSearchScreen 과 같은 구조로 구현해 TC-032 경로에 기댐)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족 · static gate_verify.sh GATE_VERIFY_RESULT=green (tests_run=249). V4 충족 · static ui_lint.py 위반 0(출력 없음). V2 미실행 — 권한 거부: 환경 변수 접두 fixture 빌드 명령이 don't ask 모드에서 거부돼 우회 없이 멈췄다. 따라서 playwright guidePage.spec.ts(TC-018 HTML 단언·사이트맵 단언 한 줄 여부, TC-019, TC-020)와 out/schools/7010001.html Read 도 못 돌렸다(out/ 없음). V2 는 satisfied: not-yet | skip: page.tsx 는 default export 페이지와 generateMetadata 라 공용 심볼 시그니처 변경이 아니다(Next 라우트 규약 파일, 참조하는 코드 없음) | 안 돌림 — 빌드 미실행이라 판별할 통합 시험이 없다 | - 테스트: 새로 쓴 테스트 없음 ← V2 — 페이지 연결은 TASK-0b 의 playwright 인수 테스트(guidePage.spec.ts)가 받는다. 이번 회차는 빌드 권한 거부로 돌리지 못했다<br>- 테스트(리뷰 반영): src/build/guideData.test.ts「학교 목록이 비어 대상 학교가 하나도 없으면 던진다」 ← V3 — 케이스 1개 / null 빈값 1. 분모 0 이면 NaN 비교로 통과하던 경로를 막는다. gate_verify.sh green(sha=983cfbb 위 작업트리)<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: eb95c80
