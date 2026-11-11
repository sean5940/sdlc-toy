<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-8
deps: [TASK-0m, TASK-7]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-toy-venture-go-r2-011, REQ-toy-venture-go-r2-012, REQ-toy-venture-go-r2-015, UX-toy-venture-go-r2-06]
tested-by: [TC-toy-venture-go-r2-018, TC-toy-venture-go-r2-019, TC-toy-venture-go-r2-020, TC-toy-venture-go-r2-021, TC-toy-venture-go-r2-030, TC-toy-venture-go-r2-031, TC-toy-venture-go-r2-041]
decided-by: [ADR-0005, UXDR-0003]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-8: 학교별 안내 페이지 빌드 자료와 화면 (UX-toy-venture-go-r2-06)

## 1. 목적

빌드 때 holiday-planner-api 에서 초등학교 목록과 학사일정을 받아 학교마다 `/schools/<학교 코드>` 정적 HTML 을 만든다. 본문은 처음 받은 HTML 에 있고 계산 묶음만 스크립트로 붙는다.

- 연결되는 brief 능력: brief 5.6 원문, ADR-0005 2절 부연 5, UXDR-0003 부연 8, REQ-toy-venture-go-r2-011·012·015(`school_select_view`)
- 끝나면: fixture 빌드와 운영 빌드가 안내 페이지를 만들고, 페이지의 계산 묶음이 그 학교로 결과 화면을 연다

## 2. 범위

- 영향 파일(추정):
  - `src/build/guideData.ts`: `createApiGuideDataSource`(`/sitemap-schools.xml` → lookup → `guideSchoolLevels` 거르기 → calendar, 동시 8, 요청마다 10초, 1·2·4초 뒤 세 번 재시도, 실패 학교 제외, 빠진 학교가 1% 를 넘거나 목록을 못 받으면 종료 코드 1 과 빠진 개수만 출력), `guideLines`, `loadGuideData` 의 api 갈래와 모듈 캐시. fixture 갈래는 TASK-3 이 먼저 두었다.
  - `src/build/apiOrigin.ts`(`buildApiOrigin`·`siteUrl`, `defaultBuildApiOrigin` 은 INDEX N절 열린 점 4 의 답이 오기 전까지 `''`).
  - `app/schools/[schoolCode]/page.tsx` 본문과 `generateMetadata` 의 제목(「<학교 이름> 재량휴업일과 방학 - 가족 연휴 계산기」). Key `06.*` 열여섯 가운데 머리글·바닥글 둘(TASK-3)을 뺀 것.
  - `src/ui/screens.tsx` 의 `GuideCalculator`(학교 표시는 바꾸지 않는 글, 연차 칸·도움말·계산 버튼·실패 안내·다시 시도, 학교 선택 칸이 처음 그려질 때 `school_select_view` 한 번, 계산하면 `calculate` 로 저장 뒤 `/result`).
  - `MemoryPlannerApp` 의 `/schools/<code>` 경로가 실제 페이지와 같은 본문 컴포넌트를 그린다.
- 규칙(brief 5.6 원문, `context/TASK-0a.md` 1절 부연 5):
  - 휴업일·방학 줄은 `closureEntries` 결과로(「<날짜> <요일>요일 재량휴업일」, 방학은 「<시작> ~ <끝> 방학」. 화면 명세의 「여름방학」 은 서버 자료에 행사 이름이 없어 「방학」 이다). 구간 줄은 `breakHints(minDays 3)` 로 「<시작> ~ <끝>, 연차 <N>일이면 함께 쉬어요」(0 이면 「연차 없이 함께 쉬어요」).
  - 두 목록이 모두 비면 `guide_empty` 하나. 자료 기준일은 `builtOn`.
  - 결과 주소와 이벤트에 학교를 싣지 않는다. 빌드 출력에 학교 이름을 찍지 않는다.
- 명시적 제외(non-goals): SEO 메타·JSON-LD·sitemap(TASK-9), 서버 수정, 운영 빌드 실행(S6).
- 건드리면 회귀 나는 것: 결과·신고·알림 화면과 그 TC(TASK-6·7), TASK-3 의 fixture 갈래.

## 3. 의존성

- 선행 task: TASK-0m, TASK-7(같은 `screens.tsx`)
- 외부 자원·결정: `defaultBuildApiOrigin` 값(INDEX N절 열린 점 4)

## 4. 검증 기준

- [ ] V1: 인수 테스트 TC-toy-venture-go-r2-021·030·041(widget, CIC-0009)이 green 이다. TC-031 은 안내 페이지 계산 버튼 단언까지 여기서 전부 green 이 된다.
- [ ] V2: fixture 빌드(`HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build`) 뒤 TC-toy-venture-go-r2-019·020(integration, CIC-0010)이 green 이고, TC-toy-venture-go-r2-018 의 HTML 단언(제목·휴업일·기준일·공지 안내)이 지난다. `curl` 없이 `out/schools/7010001.html` 을 읽어도 그 문구가 있다(스크립트 없이 읽힌다). 사이트맵 단언은 TASK-9 까지 deferred 이다.
- [ ] V3: `createApiGuideDataSource` 단위 시험(가짜 `fetchImpl`)이 초등학교만 거르기, 재시도 뒤 성공, 실패 학교 제외, 1% 초과 시 실패, 학교 목록 실패 시 실패, 오류 출력에 학교 이름이 없음을 본다. 로컬 게이트(CIC-0006·0007·0008, unit 층)가 green 이다.
- [ ] V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
