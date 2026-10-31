<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: active
epic-key: toy-venture-go-r2
task-id: TASK-7
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-7.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 알림 가격 안내·사전 등록 칸 (UX-toy-venture-go-r2-03)

## 판정 요약

- 만드는 것: 결과 화면 아래 `AlertPanel`(지금은 제목과 「가격 보기」 버튼만 있는 껍데기)에 펼침 몸통을 채웁니다. 「가격 보기」 로 같은 자리에서 펼치면 `pricing_view` 를 보냅니다. 가격·이용 범위·「이용권 구매하기」·이메일 칸·동의 칸·「사전 등록하기」 가 보입니다. 구매 버튼은 안내 문구와 이메일 칸 초점만 주고 `purchase_intent_click` 을 보냅니다. 등록은 `validateSignup` 으로 먼저 거릅니다. 통과하면 `api.preregister(email)` 을 한 번 부릅니다. 기다리는 동안 「등록하는 중」 이 보입니다. 성공하면 입력 칸 자리에 「등록됐어요」 가 뜨고 `alert_signup_submit` 이 나갑니다. 실패·끊김은 버튼 위 안내와 「다시 시도」 입니다. 고칠 파일은 `src/ui/screens.tsx` 하나와 새 시험 파일 하나입니다. `uxKeys.ts`·`events.ts`·`validation.ts`·`plannerApi.ts` 는 필요한 상수·함수가 이미 있어 고치지 않습니다(Read 로 확인). UI task 이고 batch 1 부터 펼친 칸이 화면에 보입니다.
- 지금 판정할 것(task V·brief 와 다르게 가거나 근거 없이 정한 것):
  1. 「접기」 Key 입니다. `uxKeys.ts` 에 `toyVentureGoR203PricingCloseButton` 이 있습니다. brief 5.3 의 UXKEY 표에는 이 Key 가 없습니다(default 원문은 「칸 오른쪽 위에 접기」 만 적었습니다). 있는 상수를 「접기」 버튼에 붙입니다. 인수 테스트는 이 Key 를 쓰지 않아 TC 결과는 같습니다.
  2. 펼친 동안 「가격 보기」 버튼을 어떻게 하는지 brief 에 없습니다. 같은 자리(칸 오른쪽 위)에서 글자와 Key 를 「접기」 로 바꿔 한 버튼으로 둡니다(추측). 두 글자가 동시에 보이지 않습니다.
  3. `pricing_view` 가 「펼칠 때마다」인지 「패널당 한 번」인지 brief 가 정하지 않았습니다. 같은 패널 인스턴스에서는 접었다 다시 펼쳐도 한 번만 보냅니다(task 2절 「펼칠 때 pricing_view 한 번」 의 가장 좁은 해석). 신고 화면에 다녀오면 패널이 새로 그려지므로 그때는 다시 나갈 수 있습니다.
  4. 검사 문제 안내를 언제 지우는지 brief 에 없습니다. 「사전 등록하기」 를 누를 때마다 다시 계산해 갈아 끼웁니다. 입력 중에는 지우지 않습니다(추측).
  5. 「등록됐어요」 뒤에는 이메일 칸·동의 칸·등록 버튼을 숨깁니다(입력 칸 자리에 문구). 「이용권 구매하기」 와 가격 안내는 그대로 둡니다. brief 는 「입력 칸 자리에 등록됐어요」 와 「접지 않는다」 까지만 적었습니다.
  6. 「다시 시도」 는 이메일·동의를 새로 검사하지 않습니다. 직전에 보낸 이메일로 `preregister` 를 다시 부릅니다(부연 11 「같은 값으로 다시 보낸다」). 실패 뒤 이메일을 고쳤다면 「사전 등록하기」 로 새로 냅니다.
  7. 컨테이너는 결과 화면 안 요소로 갑니다. 배제 근거는 1절 A1 에 있습니다.
- 남은 위험:
  - TC-031 은 한 `it` 안에 (가)~(라)와 학교별 안내 페이지 계산 버튼이 같이 있습니다. `GuideCalculator` 가 아직 `<div />` 라 이 `it` 전체는 TASK-8 전까지 red 입니다. task V3 도 이를 deferred 로 적었습니다. (라)는 이 task 가 만드는 `src/ui/AlertPanel.test.tsx` 의 같은 단언으로 로컬 게이트에서 확인합니다. 인수 TC-031 전체 green 은 TASK-8 이 닫습니다.
  - V4(integration, CIC-0010)는 playwright chromium 설치와 fixture 정적 빌드가 필요합니다. 무인 환경에서 못 돌면 PR 확인 기록에 「미실행」 으로 넘깁니다. 그 경우 V4 는 이벤트 호출에 params 가 없다는 코드 검토로만 뒷받침됩니다.
  - 사전 등록 본문 `{"email","consent":true}` 는 ADR-0005 의 지금 가정(INDEX N절 열린 점 4)입니다. 서버를 고치지 않으므로 운영에서 어긋날 수 있습니다. 화면은 실패 안내로 끝납니다.
  - ui_lint(V5)가 새 마크업에서 어떤 규칙에 걸릴지는 돌려 봐야 압니다. 기존 `screenButtonClass`·`inputClass` 를 재사용해 위험을 줄입니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 「접기」 Key `pricing_close_button` 이 brief 5.3 UXKEY 표에 없음 | 승인자 / S3 레지스트리 | 상수가 `uxKeys.ts` 에 있어 쓰면 됩니다. 레지스트리 정본에 없으면 S3 CR 로 표에 올릴지 확인 |
| 펼친 동안 가격 보기 버튼 모양·`pricing_view` 반복 여부·검사 안내를 지우는 때·등록 뒤 남길 요소(위 2~5) | 승인자 | brief 5.3 에 없는 행동이라 위 추측대로 갈지 승인. 다르면 문구 지정 |

## 1. 가정·전제

- A1 컨테이너: 결과 화면 안 요소로 펼칩니다(`ResultScreen` 이 이미 `<AlertPanel />` 을 그립니다). 라우트(`/result/pricing` 등)는 배제합니다. TC-014·015 가 `currentPath()` 가 `/result` 인 채임을 단언하고 task 도 「주소를 바꾸지 않는다」 라고 적었습니다. 모달·바텀시트도 배제합니다. task 가 「모달·시트 아님」 이라고 못박았습니다. 또 키보드 초점이 이메일 칸으로 옮겨 가는 흐름이 모달의 초점 가두기와 맞지 않습니다. 시안 헤더 모양은 근거로 쓰지 않았습니다.
- A2 상태 위치: 펼침 여부·이메일·동의 체크·구매 안내 표시·검사 문제·등록 상태는 모두 `AlertPanel` 의 `useState` 에 둡니다. 접으면 몸통만 렌더에서 빼고 `AlertPanel` 자체는 언마운트하지 않아 입력값이 남습니다. 이메일 `<input>` 은 몸통 안에 있습니다. 다시 펼치면 상태의 값으로 `value` 를 되살려 그립니다.
- A3 요청: 화면은 `usePlanner().api.preregister(email)` 만 부릅니다. 실패가 `PlannerOffline` 이면 「연결이 끊겼어요」 입니다. 그 밖의 `PlannerApiError` 는 「잠시 후 다시 시도해 주세요」 입니다(`failureMessage` 재사용, `screens.tsx:85`). HTTP 층(`plannerApi.ts`)은 고치지 않습니다. `preregister` 본문·경로는 이미 구현되어 있습니다(`plannerApi.ts:138`).
- A4 이벤트: `analytics.logEvent(name)` 을 매개변수 없이 부릅니다. 이메일·학교 코드·학교 이름이 이벤트에 실릴 길이 없습니다(NFR-02). 동의 전·거절 처리는 `ConsentGatedAnalytics` 가 맡으므로 화면은 동의 상태를 보지 않습니다(TC-027).
- A5 `alert_signup_submit` 순서: `await api.preregister(...)` 가 풀린 뒤에 보냅니다. 같은 핸들러 안에서 상태를 `done` 으로 바꿉니다. 요청이 풀리기 전에는 보내지 않습니다(TC-029 가 `deferred` 로 단언).
- A6 중복 방지: 등록 중 버튼은 `disabled` 입니다. 핸들러 맨 위에서도 `signup.status === 'sending'` 이면 바로 반환합니다(TC-031 은 같은 버튼을 두 번 누르고 호출 1회를 단언).
- A7 초점: 「이용권 구매하기」 클릭 핸들러가 이메일 `<input>` 의 ref 로 `focus()` 를 부릅니다. 구매 안내는 같은 핸들러에서 상태로 켭니다. 이메일 칸은 이미 몸통에 있어 안내가 그려지기를 기다릴 필요가 없습니다. TC-015 가 `document.activeElement` 의 `data-ux-key` 를 단언합니다.
- A8 스택: Next.js 16 / React 19 의 `'use client'` 화면입니다. 새 의존 패키지는 없습니다. 스타일은 기존 Tailwind 토큰(`text-destructive`·`bg-card`·`border-border`)과 `screenButtonClass`·`inputClass` 를 씁니다. ui-quality 기준으로 터치 대상은 `min-h-11` 이고 오류는 색만이 아니라 글자로 보입니다(`role="alert"`).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/ui/screens.tsx` | 수정 | `AlertPanel`(487행) 몸통 채움: 펼침/접기·`pricing_view`·구매 안내와 초점·사전 등록 검사/요청/완료/실패. 상단 import 에 세 이벤트 상수·`validateSignup`·`toyVentureGoR203*` 상수를 더함. `ResultScreen`(399행)은 `<AlertPanel />` 호출이 이미 있어 고치지 않음 | qmd, read |
| `apps/holiday-planner-web/src/ui/AlertPanel.test.tsx` | 신규 | 화면 동작 판정(펼침·접기 시 입력 보존, 구매 버튼의 무요청·초점, 검사 분기, 기다림 중 버튼, 완료 뒤 이벤트 순서, 실패·끊김 보존) 시험. `ResultScreen.test.tsx` 의 `PlannerProvider` 직접 렌더 꼴을 따름 | read |
| `apps/holiday-planner-web/src/ui/uxKeys.ts` | 읽기만 | `toyVentureGoR203*` 11개와 `PricingCloseButton`·`SignupRetryButton` 이 이미 있음 | read |
| `apps/holiday-planner-web/src/analytics/events.ts` | 읽기만 | 세 이벤트 상수가 이미 있음 | read |
| `apps/holiday-planner-web/src/core/validation.ts` | 읽기만 | `validateSignup` 이 `['consent_missing','invalid_email']` 순서로 이미 돌려줌 | read |
| `apps/holiday-planner-web/src/api/plannerApi.ts` | 읽기만 | `preregister`·`PlannerOffline`·`PlannerServerError` 가 이미 있음 | read |

**손대지 말 것**: `ResultScreen` 본문과 `ReportScreen`·`ReasonRow`(TASK-6 몫, 그 TC 회귀). `GuideCalculator`(TASK-8). `test/acceptance/**`·`e2e/acceptance/**`(QA 소유). 서버와 `plannerApi.ts`(non-goals: 서버 사전 등록 경로 수정).

fan-in 표기: `AlertPanel` 의 호출자는 `ResultScreen` 하나입니다(`screens.tsx:482`). `src` 전체 Grep 에서 `AlertPanel` 은 호출 한 줄과 정의 한 줄뿐이었습니다. 인수 테스트는 이름이 아니라 Key 로 찾습니다. 공개 시그니처 `AlertPanel(): JSX.Element` 는 props 없이 그대로 둡니다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 가격 안내 펼침·접기와 구매 안내를 화면에 낸다 | `src/ui/screens.tsx`(`AlertPanel` 펼침 몸통: 가격·범위·구매 버튼·이메일 칸·동의 칸·등록 버튼 배치, `pricing_view`·`purchase_intent_click`, 구매 안내와 초점, 접어도 입력 보존), `src/ui/AlertPanel.test.tsx`(신규) | `AlertPanel.test.tsx` 의 펼침/접기·구매 케이스, 인수 TC-014·015 |
| 2 | 사전 등록 검사·요청·기다림·완료를 연결한다 | `src/ui/screens.tsx`(제출 핸들러: `validateSignup` 분기와 안내, `api.preregister`, 「등록하는 중」·`disabled`, 「등록됐어요」 와 `alert_signup_submit`), `src/ui/AlertPanel.test.tsx` | `AlertPanel.test.tsx` 의 검사·기다림·완료·이벤트 순서 케이스, 인수 TC-016·017·027·029 |
| 3 | 등록 실패·끊김 안내와 다시 시도를 연결한다 | `src/ui/screens.tsx`(`signup_error`·`signup_retry_button`, 값 보존), `src/ui/AlertPanel.test.tsx` | `AlertPanel.test.tsx` 의 실패·끊김·다시 시도 케이스, 인수 TC-033 |

batch 크기: 각 batch 는 파일 2개이고 screens.tsx 변경이 80줄 안팎이라 5개·200줄 기준 안입니다. 결함 종류 「화면 동작 판정」 을 세 batch 모두 새로 쓰므로 시험 파일을 매번 포함 파일에 넣었습니다.

batch 1 시험 케이스(이름은 한국어 동작 문장):
- 처음에는 가격 안내가 보이지 않고 「가격 보기」 만 있다.
- 「가격 보기」 를 누르면 같은 주소에서 가격·범위·이메일 칸이 보이고 `pricing_view` 가 한 번 나간다.
- 접었다 다시 펼치면 `pricing_view` 가 늘지 않고 넣던 이메일이 남는다.
- 「이용권 구매하기」 는 `fetch`·`api.preregister` 를 부르지 않는다. 안내를 보이고 이메일 칸에 초점을 주며 `purchase_intent_click` 을 한 번 보낸다.

batch 2 시험 케이스:
- 동의가 비면 `privacy_error` 만 보인다. 이메일 꼴이 아니면 `email_error` 만 보인다. 둘 다 틀리면 둘 다 보인다. 어느 쪽이든 요청은 0이다.
- 통과하면 `preregister` 가 입력한 이메일로 한 번 불린다. 푸는 동안 버튼이 `disabled` 이고 「등록하는 중」 이 보인다. 두 번 눌러도 1회다.
- 푸는 전에는 `alert_signup_submit` 이 없다. 푼 뒤에 한 번 나가고 params 에 이메일이 없다.
- 완료 뒤 「등록됐어요」 가 보이고 칸은 접히지 않는다.

batch 3 시험 케이스:
- `PlannerOffline` 이면 `signup_error` 가 「연결이 끊겼어요」 다. `PlannerServerError` 면 「잠시 후 다시 시도해 주세요」 다. 이메일·동의 표시는 남는다.
- 「다시 시도」 가 같은 이메일로 `preregister` 를 다시 부른다. 성공하면 「등록됐어요」 가 뜨고 `alert_signup_submit` 이 한 번 나간다.
- 실패 때는 `alert_signup_submit` 이 나가지 않는다.

## 4. 검증 매핑

실행 명령(앱 `package.json` scripts: `test` 는 `vitest run`, `test:e2e` 는 `playwright test`. `test:acceptance` 스크립트는 없습니다. CIC-0009 도 `run test -- test/acceptance` 꼴입니다):

- 시험 파일 단위: `npm --prefix apps/holiday-planner-web run test -- src/ui/AlertPanel.test.tsx`
- 인수(widget, CIC-0009): `npm --prefix apps/holiday-planner-web run test -- test/acceptance/alertPanel.test.tsx test/acceptance/events.test.tsx test/acceptance/consentAnalytics.test.tsx test/acceptance/requestStates.test.tsx`
- 로컬 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` (acceptance 를 뺀 vitest 를 포함)
- integration(CIC-0010, V4): `cd apps/holiday-planner-web && HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 GA4_MEASUREMENT_ID=G-TESTONLY00 npm run build && npx playwright test e2e/acceptance/ga4Leak.spec.ts --reporter=list` (chromium 설치 필요: `npm --prefix apps/holiday-planner-web exec -- playwright install --with-deps chromium`). 무인 환경에서 안 돌면 PR 확인 기록에 미실행으로 적습니다.
- static(V5): `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web`

인수 테스트 단언 대조(각 파일을 Read 로 확인한 문구·Key):

| TC | 파일 | 단언 요지 |
|---|---|---|
| 014 | `test/acceptance/alertPanel.test.tsx` | `02.alert_title` 은 「학사일정이 바뀌면 알려 드려요」. `02.pricing_open_button` 은 「가격 보기」. 클릭 뒤 `03.pricing_title` 이 「학년도 알림 이용권 3,900원」 을 포함. `03.pricing_scope` 가 「고른 학교 한 곳」·「이번 학년도 끝까지 학사일정이 바뀌면 이메일로 알림」 을 포함. 구매 버튼·이메일 칸·동의 칸·등록 버튼 존재. `currentPath()` 는 `/result` |
| 015 | 같은 파일 | 구매 클릭 뒤 경로 그대로. 이동 기록 불변. `fetch` 0. `preregister`·`submitReport` 호출 0. `03.purchase_notice` 가 「아직 결제를 받지 않아요」 를 포함. `document.activeElement` 의 `data-ux-key` 가 `ux.toy_venture_go_r2.03.email_input` |
| 016 | 같은 파일 | 동의 체크 → `parent@example.com` 입력 → 등록 → `03.signup_done` 등장. `preregister` 호출은 `[['parent@example.com']]`. 문구는 정확히 「등록됐어요」. HTTP 층은 `POST .../api/preregistrations` 본문 `{email, consent:true}`(이미 구현됨) |
| 017 | 같은 파일 | 동의 없이 등록하면 `03.privacy_error` 가 정확히 「개인정보 수집·이용에 동의해 주세요」 이고 호출 0. 동의 후 이메일 `parent@` 면 `03.email_error` 가 정확히 「이메일 주소를 확인해 주세요」 이고 호출 0. `validateSignup` 세 조합 |
| 027 | `consentAnalytics.test.tsx` | 거절 뒤 계산 → 가격 보기 → 구매 → 동의 → 이메일 → 등록. `03.signup_done` 등장. `createTransport` 호출 0. `transport.sent` 빈 배열. 저장 `denied`. 재진입에 동의 판 없음. 화면은 동의와 무관하게 흐름을 끝까지 가야 함 |
| 029 | `events.test.tsx` | 신고 왕복 후 가격 보기·구매·동의·이메일·등록(preregister 를 `deferred` 로 붙잡음). 푸는 전 `['schedule_report_click','pricing_view','purchase_intent_click']`. 푼 뒤 `...,'alert_signup_submit']`. params 직렬화에 `parent@example.com`·`7010001`·`예시초등학교` 없음 |
| 031(라) | `requestStates.test.tsx` | 등록 버튼 두 번 클릭 → `disabled`. 글자에 「등록하는 중」. `preregister` 호출 1. 푼 뒤 `03.signup_done`. 같은 `it` 뒤쪽 안내 페이지 단언은 TASK-8 |
| 033(나) | 같은 파일 | `preregister` 가 `PlannerOffline` 이면 `03.signup_error` 가 정확히 「연결이 끊겼어요」. `03.signup_retry_button` 존재. 이메일 `value` 는 `parent@example.com`. 체크박스 `checked` |
| 037 | `e2e/acceptance/ga4Leak.spec.ts` | 동의 → 검색·계산 → 신고 왕복 → `openPricing`(가격 보기 클릭 뒤 `03.pricing_title` 보임) → `signup`(구매 클릭·동의 체크·`fill` 이메일·등록 클릭·`03.signup_done` 보임) → 5초 대기. GA4 `/collect` 요청 1건 이상. `plan_calculated` 포함. `7010001`·`예시초등학교`·`parent@example.com`(인코딩 포함) 합계 0 |

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | `src/ui/AlertPanel.test.tsx` 펼침·접기·구매 케이스 + 인수 `alertPanel.test.tsx` TC-014·015: 「가격 보기」 클릭 뒤 가격·범위·이메일 칸 존재와 경로 `/result` 유지. 구매 클릭 뒤 안내·초점·요청 0 | 인수 테스트 TC-toy-venture-go-r2-014~017(widget, CIC-0009)이 green 이다. TASK-2 에서 deferred 였던 TC-016 의 화면 단언이 여기서 지난다. |
| V1 | 2 | widget | `AlertPanel.test.tsx` 검사·완료 케이스 + 인수 TC-016(등록 호출 `[['parent@example.com']]`, 「등록됐어요」)·TC-017(안내 문구 두 개 정확 일치, 호출 0) | 인수 테스트 TC-toy-venture-go-r2-014~017(widget, CIC-0009)이 green 이다. TASK-2 에서 deferred 였던 TC-016 의 화면 단언이 여기서 지난다. |
| V2 | 1 | widget | `pricing_view`·`purchase_intent_click` 이 정확히 한 번씩 나감을 `AlertPanel.test.tsx` 가 `RecordingTransport` 로 단언(EVT-03·04) | TC-toy-venture-go-r2-029(observes EVT-toy-venture-go-r2-03·04·05·06)와 TC-toy-venture-go-r2-027(거절 뒤 전 흐름 전송 0)이 green 이다(widget, CIC-0009). |
| V2 | 2 | widget | `AlertPanel.test.tsx` 이벤트 순서 케이스 + 인수 `events.test.tsx` TC-029(푸는 전·후 이벤트 목록, params 에 이메일·학교 정보 없음)와 `consentAnalytics.test.tsx` TC-027(거절 뒤 등록 완료까지 전송 0) | TC-toy-venture-go-r2-029(observes EVT-toy-venture-go-r2-03·04·05·06)와 TC-toy-venture-go-r2-027(거절 뒤 전 흐름 전송 0)이 green 이다(widget, CIC-0009). |
| V3 | 2 | widget | `AlertPanel.test.tsx` 기다림 케이스(두 번 눌러도 호출 1, `disabled`, 「등록하는 중」, 입력값 유지)는 TC-031(라) 단언과 같은 내용. 인수 TC-031 전체는 안내 페이지 단언 때문에 TASK-8 까지 red | TC-toy-venture-go-r2-031 (라)와 TC-toy-venture-go-r2-033 (나)(사전 등록의 기다림·끊김)가 지난다. TC-033 은 여기서 전부 green 이 된다. TC-031 의 안내 페이지 단언은 TASK-8 까지 deferred 이다. |
| V3 | 3 | widget | `AlertPanel.test.tsx` 실패·끊김 케이스 + 인수 `requestStates.test.tsx` TC-033: 끊김 문구 「연결이 끊겼어요」·다시 시도 버튼·이메일·동의 보존. TC-033 의 (가)·(다)는 이미 지나므로 이 batch 로 전부 green | TC-toy-venture-go-r2-031 (라)와 TC-toy-venture-go-r2-033 (나)(사전 등록의 기다림·끊김)가 지난다. TC-033 은 여기서 전부 green 이 된다. TC-031 의 안내 페이지 단언은 TASK-8 까지 deferred 이다. |
| V4 | 3 | integration | `e2e/acceptance/ga4Leak.spec.ts` TC-037: fixture 정적 빌드(`GA4_MEASUREMENT_ID=G-TESTONLY00`) 산출물로 playwright 를 돌려 사전 등록 단계까지 GA4 요청의 학교 코드·학교 이름·이메일(인코딩 포함) 0회. 돌린 결과를 PR 설명에 붙임. 무인에서 못 돌면 미실행으로 기록 | TC-toy-venture-go-r2-037(integration, CIC-0010)의 사전 등록 단계까지 GA4 요청에 `'7010001'`·`'예시초등학교'`·`'parent@example.com'`(인코딩 꼴 포함)이 0회다. fixture 빌드 산출물로 CIC-0010 명령을 돌린 결과를 PR 설명에 붙인다. |
| V5 | 3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. `gate_verify.sh` 가 typecheck·lint·vitest(acceptance 제외) green(CIC-0006·0007·0008). batch 마다 gate_verify 를 돌리고 ui_lint 는 batch 1·3 끝에 돌림 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. 로컬 게이트(CIC-0006·0007·0008)가 green 이다. |

UX 요지 대조(brief 5.3 default/loading/error/offline 원문 대비 구현 항목, 다르게 가는 곳은 판정 요약 번호):

| 명세 | 구현 | 일치 |
|---|---|---|
| 이용권 이름·가격 `pricing_title` 「학년도 알림 이용권 3,900원」 | 펼친 몸통 첫 줄 | 일치 |
| 이용 범위 `pricing_scope` 「고른 학교 한 곳, 이번 학년도 끝까지 학사일정이 바뀌면 이메일로 알림」 | 가격 아래 문구 | 일치 |
| 「이용권 구매하기」 보조 버튼(`purchase_button`) | `screenButtonClass`. 눌러도 주소·네트워크 변화 없음 | 일치 |
| 구매 안내 `purchase_notice` 「아직 결제를 받지 않아요. 이메일을 남기면 알림을 시작할 때 먼저 알려 드려요」 | 버튼 아래. 구매 클릭 뒤 표시 | 일치 |
| 칸 오른쪽 위 「접기」 | 헤더 줄 오른쪽. Key `pricing_close_button` | 판정 1·2 |
| 이메일 칸(라벨 「이메일 주소」)·동의 체크와 「개인정보 수집·이용에 동의해요」·도움말 「이메일 주소 하나만 받아 알림을 시작할 때 안내하는 데만 써요.」·「사전 등록하기」 주 버튼 | 라벨 있는 `<input type="email">`·체크 `<label>`. 브라우저 자체 검사가 `validateSignup` 안내를 가로채지 않도록 `<form noValidate>` | 일치 |
| 등록 후 입력 칸 자리 「등록됐어요」(`signup_done`) | 이메일·동의·등록 버튼을 문구로 치환 | 판정 5 |
| loading: 「등록하는 중」·버튼 누를 수 없음·입력 유지 | `disabled` + `aria-busy` | 일치 |
| error: 동의 미체크는 동의 칸 아래. 이메일 꼴은 이메일 칸 아래. 휴일 빨강 굵은 글씨. 요청 없음 | `text-destructive font-bold`. 해당 칸 바로 아래에 `role="alert"` | 일치 |
| error·offline: 버튼 위 `signup_error` + `signup_retry_button`. 이메일 남음 | 등록 버튼 바로 위 | 일치 |
| 아트보드 `step` 조절값 | 코드에 없음(시안 도구 전용) | 해당 없음 |

## 5. 리스크·트레이드오프

- 리스크: 같은 `screens.tsx` 를 TASK-6 이 방금 고쳤습니다. `AlertPanel` 만 바꾸고 `ResultScreen`·`ReportScreen` 은 건드리지 않아야 TASK-6 의 TC(`ResultScreen.test.tsx`·`ReportScreen.test.tsx`, 인수 `resultScreen.test.tsx`·`report.test.tsx`)가 유지됩니다. `ResultScreen.test.tsx` 는 `toyVentureGoR202PricingOpenButton` 을 씁니다. 닫혀 있을 때 「가격 보기」 버튼의 Key·글자는 그대로 둡니다.
- 대응: 각 batch 끝에 `npm --prefix apps/holiday-planner-web run test -- src/ui` 로 기존 화면 시험을 함께 돌립니다.
- 리스크: fan-in 은 `AlertPanel` 호출자 `ResultScreen` 하나(5 미만)라 분할이나 호환 전략이 필요 없습니다. graphify skip 사유: `.planning/graphify-out/graph.json` 이 없고 worktree 에서 MCP 가 막힙니다. 대신 `src` 전체 Grep 으로 호출자를 세었습니다. 대조군으로 같은 Grep 이 `ResultScreen` 호출자(`MemoryPlannerApp` 등)를 찾는지 batch 1 시작 때 한 번 확인합니다.
- 리스크: 완료 이벤트와 상태 전환 순서입니다. 컴포넌트가 이미 언마운트됐으면(결과 화면을 벗어남) `setState` 는 무해합니다. 이벤트는 요청이 성공했으므로 그대로 나갑니다.
- 리스크: `data-ux-key` 를 라벨에 두면 TC 의 `.checked`·`.value` 단언이 깨집니다. `privacy_checkbox` Key 는 `<input type="checkbox">` 자체에, `email_input` Key 는 `<input>` 자체에 붙입니다(TC 가 두 값을 읽습니다).
- 리스크: 접힌 동안 몸통을 언마운트하면 `<input>` ref 가 사라집니다. 구매 버튼도 몸통 안이라 접힌 상태에서는 눌리지 않으므로 문제가 없습니다.
- 트레이드오프: 세 batch 로 나눠 각각 커밋합니다. batch 1 의 「사전 등록하기」 버튼은 눌러도 아직 아무 일이 없습니다(batch 2 에서 연결). batch 별로 화면을 볼 때 이 점을 알고 봐야 합니다.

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
| 1 | V1 충족(batch 1 몫) · widget src/ui/AlertPanel.test.tsx 4개 + 인수 alertPanel.test.tsx TC-014·015 green (TC-016 은 batch 2 몫이라 red). V2 충족(batch 1 몫) · widget AlertPanel.test.tsx 가 pricing_view·purchase_intent_click 한 번씩 단언(인수 TC-029·027 전체는 batch 2). V5 일부 · gate_verify green, ui_lint 위반 0 | skip: .planning/graphify-out/graph.json 없음, worktree 에서 MCP 차단. AlertPanel 시그니처(props 없음) 불변, src Grep 상 호출자 ResultScreen 1곳 | 안 돌림 — 새 몸통 렌더라 되돌릴 이전 판정이 없고 접힘 상태 케이스가 몸통 부재를 직접 단언 | 테스트: src/ui/AlertPanel.test.tsx ← V1·V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(대체 협력자는 api.preregister 스파이 하나, fetch 스파이는 무요청 관측용)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 몫) · widget src/ui/AlertPanel.test.tsx 검사·완료 케이스 + 인수 alertPanel.test.tsx 4개 green(TC-014~017). V2 충족(batch 2 몫) · widget AlertPanel.test.tsx 이벤트 순서 케이스 + 인수 events.test.tsx TC-029 green, consentAnalytics.test.tsx TC-027 green. V3(batch 2 몫) · widget AlertPanel.test.tsx 기다림 케이스(두 번 눌러도 호출 1·disabled·등록하는 중) green. 인수 requestStates TC-031 은 안내 페이지 단언(TASK-8)에서 먼저 red 라 (라) 구간은 AlertPanel.test.tsx 로 확인, TC-033 은 batch 3 몫이라 red, events TC-030 은 TASK-8 몫이라 red. V5 일부 · gate_verify green(tests_run=249) | skip: .planning/graphify-out/graph.json 없음, worktree 에서 MCP 차단. export 시그니처 불변(AlertPanel props 없음), 호출자 ResultScreen 1곳 | 안 돌림 — 새 제출 핸들러라 되돌릴 이전 판정이 없고 요청 0 단언이 검사 분기를 직접 문다 | 테스트: src/ui/AlertPanel.test.tsx ← V1·V2·V3 — 케이스 6개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 6<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응(대체 협력자는 api.preregister 하나, 이벤트 관측은 logEvent 스파이)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3(batch 3 몫) 충족 · widget AlertPanel.test.tsx 실패·끊김·다시 시도 3개 + 인수 requestStates.test.tsx TC-033 green(TC-032 green). TC-031 은 안내 페이지 단언(TASK-8)에서 red 이고 events TC-030 도 TASK-8 몫이라 red(기대된 red). V1·V2 회귀 없음: alertPanel 4개·consentAnalytics 2개·events TC-028·029 green. V4 미실행 · playwright test:e2e 가 webServer 60초 대기로 시간 초과(fixture 정적 빌드와 환경변수 접두를 무인에서 쓸 수 없음). 대신 AlertPanel 의 logEvent 호출 세 곳은 인자가 이벤트 이름 하나뿐이라 이메일·학교 정보가 실릴 길이 없음. V5 충족 · static ui_lint.py 위반 0 + gate_verify green(tests_run=249) | skip: .planning/graphify-out/graph.json 없음. worktree 에서 MCP 차단. export 시그니처 불변(AlertPanel props 없음). 호출자 ResultScreen 1곳 | 안 돌림 — 실패 분기는 새로 붙인 것이라 되돌릴 이전 판정이 없다. 실패 케이스가 안내·재시도 버튼 존재를 직접 단언 | 테스트: src/ui/AlertPanel.test.tsx ← V3 — 케이스 3개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(끊김과 서버 오류는 안내 문구가 갈려 나눔. 대체 협력자는 api.preregister 하나)<br>주석 문체: 직역·의인화·자리 0건<br>리뷰 반영 추가 1개: 실패한 뒤 동의를 해제하고 다시 시도하면 동의 안내만 보이고 요청은 더 가지 않는다 |

## N. Notes

- 영향 파일은 `src/ui/screens.tsx` 를 Read 로 열어 `AlertPanel`(487행)·`ResultScreen`(399행)·`failureMessage`(85행)·`screenButtonClass`/`inputClass`(713·715행)를 확인한 위치입니다. 줄 번호는 TASK-6 뒤 상태 기준이라 batch 시작 때 어긋나면 심볼 이름으로 찾습니다.
- TC-031 전체 green 은 TASK-8(`GuideCalculator`) 이후입니다. 이 task 의 PR 확인 기록에 「TC-031 (라) 구간은 `AlertPanel.test.tsx` 로 확인했고 전체는 TASK-8 대기」 라고 적습니다.
- 착수 지점: 061754e
