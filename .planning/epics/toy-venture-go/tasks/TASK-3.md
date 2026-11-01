<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: toy-venture-go
task-id: TASK-3
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-toy-venture-go-009, REQ-toy-venture-go-012, REQ-toy-venture-go-014, NFR-toy-venture-go-03, UX-toy-venture-go-05]
tested-by: [TC-toy-venture-go-002, TC-toy-venture-go-017, TC-toy-venture-go-018, TC-toy-venture-go-019, TC-toy-venture-go-026, TC-toy-venture-go-033, TC-toy-venture-go-034, TC-toy-venture-go-036, TC-toy-venture-go-037]
decided-by: [ADR-0004, UXDR-0002]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: API 처리기·학교별 색인 페이지·서버 진입점

## 1. 목적

Cloud Run 서버 하나의 HTTP 경로를 구현한다. 경로는 학교 검색·조회, 계산 자료, 사전 등록, 학교별 색인 페이지(UX-toy-venture-go-05), 학교 사이트맵이다.

- 연결되는 brief 능력:
  - REQ-toy-venture-go-009(학교별 색인 페이지)
  - REQ-toy-venture-go-012(사전 등록 저장)
  - REQ-toy-venture-go-014(서버 하나)
  - NFR-toy-venture-go-03(로그에 학교·이메일 없음)
- 끝나면: 브라우저가 `/api/*` 로 자료를 받는다. 검색 엔진은 `/schools/<code>` 의 본문 HTML 과 `/sitemap-schools.xml` 을 읽는다.

## 2. 범위

- 영향 모듈(추정):
  - `lib/holiday_planner/server/api_handler.dart`(`createApiHandler`, 경로 표는 `context/TASK-0a.md` 2절)
  - `lib/holiday_planner/server/school_pages.dart`
  - `bin/holiday_planner_server.dart`(환경 변수를 읽고 shelf_io 로 띄운다)
- 규칙:
  - 모든 요청 본문은 JSON 이다. JSON 이 아니면 400 `bad_request` 다.
  - `UpstreamFailure` 는 502 `upstream` 이다.
  - `/api/calendar` 는 from..from+548일 학사일정과 걸친 해의 공휴일을 돌려준다.
  - `/schools/<code>` 는 `upcomingClosures`·`breakHints`(TASK-1)로 그린다. `Cache-Control: public, max-age=3600, s-maxage=86400` 을 단다.
  - 로그는 `logger.request` 하나뿐이다. 경로 틀(`/schools/:code` 처럼 코드 자리 없는 꼴)을 쓴다.
- 색인 페이지 HTML(UX-toy-venture-go-05, brief 5.5절):
  - `<title>`·`<h1>` 은 「<학교 이름> 재량휴업일」 이다.
  - 학교 줄은 「<시도교육청> · <학교급>」 이다.
  - 「다가오는 학교 휴업일」·「함께 쉬려면 쓸 연차」 목록을 둔다. 목록이 비면 빈 안내를 보인다.
  - 「내 연차로 계산하기」 링크는 `/?school=<code>` 로 간다.
  - 요소마다 `data-ux-key` 를 단다.
  - canonical·`og:*`·`WebPage` JSON-LD 를 둔다. `<script>` 는 JSON-LD 하나뿐이다.
  - 360px 에서 넘치지 않는 단순 CSS 만 쓴다.
- 명시적 제외(non-goals):
  - Cloud Logging 제외 필터와 Cloud Run 배포(S6)
  - 오류 신고 전송(UXDR-0002 상류 확인 요청으로 열려 있다)
- 건드리면 회귀 나는 것: TASK-2 의 소스·저장소 계약.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(소스·저장소·로거). TASK-1 은 TASK-2 를 거쳐 들어온다.
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: TC-toy-venture-go-017·018(integration 층)이 green 이다. 아래를 확인한다.
  - `GET /schools/7010001` 이 200 `text/html` 이고 제목·`05.closure_item` 둘·`05.break_hint` 하나가 테스트 계획 문구와 같다.
  - 본문에 `2027-05-08` 이 없다.
  - `GET /sitemap-schools.xml` 에 `<loc>https://example.test/schools/7010001</loc>` 가 있다.
- [ ] V2: TC-toy-venture-go-034(integration 층)가 green 이다.
  - 사전 등록 201 이고 `documents` 가 `[{'email': ...}]` 다.
  - 거절 응답은 400 `consent_required`·`invalid_email`·`bad_request` 다.
  - 그 뒤 `count()` 가 1 이다.
- [ ] V3: TC-toy-venture-go-036·037(integration 층)의 처리기 단언이 green 이다.
  - `/api/calendar` 가 `scheduleEnd` 2027-05-04·휴업일 둘·공휴일 05-05 를 돌려준다.
  - `UpstreamFailure` 에서는 502 `{"error": "upstream"}` 이다.
  - 037 의 클라이언트 단언은 TASK-4 뒤 green 이다(deferred).
- [ ] V4: TC-toy-venture-go-033(integration 층)의 서버 부분에서 `logger.lines` 에 `'7010001'`·`'예시초등학교'`·`'예시초'`·`'parent@example.com'` 이 0회 나온다. 화면 부분은 TASK-10 뒤 green 이다(deferred).
- [ ] V5: 아래 서버 단언이 green 이다. 각 TC 의 화면 단언은 TASK-5 뒤 green 이다(deferred).
  - TC-toy-venture-go-002(widget 층): `POST /api/schools/search {"query":"예"}` 가 400 `query_too_short` 이고 `fakeNeis.searchSchools` 0회다.
  - TC-toy-venture-go-019(widget 층): `renderSchoolIndexPage` 의 `05.calculate_link` href 가 `/?school=7010001` 이다.
  - TC-toy-venture-go-026(integration 층): 서버 응답 본문에 인증키 문자열이 없다.
- [ ] V6: `dart compile exe bin/holiday_planner_server.dart` 가 성공한다. `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층).

## N. Notes

- risk high: 개인정보(NFR-03)와 외부 경계(REQ-014)를 함께 가진다.
