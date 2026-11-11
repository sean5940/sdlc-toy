<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-7
deps: [TASK-0m, TASK-6]
kind: impl
owner_function: engineer
risk: low
derived: true
derived-reason: 웹 venture 검색 노출 기본 task. 메타·Open Graph·JSON-LD(FAQPage 포함)·sitemap.xml·robots.txt·llms.txt 는 ADR-0005 2절 부연 14·ADR-0006 이 정했고 ADR-0007 2절 부연 15 가 그대로 두라고 했지만 이를 요구하는 이번 반복 REQ 가 없다
tested-by: [TC-toy-venture-go-r3-013, TC-toy-venture-go-r3-101, TC-toy-venture-go-r3-102]
decided-by: [ADR-0007]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# TASK-7: SEO 파일 — 메타·Open Graph·JSON-LD·sitemap·robots·llms.txt 를 바뀐 안내 페이지에 맞춘다

## 1. 목적

검색 노출 파일이 이번 반복의 안내 페이지 변경(일부 학년 목록·자료 날짜·행사 이름 꼴) 뒤에도 정적 빌드 산출물에 그대로 있도록 맞춘다. 생산 주체(각 `page.tsx` 의 `metadata`·`generateMetadata`, `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/route.ts`, `/` `WebApplication`, `/about` `AboutPage`+`FAQPage`, 안내 페이지 `WebPage`)는 바꾸지 않는다(ADR-0007 7절 검색 노출).

- 연결되는 brief 능력: ADR-0007 2절 부연 15, 7절 검색 노출
- 끝나면: `build:fixture` 의 `out/` 만으로 `seo_static.py` 가 찾는 것이 없고 S6 스모크 문구가 처음 받은 HTML 에 있다

## 2. 범위

- 영향 파일(추정):
  - 안내 페이지 `generateMetadata` 의 `description` 이 새 본문(재량휴업일·방학, 일부 학년만 쉬는 날, NEIS 자료 날짜)과 어긋나지 않는지 보고 어긋나면 한 문장 고친다. `WebPage` JSON-LD 의 `dateModified` 는 지금처럼 빌드 날이다. 자료 날짜는 본문에만 둔다.
  - `app/llms.txt/route.ts` 의 안내 페이지 묶음 설명에 「일부 학년만 쉬는 날」 과 「NEIS 자료 날짜」 를 한 줄 더할 수 있다.
  - `seo_static.py` 가 지적하는 것이 있으면 그 생산 주체 파일에서 고친다.
- 명시적 제외(non-goals): 바닥 법적 링크(TASK-8), `/privacy`·`/operator` 본문(S6), `/about` FAQ 문구(ADR-0006, 이번에 바꾸지 않음), 화면 본문.
- 건드리면 회귀 나는 것: 모든 화면의 `<title>`, canonical·`og:url`, `/about` 의 `FAQPage`, sitemap 에서 `/result`·`/report` 를 빼는 규칙.

## 3. 의존성

- 선행 task: TASK-0m, TASK-6(안내 페이지 본문)
- 외부 자원·결정: 운영 사이트 주소는 S6 가 `SDLC_SITE_URL` 로 준다. `build:fixture` 는 `https://example.test` 를 쓴다.

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: `npm --prefix apps/holiday-planner-web run build:fixture` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/holiday-planner-web/out` 의 지적이 0건이다(static 층).
- [ ] V2: `out/sitemap.xml` 에 `https://example.test/`·`/about`·`/schools/7010001`·`/schools/7010004` 가 있고 `/result`·`/report` 가 없다. `out/robots.txt` 에 `Disallow: /api/`·`/result`·`/report` 와 `Sitemap: https://example.test/sitemap.xml` 이 있다. `out/llms.txt` 가 있다(static 층).
- [ ] V3: 같은 빌드에서 `npm --prefix apps/holiday-planner-web run test:e2e -- e2e/acceptance/r3/guidePage.spec.ts --reporter=list` 의 TC-toy-venture-go-r3-013(sitemap `<loc>` 단언 포함)이 green 이다(integration 층).
- [ ] V4: TC-toy-venture-go-r3-101·102(device_manual, `phase: post_deploy`)의 전제가 산출물에 있다. `out/index.html` 에 「가족 연휴 계산기」, `out/about.html` 에 「학교 공지로 날짜를 확인하세요」 와 `"@type":"FAQPage"`, `out/schools/7010001.html` 에 `data-ux-key="ux.toy_venture_go_r3.06.data_date"` 와 `06.school_notice` 가 있다. 각 HTML 의 canonical 과 `og:url` 이 `https://example.test` 로 시작한다. 최종 확인은 배포 뒤 S5 서명이다(static 층).

## N. Notes

- `seo_static.py` 는 `ultra.config.json` 의 `allowlist` 에 없다. 워커가 돌리지 못하면 PR 에 적고 S5 가 돌린다(INDEX N절).
