<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: toy-venture-go
task-id: TASK-5
deps: [TASK-0m, TASK-4]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-001, REQ-toy-venture-go-002, REQ-toy-venture-go-003, REQ-toy-venture-go-015, UX-toy-venture-go-01]
tested-by: [TC-toy-venture-go-001, TC-toy-venture-go-002, TC-toy-venture-go-003, TC-toy-venture-go-004, TC-toy-venture-go-005, TC-toy-venture-go-019, TC-toy-venture-go-027, TC-toy-venture-go-028, TC-toy-venture-go-029]
decided-by: [ADR-0004, UXDR-0002]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-5: 앱 껍데기와 학교 검색·계산 화면 (UX-toy-venture-go-01)

## 1. 목적

계산기 첫 화면을 구현한다. 부모가 학교를 검색해 고르고 연차 일수를 넣어 계산을 요청한다. 진입점과 앱 껍데기도 함께 세운다.

- 연결되는 brief 능력:
  - REQ-toy-venture-go-001(검색)
  - REQ-toy-venture-go-002(고른 학교 저장)
  - REQ-toy-venture-go-003(연차 일수)
  - REQ-toy-venture-go-015(기다림·실패·끊김)
- 끝나면: 첫 화면에서 학교를 고르고 계산하면 결과 화면(`PlanResultPage`)이 push 된다. 색인 페이지에서 `/?school=<code>` 로 오면 그 학교가 골라져 있다.

## 2. 범위

- 영향 모듈(추정):
  - `lib/holiday_planner/ui/holiday_planner_app.dart`
  - `lib/holiday_planner/ui/planner_home_page.dart`
  - `lib/main_holiday_planner.dart`. `ensureSemantics`, `school` 쿼리 읽기, `history.replaceState('/')`, 진짜 구현 주입을 맡는다.
- 배치·문구: brief 5.1절 원문과 상태별 명세를 따른다.
  - 문구 표: 「검색」·「찾는 중」·「두 글자 이상 넣어 주세요」·「고르기」·「고른 학교」·「찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요」·「쓸 수 있는 연차 일수」·「일」·「0~25 사이 정수로 넣어 주세요」·「계산하기」·「계산하는 중」·「잠시 후 다시 시도해 주세요」·「연결이 끊겼어요」·「다시 시도」
  - 제목·설명: 「아이 학교와 연차로 함께 쉬는 날 찾기」·「학교 학사일정과 공휴일을 합쳐 가족이 가장 길게 쉬는 날을 찾아요.」
- 요소: 12개 Key 를 단다. `Semantics(identifier: uxKeyValue(key))` 도 함께 단다(ADR-0004 부연 10). `uxKeyValue` 의 실제 구현도 이 task 가 한다.
- 이벤트: 첫 프레임 뒤 `school_select_view` 를 한 번 보낸다.
- 명시적 제외(non-goals):
  - 결과 화면 본문(TASK-6)
  - GA4 웹 어댑터와 동의 배너(TASK-10)
  - 바닥 법적 링크(TASK-9)
- 건드리면 회귀 나는 것: 기존 `lib/main.dart` 진입점.

## 3. 의존성

- 선행 task: TASK-0m, TASK-4. TASK-4 는 클라이언트 구현이고, TC-002·019 의 서버 단언이 있는 TASK-3 을 함께 품는다.
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: TC-toy-venture-go-001·002·003·004(widget 층)가 green 이다. 아래를 본다.
  - 검색 목록 세 줄
  - 한 글자 검색 0회와 도움말
  - 0건 안내
  - 다시 들어올 때 배지가 남고 api 호출이 0회
- [ ] V2: TC-toy-venture-go-005(widget 층)의 범위 밖 세 값이 결과 화면을 열지 않는다. 그때 `fetchCalendar` 는 0회이고 도움말 색이 `colorScheme.error` 다. 0·25 로 결과 화면이 열리는 단언과 「학교·연차 바꾸기」 왕복은 TASK-6 뒤 green 이다(deferred).
- [ ] V3: TC-toy-venture-go-019(widget 층)가 green 이다. `initialSchoolCode: '7010001'` 로 띄우면 `lookupSchool` 1회, 배지, 연차 칸이 보이고 저장소에 그 학교가 있다.
- [ ] V4: TC-toy-venture-go-027·028·029 의 화면 단언(widget 층)이 green 이다. 다음 버튼과 상태를 본다.
  - 검색·계산 버튼: 요청 중 `onPressed == null` 이고 진행 표시와 「찾는 중」·「계산하는 중」 이 보인다.
  - 실패: 「잠시 후 다시 시도해 주세요」 와 입력이 남는다. 다시 시도하면 같은 인자로 호출한다.
  - 끊김: 「연결이 끊겼어요」 와 검색어가 남는다.
  - 사전 등록 부분은 TASK-7 뒤 green 이다(deferred).
- [ ] V5: `flutter build web -t lib/main_holiday_planner.dart` 가 성공한다. `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층).

## N. Notes

_N/A_
