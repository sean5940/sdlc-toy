<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: toy-venture-go
task-id: TASK-10
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-10.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-10 GA4 웹 어댑터·쿠키 동의 배너·지표 이벤트 통합 흐름

## 판정 요약

- 만드는 것: 동의 판정 순수 함수 `shouldSendAnalytics` 와 그 판정으로 이벤트를 거르는 게이트 클래스를 새 파일에 둔다. 이 파일은 VM 에서 시험한다. 웹 어댑터(`ga4_planner_analytics_web.dart`)는 이 게이트에 localStorage 읽기와 gtag.js 동적 로드를 물린다. 정적 `web_holiday_planner/index.html` 에는 동의·거절 버튼과 `/privacy` 링크가 있는 배너를 Flutter 캔버스 밖 HTML 로 더한다.
- 지금 판정할 것:
  - brief 5절(UX 요지)에는 동의 배너 명세가 없다. task N절 대로 최소 문구와 최소 배치로 간다. 배치는 화면 바닥 고정 띠 하나다. 문구 한 줄에 버튼 둘과 `/privacy` 링크를 둔다. 명세에 없는 요소를 더하는 결정이라 승인자가 한 번 본다.
  - ADR-0004 는 이 worktree 의 `docs/adr/` 에 없다(템플릿만 있다). 결정 내용은 `context/TASK-0a.md` 1절 부연 9와 task 3절로만 확인했다. 배너를 누가 그리는지는 상류에서 열려 있다. 이 문서는 "배너가 localStorage 에 `granted` 를 쓴다"는 지금 가정을 따른다.
  - `dataLayer`·`gtag` 함수 정의는 index.html 에 두지 않는다. 어댑터가 동의 뒤 첫 이벤트 때 인라인 `<script>` 로 주입한다(A5). 동의 전에는 Google 로 가는 코드가 어디에도 없다.
- 남은 위험:
  - 웹 어댑터와 배너 JS 는 VM 에서 돌지 않는다. 동의 전 요청 0건과 동의 뒤 `plan_calculated` 한 번은 S5 배포 미리보기에서 사람이 본다(V5, device).
  - `/privacy` 페이지는 S6 몫이다. 배너 링크가 그때까지 없는 페이지일 수 있다(TASK-9 의 링크도 같은 상태다).
  - 무인 환경에서 `flutter build web`(V4)이 못 돌 수 있다. 그때는 소스 검사 테스트(batch 3)가 `<script src>` 0건을 대신 받는다. 빌드 확인은 PR 본문 「미확인」에 남긴다.
  - 이 문서를 쓰는 중 `flutter test` 를 한 번 돌렸더니 도구가 `analysis_options.yaml` 을 자동 수정했다(작업트리 `M`). 이 task 의 변경이 아니다. 워커는 커밋에서 그 파일을 뺀다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 동의 배너 문구와 그리는 주체 | 상류(디자이너)·S6 개인정보처리방침 | 문구가 확정되면 index.html 문구만 바꾼다. 화면 명세가 생기면 CR 로 task 를 나눈다(task N절) |

## 1. 가정·전제

- A1: 동의 키는 localStorage `analytics_consent` 이고 값은 `granted`·`denied` 둘이다(TASK-0a 부연 9). 값이 있으면 배너를 다시 띄우지 않는다. 거절하면 이벤트를 끝까지 보내지 않는다.
- A2: 판정 함수는 `bool shouldSendAnalytics({String? consent, required String measurementId})` 다. `consent == 'granted'` 이고 `measurementId` 가 빈 문자열이 아닐 때만 true 다. 공백만 든 ID 는 task V3 가 말하지 않았다. 빈 문자열만 false 로 두고 트림하지 않는다.
- A3: 게이트 클래스 `ConsentGatedAnalytics implements PlannerAnalytics` 는 생성자로 `measurementId` 와 `String? Function() readConsent` 와 `Ga4Transport transport` 를 받는다. `Ga4Transport` 는 추상 인터페이스이고 메서드는 둘이다. `void load(String measurementId)` 는 gtag.js 로드와 config 를 맡는다. `void send(String name, Map<String, Object> parameters)` 는 이벤트 전송을 맡는다. `logEvent` 는 이벤트마다 `shouldSendAnalytics` 를 본다. false 면 버린다. true 이고 아직 `load` 를 안 불렀으면 한 번 부른 뒤 `send` 한다. 모든 호출은 try/catch 로 감싸 예외를 던지지 않는다. `createGa4PlannerAnalytics({required String measurementId})` 시그니처는 그대로다(ADR-0004 6절이고 `main_holiday_planner.dart` 30행이 이미 쓴다).
- A4: 동의는 이벤트마다 읽는다. 동의 전에 버린 이벤트는 되살리지 않는다. 동의 뒤 새로 나는 이벤트부터 나간다(task 규칙 "동의 전 이벤트는 버린다"). localStorage 를 매번 읽으므로 페이지를 다시 열지 않아도 바로 반영된다.
- A5: 웹 `Ga4Transport.load` 는 한 번만 다음을 한다.
  - 인라인 `<script>` 로 `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}` 를 주입한다. gtag 는 배열이 아니라 `arguments` 객체를 요구한다.
  - `gtag('js', new Date())` 와 `gtag('config', id, {send_page_view: false, page_location: <origin>/})` 를 부른다.
  - `https://www.googletagmanager.com/gtag/js?id=<id>` 를 `async` 인 `<script src>` 로 동적 추가한다.
  - `send` 는 `gtag('event', name, params.jsify())` 를 부른다. 호출은 `package:web` 과 `dart:js_interop`(`globalContext`)으로 한다. pubspec 은 건드리지 않는다(`web: ^1.1.2` 가 이미 있고 TASK-9 A5 가 같은 선례다).
  - 정적 HTML 에는 `googletagmanager.com` 이 한 번도 안 나온다(V4).
- A6: `ga4_planner_analytics_stub.dart` 는 확인만 한다(VM·테스트에서 Noop). 조건부 export(`ga4_planner_analytics.dart`)는 그대로다.
- A7: 배너는 `<main id="seo-landing">` 밖 `</main>` 뒤에 둔 `<aside id="analytics-consent-banner" hidden>` 이다. `seo-landing` 은 `flutter-first-frame` 에 `hidden` 이 되므로 그 안에 두면 배너도 사라진다. 로드 때 인라인 스크립트가 localStorage 를 읽는다. 값이 없을 때만 `hidden` 을 푼다. 버튼 둘(`id="analytics-consent-accept"`·`id="analytics-consent-decline"`)이 값을 쓰고 배너를 닫는다. localStorage 가 막혀 예외가 나면(사생활 보호 모드) 쓰기를 건너뛰고 배너만 닫는다. 이 경우 어댑터가 `granted` 를 못 읽어 이벤트가 나가지 않는다(안전한 쪽이다).
- A8: 배너 시각은 `position: fixed; bottom: 0; left: 0; right: 0; box-sizing: border-box; padding: 12px 16px; display: flex; flex-wrap: wrap; gap: 8px` 이다. 흰 배경에 윗 테두리 한 줄을 두고 `z-index` 로 캔버스 위에 놓는다. 360px 에서 가로 스크롤이 없어야 한다(TC-032). 문구 초안은 「더 나은 서비스를 위해 방문 통계를 수집해도 될까요? 학교 정보와 이메일은 수집하지 않습니다.」 이다. 버튼은 「동의」·「거절」 이고 링크는 「개인정보처리방침」(`/privacy`)이다. 문구는 임시다(task N절).
- A9: 새 화면·뷰를 띄우는 task 가 아니다. 배너는 정적 HTML 의 고정 띠이고 화면 안 요소다. 라우트나 바텀시트 같은 Flutter 쪽 대안은 쓰지 않는다. task 2절이 "정적 HTML 요소로 Flutter 캔버스 밖"에 두라고 했고 동의 전 요청 0건 규칙도 그 자리에서 지키기 쉽기 때문이다. 이 배치는 brief 5절에 없고 task 2절 규칙만 근거다.
- A10: V1·V2 대상 TC-024·025·033 은 이미 `test/acceptance/toy_venture_go/analytics_events_test.dart` 와 `privacy_log_test.dart` 에 있다. 두 파일 머리에 `@Tags(['acceptance'])` 가 있다. 이 문서를 쓰는 중 `flutter test --tags acceptance` 로 두 파일을 돌려 3건이 모두 green 인 것을 확인했다. 두 테스트는 `RecordingAnalytics` 를 쓰므로 웹 어댑터와 독립이다. 이 task 는 인수 테스트를 고치지 않는다. 깨지면 `lib` 쪽 원인을 찾는다.
- A11: 게이트 한 줄(`gate_verify.sh`)은 인수 테스트를 `--exclude-tags acceptance` 로 뺀다(`dart_test.yaml` 과 TASK-0b 31행). V1·V2 는 게이트 한 줄만으로 받지 못한다. CIC-0005 명령을 따로 돌린다(5절 verification_commands).

## 2. 영향 파일

신규 파일 3개의 경로가 없음을 `lib/holiday_planner/analytics/` 와 `test/` 목록으로 확인했다. 수정 파일은 모두 Read 로 실재를 확인했다. qmd codebase lex 질의는 0건이었다. Glob·Grep·Read 로 보완했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/analytics/analytics_consent.dart` | 신규 | `shouldSendAnalytics` 와 `Ga4Transport` 와 `ConsentGatedAnalytics`. `dart:js_interop` 없이 VM 에서 시험한다 | read |
| `test/holiday_planner/analytics/analytics_consent_test.dart` | 신규 | V3 판정 표와 게이트 동작(전송 순서·동의 전 버림·거절·예외 삼킴) | read |
| `lib/holiday_planner/analytics/ga4_planner_analytics_web.dart` | 수정 | Noop 반환을 `ConsentGatedAnalytics` 와 웹 `Ga4Transport`(localStorage 읽기·gtag 주입·동적 로드)로 바꾼다 | read |
| `web_holiday_planner/index.html` | 수정 | `</main>` 뒤에 동의 배너 `<aside>` 와 스타일과 인라인 스크립트를 더한다. `googletagmanager.com` 은 쓰지 않는다 | read |
| `test/seo/analytics_banner_test.dart` | 신규 | 치환한 index.html 에서 `googletagmanager.com` 을 부르는 `<script src>` 0건. 배너 요소와 localStorage 키와 `/privacy` 링크. `seoFindingCodes` 0건(V4 의 dart 판) | read |
| `lib/holiday_planner/analytics/ga4_planner_analytics_stub.dart` | 읽기만 | VM·테스트용 Noop. 수정 없음(task 2절 "확인만") | read |
| `lib/holiday_planner/analytics/ga4_planner_analytics.dart` | 읽기만 | 조건부 export. 수정 없음 | read |
| `lib/holiday_planner/analytics/planner_analytics.dart` | 읽기만 | `PlannerAnalytics` 인터페이스와 이벤트 이름 상수 여섯. 수정 없음 | read |
| `lib/main_holiday_planner.dart` | 읽기만 | `createGa4PlannerAnalytics` 호출과 `GA4_MEASUREMENT_ID` 전달 확인. 수정 없음 | read |
| `tool/build_holiday_planner_web.sh` | 읽기만 | V4 빌드 명령. 이미 `GA4_MEASUREMENT_ID` 를 `--dart-define` 으로 넘기고 `web_holiday_planner/index.html` 을 `build/web/` 에 덮어쓴다. 수정 없음 | read |
| `test/seo/seo_test_support.dart` | 읽기만 | `substitute` 와 `seoFindingCodes`(seo_static.py 를 옮긴 것) 재사용. 수정 없음 | read |
| `test/acceptance/toy_venture_go/analytics_events_test.dart` | 읽기만 | TC-024·025. QA 소유라 수정 없음 | read |
| `test/acceptance/toy_venture_go/privacy_log_test.dart` | 읽기만 | TC-033. QA 소유라 수정 없음 | read |
| `dart_test.yaml` | 읽기만 | `acceptance` 태그 선언 확인 | read |

**손대지 말 것**:

- `web_holiday_planner/index.html` 의 TASK-8·9 요소. `<title>`·meta·canonical·JSON-LD 와 `<main id="seo-landing">` 및 그 안의 `/faq`·`/privacy`·`/operator` 링크와 `flutter-first-frame` 스크립트와 `flutter_bootstrap.js` 가 해당한다. 배너는 그 사이에 끼우지 않고 `</main>` 뒤에 더한다.
- 공용 `web/index.html`.
- 이벤트를 보내는 화면 코드(TASK-5·6·7 소관)와 `test/acceptance/` 아래 모든 파일.
- `pubspec.yaml`.
- `analysis_options.yaml`. 도구가 바꾼 것이 작업트리에 남아 있어도 커밋에 넣지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 동의 판정 함수와 게이트 클래스를 VM 시험과 함께 둔다 | `lib/holiday_planner/analytics/analytics_consent.dart` `test/holiday_planner/analytics/analytics_consent_test.dart` | 새 테스트 파일 green(V3). 결함 종류 null 빈값과 판정 순서를 새로 쓰는 batch 라 테스트 파일이 같은 batch 에 있다. 게이트 한 줄 |
| 2 | 웹 어댑터가 게이트를 거쳐 gtag.js 를 동의 뒤 동적으로 불러 이벤트를 보낸다 | `lib/holiday_planner/analytics/ga4_planner_analytics_web.dart` | 게이트 한 줄(`dart analyze` 가 VM 쪽 import 를 본다). 웹 컴파일은 batch 3 뒤 V4 빌드 명령이 받는다. 동작은 V5(device) |
| 3 | 정적 랜딩에 동의 배너를 더한다 | `web_holiday_planner/index.html` `test/seo/analytics_banner_test.dart` | 새 테스트 파일 green(V4 의 dart 판). V4 빌드 명령. 게이트 한 줄. 배너 신설과 배치를 나누지 않는다 |

batch 1·2 는 사용자에게 보이는 변화가 없다. 동의 값을 아무도 쓰기 전이라 이벤트가 나가지 않는다. 배너는 batch 3 에서 한 번에 보인다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | widget | `analytics_events_test.dart`(TC-024·025). `RecordingAnalytics` 가 받은 이름·순서·매개변수를 단언한다. 명령은 CIC-0005 의 `flutter test --tags acceptance` 다. 이 task 는 어댑터를 바꾸므로 같은 브랜치에서 다시 돌려 회귀가 없는지 본다 | TC-toy-venture-go-024(widget 층, EVT-toy-venture-go-02)와 TC-toy-venture-go-025(widget 층, EVT-toy-venture-go-01·03·04·05·06)가 이 task 의 브랜치에서 green 이다. 이벤트 이름·순서·매개변수가 테스트 계획과 같다. CIC-0005 명령으로 확인한다. |
| V2 | 2 | integration | `privacy_log_test.dart`(TC-033, `testWidgets` 와 가짜 서버). `rig.recorder.flattenedText` 와 `server.logger.lines`(`RecordingServerLogger.lines`)를 이은 글에서 `7010001`·`예시초등학교`·`예시초`·`parent@example.com` 부재를 단언한다. 명령은 CIC-0005 다 | TC-toy-venture-go-033(integration 층, NFR-toy-venture-go-03)이 green 이다. `recorder` 기록과 `RecordingServerLogger.lines` 에서 `'7010001'`·`'예시초등학교'`·`'예시초'`·`'parent@example.com'` 이 0회 나온다. |
| V3 | 1 | unit | `analytics_consent_test.dart` 의 `shouldSendAnalytics` 표. (`null`·`G-X`)와 (`'denied'`·`G-X`)와 (`'granted'`·빈 문자열)과 (`null`·빈 문자열)은 false 다. (`'granted'`·`G-X`) 만 true 다. 게이트 클래스는 거절·미결정에서 `Ga4Transport` 호출 0 을 본다. 동의 뒤 첫 이벤트에서 `load` 한 번 뒤 `send` 하고 이후 이벤트는 `load` 없이 `send` 한다. 측정 ID 가 빈 값이면 `readConsent` 도 안 부르고 no-op 이다. transport 가 던져도 `logEvent` 는 안 던진다 | 단위 시험(`flutter test --exclude-tags acceptance ...`, unit 층)으로 `shouldSendAnalytics` 를 본다. consent 가 `null`·`'denied'` 이거나 측정 ID 가 빈 문자열이면 false 다. `'granted'` 와 비지 않은 측정 ID 일 때만 true 다. |
| V4 | 3 | static | `SITE_BASE_URL=https://example.test GA4_MEASUREMENT_ID=G-TEST sh tool/build_holiday_planner_web.sh` 뒤 `build/web/index.html` 에서 `googletagmanager.com` 을 부르는 `<script src>` 수를 센다(0). `seo_static.py` 지적 0건. 빌드가 못 도는 환경은 `analytics_banner_test.dart` 가 치환한 원본으로 같은 단언과 `seoFindingCodes` 0건을 받는다 | `SITE_BASE_URL=https://example.test GA4_MEASUREMENT_ID=G-TEST sh tool/build_holiday_planner_web.sh` 를 돌린다. `build/web/index.html` 에 `googletagmanager.com` 을 부르는 `<script src>` 가 0건이다. gtag.js 는 동의 뒤 동적으로만 불러온다. `seo_static.py` 지적도 0건 그대로다(static 층). |
| V4 | 3 | unit | `analytics_banner_test.dart` 가 배너 버튼 id·`analytics_consent` 키·`granted`·`denied`·`/privacy` 링크·`hidden` 초기값을 단언한다 | V4 의 dart 판 보조 행이다. 문구는 위 V4 와 같다 |
| V5 | 2·3 | device | S5 배포 미리보기에서 사람이 서명한다(TC-031·032·103, `device_manual`). 측정 기록은 `.planning/epics/toy-venture-go/measurements/YYYY-MM-DD-analytics-preview.md` 에 둔다. 이 task 는 PR 본문에 확인 항목을 적는다 | TC-toy-venture-go-031·032·103(device_manual)은 S5 에서 배포 미리보기로 사람이 서명한다. 이 task 의 PR 본문에 미리보기에서 확인할 항목을 적는다. 동의 전과 거절 뒤 Network 에 `google-analytics.com`·`googletagmanager.com` 요청이 0건이다. 동의 뒤 `plan_calculated` 가 한 번 나간다. |

PR 본문에 옮길 미리보기 확인 항목(V5)은 다음과 같다.

- 동의 전: Network 에서 `google-analytics.com`·`googletagmanager.com` 이 0건이다.
- 거절 뒤(배너 「거절」 후 새로고침 포함): 두 도메인이 0건이고 배너가 다시 안 뜬다.
- 동의 뒤: `plan_calculated` 가 한 번 나가고 매개변수는 `region_code`·`school_level`·`leave_days`·`max_streak_days` 뿐이다.
- 360px 너비에서 배너가 가로 스크롤을 만들지 않는다(`document.documentElement.scrollWidth` 가 360 이하).
- 학교 코드·학교 이름·이메일이 Network 요청에 없다(TC-033 의 실기기 판).

V1·V2 를 수동으로 적지 않았다. 기계로 받는 인수 테스트가 이미 있다. V5 의 `device` 는 TC-031·032·103 이 `device_manual` 로 정의돼 있다. 실제 Google 요청 유무는 VM 에 닿지 않는다. 재배정 표 범주(화면 전이·스낵바·스크롤·provider 무효화·디버그 카운터·release 로그)가 아니다.

## 5. 리스크·트레이드오프

- 리스크: 동의 전에 gtag.js 가 새는 경로가 생기면 NFR-toy-venture-go-03 과 동의 정책을 어긴다.
  - 대응: `index.html` 에 Google 도메인을 쓰지 않는다. `load` 는 `shouldSendAnalytics` 가 true 인 이벤트에서만 부른다. batch 1 시험이 거절·미결정에서 transport 호출 0 을 단언한다. batch 3 시험이 `<script src>` 0건을 단언한다.
- 리스크: gtag 의 `arguments` 객체 요구를 어기면 이벤트가 조용히 안 나간다(배열 push).
  - 대응: A5 대로 `gtag(){dataLayer.push(arguments)}` 함수를 주입한다. VM 에서 못 보므로 V5 에서 `plan_calculated` 가 한 번 나가는지 사람이 본다.
- 리스크: 배너가 캔버스 아래 바닥 링크(TASK-9 의 「개인정보처리방침」 줄)를 가린다.
  - 대응: 한 번 고르면 배너가 닫힌다. 360px 에서 겹침과 가로 스크롤을 V5 에서 본다.
- 리스크: 배너 문구가 S6 확정 문구와 다르다.
  - 대응: 임시 문구임을 판정 요약에 올렸다. 교체는 index.html 문구 한 곳이다.
- 리스크: 동의 전에 버린 이벤트(예: 첫 `school_select_view`)는 나중에 동의해도 안 나간다.
  - 대응: task 가 정한 규칙이라 그대로 둔다. 지표를 읽을 때 이 점을 감안한다.
- 공용 심볼 fan-in: `createGa4PlannerAnalytics` 와 `PlannerAnalytics` 는 시그니처와 인터페이스를 바꾸지 않는다. `lib` 에서 `createGa4PlannerAnalytics` 를 부르는 곳은 `main_holiday_planner.dart` 30행 한 곳이다(단일 파일 Grep 으로 확인). 새로 export 되는 `shouldSendAnalytics` 와 `ConsentGatedAnalytics` 는 신규 심볼이라 기존 caller 가 없다. graphify skip 사유: worktree 에서 graphify MCP 가 hook 에 막혀 호출하지 못했다. 변경이 신규 파일과 웹 전용 구현체 내부로 한정된다.
- 후보 단일성: 영향 후보가 둘로 갈린 곳이 없다. 웹 구현체는 조건부 export 의 `dart.library.js_interop` 쪽 한 파일뿐이다.

verification_commands:

- `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` (게이트·테스트 한 줄. 인수 테스트는 `--exclude-tags acceptance` 로 빠진다)
- V1·V2(CIC-0005): `flutter test --tags acceptance test/acceptance/toy_venture_go/analytics_events_test.dart test/acceptance/toy_venture_go/privacy_log_test.dart`
- V4: `SITE_BASE_URL=https://example.test GA4_MEASUREMENT_ID=G-TEST sh tool/build_holiday_planner_web.sh`

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · unit test/holiday_planner/analytics/analytics_consent_test.dart (게이트 한 줄 green, tests_run=235) | skip: worktree 에서 graphify MCP 가 hook 에 막혀 호출하지 못했다. 신규 파일 두 개뿐이고 기존 심볼 변경이 없다(신규 export `shouldSendAnalytics`·`Ga4Transport`·`ConsentGatedAnalytics`) | `shouldSendAnalytics` 본문을 `consent != 'denied'` 로 망가뜨리자 `GATE_VERIFY_RESULT=red`, 새 테스트 4건 실패(판별자: 래퍼 출력의 `Failing tests:` 아래 analytics_consent_test.dart 줄 4건). Edit 로 원복한 뒤 `GATE_VERIFY_RESULT=green` 다시 확인(tree 해시가 첫 green 과 같다) | 테스트: test/holiday_planner/analytics/analytics_consent_test.dart ← V3 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 8·화면 동작 0<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget analytics_events_test.dart (CIC-0005 명령 green)<br>V2 충족 · integration privacy_log_test.dart (같은 명령, 3건 모두 green)<br>V5 대기 — device (코드만, 동의 전 요청 0건·동의 뒤 plan_calculated 한 번은 S5 미리보기에서 확인)<br>웹 빌드(`tool/build_holiday_planner_web.sh`)는 실행 권한 거부로 미실행. 메인이 그 스크립트의 컴파일 단계 `flutter build web --release -t lib/main_holiday_planner.dart --dart-define=GA4_MEASUREMENT_ID=G-TEST` 를 직접 돌려 `✓ Built build/web` 을 확인했다(wasm dry run 통과) | skip: worktree 에서 graphify MCP 가 막혀 호출하지 못했다. `createGa4PlannerAnalytics` 시그니처 그대로, 변경은 웹 구현체 내부로 한정(caller 는 main_holiday_planner.dart 한 곳) | 안 돌림: 웹 전용 파일이라 VM 테스트가 닿지 않는다 | 새 테스트 없음(웹 전용, V5 device). 인수 테스트 TC-024·025·033 3건 green, 게이트 한 줄 green(tests_run=235)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V4 충족 · static 대용: unit test/seo/analytics_banner_test.dart 가 치환한 원본 index.html 에서 googletagmanager.com script src 0건·문자열 0건과 seoFindingCodes 0건을 단언(게이트 한 줄 green, tests_run=239). 빌드 스크립트(환경변수 접두)는 시도하지 않았다. 컴파일 단계는 메인이 따로 확인한다<br>V4 보조 행(unit) 충족 · 같은 파일의 배너 id·analytics_consent·granted·denied·/privacy·hidden 초기값 단언<br>V5 대기 — device (360px 가로 스크롤 없음·거절 뒤 배너 재표시 없음은 S5 에서 사람이 본다) | skip: worktree 에서 graphify MCP 호출 대상이 아니다. 정적 HTML 과 신규 테스트만 바꿨고 export 된 심볼 변경이 없다 | index.html 에 `<script src="https://www.googletagmanager.com/gtag/js?id=X">` 한 줄을 넣자 `GATE_VERIFY_RESULT=red`, 실패 1건(판별자: `Failing tests:` 아래 analytics_banner_test.dart '랜딩 HTML 에는 googletagmanager.com 을 부르는 script 가 하나도 없다'). Edit 로 원복한 뒤 `GATE_VERIFY_RESULT=green`, tree 해시가 첫 green 과 같다(cbe80a02) | 테스트: test/seo/analytics_banner_test.dart ← V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 배너 문구 확정과 `/privacy` 페이지는 S6 몫이다. 상류에서 배너 화면 명세를 더하기로 하면(ADR-0004 N절 선택지 (나)) CR 로 이 task 를 다시 나눈다(task N절).
- 착수 지점: 848adca
