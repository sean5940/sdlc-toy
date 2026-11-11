<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-7
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 알림 이용권 안내 시트와 이메일 사전 등록 (UX-toy-venture-go-03)

## 판정 요약

- 만드는 것: `lib/holiday_planner/ui/alert_sheet.dart` 의 빈 스텁(`SizedBox`)을 채운다. 가격 안내, 결제로 가지 않는 구매 버튼, 동의를 받는 이메일 사전 등록(기다림·실패·끊김 포함)을 그린다. Key 13개와 `Semantics(identifier:)` 를 단다. 이벤트 3종(`pricing_view`·`purchase_intent_click`·`alert_signup_submit`)을 보낸다. 360px 넘침은 검증 결과를 보고 필요한 곳만 고친다.
- 지금 판정할 것: 아래 가정 A3~A7(원문에 없어 관습으로 정한 동작)이 맞는지. task V·brief 와 다르게 가는 결정은 없다.
- 남은 위험: (1) 360 넘침 위치를 지금은 모른다. 구현 뒤 `layout_test` 가 가려내므로 batch 3 이 조건부다. (2) 모달 바텀시트의 키보드 가림은 위젯 시험으로 못 닿는다. 시트를 스크롤로 만들어 대비하나 실기기 확인은 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 시트 컨테이너는 이미 `PlanResultPage._openPricing` 이 쓰는 `showModalBottomSheet(isScrollControlled: true)` 를 그대로 둔다. 근거는 UXDR-0002 결정 2의 "같은 주소에서 시트가 올라온다" 다. 배제한 대안은 둘이다. 새 라우트는 주소(경로 보고)를 바꿔 TC-021 의 "주소가 바뀌지 않는다" 를 깨뜨린다. 화면 안 요소(결과 화면에 접어 두는 칸)는 시트라는 명세와 맞지 않는다. 시안 헤더의 X 모양은 근거로 쓰지 않았다. `PlanResultPage` 는 건드리지 않는다.
- A2: `AlertSheet(api, analytics)` 생성자 서명은 그대로 둔다(TASK-6 이 이미 연결). `core/validation.dart` 의 `validateSignup`(동의 검사가 이메일 꼴 검사보다 먼저) 과 `PlannerApi.preregister`, `planner_analytics.dart` 의 이벤트 이름 상수를 그대로 쓴다. 새 서버·API 변경은 없다.
- A3(관습 선택): `pricing_view` 는 시트 `State.initState` 에서 한 번 보낸다. 시트가 열릴 때마다 한 번이다. 이벤트 매개변수는 비운다(TC-025 가 빈 매개변수를 단언).
- A4(관습 선택): `purchase_intent_click` 은 구매 버튼을 누를 때마다 보낸다. 브리프에 횟수 제한이 없어 막지 않는다. TC-025 는 한 번만 누른다.
- A5(관습 선택): 등록 실패(끊김·서버 오류) 뒤 「다시 시도」 는 같은 이메일·동의로 `preregister` 를 다시 부른다. 성공할 때만 `alert_signup_submit` 을 한 번 보낸다. 요청 중에 시트가 닫혀도 성공하면 이벤트는 보낸다(이미 등록됐으므로). 화면 갱신(`setState`)만 `mounted` 로 막는다.
- A6(관습 선택): 이메일은 앞뒤 공백을 `trim` 한 값으로 검증하고 보낸다. `validateSignup` 은 건드리지 않는다. 오류 문구는 다음 제출 때 지우고 이메일·동의를 고치면 해당 오류를 바로 지운다. 동의 오류와 이메일 오류는 한 번에 하나만 뜬다(동의 우선).
- A7(관습 선택): 구매 뒤 결제 미운영 안내는 시트를 닫을 때까지 남는다(되돌리는 동작 없음). 구매 버튼은 안내를 보인 뒤에도 눌려서 다시 초점을 이메일 칸으로 보낸다.
- A8: 학교·연차 정보는 사전 등록에 보내지 않는다(`preregister` 는 이메일·동의 둘만 받는다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/ui/alert_sheet.dart` | 수정 | 빈 스텁을 시트 본문으로 채운다. 가격·구매·이메일·동의·등록 상태 | read |
| `lib/holiday_planner/ui/plan_result_page.dart` | 조건부 수정 | `_openPricing` 은 그대로 둔다. 360 폭에서 넘칠 때만 배치를 고친다(batch 3) | read |
| `lib/holiday_planner/ui/planner_home_page.dart` | 조건부 수정 | 360 폭에서 넘칠 때만 배치를 고친다(예: `_failureRow` 의 Row). batch 3 | read |
| `lib/holiday_planner/ui/report_dialog.dart` | 조건부 수정 | 360 폭에서 넘칠 때만 배치를 고친다. batch 3 | read |

읽기만 하는 파일: `lib/holiday_planner/ui/ux_keys.dart`(03번 Key 13개가 이미 정의돼 있다. 새로 만들지 않는다), `lib/holiday_planner/core/validation.dart`, `lib/holiday_planner/api/planner_api.dart`, `lib/holiday_planner/analytics/planner_analytics.dart`.

**손대지 말 것**: 결과 화면의 주소(경로 보고). 시트를 열고 구매를 눌러도 `routeInformationUpdated` 가 바뀌면 안 된다. 따라서 `Navigator.push` 로 라우트를 더하지 않고 `HolidayPlannerApp` 의 라우터 설정도 건드리지 않는다. `core/validation.dart`·`api/planner_api.dart`·`analytics/*` 는 수정하지 않는다. 기존 acceptance 시험(`alert_sheet_test`·`request_state_test`·`analytics_events_test`·`layout_test`)과 `harness.dart`·`fakes.dart` 는 이미 이 task 의 기대를 담고 있어 고치지 않는다.

### 기존 인수 시험이 기대하는 것(시험 파일 확인 결과)

- 위치와 태그: `test/acceptance/toy_venture_go/` 아래 `@Tags(['acceptance'])`.
- `alert_sheet_test.dart`(TC-020·021·022·023), `request_state_test.dart`(TC-027 (다)·TC-029 (나)), `analytics_events_test.dart`(TC-025), `layout_test.dart`(TC-038).
- 글자 위치 단언: `price_text` 안에 「학년도 알림 이용권 3,900원」, `price_scope` 안에 「고른 학교 한 곳」·「이메일로 알림」 이 들어간다(`textContainingIn`). `no_payment_notice` 안에 「아직 결제를 받지 않아요」, `signup_done` 안에 「등록됐어요」(정확 일치), `consent_error`·`email_error` 안에 정확한 문구가 들어간다.
- `email_input` Key 는 `TextField` 자체에 달려야 한다(`tester.widget<TextField>` 와 `EditableText` 자손 탐색). 그 `focusNode` 는 null 이 아니며 구매 뒤 `hasFocus` 가 true 여야 한다.
- `signup_button` 은 `ButtonStyleButton`(FilledButton)이다. 요청 중 `onPressed == null` 이고 버튼 안에 `CircularProgressIndicator` 와 「등록하는 중」 이 있다. 요청 중 다시 눌러도 `preregister` 호출은 1회다.
- `consent_checkbox` 는 탭하면 토글되는 위젯 하나(`CheckboxListTile` 에 Key)다.
- `request_error` 안에 「연결이 끊겼어요」(`textContainingIn`), `retry_button` 하나가 있고 실패 뒤 이메일 칸 글자가 남는다.
- `sheet_close_button` 은 탭하면 시트가 닫혀 뒤 화면의 신고 링크를 누를 수 있어야 한다(TC-038).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시트 뼈대: 가격 안내·구매 버튼·결제 미운영 안내·초점·`pricing_view`/`purchase_intent_click` | `lib/holiday_planner/ui/alert_sheet.dart` | `alert_sheet_test.dart` TC-020·021. `analytics_events_test.dart` 는 마지막 이벤트 전까지의 순서. 새 테스트 파일은 없다(화면 동작 판정을 이미 기존 시험이 받는다) |
| 2 | 이메일 사전 등록: 이메일·동의 칸, 검증 오류, 요청 중·완료·실패·끊김, `alert_signup_submit` | `lib/holiday_planner/ui/alert_sheet.dart` | `alert_sheet_test.dart` TC-022·023, `request_state_test.dart` TC-027·029, `analytics_events_test.dart` TC-025 전체 |
| 3 | 360 폭 점검과 필요한 배치만 고침(조건부) | `lib/holiday_planner/ui/alert_sheet.dart`, `lib/holiday_planner/ui/plan_result_page.dart`, `lib/holiday_planner/ui/planner_home_page.dart`, `lib/holiday_planner/ui/report_dialog.dart` | `layout_test.dart` TC-038. 넘치지 않으면 파일을 고치지 않으므로 commit 이 없다. 이어 `flutter analyze` |

batch 1 에서 이미 화면에 보이는 시트(가격·구매)가 나온다. batch 2 에서 같은 시트의 아래 영역이 붙는다. 한 파일이 200줄을 넘기면 폼 영역을 같은 파일 안의 private 위젯으로 나누고 새 파일은 만들지 않는다.

### 디자인·UI 명세 (brief 5.3 대조)

시트 상단부터 아래 순서로 쌓는다. 시트는 `SingleChildScrollView` 안에 두고 하단 패딩에 `MediaQuery.viewInsetsOf(context).bottom` 을 더해 키보드에 가리지 않게 한다. 폭은 가용 폭을 쓴다. 가로 `Row` 안의 글자는 `Expanded`/`Flexible` 로 감싼다. 아래 표 밖의 장식(색·아이콘 크기·간격 수치)은 brief 에 없어 추측으로 채우지 않고 Material 기본값을 쓴다.

| 순서 | 요소 | 문구(brief 5.3 원문) | Key | 상태·동작 |
|---|---|---|---|---|
| 1 | 닫기 버튼 | (아이콘 버튼. 문구 없음) | `toyVentureGo03SheetCloseButton` | `Navigator.pop`. 시트를 닫는다 |
| 2 | 이용권 이름·가격 | 「학년도 알림 이용권 3,900원」 | `toyVentureGo03PriceText` | 늘 보임 |
| 3 | 이용 범위 | 「고른 학교 한 곳 · 이번 학년도 끝까지 학사일정이 바뀌면 이메일로 알림」 | `toyVentureGo03PriceScope` | 늘 보임 |
| 4 | 구매 버튼 | 「구매하기」 | `toyVentureGo03PurchaseButton` | 누르면 `purchase_intent_click` 발송, 안내를 보이고 초점을 이메일 칸으로 보낸다. 주소·요청 없음 |
| 5 | 결제 미운영 안내 | 「아직 결제를 받지 않아요. 이메일을 남기면 알림을 시작할 때 먼저 알려 드려요」 | `toyVentureGo03NoPaymentNotice` | 구매 버튼 바로 아래. 구매를 누른 뒤에만 보임 |
| 6 | 이메일 칸 | (입력 칸. 이메일 키보드) | `toyVentureGo03EmailInput` | `TextField` 에 직접 Key 와 `FocusNode` 소유. 완료 뒤에는 이 영역이 「등록됐어요」 로 바뀜 |
| 7 | 이메일 오류 | 「이메일 주소를 확인해 주세요」 | `toyVentureGo03EmailError` | 이메일 칸 아래. 꼴이 틀리고 동의가 있을 때만 |
| 8 | 동의 칸 | 「개인정보 수집·이용에 동의해요」 | `toyVentureGo03ConsentCheckbox` | `CheckboxListTile` 에 Key |
| 9 | 동의 오류 | 「개인정보 수집·이용에 동의해 주세요」 | `toyVentureGo03ConsentError` | 동의 칸 아래. 동의가 비었을 때만 |
| 10 | 등록 버튼 | 「사전 등록하기」 / 요청 중 「등록하는 중」(진행 표시 포함) | `toyVentureGo03SignupButton` | `FilledButton`. 요청 중 `onPressed == null`. 입력값은 그대로 |
| 11 | 등록 완료 | 「등록됐어요」 | `toyVentureGo03SignupDone` | 입력 칸 자리를 대신함. 이 상태에서는 이메일·동의·등록 버튼이 사라짐 |
| 12 | 실패·끊김 안내 | 서버 오류 「잠시 후 다시 시도해 주세요」 / 끊김 「연결이 끊겼어요」 | `toyVentureGo03RequestError` | 등록 버튼 자리에 나옴. 이메일·동의는 남음 |
| 13 | 다시 시도 | 「다시 시도」 | `toyVentureGo03RetryButton` | 12 옆에 나옴. 같은 입력으로 `preregister` 재호출 |

- 13개 Key 모두 요소를 `Semantics(identifier: uxKeyValue(key), container: true, child: ...)` 로 감싼다(기존 `report_dialog.dart` 의 `_ux` 와 같은 모양). `Key` 는 위젯 쪽에 식별자는 Semantics 쪽에 둔다.
- 상태 도식: `idle`(입력 중) -> `submitting`(검증 통과 뒤 요청 중) -> `done` 또는 `failed(PlannerApiException)`. `failed` 에서 「다시 시도」 는 `submitting` 으로 돌아간다. empty 상태는 명세상 `na` 라 만들지 않는다.
- 요청 중 기다림 표시와 실패 문구 매핑(`PlannerOffline` -> 「연결이 끊겼어요」, 그 밖 -> 「잠시 후 다시 시도해 주세요」)은 `planner_home_page.dart` 의 `_busyLabel`·`_failureRow` 와 같은 패턴을 따른다. 공용으로 빼지 않고 시트 안에 같은 모양으로 둔다(홈 페이지 수정 최소화).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | `alert_sheet_test` TC-020: 결과 화면 가격 보기 탭 -> 가격·범위 문구가 보이고 구매·이메일·동의·등록 Key 가 하나씩 있음. TC-021: 구매 탭 -> 경로 보고가 없거나 `'/'`, API 호출 수 불변, `PlanResultPage`·`AlertSheet` 유지, 결제 미운영 안내, 이메일 `TextField.focusNode?.hasFocus == true` | V1: TC-toy-venture-go-020·021(widget 층)이 green 이다. 가격 안내 문구, 구매 버튼, 이메일·동의 칸, 등록 버튼이 보인다. 구매 탭 뒤 `routeInformationUpdated` 보고가 없거나 `'/'` 다. 결제 미운영 안내가 보이고 이메일 칸 `focusNode!.hasFocus` 가 true 다. |
| V2 | 2 | widget | TC-022: 동의와 올바른 이메일 -> `preregisterCalls` 1건(이메일·consent true)과 「등록됐어요」. TC-023: 동의 없음 -> 동의 오류 문구. 이메일 꼴 틀림 -> 이메일 오류 문구. 두 경우 `preregisterCalls` 가 비고 `alert_signup_submit` 이 없음. `validateSignup` 판정 순서 3건은 같은 파일이 이미 단언 | V2: TC-toy-venture-go-022·023(widget 층)이 green 이다. 동의와 올바른 이메일이면 `preregister` 1회 뒤 「등록됐어요」 가 보인다. 동의 누락이나 꼴 틀림이면 `preregister` 0회이고 각 오류 문구가 보인다. `alert_signup_submit` 은 없다. |
| V3 | 2 | widget | `request_state_test` TC-027 (다): 지연 2초 중 1초 시점에 등록 버튼 `onPressed == null`, 버튼 안 `CircularProgressIndicator`, 「등록하는 중」. 다시 눌러도 `preregisterCalls` 1회. TC-029 (나): `preregisterError = PlannerOffline` -> `request_error` 에 「연결이 끊겼어요」, `retry_button` 하나, 이메일 칸 글자 유지, `alert_signup_submit` 없음 | V3: TC-toy-venture-go-027·029 의 사전 등록 부분(widget 층)이 green 이다. 요청 중 등록 버튼이 `onPressed == null` 이고 진행 표시와 「등록하는 중」 이 보인다. 끊기면 「연결이 끊겼어요」·다시 시도 버튼이 보이고 이메일이 남는다. |
| V4 | 1, 2 | widget | `analytics_events_test` TC-025: `driveSixEventFlow` 뒤 `plan_calculated` 를 뺀 이름 순서가 `school_select_view`, `schedule_report_click`, `pricing_view`, `purchase_intent_click`, `alert_signup_submit` 이고 모든 매개변수가 비어 있음. batch 1 이 앞 네 이름을 만들고 batch 2 가 마지막 이벤트로 완성 | V4: TC-toy-venture-go-025(widget 층, EVT-toy-venture-go-01·03·04·05·06)의 화면 흐름이 green 이다. `plan_calculated` 를 뺀 이벤트 이름이 정확히 다음 순서다: `school_select_view`, `schedule_report_click`, `pricing_view`, `purchase_intent_click`, `alert_signup_submit`. |
| V5 | 3 | widget | `layout_test` TC-038: 360x800 에서 검색 결과, 결과 화면, 시트를 연 상태, 신고 대화 상자 순으로 각 상태 뒤 `takeException()` null. 상태에 닿는 단언(`school_result_list`·`break_range`·`price_text`·`reason_other`)이 함께 있음 | V5: TC-toy-venture-go-038(widget 층, NFR-toy-venture-go-02)이 green 이다. 360×800 에서 다음 네 상태 뒤 `tester.takeException()` 이 null 이다. 검색 결과 / 결과 화면 / 시트를 연 상태 / 신고 대화 상자 |
| V6 | 3 | static | `flutter analyze` 오류·경고 0건. 게이트 래퍼가 돌린다 | V6: `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층). |

실행은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 한 가지로만 한다. 테스트 러너·analyze 를 직접 부르지 않는다.

## 5. 리스크·트레이드오프

- 리스크: 360 폭 넘침의 원인 위치를 미리 못 박지 못했다. 시트의 이용 범위 긴 문구, 동의 칸 문구, 실패 안내 Row(글자와 다시 시도 버튼)가 후보다. 기존 `_failureRow`·`_correctionRow` 의 `Expanded` 없는 글자도 후보다.
  - 대응: 시트는 처음부터 `Expanded`/줄바꿈을 쓴다. 실패 안내는 `Wrap` 으로 짠다. 그 밖은 `layout_test` 결과로 batch 3 에서 고친다. 고치는 범위는 task 2번 범위가 허용한 세 파일의 배치로 한정한다.
- 리스크: 요청 중 시트를 닫으면 `setState` 가 닫힌 위젯에 가는 문제.
  - 대응: await 뒤 `mounted` 확인(A5). `FocusNode`·`TextEditingController` 는 `dispose` 한다.
- 리스크: 초점 이동이 키보드·접근성 포커스와 부딪힐 수 있다. 위젯 시험은 `hasFocus` 만 잡는다.
  - 대응: `requestFocus` 는 구매 버튼 핸들러에서 `setState` 와 함께 한 번만 부른다. 실기기 확인은 범위 밖이라 남은 위험에 올렸다.
- 리스크: 동의 문구와 개인정보처리방침 본문은 S6 소관이다. 이 task 는 「개인정보 수집·이용에 동의해요」 칸만 두고 본문 링크는 만들지 않는다.
- fan-in: `AlertSheet` 는 `plan_result_page.dart` 한 곳에서만 만든다(Read 로 확인). 서명을 바꾸지 않으므로 호환성 문제는 없다. graphify skip 사유: worktree 에서 graphify MCP 가 막혀 있다. 변경은 서명 불변의 내부 구현이다. 조건부 수정 파일 세 곳은 private 위젯 배치만 바꾼다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 추정 · widget alert_sheet_test TC-020·021 (gate_verify 래퍼는 acceptance 태그를 안 돌려 미실행, 시험 파일의 Key·문구·초점 기대를 읽고 대조) / V4 앞 네 이벤트까지 코드 반영, 실행 미확인 | skip: 서명 불변의 내부 구현(AlertSheet 생성자 그대로), worktree 에서 graphify 막힘 | 안 돌림 — 인수 시험을 래퍼가 실행하지 않음 | 테스트: 미작성 — 새 파일 없음, 화면 동작 판정은 기존 acceptance 시험이 받음<br>테스트 이름: 새 제목 0개<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · widget alert_sheet_test TC-022·023 green / V3 충족 · widget request_state_test TC-027(다)·029(나) green (TC-028 포함 3건 green) / V4 충족 · widget analytics_events_test TC-025 green (024 포함 2건). 게이트 래퍼 green(tests_run=217), 인수 시험은 파일별 `flutter test` 로 따로 돌림 | skip: 서명 불변의 내부 구현(AlertSheet 생성자 그대로), worktree 에서 graphify 막힘 | 안 돌림 — 기존 인수 시험이 기대를 이미 담고 있어 구현 전 실패 상태는 따로 만들지 않음 | 테스트: 미작성 — 새 파일 없음, 화면 동작 판정은 기존 acceptance 시험이 받음<br>테스트 이름: 새 제목 0개<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V5 충족 · widget layout_test TC-038 green(배치 수정 없이 통과해 조건부 수정 파일 셋은 손대지 않음) / V6 충족 · static 게이트 래퍼의 flutter analyze green(sha=c9e3903). 회귀 확인으로 test/acceptance/toy_venture_go 전체 36건 green | skip: 코드 변경 없음 | 안 돌림 — 코드 변경 없음 | 테스트: 미작성 — 새 파일 없음, 판정은 기존 acceptance 시험 layout_test 가 받음<br>테스트 이름: 새 제목 0개<br>케이스 판단: 새 케이스 0개<br>주석 문체: 해당 없음 |

## N. Notes

- 시트 요소 중 brief 5.3 에 문구가 없는 것은 닫기 버튼(아이콘만)과 이메일 칸의 힌트·라벨 문구다. 추측으로 채우지 않고 라벨은 두지 않는다. 접근성 라벨이 필요하면 후속 UX 결정으로 미룬다.
