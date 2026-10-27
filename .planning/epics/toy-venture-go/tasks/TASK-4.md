<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: toy-venture-go
task-id: TASK-4
deps: [TASK-0m, TASK-3]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-002, REQ-toy-venture-go-014, REQ-toy-venture-go-015]
tested-by: [TC-toy-venture-go-026, TC-toy-venture-go-037]
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-4: 브라우저 쪽 API 클라이언트·저장소·분석 인터페이스

## 1. 목적

화면이 쓰는 세 경계를 구현한다.

- 서버를 부르는 `HttpPlannerApi`(오류를 두 예외로 나눈다)
- 학교와 보정을 브라우저 저장소에 두는 `PlannerStore`
- 분석 이벤트 이름 상수와 no-op 구현

이 task 의 대응:

- 연결되는 brief 능력:
  - REQ-toy-venture-go-002(고른 학교를 브라우저 저장소에만)
  - REQ-toy-venture-go-014(브라우저는 자기 서버 `/api/` 만 부른다)
  - REQ-toy-venture-go-015(실패와 끊김의 구분)
- 끝나면: 화면 task 가 가짜 대신 진짜 구현을 진입점에 넣을 수 있다

## 2. 범위

- 영향 모듈(추정):
  - `lib/holiday_planner/api/planner_api.dart`
  - `lib/holiday_planner/storage/planner_store.dart`
  - `lib/holiday_planner/analytics/planner_analytics.dart`
- 규칙(`context/TASK-0a.md` 1절 부연 6·7·11):
  - 모든 요청은 `baseUri` 아래 `/api/...` 로 가는 POST 다. 학교 코드·검색어·이메일은 본문에만 싣는다.
  - `http.ClientException` 등 전송 실패는 `PlannerOffline` 이다.
  - 2xx 가 아닌 응답과 읽을 수 없는 본문은 `PlannerServerError(statusCode)` 다.
  - `lookupSchool` 은 404 면 null 이다.
  - `SharedPreferencesPlannerStore` 는 학교 하나와 학교 코드별 `ClosureOverrides` 를 JSON 으로 둔다.
- 명시적 제외(non-goals): GA4 웹 어댑터(TASK-10), 화면(TASK-5~7).
- 건드리면 회귀 나는 것: TASK-1 의 `School.toJson`·`PlannerCalendar.fromJson` 꼴. 서버(TASK-3)와 같은 JSON 을 쓴다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-3. TC-026·037 의 서버 단언이 TASK-3 에 있어 그 뒤에 둔다.
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: TC-toy-venture-go-026(integration 층)이 green 이다.
  - `HttpPlannerApi` 네 메서드의 요청 넷이 모두 `host == 'example.test'` 이고 `path` 가 `/api/` 로 시작한다.
  - 외부 API 호스트로 간 요청이 0건이다.
- [ ] V2: TC-toy-venture-go-037(integration 층)이 green 이다.
  - `ClientException` 은 `PlannerOffline` 이 된다.
  - 502 는 `statusCode == 502` 인 `PlannerServerError` 가 된다.
  - JSON 이 아닌 200 본문은 `PlannerServerError` 가 된다.
  - 다른 예외 종류가 나오지 않는다.
- [ ] V3: 단위 시험(`flutter test --exclude-tags acceptance ...`, unit 층)이 green 이다.
  - `SharedPreferences.setMockInitialValues({})` 위에서 `SharedPreferencesPlannerStore` 의 학교 저장·불러오기가 왕복한다.
  - 학교별 보정 저장·불러오기도 왕복한다. 없는 학교의 보정은 빈 값이다.
  - `InMemoryPlannerStore` 가 같은 동작을 한다.
- [ ] V4: 요청 URL 의 경로·쿼리에 학교 코드·검색어·이메일이 들어가지 않는다(V1 의 `MockClient` 기록으로 본다, integration 층). `flutter analyze` 가 오류·경고 0건이다(CIC-0001).

## N. Notes

_N/A_
