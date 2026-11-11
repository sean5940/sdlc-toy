<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-4
deps: [TASK-0m, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-toy-venture-go-r2-014, REQ-toy-venture-go-r2-015, REQ-toy-venture-go-r2-017, NFR-toy-venture-go-r2-02, UX-toy-venture-go-r2-05]
tested-by: [TC-toy-venture-go-r2-025, TC-toy-venture-go-r2-026, TC-toy-venture-go-r2-027, TC-toy-venture-go-r2-034, TC-toy-venture-go-r2-040, TC-toy-venture-go-r2-102]
decided-by: [ADR-0005, UXDR-0003]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-4: 지표 이벤트 전송·분석 쿠키 동의 안내 판·서비스 안내 화면 (UX-toy-venture-go-r2-05)

## 1. 목적

웹 venture 의 지표 이벤트·동의 배너 task 다. 분석 이벤트는 동의 뒤에만 GA4 로 나가고 동의 전에는 메모리 대기열에만 머문다. 동의 안내 판과 서비스 안내 화면의 선택 바꾸기를 만든다. 화면별 이벤트를 내는 자리(학교 선택 칸·결과 화면·신고 링크·가격 안내·구매·등록)는 각 화면 task 가 `usePlanner().analytics.logEvent` 로 부른다.

- 연결되는 brief 능력: ADR-0005 2절 부연 9, REQ-toy-venture-go-r2-014(동의 전 미전송)·015(이벤트 이름과 매개변수)·017(선택 바꾸기), NFR-toy-venture-go-r2-02(학교·이메일 미누출), UXDR-0003 부연 6
- 끝나면: 빈 저장소로 들어오면 화면 아래 판이 뜨고, 「동의」 면 그때 처음 gtag.js 를 불러 대기열을 보내고, 「거절」 이면 대기열을 버린다. `/about` 에서 선택을 보고 바꾼다.

## 2. 범위

- 영향 파일(추정):
  - `src/analytics/events.ts`(이벤트 이름 상수 여섯과 `PlanCalculatedParams`), `src/analytics/consentAnalytics.ts`(`ConsentGatedAnalytics`·`currentPageLocation`·`RecordingTransport`), `src/analytics/gtagTransport.ts`(`createGtagTransport`)와 단위 시험.
  - `src/ui/screens.tsx` 의 `ConsentBanner`(Key `01.consent_banner`·`01.consent_accept_button`·`01.consent_reject_button`, 두 버튼 같은 크기·같은 보조 버튼 모양, `data-sdlc-consent="accept"|"reject"`, 아래 화면을 막지 않는 판)와 `AboutScreen`(UX-toy-venture-go-r2-05, Key `05.*` 여섯).
  - `app/layout.tsx`·`MemoryPlannerApp` 에 판을 끼우고 실제 앱에 `ConsentGatedAnalytics({ store, createTransport: () => createGtagTransport(process.env.GA4_MEASUREMENT_ID ?? '') })` 를 주입한다. `app/about/page.tsx` 본문.
- 규칙(`context/TASK-0a.md` 1절 부연 9, brief 5.1·5.5 원문):
  - 대기열 항목은 `(name, params, pageLocation)` 이고 `pageLocation` 은 쌓을 때 읽는다. `granted` 가 되면 `createTransport()` 를 그때 처음 한 번 부르고 순서대로 보낸 뒤 비운다. `denied` 면 버리고 그 뒤 보내지 않는다(이미 불러온 gtag.js 가 있어도).
  - `currentPageLocation` 은 `origin + pathname`, `sdlc_smoke` 쿼리가 있을 때만 `?sdlc_smoke=1`. 다른 쿼리를 싣지 않는다.
  - gtag 는 `send_page_view: false`. 측정 ID 가 비면 `createGtagTransport` 는 `null` 이고 아무것도 보내지 않는다. 측정 ID 값을 코드·문서에 적지 않는다.
  - `logEvent` 는 예외를 던지지 않는다. `subscribe` 로 판 숨김과 안내 화면 값이 바로 바뀐다.
  - 서비스 안내 화면 문구는 UX-05 문구 표 그대로(「지금 선택」, 「동의」·「거절」·「아직 고르지 않았어요」, 「거절로 바꾸기」·「동의로 바꾸기」). 고르지 않았으면 바꾸기 버튼을 숨기고 판이 함께 뜬다.
- 명시적 제외(non-goals): 화면별 이벤트 호출 자리(TASK-5~8), 개인정보처리방침 본문(S6), 측정 ID 값.
- 건드리면 회귀 나는 것: 옛 Flutter 계산기의 GA4 스니펫(`web_holiday_planner/`)과 공용 `web/index.html`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(공통 틀과 `PlannerProvider`)
- 외부 자원·결정: GA4 속성과 측정 ID 는 사람이 정한다(S6 `release.json` 의 `analytics.measurement_env`).

## 4. 검증 기준

- [ ] V1: `ConsentGatedAnalytics` 단위 시험이 동의 전 대기열(전송 0, `createTransport` 호출 0), 동의 뒤 순서대로 한 번 전송과 `createTransport` 1회, 거절 뒤 0, 저장된 선택으로 다시 만든 객체의 즉시 전송·버림, 동의 → 거절 전환 뒤 0, `currentPageLocation` 의 `sdlc_smoke` 규칙을 본다. `gtagTransport` 단위 시험이 빈 측정 ID → `null`, 첫 `send` 때만 `<script>` 하나 삽입을 본다. 로컬 게이트(CIC-0006·0007·0008, unit 층)가 green 이다.
- [ ] V2: 지표 이벤트 TC. 인수 테스트 TC-toy-venture-go-r2-026(observes EVT-toy-venture-go-r2-01)·027·034(widget, CIC-0009)의 동의·거절·선택 바꾸기 단언이 지난다. 학교 선택 칸(TC-026)과 계산(TC-027·034)이 있어야 끝나는 단언은 TASK-5·6·7 까지 red 로 남는다(deferred).
- [ ] V3: 실제 브라우저 TC. TC-toy-venture-go-r2-025·040(integration, CIC-0010, TC-040 은 observes EVT-toy-venture-go-r2-01)의 판 표시·두 버튼 `boundingBox` 차 1px 이하·동의 전 GA4 요청 0건·`data-sdlc-consent` 속성이 지난다. 학교 고르기 단계는 TASK-5 까지 deferred 이다.
- [ ] V4: TC-toy-venture-go-r2-102(device_manual) 대상 문구가 빌드 산출물 `out/about.html` 에 있다: 「학교 공지로 날짜를 확인하세요」·「가족 연휴 계산기」·「분석 쿠키」(static 층). 배포 뒤 S5 서명이 최종 확인이다.
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. `grep -rnE "G-[A-Z0-9]{6,}" apps/holiday-planner-web/src apps/holiday-planner-web/app` 가 0건이다(측정 ID 값을 코드에 적지 않는다. 시험의 `G-TESTONLY00` 은 `e2e/`·CI 에만 있다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 이 task 가 plan-infra-08 의 「지표 이벤트와 동의 배너 task」 다. 상류 REQ(014·015·017)가 있어 `derived` 를 달지 않는다. 이벤트 TC 다섯(026·028·029·030·040)은 TASK-0b 의 인수 테스트에 있다.
