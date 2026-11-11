<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-3
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-toy-venture-go-r3-002, REQ-toy-venture-go-r3-003, REQ-toy-venture-go-r3-004, REQ-toy-venture-go-r3-008, REQ-toy-venture-go-r3-012, UX-toy-venture-go-r3-01, UX-toy-venture-go-r3-02, UX-toy-venture-go-r3-03, UX-toy-venture-go-r3-05]
tested-by: [TC-toy-venture-go-r3-003, TC-toy-venture-go-r3-004, TC-toy-venture-go-r3-005, TC-toy-venture-go-r3-006, TC-toy-venture-go-r3-007, TC-toy-venture-go-r3-008, TC-toy-venture-go-r3-015, TC-toy-venture-go-r3-022]
decided-by: [ADR-0007, UXDR-0003, UXDR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 화면 Key 를 r3 로 옮기고 결과 화면에 두 목록·자료 날짜·날짜 종류 띠를 그린다

## 1. 목적

모든 화면의 `data-ux-key` 를 r3 레지스트리 상수로 바꾸고 r2 상수를 지운다(ADR-0007 2절 부연 12). 계산 경로를 `fetchCalendar → classifySchedule → planBreak(planInputOf(...))` 로 바꾸고(부연 5·9), 결과 화면(UX-toy-venture-go-r3-02)에 두 목록·자료 날짜 도장·날짜 종류 띠를 그린다(부연 7·8).

- 연결되는 brief 능력: REQ-toy-venture-go-r3-002·003·004·008·012, UX-toy-venture-go-r3-01·02·03·05(01·03·05 는 Key 만 바뀐다, UXDR-0005 부연 1)
- 끝나면: 학교와 연차로 계산하면 일부 학년 날을 뺀 구간과 두 목록·자료 날짜가 결과 화면에 보이고, 지난 반복 동작(검색·알림 칸·동의·서비스 안내)이 r3 Key 로 그대로 돈다

## 2. 범위

- 영향 파일(추정):
  - `apps/holiday-planner-web/src/ui/uxKeys.ts`: `toyVentureGoR2*` 상수 74개를 지운다(TASK-0a 과도기 꼴을 닫는다). r3 상수 91개만 남는다.
  - `src/ui/screens.tsx`·`SchoolGuideView.tsx`·`AppShell.tsx`·`AppFrame.tsx`·`HomeIntro.tsx` 등 `data-ux-key` 를 다는 모든 컴포넌트: 같은 요소 이름의 r3 상수로 바꾼다.
  - `src/ui/PlannerProvider.tsx`: `calculate` 가 ADR-0007 6절 순서로 `PlanResult.view` 를 채운다.
  - `ResultScreen`: 기준 줄, 추천 구간, 날짜 칸 띠(칸 글자는 `stripLabel`, `closure` 는 휴일 빨강, `partial_grade` 는 점선 테두리), 연차 줄, `closure_list`/`closure_item`(`closureLines`), `partial_list`/`partial_item`(`partialLines`), 두 목록이 모두 비면 `closure_empty`, 한쪽만 비면 빈 쪽은 제목까지 숨김, `data_date` 또는 `data_date_unknown`(`dataDateText`), `school_notice`, 신고 링크, 알림 칸. 문구는 brief 5.2 표 그대로.
  - 테마: 새 색을 더하지 않는다. 점선 테두리는 `ink-muted` 1px, 날짜 목록 날짜 칸 고정 폭 104·`tabular-nums`, 자료 날짜 도장은 `ink` 2px 테두리(brief 5.9 Components).
  - 엔지니어 소유 단위 시험(`src/ui/*.test.tsx`)의 Key 상수 맞춤과 결과 화면 단위 시험.
- 명시적 제외(non-goals): 오류 신고 화면 동작(TASK-4), `plan_calculated` 의 새 매개변수 값(TASK-5. 이 task 에서는 TASK-0a 의 자리값 그대로), 학교별 안내 페이지의 일부 학년 목록·자료 날짜(TASK-6), 서버.
- 건드리면 회귀 나는 것: 결과 주소 `/result` 에 학교 정보를 싣지 않는 규칙, 동의 안내 판, 알림 칸 펼침·사전 등록, `school_select_view`·`pricing_view`·`purchase_intent_click`·`alert_signup_submit` 의 때, 375px 넘침.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`classifySchedule`·`planInputOf`·`closureLines`·`partialLines`·`dataDateText`·`stripLabel`)
- 외부 자원·결정: 없음

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: `npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3/resultScreen.test.tsx test/acceptance/r3/guideCalculator.test.tsx test/acceptance/r3/alertPanel.test.tsx` 에서 TC-toy-venture-go-r3-003·004·005·006·007·008·015·022 가 green 이다(widget 층, CIC-0009 와 같은 실행기).
- [ ] V2: TASK-0d 가 Key 를 옮긴 r2 회귀 widget TC 가 green 이다. `npm --prefix apps/holiday-planner-web run test -- test/acceptance --exclude 'test/acceptance/r3/**'` 의 실패가 0건이다(widget 층). 실패한 r2 TC 가 r3 요구(REQ-toy-venture-go-r3-001~013)와 부딪쳐 고칠 수 없으면 그 TC-ID 를 적고 이 task 를 blocked 로 둔다(테스트 계획 5절을 고칠 상류 결함).
- [ ] V3: r2 Key 가 코드에 없다. `grep -rlE "toyVentureGoR2|ux\.toy_venture_go_r2" apps/holiday-planner-web/src apps/holiday-planner-web/app` 가 빈 출력이고 `grep -cE "^export const toyVentureGoR3[0-9]{2}[A-Za-z]+ = " apps/holiday-planner-web/src/ui/uxKeys.ts` 가 91 이다(static 층).
- [ ] V4: `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 오류 0건이고 `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이다. 결과 화면 단위 시험이 한쪽 목록만 빌 때 빈 목록의 제목이 없음과 띠 칸 글자(「주말」「공휴일」「휴업」「일부 학년」「수업」)를 확인한다(static·unit 층).
- [ ] V5: 쓰기 범위. `git diff --name-only epic/toy-venture-go-r3` 의 경로가 모두 `apps/holiday-planner-web/src/`·`apps/holiday-planner-web/app/` 아래다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- Key 를 한 번에 바꾸는 이유: 한 요소에는 `data-ux-key` 가 하나뿐이고 r3 인수 시험·Key 를 옮긴 r2 회귀 시험이 모두 r3 상수로 찾는다(ADR-0007 2절 부연 12). 화면별로 나누면 같은 `screens.tsx` 를 여러 task 가 연달아 고친다.
- 결과 화면 날짜 칸 띠의 칸 수와 줄 배치는 지난 반복 띠 구현과 UX-toy-venture-go-r3-02 PNG 를 따른다(ADR-0007 2절 부연 8). PNG 는 Product 에만 있어 워커는 brief 5.2 원문과 지난 반복 구현으로 맞춘다.
