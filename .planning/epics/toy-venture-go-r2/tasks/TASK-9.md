<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-9
deps: [TASK-0m, TASK-8]
kind: impl
owner_function: engineer
risk: low
derived: true
derived-reason: 웹 venture 검색 노출 기본 task. 메타·Open Graph·JSON-LD·sitemap.xml·robots.txt·llms.txt 는 ADR-0005 2절 부연 14 가 정했지만 이를 요구하는 상류 REQ 가 없다
tested-by: [TC-toy-venture-go-r2-018, TC-toy-venture-go-r2-101, TC-toy-venture-go-r2-102]
decided-by: [ADR-0005]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-9: SEO 파일 — 메타·Open Graph·JSON-LD·sitemap·robots·llms.txt

## 1. 목적

검색으로 들어오는 부모가 첫 화면과 학교별 안내 페이지에 닿도록 검색 노출 파일을 정적 빌드 산출물에 넣는다.

- 연결되는 brief 능력: ADR-0005 2절 부연 3·14
- 끝나면: `next build` 의 `out/` 만으로 `seo_static.py` 가 찾는 것이 없다(법적 링크 하나는 TASK-10 몫)

## 2. 범위

- 영향 파일(추정):
  - 각 `page.tsx` 의 `metadata`·`generateMetadata`: `title`, `description`, `alternates.canonical`, `openGraph`. `app/layout.tsx` 의 `metadataBase` 는 `siteUrl()`.
  - JSON-LD: `/` 는 `WebApplication`, `/about` 은 `AboutPage`, 안내 페이지는 `WebPage`(이름·설명·`dateModified` = 빌드 날). `FAQPage` 는 두지 않는다(PRD 에 FAQ 화면이 없다. ADR-0005 2절 부연 14).
  - `app/sitemap.ts`: `/`, `/about`, 만든 안내 페이지 전부. `/result`·`/report` 는 넣지 않는다.
  - `app/robots.ts`: 전부 허용, `/api/`·`/result`·`/report` 차단, `Sitemap:` 줄.
  - `app/llms.txt/route.ts`(`dynamic = 'force-static'`): 서비스 한 줄 소개, `/`·`/about` 링크, 안내 페이지 묶음 설명.
- 명시적 제외(non-goals): 바닥 법적 링크(TASK-10), `/privacy`·`/operator` 본문(S6), 화면 본문.
- 건드리면 회귀 나는 것: 각 화면의 `<title>`(「가족 연휴 계산기」, 안내 페이지 꼴)과 TC-022.

## 3. 의존성

- 선행 task: TASK-0m, TASK-8(sitemap 이 안내 페이지 목록을 쓴다, 같은 `page.tsx` 파일들)
- 외부 자원·결정: 운영 사이트 주소는 S6 가 `SDLC_SITE_URL` 로 준다. 시험 빌드는 `SDLC_SITE_URL=https://example.test` 로 한다.

## 4. 검증 기준

- [ ] V1: `SDLC_SITE_URL=https://example.test HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py` 를 `apps/holiday-planner-web/out` 에 돌린 지적이 0건이다. `legal_link_missing` 하나만 남으면 TASK-10 뒤 0건이 된다(static 층).
- [ ] V2: `out/sitemap.xml` 에 `https://example.test/`·`/about`·`/schools/7010001`·`/schools/7010004` 가 있고 `/result`·`/report` 가 없다. `out/robots.txt` 에 `Disallow: /api/`·`/result`·`/report` 와 `Sitemap: https://example.test/sitemap.xml` 이 있다. `out/llms.txt` 가 있다(static 층).
- [ ] V3: 인수 테스트 TC-toy-venture-go-r2-018(integration, CIC-0010)이 사이트맵 단언까지 green 이다.
- [ ] V4: TC-toy-venture-go-r2-101·102(device_manual)의 스모크 문구가 처음 받은 HTML 에 있다: `out/index.html` 에 「가족 연휴 계산기」, `out/about.html` 에 「학교 공지로 날짜를 확인하세요」(static 층). 배포 뒤 S5 서명이 최종 확인이다. 각 HTML 에 canonical 과 `og:url` 이 `https://example.test` 로 시작한다.

## N. Notes

_N/A_
