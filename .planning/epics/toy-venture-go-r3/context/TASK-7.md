---
doc-type: task-context
created: 2026-11-05
last-reviewed: 2026-11-05
status: active
epic-key: toy-venture-go-r3
task-id: TASK-7
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
related:
  - .planning/epics/toy-venture-go-r3/tasks/TASK-7.md
  - .planning/epics/toy-venture-go-r3/context/TASK-6.md
supersedes: null
superseded-by: null
---

# TASK-7 맥락: SEO 파일

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 task 가 따르는 TC 원문과 ADR 해당 절의 사본이다.

- 원본 1: Product `decisions/adr/0007-schedule-accuracy.md`, git_blob `2ca8eb9eb551593b14bcbaca033f114b71a210fa`
- 원본 2: Product `epics/toy-venture-go-r3/test-plan.md`, git_blob `3abff1a4a77b302a699119e9a266214e2e97e716`

## 1. ADR-0007 2절 부연 15 와 7절 검색 노출 (원문)

15. 검색 노출. ADR-0005 2절 부연 14 와 ADR-0006 그대로다. 안내 페이지 본문(제목·자료 날짜·세 목록·공지 안내)은 처음 받은 HTML 에 있다(AC-toy-venture-go-r3-013). 안내 페이지 `WebPage` JSON-LD 의 `dateModified` 는 지금처럼 빌드 날이다. 자료 날짜는 본문에만 둔다.

검색 노출(design-infra-07·08·09):

- 본문: 정적 내보내기라 `/`·`/about`·`/schools/<학교 코드>` 의 본문이 처음 받은 HTML 에 있다. 이번에 더하는 안내 페이지의 두 목록·자료 날짜도 빌드 때 HTML 에 들어간다(2절 부연 15, AC-toy-venture-go-r3-013).
- 생산 주체는 ADR-0005 2절 부연 14·ADR-0006 그대로다: 메타·Open Graph 는 각 `page.tsx` 의 `metadata`·`generateMetadata`, schema.org 는 `/` `WebApplication`·`/about` `AboutPage`+`FAQPage`(ADR-0006)·안내 페이지 `WebPage`, `sitemap.xml` 은 `app/sitemap.ts`, `robots.txt` 는 `app/robots.ts`, `llms.txt` 는 `app/llms.txt/route.ts` 로 모두 빌드 단계가 만든다. 사이트 주소는 S6 가 넘기는 `SDLC_SITE_URL` 을 읽는다. 이번에 바꾸는 생산 주체는 없다.
- 스모크: `/` 는 「가족 연휴 계산기」, `/about` 은 「학교 공지로 날짜를 확인하세요」 를 본다. `/` 가 S0 키워드 수요(venture-brief 5절 「2027 황금연휴 연차」)를 받는 랜딩이고 `/about` 이 FAQPage 를 가진 FAQ 페이지다. 「재량휴업일」 수요를 받는 학교별 안내 페이지는 운영 빌드의 학교 목록이 정해져야 주소가 생겨 스모크에 넣지 않는다. 스모크 TC 는 `TC-toy-venture-go-r3-101`(`/`)·`TC-toy-venture-go-r3-102`(`/about`)이고 테스트 계획이 이 ID 로 oracle device_manual TC 를 두고 `web-path` 를 적어야 한다.

## 2. TC 원문

### TC-toy-venture-go-r3-013 학교별 안내 페이지의 처음 받은 HTML 에 새 목록과 자료 날짜가 있다
verifies: AC-toy-venture-go-r3-013; oracle: integration

- 게이트: CIC-0010, `e2e/acceptance/r3/guidePage.spec.ts`
- 전제: 공통 준비(integration, 웹)의 fixture 빌드 산출물.
- 동작: 스크립트를 돌리지 않는 HTTP 요청(`request.get('/schools/7010001')`)으로 HTML 을 받아 파싱한다.
- 관측 결과: 응답 200 이다. `data-ux-key="ux.toy_venture_go_r3.06.page_title"` 문구에 `'예시초등학교'` 가 있다. `06.closure_item` 문구 목록에 `'2027-05-03 재량휴업일'` 이 있고 어느 `06.closure_item` 에도 `'2027-05-06'` 이 없다. `06.partial_list` 문구에 `'일부 학년만 쉬는 날'` 이 있고 그 안 `06.partial_item` 문구가 `'2027-05-04 학년 체험학습 휴업(1·2학년)'` 이다. `06.data_date` 문구가 `'NEIS 자료 2027-04-28 기준'`, `06.school_notice` 문구가 `'학교 공지로 날짜를 확인하세요'` 다. 주소 꼴이 지난 반복과 같아 `out/schools/7010001.html` 이 있고 `out/sitemap.xml` 에 `/schools/7010001` 로 끝나는 `<loc>` 이 있다. 같은 값을 빌드 없이 TC-029 가 본다.

### TC-toy-venture-go-r3-101 운영 첫 화면과 결과 화면에 새 표시가 보인다
verifies: AC-toy-venture-go-r3-007; oracle: device_manual; web-path: /; phase: post_deploy

- 전제: S6 가 서버와 Hosting 을 운영에 배포했다. release.json 스모크 `{"path": "/", "expect_text": "가족 연휴 계산기"}` 와 같은 확인에 결과 화면 확인을 더한다. 운영 서버(`scheduleRows` 를 주는 새 리비전)와 실제 NEIS 자료가 있어야 관측된다.
- 동작: 운영 사이트 `/?sdlc_smoke=1` 을 Chrome 으로 열고 서울의 초등학교 하나를 골라 연차 2 로 계산한다.
- 관측 결과: 첫 화면 문서 제목과 머리글에 `'가족 연휴 계산기'` 가 있다. 결과 화면에 `'NEIS 자료 '` 로 시작해 `' 기준'` 으로 끝나는 자료 날짜(날짜가 배포일 이전)와 `'학교 공지로 날짜를 확인하세요'` 가 함께 보이고 `'자료 날짜를 확인하지 못했어요'` 는 없다. 두 화면을 SGN 에 붙인다.

### TC-toy-venture-go-r3-102 운영 서비스 안내 화면과 학교별 안내 페이지가 열린다
verifies: AC-toy-venture-go-r3-013; oracle: device_manual; web-path: /about; phase: post_deploy

- 전제: S6 배포가 끝났다. release.json 스모크 `{"path": "/about", "expect_text": "학교 공지로 날짜를 확인하세요"}` 와 같은 확인에 운영 안내 페이지 확인을 더한다. 운영 빌드가 서버에서 받은 학교 목록이 있어야 관측된다.
- 동작: 운영 사이트 `/about` 을 Chrome 으로 연다. 운영 `sitemap.xml` 에서 `/schools/` 아래 주소 하나를 골라 `curl -s` 로 받는다.
- 관측 결과: `/about` 에 `'학교 공지로 날짜를 확인하세요'` 와 머리글 `'가족 연휴 계산기'` 가 보인다. 받은 안내 페이지 HTML 에 `data-ux-key="ux.toy_venture_go_r3.06.data_date"`(문구 `'NEIS 자료 '` 로 시작)나 `06.data_date_unknown` 가운데 하나와 `06.school_notice` 가 있다. 화면과 HTML 일부를 SGN 에 붙인다.
