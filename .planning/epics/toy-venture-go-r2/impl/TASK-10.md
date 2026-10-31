<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-10
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-10.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-10 바닥 법적 링크 (/privacy·/operator)

## 판정 요약

- 만드는 것: 공통 바닥글 `SiteFooter` 에 「개인정보처리방침」(`/privacy`)·「운영자 정보」(`/operator`) 링크 둘을 「서비스 안내」 옆에 더한다. 바닥글은 `AppFrame` 이 모든 경로(404 포함)에 씌우므로 한 곳만 고친다. `app/not-found.tsx` 는 고치지 않는다. UI 를 바꾸는 task 다(바닥글 문구 추가).
- 지금 판정할 것:
  1. brief UX 요지와 다르게 가는 곳. brief 5.1~5.6 의 화면 명세 `default` 는 바닥글을 「서비스 안내」 링크 하나로만 적는다(예: 5.1 「바닥글에 「서비스 안내」 링크.」). 법적 링크 둘은 UX 요지 어디에도 없고 UX Key 레지스트리에도 없다. 근거는 task 파일 2절 규칙(문구·href 지정, Key 를 더하지 않음)이고 상류 REQ 가 없는 derived task 다(task frontmatter `derived-reason`). 화면 명세 정본은 이 두 링크를 아직 모른다. 이 task 는 task 파일을 따라 명세 밖의 링크를 더한다(기본값: 더한다). 명세 쪽 갱신은 S3 몫이라 이 task 에서 하지 않는다.
  2. 링크 방식. 「서비스 안내」 는 `navigator.push` 로 클라이언트 이동한다. 두 법적 링크는 일반 `<a href>` 로 두고 `onClick` 을 달지 않는다(A1). 반대로 정하면 `/privacy`·`/operator` 가 앱 라우트에 없어 클라이언트 이동이 404 로 간다.
  3. 위치와 순서. 바닥글 안 「서비스 안내」 → 「개인정보처리방침」 → 「운영자 정보」 순, 한 줄(좁으면 줄바꿈)로 둔다(A3). 시안에 법적 링크 배치가 없어 추정이다.
- 남은 위험: (a) V1·V3 의 `seo_static.py`·`ui_lint.py` 는 무인 allowlist 밖이라 못 돌릴 수 있다. 못 돌리면 대체로 `build` 뒤 `out/*.html` 을 Grep 해 href 를 센다. 그래도 `legal_link_missing` 판정과 `ui_lint` 위반 0건은 대체 검증이 아니라 PR 확인 표 `미확인` 으로 넘긴다. (b) 대상 크기·포커스 표시는 정지 HTML 로 확인되지 않는다(S5 사람 확인). (c) `/privacy`·`/operator` 페이지는 S6 가 만든다. 그 전에는 링크가 404 로 간다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 법적 링크는 일반 `<a href="/privacy">`·`<a href="/operator">` 로 두고 클라이언트 navigator 를 쓰지 않는다. 두 페이지는 S6 가 만드는 정적 페이지라 앱의 `PlannerNavigator` 경로 처리(`MemoryPlannerApp.screenForMemoryPath`, `AppShell`)에 없다. 브라우저 기본 이동이 정적 export 의 `out/privacy.html`·`out/operator.html` 에 닿는다. `next/link` 도 쓰지 않는다(없는 라우트 프리패치 방지). 이 선택을 단위 시험이 `onNavigate` 가 불리지 않는 것으로 못박지는 않는다(jsdom 은 앵커 이동을 구현하지 않는다). `href` 값만 단언한다.
- A2: `data-ux-key` 를 두 링크에 달지 않는다. task 2절이 레지스트리에 없는 요소라 Key 를 더하지 않는다고 했다. 시험은 `href` 속성으로 찾는다(`a[href="/privacy"]`).
- A3: 대상 크기와 포커스(`ui-quality.md` 1절 8·2). 링크 셋을 `flex flex-wrap items-center gap-x-4 gap-y-2` 컨테이너에 두고 각 링크에 `inline-flex min-h-6 items-center` 를 준다. 웹 포인터 대상은 최소 24 CSS px 이고 이웃과 8px 이상 떨어져야 한다는 기준이다(gap 16px, 줄바꿈 때 8px). 포커스는 기존 링크 관례 `focus-visible:ring-2 focus-visible:ring-ring` 와 `underline` 을 그대로 쓴다(`outline-none` 을 쓰지 않는다). 기존 「서비스 안내」 링크도 같은 크기 클래스를 받는다(옆 링크와 높이를 맞추는 목적이고 Key·onClick 은 그대로). `min-h-6` 가 이 프로젝트 Tailwind 에 있는지는 batch 1 에서 빌드로 확인하고 없으면 `min-h-[24px]` 로 쓴다. 고정 바닥 바가 아니라 문서 흐름의 `footer` 라 포커스를 가리지 않는다.
- A4: 새 화면·뷰는 없다. 컨테이너 대안(라우트·모달·시트) 비교는 해당 없음이다.
- A5: 서비스 안내 링크 문구·Key(`<NN>.service_guide_link`)·`aria-current` 는 그대로 둔다(TC-034 회귀 방지). 링크 문구는 「개인정보처리방침」·「운영자 정보」 그대로다.
- A6: 운영자 이름·연락처 등 값은 코드에 적지 않는다(S6 생성).
- A7: `app/not-found.tsx` 는 `AppFrame` 안에서 렌더돼 같은 바닥글을 받는다고 본다. `screenForPath` 가 알 수 없는 경로를 `'01'` 로 둔다고 `AppFrame.tsx` 주석이 적는다(읽어 확인). `out/404.html` 은 batch 1 빌드 뒤 Grep 으로 대조한다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/ui/screens.tsx` | 수정 | `SiteFooter`(1060~1078행)에 링크 컨테이너와 법적 링크 둘을 더한다 | read, qmd |
| `apps/holiday-planner-web/src/ui/MemoryPlannerApp.test.tsx` | 수정 | 바닥글 시험 묶음(56~99행)에 법적 링크 케이스를 더한다 | read, qmd |

**손대지 말 것**: `app/not-found.tsx`(공통 틀을 쓰므로 고치지 않는다) · `src/ui/AppFrame.tsx`(`SiteFooter` 호출만 한다) · `src/ui/uxKeys.ts`(Key 를 더하지 않는다) · 바닥글 「서비스 안내」 의 `uxKey(serviceGuideLinkKeys[...])`·`aria-current`·`onClick`(TC-034) · `app/sitemap.ts`(두 경로를 넣지 않는다, non-goal) · `/privacy`·`/operator` 페이지 본문(S6).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 바닥글에 개인정보처리방침·운영자 정보 링크를 더한다 | `apps/holiday-planner-web/src/ui/screens.tsx` `apps/holiday-planner-web/src/ui/MemoryPlannerApp.test.tsx` | 새 케이스 `MemoryPlannerApp.test.tsx`(화면 동작 판정: 모든 FrameScreen 의 바닥글 링크). `npm --prefix apps/holiday-planner-web run test` 뒤 `npm --prefix apps/holiday-planner-web run build`, `out/*.html` href Grep, 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` |

batch 1 은 파일 2개 · 약 40줄이라 분할하지 않는다. 위젯(링크) 신설과 그 배치를 나누지 않는다.

커밋 메시지 초안(한국어): `feat: 모든 화면 바닥글에 개인정보처리방침·운영자 정보 링크를 더한다`

구현 모양(안). `SiteFooter` 는 `footer` 안에 `nav` 없이 `div className="flex flex-wrap items-center gap-x-4 gap-y-2"` 를 두고 「서비스 안내」 앵커(기존 속성 유지, `className` 에 크기 클래스 추가)와 두 앵커를 순서대로 놓는다. 두 앵커는 `href="/privacy"`·`href="/operator"`, `className="inline-flex min-h-6 items-center underline focus-visible:ring-2 focus-visible:ring-ring"` 이고 `onClick`·Key 가 없다.

시험 모양(안). `MemoryPlannerApp.test.tsx` 의 `screens` 표(`/`·`/report`·`/about`·`/schools/7010001`)에 `it.each` 케이스를 더한다. `/result` 는 결과 없이 열면 첫 화면으로 돌아가므로(72행 케이스) 02 번 화면은 같은 파일에서 `PlannerProvider` 와 `AppFrame path="/result"` 를 직접 렌더해 본다(`MemoryPlannerApp.tsx` 44~54행과 같은 props: api·store·analytics·navigator `{push,replace}`). 알 수 없는 경로(`/nowhere`)는 `mount` 로 열어 01 번 화면 바닥글을 본다.

- 각 경로의 `container.querySelectorAll('footer a[href="/privacy"]')`·`'footer a[href="/operator"]'` 길이가 각각 1이고 `textContent` 가 「개인정보처리방침」·「운영자 정보」다.
- 같은 화면에서 `byUxKey('ux.toy_venture_go_r2.<NN>.service_guide_link')` 가 여전히 「서비스 안내」 하나이고 법적 링크 둘에는 `data-ux-key` 가 없다.
- 기존 바닥글 클릭 케이스(79~88행)는 그대로 둔다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `npm --prefix apps/holiday-planner-web run build:fixture`(없으면 `run build`) 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/holiday-planner-web/out --base-url https://example.test --no-faq` 의 지적에 `legal_link_missing` 이 없다. 무인 allowlist 밖이라 못 돌리면 `out/index.html` 의 `href="/privacy"`·`href="/operator"` Grep 으로 대체하고 `seo_static.py` 판정은 PR 확인 표 `미확인` | TASK-9 V1 과 같은 빌드 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py` 를 `apps/holiday-planner-web/out` 에 돌린 결과에 `legal_link_missing` 이 없고 지적이 0건이다(static 층). |
| V2 | 1 | widget | `MemoryPlannerApp.test.tsx`: `/`·`/report`·`/about`·`/schools/7010001`·`/nowhere` 를 열고 `PlannerProvider`+`AppFrame path="/result"` 도 렌더해 모든 FrameScreen(01·02·04·05·06)과 404 대용 경로에서 바닥글 `a[href="/privacy"]`·`a[href="/operator"]` 가 각 1개다 | `out/index.html`·`out/about.html`·`out/schools/7010001.html`·`out/404.html` 의 바닥글에 `href="/privacy"` 와 `href="/operator"` 가 각각 1개씩 있다(static 층). |
| V2 | 1 | static | 빌드 뒤 위 네 HTML 을 단일 파일 Grep 으로 하나씩 열어 `href="/privacy"`·`href="/operator"` 개수가 각 1인지 센다 | (위와 같다) |
| V3 | 1 | widget | 같은 파일의 기존 케이스 `'$path 에서 열면 서비스 이름과 서비스 안내 링크가 $number 번 화면 Key 를 단다'`(57~64행)와 `'바닥글 서비스 안내를 누르면 …'`(79~88행)가 그대로 green. TC-034 에 해당하는 서비스 안내 Key·문구 보존 확인이다 | TC-toy-venture-go-r2-101(device_manual)의 대상 문구 「가족 연휴 계산기」 가 `out/index.html` 에 그대로 있고 인수 테스트 TC-toy-venture-go-r2-034(widget, 바닥글 서비스 안내 링크)가 green 그대로다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0, 로컬 게이트 green. |
| V3 | 1 | static | 빌드 뒤 `out/index.html` 에서 「가족 연휴 계산기」 문구 Grep. `ui_lint.py apps/holiday-planner-web` 위반 0 은 무인 allowlist 밖일 수 있어 못 돌리면 PR 확인 표 `미확인` | (위와 같다) |
| V3 | 1 | unit | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go-r2` green(로컬 게이트). 래퍼 gates 가 vitest 를 포함하는지는 `ultra.config.json` 이 정한다. 포함하지 않으면 vitest 는 `npm --prefix apps/holiday-planner-web run test` 로 따로 돌려 자가검증 기록에 적는다 | (위와 같다) |

## 5. 리스크·트레이드오프

- 리스크 1: 일반 `<a>` 는 페이지 전체를 새로 받는다(클라이언트 상태 유실). 대응: 법적 페이지로 가는 이동이라 상태가 이어질 이유가 없다. 계산 결과(메모리)는 날아가지만 법적 링크 클릭은 흐름 이탈로 본다. 판정 요약 2번에서 사람이 뒤집을 수 있다.
- 리스크 2: S6 전까지 `/privacy`·`/operator` 는 404 다. 대응: task 3절이 값을 S6 몫으로 명시했다. 배포 전 S6 가 두 페이지를 만들었는지 확인할 책임은 S6 에 있다.
- 리스크 3: 기존 「서비스 안내」 링크 `className` 변경이 TC-034 를 깨뜨릴 수 있다. 대응: 속성·Key·onClick·`aria-current` 는 건드리지 않고 크기 클래스만 더한다. 기존 케이스 3개(57·79·72행)가 green 인지 batch 1 에서 돌린다.
- 리스크 4: `SiteFooter` 는 export 된 공용 컴포넌트다. 호출자는 `AppFrame.tsx` 24행 한 곳(`SiteFooter` 정의 · 사용처 grep 으로 확인)이고 props(`screen`) 시그니처는 바뀌지 않는다. 신규 export 는 없다. graphify skip 사유: 시그니처 불변이고 호출자 1곳을 단일 심볼 Grep 으로 직접 확인했다(`AppFrame.tsx:4,24`). caller 수를 graphify 로는 주장하지 않는다.
- 리스크 5: 줄바꿈 때 모바일 375px 에서 셋이 두 줄로 나뉜다. 대응: `flex-wrap` 과 `gap-y-2` 로 8px 간격을 지킨다. 375px 넘침 확인은 S5 사람 확인 몫이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족 · static: `build:fixture` 뒤 `out/index.html` 의 `href="/privacy"`·`href="/operator"` 각 1개 Grep 대체(`seo_static.py` 는 무인 allowlist 밖이라 못 돌림, `legal_link_missing` 판정은 PR 확인 표 `미확인`). V2 충족 · widget `MemoryPlannerApp.test.tsx` + static: `index.html`·`about.html`·`schools/7010001.html`·`404.html` 모두 두 href 각 1개. V3 충족 · widget 기존 서비스 안내 케이스 green + static: `index.html` 에 「가족 연휴 계산기」 있음, 게이트 래퍼 `GATE_VERIFY_RESULT=green` (tests_run=249). `ui_lint.py` 는 allowlist 밖이라 못 돌려 PR 확인 표 `미확인`. 맨 `build` 는 서버 주소 없음(`안내 데이터를 받을 서버 주소가 없습니다`)으로 환경 실패해 `build:fixture` 로 대체 | skip: 시그니처(`screen`) 불변, 호출자 `AppFrame.tsx` 1곳을 Grep 으로 직접 확인(graphify caller 수는 주장하지 않음) | 안 돌림: 링크를 빼고 되돌려 빨개지는지 확인하지 않음(무인 allowlist 안에서 원복 편집 후 재실행 비용 대비 `length 1` 단언이 링크 부재에서 곧바로 깨지는 구조) | - 테스트: apps/holiday-planner-web/src/ui/MemoryPlannerApp.test.tsx ← V2 — 케이스 2개(실행 6건) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개(it.each 는 경로 5개로 펼쳐져 6건 실행), 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 탐색 근거: 바닥글은 `screens.tsx` 1060행 `SiteFooter` 이고 `AppFrame.tsx` 24행이 모든 경로에 씌운다. `app/not-found.tsx` 는 본문만 그리고 바닥글은 공통 틀에서 온다. 바닥글 시험 패턴은 `MemoryPlannerApp.test.tsx` 56~99행이다.
- 무인 모드 가정: 법적 링크의 일반 `<a>` 사용(A1)·배치 순서(A3)는 관습적 선택으로 정했다. 사람이 판정 요약 2·3번에서 바꿀 수 있다.
- stack_references: `~/.ai-config/references/ui-quality.md` 1절 2·8.
