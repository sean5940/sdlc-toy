<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-2
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-2.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 브라우저 API 클라이언트와 저장소

## 판정 요약

- 만드는 것: `apps/holiday-planner-web/src/api/plannerApi.ts` 의 `createHttpPlannerApi` 와 `src/storage/plannerStore.ts` 의 두 저장소 몸통을 채우고 같은 디렉토리에 단위 시험 둘을 둔다. UI task 가 아니다(화면 없음). 공개 시그니처는 `context/TASK-0a.md` 2절 그대로 둔다. `PlannerServerError` 에 상태 코드를 받는 생성자만 더했다(인자 생략 시 `null`).
- 지금 판정할 것: 없음. 응답 꼴 해석(A2)과 본문 해석 실패의 `status`(A4)는 무인 모드의 관습적 선택이고 1절에 적었다. task V·brief·ADR 사본과 어긋나는 결정은 없다.
- 남은 위험: (1) 검색 응답 꼴이 서버(`{"schools": [...]}`)와 e2e 가짜 응답(맨 배열)에서 다르다. 클라이언트가 둘 다 받게 했다. e2e 쪽을 서버 꼴로 맞출지는 QA 몫이다. (2) `POST /api/reports` 는 서버에 없어 운영에서는 404 → `PlannerServerError(404)` 로 끝난다(ADR-0005 N절 그대로).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 요청은 모두 `POST`, `content-type: application/json`, 본문은 `JSON.stringify`. URL 은 `${baseUrl}${경로}` 이고 쿼리를 붙이지 않는다. `baseUrl` 기본 `''`(같은 출처), `timeoutMs` 기본 10000, `isOnline` 기본은 `navigator.onLine !== false`(`navigator` 가 없으면 참). 주입한 `isOnline` 이 던지면 연결된 것으로 보고 요청 결과로 가른다(리뷰 반영).
- A2: 응답 꼴은 서버 `lib/holiday_planner/server/api_handler.dart` 를 정본으로 읽었다. 검색은 `{"schools": [School...]}`, lookup 은 `{"school": School}`, calendar 는 `PlannerCalendar` 객체 그대로다. e2e 가짜 응답(`e2e/acceptance/e2eHelpers.ts`)은 검색을 맨 배열로 준다. 그래서 검색은 둘 다 받고 lookup 도 학교 객체만 온 꼴을 받는다. 학교·학사일정 꼴 확인은 TASK-1 의 `schoolFromJson`·`calendarFromJson` 을 쓴다.
- A3: 실패 분류. `isOnline()` 거짓이면 요청 없이 `PlannerOffline`. `fetchImpl` 이 던지면 `PlannerOffline` 이다. 다만 시간 초과로 우리가 중단한 뒤에 던진 것은 `PlannerServerError(null)` 이다. lookup 의 404 는 `null` 값이다. 그 밖의 2xx 가 아닌 상태는 `PlannerServerError(status)`.
- A4: 2xx 응답의 본문을 읽지 못하거나(깨진 JSON) 꼴이 아니면 `PlannerServerError(null)`. task 2절은 `PlannerServerError(status)` 라고 썼지만 V1 이 「깨진 JSON → `PlannerServerError(null)`」 로 짝지어 V1 을 따랐다. HTTP 상태가 오류가 아니므로 오류 상태 코드가 없다는 뜻이다.
- A5: 시간 초과는 `setTimeout` 과 `AbortController` 로 잰다. 시간이 되면 요청을 중단하고 `Promise.race` 로 곧장 `PlannerServerError(null)` 을 낸다. `fetchImpl` 이 signal 을 무시해도 기다리지 않는다. 시간은 본문 읽기까지 센다. 그 밖의 예외는 모두 `PlannerServerError(null)` 로 바꿔 밖으로 `PlannerApiError` 만 낸다.
- A6: `preregister`·`submitReport` 는 2xx 면 본문을 읽지 않는다(서버 201 `{}`, e2e 201·204 빈 본문).
- A7: 저장소. `createLocalStoragePlannerStore(storage?)` 는 인자가 없으면 전역 `localStorage` 를 쓴다(없거나 접근이 던지면 저장하지 않는 저장소). 학교는 `JSON.stringify(school)`, 동의는 문자열 그대로. 읽기가 던지거나 JSON 이 깨졌거나 `schoolFromJson` 을 통과하지 못하거나 동의 값이 두 값이 아니면 `null`. 쓰기가 던지면(사생활 보호 모드·용량) 조용히 버린다. task 는 쓰기 실패를 정하지 않았고 화면 흐름을 끊지 않는 쪽을 골랐다.
- A8: `createMemoryPlannerStore` 는 `Map` 위에 같은 문자열 꼴로 둔다. 저장소마다 값을 따로 갖고 `localStorage` 를 건드리지 않는다.
- A9: 단위 시험은 `src/api/plannerApi.test.ts`·`src/storage/plannerStore.test.ts`. 이름에 인수 TC-ID 를 달지 않는다(TASK-1 마지막 커밋의 관례).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/api/plannerApi.ts` | 수정 | 스텁 몸통 구현, `PlannerServerError` 생성자 | read |
| `apps/holiday-planner-web/src/api/plannerApi.test.ts` | 신규 | 다섯 메서드 경로·본문, 실패 분류, 시간 초과 | 신규 |
| `apps/holiday-planner-web/src/storage/plannerStore.ts` | 수정 | 두 저장소 구현 | read |
| `apps/holiday-planner-web/src/storage/plannerStore.test.ts` | 신규 | 저장·다시 읽기, 깨진 값, 키 이름 | 신규 |

호출자: `createHttpPlannerApi` 는 인수 테스트 `alertPanel.test.tsx`·`requestStates.test.tsx` 가, `createMemoryPlannerStore` 는 `acceptanceHelpers.tsx`·`aboutConsent`·`leaveDays`·`consentAnalytics`·`requestStates` 가 import 한다(Grep 으로 확인). 시그니처는 그대로다.

## 3. Commit 로드맵

게이트·테스트는 이 래퍼로만 돌린다. 테스트 러너·analyze 를 직접 부르거나 감싸지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | HTTP API 클라이언트 | `src/api/plannerApi.ts`, `src/api/plannerApi.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` |
| 2 | 학교·동의 저장소 | `src/storage/plannerStore.ts`, `src/storage/plannerStore.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `plannerApi.test.ts`: 다섯 메서드의 방법·경로·JSON 본문, lookup 404 → `null`, `isOnline` 거짓·`TypeError` → `PlannerOffline`, 500 → `status 500`, 깨진 JSON·꼴 오류 → `status null`, 시간 초과 → `status null` 과 signal 중단. 래퍼 green | `plannerApi` 단위 시험이 지나고 CIC-0008 이 green |
| V2 | 2 | unit | `plannerStore.test.ts`: 저장·다시 읽기, 깨진 JSON·꼴 오류 → `null`, 두 키 이름, 저장소 예외 삼킴. 래퍼 green | `plannerStore` 단위 시험이 지난다 |
| V3 | 1 | widget | 인수 파일의 HTTP 층 단언(alertPanel 84~97줄, requestStates 197~206줄)은 화면 단언(`openResult`·검색 칸) 뒤에 있어 파일째 돌리면 화면 미구현으로 그 앞에서 멈춘다. 그래서 그 줄을 그대로 옮긴 임시 탐침 파일을 돌려 확인하고 지운다 | TC-016·033 (다) HTTP 층 단언이 지난다. 화면 단언은 TASK-5·7 까지 red(deferred) |
| V4 | 1~2 | static | 래퍼 안 typecheck·lint 0건. `src` 아래 `fetch(` 는 `src/api/plannerApi.ts` 한 곳(Grep) | 정적 검사 0건, `fetch(` 위치 |

## 5. 리스크·트레이드오프

- 리스크 1: 응답 꼴 불일치(A2). 서버 꼴과 e2e 가짜 꼴을 모두 받게 해 지금은 둘 다 돈다. 한쪽으로 맞추면 관대한 해석은 지워도 된다.
- 리스크 2: 인수 테스트의 HTTP 층 단언은 화면이 생기기 전까지 CI 에서 닿지 않는다. 같은 내용을 단위 시험이 고정한다.
- 트레이드오프: 쓰기 실패를 버려 저장 실패가 드러나지 않는다. 저장은 다음 방문 편의라 화면을 막는 쪽보다 낫다고 봤다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit apps/holiday-planner-web/src/api/plannerApi.test.ts 19개 통과(리뷰 뒤 본문 읽기 시간 초과·기본 `isOnline`·`isOnline` 예외 3개 추가) (래퍼 `GATE_VERIFY_RESULT=green checks=6`). V3 충족(HTTP 층 범위) · widget 탐침에 alertPanel 84~97줄과 requestStates 197~206줄을 그대로 옮겨 2개 통과. 인수 파일째로는 7개 실패이고 실패 위치는 모두 `openResult`·`school_search_input` 요소 없음(화면 미구현). V4 충족 · static 래퍼 안 typecheck·lint 0건, `fetch(` 는 `src/api/plannerApi.ts` 64줄 한 곳 | skip: export 시그니처는 그대로이고 스텁 몸통만 채움. 호출자는 2절 열거로 갈음 | 미실행: 구현과 시험을 같이 썼고 되돌려 보지 않음 | 테스트: plannerApi.test.ts ← V1·V3 — 케이스 19개 / 경계값 2·단위 변환 0·판정 순서 3·null 빈값 4·화면 동작 0<br>테스트 이름: 제목 19개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 19개 = 케이스 19개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · unit apps/holiday-planner-web/src/storage/plannerStore.test.ts 8개 통과(리뷰 뒤 키 상수만 보던 중복 시험 1개 삭제. 두 키 이름은 저장 시험이 `Object.keys(localStorage)` 로 본다) (래퍼 `GATE_VERIFY_RESULT=green checks=6`). V4 충족 · static 래퍼 안 typecheck·lint 0건 | skip: export 시그니처는 그대로이고 스텁 몸통만 채움 | 미실행: 구현과 시험을 같이 썼고 되돌려 보지 않음 | 테스트: plannerStore.test.ts ← V2 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- V3 탐침 파일(`src/api/httpLayerProbe.test.ts`)은 확인 뒤 `git add` → `git rm -f` 로 지웠고 커밋하지 않았다.
