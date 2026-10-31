<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r2-002, REQ-toy-venture-go-r2-010, REQ-toy-venture-go-r2-016, REQ-toy-venture-go-r2-018]
tested-by: [TC-toy-venture-go-r2-016, TC-toy-venture-go-r2-033]
decided-by: [ADR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 브라우저 API 클라이언트와 저장소

## 1. 목적

브라우저의 모든 요청을 `PlannerApi` 하나로, 모든 저장을 `PlannerStore` 하나로 모은다. 실패 분류(`PlannerOffline`·`PlannerServerError`)를 여기서 정해 화면은 예외 종류만 문구로 바꾼다.

- 연결되는 brief 능력: ADR-0005 2절 부연 8·11·12·13, REQ-toy-venture-go-r2-002(학교 저장)·010(사전 등록 경로)·016(실패 분류)·018(브라우저가 기존 서버를 부른다)
- 끝나면: `createHttpPlannerApi` 가 같은 출처 `/api/**` 를 부르고, `createLocalStoragePlannerStore`·`createMemoryPlannerStore` 가 학교와 동의 선택을 둔다

## 2. 범위

- 영향 파일(추정): `apps/holiday-planner-web/src/api/plannerApi.ts`, `src/storage/plannerStore.ts` 와 각 단위 시험.
- 규칙(`context/TASK-0a.md` 1절 부연 8·11·12·13, 2절):
  - 경로와 본문: `POST /api/schools/search {"query"}`, `POST /api/schools/lookup {"schoolCode"}`(404 → `null`), `POST /api/calendar {"school", "from"}`, `POST /api/preregistrations {"email", "consent": true}`, `POST /api/reports {"reason"}`(가정, INDEX N절 열린 점 4).
  - `isOnline()` 이 거짓이거나 `fetchImpl` 이 던지면 `PlannerOffline`. 2xx 가 아니거나 본문을 읽지 못하면 `PlannerServerError(status)`. `timeoutMs`(기본 10000) 초과는 `PlannerServerError(null)`. 그 밖의 예외를 밖으로 내지 않는다.
  - 학교 코드·검색어·이메일은 본문으로만 보내고 URL 쿼리에 싣지 않는다.
  - 저장 키는 `holiday_planner.school`·`analytics_consent` 둘뿐이다. 읽기 실패·꼴이 아닌 값은 `null`. 결과는 저장하지 않는다.
- 명시적 제외(non-goals): 화면, 분석 전송, 서버 코드(`lib/holiday_planner/server/` 는 고치지 않는다).
- 건드리면 회귀 나는 것: 서버 JSON 꼴(ADR-0004 `School.toJson`·`PlannerCalendar.toJson`). 키 이름을 바꾸지 않는다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`School`·`PlannerCalendar`·`schoolFromJson`·`calendarFromJson`)
- 외부 자원·결정: 신고 접수 경로(`POST /api/reports`)는 서버에 아직 없다(ADR-0005 N절). 이 task 는 가정대로 부른다.

## 4. 검증 기준

- [ ] V1: `plannerApi` 단위 시험(가짜 `fetchImpl`)이 다섯 메서드의 방법·경로·JSON 본문, lookup 404 → `null`, 오프라인·`TypeError` → `PlannerOffline`, 500·깨진 JSON → `PlannerServerError(500|null)`, 시간 초과 → `PlannerServerError(null)` 을 본다. `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008·로컬 게이트, unit 층)가 green 이다.
- [ ] V2: `plannerStore` 단위 시험이 저장·다시 읽기, 깨진 JSON 읽기 → `null`, 두 키 이름을 본다(unit 층).
- [ ] V3: 인수 테스트 TC-toy-venture-go-r2-016(사전 등록 HTTP 본문 키가 `email`·`consent` 뿐)과 TC-toy-venture-go-r2-033 (다)(두 HTTP api 가 `PlannerOffline` 으로 거절)의 HTTP 층 단언이 지난다(widget, CIC-0009). 같은 TC 의 화면 단언은 TASK-5·7 까지 red 로 남는다(deferred).
- [ ] V4: `typecheck`·`lint`(CIC-0006·0007, static 층)가 오류 0건이다. `grep -rn "fetch(" apps/holiday-planner-web/src --include='*.ts*'` 의 결과가 `src/api/` 와 `src/build/` 안에만 있다(브라우저 요청은 `PlannerApi` 로만).

## N. Notes

_N/A_
