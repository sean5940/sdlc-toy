<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-5
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-5.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 학교 검색·계산 화면 (UX-toy-venture-go-r2-01)

## 판정 요약

- 만드는 것: 스텁(`<div />`)인 `SchoolSearchScreen` 에 몸통을 채웁니다. 학교 검색(공백 제거 검색어·두 글자 검사·목록·고르기·저장·다시 들어오기)과 연차 칸·계산 요청을 그립니다. 요청 중·실패·끊김 상태와 `school_select_view` 한 번도 같은 화면 컴포넌트가 맡습니다. `app/page.tsx` 는 이미 `<SchoolSearchScreen />` 을 그리고 `metadata.title` 도 있어 고치지 않습니다(Read 로 확인). UI task 이고 첫 batch 부터 검색 칸과 목록이 화면에 보입니다.
- 지금 판정할 것(task V·brief 와 다르게 가거나 근거 없이 정한 것):
  1. brief 5.1 default 첫 항목의 「제목 아래 설명 한 줄」 문구가 brief 에 없습니다. 추측으로 채우지 않고 제목 「아이 학교와 연차로 함께 쉬는 날 찾기」(h1)만 그립니다.
  2. 경고 글씨 「휴일 빨강 굵게」(brief 5.1 default 2·6번째 항목): `app/globals.css` 에 휴일 전용 토큰이 없고 가장 가까운 것이 `--destructive` 입니다. `text-destructive font-bold` 로 갑니다.
  3. 진행 표시(brief 5.1 loading): 「진행 표시와 「찾는 중」」 이라고만 적혀 모양이 없습니다. 글자 「찾는 중」·「계산하는 중」 과 `aria-busy` 만 두고 스피너 그림은 넣지 않습니다.
  4. `selected_school_label` Key 는 고른 줄(li) 전체에 답니다. 인수 테스트 TC-004·032 가 이 Key 요소의 글자에 학교 이름이 들었는지 봅니다. brief Key 표는 「고른 학교 줄 표시」 로만 적어 줄 전체인지 글자 하나인지 정하지 않았습니다.
  5. 이미 고른 학교가 검색 결과에 없으면 고른 학교를 첫 줄에 두고 그 아래에 결과를 잇습니다(같은 학교 코드는 한 번만). task 2절 「다시 들어오면 저장된 학교가 고른 상태로 첫 줄에 있다」 를 검색 뒤까지 넓힌 해석이라 추측입니다.
  6. 같은 Key(`request_error`·`retry_button`)가 검색 실패와 계산 실패 두 자리에 생길 수 있습니다. 새 요청이 시작되면 반대쪽 실패 표시를 지웁니다. 추측입니다.
- 남은 위험: V5 의 375·1280 폭 `scrollWidth` 와 실제 포커스 링 모양은 무인 워커가 dev 서버를 못 띄워 직접 못 봅니다. 폭 검사는 `e2e/acceptance/overflow.spec.ts`(CIC-0010)가 CI 에서 돌립니다. 포커스 링은 클래스 속성 단언까지만 하고 나머지는 PR 본문 확인 표에 「미확인」 으로 남깁니다. V3 는 TC-031 (가)(나)와 TC-033 (가)의 첫 화면 단언까지가 이 task 몫이고 나머지 단언은 TASK-6~8 까지 red 입니다(task V3 가 deferred 로 적음). V2 의 TC-026 은 학교 선택 → 동의 → 다시 들어오기까지라 이 task 안에서 끝납니다. 호출자 fan-in 확인에 graphify CLI 를 못 돌려(Bash 권한 거절) Grep 으로 대신했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 제목 아래 설명 한 줄의 문구 | 사람 확인(brief 5.1 default 에 문구 없음. 아트보드 `UX-toy-venture-go-r2-01.default.png` 는 입력으로 받지 못함) | 문구가 오면 제목 아래 `<p>` 한 줄을 더한다. 그 전에는 넣지 않는다 |
| 휴일 빨강 토큰 이름 | 사람 확인(DESIGN.md 확정 전 잠정 토큰) | 기본은 `text-destructive`. 전용 토큰이 생기면 클래스만 바꾼다 |
| 진행 표시 모양(스피너 유무) | 사람 확인(brief 5.1 loading 에 모양 없음) | 기본은 글자와 `aria-busy` 만. 스피너를 정하면 버튼 안에 요소 하나를 더한다 |
| EVT-01 매개변수 | 사람 확인(brief 에 EVT-01 매개변수 표 없음) | 기본은 매개변수 없이 `logEvent('school_select_view')`. NFR-02 에 따라 학교 이름·코드는 싣지 않는다 |

## 1. 가정·전제

- A1: 컨테이너는 새 화면이 아니라 `/`(첫 화면) 본문입니다. ADR-0005 부연 4 가 라우트를 이미 `/` 로 정했습니다. 모달·바텀시트 대안은 목록과 연차 칸이 한 흐름으로 이어져 가릴 이유가 없어 배제합니다. 동의 판은 TASK-4 의 공통 틀 요소라 건드리지 않습니다.
- A2: 화면은 `usePlanner()` 로 `store`·`analytics`·`calculate` 를 받고 검색은 `api.searchSchools(normalizeSearchQuery(query))` 로만 요청합니다(TASK-0a 부연 11). `api` 도 같은 훅에서 받습니다.
- A3: 검색 제출 순서는 이렇습니다. `isSearchableQuery(query)` 가 거짓이면 요청 없이 도움말 경고 상태만 켭니다. 참이면 경고를 끄고 정규화 값으로 요청합니다. 칸 값은 바꾸지 않습니다(TC-001 은 칸에 `한빛 초등학교` 가 남는지 봅니다). 도움말 문구는 늘 「두 글자 이상 넣어 주세요」 이고 경고일 때 클래스만 `text-destructive font-bold` 로 바뀝니다. 요청 중 제출은 버튼 `disabled` 로 막고 핸들러에서도 요청 중이면 무시합니다(TC-031 이 두 번 누릅니다).
- A4: 검색 상태는 `idle | loading | done(results) | error(kind)` 입니다. 결과 0건이면 목록 대신 `search_empty`(「찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요」)를 그립니다. 결과가 있으면 `school_result_list`(ul)에 줄마다 li 하나를 둡니다. 실패 종류는 `err instanceof PlannerOffline` 이면 「연결이 끊겼어요」 그 밖은 「잠시 후 다시 시도해 주세요」 입니다(`PlannerApiError` 가 아닌 예외도 뒤쪽으로 보는 것이 가장 관습적인 선택입니다). 검색이 실패해도 칸 값과 이전 목록은 그대로 둡니다.
- A5: li 가 `school_result_list` 의 직계 자식이어야 합니다(TC-001 이 `list.children` 으로 줄을 셉니다). 줄 안에는 학교 이름(굵게)과 그 아래 「`<officeName>, <schoolLevelLabel(level)>`」 을 두고 줄 끝에 「고르기」 버튼(Key `school_pick_button`. 줄마다 같은 Key)을 둡니다. 고른 줄은 「고르기」 자리에 글자 「고른 학교」(버튼이 아닌 span)를 두고 li 에 `bg-card shadow-raised` 를 더합니다(색만으로 구분하지 않음). 고른 줄에는 pick 버튼이 없으므로 TC-001 의 pick 버튼 수 2 는 아무 줄도 안 고른 상태에서만 성립합니다. 시험이 그 상태입니다.
- A6: 고르기는 `setSelected(school)` 와 `store.saveSchool(school)` 입니다. 저장된 학교는 마운트 뒤 `useEffect` 에서 `store.loadSchool()` 로 한 번 읽어 `selected` 로 둡니다. 서버 렌더와 첫 하이드레이션에서는 읽지 않아 정적 HTML 과 어긋나지 않습니다(TASK-4 `useConsent` 와 같은 이유). `loadSchool` 은 매번 새 객체를 돌려줘 `useSyncExternalStore` 스냅샷으로 못 씁니다. 그래서 effect 를 씁니다(리스크 R2).
- A7: 목록 줄은 이렇게 만듭니다. `selected` 가 있으면 [selected 와 결과 중 같은 `schoolCode` 를 뺀 나머지] 순서이고 없으면 결과 그대로입니다. 검색을 한 번도 안 하고 selected 만 있으면 목록은 한 줄입니다(TC-004: 다시 들어와 `searchSchools` 0회. `selected_school_label` 글자에 학교 이름). `search_empty` 는 상태가 `done` 이고 결과가 0건일 때만 그립니다.
- A8: 연차 묶음은 `selected !== null` 일 때만 그립니다(빈 상태: 고른 학교가 없으면 연차 칸과 계산 버튼이 없음). 라벨 「쓸 수 있는 연차 일수」 에 input(Key `leave_days_input`. `type="text"` `inputMode="numeric"`)과 단위 「일」 을 둡니다. 도움말은 Key `leave_days_hint` 로 「0~25 사이 정수로 넣어 주세요」 이고 버튼은 Key `calculate_button` 로 「연휴 계산하기」 입니다. `type="number"` 는 `2.5`·`-1` 을 브라우저가 걸러 `parseLeaveDays` 경로를 못 타므로 쓰지 않습니다. 제출할 때 `parseLeaveDays(text)` 가 `null` 이면 요청 없이 도움말만 경고로 바꿉니다(문구는 불변이며 TC-005 가 문구를 단언합니다). 값이 맞으면 경고를 끄고 `calculate(selected, days)` 를 부릅니다.
- A9: 계산 상태는 `idle | loading | error(kind)` 입니다. loading 이면 버튼 `disabled` 에 글자 「계산하는 중」 과 `aria-busy` 를 둡니다. 고른 학교와 연차 칸은 그대로 보입니다. `calculate` 가 던지면 error 로 바꾸고 입력을 지우지 않습니다. 성공하면 `calculate` 가 `navigator.push('/result')` 를 하므로 화면이 더 하는 일은 없습니다. `PlannerProvider.calculate` 가 `store.saveSchool` 도 이미 하므로 고르기 시점 저장과 겹치지만 같은 값이라 무해합니다.
- A10: 「다시 시도」(Key `retry_button`)는 직전에 실패한 요청을 같은 값으로 다시 냅니다. 검색 쪽은 직전에 보낸 정규화 검색어를 ref 에 두고 계산 쪽은 직전 `school` 과 `days` 를 ref 에 둡니다. 칸이 그 사이 바뀌어도 다시 보내는 값은 바뀌지 않습니다(TC-032 는 두 번째 `fetchCalendar` 인자 쌍이 첫 번째와 같은지 봅니다).
- A11: `school_select_view` 는 마운트 effect 에서 `analytics.logEvent(schoolSelectViewEvent)` 를 한 번 부릅니다. 중복 방지는 `useRef` 플래그입니다(StrictMode 가 effect 를 두 번 돌려도 ref 는 유지됩니다). 동의 전이면 `ConsentGatedAnalytics` 가 대기열에 쌓고 TC-026 이 동의 뒤 한 번만 나가는지 봅니다. `reenter` 는 새 분석 객체라 한 번 더 나가는 것이 TC-026 의 기대입니다. 매개변수는 싣지 않습니다(미결 4).
- A12: 접근성과 V5 입니다. 모든 입력은 `<label htmlFor>` 를 쓰고 검색과 연차는 `<form onSubmit>` 로 묶어 Enter 로 제출됩니다. 버튼은 TASK-4 `consentButtonClass` 와 같은 꼴(`min-h-11 min-w-20 ... focus-visible:ring-2 focus-visible:ring-ring`)을 따릅니다. 가로 폭은 `mx-auto flex max-w-2xl flex-col` 과 `min-w-0`·`break-words` 로 375 폭에서 넘치지 않게 합니다. 색은 `globals.css` 토큰 클래스만 씁니다(임의 hex 금지. ui_lint).
- A13: brief 5.1 대조입니다. 일치하는 곳은 Key 열넷의 자리(머리글·바닥글 둘은 TASK-3 `AppFrame`. 동의 판 셋은 TASK-4. 나머지 열둘이 이 task)와 도움말·버튼·빈 안내 문구 원문입니다. 검색어를 공백 제거 값으로 보내고 칸은 그대로 두는 것과 고른 학교 글자 + raised 면도 일치합니다. 연차 칸과 계산 버튼이 학교를 고른 뒤에만 나오는 것과 실패 자리·「다시 시도」·입력 보존도 같습니다. 다르게 간 곳은 위 「지금 판정할 것」 1~6 입니다. 01 아트보드 이미지(`default/loading/empty/error/offline.png`)는 입력으로 받지 못해 대조하지 못했고 brief 요지 문장만 대조했습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/ui/screens.tsx` | 수정 | `SchoolSearchScreen` 몸통. 파일 안에 비공개 보조 컴포넌트(`SchoolRow` 등)를 추가한다. `ConsentBanner`·`AboutScreen`·`SiteHeader`·`SiteFooter`·`useConsent`·`consentButtonClass` 는 건드리지 않는다 | qmd, read |
| `apps/holiday-planner-web/src/ui/SchoolSearchScreen.test.tsx` | 신규 | 로컬 게이트가 인수 테스트를 뺀다(`--exclude '**/acceptance/**'`). 그 빈자리를 메우는 위젯 시험: 검색 경고·재시도·끊김·선택 줄 순서·Tab/Enter·`school_select_view` 한 번 | read |

읽고 바꾸지 않기로 확인한 파일(실재 확인됨):
- `apps/holiday-planner-web/app/page.tsx`: 이미 `<SchoolSearchScreen />` 과 `metadata.title` 을 가집니다. task 2절의 「`app/page.tsx` 본문」 추정은 해당 없습니다.
- `src/ui/uxKeys.ts`: 열둘의 Key 상수가 이미 있습니다.
- `src/ui/PlannerProvider.tsx`: `usePlanner().calculate`·`api`·`store`·`analytics`·`navigator` 가 있습니다.
- `src/ui/MemoryPlannerApp.tsx`와 `src/ui/AppFrame.tsx`: `/` 에서 `SchoolSearchScreen` 을 이미 호출합니다.
- `src/core/validation.ts`(`normalizeSearchQuery`·`isSearchableQuery`·`parseLeaveDays`)와 `src/core/school.ts`(`schoolLevelLabel`)와 `src/api/plannerApi.ts`(`PlannerOffline`)와 `src/storage/plannerStore.ts`(`loadSchool`·`saveSchool`)와 `src/analytics/events.ts`(`schoolSelectViewEvent`).
- 인수 테스트(읽기만): `test/acceptance/schoolSearch.test.tsx`(TC-001~004)와 `leaveDays.test.tsx`(TC-005)와 `requestStates.test.tsx`(TC-031~033)와 `consentAnalytics.test.tsx`(TC-026)와 `acceptanceHelpers.tsx`.

**손대지 말 것**: `screens.tsx` 의 `ConsentBanner`·`AboutScreen`·`SiteHeader`·`SiteFooter`·`useConsent`·`consentButtonClass`·`ResultScreen`·`AlertPanel`·`ReportScreen`·`GuideCalculator`(앞 task 와 TASK-6~8 몫). `test/acceptance/**`와 `e2e/acceptance/**`(인수 테스트는 고치지 않음). `app/globals.css`(토큰 파일). 결과 화면(TASK-6)과 동의 판(TASK-4)과 SEO 메타(TASK-9).

호출자(fan-in): `SchoolSearchScreen` 호출자는 `app/page.tsx` 와 `src/ui/MemoryPlannerApp.tsx` 둘뿐입니다(Grep 으로 확인. 시그니처를 인자 없이 유지하므로 영향이 없습니다). graphify skip 사유는 graphify CLI 호출이 이 환경에서 Bash 권한 거절로 막힌 것입니다. `screens.tsx` 의 다른 export 는 고치지 않아 공용 심볼 영향이 없습니다. 기존 `MemoryPlannerApp.test.tsx` 는 `/` 를 그려 머리글·바닥글 Key 만 봅니다. 가짜 `analytics.logEvent` 가 빈 함수라 마운트 이벤트도 안전합니다. batch 1 래퍼 실행에서 확인합니다.

## 3. Commit 로드맵

게이트와 테스트는 이 래퍼로만 돌립니다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2`. 인수 테스트 확인용으로 허용된 형태는 `npm --prefix apps/holiday-planner-web run test -- test/acceptance/schoolSearch.test.tsx` 처럼 파일을 지정하는 것입니다. 커밋 메시지 끝 줄은 앞 task 관례(`2901564` 본문)대로 `Refs: TASK-toy-venture-go-r2-5` 입니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 학교 검색·목록·고르기·다시 들어오기·검색 요청 상태·`school_select_view` | `apps/holiday-planner-web/src/ui/screens.tsx`, `apps/holiday-planner-web/src/ui/SchoolSearchScreen.test.tsx` | 래퍼 green(새 시험 포함). 인수: `npm --prefix apps/holiday-planner-web run test -- test/acceptance/schoolSearch.test.tsx` 의 TC-001~004 green. `test/acceptance/consentAnalytics.test.tsx` 의 TC-026 green. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0 |
| 2 | 연차 칸·계산 요청·계산 요청 상태(진행·실패·끊김·다시 시도) | `apps/holiday-planner-web/src/ui/screens.tsx`, `apps/holiday-planner-web/src/ui/SchoolSearchScreen.test.tsx` | 래퍼 green(새 시험 포함). 인수: `test/acceptance/leaveDays.test.tsx` TC-005 green. `test/acceptance/requestStates.test.tsx` TC-031 (가)(나)·TC-032·TC-033 (가) 단언 green(나머지 단언은 TASK-6~8 까지 red. deferred). ui_lint 위반 0 |

batch 1 은 검색 칸·「학교 찾기」·목록·고르기 줄이 처음 화면에 보이는 단위입니다(위젯 신설과 배치를 나누지 않았습니다). 검색 요청의 진행·실패·끊김까지 한 책임(학교 찾기)으로 묶었습니다. batch 2 는 고른 뒤의 책임(연차·계산)입니다. 각 batch 의 `screens.tsx` 변경은 약 100~130줄이고 시험 파일이 더해지면 200줄을 넘길 수 있습니다. 파일은 둘이고 책임이 하나라 더 쪼개지 않습니다. 넘기면 batch 2 의 시험만 `LeaveCalculate.test.tsx` 로 따로 신설해도 됩니다. 이 경우 포함 파일에 적고 Notes 에 남깁니다.

결함 종류 다섯 중 batch 1 은 경계값(공백을 뺀 길이 1과 2)과 null 빈값(결과 0건)과 화면 동작 판정(요청 중 중복 제출 무시. 실패 종류 가름)을 씁니다. batch 2 는 경계값(0·25·26·`2.5`·`-1`)과 화면 동작(실패 뒤 입력 보존. 같은 값 재전송)을 씁니다. 그래서 두 batch 모두 새 시험 파일을 포함 파일에 두었습니다.

### batch 1 상세

- 예상 diff: `screens.tsx` +110~130줄(화면 함수·`SchoolRow`·실패 문구 함수). 시험 +80줄.
- 구현 순서: (1) 마운트 effect 로 `loadSchool` 과 `school_select_view`. (2) 검색 form 과 도움말·경고. (3) 상태별 목록(줄·빈 안내·실패와 다시 시도). (4) 줄 고르기 → `saveSchool`. 연차 묶음 자리는 이 batch 에서 아무것도 그리지 않고 batch 2 에서 채웁니다.
- 시험(`SchoolSearchScreen.test.tsx`)이 인수 테스트와 겹치지 않게 둘 것: 공백 포함 한 글자는 요청 0과 경고 클래스(`font-bold`). 공백 제외 두 글자 경계는 요청 1. 서버 오류와 `PlannerOffline` 의 문구 구분. 「다시 시도」 가 같은 정규화 검색어로 다시 보냄. 선택이 결과에 없을 때 첫 줄 선택과 결과 이어 붙임. `school_select_view` 한 번(`rerender` 뒤에도). 검색 칸 Tab → 「학교 찾기」 → Enter 제출.
- 커밋 메시지 초안:

```text
feat: 첫 화면에서 학교를 찾아 고르고 다시 들어와도 고른 학교가 남는다

공백을 뺀 검색어로 학교를 찾아 줄마다 고르기 버튼으로 보여 준다. 두 글자가
안 되면 요청 없이 도움말을 경고 글씨로 바꾸고 찾는 중에는 버튼을 막는다.
실패와 끊김은 검색 도움말 아래에 문구와 다시 시도로 알린다. 고른 학교는
브라우저 저장소에 두어 다시 들어오면 첫 줄에 고른 상태로 보인다.
학교 선택 칸이 처음 그려질 때 school_select_view 를 한 번 낸다.

Refs: TASK-toy-venture-go-r2-5

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
```

### batch 2 상세

- 예상 diff: `screens.tsx` +80~100줄(연차 form·계산 상태·같은 값 재전송 ref). 시험 +60줄.
- 시험이 인수 테스트와 겹치지 않게 둘 것: `parseLeaveDays` 경계 `0`·`25` 허용과 `26`·`-1`·`2.5`·빈 칸 거절(`fetchCalendar` 0회). 계산 실패가 `PlannerOffline` 이면 「연결이 끊겼어요」 `PlannerServerError` 면 「잠시 후 다시 시도해 주세요」. 실패 자리가 계산 버튼 바로 위(DOM 순서에서 `request_error` 가 `calculate_button` 앞). 실패 뒤 연차 칸 값과 고른 학교 유지. 학교를 고르기 전에는 연차 칸과 계산 버튼이 없음. 연차 칸 Tab 뒤 Enter 제출. 계산 버튼과 pick 버튼의 `focus-visible:ring` 클래스 존재.
- 커밋 메시지 초안:

```text
feat: 고른 학교에 연차 일수를 넣어 연휴 계산을 요청한다

학교를 고른 뒤에만 연차 칸과 계산 버튼을 보인다. 0~25 정수가 아니면 요청 없이
도움말을 경고 글씨로 바꾼다. 계산하는 동안 버튼을 막고 실패나 끊김이면 계산
버튼 위에 문구와 다시 시도를 띄우며 입력을 지우지 않는다. 다시 시도는
같은 값으로 다시 보낸다.

Refs: TASK-toy-venture-go-r2-5

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
```

## 4. 검증 매핑

task 의 V1~V5 를 요약 없이 전부 옮깁니다. V1·V3 은 한 V 를 인수 테스트(widget)와 로컬 게이트용 새 시험(widget)이 함께 받습니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | `test/acceptance/schoolSearch.test.tsx` TC-001(띄어 쓴 이름과 붙여 쓴 이름이 모두 `'한빛초등학교'` 로 요청됨. 칸 값 `한빛 초등학교` 유지. 목록 줄 둘에 이름·시도교육청·「초등학교」 포함). TC-002(` 한 ` 입력 뒤 클릭: 도움말 「두 글자 이상 넣어 주세요」. 요청 0. 목록 없음). TC-003(0건: `search_empty` 가 「찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요」. pick 버튼 0). TC-004(고른 뒤 `reenter`: `selected_school_label` 글자에 `예시초등학교`. 새 `searchSchools` 0회. `store.loadSchool()` 코드 `7010001`) | V1: 인수 테스트 TC-toy-venture-go-r2-001~005·032(widget, CIC-0009)가 green 이다. |
| V1 | 1 | widget | `src/ui/SchoolSearchScreen.test.tsx`(새 시험): 경고 클래스·재시도·서버 오류와 끊김 문구 구분·선택 줄 순서. 인수 테스트는 로컬 게이트에서 빠지므로 같은 판정을 한 번 더 건다 | V1: 인수 테스트 TC-toy-venture-go-r2-001~005·032(widget, CIC-0009)가 green 이다. |
| V1 | 2 | widget | `test/acceptance/leaveDays.test.tsx` TC-005(`-1`·`26`·`2.5` 입력 뒤 계산 클릭: 경로 `/` 유지. `fetchCalendar` 0회. `leave_days_hint` 문구 불변. `0`·`25` 는 `/result` 이동. `parseLeaveDays` 여섯 값). `requestStates.test.tsx` TC-032(500 오류 뒤 `request_error` 「잠시 후 다시 시도해 주세요」. 「다시 시도」 글자. 고른 학교와 연차 `2` 유지. 재시도로 `/result`. 두 번째 `fetchCalendar` 인자 = 첫 번째) | V1: 인수 테스트 TC-toy-venture-go-r2-001~005·032(widget, CIC-0009)가 green 이다. |
| V1 | 2 | widget | `src/ui/SchoolSearchScreen.test.tsx`(새 시험): 연차 경계 `0`·`25` 허용과 `26`·`-1`·`2.5`·빈 칸 거절. 실패 자리 DOM 순서. 학교 선택 전 연차 칸 없음 | V1: 인수 테스트 TC-toy-venture-go-r2-001~005·032(widget, CIC-0009)가 green 이다. |
| V2 | 1 | widget | `test/acceptance/consentAnalytics.test.tsx` TC-026: 판이 뜬 상태에서 검색하고 고른다. 동의 전 `createTransport` 0회와 `sent` 빈 배열. 「동의」 뒤 `['school_select_view']` 한 번과 `createTransport` 1회. `reenter` 뒤 다시 `['school_select_view']` 한 번이고 판은 없음 | V2: TC-toy-venture-go-r2-026(observes EVT-toy-venture-go-r2-01)이 green 이 된다(widget, CIC-0009). 학교 선택 칸 첫 표시의 `school_select_view` 한 번이 이 task 로 채워진다. |
| V2 | 1 | widget | `src/ui/SchoolSearchScreen.test.tsx`(새 시험): 가짜 분석 객체의 `logEvent` 호출이 마운트 뒤 정확히 한 번이고 `rerender` 뒤에도 한 번. 인자는 이벤트 이름 하나 | V2: TC-toy-venture-go-r2-026(observes EVT-toy-venture-go-r2-01)이 green 이 된다(widget, CIC-0009). 학교 선택 칸 첫 표시의 `school_select_view` 한 번이 이 task 로 채워진다. |
| V3 | 1 | widget | `requestStates.test.tsx` TC-031 (가): 검색 중 「학교 찾기」 두 번 클릭 → 버튼 `disabled`. 글자에 「찾는 중」. `searchSchools` 1회. 응답 뒤 `disabled` 해제. TC-033 (가): `PlannerOffline` 이면 `request_error` 「연결이 끊겼어요」. `retry_button` 있음. 칸 값 `예시` 유지 | V3: TC-toy-venture-go-r2-031 (가)(나)와 TC-toy-venture-go-r2-033 (가)의 첫 화면 단언이 지난다(widget, CIC-0009). 신고·사전 등록·안내 페이지 단언은 TASK-6·7·8 까지 red 로 남는다(deferred). |
| V3 | 2 | widget | TC-031 (나): 학교를 저장해 두고 연차 `2` 입력 뒤 계산 두 번 클릭 → 버튼 `disabled`. 「계산하는 중」. `fetchCalendar` 1회. 응답 뒤 경로 `/result`. 같은 시험의 신고·사전 등록·안내 페이지 줄은 TASK-6~8 구현 전까지 red | V3: TC-toy-venture-go-r2-031 (가)(나)와 TC-toy-venture-go-r2-033 (가)의 첫 화면 단언이 지난다(widget, CIC-0009). 신고·사전 등록·안내 페이지 단언은 TASK-6·7·8 까지 red 로 남는다(deferred). |
| V3 | 1 | widget | `src/ui/SchoolSearchScreen.test.tsx`(새 시험): 검색 중 중복 제출 무시와 계산 중 중복 제출 무시를 인수 테스트 없이도 로컬 게이트에서 건다. 이 task 몫이 아닌 신고·사전 등록 단언은 쓰지 않는다 | V3: TC-toy-venture-go-r2-031 (가)(나)와 TC-toy-venture-go-r2-033 (가)의 첫 화면 단언이 지난다(widget, CIC-0009). 신고·사전 등록·안내 페이지 단언은 TASK-6·7·8 까지 red 로 남는다(deferred). |
| V4 | 2 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0(임의 hex·토큰 밖 색 등). 화면 클래스는 토큰 클래스만 쓴다. batch 1·2 끝마다 한 번씩 돌린다 | V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. 로컬 게이트(CIC-0006·0007·0008)가 green 이다. |
| V4 | 2 | static | 로컬 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` 가 green(CIC-0006·0007·0008에 해당하는 타입 검사·린트·인수 제외 시험·빌드) | V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. 로컬 게이트(CIC-0006·0007·0008)가 green 이다. |
| V5 | 2 | integration | 375·1280 폭 `/` 의 `scrollWidth <= innerWidth` 는 `e2e/acceptance/overflow.spec.ts`(CIC-0010. Playwright)가 보는 항목입니다. 무인 워커는 dev 서버와 브라우저를 못 띄워 돌리지 못하므로 PR 본문 확인 표에 「미확인」 으로 남깁니다(CI 가 돌린 결과를 따름). 코드 쪽 대비는 A12 의 `max-w-2xl`·`min-w-0`·`break-words` | V5: `references/ui-quality.md` 5절 출시 전 확인 가운데 이 화면 몫을 본다: 375·1280 폭에서 `/` 의 `scrollWidth <= innerWidth`, Tab·Enter 만으로 검색·고르기·계산, 포커스 표시. 결과를 PR 설명에 적는다. |
| V5 | 2 | widget | Tab·Enter 만으로: `user.tab()` 으로 검색 칸 → 「학교 찾기」 → Enter. 목록의 「고르기」 로 Tab 이동 → Enter 로 고름. 연차 칸 Tab → Enter 로 제출(form submit)해 `fetchCalendar` 호출. 포커스 표시: 입력과 버튼 요소의 `className` 에 `focus-visible:ring` 이 있다(결정적 속성 단언). 실제 포커스 링이 눈에 보이는 모양은 브라우저에서만 보이므로 PR 본문에 「미확인」 | V5: `references/ui-quality.md` 5절 출시 전 확인 가운데 이 화면 몫을 본다: 375·1280 폭에서 `/` 의 `scrollWidth <= innerWidth`, Tab·Enter 만으로 검색·고르기·계산, 포커스 표시. 결과를 PR 설명에 적는다. |

## 5. 리스크·트레이드오프

- R1: 인수 테스트 TC-031·033 의 뒷줄은 TASK-6~8 에서야 지납니다. 이 task 의 완료 판정은 V3 가 적은 첫 화면 단언까지입니다. 대응은 새 시험(`SchoolSearchScreen.test.tsx`)이 이 task 몫 단언을 로컬 게이트에서 따로 지키게 하는 것입니다.
- R2: `useEffect` 안 `setSelected(store.loadSchool())` 를 `react-hooks` 린트 새 규칙이 지적할 수 있습니다. 대응은 하이드레이션 불일치를 피하려는 의도를 주석으로 남겨 유지하는 것입니다. 린트가 실패하면 같은 batch 에서 `useSyncExternalStore` 로 바꿉니다. 스냅샷은 `schoolStorageKey` 원문 문자열로 읽어 안정시킵니다(`store.loadSchool` 은 새 객체를 돌려 스냅샷에 못 씁니다).
- R3: 같은 Key(`request_error`·`retry_button`)가 검색 실패와 계산 실패 두 자리에 생길 수 있습니다. 대응은 새 요청이 시작될 때 반대쪽 실패를 지우는 것입니다. 시험은 학교를 고르기 전의 검색 실패와 고른 뒤의 계산 실패로 시나리오가 갈립니다. 둘이 겹치는 경우는 판정 요약 6 에 가정으로 올렸습니다.
- R4: `calculate` 가 이미 `store.saveSchool` 을 하는데 고르기 시점에도 저장해 같은 값을 두 번 씁니다. 고르기만 하고 계산하지 않아도 다시 들어오면 남아야 한다는 TC-004 가 요구하므로 둘 다 유지합니다. 같은 키에 같은 JSON 이라 무해합니다.
- R5: 선택 학교를 첫 줄로 올리면 다시 검색했을 때 줄 순서가 서버 순서와 달라집니다. 판정 요약 5 에 가정으로 올렸고 TC-001 은 아무것도 안 고른 상태라 영향이 없습니다.
- R6: 마운트 뒤에 저장 학교를 읽으므로 재방문자는 연차 칸이 첫 페인트보다 한 프레임 늦게 나타납니다. 정적 HTML 일치가 우선이라 감수합니다(TASK-4 판과 같은 방식).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(batch 1 몫) · widget test/acceptance/schoolSearch.test.tsx TC-001~004 green, src/ui/SchoolSearchScreen.test.tsx 11개 green (TC-005·032 는 batch 2). V2 충족 · widget consentAnalytics.test.tsx TC-026 green. V3 (가) 충족 · requestStates.test.tsx TC-031 (가)·TC-033 (가) 단언 green (이후 줄은 leave_days_input 이 batch 2 라 red). V4 충족 · ui_lint 위반 0, 래퍼 GATE_VERIFY_RESULT=green. V5 · 코드 대비(max-w-2xl, min-w-0, focus-visible:ring)와 Tab/Enter 위젯 시험까지, 폭 측정은 미확인(e2e/CI) | skip: 공용 심볼 변경 없음(SchoolSearchScreen 은 인자 없는 시그니처 유지, 호출자 2곳) | school_select_view 의 한 번만 보내는 ref 가드를 지우면 StrictMode 시험이 `['school_select_view','school_select_view']` 로 실패, 복구 뒤 green | 테스트: src/ui/SchoolSearchScreen.test.tsx ← V1·V2·V3 — 케이스 11개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 7<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 몫) · widget test/acceptance/leaveDays.test.tsx TC-005 green, requestStates.test.tsx TC-032 green, src/ui/SchoolSearchScreen.test.tsx 22개 green. V3 (나) 충족 · requestStates.test.tsx TC-031 의 계산 단언(line 86~92)까지 green, TC-033 (가) 단언 green (이후 신고·사전 등록·안내 페이지 줄은 TASK-6~8 까지 red, deferred). V2 TC-026·V1 TC-001~004 회귀 없음. V4 충족 · ui_lint 위반 0, 래퍼 GATE_VERIFY_RESULT=green. V5 · 코드 대비와 Tab/Enter·포커스 클래스 위젯 시험까지, 폭 측정은 미확인(e2e/CI) | skip: 공용 심볼 변경 없음(SchoolSearchScreen 인자 없는 시그니처 유지, 호출자 2곳. usePlanner().calculate 는 읽기만 함) | 연차 파싱 null 이면 막는 분기를 지우면 `26` 입력과 빈 칸 시험 둘이 달력 요청 1회로 실패(expected length 0 but got 1), 복구 뒤 green. 다시 시도가 같은 값인지는 fetchCalendar 인자에 연차가 없어 시험으로 구분되지 않음(TC-032 도 같음) | 테스트: src/ui/SchoolSearchScreen.test.tsx ← V1·V3 — 케이스 11개 추가(누적 22) / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 7<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | 리뷰에서 계산 실패 뒤 새 검색 없이 다른 학교를 고르면 실패 문구가 남고 다시 시도가 예전 학교로 나가는 결함을 찾아 고름. V1 의 「다시 시도는 같은 값으로」를 고른 학교가 바뀐 경우까지 좁힘. 래퍼 GATE_VERIFY_RESULT=green | skip: 파일 내부 변경 | 고르기에서 계산 실패를 지우는 줄을 빼면 새 시험이 `request_error` 가 남아 실패(expected p to be null), 복구 뒤 green | 테스트: src/ui/SchoolSearchScreen.test.tsx ← V1 — 케이스 1개 추가(누적 23) / 화면 동작 1<br>테스트 이름: 「계산이 실패한 뒤 다른 학교를 고르면 실패 문구와 다시 시도가 사라진다」 |

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`와 `~/.ai-config/references/ui-quality.md`(task Notes). 이번 세션은 두 문서를 읽지 않았고 task·brief·코드만 근거로 썼습니다. 워커가 구현 전에 읽고 A12 의 접근성·폭 규칙을 대조합니다.
- 작성 환경 제약: Bash 가 `don't ask` 모드라 `git log` 와 `graphify` 를 못 돌렸습니다. 커밋 `Refs` 형식은 세션 시작 컨텍스트의 최근 커밋 `2901564` 본문(`Refs: TASK-toy-venture-go-r2-4`)에서 가져왔습니다.
