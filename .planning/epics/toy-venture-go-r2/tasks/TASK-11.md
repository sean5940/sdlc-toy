<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-11
deps: [TASK-0m, TASK-10]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-toy-venture-go-r2-013, REQ-toy-venture-go-r2-018, NFR-toy-venture-go-r2-01, NFR-toy-venture-go-r2-02, NFR-toy-venture-go-r2-03, NFR-toy-venture-go-r2-04]
tested-by: [TC-toy-venture-go-r2-018, TC-toy-venture-go-r2-019, TC-toy-venture-go-r2-020, TC-toy-venture-go-r2-022, TC-toy-venture-go-r2-023, TC-toy-venture-go-r2-024, TC-toy-venture-go-r2-025, TC-toy-venture-go-r2-035, TC-toy-venture-go-r2-036, TC-toy-venture-go-r2-037, TC-toy-venture-go-r2-038, TC-toy-venture-go-r2-039, TC-toy-venture-go-r2-040, TC-toy-venture-go-r2-103]
decided-by: [ADR-0005, UXDR-0003]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-11: 정적 산출물 통합 흐름 — 여섯 화면 이름·넘침·GA4 누출·동의 전 요청 0

## 1. 목적

여섯 화면을 실제 브라우저와 빌드 산출물로 끝까지 한 번에 돌려 화면 task 들 사이의 이음새를 맞춘다. 화면마다 따로 본 task 들이 놓친 넘침·이름·네트워크 출처·GA4 누출을 여기서 닫는다.

- 연결되는 brief 능력: REQ-toy-venture-go-r2-013(이름)·018(정적 파일만), NFR-toy-venture-go-r2-01~04
- 끝나면: CIC-0010 의 integration TC 열 개가 모두 green 이고, 배포 뒤 사람이 볼 device_manual TC 의 산출물 쪽 전제가 갖춰져 있다

## 2. 범위

- 영향 파일(추정): 이음새에서 드러난 결함을 고치는 `src/ui/`·`app/`·`globals.css` 파일. 새 기능을 들이지 않는다.
- 확인 대상(`context/TASK-0b.md` 1절 공통 준비(integration)):
  - 여섯 화면 `document.title` 과 `<NN>.service_name`(TC-022)
  - 없는 경로 → 첫 화면(TC-024)
  - 동의 전 GA4 요청 0, 동의·거절의 실제 네트워크(TC-025·040)
  - 요청 출처가 정적 서버·`/api/`·GA4 뿐, 외부 글꼴 없음(TC-035)
  - 375 폭 일곱 경로의 `scrollWidth`(TC-036)
  - GA4 요청의 학교·이메일 문자열 0(TC-037)
- 명시적 제외(non-goals): 배포, 옛 사이트 301 설정(S6 `redirect_from`), 서버 수정.
- 건드리면 회귀 나는 것: 앞 화면 task 들의 widget TC(CIC-0009 전부).

## 3. 의존성

- 선행 task: TASK-0m, TASK-10(모든 화면과 바닥글이 끝난 뒤)
- 외부 자원·결정: device_manual TC 는 배포 뒤 사람이 서명한다.

## 4. 검증 기준

- [ ] V1: CIC-0010 명령(fixture 빌드와 `GA4_MEASUREMENT_ID=G-TESTONLY00`)으로 integration TC 열 개(TC-toy-venture-go-r2-018~020·022·024·025·035·036·037·040)가 모두 green 이다. 리포트 `test-results/ultra-acceptance-e2e-report.json` 을 PR 설명에 요약한다.
- [ ] V2: CIC-0009 명령으로 widget TC 28개가 모두 green 이다(회귀 없음).
- [ ] V3: TC-toy-venture-go-r2-038(device_manual, NFR-03)의 산출물 쪽: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 출력에 `raw_color` 줄을 포함해 위반이 0 줄이다.
- [ ] V4: TC-toy-venture-go-r2-039(device_manual, NFR-04)의 산출물 쪽: `next build` 출력의 `/` 와 `/result` 첫 로드 JS 크기를 PR 설명에 적는다. 배포 미리보기 측정과 서명은 S5 다. TC-toy-venture-go-r2-023(옛 주소 301)과 TC-toy-venture-go-r2-103(GA4 session_start·school_select_view)은 배포 뒤 S5 서명으로 닫는다. 이 task 는 `?sdlc_smoke=1` 로 연 `/` 에서 동의 뒤 보낸 수집 요청의 `dl`(page_location) 이 `?sdlc_smoke=1` 로 끝나는지 Playwright 로 한 번 본다.
- [ ] V5: `references/ui-quality.md` 5절 출시 전 확인 목록(375·1280, 다크 한 번, 키보드 주 흐름, 동작 줄이기, 빈·로딩·오류 상태)을 화면 여섯에 대해 돌린 결과를 PR 설명에 적는다. 로컬 게이트(CIC-0006·0007·0008)가 green 이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 이 task 의 integration TC 는 하네스가 읽지 않는 Playwright 리포트에만 있다(INDEX N절 열린 점 1). 그동안 V1 은 CI artifact 를 본 사람이 확인한다.
