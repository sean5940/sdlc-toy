<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r2-001, REQ-toy-venture-go-r2-003, REQ-toy-venture-go-r2-004, REQ-toy-venture-go-r2-006]
tested-by: [TC-toy-venture-go-r2-006, TC-toy-venture-go-r2-007, TC-toy-venture-go-r2-008, TC-toy-venture-go-r2-010, TC-toy-venture-go-r2-011]
decided-by: [ADR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 날짜·학교 값과 연휴 계산 규칙·입력 검사 (순수 TypeScript)

## 1. 목적

결과 화면(브라우저)과 학교별 안내 페이지(빌드)가 함께 쓰는 계산 규칙을 `src/core/` 하나에 둔다. 화면 없이 AC 의 날짜 사례로 시험할 수 있다.

- 연결되는 brief 능력: ADR-0005 2절 부연 5·6·7, REQ-toy-venture-go-r2-001(검색어 정규화)·003(연차 입력)·004(계산 규칙)·006(계산 기간)
- 끝나면: `planBreak`·`breakHints`·`closureEntries`·`dayKind` 와 입력 검사 함수가 6절 시그니처대로 돈다

## 2. 범위

- 영향 파일(추정): `apps/holiday-planner-web/src/core/{calendarDate,school,plannerCalendar,breakPlanner,validation}.ts` 와 같은 디렉토리의 단위 시험 `*.test.ts`.
- 규칙(`context/TASK-0a.md` 1절 부연 5·6, 2절 주석):
  - 계산 기간 [today, scheduleEnd]. `scheduleEnd` 가 `null` 이거나 today 보다 앞서면 `planBreak` 는 `null` 이다.
  - 가장 긴 구간, 같은 길이면 시작일이 이른 것. 연차는 아이 휴일이면서 부모 휴일이 아닌 날에만 쓴다.
  - `closureEntries` 의 방학 묶음(평일 휴업일 5일 이상) 규칙과 `breakHints` 의 `minDays` 기본 3.
  - `todayInSeoul` 은 Asia/Seoul 기준이다. 날짜 계산은 `IsoDate` 문자열 위에서 시간대 없이 한다.
  - `validation.ts` 는 6절 주석의 예 그대로(`normalizeSearchQuery`, `isSearchableQuery`, `parseLeaveDays`, `validateSignup`).
  - 모든 함수는 예외를 던지지 않는다(`schoolFromJson`·`calendarFromJson` 은 꼴이 아니면 `Error`).
- 명시적 제외(non-goals): 화면, API 호출, 안내 페이지 문구(`guideLines`, TASK-8).
- 건드리면 회귀 나는 것: `src/core/` 의 공개 시그니처(인수 테스트가 import 한다).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `src/core/` 단위 시험이 있고 `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008·로컬 게이트, unit 층)가 green 이다. 단위 시험은 최소 다음을 본다: AC-006 자료로 `planBreak` 의 leaveDays 0·2·5 결과(TC-006·007·008 의 기대 값), `scheduleEnd '2027-05-04'` 결과(TC-010), `scheduleEnd '2027-04-30'` 의 `null`(TC-011), `breakHints` 가 2일 구간을 빼는 것, `parseLeaveDays`·`isSearchableQuery`·`validateSignup` 의 6절 예.
- [ ] V2: 인수 테스트 TC-toy-venture-go-r2-006·007·008·010·011(widget, CIC-0009)의 순수 함수 단언이 지난다. 같은 TC 의 결과 화면 단언은 TASK-6 이 끝날 때까지 red 로 남는다(deferred).
- [ ] V3: `npm --prefix apps/holiday-planner-web run typecheck`·`lint`(CIC-0006·0007, static 층)가 오류 0건이다. `src/core/` 가 `react`·`next`·DOM 전역을 import 하지 않는다(`grep -rE "from '(react|next)" apps/holiday-planner-web/src/core` 0건).

## N. Notes

_N/A_
