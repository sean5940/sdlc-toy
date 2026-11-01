<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: toy-venture-go
task-id: TASK-10
deps: [TASK-0m, TASK-9]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-toy-venture-go-013, NFR-toy-venture-go-01, NFR-toy-venture-go-03]
tested-by: [TC-toy-venture-go-024, TC-toy-venture-go-025, TC-toy-venture-go-031, TC-toy-venture-go-032, TC-toy-venture-go-033, TC-toy-venture-go-103]
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-10: GA4 웹 어댑터·쿠키 동의 배너·지표 이벤트 통합 흐름

## 1. 목적

화면이 보내는 지표 이벤트 여섯(EVT-toy-venture-go-01~06)을 사용자가 동의한 뒤에만 GA4 로 보낸다. 통합 흐름 확인도 이 task 가 맡는다. 확인 대상은 다음 셋이다.

- 이벤트 순서와 매개변수
- 학교 정보·이메일이 새지 않음
- 배포 뒤 성능·너비

이 task 의 대응:

- 연결되는 brief 능력:
  - REQ-toy-venture-go-013(지표 이벤트)
  - NFR-toy-venture-go-03(학교 정보가 GA4 로 새지 않음)
  - NFR-toy-venture-go-01(계산 응답 시간)
- 끝나면:
  - 동의 전에는 GA4 요청이 하나도 나가지 않는다.
  - 동의 뒤에는 analytics-spec 의 이벤트가 정한 매개변수로만 나간다.

## 2. 범위

- 영향 파일(추정):
  - `lib/holiday_planner/analytics/ga4_planner_analytics_web.dart`
  - `lib/holiday_planner/analytics/ga4_planner_analytics_stub.dart`(확인만)
  - `web_holiday_planner/index.html`: 동의 배너. 정적 HTML 요소로 Flutter 캔버스 밖에 둔다.
- 웹 어댑터 규칙(`context/TASK-0a.md` 1절 부연 8·9):
  - `measurementId` 가 비면 no-op 이다.
  - 이벤트마다 localStorage `analytics_consent == 'granted'` 를 확인한다. 그때 처음 gtag.js 를 동적으로 불러온다.
  - `gtag('config', id, {send_page_view: false, page_location: <origin>/})` 뒤에 이벤트를 보낸다.
  - 동의 전 이벤트는 버린다. 예외를 던지지 않는다.
- 동의 판정은 순수 함수(예: `bool shouldSendAnalytics({String? consent, required String measurementId})`)로 나눠 VM 에서 시험한다.
- 배너 규칙:
  - 동의·거절 두 버튼과 `/privacy` 링크를 둔다.
  - 동의는 `analytics_consent=granted`, 거절은 `denied` 를 localStorage 에 쓰고 배너를 닫는다. 값이 있으면 배너를 다시 띄우지 않는다.
  - 배너 문구는 S6 개인정보처리방침과 함께 확정한다(N절).
- 명시적 제외(non-goals):
  - 이벤트를 보내는 화면 코드. 이 코드는 TASK-5·6·7 이 이미 넣었고, 여기서는 통합 확인만 한다.
  - GA4 속성·측정 ID 발급(사람)
  - Cloud Logging 제외 필터(S6)
- 건드리면 회귀 나는 것:
  - TASK-8·9 의 `index.html` SEO 요소와 법적 링크
  - 공용 `web/index.html`

## 3. 의존성

- 선행 task: TASK-0m, TASK-9. TASK-9 는 `index.html` 을 마지막으로 고친 앞선 task 이고 TASK-3·5·6·7 을 모두 품는다.
- 외부 자원·결정:
  - GA4 측정 ID(`GA4_MEASUREMENT_ID`, release.json `analytics.measurement_env`)는 사람이 정한다.
  - 동의 배너를 누가 그리는지는 ADR-0004 N절 상류 확인 요청으로 열려 있다. 이 task 는 ADR 의 지금 가정(배너가 localStorage 에 `granted` 를 쓴다)을 따른다.

## 4. 검증 기준

- [ ] V1: TC-toy-venture-go-024(widget 층, EVT-toy-venture-go-02)와 TC-toy-venture-go-025(widget 층, EVT-toy-venture-go-01·03·04·05·06)가 이 task 의 브랜치에서 green 이다. 이벤트 이름·순서·매개변수가 테스트 계획과 같다. CIC-0005 명령으로 확인한다.
- [ ] V2: TC-toy-venture-go-033(integration 층, NFR-toy-venture-go-03)이 green 이다. `recorder` 기록과 `RecordingServerLogger.lines` 에서 `'7010001'`·`'예시초등학교'`·`'예시초'`·`'parent@example.com'` 이 0회 나온다.
- [ ] V3: 단위 시험(`flutter test --exclude-tags acceptance ...`, unit 층)으로 `shouldSendAnalytics` 를 본다.
  - consent 가 `null`·`'denied'` 이거나 측정 ID 가 빈 문자열이면 false 다.
  - `'granted'` 와 비지 않은 측정 ID 일 때만 true 다.
- [ ] V4: `SITE_BASE_URL=https://example.test GA4_MEASUREMENT_ID=G-TEST sh tool/build_holiday_planner_web.sh` 를 돌린다. `build/web/index.html` 에 `googletagmanager.com` 을 부르는 `<script src>` 가 0건이다. gtag.js 는 동의 뒤 동적으로만 불러온다. `seo_static.py` 지적도 0건 그대로다(static 층).
- [ ] V5: TC-toy-venture-go-031·032·103(device_manual)은 S5 에서 배포 미리보기로 사람이 서명한다. 이 task 의 PR 본문에 미리보기에서 확인할 항목을 적는다.
  - 동의 전과 거절 뒤 Network 에 `google-analytics.com`·`googletagmanager.com` 요청이 0건이다.
  - 동의 뒤 `plan_calculated` 가 한 번 나간다.

## N. Notes

- 배너 문구: UX 화면 명세에 동의 배너가 없다. 이 task 는 최소 문구로 둔다. S6 가 개인정보처리방침과 함께 문구를 정하면 그 값으로 바꾼다.
- 상류에서 디자이너가 배너 화면 명세를 더하기로 정하면(ADR-0004 N절 선택지 (나)) CR 로 이 task 를 다시 나눈다.
