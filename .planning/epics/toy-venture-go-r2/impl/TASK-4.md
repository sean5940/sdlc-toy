<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: active
epic-key: toy-venture-go-r2
task-id: TASK-4
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-4.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 지표 이벤트 전송·분석 쿠키 동의 안내 판·서비스 안내 화면

## 판정 요약

- 만드는 것: 스텁인 `ConsentGatedAnalytics`·`currentPageLocation`·`RecordingTransport`·`createGtagTransport` 에 몸통을 채웁니다. 스텁 `ConsentBanner`(동의 안내 판)와 `AboutScreen`(서비스 안내)도 그립니다. 판은 TASK-3 이 만든 `AppFrame` 맨 아래에 이미 꽂혀 있고 `AppShell` 이 실제 앱에 `ConsentGatedAnalytics`+`createGtagTransport` 를 이미 주입합니다(Read 로 확인). 그래서 이 task 는 `layout.tsx`·`AppShell.tsx`·`about/page.tsx` 를 고치지 않습니다. UI task 이고 화면에 처음 보이는 것은 batch 3(판)입니다.
- 지금 판정할 것: (1) task 2절은 `layout.tsx`·`MemoryPlannerApp` 에 판을 끼우고 `AppShell` 에 분석을 주입하라고 적었는데 TASK-3 이 둘 다 끝냈습니다. task 원문과 다르게 "고치지 않음"으로 갑니다(`AppFrame.tsx` 18~27행과 `AppShell.tsx` 23~27행). (2) `createTransport` 는 granted 이면서 보낼 항목이 있을 때 처음 한 번 부릅니다. 대기열이 빈 채 동의하면 부르지 않습니다. task 규칙 "granted 가 되면 그때 처음 한 번"의 빈 대기열 경우를 근거 없이 정한 것입니다. 보낼 게 없으면 gtag.js 를 불러올 이유가 없다는 판단입니다. (3) 판과 안내 화면의 선택 값은 마운트 뒤에만 그립니다(정적 HTML·하이드레이션 불일치 방지). 판 위치는 brief 5.1 의 "화면 아래에 붙는" 에 맞춰 흐름 안 `sticky bottom-0` 로 둡니다(내용을 가리지 않음). 위치·모양은 brief 에 더 적힌 것이 없어 이 해석은 추측입니다.
- 남은 위험: V3(playwright)·V4(`next build` 산출물)는 워커가 직접 돌리지 못할 수 있어 CI 에서만 확인됩니다. V2 의 TC-034 는 연차 칸(TASK-5)을 지나야 끝나고 TC-026·027 은 학교 선택(TASK-5)·계산(TASK-6)·가격 안내(TASK-7)를 지나야 끝납니다. 그 뒷부분은 TASK-7 까지 red 입니다(deferred). 기존 `MemoryPlannerApp.test.tsx` 는 `consent: null` 인 가짜 analytics 를 쓰므로 판이 새로 그려집니다. 단언 키가 달라 통과를 예상하지만 batch 3 에서 확인합니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 판 위치(흐름 안 sticky 대 fixed)와 마운트 뒤 표시 | 사람 확인(brief 5.1·5.7 부연 6 에 배치 기준 없음) | 기본은 sticky bottom-0. 다르게 정하면 `ConsentBanner` 클래스만 바뀐다 |
| 빈 대기열에서 동의할 때 `createTransport` 호출 여부 | 사람 확인(TASK-0a 부연 9 해석) | 기본은 호출하지 않음. 호출로 정하면 `setConsent` 한 줄과 unit 단언이 바뀐다 |

## 1. 가정·전제

- A1: `ConsentGatedAnalytics` 는 생성자에서 `store.loadConsent()` 를 읽어 `consent` 를 정합니다(`consent` 는 getter). 대기열은 `Array<{name, params, pageLocation}>` 이고 `logEvent` 를 부르는 시점에 `pageLocation()`(기본 `currentPageLocation()`)을 읽어 쌓습니다. `granted` 이면 대기열을 거치지 않고 바로 `transport.send` 합니다. `denied` 이면 아무것도 하지 않습니다. `consent === null` 이면 쌓습니다. 대기열 상한은 두지 않습니다(한 방문에서 이벤트가 여섯 종뿐).
- A2: `setConsent(choice)` 의 순서는 `store.saveConsent(choice)` → 내부 `consent` 갱신 → granted 면 대기열을 순서대로 보내고 비움 → denied 면 비움 → 구독자 알림입니다. 같은 값으로 다시 불러도 안전해야 합니다(granted→granted 에서 다시 보내지 않음). 동의 → 거절 전환 뒤 `logEvent` 는 전송 0 입니다. 거절 → 동의 전환 뒤에는 이후 이벤트가 나갑니다(버린 이벤트는 되살리지 않음). `createTransport` 는 결과를 한 번만 만들어 기억합니다. `null` 이면 계속 `null` 로 두고 보내지 않습니다.
- A3: `logEvent` 안의 `pageLocation()`·`send`·구독자 호출은 try/catch 로 감싸 예외를 밖으로 던지지 않습니다(task 2절). 삼킨 예외는 조용히 버립니다. 화면 흐름을 끊지 않는 것이 우선입니다.
- A4: `currentPageLocation(loc = window.location)` 은 `origin + pathname` 이고 `new URLSearchParams(loc.search).has('sdlc_smoke')` 일 때만 `?sdlc_smoke=1` 을 붙입니다. 값이 무엇이든 `1` 로 고정합니다. 다른 쿼리와 해시는 싣지 않습니다. `window` 가 없는 환경(서버 렌더)에서 `loc` 인자 없이 부르면 빈 문자열을 돌려줍니다. `logEvent` 가 서버에서 불릴 일은 없으나 방어입니다.
- A5: `createGtagTransport(measurementId, doc = document)` 는 `measurementId.trim() === ''` 이면 `null` 입니다. 아니면 transport 를 돌려주되 `<script async src="https://www.googletagmanager.com/gtag/js?id=<인코딩된 ID>">` 삽입과 `window.dataLayer`·`gtag` 함수 준비는 첫 `send` 때 한 번만 합니다(함수 안 지연 초기화). 초기화는 `gtag('js', new Date())` 다음 `gtag('config', id, {send_page_view: false})` 순서입니다. `send` 는 `gtag('event', name, {...params, page_location})` 입니다. `gtag` 는 표준 방식대로 `arguments` 를 `dataLayer` 에 push 하는 함수여야 gtag.js 가 읽습니다(`function gtag(){ dataLayer.push(arguments) }`). 객체 push 로 바꾸면 이벤트가 무시되니 주의입니다. 측정 ID 값은 코드·시험에 적지 않습니다. 시험은 V5 grep(`G-[A-Z0-9]{6,}`)에 걸리지 않는 값(예: 소문자 `'g-unit-test'`)을 씁니다.
- A6: 마운트 뒤 선택 읽기는 `useConsent()` 작은 훅 하나로 합니다(`screens.tsx` 안 비공개). `useSyncExternalStore(analytics.subscribe, () => analytics.consent, () => null)` 와 `mounted` 플래그(`useEffect` 로 true)를 함께 반환합니다. 판은 `mounted && consent === null` 일 때만 그리고 안내 화면의 값은 `mounted` 전에는 값 칸을 비웁니다. 이렇게 하면 정적 HTML 에 판이 없고 재방문자에게 판이 깜빡이지 않습니다. 대안(서버 스냅샷 `null` 로 판을 정적 HTML 에 포함)은 재방문자에게 판이 한 번 번쩍여서 뺍니다.
- A7: `ConsentBanner` 는 `role="region"` `aria-label="분석 쿠키 동의"` 의 판입니다. 문장 「방문 통계를 내려고 분석 쿠키를 써도 될까요? 고르기 전에는 아무것도 보내지 않아요.」(brief 5.1 원문 그대로)와 「동의」「거절」 두 버튼을 둡니다. 두 버튼은 같은 클래스 문자열 하나(`const consentButtonClass`)를 공유해 크기·모양이 같습니다(보조 버튼 `border border-border bg-secondary text-secondary-foreground` 와 `min-h-11 min-w-20`). 속성은 `data-sdlc-consent="accept"` 와 `"reject"` 입니다. Key 는 `uxKey(toyVentureGoR201ConsentBanner)`·`...ConsentAcceptButton`·`...ConsentRejectButton` 입니다. 누르면 `analytics.setConsent('granted')` 또는 `'denied'` 를 부릅니다. 판은 `aria-live` 를 달지 않습니다(고르면 사라질 뿐).
- A8: `AboutScreen` 은 brief 5.5 원문 그대로입니다. 제목 「서비스 안내」(h1). 하는 일 한 문단(Key `05.service_intro`). 「학교 공지로 날짜를 확인하세요」와 짧은 설명(Key `05.school_notice`). 설명은 brief 에 문구가 없어 「학사일정은 학교가 바꿀 수 있어요.」 한 줄만 두며 Notes 에 남깁니다(추측). 「분석 쿠키」 묶음은 제목 「분석 쿠키」와 라벨 「지금 선택」을 둡니다. 값은 Key `05.consent_status` 에 「동의」·「거절」·「아직 고르지 않았어요」 중 하나를 답니다. 바꾸기 버튼은 Key `05.consent_change_button` 이고 값이 동의면 「거절로 바꾸기」 거절이면 「동의로 바꾸기」입니다. 선택이 없으면 버튼을 DOM 에서 뺍니다. 머리글·바닥글 Key 둘(`05.service_name`·`05.service_guide_link`)은 TASK-3 의 `AppFrame` 이 이미 냅니다. 합쳐 Key 여섯이 됩니다. `consent_status` 는 `<span>` 이고 값 글자 외에 다른 글자를 섞지 않습니다(TC-034 가 `text()` 로 정확히 비교).
- A9: 새 화면·뷰 컨테이너가 아닙니다. 서비스 안내는 이미 `/about` 라우트로 정해졌고(brief 5.7) 판은 공통 틀 안 요소입니다. 모달·바텀시트는 쓰지 않습니다(판은 아래 화면을 막지 않아야 함. UXDR-0003 부연 6).
- A10: 이 task 가 브라우저에서 외부 요청을 만드는 유일한 곳은 `gtagTransport` 이며 동의 전에는 어떤 경로로도 불리지 않습니다. 학교·이메일 값은 이 모듈이 받지 않는 매개변수라 누출 경로가 없습니다(NFR-02). 이벤트 매개변수에 무엇을 싣는지는 호출하는 화면 task 의 몫입니다. `PlanCalculatedParams` 가 이미 `region_code`·`school_level`·`leave_days`·`max_streak_days` 로 좁혀 둡니다(`events.ts`).
- A11: `events.ts` 는 이미 이름 상수 여섯과 `PlanCalculatedParams` 를 갖고 있습니다(Read). 변경하지 않습니다.
- A12: brief 5절 대조입니다. (1) 5.1 default 의 판 문장·두 버튼 이름·Key 셋·같은 크기·아래 화면 가리지 않음·고르면 사라지고 다시 오지 않음은 일치합니다. (2) 5.5 default 의 문구·Key 여섯·바꾸기 숨김·판이 함께 뜸도 일치합니다. (3) 다르게 간 곳은 학교 공지 짧은 설명 문구와 판 배치(sticky)입니다. brief 에 없어 추측으로 채웠고 판정 요약에 올렸습니다. 05 아트보드(`UX-05.default.png`)는 입력으로 받지 못해 대조하지 않았습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/analytics/consentAnalytics.ts` | 수정 | 스텁 몸통: 대기열·`setConsent`·`subscribe`·`currentPageLocation`·`RecordingTransport.send`(A1~A4) | qmd, read |
| `apps/holiday-planner-web/src/analytics/consentAnalytics.test.ts` | 신규 | V1 단위 시험(동의 전·후·거절·재생성·전환·`sdlc_smoke`) | read |
| `apps/holiday-planner-web/src/analytics/gtagTransport.ts` | 수정 | 스텁 몸통: 빈 ID `null`·지연 `<script>` 삽입(A5) | qmd, read |
| `apps/holiday-planner-web/src/analytics/gtagTransport.test.ts` | 신규 | V1 단위 시험(빈 ID `null`, 첫 `send` 때만 `<script>` 하나) | read |
| `apps/holiday-planner-web/src/ui/screens.tsx` | 수정 | `ConsentBanner`·`AboutScreen` 몸통과 `useConsent` 훅(A6~A8). 다른 화면 함수와 `SiteHeader`·`SiteFooter` 는 건드리지 않는다 | qmd, read |
| `apps/holiday-planner-web/src/ui/ConsentBanner.test.tsx` | 신규 | 판 표시·버튼 같은 클래스·`data-sdlc-consent`·동의/거절 뒤 사라짐 위젯 시험 | read |
| `apps/holiday-planner-web/src/ui/AboutScreen.test.tsx` | 신규 | 값 세 갈래·버튼 문구·전환 뒤 값 변화·미선택 때 버튼 없음 위젯 시험 | read |

읽고 바꾸지 않기로 확인한 파일(실재 확인됨): `apps/holiday-planner-web/src/analytics/events.ts`(A11). `src/ui/AppFrame.tsx`(판이 `<ConsentBanner />` 로 이미 꽂힘). `src/ui/AppShell.tsx`(`ConsentGatedAnalytics`+`createGtagTransport(process.env.GA4_MEASUREMENT_ID ?? '')` 이미 주입). `app/layout.tsx`. `app/about/page.tsx`(`<AboutScreen />` 와 title 있음). `src/ui/PlannerProvider.tsx`(`usePlanner().analytics` 있음). `src/ui/uxKeys.ts`(Key 상수 있음). `src/storage/plannerStore.ts`(`loadConsent`·`saveConsent` 있음). `src/ui/MemoryPlannerApp.tsx`.

**손대지 말 것**: 인수 테스트(`test/acceptance/**`·`e2e/acceptance/**`·`acceptanceHelpers.tsx`)와 CI 워크플로(`.github/workflows/holiday-planner-web.yml` 에 `GA4_MEASUREMENT_ID: G-TESTONLY00` 이 있음). 옛 Flutter 계산기의 GA4 스니펫(`web_holiday_planner/`)과 공용 `web/index.html`(task 2절). 화면별 이벤트 호출 자리(TASK-5~8)와 개인정보처리방침 본문(S6)과 측정 ID 값. `events.ts`·`next.config.ts`.

호출자(fan-in): graphify skip 사유는 그래프 파일 없음입니다(`graphify explain "ConsentBanner"` 가 `graphify-out/graph.json` 없음 오류를 냈고 `.planning/graphify-out` 디렉토리도 없음). 대신 `src` 단일 디렉토리 Grep 으로 확인했습니다. `ConsentBanner` 호출자는 `AppFrame.tsx` 하나뿐입니다. `ConsentGatedAnalytics`·`createGtagTransport`·`currentPageLocation` 은 `AppShell.tsx` 와 acceptance 헬퍼가 부릅니다. 시그니처를 스텁 그대로 두고 몸통만 채우므로 호출자 영향이 없습니다. `PlannerAnalytics` 는 `usePlanner().analytics` 를 통해 후속 화면 task(5~8)가 모두 부르는 공용 심볼이라 caller 가 5개를 넘을 것으로 봅니다. 그래서 인터페이스(`logEvent`·`consent`·`setConsent`·`subscribe`)를 TASK-0a 사본 그대로 고정하고 batch 2 에서 따로 커밋합니다.

## 3. Commit 로드맵

게이트와 테스트는 이 래퍼로만 돌립니다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2`. 판정(대기열 전환·전송 여부·`page_location` 규칙·값 갈래)을 쓰는 batch 는 새 테스트 파일을 같은 batch 에 둡니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | gtag 전송기 | `src/analytics/gtagTransport.ts`, `src/analytics/gtagTransport.test.ts` | 래퍼 green(새 시험 포함) |
| 2 | 동의 게이트 분석 | `src/analytics/consentAnalytics.ts`, `src/analytics/consentAnalytics.test.ts` | 래퍼 green(새 시험 포함). 새 테스트 파일이 대기열 전환·`currentPageLocation` 판정을 문다 |
| 3 | 동의 안내 판 | `src/ui/screens.tsx`(`ConsentBanner`·`useConsent`), `src/ui/ConsentBanner.test.tsx` | 래퍼 green(새 시험·기존 `MemoryPlannerApp.test.tsx` 포함). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0 |
| 4 | 서비스 안내 화면 | `src/ui/screens.tsx`(`AboutScreen`), `src/ui/AboutScreen.test.tsx` | 래퍼 green(새 시험 포함). ui_lint 위반 0. 측정 ID grep 0건 |

batch 1·2 는 화면에 보이지 않는 토대입니다. 화면에 처음 보이는 것은 batch 3(판)이고 위젯 신설과 배치를 나누지 않았습니다(판은 `AppFrame` 에 이미 꽂혀 있어 함수 몸통을 채우면 곧바로 보입니다). batch 3·4 는 같은 `screens.tsx` 의 서로 다른 함수만 고칩니다. 각 batch 파일은 2개로 5개·200줄 상한 안입니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | unit | `consentAnalytics.test.ts`: 선택 전 `logEvent` 둘 → `transport.sent` 0·`createTransport` 0. `setConsent('granted')` → 순서대로 한 번 전송·`createTransport` 1회·대기열 비움. `denied` → 0·그 뒤 `logEvent` 도 0. 저장소에 `granted` 를 넣고 새로 만든 객체 → 즉시 전송. `denied` 저장 → 즉시 버림. 동의 → 거절 전환 뒤 `logEvent` 0. `currentPageLocation`: `?sdlc_smoke=1`·`?a=1&sdlc_smoke=1`·`?a=1` 세 입력의 결과가 각각 `origin+path+?sdlc_smoke=1`·같음·`origin+path`. `gtagTransport.test.ts`: 빈 문자열 ID → `null`. 유효 ID 로 만든 직후 `<script>` 0. 첫 `send` 뒤 `<script>` 하나(`src` 에 `gtag/js?id=`). 두 번째 `send` 뒤에도 하나. `send_page_view: false` 가 `dataLayer` 에 있음 | `ConsentGatedAnalytics` 단위 시험이 동의 전 대기열(전송 0, `createTransport` 호출 0), 동의 뒤 순서대로 한 번 전송과 `createTransport` 1회, 거절 뒤 0, 저장된 선택으로 다시 만든 객체의 즉시 전송·버림, 동의 → 거절 전환 뒤 0, `currentPageLocation` 의 `sdlc_smoke` 규칙을 본다. `gtagTransport` 단위 시험이 빈 측정 ID → `null`, 첫 `send` 때만 `<script>` 하나 삽입을 본다. 로컬 게이트(CIC-0006·0007·0008, unit 층)가 green 이다. |
| V2 | 3, 4 | widget | 위 새 위젯 시험 둘. `ConsentBanner.test.tsx`: 처음 방문에 판이 보임·두 버튼의 `className` 이 같음·`data-sdlc-consent` 가 `accept`/`reject`·동의/거절 클릭 뒤 판이 사라지고 `store.loadConsent()` 가 `granted`/`denied`·재진입 때 판 없음. `AboutScreen.test.tsx`: 값 「동의」면 버튼 「거절로 바꾸기」·값 「거절」이면 「동의로 바꾸기」·미선택이면 「아직 고르지 않았어요」와 버튼 없음·버튼 클릭 뒤 값 전환과 `store.loadConsent()` | 지표 이벤트 TC. 인수 테스트 TC-toy-venture-go-r2-026(observes EVT-toy-venture-go-r2-01)·027·034(widget, CIC-0009)의 동의·거절·선택 바꾸기 단언이 지난다. 학교 선택 칸(TC-026)과 계산(TC-027·034)이 있어야 끝나는 단언은 TASK-5·6·7 까지 red 로 남는다(deferred). |
| V2 | 3, 4 | out-of-scope | 인수 테스트 `consentAnalytics.test.tsx`·`aboutConsent.test.tsx` 에서 학교 고르기(TASK-5)·연차 칸과 계산(TASK-5·6)·가격 안내(TASK-7)를 지나야 끝나는 단언. task V2 가 스스로 TASK-5·6·7 까지 red(deferred)라고 적었다. 이 task 몫(판 표시·동의 클릭·`consent_status` 값·바꾸기 문구)만 위 widget 행이 받는다 | (위 deferred 단언) |
| V3 | 3 | integration | 빌드(CI 가 가짜 `GA4_MEASUREMENT_ID` 를 주고 `HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01` 로 정적 내보내기) 뒤 `e2e/acceptance/consent.spec.ts` 를 돈다. TC-025: 판 `toBeVisible`·`ga4Log` 0건 5초·두 버튼 문구와 `data-sdlc-consent`·`boundingBox` 너비/높이 차 1px 이하·`localStorage.analytics_consent` 가 `null`. TC-040: 동의 → gtag.js 요청과 `/collect`·거절 → 0건. CI 에서 돈다 | 실제 브라우저 TC. TC-toy-venture-go-r2-025·040(integration, CIC-0010, TC-040 은 observes EVT-toy-venture-go-r2-01)의 판 표시·두 버튼 `boundingBox` 차 1px 이하·동의 전 GA4 요청 0건·`data-sdlc-consent` 속성이 지난다. 학교 고르기 단계는 TASK-5 까지 deferred 이다. |
| V3 | 3 | out-of-scope | TC-025·040 의 `searchAndPick`(학교 고르기)부터 이후 단언. task V3 가 학교 고르기 단계를 TASK-5 까지 deferred 라고 적었다 | (위 deferred 단언) |
| V4 | 4 | static | CI 에서 `next build` 뒤 `out/about.html` 에 「학교 공지로 날짜를 확인하세요」·「가족 연휴 계산기」·「분석 쿠키」 세 문자열이 있는지 파일 내용으로 본다. 값 칸은 마운트 뒤에 그리므로 이 세 문구는 정적 렌더(마운트 전)에서 나오게 쓴다 | TC-toy-venture-go-r2-102(device_manual) 대상 문구가 빌드 산출물 `out/about.html` 에 있다: 「학교 공지로 날짜를 확인하세요」·「가족 연휴 계산기」·「분석 쿠키」(static 층). 배포 뒤 S5 서명이 최종 확인이다. |
| V5 | 3, 4 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 종료 코드 0 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. |
| V5 | 1~4 | static | `apps/holiday-planner-web/src`·`app` 에서 정규식 `G-[A-Z0-9]{6,}` 일치 0건(워커는 Grep 도구로 두 디렉토리를 따로 본다) | `grep -rnE "G-[A-Z0-9]{6,}" apps/holiday-planner-web/src apps/holiday-planner-web/app` 가 0건이다(측정 ID 값을 코드에 적지 않는다. 시험의 `G-TESTONLY00` 은 `e2e/`·CI 에만 있다). |

## 5. 리스크·트레이드오프

- 리스크 1: 정적 HTML 에 판을 넣지 않고 마운트 뒤 그리면 첫 페인트에 판이 없습니다(약 한 프레임). 대응: A6 의 의도된 선택입니다. 분석 동의는 읽기 흐름을 막지 않으므로 허용합니다. TC-025 는 `toBeVisible` 이 기다려 주므로 통과합니다.
- 리스크 2: 서버에서 `AppShell` 의 `useState` 초기화가 `ConsentGatedAnalytics` 를 만들 때 `store.loadConsent()` 는 `null` 입니다. 클라이언트에서는 저장된 값을 읽습니다. 대응: 렌더 결과가 `consent` 에 의존하는 곳(판·안내 값)을 모두 `mounted` 뒤로 미뤄 불일치가 없습니다(A6). 이 task 에서 정적 렌더가 `consent` 를 읽는 곳을 더 두지 않습니다.
- 리스크 3: `gtag` 를 `arguments` 로 push 하지 않으면 gtag.js 가 이벤트를 무시합니다(A5). 대응: 단위 시험이 `dataLayer` 항목이 `Arguments` 꼴인지(첫 요소가 `'event'`)까지 봅니다. 브라우저 확인은 V3(CI)입니다. 워커 로컬은 playwright·`next build` 를 돌리지 못할 수 있어 V3·V4 는 CI 에서만 닫힙니다(남은 위험).
- 리스크 4: 측정 ID 가 빌드 환경에 없으면(`GA4_MEASUREMENT_ID` 빈 값) 동의해도 아무것도 나가지 않습니다. TC-040 의 "동의 → 요청 있음"은 CI 가 가짜 값을 줄 때만 지납니다(워크플로 91행에 이미 있음). 대응: 코드 변경 없음. 로컬 재현은 환경 변수를 직접 주어야 한다고 Notes 에 남깁니다.
- 리스크 5: 거절 뒤 이미 로드된 gtag.js 가 내부 타이머로 요청을 더 보낼 수 있습니다. 대응: 거절하면 우리 쪽 `send` 를 막는 것이 task 의 계약입니다(2절). 이미 보낸 이벤트 취소와 `gtag('consent', 'update', ...)` 는 이 task 범위 밖입니다. 같은 방문 안에서 동의 → 거절로 바꾼 경우에만 해당합니다. 보증은 "우리가 더 부르지 않음"까지입니다.
- 리스크 6: 기존 `MemoryPlannerApp.test.tsx`·`PlannerProvider.test.tsx` 의 가짜 analytics(`consent: null`, `subscribe: () => () => {}`)로도 판이 그려지므로 새 요소가 시험 DOM 에 생깁니다. 대응: batch 3 래퍼 green 으로 확인합니다. 깨지면 그 시험의 단언 범위를 좁히지 말고 판 요소를 무시하도록 선택자를 키로만 씁니다(이미 키 기반).
- 리스크 7: `ConsentBanner` 가 `AppFrame` 의 최상위 flex 열 마지막 자식이라 `sticky bottom-0` 는 열 안에서만 붙습니다. 내용이 짧은 화면에서는 `min-h-screen` 열이 화면을 채워 바닥에 붙고 긴 화면에서는 스크롤 중 계속 아래에 붙습니다. 모바일 키보드가 올라오면 입력 칸을 가릴 수 있습니다. 대응: 가림은 허용합니다(AC-025 는 판을 누르지 않고 학교를 고르는 흐름이며 Playwright 는 스크롤로 보이게 한다). 판 높이를 한 줄(문장과 버튼 두 개)로 작게 둡니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(gtag 부분) · unit src/analytics/gtagTransport.test.ts: 빈·공백 ID null, 생성 직후 script 0, 첫 send 뒤 script 하나(src 에 gtag/js?id=), 두 번째 send 뒤에도 하나, dataLayer 가 Arguments 꼴이고 js→config(send_page_view false)→event 순서. V5 측정 ID 정규식 analytics 디렉토리 0건 | skip: 공용 심볼 시그니처 변경 없음(스텁 몸통만 채움), graphify 그래프 없음 | 미실행: 스텁이 null 만 돌려줘 몸통 채우기 전이 곧 red 이나 실제로 되돌려 돌리지는 않음 | 테스트: apps/holiday-planner-web/src/analytics/gtagTransport.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 3(전송 게이트·지연 삽입)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(동의 게이트 부분) · unit src/analytics/consentAnalytics.test.ts: 선택 전 전송 0·createTransport 0, 동의 뒤 순서대로 한 번 전송·createTransport 1회, 거절 0, 저장된 granted/denied 로 새로 만든 객체의 즉시 전송·버림, 동의→거절 전환 뒤 0, 거절→동의 뒤 이후 이벤트만 전송, currentPageLocation 세 입력. 빈 대기열 동의 때 createTransport 는 첫 전송 시점에 만든다(판정 요약 2) | skip: 시그니처 변경 없음(스텁 몸통만 채움), graphify 그래프 없음 | 미실행: 사유는 batch 1 과 같음 | 테스트: apps/holiday-planner-web/src/analytics/consentAnalytics.test.ts ← V1 — 케이스 13개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 3·화면 동작 6<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족(판 부분) · widget src/ui/ConsentBanner.test.tsx: 첫 방문 문구·aria-label·버튼 이름, 두 버튼 className 동일·data-sdlc-consent accept/reject, 동의·거절 클릭 뒤 판 사라짐과 store.loadConsent() granted/denied, 저장된 선택이 있으면 판 없음. 기존 MemoryPlannerApp.test.tsx 포함 래퍼 green. V2 의 학교 선택·계산·가격 단언은 out-of-scope(TASK-5~7 deferred), 서비스 안내 값·바꾸기 단언은 batch 4. V3 integration(consent.spec.ts)은 CI 에서만 도는 게이트라 미실행 — 로컬 playwright 미실행, 판 속성·문구·Key 는 코드와 spec 선택자를 대조해 일치 확인. V5 ui_lint 는 Bash 거부로 미실행(오케스트레이터 확인 필요) | skip: graphify 그래프 없음(worktree). ConsentBanner 호출자는 AppFrame.tsx 하나(Grep). 반환형이 JSX.Element 에서 JSX.Element or null 로 바뀌었으나 호출자는 JSX 자식으로만 쓴다 | revert-to-red: 몸통 되돌려 돌리지는 않음. 스텁 상태에서는 5개 중 앞 4개가 red 이고 마지막(저장된 선택이면 판 없음)은 스텁에서도 통과하는 음성 대조다. 이번 회차의 첫 red 는 subscribe 를 this 없이 넘긴 오류로 5개 모두 red 였고 고친 뒤 green | 테스트: apps/holiday-planner-web/src/ui/ConsentBanner.test.tsx ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 4<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>모킹: PlannerApi 빈 구현은 판이 안 쓰는 Provider 필수 prop 채움이고 analytics 는 실제 ConsentGatedAnalytics 와 메모리 저장소 사용 |
| 4 | V2 충족(서비스 안내 부분) · widget src/ui/AboutScreen.test.tsx: 값 동의면 「거절로 바꾸기」·거절이면 「동의로 바꾸기」·미선택이면 「아직 고르지 않았어요」와 버튼 없음·버튼 클릭 뒤 값 전환과 store.loadConsent(). 학교 선택·계산·가격 단언은 out-of-scope(TASK-5~7 deferred). V4 static 은 CI 의 out/about.html 검사라 로컬 미실행 — 대신 renderToString 시험으로 「학교 공지로 날짜를 확인하세요」·「분석 쿠키」가 마운트 전 정적 렌더에 나옴을 확인했고 「가족 연휴 계산기」는 AppFrame 의 SiteHeader 가 낸다(코드 대조). V5 ui_lint 종료 코드 0(출력 없음), 측정 ID 정규식 src·app 0건. 래퍼 GATE_VERIFY_RESULT=green | skip: 공용 심볼 시그니처 변경 없음(AboutScreen 은 props 없는 함수 몸통만 채움, 호출자 app/about/page.tsx·MemoryPlannerApp.tsx), graphify 그래프 없음 | revert-to-red: 몸통 되돌려 돌리지는 않음. 스텁(빈 div)에서는 6개 모두 red 인 구조 | 테스트: apps/holiday-planner-web/src/ui/AboutScreen.test.tsx ← V2, V4 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 4<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>모킹: PlannerApi 빈 구현은 Provider 필수 prop 채움이고 analytics 는 실제 ConsentGatedAnalytics 와 메모리 저장소 사용 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`.
- 시험 파일 이름에 인수 TC-ID 를 달지 않습니다(TASK-2 관례). 인수 테스트 이름이 TC-ID 를 가집니다.
- 인수 테스트와의 접점: `acceptanceHelpers.tsx` 의 `mountApp` 은 `new ConsentGatedAnalytics({store, createTransport, pageLocation})` 로 만들고 `consent` 옵션이 있으면 생성 전에 `store.saveConsent` 합니다. `RecordingTransport.send` 는 `sent` 에 `{name, params, pageLocation}` 를 쌓아야 합니다. 이 계약을 시그니처 그대로 지킵니다.
- 학교 공지 짧은 설명 문구(A8)는 brief 5.5 에 원문이 없어 잠정 문구입니다. UX-05 문구 표 정본이 확정되면 `AboutScreen` 한 줄만 바뀝니다.
- 로컬 재현 시 `GA4_MEASUREMENT_ID` 환경 변수가 빌드에 필요합니다(리스크 4).
