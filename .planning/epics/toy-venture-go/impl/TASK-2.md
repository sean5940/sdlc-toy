<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-2
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 외부 API 소스·사전 등록 저장소·서버 로거·폐기 명령

## 판정 요약

- 만드는 것: 스텁인 `HttpNeisSource`·`HttpKasiHolidaySource`·`FirestorePreregistrationStore`·`InMemoryPreregistrationStore`·`StdoutServerLogger`·`RecordingServerLogger` 본문을 채운다. 폐기 명령은 주입형 `runPurge` 와 얇은 `main` 으로 나눠 만든다. 단위 시험 5파일을 `test/holiday_planner/server/` 아래에 새로 둔다.
- 지금 판정할 것:
  1. ADR-0004 6절과 task 2절에 없는 추가 3건이다. (a) 신규 파일 `lib/holiday_planner/server/purge_command.dart` 에 `runPurge` 를 둔다. `bin/` 은 `package:` 로 import 할 수 없어 단위 시험이 닿으려면 `lib/` 에 있어야 한다. `bin/purge_preregistrations.dart` 는 Firestore 접속만 맡는다. (b) `HttpNeisSource` 에 선택 인자 `timeout`(기본 5초)을 더하고 `HttpKasiHolidaySource` 에는 `timeout`·`now` 를 더한다. 기존 호출은 그대로 컴파일된다. (c) 폐기 명령의 프로젝트 ID 는 `--project` 를 먼저 읽고 없으면 환경변수 `GOOGLE_CLOUD_PROJECT` 를 쓴다. 둘 다 없으면 종료 코드 2 다.
  2. NEIS 오류 처리를 추정으로 정했다. 응답 `RESULT.CODE` 가 `INFO-200`(자료 없음)이면 빈 결과이고 `INFO-000` 이면 정상이다. 그 밖의 `ERROR-*`·HTTP 비2xx·깨진 JSON·타임아웃은 `UpstreamFailure` 다. brief 와 task 에는 코드별 처리가 없다.
  3. V2·V4 의 TASK-3 이후 단언은 `out-of-scope` 행으로 뺐다. task V 문구가 스스로 TASK-3 뒤에 green 이라고 적었다.
- 남은 위험: 게이트 래퍼가 `--exclude-tags acceptance` 로 돌아서 TC-030·035·036·026 인수 테스트 자체는 래퍼가 돌리지 않는다. 같은 단언을 새 단위 시험이 복제해 래퍼가 보게 했다. 그래도 인수 테스트 green 은 워커가 래퍼 밖에서 확인하지 못하고 인수 웨이브에서 확인된다. 실제 NEIS·특일 정보 응답 꼴은 문서 기준으로만 맞췄다(task 3절이 시험은 고정 응답이라고 적었다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| NEIS `RESULT.CODE` 별 처리(INFO-200 은 빈 결과 · 그 밖의 ERROR 는 UpstreamFailure) | 승인자 | 이 가정이 맞으면 승인한다. 다르면 코드별 표를 알려 준다 |

## 1. 가정·전제

- A1: 공개 시그니처는 `context/TASK-0a.md` 2절 그대로다. 선택 named 인자 추가만 허용하고 필수 인자와 반환형은 바꾸지 않는다.
- A2: 외부 실패는 전부 `const UpstreamFailure()` 로 바꿔 던진다. 원본 예외를 `cause` 로 싣지 않는다. `http.ClientException.toString()` 이 요청 URL(키 쿼리 포함)을 담기 때문이다. `UpstreamFailure` 에는 필드를 더하지 않는다.
- A3: 인증키는 `Uri(queryParameters: ...)` 로만 붙인다(NEIS `KEY` · 특일 정보 `serviceKey`). 요청 URL 문자열은 예외 메시지·로그·반환값 어디에도 넣지 않는다. 특일 정보 키는 공공데이터포털의 디코딩된 값을 받는다고 가정한다. 쿼리 인코딩은 `Uri` 가 한다.
- A4: NEIS 엔드포인트는 `https://open.neis.go.kr/hub/schoolInfo` 와 `https://open.neis.go.kr/hub/SchoolSchedule` 이다. 공통 쿼리는 `Type=json`·`pIndex`·`pSize=1000` 이다. `searchSchools` 는 `SCHUL_NM` 을 쓴다. `findSchool` 은 `SD_SCHUL_CODE` 를 쓴다. `fetchSchedule` 은 `ATPT_OFCDC_SC_CODE`(=`school.officeCode`)·`SD_SCHUL_CODE`·`AA_FROM_YMD`·`AA_TO_YMD`(yyyyMMdd)를 쓴다. 인수 테스트 `api_boundary_test.dart` 53~54행이 호스트와 `path.contains('SchoolSchedule')` 로 응답을 가르므로 경로 이름을 이 철자로 맞춘다.
- A5: 특일 정보는 `https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo` 이고 쿼리는 `solYear`·`numOfRows=100`·`_type=json` 이다. 응답 `response.body.items.item` 은 목록이거나 단일 객체이거나 빈 문자열(`items: ""`)일 수 있어 셋을 다 받는다. `locdate`(정수 또는 문자열 yyyyMMdd)와 `isHoliday == 'Y'` 로 걸러 `CalendarDate` 집합을 만든다. `header.resultCode` 가 `00` 이 아니면 UpstreamFailure 다.
- A6: `allSchools` 는 `pSize=1000` 으로 `pIndex` 를 올려 가며 받는다. 한 쪽의 행 수가 1000 미만이면 멈춘다. 쪽 수 상한은 50 이고 상한에 닿으면 UpstreamFailure 다. 응답이 끝없이 이어져도 멈추게 하려는 장치다.
- A7: 학교급은 `SCHUL_KND_SC_NM` 이 `초등학교`·`중학교`·`고등학교` 일 때만 남긴다. 유치원·특수학교 같은 나머지는 조용히 버린다. 필수 필드가 빠진 행은 응답 형식 오류로 보아 UpstreamFailure 다.
- A8: 공휴일 캐시는 연도 키 `Map` 이고 항목은 값과 저장 시각이다. 24시간이 안 지났으면 외부를 부르지 않는다. 실패는 캐시하지 않는다. 호출자가 집합을 고쳐도 캐시가 오염되지 않게 복사본을 돌려준다.
- A9: Firestore 저장소는 `projects/{projectId}/databases/(default)/documents` 아래 컬렉션 `preregistrations` 를 쓴다. `add` 는 `createDocument`(문서 ID 자동)를 쓴다. `count` 와 `deleteAll` 은 `list`(`mask_fieldPaths: ['email']` · `pageSize` 300)를 쓴다. `deleteAll` 은 목록을 읽고 문서마다 `delete` 한 뒤 빈 쪽이 나올 때까지 첫 쪽부터 다시 읽는다. 지우면서 `pageToken` 을 따르면 문서를 건너뛰기 때문이다. 문서 하나의 삭제가 실패하면 예외를 그대로 올리고 부분 삭제 개수는 돌려주지 않는다.
- A10: 로그 한 줄은 `routeTemplate`·`status`·`elapsedMs` 세 키를 항상 갖고 `errorKind` 는 null 이 아닐 때만 키를 둔다. Cloud Logging 의 `severity` 키는 V5 가 키를 네 개로 못박았으므로 넣지 않는다. `StdoutServerLogger` 는 `dart:io` 의 `stdout.writeln` 에 쓴다. 시험이 대신 받을 수 있게 선택 인자 `sink` 를 둔다.
- A11: 이 task 는 화면을 새로 띄우지 않으므로 컨테이너 대안 판정은 해당 없다. 결함 수정 task 도 아니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/server/sources.dart` | 수정 | `HttpNeisSource`·`HttpKasiHolidaySource` 본문 구현 · `UpstreamFailure` 변환 · 5초 제한 · 공휴일 24시간 캐시 | read |
| `lib/holiday_planner/server/preregistration_store.dart` | 수정 | Firestore REST 저장소와 InMemory 저장소 본문 구현 | read |
| `lib/holiday_planner/server/server_logger.dart` | 수정 | JSON 한 줄 인코딩 · stdout 출력 · 기록용 `lines` | read |
| `lib/holiday_planner/server/purge_command.dart` | 신규 | 주입형 `runPurge(args, ...)`. 단위 시험이 `bin/` 에 닿지 못해 분리한다 | read |
| `bin/purge_preregistrations.dart` | 수정 | ADC 로 Firestore 에 접속해 `runPurge` 를 부르는 `main` 만 둔다 | read |
| `test/holiday_planner/server/server_logger_test.dart` | 신규 | V5 JSON 한 줄과 키 집합 | read |
| `test/holiday_planner/server/http_neis_source_test.dart` | 신규 | V1·V2·V4 단위 복제 · 실패 변환 · URL 비노출 | read |
| `test/holiday_planner/server/http_kasi_holiday_source_test.dart` | 신규 | `isHoliday == Y` 만 · 24시간 캐시 · 실패 변환 | read |
| `test/holiday_planner/server/preregistration_store_test.dart` | 신규 | V3 InMemory 와 Firestore(MockClient) 저장소 | read |
| `test/holiday_planner/server/purge_command_test.dart` | 신규 | V3 `--yes` 없으면 종료 코드 2 · 저장소 미접촉 · `'<n> deleted'` | read |

읽어서 실재를 확인한 근거 파일(수정 없음)은 다음과 같다. `test/acceptance/toy_venture_go/` 의 `neis_source_test.dart`·`preregistration_server_test.dart`·`api_boundary_test.dart`·`privacy_log_test.dart`·`fakes.dart`·`harness.dart`, `lib/holiday_planner/core/school.dart`, `ultra.config.json`, `pubspec.yaml`. `pubspec.yaml` 에 `http`·`googleapis ^17`·`googleapis_auth ^2.3.5` 가 이미 있다.

**손대지 말 것**:
- `test/acceptance/toy_venture_go/` 전부(수정 금지).
- `lib/holiday_planner/core/` 와 `lib/holiday_planner/server/api_handler.dart`(TASK-3 몫).
- `pubspec.yaml`(의존성 편집 금지. 필요한 패키지는 이미 들어 있다).
- 인증키(`apiKey`·`serviceKey`)가 응답이나 로그나 예외 메시지로 나가는 코드.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | feat: 서버 로거를 JSON 한 줄로 구현한다 | `lib/holiday_planner/server/server_logger.dart` · `test/holiday_planner/server/server_logger_test.dart` | 게이트 래퍼. 결함 종류 null 빈값(errorKind 없을 때 키 생략)을 새로 쓰므로 새 테스트 `server_logger_test.dart` |
| 2 | feat: NEIS 학교 검색·학사일정 소스를 구현한다 | `lib/holiday_planner/server/sources.dart` · `test/holiday_planner/server/http_neis_source_test.dart` | 게이트 래퍼. 결함 종류 경계값(유치원 제외 · 마지막 날)·null 빈값(자료 없음)·판정 순서(INFO-200 대 ERROR)를 새로 쓰므로 새 테스트 `http_neis_source_test.dart` |
| 3 | feat: 공휴일 소스와 24시간 캐시를 구현한다 | `lib/holiday_planner/server/sources.dart` · `test/holiday_planner/server/http_kasi_holiday_source_test.dart` | 게이트 래퍼. 결함 종류 경계값(23시간 59분 · 24시간)과 판정(`Y` 만)을 새로 쓰므로 새 테스트 `http_kasi_holiday_source_test.dart` |
| 4 | feat: 사전 등록 저장소를 Firestore·메모리로 구현한다 | `lib/holiday_planner/server/preregistration_store.dart` · `test/holiday_planner/server/preregistration_store_test.dart` | 게이트 래퍼. 결함 종류 null 빈값(빈 컬렉션)과 경계값(여러 쪽 삭제)을 새로 쓰므로 새 테스트 `preregistration_store_test.dart` |
| 5 | feat: 사전 등록 폐기 명령을 구현한다 | `lib/holiday_planner/server/purge_command.dart` · `bin/purge_preregistrations.dart` · `test/holiday_planner/server/purge_command_test.dart` | 게이트 래퍼. 결함 종류 판정 순서(`--yes` 확인이 저장소 접속보다 먼저)를 새로 쓰므로 새 테스트 `purge_command_test.dart` |

batch 구현 요지는 다음과 같다.

- Batch 1: 비공개 함수 `_encode(routeTemplate, status, elapsed, errorKind)` 가 `jsonEncode` 한 줄을 만든다. `elapsedMs` 는 `elapsed.inMilliseconds` 다. `StdoutServerLogger({void Function(String)? sink})` 는 sink 가 없으면 `stdout.writeln` 에 쓴다. `RecordingServerLogger` 는 내부 리스트에 쌓고 `lines` 는 `List.unmodifiable` 로 돌려준다.
- Batch 2: `_getJson(Uri, Duration timeout)` 헬퍼가 `client.get(uri).timeout(timeout)` 뒤에 상태 코드와 JSON 해석을 한다. `TimeoutException`·`http.ClientException`·`FormatException`·`TypeError` 등 모든 실패를 `throw const UpstreamFailure()` 로 바꾼다. Batch 3 이 같은 헬퍼를 쓴다(파일 안 비공개 함수). NEIS 본문은 `{서비스이름: [ {head: [...]}, {row: [...]} ]}` 꼴이다. `head` 의 둘째 요소 `RESULT.CODE` 로 판정한다. 행이 없으면(`INFO-200` 이거나 `row` 키 없음) 빈 결과다.
- Batch 3: 연도별 캐시와 `now` 주입(`DateTime Function() now = DateTime.now`)이다. 파싱은 A5 를 따른다. `numOfRows=100` 이라 한 해 공휴일이 한 쪽에 다 들어온다.
- Batch 4: Firestore 호출은 A9 를 따른다. `FirestoreApi` 를 `MockClient` 로 감싼 시험이므로 요청 경로와 본문 필드(`fields.email.stringValue`)를 단언한다. InMemory 의 `documents` 는 `{'email': email}` 맵 목록이고 읽기 전용 사본이다.
- Batch 5: `Future<int> runPurge(List<String> args, {required Future<PreregistrationStore> Function(String projectId) openStore, required void Function(String) out, void Function(String)? err, String? defaultProjectId})` 가 종료 코드를 돌려준다. 순서는 먼저 `--yes` 없음이면 `err` 에 안내하고 2 를 돌려준다. 다음으로 프로젝트 ID 없음이면 2 다. 그다음 `openStore` 를 부르고 `deleteAll()` 한 뒤 `out('$n deleted')` 한 줄을 쓰고 0 을 돌려준다. `bin` 의 `main` 은 `clientViaApplicationDefaultCredentials(scopes: [FirestoreApi.datastoreScope])` 로 클라이언트를 만든다. `runPurge` 결과를 `exitCode` 에 넣고 `finally` 에서 클라이언트를 닫는다.

각 batch 의 검증 명령은 아래 하나뿐이다. 래퍼 밖에서 테스트 러너나 analyze 를 따로 부르지 않는다.

```text
bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/toy-venture-go-TASK-1
```

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `test/acceptance/toy_venture_go/neis_source_test.dart` TC-035. 래퍼가 acceptance 태그를 빼므로 워커가 돌리지 못한다. 인수 웨이브에서 확인한다 | V1: 인수 테스트 TC-toy-venture-go-035(integration 층)가 green 이다. 고정 `schoolInfo` 응답 넷에서 유치원을 뺀 셋이 elementary·middle·high 로 나오고, `officeCode` 가 `B10` 이다. |
| V1 | 2 | unit | `http_neis_source_test.dart`: 유치원을 포함한 응답 넷에서 셋이 남고 level 순서가 맞으며 `officeCode` 가 모두 `B10` 이고 유치원 이름이 없다 | V1: 인수 테스트 TC-toy-venture-go-035(integration 층)가 green 이다. 고정 `schoolInfo` 응답 넷에서 유치원을 뺀 셋이 elementary·middle·high 로 나오고, `officeCode` 가 `B10` 이다. |
| V2 | 2 | integration | `neis_source_test.dart` TC-036 의 `fetchSchedule` 단언(`closures` {05-03, 05-04} · `lastDate` 2027-05-04). 래퍼 밖이다 | V2: TC-toy-venture-go-036(integration 층)의 `HttpNeisSource.fetchSchedule` 단언이 green 이다. `closures` 가 {05-03, 05-04}, `lastDate` 가 2027-05-04 다. 처리기 단언은 TASK-3 뒤 green 이다(deferred). |
| V2 | 2 | unit | `http_neis_source_test.dart`: 세 행(휴업일 둘 · 해당없음 하나)에서 `closures` {05-03, 05-04} 와 `lastDate` 2027-05-04 가 나온다. 자료 없음(INFO-200)이면 `closures` 가 비고 `lastDate` 는 null 이다 | V2: TC-toy-venture-go-036(integration 층)의 `HttpNeisSource.fetchSchedule` 단언이 green 이다. `closures` 가 {05-03, 05-04}, `lastDate` 가 2027-05-04 다. 처리기 단언은 TASK-3 뒤 green 이다(deferred). |
| V2 | 2 | out-of-scope | TC-036 후반의 `/api/calendar` 처리기 단언은 task V2 가 TASK-3 뒤 green(deferred)이라고 적었다. 이 task 에서는 red 로 남아도 정상이다 | V2: TC-toy-venture-go-036(integration 층)의 `HttpNeisSource.fetchSchedule` 단언이 green 이다. `closures` 가 {05-03, 05-04}, `lastDate` 가 2027-05-04 다. 처리기 단언은 TASK-3 뒤 green 이다(deferred). |
| V3 | 4 | integration | `preregistration_server_test.dart` TC-030(InMemory 셋을 넣고 `deleteAll()` 은 3 · `count()` 는 0 · `documents` 는 빔). 래퍼 밖이다 | V3: TC-toy-venture-go-030(integration 층)이 green 이다. `InMemoryPreregistrationStore` 에 셋을 넣고 `deleteAll()` 하면 3 을 돌려주고 `count()` 가 0 이다. `bin/purge_preregistrations.dart` 가 같은 `deleteAll()` 을 부른다. `--yes` 없이 실행하면 종료 코드 2 이고 저장소를 건드리지 않는다. |
| V3 | 4 | unit | `preregistration_store_test.dart`: InMemory 에 셋을 넣고 `deleteAll` 3 · `count` 0 · `documents` 빔. 빈 저장소의 `deleteAll` 은 0. Firestore 는 MockClient 로 여러 쪽(pageToken) 목록을 지우고 개수를 돌려주는지 단언한다 | V3: TC-toy-venture-go-030(integration 층)이 green 이다. `InMemoryPreregistrationStore` 에 셋을 넣고 `deleteAll()` 하면 3 을 돌려주고 `count()` 가 0 이다. `bin/purge_preregistrations.dart` 가 같은 `deleteAll()` 을 부른다. `--yes` 없이 실행하면 종료 코드 2 이고 저장소를 건드리지 않는다. |
| V3 | 5 | unit | `purge_command_test.dart`: 호출을 기록하는 가짜 저장소로 세 경우를 본다. `--yes` 가 있으면 `deleteAll` 1회 · `out` 에 `'3 deleted'` 한 줄만 · 코드 0. `--yes` 가 없으면 코드 2 · `openStore` 미호출. `--project` 도 기본값도 없으면 코드 2 | V3: TC-toy-venture-go-030(integration 층)이 green 이다. `InMemoryPreregistrationStore` 에 셋을 넣고 `deleteAll()` 하면 3 을 돌려주고 `count()` 가 0 이다. `bin/purge_preregistrations.dart` 가 같은 `deleteAll()` 을 부른다. `--yes` 없이 실행하면 종료 코드 2 이고 저장소를 건드리지 않는다. |
| V4 | 2 | unit | `http_neis_source_test.dart`: MockClient 가 받은 요청에서 키가 쿼리 `KEY` 에만 있고 경로와 헤더에는 없다. 서버 오류 500 · ClientException · 타임아웃을 일으켜 던져진 `UpstreamFailure` 의 `toString()` 에 키 문자열과 호스트가 없다 | V4: TC-toy-venture-go-026(integration 층)의 서버 쪽 키 단언(응답 본문에 `NEIS-TEST-KEY-1234`·`KASI-TEST-KEY-5678` 이 없음)이 TASK-3 뒤 green 이 되도록 한다. 두 소스는 키를 쿼리로만 붙인다. 예외 메시지와 로그에 요청 URL 을 싣지 않는다. |
| V4 | 3 | unit | `http_kasi_holiday_source_test.dart`: 위와 같은 방식으로 `serviceKey` 가 쿼리에만 있고 실패 예외 문자열에 키와 호스트가 없다 | V4: TC-toy-venture-go-026(integration 층)의 서버 쪽 키 단언(응답 본문에 `NEIS-TEST-KEY-1234`·`KASI-TEST-KEY-5678` 이 없음)이 TASK-3 뒤 green 이 되도록 한다. 두 소스는 키를 쿼리로만 붙인다. 예외 메시지와 로그에 요청 URL 을 싣지 않는다. |
| V4 | 2 | out-of-scope | TC-026 서버 쪽 키 단언은 `createApiHandler` 가 있어야 돈다. task V4 가 TASK-3 뒤 green 이라고 적었다 | V4: TC-toy-venture-go-026(integration 층)의 서버 쪽 키 단언(응답 본문에 `NEIS-TEST-KEY-1234`·`KASI-TEST-KEY-5678` 이 없음)이 TASK-3 뒤 green 이 되도록 한다. 두 소스는 키를 쿼리로만 붙인다. 예외 메시지와 로그에 요청 URL 을 싣지 않는다. |
| V5 | 1 | unit | `server_logger_test.dart`: `RecordingServerLogger` 에 `errorKind` 가 있는 요청과 없는 요청을 넣고 `lines` 각 줄을 `jsonDecode` 해 Map 임을 본다. 키 집합이 `routeTemplate`·`status`·`elapsedMs` 이거나 여기에 `errorKind` 를 더한 것 밖에 없다. `StdoutServerLogger(sink:)` 가 같은 문자열을 받는다 | V5: 단위 시험(`flutter test --exclude-tags acceptance ...`, unit 층)으로 아래를 확인한다. `RecordingServerLogger.lines` 의 한 줄이 JSON 이다. 키가 `routeTemplate`·`status`·`elapsedMs`·`errorKind` 밖에 없다. |
| V6 | 1~5 | static | 게이트 래퍼 안의 `flutter analyze`(batch 마다 0건) | V6: `flutter analyze` 가 오류·경고 0건이다(CIC-0001). |

## 5. 리스크·트레이드오프

- 리스크: 인증키가 `http.ClientException` 이나 `TimeoutException` 의 문자열을 거쳐 새는 것이다. 대응: A2 대로 원본 예외를 버리고 `const UpstreamFailure()` 만 던진다. 시험이 세 종류 실패 모두에서 `toString()` 에 키와 호스트가 없음을 단언한다.
- 리스크: TASK-3 처리기는 `UpstreamFailure` 만 잡아 502 를 내므로 다른 예외 종류가 새어 나가면 500 이 난다. 대응: 소스 안의 헬퍼가 모든 실패를 삼켜 `UpstreamFailure` 로 통일한다.
- 리스크: 래퍼가 acceptance 를 돌리지 않아 V1~V3 의 integration 행이 이 task 안에서 확인되지 않는다. 대응: 같은 고정 응답 꼴을 단위 시험이 직접 만들어 쓴다. acceptance 폴더의 `fakes.dart` 를 import 하지 않아 폴더 의존을 만들지 않는다. 꼴이 어긋나면 인수 웨이브에서 드러난다.
- 리스크: 5초 시험이 느려지는 것이다. 대응: `timeout` 선택 인자를 시험에서 20ms 로 줄이고 끝나지 않는 `Completer` 로 응답을 만든다. 기본값 5초는 상수 하나로 둔다.
- 리스크: 공휴일 캐시가 프로세스 메모리라 Cloud Run 인스턴스마다 따로 있다. 대응: ADR-0004 부연 5 가 정한 설계라 그대로 둔다.
- 리스크: Firestore `deleteAll` 이 대량이면 순차 `delete` 라 느리다. 대응: 사전 등록 규모가 작다고 보고 순차로 둔다. 병렬화와 `batchWrite` 는 하지 않는다.
- 리스크: `googleapis` 17 의 `firestore/v1.dart` 가 deprecated 표시다. 스텁에는 `ignore: deprecated_member_use` 가 이미 있다. 새 파일(`bin/purge_preregistrations.dart` 와 단위 시험)에서도 같은 import 에 같은 `ignore` 를 달아 analyze 0건을 지킨다.
- 공용 심볼 fan-in: `NeisSource`·`HolidaySource`·`UpstreamFailure`·`PreregistrationStore`·`ServerLogger` 는 TASK-3 처리기와 인수 테스트 `fakes.dart`·`harness.dart` 가 쓴다. 이 task 는 인터페이스 시그니처를 바꾸지 않고 구체 클래스 본문과 선택 인자만 더한다. graphify skip 사유: 수정 대상이 구체 클래스 내부 본문과 신규 파일뿐이고 이 worktree 에서는 graphify MCP 가 hook 으로 막혀 있다. 대신 `fakes.dart`(`FakeNeis`·`FakeHolidays` 193~248행)와 `harness.dart`(`ServerRig` 203~222행)를 읽어 사용 형태를 확인했다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
비어 있다는 것 자체가 미실행 신호다. 조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5 충족 · unit test/holiday_planner/server/server_logger_test.dart (게이트 래퍼 green). V6 충족 · 래퍼 안 analyze 0건 | skip: 구체 클래스 본문과 신규 비공개 함수만 바꿨고 인터페이스 시그니처는 그대로다. 이 worktree 에서 graphify MCP 가 막혀 있다 | 안 돌림 — 신규 구현이라 되돌릴 이전 판정이 없다 | - 테스트: test/holiday_planner/server/server_logger_test.dart ← V5 — 케이스 3개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 1개 삭제 — 읽기 전용 목록 케이스는 V 를 못 대서 지웠다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · unit test/holiday_planner/server/http_neis_source_test.dart (integration TC-035 는 래퍼가 acceptance 태그를 빼 못 돌림, 인수 웨이브 확인). V2 충족 · unit 같은 파일 (integration TC-036 은 래퍼 밖, 처리기 단언은 out-of-scope). V4 충족 · unit 같은 파일 (KEY 쿼리 한정 · 실패 3종 toString 에 키·호스트 없음. TC-026 서버 쪽 단언은 out-of-scope). V6 충족 · 래퍼 analyze 0건. 가정: NEIS 응답에 RESULT 코드가 없으면 정상으로 본다(고정 응답이 head 에 list_total_count 만 둔다) | skip: 구체 클래스 본문과 선택 인자 timeout 추가뿐이며 인터페이스 시그니처는 그대로다. graphify MCP 가 worktree 에서 막혀 있다 | 안 돌림 — 신규 구현이라 되돌릴 이전 판정이 없다 | - 테스트: test/holiday_planner/server/http_neis_source_test.dart ← V1·V2·V4 — 케이스 10개 / 경계값 3·단위 변환 1·판정 순서 2·null 빈값 3·화면 동작 0 (나머지 1개는 인증키가 KEY 쿼리에만 실리는지 보는 V4 직접 케이스라 다섯 종류에 안 든다)<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V4 충족 · unit test/holiday_planner/server/http_kasi_holiday_source_test.dart (serviceKey 쿼리 한정 · 실패 3종 toString 에 키·호스트 없음. TC-026 서버 쪽 단언은 out-of-scope). V6 충족 · 래퍼 analyze 0건. 가정: 특일 정보 응답에 header 가 없으면 정상으로 본다(고정 응답에 header 가 없다). 시계 인자는 lint(prefer_initializing_formals) 때문에 공개 필드 now 로 뒀다 | skip: 구체 클래스 본문과 선택 인자 timeout·now 추가뿐이며 인터페이스 시그니처는 그대로다. graphify MCP 가 worktree 에서 막혀 있다 | 안 돌림 — 신규 구현이라 되돌릴 이전 판정이 없다 | - 테스트: test/holiday_planner/server/http_kasi_holiday_source_test.dart ← V4 — 케이스 10개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (Y 만 거르기·item 객체 꼴·연도별 캐시 키·실패 비캐시·resultCode·키 쿼리·실패 변환 7개는 다섯 종류 밖이고 캐시 동작과 V4 에 직접 대응한다)<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개, 모두 task 2절의 캐시·필터·V4 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족(저장소 부분) · unit test/holiday_planner/server/preregistration_store_test.dart (InMemory 셋 → deleteAll 3 · count 0 · documents 빔, Firestore 는 MockClient 로 여러 쪽 삭제). integration TC-030 은 래퍼가 acceptance 태그를 빼 못 돌림, 인수 웨이브 확인. V6 충족 · 래퍼 analyze 0건. 가정: googleapis 17 의 documents.list/createDocument/delete 시그니처를 pub-cache 소스에서 확인했다 | skip: 구체 클래스 본문만 바꿨고 PreregistrationStore 시그니처는 그대로다. graphify MCP 가 worktree 에서 막혀 있다 | 안 돌림 — 신규 구현이라 되돌릴 이전 판정이 없다. 다만 쪽 따라가며 지우는 변이는 가짜 서버의 offset 토큰이 문서를 건너뛰게 만들어 잡도록 설계했다 | - 테스트: test/holiday_planner/server/preregistration_store_test.dart ← V3 — 케이스 6개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 2개는 InMemory 전체 삭제 흐름과 Firestore 생성 요청 꼴이라 다섯 종류 밖이고 V3 에 직접 대응한다)<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 1개 삭제 — 문서 모양만 되읽는 InMemory 케이스는 자명해서 지웠다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족 · unit test/holiday_planner/server/purge_command_test.dart (--yes 없으면 코드 2 · 저장소 미접속, --yes 면 deleteAll 1회 · '3 deleted' 한 줄 · 코드 0, 프로젝트 없으면 코드 2). bin 의 main 은 runPurge 만 부르고 같은 deleteAll 을 쓴다(analyze 로 컴파일 확인, 실제 ADC 접속은 시험하지 않음). integration TC-030 은 래퍼 밖, 인수 웨이브 확인. V6 충족 · 래퍼 analyze 0건. 가정: --project 를 먼저 읽고 없으면 GOOGLE_CLOUD_PROJECT, --yes 검사가 프로젝트 검사보다 먼저 | skip: 신규 파일이고 export 심볼은 새로 더한 runPurge 하나뿐이라 기존 caller 가 없다. graphify MCP 가 worktree 에서 막혀 있다 | 안 돌림 — 신규 구현이라 되돌릴 이전 판정이 없다 | - 테스트: test/holiday_planner/server/purge_command_test.dart ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>- 모킹: 대체한 협력자는 가짜 저장소 하나(openStore 콜백은 호출 기록용)라 상한 3 미만<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 새 단위 시험에는 `acceptance` 태그를 붙이지 않는다. 래퍼가 이 태그를 빼므로 붙이면 시험이 게이트에 안 보인다.
- 시험 이름과 주석은 동료에게 말하듯 자연스러운 한국어로 쓴다.
