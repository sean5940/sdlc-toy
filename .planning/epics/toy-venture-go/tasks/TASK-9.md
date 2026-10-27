<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: toy-venture-go
task-id: TASK-9
deps: [TASK-0m, TASK-7, TASK-8]
kind: impl
owner_function: engineer
risk: low
derived: true
derived-reason: 웹 venture 바닥 법적 링크 기본 task. 첫 화면 바닥의 /privacy·/operator 링크는 S6 법적 페이지와 짝이고 상류 REQ 가 없다
tested-by: [TC-toy-venture-go-101]
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-9: 첫 화면 바닥 법적 링크 (/privacy·/operator)

## 1. 목적

웹 venture 의 첫 화면 바닥에 개인정보처리방침(`/privacy`)과 운영자 정보(`/operator`) 링크를 둔다. 두 페이지의 본문은 S6 가 배포 때 만든다.

- 연결되는 brief 능력: 웹 venture 바닥 법적 링크 규칙(`seo_static.py` 의 `legal_link_missing`)
- 끝나면: 검색 엔진이 읽는 정적 랜딩·FAQ 와 사람이 보는 계산기 첫 화면 모두 바닥에 두 링크가 있다

## 2. 범위

- 영향 파일(추정):
  - `web_holiday_planner/index.html`(`seo-landing` 바닥)
  - `web_holiday_planner/faq.html` 바닥
  - `lib/holiday_planner/ui/planner_home_page.dart` 맨 아래의 작은 링크 줄 둘. 웹에서는 같은 탭에서 `/privacy`·`/operator` 로 간다.
- 링크 글자: 「개인정보처리방침」·「운영자 정보」.
- 명시적 제외(non-goals):
  - 운영자 정보 값(상호·연락처 등)을 쓰지 않는다. S6 가 배포 때 만든다.
  - `/privacy`·`/operator` 페이지 파일을 만들지 않는다.
  - 결과 화면·시트·대화 상자에는 두지 않는다.
- 건드리면 회귀 나는 것:
  - UX-toy-venture-go-01 의 배치. 링크 줄은 계산 버튼과 오류 안내 아래, 화면 맨 아래에 둔다.
  - TC-038 의 360px 넘침 없음.

## 3. 의존성

- 선행 task: TASK-0m, TASK-7(`planner_home_page.dart` 를 마지막으로 고치는 앞선 task), TASK-8(정적 HTML 파일)
- 외부 자원·결정: 링크 글자 둘은 UX 화면 명세에 없다. 법적 링크 규칙을 지키려고 더한 요소라 Key 를 레지스트리에 올리지 않는다.

## 4. 검증 기준

- [ ] V1: `SITE_BASE_URL=https://example.test sh tool/build_holiday_planner_web.sh` 를 돌린다. 그 `build/web` 에 `~/.ai-config/scripts/sdlc/seo_static.py` 를 돌리면 `legal_link_missing` 이 없고 다른 지적도 0건이다(static 층).
- [ ] V2: `build/web/index.html`·`build/web/faq.html` 에 `href="/privacy"` 와 `href="/operator"` 가 각 1건 이상 있다(static 층). TC-toy-venture-go-101(device_manual)의 `/` 첫 응답에 두 링크가 함께 보인다.
- [ ] V3: TC-toy-venture-go-001·038(widget 층)이 그대로 green 이다. 링크 줄이 배치와 360px 넘침을 깨지 않는다는 확인이다. CIC-0005 명령으로 확인한다.
- [ ] V4: `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층).

## N. Notes

_N/A_
