<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-05
last-reviewed: 2026-11-05
status: draft
epic-key: toy-venture-go-r3
task-id: TASK-8
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/tasks/TASK-8.md
  - .planning/epics/toy-venture-go-r3/context/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 바닥 법적 링크와 정적 산출물 통합 흐름 — 넘침·GA4 누출·동의 전후·색 토큰

## 판정 요약

- 만드는 것: 코드 변경 없음. task V 가 요구하는 상태(바닥 `/privacy`·`/operator` 링크, 375px 넘침 없음, 색 리터럴 0줄, 인수 시험 green)가 base(`origin/epic/toy-venture-go-r3`)에 이미 있다. 그래서 task 범위 2절 「고칠 것이 없으면 바꾸지 않는다」 에 따라 검증 기록만 남긴다. batch 는 「검증만」 하나다.
- 지금 판정할 것: 아래 두 건이다. task V·brief 와 다르게 가는 결정은 없다.
  - (1) V1 의 `seo_static.py` 명령에 `--base-url` 이 없어 스크립트가 usage 오류를 낸다. `build:fixture` 의 `SDLC_SITE_URL` 값과 같은 `https://example.test` 를 줘서 돌렸다(TASK-7 impl 문서와 같은 처리). 판정 기준(`legal_link_missing` 없음)은 그대로다.
  - (2) V3 는 이 세션에서 판정하지 못한다. 측정 ID 없는 로컬 빌드는 GA4 수집 요청이 0건이라 r2-037·r2-040·r3-026·r3-031 과 `smokeLocation` 의 「수집 요청이 있다」 단언이 서지 않는다(전체 14건 중 9 passed · 5 failed). task Notes 가 예고한 한계라 CIC-0010 job(`G-TESTONLY00` 빌드) 결과로 판정한다. PR 에 `미확인` 으로 남긴다.
- 남은 위험: V3(CIC-0010 결과 대기)와 V5 의 최종 판정(TC-028 device_manual 사람 서명)이다. 둘 다 이 세션이 닿지 못하는 자리다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V3 의 CIC-0010 결과 | PR CI job `web_e2e_acceptance` | job 이 TC-013·014·026·027·031 과 r2 회귀 TC 를 green 으로 마치면 artifact `ultra-acceptance-e2e-report` 를 PR 에 링크 |
| TC-028 사람 서명 | 구현 PR 머지 뒤 사람 | `ui_lint.py` 출력 전체를 SGN 에 붙이고 배포 미리보기에서 결과 화면 두 목록 날짜 표시와 자료 날짜 도장의 색을 눈으로 확인 |

## 1. 가정·전제

- A1: 「고칠 것이 없다」 의 근거는 코드 변경 0 상태에서 task V1~V5 를 직접 돌린 결과다(6절). 코드 대조(brief 5.9 Components)도 명세와 맞다.
- A2: 테스트 파일을 뺀 소스에서 `/privacy`·`/operator` 문자열은 `screens.tsx` 한 곳뿐이다(Grep). 빌드된 네 HTML 모두에 링크가 있으므로 화면마다 따로 두지 않고 이 바닥 하나를 공유한다. 새 화면·뷰를 띄우는 task 가 아니라 컨테이너 대안 검토는 해당 없음.
- A3: `/privacy`·`/operator` 본문과 운영자 정보 값은 쓰지 않는다(S6 가 배포 때 만든다). 법적 링크는 UX Key 레지스트리에 없어 Key 를 더하지 않는다.
- A4: hex 리터럴은 `src/ui/theme.ts` 의 OG 이미지 색 두 개뿐이다. 화면 코드가 아니라 테마 파일이고 `ui_lint` 도 위반으로 세지 않는다.

## 2. 영향 파일

변경하는 파일은 없다. 아래는 검증 대상으로 실재를 확인한 경로다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/ui/screens.tsx` | 변경 없음(검증 대상) | 바닥 `href="/privacy"`(1067행)와 `href="/operator"`(1073행)가 여기서 나온다 | qmd, read |
| `apps/holiday-planner-web/src/ui/ResultSections.tsx` | 변경 없음(검증 대상) | 두 목록 행의 날짜 칸 `w-[104px] shrink-0 tabular-nums`(33행)와 이름 칸 `min-w-0 flex-1 break-words`(43행)가 brief 5.9 명세와 맞는지 대조 | read |
| `apps/holiday-planner-web/src/ui/ReportCalendar.tsx` | 변경 없음(검증 대상) | 달력 `grid min-w-0 grid-cols-7 gap-1`(132행) 7열 균등 대조 | read |
| `apps/holiday-planner-web/src/ui/theme.ts` | 변경 없음(검증 대상) | hex 리터럴이 OG 이미지 색 두 개뿐인지 대조 | read |
| `apps/holiday-planner-web/e2e/acceptance/r3/overflow.spec.ts` | 변경 없음(검증 대상) | V2 가 돌리는 TC-027 | read |

task 범위가 짚은 `AppFrame.tsx`·`AppShell.tsx`·`app/globals.css` 도 실재한다. 다만 바닥 링크는 `screens.tsx` 에 있어 이번 검증에서 변경 후보가 아니다.

**손대지 말 것**: 화면 문구와 Key·이벤트 순서·sitemap(task 범위 2절). 빌드가 바꾸는 `apps/holiday-planner-web/next-env.d.ts`·`tsconfig.json` 과 작업 중 바뀐 `analysis_options.yaml` 은 커밋에 넣지 않는다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 검증만(코드 변경 없음) | 없음 | V1~V5 를 6절에 기록. 커밋할 코드가 없다 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `build:fixture` 뒤 `seo_static.py --base-url https://example.test apps/holiday-planner-web/out` 에 `legal_link_missing` 없음. `out/index.html`·`result.html`·`report.html`·`schools/7010001.html` 에서 `href="/privacy"`·`href="/operator"` 를 Grep | `npm --prefix apps/holiday-planner-web run build:fixture` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/holiday-planner-web/out` 에 `legal_link_missing` 이 없고, `out/index.html`·`out/result.html`·`out/report.html`·`out/schools/7010001.html` 에 `href="/privacy"` 와 `href="/operator"` 가 모두 있다(static 층). <!-- style-exempt: task V 원문 인용 --> |
| V2 | 1 | integration | 같은 빌드에서 `test:e2e -- e2e/acceptance/r3/overflow.spec.ts --reporter=list` 의 TC-toy-venture-go-r3-027 | 같은 빌드에서 `npm --prefix apps/holiday-planner-web run test:e2e -- e2e/acceptance/r3/overflow.spec.ts --reporter=list` 의 TC-toy-venture-go-r3-027 이 green 이다(integration 층). |
| V3 | 1 | integration | 로컬은 TC-013·014·027 과 r2 의 020·022·024·025·035·036 만 판정된다. 037·040·r3-026·031 은 PR 의 CIC-0010 job 결과로 판정한다. 로컬 판정은 참고용이고 `미확인` 으로 남긴다 | PR 의 비필수 job `CIC-0010 web e2e acceptance`(측정 ID `G-TESTONLY00` 빌드)에서 TC-toy-venture-go-r3-013·014·026·027·031 과 남긴 r2 e2e 회귀 TC(020·022·024·025·035·036·037·040)가 모두 green 이다. 리포트 artifact `ultra-acceptance-e2e-report` 를 PR 에 링크한다(integration 층). |
| V4 | 1 | widget | CIC-0009 명령(`test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json`)의 실패 0건 | `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json`(CIC-0009)의 실패가 0건이다. r3 widget TC 23개와 남긴 r2 widget TC 가 모두 green 이다(widget 층). |
| V5 | 1 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 출력의 `raw_color` 줄 수. 출력 전체를 PR 에 붙인다. 최종 판정은 TC-028 사람 서명 | TC-toy-venture-go-r3-028(device_manual)의 전제. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 출력에 `raw_color` 줄이 0 줄이다. 출력 전체를 PR 에 붙인다. 최종 확인은 사람 서명(SGN)이다(static 층). |

## 5. 리스크·트레이드오프

- 리스크: 코드를 바꾸지 않으므로 회귀 위험은 없다. 남는 위험은 판정이 닿지 못한 부분이다. V3 의 GA4 수집 단언 네 건과 `smokeLocation` 은 측정 ID 를 준 CI 빌드에서만 선다.
- 대응: PR 본문 확인 표에 V3 를 `미확인` 으로 남기고 CIC-0010 결과 링크를 붙인다. V5 는 `ui_lint` 출력 전체를 붙이고 TC-028 은 사람 서명으로 넘긴다.
- graphify skip 사유: 변경이 없어 export 심볼 수정이 없다(공용 심볼 fan-in 확인 대상 아님).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `build:fixture` 성공 · `python3 ~/.ai-config/scripts/sdlc/seo_static.py --base-url https://example.test apps/holiday-planner-web/out` → `RESULT tool=seo_static rc=0 errors=0 warnings=0`(task V 원문 명령에는 `--base-url` 이 없어 usage 오류가 나서 `build:fixture` 의 `SDLC_SITE_URL` 과 같은 값을 줬다). `out/index.html`·`result.html`·`report.html`·`schools/7010001.html` 모두 `href="/privacy"`·`href="/operator"` 각 1건. V2 충족 · `test:e2e -- e2e/acceptance/r3/overflow.spec.ts --reporter=list` TC-toy-venture-go-r3-027 1 passed. V3 미확인 · 로컬 fixture 빌드(측정 ID 없음)의 전체 e2e 14건 중 9 passed · 5 failed. 통과는 r2-020·022·024·025·035·036 과 r3-013·014·027. 실패 5건(r2-037 ga4Leak / r2-040 consent / r3-026 ga4Leak / r3-031 consent / smokeLocation)은 모두 GA4 수집 요청 0건이라 서지 않는 단언이다. task Notes 가 예고한 측정 ID 없는 빌드의 한계이므로 CIC-0010 job 결과로 판정한다. V4 충족 · CIC-0009 명령 Test Files 19 passed · Tests 47 passed · 실패 0. V5 충족 · `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 출력 0줄(`raw_color` 0줄) 이고 최종 판정은 사람 서명(TC-028). 코드 대조(brief 5.9) · `ResultSections.tsx` 날짜 칸 `w-[104px] shrink-0 tabular-nums` 와 이름 칸 `min-w-0 flex-1 break-words` · `ReportCalendar.tsx` 달력 `grid min-w-0 grid-cols-7` 모두 명세와 맞음. hex 리터럴은 `theme.ts` 의 OG 이미지 색 두 개뿐 | skip: 코드 변경 0 | 해당 없음: 코드 변경 0 이라 되돌릴 구현이 없다 | - |

## N. Notes

- 빌드가 바꾼 `apps/holiday-planner-web/next-env.d.ts`·`tsconfig.json` 은 커밋에 넣지 않는다.
- `seo_static.py`·`ui_lint.py` 는 task Notes 와 달리 이 세션에서 돌았다(TASK-7 과 같다).
