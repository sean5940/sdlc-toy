<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-3
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 API 처리기·학교별 색인 페이지·서버 진입점

## 판정 요약

- 만드는 것: 스텁(`Response(501)`·빈 문자열·빈 `main`)인 `createApiHandler`·`renderSchoolIndexPage`·`renderSchoolSitemap`·`schoolPageUri`·서버 `main` 을 채운다. 환경 변수 읽기는 `server_config.dart` 로 뽑아 단위 시험이 닿게 한다. 처리기·색인 페이지·진입점 시험 6파일을 `test/holiday_planner/server/` 아래에 새로 둔다.
- 지금 판정할 것:
  1. task 2절은 「요소마다 `data-ux-key` 를 단다」고 적었다. brief 5.5절 레지스트리의 색인 페이지 Key 는 여섯 개(`page_title`·`closure_item`·`break_hint`·`calculate_link`·`no_closure_message`·`no_break_message`)뿐이다. 학교 줄(「서울특별시교육청 · 초등학교」)과 두 목록 소제목에는 Key 가 없다. 이 문서는 여섯 개만 달고 나머지 요소에는 속성을 달지 않는다(Key 를 지어내지 않는다). 소제목·학교 줄에도 Key 가 필요하면 S3 CR 로 레지스트리부터 늘려야 한다.
  2. brief 5.5절은 「내 연차로 계산하기」를 「버튼」이라 하고 0a 시그니처는 `<a href>` 다. 시험(TC-019)이 `<a ...data-ux-key=...>` 를 정규식으로 찾으므로 `<a>` 로 쓰고 CSS 로 버튼 모양을 낸다. 시안과 같은 모양인지는 이 task 가 판정하지 않는다.
  3. task·0a 에 없는 추가 3건이다. (a) 신규 `lib/holiday_planner/server/server_config.dart`(환경 변수 해석). `bin/` 은 `package:` 로 import 못 해 시험이 닿으려면 `lib/` 에 있어야 한다. (b) 처리기 안의 예외 그물: `UpstreamFailure` 밖의 예외는 500 `{"error":"internal"}` 로 돌려주고 로그에는 `errorKind: internal` 만 남긴다. (c) `/schools/<code>` 의 코드는 `^[0-9A-Za-z]{1,20}$` 일 때만 NEIS 로 조회한다. 아니면 외부 호출 없이 404 다.
  4. 규칙에 없어 추정으로 정했다. `/schools/<code>` 의 외부 실패는 JSON 이 아니라도 502 `{"error":"upstream"}` 다(0a 의 「외부 API 실패는 502」를 그대로 따른다). 학교 없음은 404 `text/html` 이다. 알 수 없는 경로·메서드는 404 `{"error":"not_found"}` 다. 서버의 「오늘」 기본값은 한국 시간(UTC+9) 날짜다. 이 중 502 본문 형식이 검색 엔진 색인에 어떻게 보이는지는 확인하지 못했다.
- 남은 위험: 래퍼가 `--exclude-tags acceptance` 로 돌아 인수 테스트를 돌리지 않는다. 같은 단언을 새 단위 시험이 복제해 래퍼가 보게 한다. TC-002·019·033 은 `testWidgets` 안에서 화면 단언이 서버 단언보다 앞서고 TC-026·037 은 `HttpPlannerApi`(현재 스텁, TASK-4)를 먼저 부른다. 그래서 이 다섯은 이 task 뒤에도 통째로 red 이고 V3·V4·V5 의 화면·클라이언트 단언은 `out-of-scope` 다. 서버 부분은 단위 복제로만 이 task 안에서 확인된다. TC-017·018·034·036 은 서버 단언만 있어 인수 명령으로 green 이 된다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 색인 페이지 학교 줄·소제목에 쓸 `data-ux-key` 가 레지스트리에 없다(task 「요소마다」 대 레지스트리 6개) | 승인자 | 여섯 개만 달아도 되면 승인한다. 더 필요하면 S3 CR 로 Key 를 등록한다 |

## 1. 가정·전제

- A1: 공개 시그니처는 `context/TASK-0a.md` 2절 그대로다. `createApiHandler` 의 인자 이름·필수 여부를 바꾸지 않는다. `renderSchoolIndexPage`·`renderSchoolSitemap`·`schoolPageUri`·`uxKeyAttribute` 도 그대로 둔다.
- A2: 라우팅은 `shelf_router` 가 아니라 `(method, path)` 를 직접 가르는 함수 하나다. 로그의 `routeTemplate` 은 `/api/schools/search`·`/api/schools/lookup`·`/api/calendar`·`/api/preregistrations`·`/schools/:code`·`/sitemap-schools.xml` 상수 문자열로 고정한다. 매칭 안 된 요청은 `unmatched` 로 적어 요청 경로 문자열이 로그에 들어갈 길을 없앤다.
- A3: 로그는 요청 하나에 `logger.request` 한 번이고 응답이 정해진 뒤 바깥 래퍼에서 부른다. `errorKind` 는 오류 응답이면 응답 본문의 `error` 값과 같고 성공이면 null 이다. 요청 본문·학교 코드·이메일·검색어는 로그 인자 어디에도 넘기지 않는다.
- A4: 본문이 JSON 객체(Map)가 아니면 `bad_request`(400)다. 문자열이 아닌 `query`·`schoolCode`·`email`, bool 이 아닌 `consent`, 파싱 못 하는 `from`, `School.fromJson` 실패도 같다. `content-type` 은 검사하지 않는다.
- A5: `search` 는 `isSearchableQuery` 가 거짓이면 NEIS 를 부르지 않고 400 `query_too_short` 다. 통과하면 앞뒤 공백을 뗀 값을 `searchSchools` 에 넘긴다. `lookup` 은 `findSchool` 이 null 이면 404 `not_found` 다. 학교 코드·검색어는 응답 본문 외에는 어디에도 남기지 않는다.
- A6: `preregistrations` 는 `validateSignup` 결과가 `consentMissing` 이면 `consent_required` 이고 `invalidEmail` 이면 `invalid_email` 이다. 통과하면 `add(email)` 뒤 201 `{}` 다. `add` 가 던지면 `internal` 500 이다(재시도·중복 제거는 하지 않는다. ADR-0004 부연 12).
- A7: `/api/calendar` 는 `to = from.addDays(548)` 로 `fetchSchedule(school, from, to)` 를 한 번 부른다. `from.year..to.year` 의 `holidaysOfYear` 는 순서대로 불러 합집합을 낸다. 응답은 `PlannerCalendar(scheduleEnd: schedule.lastDate, schoolClosures: schedule.closures, holidays: 합집합).toJson()` 이다.
- A8: `UpstreamFailure` 는 어느 경로에서든 502 `{"error":"upstream"}` 다. 5초 제한은 TASK-2 의 소스 안에 있어 처리기는 시간을 재지 않는다.
- A9: 색인 페이지는 `findSchool(code)` 가 null 이면 404 `text/html`(본문은 학교 코드를 담지 않는 고정 문구)이다. 있으면 `today` 부터 548일 뒤까지 `fetchSchedule` 과 걸친 해의 공휴일로 `upcomingClosures`·`breakHints`(TASK-1)를 구해 `renderSchoolIndexPage` 에 넘긴다. 200 에만 `Cache-Control: public, max-age=3600, s-maxage=86400` 을 단다. 404·502 에는 달지 않는다.
- A10: 삽입하는 학교 이름·교육청 이름은 `HtmlEscape` 로 이스케이프한다. JSON-LD 는 `jsonEncode` 뒤 `<` 를 `<` 로 바꿔 `</script>` 로 끊기지 않게 한다. `<script>` 는 JSON-LD 하나뿐이다.
- A11: 색인 페이지 본문 골격은 brief 5.5절 `default`·`empty` 원문을 따른다. `<h1>`(`page_title`) → 학교 줄 `<p>` 「<교육청 이름> · <학교급 라벨>」 → `<h2>` 「다가오는 학교 휴업일」 + `<ul>`(`closure_item` `<li>` 또는 빈 안내 `<p>` 「다가오는 학교 휴업일이 아직 없어요」 `no_closure_message`) → `<h2>` 「함께 쉬려면 쓸 연차」 + `<ul>`(`break_hint` `<li>` 또는 「3일 이상 이어서 쉬는 날이 아직 없어요」 `no_break_message`) → `<a>` 「내 연차로 계산하기」(`calculate_link`, `href="/?school=<code>"`). 목록이 비면 `<ul>` 은 만들지 않는다. 휴업일 줄은 `<YYYY-MM-DD> (<요일>)` 이고 구간 줄은 `<시작일> ~ <끝일>, 연차 <N>일이면 함께 쉬어요` 다.
- A12: `<head>` 는 `lang="ko"`, `meta charset`, `viewport`, `<title>`, `canonical`(`schoolPageUri`), `og:title`·`og:type`·`og:url`·`og:locale`, `WebPage` JSON-LD(`name`·`url`)다. `og:image` 는 정해진 자원이 없어 두지 않는다. 360px 에서 넘치지 않게 `box-sizing:border-box` 와 본문 `max-width:40rem` + 좌우 `padding` 과 `overflow-wrap:anywhere` 만 쓴다.
- A13: `schoolPageUri(base, code)` 는 `base` 의 경로 끝 `/` 를 떼고 `/schools/<Uri.encodeComponent(code)>` 를 붙인다. 사이트맵은 `urlset`(`http://www.sitemaps.org/schemas/sitemap/0.9`)에 학교마다 `<url><loc>…</loc></url>` 이고 `<loc>` 안은 XML 이스케이프한다.
- A14: `ServerConfig.fromEnvironment(Map<String, String>)` 은 `PORT`(없으면 8080)·`NEIS_API_KEY`·`KASI_SERVICE_KEY`·`SITE_BASE_URL`(호스트가 있는 절대 URL)·`GOOGLE_CLOUD_PROJECT` 를 읽는다. 비었거나 모양이 틀리면 변수 이름(값은 아님)을 담은 `FormatException` 을 던진다. `main` 은 그 메시지를 stderr 에 쓰고 종료 코드 1 이다.
- A15: `main` 은 `clientViaApplicationDefaultCredentials(scopes: [FirestoreApi.datastoreScope])` 클라이언트로 `FirestorePreregistrationStore` 를 만든다. NEIS·특일 정보 소스는 별도 `http.Client()` 를 쓴다(인증 클라이언트에 외부 키 요청이 섞이지 않게). `shelf_io.serve(handler, InternetAddress.anyIPv4, port)` 로 띄우고 `ProcessSignal.sigterm` 이 오면 서버와 클라이언트를 닫는다. `main` 은 시험하지 않고 `dart compile exe` 로만 본다.
- A16: 이 task 는 새 화면을 띄우는 Flutter 화면 task 가 아니다. 색인 페이지는 서버가 그리는 HTML 이라 컨테이너(라우트·모달·시트) 대안 판정은 해당 없다(brief 5.6절 UXDR-0002 가 정적 페이지로 정했다). 결함 수정 task 도 아니다.
- A17: 시험 자료는 인수 테스트와 같다(`today = 2027-05-01`, 휴업일 05-03·05-04, `lastDate` 05-09, 공휴일 05-05). 단위 시험은 acceptance 폴더의 `fakes.dart`·`harness.dart` 를 import 하지 않고 시험 파일 안에 작은 가짜를 둔다(TASK-2 와 같다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/server/api_handler.dart` | 수정 | 라우팅·로그 래퍼·오류 변환·search/lookup/preregistrations/calendar·색인 페이지·사이트맵 연결 | read, qmd |
| `lib/holiday_planner/server/school_pages.dart` | 수정 | `renderSchoolIndexPage`·`renderSchoolSitemap`·`schoolPageUri` 본문 | read, qmd |
| `lib/holiday_planner/server/server_config.dart` | 신규 | 환경 변수 해석(`ServerConfig`). `bin/` 을 시험이 못 불러 `lib/` 에 둔다 | read |
| `bin/holiday_planner_server.dart` | 수정 | 설정 읽기·소스 조립·shelf_io 서버·종료 신호 | read, qmd |
| `test/holiday_planner/server/api_handler_test.dart` | 신규 | TC-002 서버·TC-034·bad_request·lookup·500 그물·로그 한 줄 | read |
| `test/holiday_planner/server/api_calendar_test.dart` | 신규 | TC-036 처리기·TC-037 서버·548일 범위·두 해에 걸친 공휴일 | read |
| `test/holiday_planner/server/school_pages_test.dart` | 신규 | TC-017·018·019 렌더 부분·빈 안내·이스케이프·JSON-LD·사이트맵 | read |
| `test/holiday_planner/server/api_school_page_route_test.dart` | 신규 | `GET /schools/<code>`·사이트맵 경로·Cache-Control·404 | read |
| `test/holiday_planner/server/api_privacy_test.dart` | 신규 | TC-033 서버 부분·TC-026 서버 쪽 키 부재 | read |
| `test/holiday_planner/server/server_config_test.dart` | 신규 | 환경 변수 해석 성공·누락·모양 오류 | read |

읽어서 실재를 확인한 근거 파일(수정 없음)은 `lib/holiday_planner/core/` 의 `break_planner.dart`·`calendar_date.dart`·`school.dart`·`planner_calendar.dart`·`validation.dart`, `lib/holiday_planner/server/` 의 `sources.dart`·`preregistration_store.dart`·`server_logger.dart`·`purge_command.dart`, `bin/purge_preregistrations.dart`(Firestore 접속 참고), `test/acceptance/toy_venture_go/` 의 인수 테스트 7파일과 `fakes.dart`·`harness.dart`, `pubspec.yaml`(`shelf`·`googleapis`·`googleapis_auth`·`http` 이미 있음)이다.

**손대지 말 것**:
- `test/acceptance/toy_venture_go/` 전부(수정 금지. 인수 테스트 단언이 계약이다).
- TASK-2 의 `sources.dart`·`preregistration_store.dart`·`server_logger.dart`·`purge_command.dart`·`bin/purge_preregistrations.dart`(소스·저장소·로거 계약).
- `lib/holiday_planner/core/`(TASK-1 소관)와 `pubspec.yaml`(의존성 편집 금지).
- `web_holiday_planner/`·`firebase.json`·`Dockerfile.holiday_planner_server`(배포·정적 파일, S6 소관).
- 인증키·요청 본문·학교 코드·이메일을 로그·응답·예외 메시지로 내보내는 코드.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | feat: API 처리기 뼈대와 학교 검색·조회·사전 등록 경로를 구현한다 | `lib/holiday_planner/server/api_handler.dart` · `test/holiday_planner/server/api_handler_test.dart` | 게이트 래퍼. 결함 종류 경계값(한 글자 대 두 글자)·판정 순서(동의 확인이 이메일 꼴 확인보다 먼저)·null 빈값(학교 없음 404)을 새로 쓰므로 새 테스트 `api_handler_test.dart` |
| 2 | feat: 계산 자료 경로와 외부 실패 502 를 구현한다 | `lib/holiday_planner/server/api_handler.dart` · `test/holiday_planner/server/api_calendar_test.dart` | 게이트 래퍼. 결함 종류 경계값(548일 끝·해가 바뀌는 공휴일 합집합)·null 빈값(`lastDate` null)을 새로 쓰므로 새 테스트 `api_calendar_test.dart` |
| 3 | feat: 학교별 색인 페이지와 사이트맵 HTML 을 만든다 | `lib/holiday_planner/server/school_pages.dart` · `test/holiday_planner/server/school_pages_test.dart` | 게이트 래퍼. 결함 종류 null 빈값(목록 비면 빈 안내)·판정 순서(`<script>` 하나만)·단위 변환(요일 라벨·날짜 문구)을 새로 쓰므로 새 테스트 `school_pages_test.dart` |
| 4 | feat: 색인 페이지·사이트맵 경로를 처리기에 잇고 로그 비노출을 확인한다 | `lib/holiday_planner/server/api_handler.dart` · `test/holiday_planner/server/api_school_page_route_test.dart` · `test/holiday_planner/server/api_privacy_test.dart` | 게이트 래퍼. 결함 종류 판정 순서(코드 모양 검사가 NEIS 호출보다 먼저)·null 빈값(404)을 새로 쓰므로 새 테스트 `api_school_page_route_test.dart`. 로그 비노출은 `api_privacy_test.dart` |
| 5 | feat: 서버 진입점이 환경 변수를 읽어 shelf 서버를 띄운다 | `lib/holiday_planner/server/server_config.dart` · `bin/holiday_planner_server.dart` · `test/holiday_planner/server/server_config_test.dart` | 게이트 래퍼. 결함 종류 null 빈값(환경 변수 누락)·경계값(PORT 기본값)을 새로 쓰므로 새 테스트 `server_config_test.dart`. 추가로 `dart compile exe bin/holiday_planner_server.dart` 를 래퍼 밖 빌드 검증으로 돌린다 |

batch 구현 요지는 다음과 같다.

- Batch 1: 바깥 래퍼가 `Stopwatch` 로 시간을 재고 안쪽 함수가 돌려준 `(Response, routeTemplate, errorKind)` 로 `logger.request` 를 한 번 부른다(A3). JSON 본문 읽기는 `_readJsonObject(Request)` 한 곳이 맡고 `FormatException` 과 비 Map 을 `_BadRequest` 로 바꾼다. 색인 페이지·사이트맵 경로는 이 batch 에서 404 로 두고 Batch 4 가 잇는다. `today` 기본값은 `CalendarDate.fromDateTime(DateTime.now().toUtc().add(Duration(hours: 9)))` 다. 줄 수가 200 을 넘으면 파일 안 비공개 함수로만 나누고 새 파일은 만들지 않는다.
- Batch 2: `_calendarFor(school, from)` 비공개 함수를 Batch 4 의 색인 페이지가 같이 쓴다(자료를 한 곳에서 만든다). `UpstreamFailure` 처리는 Batch 1 의 래퍼 `catch` 에 이미 있다.
- Batch 3: 날짜 문구는 `CalendarDate.toIso()` 와 `koreanWeekdayLabel`, 학교급은 `schoolLevelLabel`, 속성 이름은 `uxKeyAttribute` 다. 이스케이프 헬퍼 `_h(String)` 를 모든 삽입 값에 쓴다.
- Batch 4: 코드는 `RegExp(r'^/schools/([0-9A-Za-z]{1,20})$')` 로 뽑는다(A9). 모양이 안 맞으면 `findSchool` 을 부르지 않는다. 사이트맵은 `application/xml; charset=utf-8` 로 돌려준다.
- Batch 5: `main` 은 설정 해석 → 클라이언트 조립 → `shelf_io.serve` → 종료 신호 대기로 20줄 안팎이다.

각 batch 의 검증 명령은 아래 하나뿐이다. 래퍼 밖에서 테스트 러너나 analyze 를 따로 부르지 않는다. 래퍼 밖 확인 명령(래핑·파이프·리다이렉트 없이 그대로 쓴다)은 4절 시나리오 칸에 적었다.

```text
bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go
```

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | integration | `test/acceptance/toy_venture_go/school_index_page_test.dart` 의 TC-017·018(`ServerRig().handler`). 래퍼가 acceptance 태그를 빼므로 워커가 따로 돌린다: `flutter test test/acceptance/toy_venture_go/school_index_page_test.dart --plain-name "TC-toy-venture-go-01"` (017·018 이 걸리고 019 는 같은 접두라 함께 걸려 red 로 나온다. 019 는 TASK-5 뒤 green 이다) | V1: TC-toy-venture-go-017·018(integration 층)이 green 이다. 아래를 확인한다. `GET /schools/7010001` 이 200 `text/html` 이고 제목·`05.closure_item` 둘·`05.break_hint` 하나가 테스트 계획 문구와 같다. 본문에 `2027-05-08` 이 없다. `GET /sitemap-schools.xml` 에 `<loc>https://example.test/schools/7010001</loc>` 가 있다. |
| V1 | 3 | unit | `school_pages_test.dart`: `renderSchoolIndexPage(school, [05-03, 05-04], hints [05-01~05-05 days 5 leave 2], base https://example.test)` 에서 `<title>예시초등학교 재량휴업일</title>` 과 `page_title` 글자와 `closure_item` 글자 `2027-05-03 (월)`·`2027-05-04 (화)` 와 `break_hint` 글자 `2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요` 하나와 학교 줄 `서울특별시교육청 · 초등학교` 를 본다. `renderSchoolSitemap` 에 `<loc>https://example.test/schools/7010001</loc>` | V1: TC-toy-venture-go-017·018(integration 층)이 green 이다. 아래를 확인한다. `GET /schools/7010001` 이 200 `text/html` 이고 제목·`05.closure_item` 둘·`05.break_hint` 하나가 테스트 계획 문구와 같다. 본문에 `2027-05-08` 이 없다. `GET /sitemap-schools.xml` 에 `<loc>https://example.test/schools/7010001</loc>` 가 있다. |
| V1 | 4 | unit | `api_school_page_route_test.dart`: 인수 테스트 자료와 같은 가짜로 `GET /schools/7010001` → 200 · `content-type` 이 `text/html` 로 시작 · `Cache-Control` 이 `public, max-age=3600, s-maxage=86400` · `break_hint` 글자 하나 · 본문에 `2027-05-08` 없음. 모르는 코드는 404 이고 `Cache-Control` 없음. 모양이 틀린 코드(`../x`)는 `findSchool` 호출 0회 404. `GET /sitemap-schools.xml` 200 `application/xml` | V1: TC-toy-venture-go-017·018(integration 층)이 green 이다. 아래를 확인한다. `GET /schools/7010001` 이 200 `text/html` 이고 제목·`05.closure_item` 둘·`05.break_hint` 하나가 테스트 계획 문구와 같다. 본문에 `2027-05-08` 이 없다. `GET /sitemap-schools.xml` 에 `<loc>https://example.test/schools/7010001</loc>` 가 있다. |
| V2 | 1 | integration | `test/acceptance/toy_venture_go/preregistration_server_test.dart` 의 TC-034: `flutter test test/acceptance/toy_venture_go/preregistration_server_test.dart --plain-name "TC-toy-venture-go-034"`. 래퍼 밖 | V2: TC-toy-venture-go-034(integration 층)가 green 이다. 사전 등록 201 이고 `documents` 가 `[{'email': ...}]` 다. 거절 응답은 400 `consent_required`·`invalid_email`·`bad_request` 다. 그 뒤 `count()` 가 1 이다. |
| V2 | 1 | unit | `api_handler_test.dart`: TC-034 네 요청을 같은 순서로 보내 201 · `documents == [{'email': 'parent@example.com'}]` · 400 `consent_required`·`invalid_email`·`bad_request`(`not json` 과 JSON 배열 본문) · `count() == 1`. 동의 없음과 이메일 틀림이 함께면 `consent_required` | V2: TC-toy-venture-go-034(integration 층)가 green 이다. 사전 등록 201 이고 `documents` 가 `[{'email': ...}]` 다. 거절 응답은 400 `consent_required`·`invalid_email`·`bad_request` 다. 그 뒤 `count()` 가 1 이다. |
| V3 | 2 | integration | `test/acceptance/toy_venture_go/neis_source_test.dart` TC-036(후반 처리기 단언 포함): `flutter test test/acceptance/toy_venture_go/neis_source_test.dart --plain-name "TC-toy-venture-go-036"`. 래퍼 밖 | V3: TC-toy-venture-go-036·037(integration 층)의 처리기 단언이 green 이다. `/api/calendar` 가 `scheduleEnd` 2027-05-04·휴업일 둘·공휴일 05-05 를 돌려준다. `UpstreamFailure` 에서는 502 `{"error": "upstream"}` 이다. 037 의 클라이언트 단언은 TASK-4 뒤 green 이다(deferred). |
| V3 | 2 | unit | `api_calendar_test.dart`: 가짜 NEIS 가 `closures {05-03, 05-04}`·`lastDate 05-04` 이고 가짜 공휴일이 `{05-05, 05-09}` 일 때 `POST /api/calendar {school, from 2027-05-01}` → 200 이고 `PlannerCalendar.fromJson` 의 `scheduleEnd` 05-04 · 휴업일 둘 · `holidays` 에 05-05. `fetchSchedule` 인자 `to` 가 `2027-05-01` 의 548일 뒤. `from` 2027-12-20 이면 `holidaysOfYear` 호출이 2027·2028 이고 합집합이 응답에 든다. `lastDate` null 이면 `scheduleEnd` null. 가짜 NEIS 의 `failSchedule` 이면 502 `{"error":"upstream"}`. 잘못된 `from`·`school` 이면 400 `bad_request` | V3: TC-toy-venture-go-036·037(integration 층)의 처리기 단언이 green 이다. `/api/calendar` 가 `scheduleEnd` 2027-05-04·휴업일 둘·공휴일 05-05 를 돌려준다. `UpstreamFailure` 에서는 502 `{"error": "upstream"}` 이다. 037 의 클라이언트 단언은 TASK-4 뒤 green 이다(deferred). |
| V3 | 2 | out-of-scope | TC-037 의 클라이언트 단언(`PlannerOffline`·`PlannerServerError`)은 `HttpPlannerApi` 가 필요하다. task V3 가 TASK-4 뒤 green(deferred)이라고 적었다. 이 task 뒤에도 TC-037 은 통째로 red 이고 서버 502 단언은 위 unit 행이 대신 본다 | V3: TC-toy-venture-go-036·037(integration 층)의 처리기 단언이 green 이다. `/api/calendar` 가 `scheduleEnd` 2027-05-04·휴업일 둘·공휴일 05-05 를 돌려준다. `UpstreamFailure` 에서는 502 `{"error": "upstream"}` 이다. 037 의 클라이언트 단언은 TASK-4 뒤 green 이다(deferred). |
| V4 | 4 | unit | `api_privacy_test.dart`: TC-033 서버 부분을 복제한다. 검색(`예시초`)·조회·계산·사전 등록(`parent@example.com`)·`GET /schools/7010001`·외부 실패 계산을 차례로 보낸 뒤 `logger.lines` 를 이어 붙인 문자열에 `7010001`·`예시초등학교`·`예시초`·`parent@example.com` 이 0회. 줄이 비어 있지 않아야 하고 외부 실패 줄에 `upstream` 이 있다. 모든 줄이 키 `routeTemplate`·`status`·`elapsedMs`(와 `errorKind`)만 가진 JSON 이다 | V4: TC-toy-venture-go-033(integration 층)의 서버 부분에서 `logger.lines` 에 `'7010001'`·`'예시초등학교'`·`'예시초'`·`'parent@example.com'` 이 0회 나온다. 화면 부분은 TASK-10 뒤 green 이다(deferred). |
| V4 | 4 | out-of-scope | TC-033 인수 테스트는 화면 흐름(`driveSixEventFlow`)을 서버 단언보다 먼저 돌리는 `testWidgets` 하나다. 화면 부분이 TASK-10 뒤 green(deferred)이라는 task V4 문구대로 이 task 뒤에도 통째로 red 다. 서버 부분은 위 unit 행이 본다 | V4: TC-toy-venture-go-033(integration 층)의 서버 부분에서 `logger.lines` 에 `'7010001'`·`'예시초등학교'`·`'예시초'`·`'parent@example.com'` 이 0회 나온다. 화면 부분은 TASK-10 뒤 green 이다(deferred). |
| V5 | 1 | unit | `api_handler_test.dart`: TC-002 서버 부분. `POST /api/schools/search {"query":"예"}` → 400 `{"error":"query_too_short"}` · 가짜 `searchCalls` 비어 있음. 공백만(`"  "`)과 한 글자 앞뒤 공백(`" 예 "`)도 400 이다. `" 예시 "` 는 200 이고 NEIS 에는 앞뒤를 뗀 `예시` 가 간다 | V5: 아래 서버 단언이 green 이다. 각 TC 의 화면 단언은 TASK-5 뒤 green 이다(deferred). TC-toy-venture-go-002(widget 층): `POST /api/schools/search {"query":"예"}` 가 400 `query_too_short` 이고 `fakeNeis.searchSchools` 0회다. |
| V5 | 3 | unit | `school_pages_test.dart`: TC-019 렌더 부분. `calculate_link` `<a>` 의 `href` 가 `/?school=7010001` 이고 글자가 `내 연차로 계산하기`. 목록이 비어도 같다. 인수 테스트와 같은 정규식으로 읽는다 | V5: 아래 서버 단언이 green 이다. 각 TC 의 화면 단언은 TASK-5 뒤 green 이다(deferred). TC-toy-venture-go-019(widget 층): `renderSchoolIndexPage` 의 `05.calculate_link` href 가 `/?school=7010001` 이다. |
| V5 | 4 | unit | `api_privacy_test.dart`: TC-026 서버 쪽. 실제 `HttpNeisSource`·`HttpKasiHolidaySource`(키 `NEIS-TEST-KEY-1234`·`KASI-TEST-KEY-5678` 외부 응답은 `MockClient` 고정)를 넣은 처리기에 검색·조회·계산·`GET /schools/7010001` 을 보내 응답 본문 넷에 두 키가 없다. 외부 실패(`MockClient` 가 `ClientException`)로 얻은 502 본문에도 없다. `mock` 이 받은 요청 호스트는 `open.neis.go.kr`·`apis.data.go.kr` 뿐이다 | V5: 아래 서버 단언이 green 이다. 각 TC 의 화면 단언은 TASK-5 뒤 green 이다(deferred). TC-toy-venture-go-026(integration 층): 서버 응답 본문에 인증키 문자열이 없다. |
| V5 | 1 | out-of-scope | 각 TC 의 화면 단언은 task V5 가 TASK-5 뒤 green(deferred)이라고 적었다. TC-002·TC-019 의 `testWidgets` 와 TC-026 의 `HttpPlannerApi` 호출 부분은 이 task 뒤에도 통째로 red 이고 서버 단언은 위 unit 행이 대신 본다 | V5: 아래 서버 단언이 green 이다. 각 TC 의 화면 단언은 TASK-5 뒤 green 이다(deferred). |
| V6 | 5 | static | 래퍼 안의 `flutter analyze`(batch 마다 오류·경고 0건). 래퍼 밖 빌드 검증으로 `dart compile exe bin/holiday_planner_server.dart -o /tmp/holiday_planner_server` 를 Batch 5 뒤 한 번 돌려 종료 코드 0 을 확인한다(산출물 실행 파일은 저장소에 두지 않는다) | V6: `dart compile exe bin/holiday_planner_server.dart` 가 성공한다. `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층). |
| V6 | 5 | unit | `server_config_test.dart`: 필수 변수 다섯이 다 있으면 `ServerConfig` 값이 맞다. `PORT` 가 없으면 8080. `NEIS_API_KEY`·`KASI_SERVICE_KEY`·`SITE_BASE_URL`·`GOOGLE_CLOUD_PROJECT` 가 하나 비면 그 이름이 든 `FormatException`. `SITE_BASE_URL` 이 상대 경로면 거절. 예외 메시지에 키 값이 없다 | V6: `dart compile exe bin/holiday_planner_server.dart` 가 성공한다. `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층). |

## 5. 리스크·트레이드오프

- 리스크: 인수 테스트 다섯(TC-002·019·026·033·037)이 이 task 뒤에도 red 라서 V3·V4·V5 의 「green」 주장이 단위 복제에만 기대는 것이다. 대응: 복제 시험은 같은 요청·같은 자료로 같은 단언을 쓴다. 인수 웨이브(TASK-4·5·10 뒤)에서 원본이 돌면 어긋남이 드러난다.
- 리스크: 로그에 요청 값이 섞이는 것(NFR-03). 대응: A2·A3 대로 템플릿은 상수이고 `errorKind` 는 고정 목록이다. `api_privacy_test.dart` 가 모든 줄의 키 집합과 비밀 문자열 0회를 단언한다. 404 본문도 코드를 담지 않는다(A9).
- 리스크: 인증키가 응답으로 새는 것. 대응: 처리기는 `UpstreamFailure` 만 받고 502 본문은 `{"error":"upstream"}` 고정이다. `internal` 그물도 예외 문자열을 응답·로그에 싣지 않는다. 시험이 `ClientException` 으로 얻은 502 본문의 키 부재를 단언한다.
- 리스크: 색인 페이지 요청마다 외부 API 를 부르므로 크롤러가 몰리면 한도를 쓴다. 대응: `Cache-Control`(`s-maxage=86400`)이 Hosting CDN 에서 막는다. 공휴일은 TASK-2 가 24시간 서버 캐시를 한다. 학교 일정 서버 캐시는 만들지 않는다(task 에 없음).
- 리스크: `allSchools()` 결과가 사이트맵 한 파일의 50,000 URL 한도를 넘을 수 있다. 대응: 이 task 는 분할하지 않는다. 실제 NEIS 자료의 규모는 확인하지 못했다. 넘으면 후속 task 에서 사이트맵 index 로 나눈다.
- 리스크: 요청 본문 크기 제한을 두지 않는다. 대응: 본문이 작은 경로뿐이라 non-goal 로 둔다. 배포 쪽 제한은 S6 에서 본다.
- 리스크: `today` 기본값 UTC+9 가정이 틀리면 자정 직후 하루가 어긋난다. 대응: `today` 인자로 주입할 수 있다. 판정 요약 4번에 올렸다.
- 공용 심볼 fan-in: 이 task 는 `createApiHandler`·`renderSchoolIndexPage`·`renderSchoolSitemap`·`schoolPageUri`·`uxKeyAttribute` 의 시그니처를 바꾸지 않고 스텁 본문만 채운다. 호출처는 인수 테스트 `harness.dart`(`ServerRig`)·`api_boundary_test.dart`·`school_index_page_test.dart` 와 Batch 5 의 `bin` 뿐이다(5곳 이하). graphify skip 사유: 시그니처 불변이고 이 worktree 에서는 graphify MCP 가 hook 으로 막혀 있다. 대신 인수 테스트 세 파일을 Read 로 열어 사용 형태를 확인했다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
비어 있다는 것 자체가 미실행 신호다. 조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit test/holiday_planner/server/api_handler_test.dart (TC-034 네 요청 복제)<br>V2 integration(acceptance TC-034) 미실행 — 위임 지시가 테스트 러너 직접 호출을 금지해 래퍼 밖 명령을 못 돌림, 메인이 확인 필요<br>V5 충족 · unit 같은 파일 (TC-002 서버 부분). V5 화면 단언은 out-of-scope<br>게이트: GATE_VERIFY_RESULT=green tests_run=132 | skip: createApiHandler 시그니처 불변(스텁 본문만 채움), worktree 에서 graphify MCP 차단. 호출처는 harness.dart ServerRig 등 5곳 이하 | 판별자: `searchSchools(query.trim())` 를 `searchSchools(query)` 로 되돌림 → 「앞뒤 공백을 떼면 두 글자인 검색어는 200 이고 뗀 값이 NEIS 로 간다」 red (Expected ['예시'] Actual [' 예시 ']), 복구 후 green | 테스트: test/holiday_planner/server/api_handler_test.dart ← V2·V5 — 케이스 12개 / 경계값 3·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0 (나머지 6개는 오류 응답·로그 판정: 형식 검사 2·500 그물 1·로그 3)<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>모킹: NEIS 가짜 ← V5, 저장소 장애 가짜 ← 500 그물(상한 3 미만: 가짜 NEIS·공휴일·저장소 3개이나 공휴일은 호출되지 않는 자리 채움)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · unit test/holiday_planner/server/api_calendar_test.dart (TC-036 처리기 단언, 548일 범위, 해가 바뀌는 공휴일 합집합, lastDate null, 502, 400)<br>V3 integration(acceptance TC-036) 미실행 — 위임 지시가 인수 테스트 직접 실행을 메인 몫으로 둠<br>V3 TC-037 클라이언트 단언은 out-of-scope<br>게이트: GATE_VERIFY_RESULT=green tests_run=139 | skip: createApiHandler 시그니처 불변(비공개 `_calendar` 추가뿐), worktree 에서 graphify MCP 차단 | 판별자: `_calendarSpanDays` 548 을 547 로 되돌림 → 「시작일 548일 뒤까지 학교 일정을 한 번 조회한다」 red (Expected 2028-10-30 Actual 2028-10-29), 복구 후 green | 테스트: test/holiday_planner/server/api_calendar_test.dart ← V3 — 케이스 7개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 4개는 응답 값 1·해 걸침 합집합 1·오류 변환 2)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>모킹: NEIS·공휴일 가짜 2개(상한 3 미만)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 렌더 부분 충족 · unit test/holiday_planner/server/school_pages_test.dart (제목·학교 줄·휴업일 둘·구간 하나·사이트맵 loc). V1 integration(acceptance TC-017·018) 미실행 — 위임 지시가 인수 테스트 직접 실행을 메인 몫으로 둠<br>V5 렌더 부분 충족 · unit 같은 파일 (TC-019 calculate_link href `/?school=7010001`·글자). 화면 단언은 out-of-scope<br>게이트: GATE_VERIFY_RESULT=green tests_run=147 | skip: 공용 심볼 시그니처 불변(스텁 본문만 채움), worktree 에서 graphify MCP 차단. 호출처는 harness.dart ServerRig·school_index_page_test.dart 등 5곳 이하 | 판별자 1: 휴업일 목록이 비었는지 보는 조건을 `false` 로 바꿈 → 「휴업일과 구간이 모두 없으면 두 안내 문구가 나오고 목록은 만들지 않는다」 red (Expected ['다가오는 학교 휴업일이 아직 없어요'] Actual []), 복구 후 green<br>판별자 2: JSON-LD 의 `<` 이스케이프가 빠진 첫 실행에서 「학교 이름에 꺾쇠와 앰퍼샌드가 있으면…」·「…script 요소는 구조화 데이터 하나뿐이다」 두 테스트가 red, 고친 뒤 green | 테스트: test/holiday_planner/server/school_pages_test.dart ← V1·V5 — 케이스 8개 / 경계값 0·단위 변환 1·판정 순서 1·null 빈값 1·화면 동작 0 (나머지 5개는 렌더 값 2·링크 1·이스케이프 1·사이트맵 주소 2 중 사이트맵·주소 문자열 조립)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>모킹: 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 서버 부분 충족 · unit test/holiday_planner/server/api_school_page_route_test.dart (200 html·Cache-Control·휴업일 둘·구간 하나·05-08 없음·사이트맵 xml·404·모양 오류 시 findSchool 0회). V1 integration(acceptance TC-017·018) 미실행 — 위임 지시가 인수 테스트 직접 실행을 메인 몫으로 둠<br>V4 서버 부분 충족 · unit test/holiday_planner/server/api_privacy_test.dart (TC-033 서버 부분, 로그 여섯 줄에 비밀 문자열 0회, 키 집합 확인). 화면 부분은 out-of-scope<br>V5 서버 부분 충족 · unit 같은 파일 (TC-026 서버 쪽, 응답 본문 넷과 502 본문에 인증키 없음, 외부 호스트 둘뿐)<br>게이트: GATE_VERIFY_RESULT=green tests_run=158 | skip: 공용 심볼 시그니처 불변(비공개 함수 추가뿐), worktree 에서 graphify MCP 차단. 호출처는 harness.dart ServerRig 등 5곳 이하 | 판별자: 색인 페이지 로그 경로 틀 `'/schools/:code'` 를 `'/$path'`(코드 포함)로 되돌림 → 「색인 페이지 요청의 로그에는 경로 틀 /schools/:code 만 남는다」와 「TC-033 요청을 여러 종류 보내도 서버 로그에…」 두 개가 red (Actual routeTemplate "/schools/7010001"), 복구 후 green | 테스트: test/holiday_planner/server/api_school_page_route_test.dart ← V1 — 케이스 8개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0 (나머지 5개는 응답 값 2·오류 변환 1·사이트맵 1·로그 경로 틀 1 중 로그·응답 판정)<br>테스트: test/holiday_planner/server/api_privacy_test.dart ← V4·V5 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (모두 로그·응답에 값이 새는지 보는 비노출 판정)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V 대응. 결함 종류 합계는 케이스 수와 다름(비노출·응답 판정은 다섯 종류 밖이나 V4·V5 요구)<br>모킹: NEIS·공휴일 가짜 2개(상한 3 미만), privacy 의 MockClient 는 외부 경계 하나<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V6 static 충족 · 래퍼 안 flutter analyze 오류·경고 0건 (GATE_VERIFY_RESULT=green tests_run=165)<br>V6 빌드 `dart compile exe bin/holiday_planner_server.dart -o .dart_tool/holiday_planner_server` 미실행 — 워커의 Bash 권한이 거부해 돌리지 못함, 메인이 돌려야 함 (satisfied 보류)<br>V6 unit 충족 · test/holiday_planner/server/server_config_test.dart (변수 다섯 해석·PORT 기본값·경계·누락·공백·상대 경로·메시지에 키 없음) | skip: 새 파일 `server_config.dart` 신규 심볼뿐 기존 export 변경 없음, worktree 에서 graphify MCP 차단 | 판별자: `_required` 의 `value.isEmpty` 검사를 제거 → 「NEIS_API_KEY 가 공백뿐이면 비었다고 보고 오류를 낸다」 red (FormatException 이 던져지지 않았다), 복구 후 green | 테스트: test/holiday_planner/server/server_config_test.dart ← V6 — 케이스 7개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0 (나머지 1개는 정상 전체 해석, 오류 메시지 키 비노출 1은 null 빈값 쪽 오류 판정으로 셈)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 변수 누락 반복은 하나만 남김(KASI), 모두 V 대응<br>모킹: 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 메인 확인(2026-10-28 재개 세션): 위 표에서 워커가 못 돌린 래퍼 밖 명령을 메인이 돌렸다.
  - V6 빌드: `dart compile exe bin/holiday_planner_server.dart -o .dart_tool/holiday_planner_server` 성공(실행 파일은 `.dart_tool/` 아래라 커밋하지 않는다).
  - V2: 인수 TC-034 green. V3: 인수 TC-036 green.
  - V1: 인수 TC-017·018 green. 같은 명령에 걸린 TC-019 는 106줄 앱 화면 단언(`lookupCalls`)에서 red 이고 href·글자 단언(99·100줄)은 통과했다. 화면 단언은 TASK-5 뒤 green(deferred)이다.
  - 게이트 래퍼: `GATE_VERIFY_RESULT=green tests_run=165 skipped=0`.
- 새 단위 시험에는 `acceptance` 태그를 붙이지 않는다. 래퍼가 이 태그를 빼므로 붙이면 시험이 게이트에 안 보인다.
- 시험 이름 앞머리에 대응하는 TC-ID 를 두면 인수 테스트와 짝이 보인다. `/?school=<code>` 를 받는 동작은 TASK-5 소관이고 이 task 는 링크 문자열만 만든다.
