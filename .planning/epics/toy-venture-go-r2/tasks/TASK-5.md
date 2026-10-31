<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-5
deps: [TASK-0m, TASK-4]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r2-001, REQ-toy-venture-go-r2-002, REQ-toy-venture-go-r2-003, REQ-toy-venture-go-r2-015, REQ-toy-venture-go-r2-016, UX-toy-venture-go-r2-01]
tested-by: [TC-toy-venture-go-r2-001, TC-toy-venture-go-r2-002, TC-toy-venture-go-r2-003, TC-toy-venture-go-r2-004, TC-toy-venture-go-r2-005, TC-toy-venture-go-r2-026, TC-toy-venture-go-r2-031, TC-toy-venture-go-r2-032, TC-toy-venture-go-r2-033]
decided-by: [ADR-0005, UXDR-0003]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-5: 학교 검색·계산 화면 (UX-toy-venture-go-r2-01)

## 1. 목적

부모가 아이 학교를 띄어쓰기와 상관없이 찾아 고르고 연차 일수를 넣어 계산을 요청하는 첫 화면(`/`)을 만든다.

- 연결되는 brief 능력: brief 5.1 UX-toy-venture-go-r2-01 원문, REQ-toy-venture-go-r2-001·002·003·015(`school_select_view`)·016
- 끝나면: 검색·고르기·다시 들어오기·연차 검사·계산 요청과 기다림·실패·끊김 상태가 화면 명세대로 돈다

## 2. 범위

- 영향 파일(추정): `src/ui/screens.tsx` 의 `SchoolSearchScreen`, `app/page.tsx` 본문.
- 규칙(brief 5.1 원문, `context/TASK-0a.md` 1절 부연 7·9·11):
  - Key 는 brief 5.1 표의 `01.*` 열넷(동의 판 셋은 TASK-4)이다. 되풀이 요소(`school_pick_button`)는 줄마다 같은 Key.
  - 검색어는 `normalizeSearchQuery` 값으로 보내고 칸 값은 그대로 둔다. `isSearchableQuery` 가 거짓이면 요청 없이 도움말을 경고 글씨(휴일 빨강 굵게, 같은 문구)로.
  - 목록 줄: 학교 이름(굵게)·「시도교육청, 학교급」·「고르기」. 고른 줄은 「고른 학교」(`selected_school_label`)와 raised 면. 고르면 `store.saveSchool`. 다시 들어오면 저장된 학교가 고른 상태로 첫 줄에 있다.
  - 연차 칸과 계산 버튼은 학교가 골라진 동안만. `parseLeaveDays` 가 `null` 이면 요청 없이 도움말 경고. 맞으면 `usePlanner().calculate`.
  - `school_select_view` 는 학교 검색 묶음이 그 페이지에서 처음 그려질 때 한 번(검색 없이 다시 열어도 한 번).
  - 요청 중 버튼 `disabled` 와 「찾는 중」·「계산하는 중」. 실패 문구는 예외 종류로(`PlannerOffline` → 「연결이 끊겼어요」, 그 밖 → 「잠시 후 다시 시도해 주세요」), 자리는 검색 실패면 도움말 아래·계산 실패면 계산 버튼 위. 「다시 시도」 는 같은 값으로 다시 보낸다. 입력값을 지우지 않는다.
- 명시적 제외(non-goals): 결과 화면(TASK-6), 동의 판(TASK-4), SEO 메타(TASK-9).
- 건드리면 회귀 나는 것: `screens.tsx` 의 `ConsentBanner`·`AboutScreen`·`SiteHeader`·`SiteFooter`(앞 task).

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(같은 `screens.tsx`, 분석 객체)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: 인수 테스트 TC-toy-venture-go-r2-001~005·032(widget, CIC-0009)가 green 이다.
- [ ] V2: TC-toy-venture-go-r2-026(observes EVT-toy-venture-go-r2-01)이 green 이 된다(widget, CIC-0009). 학교 선택 칸 첫 표시의 `school_select_view` 한 번이 이 task 로 채워진다.
- [ ] V3: TC-toy-venture-go-r2-031 (가)(나)와 TC-toy-venture-go-r2-033 (가)의 첫 화면 단언이 지난다(widget, CIC-0009). 신고·사전 등록·안내 페이지 단언은 TASK-6·7·8 까지 red 로 남는다(deferred).
- [ ] V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. 로컬 게이트(CIC-0006·0007·0008)가 green 이다.
- [ ] V5: `references/ui-quality.md` 5절 출시 전 확인 가운데 이 화면 몫을 본다: 375·1280 폭에서 `/` 의 `scrollWidth <= innerWidth`, Tab·Enter 만으로 검색·고르기·계산, 포커스 표시. 결과를 PR 설명에 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
