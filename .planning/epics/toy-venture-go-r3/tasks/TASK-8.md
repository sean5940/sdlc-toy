<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: toy-venture-go-r3
task-id: TASK-8
deps: [TASK-0m, TASK-5, TASK-7]
kind: impl
owner_function: engineer
risk: medium
implements: [NFR-toy-venture-go-r3-02, NFR-toy-venture-go-r3-03]
tested-by: [TC-toy-venture-go-r3-026, TC-toy-venture-go-r3-027, TC-toy-venture-go-r3-028, TC-toy-venture-go-r3-031]
decided-by: [ADR-0007]
input-docs:
  - .planning/epics/toy-venture-go-r3/brief.md
  - .planning/epics/toy-venture-go-r3/context/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# TASK-8: 바닥 법적 링크와 정적 산출물 통합 흐름 — 넘침·GA4 누출·동의 전후·색 토큰

## 1. 목적

웹 venture 의 바닥 법적 링크 task 이자 이 에픽의 마지막 통합 흐름 task 다. 바뀐 화면(결과·신고·안내 페이지) 바닥에 `/privacy`·`/operator` 링크가 남아 있는지 보고, 여러 task 에 걸친 흐름(375px 넘침, GA4 누출, 실제 브라우저의 동의 전후·거절, 디자인 토큰 밖 색)을 정적 산출물에서 한 번에 확인하고 고친다.

- 연결되는 brief 능력: NFR-toy-venture-go-r3-02·03, NFR-toy-venture-go-r3-01 의 실제 브라우저 확인, REQ-toy-venture-go-r3-011 의 실제 네트워크 확인
- 끝나면: CIC-0009·CIC-0010 의 이 에픽 인수 시험과 남긴 r2 회귀 시험이 모두 green 이다

## 2. 범위

- 영향 파일(추정): 바닥글 컴포넌트(`src/ui/AppFrame.tsx`·`AppShell.tsx` 등), 넘침이나 토큰 밖 색이 나온 화면 컴포넌트와 `app/globals.css`·`src/ui/theme.ts`. 고칠 것이 없으면 바꾸지 않는다.
- 바닥 법적 링크: 첫 화면·결과·신고·안내 페이지 바닥에 `/privacy`·`/operator` 링크. 운영자 정보 값은 적지 않는다(S6 가 배포 때 만든다). 법적 링크는 UX Key 레지스트리에 없어 Key 를 더하지 않는다.
- 넘침: 결과 화면 두 목록(날짜 칸 104 고정, 이름 칸만 줄바꿈), 신고 달력 7열 균등, 안내 페이지 목록(brief 5.9 Components).
- 색: 화면 코드에 hex·`rgb(` 리터럴을 두지 않고 테마 역할 토큰만 쓴다.
- 명시적 제외(non-goals): 새 기능, `/privacy`·`/operator` 본문, 이벤트 규칙(TASK-5), SEO 파일(TASK-7).
- 건드리면 회귀 나는 것: 화면 문구와 Key, 이벤트 순서, sitemap.

## 3. 의존성

- 선행 task: TASK-0m, TASK-5(신고·이벤트 흐름), TASK-7(안내 페이지·SEO 산출물. TASK-6 을 거친다)
- 외부 자원·결정: Playwright 판정(TC-026·027·031)을 하네스가 읽는지는 테스트 계획 N절 상류 확인 요청이다(INDEX N절).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. 범위 diff 의 기준 브랜치는 `epic/toy-venture-go-r3` 다.

- [ ] V1: `npm --prefix apps/holiday-planner-web run build:fixture` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/holiday-planner-web/out` 에 `legal_link_missing` 이 없고, `out/index.html`·`out/result.html`·`out/report.html`·`out/schools/7010001.html` 에 `href="/privacy"` 와 `href="/operator"` 가 모두 있다(static 층).
- [ ] V2: 같은 빌드에서 `npm --prefix apps/holiday-planner-web run test:e2e -- e2e/acceptance/r3/overflow.spec.ts --reporter=list` 의 TC-toy-venture-go-r3-027 이 green 이다(integration 층).
- [ ] V3: PR 의 비필수 job `CIC-0010 web e2e acceptance`(측정 ID `G-TESTONLY00` 빌드)에서 TC-toy-venture-go-r3-013·014·026·027·031 과 남긴 r2 e2e 회귀 TC(020·022·024·025·035·036·037·040)가 모두 green 이다. 리포트 artifact `ultra-acceptance-e2e-report` 를 PR 에 링크한다(integration 층).
- [ ] V4: `npm --prefix apps/holiday-planner-web run test -- test/acceptance --reporter=default --reporter=json --outputFile.json=test-results/ultra-acceptance-report.json`(CIC-0009)의 실패가 0건이다. r3 widget TC 23개와 남긴 r2 widget TC 가 모두 green 이다(widget 층).
- [ ] V5: TC-toy-venture-go-r3-028(device_manual)의 전제. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 출력에 `raw_color` 줄이 0 줄이다. 출력 전체를 PR 에 붙인다. 최종 확인은 사람 서명(SGN)이다(static 층).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- `seo_static.py`·`ui_lint.py` 는 `ultra.config.json` 의 `allowlist` 에 없다. 워커가 돌리지 못하면 PR 에 적고 S5 가 돌린다(INDEX N절).
- `build:fixture` 는 측정 ID 를 주지 않아 로컬에서는 TC-026·031 의 「동의 뒤 수집 요청」 단언이 서지 않는다. 그 둘은 CIC-0010 job 결과로 판정한다(V3).
