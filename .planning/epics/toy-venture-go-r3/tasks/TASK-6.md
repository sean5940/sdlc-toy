<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-6
deps: [TASK-0m, TASK-3]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r3-007, UX-toy-venture-go-r3-06]
tested-by: [TC-toy-venture-go-r3-013, TC-toy-venture-go-r3-014]
decided-by: [ADR-0007, UXDR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-6.md
related: []
supersedes: null
superseded-by: null
---

# TASK-6: 학교별 안내 페이지 — 새 규칙의 휴업일 목록·일부 학년 목록·자료 날짜

## 1. 목적

학교별 안내 페이지(UX-toy-venture-go-r3-06)를 빌드 때 새 규칙으로 그린다. 처음 받은 HTML 에 휴업일·방학 목록(행사 이름 꼴), 일부 학년만 쉬는 날 목록, 자료 날짜 도장, 3일 이상 구간 안내가 들어간다(REQ-toy-venture-go-r3-007, ADR-0007 2절 부연 6·7·15).

- 연결되는 brief 능력: REQ-toy-venture-go-r3-007, UX-toy-venture-go-r3-06
- 끝나면: 검색으로 들어온 부모가 스크립트 없이도 그 학교의 휴업일·일부 학년 날·자료 날짜를 본다

## 2. 범위

- 영향 파일(추정):
  - `apps/holiday-planner-web/src/ui/SchoolGuideView.tsx`: 제목 아래 `data_date` 또는 `data_date_unknown` 도장, `closure_list`/`closure_item`(제목 「다가오는 재량휴업일·방학」), `partial_list`(제목 「일부 학년만 쉬는 날」, 설명 「학년마다 달라 구간 계산에서 뺐어요.」)/`partial_item`(일부 학년 날이 없으면 제목까지 숨김), `break_list`/`break_item`, `school_notice`, 휴업일 목록과 구간 목록이 모두 비면 `guide_empty`. 문구는 brief 5.6 표 그대로.
  - `apps/holiday-planner-web/app/schools/[schoolCode]/page.tsx`: TASK-2 의 `guideLines` 결과를 넘긴다. 주소 꼴은 지난 반복 그대로.
  - 엔지니어 소유 단위 시험.
- 명시적 제외(non-goals): `guideLines`·`loadGuideData` 규칙(TASK-2), 계산 묶음 동작(지난 반복 그대로, TASK-3 이 Key 만 바꿈), 메타·JSON-LD·sitemap(TASK-7).
- 건드리면 회귀 나는 것: r2 회귀 TC-toy-venture-go-r2-020(「빈 학교」), 안내 페이지 문서 제목 꼴, 계산 묶음의 `school_select_view`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(안내 페이지 Key 를 r3 로 바꿈. TASK-2 의 `guideLines` 는 TASK-3 을 거쳐 이어진다)
- 외부 자원·결정: 없음

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: `npm --prefix apps/holiday-planner-web run build:fixture` 가 종료 코드 0 이고 이어 `npm --prefix apps/holiday-planner-web run test:e2e -- e2e/acceptance/r3/guidePage.spec.ts --reporter=list` 에서 TC-toy-venture-go-r3-013·014 가 green 이다(integration 층, CIC-0010 과 같은 실행기).
- [ ] V2: 같은 빌드에서 `npm --prefix apps/holiday-planner-web run test:e2e -- e2e/acceptance/guidePage.spec.ts --reporter=list` 의 r2 회귀 TC-toy-venture-go-r2-020 이 green 이다(integration 층).
- [ ] V3: `npm --prefix apps/holiday-planner-web run test -- test/acceptance/r3/guideLines.test.ts` 의 TC-toy-venture-go-r3-029 가 그대로 green 이다(widget 층).
- [ ] V4: 단위 시험이 일부 학년 날이 없을 때 `partial_list` 가 없음, `dataDate` 가 `null` 일 때 「자료 날짜를 확인하지 못했어요」, 두 목록이 비면 `guide_empty` 를 확인한다. `npm --prefix apps/holiday-planner-web run test -- --exclude '**/acceptance/**'`(CIC-0008)가 green 이고 `npm --prefix apps/holiday-planner-web run typecheck`·`npm --prefix apps/holiday-planner-web run lint`(CIC-0006·0007)가 오류 0건이다(unit·static 층).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 이 task 는 `screens.tsx` 를 고치지 않아 TASK-4·5 와 나란히 돈다. 공통 CSS(`app/globals.css`)를 고쳐야 하면 TASK-4·5 와 겹칠 수 있으니 고친 줄을 PR 에 적는다.
