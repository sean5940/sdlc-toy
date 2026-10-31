<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-10
deps: [TASK-0m, TASK-9]
kind: impl
owner_function: engineer
risk: low
derived: true
derived-reason: 웹 venture 바닥 법적 링크 기본 task. 바닥글의 /privacy·/operator 링크는 S6 가 만드는 법적 페이지와 짝이고 상류 REQ 가 없다(PRD 5절은 그 문서 본문을 S6 몫으로 뺐다)
tested-by: [TC-toy-venture-go-r2-101]
decided-by: [ADR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-10: 바닥 법적 링크 (/privacy·/operator)

## 1. 목적

모든 화면의 바닥글에 개인정보처리방침 `/privacy` 와 운영자 정보 `/operator` 링크를 둔다. 두 페이지 본문은 S6 가 배포 때 만든다.

- 연결되는 brief 능력: 웹 venture 바닥 법적 링크(plan-infra-08), PRD 5절 마지막 줄(법적 문서는 S6)
- 끝나면: `seo_static.py` 의 `legal_link_missing` 이 없다

## 2. 범위

- 영향 파일(추정): `src/ui/screens.tsx` 의 `SiteFooter`, `app/not-found.tsx` 바닥글(공통 틀을 쓰면 따로 고치지 않는다).
- 규칙:
  - 링크 문구는 「개인정보처리방침」·「운영자 정보」, `href` 는 `/privacy`·`/operator`. 「서비스 안내」 링크와 Key(`<NN>.service_guide_link`)는 그대로 둔다.
  - 두 링크는 UX Key 레지스트리에 없는 요소라 Key 를 더하지 않는다.
  - 운영자 정보 값(이름·연락처)을 코드에 적지 않는다. S6 가 생성한다.
  - 대상 크기·포커스 표시는 `references/ui-quality.md` 1절 8·2 를 따른다.
- 명시적 제외(non-goals): `/privacy`·`/operator` 페이지 본문, sitemap 에 두 경로 넣기.
- 건드리면 회귀 나는 것: 바닥글 Key `<NN>.service_guide_link` 와 TC-034(서비스 안내 링크).

## 3. 의존성

- 선행 task: TASK-0m, TASK-9(같은 `screens.tsx` 를 마지막에 고친 화면 task 뒤, V 가 TASK-9 의 seo_static 결과를 잇는다)
- 외부 자원·결정: 운영자 정보 값은 S6 가 정한다.

## 4. 검증 기준

- [ ] V1: TASK-9 V1 과 같은 빌드 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py` 를 `apps/holiday-planner-web/out` 에 돌린 결과에 `legal_link_missing` 이 없고 지적이 0건이다(static 층).
- [ ] V2: `out/index.html`·`out/about.html`·`out/schools/7010001.html`·`out/404.html` 의 바닥글에 `href="/privacy"` 와 `href="/operator"` 가 각각 1개씩 있다(static 층).
- [ ] V3: TC-toy-venture-go-r2-101(device_manual)의 대상 문구 「가족 연휴 계산기」 가 `out/index.html` 에 그대로 있고 인수 테스트 TC-toy-venture-go-r2-034(widget, 바닥글 서비스 안내 링크)가 green 그대로다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0, 로컬 게이트 green.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
