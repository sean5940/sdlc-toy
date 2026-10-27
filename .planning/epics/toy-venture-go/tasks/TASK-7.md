<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: toy-venture-go
task-id: TASK-7
deps: [TASK-0m, TASK-6]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-010, REQ-toy-venture-go-011, REQ-toy-venture-go-012, REQ-toy-venture-go-015, NFR-toy-venture-go-02, UX-toy-venture-go-03]
tested-by: [TC-toy-venture-go-020, TC-toy-venture-go-021, TC-toy-venture-go-022, TC-toy-venture-go-023, TC-toy-venture-go-025, TC-toy-venture-go-027, TC-toy-venture-go-029, TC-toy-venture-go-038]
decided-by: [ADR-0004, UXDR-0002]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-7: 알림 이용권 안내 시트와 이메일 사전 등록 (UX-toy-venture-go-03)

## 1. 목적

결과 화면 아래 「가격 보기」 로 열리는 시트를 구현한다. 시트는 다음 셋을 보인다.

- 유료 알림 가격 안내
- 결제로 가지 않는 구매 버튼
- 동의를 받는 이메일 사전 등록

이 task 의 대응:

- 연결되는 brief 능력:
  - REQ-toy-venture-go-010(가격 안내)
  - REQ-toy-venture-go-011(구매 버튼)
  - REQ-toy-venture-go-012(사전 등록)
  - REQ-toy-venture-go-015(기다림·실패·끊김)
  - NFR-toy-venture-go-02(360px)
- 끝나면: 수익 의향 지표(가격 보기·구매 클릭·사전 등록)를 화면에서 모두 만들 수 있다

## 2. 범위

- 영향 모듈(추정): `lib/holiday_planner/ui/alert_sheet.dart`. 360px 넘침을 고칠 때는 `planner_home_page.dart`·`plan_result_page.dart`·`report_dialog.dart` 의 배치만 손댄다.
- 문구: brief 5.3절 문구 표를 따른다.
  - 「학년도 알림 이용권 3,900원」
  - 「고른 학교 한 곳 · 이번 학년도 끝까지 학사일정이 바뀌면 이메일로 알림」
  - 「구매하기」
  - 「아직 결제를 받지 않아요. 이메일을 남기면 알림을 시작할 때 먼저 알려 드려요」
  - 「개인정보 수집·이용에 동의해요」·「개인정보 수집·이용에 동의해 주세요」
  - 「이메일 주소를 확인해 주세요」
  - 「사전 등록하기」·「등록하는 중」·「등록됐어요」
- 이벤트:
  - 열릴 때 `pricing_view` 를 보낸다.
  - 구매 버튼은 `purchase_intent_click` 을 보낸다.
  - 등록이 성공하면 `alert_signup_submit` 을 한 번 보낸다.
- Key 13개를 달고 `Semantics(identifier:)` 도 함께 단다.
- 명시적 제외(non-goals):
  - 실제 결제와 알림 발송(PRD 5절)
  - 동의 문구와 개인정보처리방침 본문(S6)
- 건드리면 회귀 나는 것: 결과 화면의 주소. 시트가 열리고 구매를 눌러도 경로 보고가 바뀌지 않는다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-6(결과 화면의 「가격 보기」 와 `api` 전달 길)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: TC-toy-venture-go-020·021(widget 층)이 green 이다.
  - 가격 안내 문구, 구매 버튼, 이메일·동의 칸, 등록 버튼이 보인다.
  - 구매 탭 뒤 `routeInformationUpdated` 보고가 없거나 `'/'` 다.
  - 결제 미운영 안내가 보이고 이메일 칸 `focusNode!.hasFocus` 가 true 다.
- [ ] V2: TC-toy-venture-go-022·023(widget 층)이 green 이다.
  - 동의와 올바른 이메일이면 `preregister` 1회 뒤 「등록됐어요」 가 보인다.
  - 동의 누락이나 꼴 틀림이면 `preregister` 0회이고 각 오류 문구가 보인다. `alert_signup_submit` 은 없다.
- [ ] V3: TC-toy-venture-go-027·029 의 사전 등록 부분(widget 층)이 green 이다.
  - 요청 중 등록 버튼이 `onPressed == null` 이고 진행 표시와 「등록하는 중」 이 보인다.
  - 끊기면 「연결이 끊겼어요」·다시 시도 버튼이 보이고 이메일이 남는다.
- [ ] V4: TC-toy-venture-go-025(widget 층, EVT-toy-venture-go-01·03·04·05·06)의 화면 흐름이 green 이다. `plan_calculated` 를 뺀 이벤트 이름이 정확히 다음 순서다: `school_select_view`, `schedule_report_click`, `pricing_view`, `purchase_intent_click`, `alert_signup_submit`.
- [ ] V5: TC-toy-venture-go-038(widget 층, NFR-toy-venture-go-02)이 green 이다. 360×800 에서 다음 네 상태 뒤 `tester.takeException()` 이 null 이다.
  - 검색 결과
  - 결과 화면
  - 시트를 연 상태
  - 신고 대화 상자
- [ ] V6: `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층).

## N. Notes

_N/A_
