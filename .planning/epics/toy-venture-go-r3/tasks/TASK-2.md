<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r3-001, REQ-toy-venture-go-r3-002, REQ-toy-venture-go-r3-007]
tested-by: [TC-toy-venture-go-r3-029]
decided-by: [ADR-0007]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 날짜 종류 분류·목록·자료 날짜 순수 함수와 안내 페이지 문구

## 1. 목적

계산 기간의 날마다 날짜 종류 넷을 정하는 순수 함수 `classifySchedule` 과 그 결과로 만드는 목록 줄·자료 날짜·계산 입력을 `src/core/scheduleClassifier.ts` 에 구현한다. 결과 화면(브라우저)과 학교별 안내 페이지(빌드)가 이 함수 하나를 함께 쓴다(ADR-0007 2절 결정). 안내 페이지 문구 함수 `guideLines` 를 새 규칙으로 바꾼다.

- 연결되는 brief 능력: REQ-toy-venture-go-r3-001(날짜 종류), 002(학교 휴업일만 아이 휴일), 007(안내 페이지 같은 규칙)
- 끝나면: 화면 없이 시험 자료 A 의 날짜 종류·목록·자료 날짜·구간 안내가 정해진다

## 2. 범위

- 영향 파일(추정):
  - `apps/holiday-planner-web/src/core/scheduleClassifier.ts`: 6절의 함수 전부(`gradeCount`, `isPartialGradeRow`, `classifySchedule`, `kindOf`, `planInputOf`, `closureLines`, `partialLines`, `dataDateText`, `dataLoadDateParam`, `dateKindLabel`, `stripLabel`). 규칙은 ADR-0007 2절 부연 4·5·6·7·8 그대로다(`context/TASK-2.md`).
  - `src/core/plannerCalendar.ts`: `calendarFromJson` 이 `scheduleRows` 칸이 있으면 꼴을 보고 꼴이 아니면 `Error`.
  - `src/core/calendarDate.ts`: `formatKoreanDateLabel`·`formatKoreanMonth`·`monthsInPeriod`.
  - `src/core/validation.ts`: `validateReport`.
  - `src/core/breakPlanner.ts`: `DayKind`·`dayKind`·`ClosureEntry`·`closureEntries` 를 지운다(TASK-0a 과도기 꼴을 닫는다). `planBreak`·`breakHints`·`PlanInput`·`BreakPlan`·`BreakHint` 는 고치지 않는다.
  - `src/build/guideData.ts`: `guideLines` 를 ADR-0007 6절 꼴로(`classifySchedule` → `closureLines`·`partialLines`·`breakHints(planInputOf(...), minDays 3)`·`dataDate`). `loadGuideData` 의 api 출처에서 `scheduleRows` 가 있는 학교가 0 이면 `Error('guide build: server has no scheduleRows')`. fixture 출처는 이 검사를 하지 않는다.
  - 지운 심볼을 쓰던 엔지니어 소유 코드·단위 시험(`src/ui/SchoolGuideView.tsx` 등, `src/**/*.test.ts(x)`)의 맞춤. 안내 페이지가 새 `GuideLines` 의 `closures`·`breaks` 를 지금 자리에 그리게만 맞추고 일부 학년 목록·자료 날짜 표시는 TASK-6 몫이다.
  - TASK-0a 의 `src/core/scheduleClassifier.stub.test.ts` 를 지우고 `src/core/scheduleClassifier.test.ts` 로 바꾼다.
- 명시적 제외(non-goals): 화면(`screens.tsx`), 화면 Key, 이벤트, `PlannerProvider`, 서버.
- 건드리면 회귀 나는 것: `planBreak`·`breakHints` 의 결과(지난 반복 계산 시험), 옛 서버 응답(`scheduleRows` 없음) 경로(ADR-0007 2절 부연 6), r2 회귀 TC-020(「빈 학교」 안내 페이지).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: `npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3/guideLines.test.ts` 에서 TC-toy-venture-go-r3-029 가 green 이다(widget 층, CIC-0009 와 같은 실행기).
- [ ] V2: 단위 시험 `src/core/scheduleClassifier.test.ts` 가 `context/TASK-2.md` 의 6절 예(시험 자료 A 의 `kinds` 아홉, `closureDates ['2027-05-03']`, `partialDates ['2027-05-04']`, `dataLoadDate '2027-04-28'`), 자료 B(05-04 `closure`), 학년 칸이 모두 `N`·모두 비거나 `*` 인 쉬는 날 행(`closure`), 쉬는 날 값이 아닌 구분(`workday`), 중학교 학년 칸 셋, 옛 응답(`schoolClosures` 의 날이 행사 이름 빈 `closure`, `dataLoadDate null`), `period null`, 방학 묶음 줄(`<첫 날> ~ <끝 날> <행사 이름>`)을 확인한다. `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008, unit 층)이 green 이다.
- [ ] V3: 지운 심볼이 남지 않았다. `grep -rnwE "dayKind|closureEntries|DayKind|ClosureEntry" apps/holiday-planner-web/src apps/holiday-planner-web/app` 가 0줄이다. `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 오류 0건이다(static 층).
- [ ] V4: 계산 함수가 그대로다. `git diff epic/toy-venture-go-r3 -- apps/holiday-planner-web/src/core/breakPlanner.ts` 에 `planBreak`·`breakHints` 몸통 줄의 변경이 없고 `src/core/breakPlanner.test.ts` 의 `planBreak`·`breakHints` 시험이 고치지 않은 채 green 이다(unit 층).
- [ ] V5: `guideData` 단위 시험이 api 출처에서 `scheduleRows` 가 있는 학교가 0 이면 `'guide build: server has no scheduleRows'` 오류를 내고 fixture 출처는 내지 않음을 확인한다(unit 층).

## N. Notes

- 쉬는 날 값 목록은 `restCategories` 하나에만 둔다. NEIS 값을 다시 확인하지 못했다(ADR-0007 2절 부연 4, 3절 Risks 첫 행).
- TC-toy-venture-go-r3-001~008 도 이 함수를 부르지만 화면을 함께 보아 TASK-3·4 에 배정했다.
