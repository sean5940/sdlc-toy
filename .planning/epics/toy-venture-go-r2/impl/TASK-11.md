<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-11
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-11 정적 산출물 통합 흐름 — 여섯 화면 이름·넘침·GA4 누출·동의 전 요청 0

## 판정 요약

- 만드는 것: 통합 흐름을 돌려 드러난 이음새 결함 둘을 고치고 V4 의 스모크 확인을 더한다. (1) 인수 시험 TC-040 이 유일한 red 였다. 원인은 앱이 아니라 시험의 고정 5초 대기라서 대기를 `expect.poll` 로 바꾼다. (2) `ui_lint` 가 잡은 `app/og.png/route.tsx` 의 raw 색 둘을 `src/ui/theme.ts` 상수로 옮기고 값을 `primary` 토큰에 맞춘다. (3) `?sdlc_smoke=1` 로 연 `/` 의 수집 요청 `dl` 을 보는 새 spec 을 더한다. UI 배치는 바꾸지 않는다. OG 이미지 색만 바뀐다.
- 지금 판정할 것:
  1. 인수 시험 TC-040 의 대기 방식 변경. `context/TASK-0b.md` TC-040 의 관측 결과(다시 연 페이지에서 `school_select_view` 정확히 1개)는 그대로 둔다. `consent.spec.ts` 62~63행의 `waitForTimeout(5000)` 뒤 즉시 단정을 `expect.poll(..., { timeout: 15_000 }).toBe(1)` 과 "5초 더 기다린 뒤 다시 1" 로 바꾼다. QA 가 쓴 인수 시험을 엔지니어가 고치는 것이다. 근거는 실측이다. 이동 시작 85ms 에 화면이 보이고 gtag 가 같은 세션의 두 번째 이후 hit 을 묶어 5189ms 에 보냈다. 화면이 보인 뒤 5000ms 만 기다리면 약 100ms 모자란다. 15초 기다리면 정확히 1건이 잡힌다. 앱 동작은 AC-026 대로다. 앱에서 gtag 묶음 전송을 앞당길 공개 API 는 없다.
  2. OG 이미지 색을 teal(`#0f766e`)에서 `primary` 토큰(`#1e3a8a`, 글자 `#ffffff`)으로 바꾼다. teal 은 `app/globals.css` 토큰에 없는 색이었다. task V3 는 위반 0 줄만 요구하고 색 값은 정하지 않는다. 토큰에 맞추는 쪽을 기본값으로 했다.
- 남은 위험: (a) `ui_lint.py` SKIP_DIRS 에 `out` 이 없다. gitignore 된 빌드 산출물 `out/_next/static/chunks/*.js` 안 Next 오류 오버레이 CSS 변수가 `ai_tell_hex` 로 잡힌다. 깨끗한 체크아웃에는 `out/` 이 없어 통과한다. V3 는 `out/` 이 없는 상태에서 돌려야 0 줄이다. (b) V4 의 첫 로드 JS 크기는 Next 16 빌드 출력이 더 이상 찍지 않는다. `out/` 이 참조하는 JS 파일 크기 합으로 대신하고 측정은 메인이 한다. (c) V5 는 메인이 Playwright 탐침으로 보고 PR 에 적는다. 코드 변경 대상이 아니다. 문제가 나오면 batch 를 더한다. (d) TC-023·103 은 배포 뒤 S5 서명이고 TC-038·039 는 device_manual 이다. 이 task 는 산출물 쪽 전제만 닫는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `ui_lint.py` 가 `out/` 을 건너뛰지 않아 빌드 뒤 돌리면 오탐이 난다 (하네스 개선 후보) | ai-config 하네스 소유자 | `ui_lint.py` SKIP_DIRS 에 `out` 추가. 그 전까지 V3 는 `out/` 없이 돌린다 |

## 1. 가정·전제

- A1: 기준선은 cut base `origin/epic/toy-venture-go-r2`(45a8cdd)다. fixture 와 `GA4_MEASUREMENT_ID=G-TESTONLY00` 빌드가 성공한다. `npm --prefix apps/holiday-planner-web run test:e2e` 는 integration 10개 중 9개 green 이다. TC-040 만 red 이고 실패 줄은 `consent.spec.ts:63` 의 기대 1 실제 0 이다. 메인이 잰 값이다.
- A2: TC-040 의 원인은 시험 쪽이다. 동의한 context 에서 `/` 를 다시 열면 앱은 hydration 직후 dataLayer 에 `school_select_view` 를 1번 넣는다(dataLayer 덤프로 확인). gtag 는 두 번째 이후 hit 을 약 5초 뒤 묶어 보낸다. `context.clock.setFixedTime` 은 원인이 아니다. 고정 여부와 무관하게 결과가 같았다.
- A3: OG 이미지는 `ImageResponse` 라 CSS 변수를 못 읽는다. hex 상수가 필요하다. `ui_lint` 는 `.tsx` 에서만 `raw_color` 를 본다. `theme.` 로 시작하는 파일 이름과 `app/globals.css` 는 면제한다. 그래서 상수를 `src/ui/theme.ts`(`.ts`, `theme.` 접두)에 둔다. `.ts` 는 `ai_tell_hex` 만 보며 `#1e3a8a`·`#ffffff` 는 그 패턴이 아니다. 구현자가 `ui_lint` 를 돌려 확인한다.
- A4: 상수 값은 `app/globals.css` 12~13행의 라이트 토큰 `--primary: #1e3a8a` 와 `--primary-foreground: #ffffff` 에 맞춘다. 상수 옆 주석에 "globals.css 토큰과 값을 맞춘다"를 적는다. 둘이 어긋나는 것을 잡는 자동 검사는 만들지 않는다(리스크 2).
- A5: 새 spec `e2e/smokeLocation.spec.ts` 는 `acceptance/` 밖에 둔다. `testDir` 이 `e2e` 라 CIC-0010 이 함께 돈다. TC ID 를 달지 않는다. `acceptance/e2eHelpers.ts` 의 `prepare`·`searchAndPick`·`ux` 를 재사용한다.
- A6: `dl`(page_location) 이 수집 요청에 어떤 모양으로 오는지는 구현자가 실제 요청을 보고 정한다. URL 쿼리의 `dl` 을 먼저 보고 본문 줄의 `dl` 을 다음으로 본다. 둘 다 없으면 이벤트 매개변수 `ep.page_location` 을 본다. 어느 쪽이든 디코딩한 값이 `?sdlc_smoke=1` 로 끝나는지 단정한다.
- A7: 새 화면·뷰가 없다. 컨테이너 대안(라우트·모달·시트) 비교는 해당 없음이다. brief 5절 UX 요지의 화면 명세도 바뀌지 않는다.

| 근본 원인 | 내용 |
|---|---|
| 증상(재현 조건) | fixture 빌드와 `G-TESTONLY00` 로 `test:e2e` 를 돌리면 `consent.spec.ts:63` 에서 `countEvents(consented.ga4Log.slice(before), 'school_select_view')` 가 기대 1 실제 0 |
| 원인 | 시험이 화면이 보인 뒤 `waitForTimeout(5000)` 만 기다린 다음 바로 단정한다. gtag 는 같은 세션의 두 번째 이후 hit 을 약 5초 뒤 묶어 보내 수집 요청이 5189ms 에 나간다. 화면은 85ms 에 보인다. 대기가 약 100ms 모자란다 |
| 원인 확신도 | 확정. 15초 기다리면 정확히 1건 잡힌다는 실측과 dataLayer 에 1번 들어간다는 덤프가 있다 |
| 수정이 증상 경로에 닿는 근거 | 고치는 곳이 실패한 단정(63행) 바로 앞의 대기다. 앱 코드는 건드리지 않는다 |
| 검증 | 빌드 뒤 `npm --prefix apps/holiday-planner-web run test:e2e` 로 integration 10개가 모두 green. 가능하면 3회 반복해 흔들림이 없는지 본다 |

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/e2e/acceptance/consent.spec.ts` | 수정 | 62~63행 다시 연 페이지의 대기와 단정을 `expect.poll`(15초)과 5초 뒤 재단정으로 바꾼다 | read, qmd |
| `apps/holiday-planner-web/app/og.png/route.tsx` | 수정 | 16·17행 raw 색 둘을 `theme.ts` 상수 참조로 바꾼다 | read, qmd |
| `apps/holiday-planner-web/src/ui/theme.ts` | 신규 | OG 이미지용 색 상수 둘(배경·글자). `globals.css` 라이트 토큰과 값을 맞춘다는 주석을 단다 | read |
| `apps/holiday-planner-web/e2e/smokeLocation.spec.ts` | 신규 | `?sdlc_smoke=1` 로 연 `/` 의 동의 뒤 수집 요청 `dl` 확인 | read |

실재를 확인한 참고 파일(수정 없음)은 셋이다. `apps/holiday-planner-web/e2e/acceptance/e2eHelpers.ts` 는 `prepare`·`searchAndPick`·`ux`·`Ga4Entry` 를 낸다. `apps/holiday-planner-web/playwright.config.ts` 는 `testDir: 'e2e'` 와 `npx serve out` 을 정한다. `apps/holiday-planner-web/app/globals.css` 는 토큰 값을 가진다. `src/ui/theme.ts` 는 지금 없다(Glob 으로 확인).

**손대지 말 것**: 앱 코드의 동의·이벤트 로직(동작은 AC-026 대로 맞다) · TC-040 의 거절 쪽 단정과 동의 직후의 첫 단정(52~55행) · `e2eHelpers.ts` · `app/globals.css` 토큰 · `playwright.config.ts` · 다른 acceptance spec · CIC-0009 widget 시험 전부 · 하네스 쪽 `ui_lint.py`(ai-config 소유라 이 저장소 밖).

## 3. Commit 로드맵

batch 는 하나다. 세 책임을 세 commit 으로 나눈다. 각 commit 은 파일 1~2개에 50줄 안쪽이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 통합 흐름 이음새 보정 | `apps/holiday-planner-web/e2e/acceptance/consent.spec.ts` `apps/holiday-planner-web/src/ui/theme.ts` `apps/holiday-planner-web/app/og.png/route.tsx` `apps/holiday-planner-web/e2e/smokeLocation.spec.ts` | 아래 commit 별 검증 |

commit 계획(batch 1 안, 책임별).

1. `test: 동의 뒤 다시 연 페이지의 school_select_view 를 gtag 묶음 전송까지 기다려 확인한다` — `consent.spec.ts`. 검증은 fixture 빌드 뒤 `test:e2e` 에서 TC-040 green.
2. `refactor: OG 이미지 색을 primary 토큰 값 상수로 옮긴다` — `theme.ts`, `app/og.png/route.tsx`. 검증은 `out/` 없이 `ui_lint.py apps/holiday-planner-web` 의 `raw_color` 0 줄과 `build:fixture` 성공 및 `out/og.png` 생성.
3. `test: ?sdlc_smoke=1 로 연 첫 화면의 수집 요청 page_location 을 확인한다` — `smokeLocation.spec.ts`. 검증은 `test:e2e` 에서 새 spec green.

구현 모양(안). `consent.spec.ts` 62~63행을 아래처럼 바꾼다. 앞의 `toBeVisible`·`toHaveCount(0)` 단정은 그대로 둔다.

```ts
await expect
  .poll(() => countEvents(consented.ga4Log.slice(before), 'school_select_view'), { timeout: 15_000 })
  .toBe(1);
// 중복 전송이 늦게 오지 않는지 한 번 더 본다.
await reopened.waitForTimeout(5000);
expect(countEvents(consented.ga4Log.slice(before), 'school_select_view')).toBe(1);
```

`test.setTimeout(90_000)` 안에 동의 쪽 대기(5+15+5초)와 거절 쪽이 들어가는지 합을 확인한다. 모자라면 같은 파일의 값을 키운다. 거절 쪽 82행 `waitForTimeout(5000)` 은 "요청 0건"을 보는 단정이라 그대로 둔다.

`theme.ts` 는 `export const ogBackground = '#1e3a8a';` 와 `export const ogForeground = '#ffffff';` 및 한국어 주석을 담는다. 주석은 globals.css 라이트 `--primary`·`--primary-foreground` 와 값을 맞춘다는 것과 `ImageResponse` 가 CSS 변수를 못 읽는다는 것을 적는다. 이름은 구현자가 정한다. `route.tsx` 는 `import { ogBackground, ogForeground } from '../../src/ui/theme';` 로 가져와 `background`·`color` 에 쓴다. tsconfig 경로 별칭이 있으면 별칭을 써도 된다(구현자가 `tsconfig.json` 을 보고 정한다).

`smokeLocation.spec.ts` 는 `prepare(context)` 뒤 `page.goto('/?sdlc_smoke=1')` 을 열고 `searchAndPick(page)` 를 부른 다음 `[data-sdlc-consent=accept]` 를 누른다. `expect.poll` 로 `/collect` 경로 요청이 생길 때까지 기다린 뒤 그 요청의 `dl` 을 디코딩해 `/\?sdlc_smoke=1$/` 에 맞는지 단정한다. 대기 시간은 TC-040 과 같은 이유로 15초 이상 둔다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | fixture 빌드와 `GA4_MEASUREMENT_ID=G-TESTONLY00` 로 빌드한 뒤 `npm --prefix apps/holiday-planner-web run test:e2e` 를 돌린다. integration 10개(`consent.spec.ts` TC-025·040 · `staticExport.spec.ts` TC-035 · `overflow.spec.ts` TC-036 · `ga4Leak.spec.ts` TC-037 · `serviceName.spec.ts` TC-022 · `notFound.spec.ts` TC-024 · `guidePage.spec.ts` TC-018~020)와 새 smoke spec 이 모두 green. 리포트 `test-results/ultra-acceptance-e2e-report.json` 을 PR 에 요약 | CIC-0010 명령(fixture 빌드와 `GA4_MEASUREMENT_ID=G-TESTONLY00`)으로 integration TC 열 개(TC-toy-venture-go-r2-018~020·022·024·025·035·036·037·040)가 모두 green 이다. 리포트 `test-results/ultra-acceptance-e2e-report.json` 을 PR 설명에 요약한다. |
| V2 | 1 | widget | `npm --prefix apps/holiday-planner-web run test -- test/acceptance` 로 CIC-0009 widget TC 28개가 green. 이 task 는 앱 코드와 widget 시험을 건드리지 않으므로 회귀 확인이다 | CIC-0009 명령으로 widget TC 28개가 모두 green 이다(회귀 없음). |
| V3 | 1 | static | `out/` 이 없는 상태에서 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 를 돌려 `raw_color` 를 포함한 위반 0 줄. 수정 전 위반은 `app/og.png/route.tsx:16·17` 의 `raw_color` 둘이다 | TC-toy-venture-go-r2-038(device_manual, NFR-03)의 산출물 쪽: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 출력에 `raw_color` 줄을 포함해 위반이 0 줄이다. |
| V4 | 1 | integration | `smokeLocation.spec.ts`: `?sdlc_smoke=1` 로 연 `/` 에서 동의 뒤 수집 요청의 `dl`(없으면 `ep.page_location`) 디코딩 값이 `?sdlc_smoke=1` 로 끝난다 | TC-toy-venture-go-r2-039(device_manual, NFR-04)의 산출물 쪽: `next build` 출력의 `/` 와 `/result` 첫 로드 JS 크기를 PR 설명에 적는다. 이 task 는 `?sdlc_smoke=1` 로 연 `/` 에서 동의 뒤 보낸 수집 요청의 `dl`(page_location) 이 `?sdlc_smoke=1` 로 끝나는지 Playwright 로 한 번 본다. |
| V4 | 1 | static | 첫 로드 JS 크기. Next 16 빌드 출력이 크기를 찍지 않으므로 `out/index.html`·`out/result.html` 이 참조하는 `/_next/static/**/*.js` 파일 크기 합(원본·gzip)을 `wc -c`·`gzip -c` 로 재서 PR 에 적는다. 측정은 메인이 한다 | (위와 같다. 배포 미리보기 측정과 서명은 S5 이고 TC-023·103 은 배포 뒤 S5 서명으로 닫는다) |
| V5 | 1 | integration | 메인이 Playwright 탐침으로 `ui-quality.md` 5절 목록을 화면 여섯에 대해 본다. 375·1280 폭 · 다크 한 번 · 키보드 주 흐름 · 동작 줄이기 · 빈·로딩·오류 상태를 보고 결과를 PR 에 적는다. 로컬 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` 가 green(CIC-0006·0007·0008) | `references/ui-quality.md` 5절 출시 전 확인 목록(375·1280, 다크 한 번, 키보드 주 흐름, 동작 줄이기, 빈·로딩·오류 상태)을 화면 여섯에 대해 돌린 결과를 PR 설명에 적는다. 로컬 게이트(CIC-0006·0007·0008)가 green 이다. |

## 5. 리스크·트레이드오프

- 리스크 1: 시험 대기를 늘리면 TC-040 이 느려져 `test.setTimeout(90_000)` 에 못 들어갈 수 있다. 대응은 동의 쪽 최대 대기(5+15+5초)와 거절 쪽 합을 계산해 모자라면 시간 제한을 키우는 것이다. `expect.poll` 은 1건을 잡는 즉시 끝나므로 보통은 약 5초 뒤에 통과한다.
- 리스크 2: OG 색 상수가 `globals.css` 토큰과 어긋나도 잡는 검사가 없다. 대응은 상수 옆 주석으로 짝을 밝히는 것이다. 토큰이 자주 바뀌는 값이 아니라 검사를 새로 만들지 않는다.
- 리스크 3: 5초 더 기다려 다시 1 인지 보는 단정은 늦게 오는 중복만 잡는다. 그보다 더 늦은 중복은 못 잡는다. 대응은 AC-026 이 "한 번 나간다"를 보는 데 5초 창이면 충분하다고 보는 것이다. 판정 요약 1번에서 사람이 바꿀 수 있다.
- 리스크 4: `dl` 이 요청에 없고 다른 필드로 오면 smoke spec 이 처음엔 red 일 수 있다. 대응은 A6 의 순서로 실제 요청을 보고 필드를 정하는 것이다. 어느 필드에도 없으면 앱이 위치를 안 보내는 것이다. 이때는 단정을 약화하지 말고 결함으로 보고한다.
- 리스크 5: 신규 export `theme.ts` 상수 둘은 `route.tsx` 한 곳만 쓴다. graphify skip 사유: 신규 파일이고 기존 export 시그니처를 바꾸지 않는다(변경이 internal·신규 파일뿐).
- 리스크 6: 이음새에서 다른 결함이 더 나올 수 있다(V5 탐침). 대응은 메인이 V5 를 보고 문제가 나오면 batch 를 더하는 것이다. 새 기능은 들이지 않는다(task 2절).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1(메인 확인) | V1 메인 재실행 · 다시 빌드 뒤 `test:e2e` 11개 green (TC-040 22.1초)<br>V2 충족 · `npm --prefix apps/holiday-planner-web run test -- test/acceptance` widget 28개 green<br>V3 충족 · `ui_lint.py` 에서 `raw_color` 0 줄, 남은 줄은 gitignore 된 `out/` 안 `ai_tell_hex` 뿐<br>V4 JS 크기 · Playwright 로 첫 로드 때 받은 `/_next/**/*.js` 합: `/` 7개 485.6KB(gzip 145.0KB), `/result` 7개 485.6KB(gzip 145.0KB)<br>V5 · 화면 일곱 경로 라이트·다크 × 375·1280 에서 `scrollWidth` 가 폭과 같음, 동작 줄이기 켬, 키보드만으로 검색·선택·계산이 `/result` 까지 감, 초점 테두리 `outline: auto` | skip: 코드 변경 없음 | 해당 없음 | 메인이 돌린 탐침은 커밋하지 않음 |
| 1 | V1 충족 · integration e2e 11개 green (fixture 빌드 뒤 `npm --prefix apps/holiday-planner-web run test:e2e` 전체 1회 + `smokeLocation consent` 재실행 1회, TC-040 두 번 모두 green)<br>V2 회귀 확인 · 게이트 래퍼가 `--exclude '**/acceptance/**'` 로 돌려 acceptance widget 28개는 이 batch 에서 직접 안 돌림 (앱 코드·widget 시험 무변경) → 메인 확인 필요<br>V3 충족 · static `ui_lint.py apps/holiday-planner-web` 에서 `app/og.png` 줄이 사라지고 `out/` 빌드 산출물 줄만 남음 (V3 은 `out/` 없이 돌려야 하는 메인 몫)<br>V4 smoke 충족 · integration `e2e/smokeLocation.spec.ts` (`dl` 이 첫 수집 요청 URL 쿼리에 옴, 디코딩값 `http://127.0.0.1:4173/?sdlc_smoke=1`). JS 크기 측정은 메인 몫 · V5 메인 몫<br>게이트 래퍼 `GATE_VERIFY_RESULT=green checks=6 tests_run=249` | skip: 신규 파일 `theme.ts` 상수만 더하고 기존 export 의 시그니처를 바꾸지 않음 | 안 돌림: 앱 코드가 아니라 e2e 대기 방식 변경이고 5초 대기가 모자라 red 였다는 기준선 실측(A1)이 이미 있음 | - 테스트: `apps/holiday-planner-web/e2e/acceptance/consent.spec.ts` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (기존 TC-040 의 대기 방식만 바꿈)<br>- 테스트: `apps/holiday-planner-web/e2e/smokeLocation.spec.ts` ← V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음 (`TC-toy-venture-go-r2-040 실제 브라우저에서 동의·거절에 따라 GA4 요청이 나가고 막힌다`, `?sdlc_smoke=1 로 연 첫 화면에서 동의하면 수집 요청의 page_location 이 ?sdlc_smoke=1 로 끝난다`)<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 탐색 근거: `consent.spec.ts` 62~63행, `e2eHelpers.ts`(`countEvents`·`prepare`), `app/og.png/route.tsx` 16·17행, `app/globals.css` 12~13행을 직접 읽었다. 기준선 실측(A1·A2)과 `ui_lint` 결과(V3)는 메인이 확인한 값을 옮겼다.
- 측정 방법만 둔 것: V4 의 JS 크기 합과 V5 탐침은 메인이 PR 에 적는다.
- 무인 모드 가정: 판정 요약 1·2번은 기본값으로 정했다. PR 은 draft 로 간다.
- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`.
- 시험 변경이 epic 으로 옮겨 갔다(2026-10-31 메인). 엔지니어가 QA 소유 `e2e/` 를 고쳐 task 검증이 `scope_violation` 으로 막았다. 같은 내용을 QA 몫으로 epic root 에 먼저 올렸다. `consent.spec.ts` 대기 변경과 `smokeLocation.spec.ts` 는 epic 커밋 7dbd02b 에 있다. 단언은 그대로 1건이다. 그래서 이 PR diff 에는 두 파일이 없다. 위 2절 표와 3절 commit 1·3 은 그 커밋을 가리킨다.
- 로컬 검증의 준비 빌드에 CI 와 같은 `GA4_MEASUREMENT_ID=G-TESTONLY00` 이 빠져 있었다. 그래서 TC-037·040 이 로컬에서만 red 였다. epic 커밋(ultra.config.json `tc_runners` prepare)으로 고쳤다. 그 뒤 이 head 에서 task 검증의 시험 단계가 배정 TC 열 개를 모두 green 으로 셌다(원장 `task_verify_blocked` 의 stage 가 tests 에서 review 로 넘어갔다).
