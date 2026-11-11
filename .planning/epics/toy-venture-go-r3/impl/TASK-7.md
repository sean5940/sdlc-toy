<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-7
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-7.md
  - .planning/epics/toy-venture-go-r3/context/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 SEO 파일 — 메타·Open Graph·JSON-LD·sitemap·robots·llms.txt 를 바뀐 안내 페이지에 맞춘다

## 판정 요약

- 만드는 것: 안내 페이지 설명(`meta description`·`og:description`·`WebPage` JSON-LD `description`)에서 「자료 기준일 {빌드 날}」 을 빼고 「일부 학년만 쉬는 날은 따로 모았어요.」 를 더한다. `llms.txt` 안내 페이지 묶음 설명에 일부 학년 목록과 NEIS 자료 날짜를 알리는 한 줄을 더한다. 파일 3개 수정, batch 1개.
- 지금 판정할 것: 아래 한 건이다. task V·brief 와 다르게 가는 결정은 없다.
  - (1) 설명의 「자료 기준일 {빌드 날}」 을 날짜로 바꾸지 않고 뺐다. TASK-6 뒤 본문 도장은 NEIS 자료 날짜(fixture 에서 2027-04-28)를 보이는데 설명은 빌드 날(2027-05-01)을 「자료 기준일」 로 적어 두 날짜가 어긋났다. ADR-0007 2절 부연 15 가 자료 날짜를 본문에만 두라고 해 설명에 자료 날짜를 옮기지도 않았다. 그래서 `guideDescription`·`guideMetadata` 의 `builtOn` 인자가 빠졌다. 빌드 날은 `WebPage` 의 `dateModified` 에 그대로 있다.
- 남은 위험: 생산 주체(각 `page.tsx` 의 `generateMetadata`, `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/route.ts`)는 그대로다. `page.tsx` 는 `guideMetadata` 호출 인자 하나만 바뀌었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 「어긋나지 않는다」 의 기준은 설명 문장이 본문에 없는 사실이나 본문과 다른 날짜를 말하지 않는 것이다.
- A2: 일부 학년 목록은 그런 날이 있을 때만 보인다(TASK-6). 설명은 「따로 모았어요」 로 써 목록이 없는 학교에서도 거짓이 되지 않게 했다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/holiday-planner-web/src/build/seo.ts` | `guideDescription` 문구와 `builtOn` 인자 제거, `guideMetadata` 인자 제거, `llmsText` 한 줄 추가 |
| `apps/holiday-planner-web/app/schools/[schoolCode]/page.tsx` | `guideMetadata` 호출에서 `builtOn` 제거 |
| `apps/holiday-planner-web/src/build/seo.test.ts` | 단위 시험 2개 추가, 기존 1개 호출 인자 수정 |

## 3. Commit 로드맵

| batch | 내용 | 검증 |
|---|---|---|
| 1 | 위 세 파일 | V1~V4 |

## 4. 검증 매핑

| V | 층 | 시험·확인 |
|---|---|---|
| V1 | static | `build:fixture` 뒤 `seo_static.py --base-url https://example.test apps/holiday-planner-web/out` |
| V2 | static | `out/sitemap.xml`·`out/robots.txt`·`out/llms.txt` 직접 확인 |
| V3 | integration | `e2e/acceptance/r3/guidePage.spec.ts` TC-013 |
| V4 | static | `out/index.html`·`out/about.html`·`out/schools/7010001.html` 문구·canonical·`og:url` 확인 |

## 5. 리스크·트레이드오프

- 검색 결과 설명에서 날짜가 빠진다. 날짜를 설명에 두면 빌드 날과 자료 날짜 중 하나를 골라야 하고 어느 쪽이든 본문 도장이나 ADR 과 어긋난다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `build:fixture` 종료 0, `seo_static.py` 결과 `RESULT tool=seo_static rc=0 errors=0 warnings=0`(task V 의 명령은 `--base-url` 이 없어 인자 오류로 끝나 `--base-url https://example.test` 를 붙였다). V2 충족 · sitemap `<loc>` 넷(`/`·`/about`·`/schools/7010001`·`/schools/7010004`), `/result`·`/report` 없음, robots `Disallow: /api/`·`/result`·`/report` 와 `Sitemap: https://example.test/sitemap.xml`, `out/llms.txt` 있음. V3 충족 · 같은 빌드에서 `test:e2e -- e2e/acceptance/r3/guidePage.spec.ts` TC-013·014 2 passed. V4 충족 · `index.html` 에 「가족 연휴 계산기」, `about.html` 에 「학교 공지로 날짜를 확인하세요」·`"@type":"FAQPage"`, `schools/7010001.html` 에 `06.data_date`·`06.school_notice`, 세 HTML 의 canonical·`og:url` 이 `https://example.test` 로 시작. 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=281 skipped=0`. 빌드가 바꾼 `tsconfig.json`·`next-env.d.ts` 는 원래 판으로 되돌려 커밋에 넣지 않음 | skip: 시그니처가 바뀐 `guideDescription`·`guideMetadata` 의 호출처는 `seo.ts`·`page.tsx`·`seo.test.ts` 셋(단일 디렉토리 Grep), typecheck green | 구현 전에 새 시험 2개를 먼저 써서 돌림 → 2개 red(설명 문구 불일치, llms.txt 줄 없음), `GATE_PARTIAL_RESULT=red`. 구현 뒤 green | - 테스트: apps/holiday-planner-web/src/build/seo.test.ts ← V4·V2 보조 — 케이스 2개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: `안내 페이지 설명은 일부 학년만 쉬는 날을 말하고 빌드 날을 자료 기준일로 적지 않는다`, `llms.txt 안내 페이지 설명은 일부 학년만 쉬는 날과 NEIS 자료 날짜를 함께 알린다`<br>- 케이스 판단: 메타 설명과 `WebPage` 설명이 같은 문장인지, 빌드 날이 설명에 없는지 한 시험에서 봄<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V2·V3 충족 · 리뷰 지적(llms.txt 새 줄이 자료 날짜를 늘 적은 것처럼 말하지만 적재 시각을 모르는 학교는 「자료 날짜를 확인하지 못했어요」 를 보임)에 문구를 「...를 알면 함께 적었어요」 로 고침. 재빌드 뒤 `seo_static.py` errors=0, TC-013·014 2 passed, 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=281 skipped=0`. 빌드 부산물 `tsconfig.json`·`next-env.d.ts` 와 작업 중 바뀐 `analysis_options.yaml`(`web/**` 줄)은 커밋에 넣지 않음 | skip: 문자열 상수만 바뀜 | 시험 기대값을 새 문구로 먼저 바꿔 옛 구현에서 red 를 본 것은 아님(문구 교체라 기대값과 구현을 같이 고침) | - 테스트: apps/holiday-planner-web/src/build/seo.test.ts ← V2 보조 — 기존 케이스 1개 기대값 수정 / 화면 동작 0<br>- 테스트 이름: `llms.txt 안내 페이지 설명은 일부 학년만 쉬는 날과 NEIS 자료 날짜를 함께 알린다`<br>주석 문체: 해당 없음 |
| r2-1(S6 되돌림 2회차) | 7절 표와 같다 · 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=281 skipped=0` | 7절 표와 같다 | 7절 표와 같다(건너뛰기 줄을 빼면 red) | - 테스트: apps/holiday-planner-web/src/build/guideData.test.ts ← S6 빌드 시간 초과 — 케이스 3개 추가<br>- 테스트 이름: `학교마다 학사일정이 실패하면 빠진 학교가 목록의 1% 를 넘는 순간 남은 학교에 요청을 보내지 않고 멈춘다`, `멈춘 오류 메시지에는 실패 종류만 있고 학교 이름과 코드가 없다`, `progressEvery 곳마다 받은 학교 수와 빠진 학교 수를 로그로 남긴다` |
| r3-1(S6 되돌림 3회차) | 8절 표와 같다 | 8절 표와 같다 | 8절 표와 같다 | - 테스트: apps/holiday-planner-web/src/build/seo.test.ts ← S6 SEO 중복 제목·설명 — 케이스 4개 추가<br>- 테스트 이름: `이름이 하나뿐인 학교는 이름만 쓴다`, `교육청이 다른 같은 이름 학교는 교육청 이름을 붙여 제목과 설명이 서로 다르다`, `같은 교육청 안에서도 이름이 겹치면 학교 코드까지 붙인다`, `WebPage JSON-LD 는 넘겨 준 표시 이름으로 name·description 을 쓴다` |
| r2-리뷰 반영 | 리뷰 권고(동시 요청 여러 개일 때 멈춤 경계를 고정한 시험 없음, 학사일정 단계 메시지 누출 단언 없음)에 시험만 보강. 구현 그대로 · 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=281 skipped=0` | skip: 시험만 바뀜 | 구현은 이미 red 를 본 줄이라 다시 보지 않음 | - 테스트: apps/holiday-planner-web/src/build/guideData.test.ts ← S6 빌드 시간 초과 — 케이스 1개 추가, 기존 1개 단언 2개 추가<br>- 테스트 이름: `동시에 여러 곳을 받을 때도 1% 를 넘으면 진행 중이던 요청까지만 보내고 멈춘다` |

## 7. S6 되돌림 2회차 판(-r2)

### 판정 요약

- 고친 것: 빌드가 운영 서버에서 안내 데이터를 받을 때 빠진 학교가 목록의 1% 를 넘는 순간 남은 학교에 요청을 보내지 않고 멈춘다. 멈출 때 실패 종류(단계·HTTP 상태 또는 오류 이름)와 건수를 오류 메시지에 적는다. 1000곳마다 진행 로그를 남긴다. 파일 2개(`src/build/guideData.ts`·`src/build/guideData.test.ts`).
- 확인한 원인: 로컬에서 운영 서버를 상대로 `npm run build` 를 두 번 돌렸다. 고치기 전 빌드는 40분이 지나도 「Collecting page data」 에서 끝나지 않았고 디스크 cache 파일도 생기지 않았다(응답을 다 받지 못함). 고친 뒤 빌드는 곧바로 `빠진 학교 144곳이 목록 12060곳의 1% 를 넘어 450곳에서 멈췄습니다(학사일정 HTTP 502 144건)` 로 멈췄다. 학교 조회 실패는 0건이다. 운영 `/api/calendar` 가 초등학교 상당수에 502(서버가 NEIS 호출 실패를 바꾼 응답)를 돌려주고, 웹은 학교마다 재시도 대기(1+2+4초)를 쌓아 30분을 넘긴 것이다.
- 지금 판정할 것: 서버 502 의 원인이다. 웹 쪽 수정은 30분 시간 초과를 몇 분 안의 분명한 실패로 바꿀 뿐이고 TC-101 은 서버가 고쳐져야 통과한다. 후보는 둘이다. (가) 이번 반복에서 서버 `fetchSchedule` 에 더한 `_textOf` 가 NEIS 행의 문자열이 아닌 칸(숫자 등)에 `UpstreamFailure` 를 던진다. 같은 NEIS 키로 부르는 학교 조회(`schoolInfo`)는 실패가 없고 학사일정 일부만 실패해 자료에 따라 갈리는 (가) 쪽이 유력하다. 다만 서비스가 달라 (나) 를 지우지는 못한다. (나) NEIS 학사일정 서비스 쪽 제한·오류. 운영 Cloud Run 로그나 NEIS 원 응답으로 가려야 하는데 이 세션에서는 운영 서버를 직접 부르는 명령이 막혀 확인하지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 운영 `/api/calendar` 502 원인 | 사람(서버 소유) | Cloud Run 로그로 실패 학교의 NEIS 응답을 보고 서버를 고친 뒤 재배포하고 S6 를 다시 돌린다 |

### 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| r2-1 | V1 · `build:fixture` 성공(학교 두 곳 페이지 생성). V3 충족 · 같은 빌드에서 `test:e2e -- e2e/acceptance/r3/guidePage.spec.ts` TC-013·014 2 passed. V2·V4 · fixture 갈래 코드는 바뀌지 않음. 운영 빌드 · 고치기 전 40분 넘게 멈춤, 고친 뒤 `학사일정 HTTP 502 144건` 으로 곧바로 멈춤. 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=281 skipped=0`. 빌드 부산물 `tsconfig.json`·`next-env.d.ts` 는 원래 판으로 되돌림 | skip: `createApiGuideDataSource` 시그니처는 선택 옵션 둘만 더했고 호출처는 `guideData.ts` 안 한 곳 | 건너뛰기 줄(`if (overLimit()) return null;`)을 Edit 로 잠시 빼고 돌림 → 「1% 를 넘는 순간 멈춘다」 시험 red(학교 조회 1000번, 기대 11번), `GATE_PARTIAL_RESULT=red`. 되돌린 뒤 green | - 테스트: apps/holiday-planner-web/src/build/guideData.test.ts ← S6 빌드 시간 초과 — 케이스 3개 추가 / 경계값 1(목록 1% 경계 11곳째) · 화면 동작 0<br>- 테스트 이름: `학교마다 학사일정이 실패하면 빠진 학교가 목록의 1% 를 넘는 순간 남은 학교에 요청을 보내지 않고 멈춘다`, `멈춘 오류 메시지에는 실패 종류만 있고 학교 이름과 코드가 없다`, `progressEvery 곳마다 받은 학교 수와 빠진 학교 수를 로그로 남긴다`<br>주석 문체: 직역·의인화·자리 0건 |

## 8. S6 되돌림 3회차 판(-r3)

### 판정 요약

- 고친 것: 운영 빌드의 학교별 안내 페이지 1023쪽이 앞선 페이지와 같은 `<title>`·`meta description` 을 썼다. 두 문장이 학교 이름만으로 만들어져 교육청이 다른 같은 이름 학교(「중앙초등학교」 등)끼리 겹친 것이다. 이름이 겹치는 학교에만 교육청 이름을 괄호로 붙이고(`중앙초등학교(서울특별시교육청)`), 같은 교육청 안에서도 겹치면 학교 코드까지 붙인다. 이름이 하나뿐인 학교의 제목·설명은 그대로다. 같은 표시 이름을 `WebPage` JSON-LD 의 `name`·`description` 에도 쓴다. 본문 머리글(`06.page_title`)은 학교 이름 그대로 둔다.
- 생산 주체는 그대로다(`page.tsx` 의 `generateMetadata`, `seo.ts`). `seo.ts` 에 `guideSchoolLabel` 을 더하고 `guideWebPageJsonLd` 에 필수 인자 `label` 을 더했다.
- 지금 판정할 것: 겹치는 학교의 제목 꼴(`이름(교육청 이름)`)이다. ADR-0007 7절은 제목 문구를 정하지 않아 가장 짧게 구별되는 꼴을 골랐다.
- 남은 위험: fixture 에는 이름이 겹치는 학교가 없어 `seo_static.py` 로는 이번 결함을 재현하지 못했다. 운영 자료로 빌드하는 명령은 이 세션에서 막혀 있어 겹침 해소는 단위 시험과 S6 재실행으로 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

### 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| r3-1 | V1 충족 · `build:fixture` 성공, `seo_static.py --base-url https://example.test` 결과 `rc=0 errors=0 warnings=0`. V2 충족 · sitemap `<loc>` 넷(`/`·`/about`·`/schools/7010001`·`/schools/7010004`), robots `Disallow: /api/`·`/result`·`/report` 와 `Sitemap: https://example.test/sitemap.xml`, `out/llms.txt` 있음. V3 충족 · 같은 빌드에서 TC-013·014 2 passed. V4 충족 · `index.html` 「가족 연휴 계산기」, `about.html` 「학교 공지로 날짜를 확인하세요」·`"@type":"FAQPage"`, `schools/7010001.html` 에 `06.data_date`·`06.school_notice`, canonical·`og:url` 이 `https://example.test` 로 시작. `7010001` 제목은 `예시초등학교 재량휴업일과 방학 - 가족 연휴 계산기` 로 그대로. 빌드 부산물 `tsconfig.json`·`next-env.d.ts` 는 원래 판으로 되돌림 | skip: `guideWebPageJsonLd` 는 선택 인자만 더했고 호출처는 `page.tsx`·`seo.test.ts` 둘(단일 디렉토리 Grep) | 구현 전에 새 시험 4개를 먼저 써서 돌림 → 4개 red(`guideSchoolLabel` 없음, JSON-LD name 에 교육청 없음), `GATE_PARTIAL_RESULT=red`. 구현 뒤 green | - 테스트: apps/holiday-planner-web/src/build/seo.test.ts ← S6 SEO 중복 제목·설명 — 케이스 4개 추가 / 경계값 1(같은 교육청 안 겹침) · 화면 동작 0<br>- 테스트 이름: `이름이 하나뿐인 학교는 이름만 쓴다`, `교육청이 다른 같은 이름 학교는 교육청 이름을 붙여 제목과 설명이 서로 다르다`, `같은 교육청 안에서도 이름이 겹치면 학교 코드까지 붙인다`, `WebPage JSON-LD 는 넘겨 준 표시 이름으로 name·description 을 쓴다`<br>주석 문체: 직역·의인화·자리 0건 |
| r3-리뷰 반영 | 리뷰 권고 둘을 반영. (1) `guideWebPageJsonLd` 의 `label` 을 필수 인자로 바꿔 호출부가 표시 이름을 빼먹으면 컴파일 오류가 나게 함. `guideMetadata` 첫 인자 이름도 `label` 로 바꿈. (2) 이름이 섞인 목록에서 제목·설명이 모두 다른지 보는 성질 시험과 없는 학교 코드 시험을 더함. 전체 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=290 skipped=0`, seo 시험 부분 실행 `GATE_PARTIAL_RESULT=green`. 게이트가 남긴 `analysis_options.yaml`(`web/**` 줄)은 커밋에 넣지 않음 | skip: 호출처는 `page.tsx`·`seo.test.ts` 둘(단일 디렉토리 Grep), typecheck 로 확인 | 새 시험은 이미 고친 구현 위에 더한 회귀 방지라 red 를 따로 보지 않음 | - 테스트: apps/holiday-planner-web/src/build/seo.test.ts ← S6 SEO 중복 제목·설명 — 케이스 2개 추가, 기존 3개 호출 인자 수정 / 경계값 1(없는 코드)<br>- 테스트 이름: `이름이 섞인 목록에서 모든 학교의 제목과 설명이 서로 다르다`, `목록에 없는 학교 코드는 표시 이름을 만들지 않고 멈춘다` |

## N. Notes

- `seo_static.py` 는 allowlist 밖이라는 task Notes 와 달리 이번 세션에서 돌았다.
- -r2 판: 운영 서버를 직접 재는 `curl`·`node <스크립트>` 는 거부됐다. 원인은 `next build` 로그로만 확인했다.
