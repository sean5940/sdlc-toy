<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-31
last-reviewed: 2026-10-31
status: todo
epic-key: toy-venture-go-r2
task-id: TASK-7
deps: [TASK-0m, TASK-6]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-toy-venture-go-r2-008, REQ-toy-venture-go-r2-009, REQ-toy-venture-go-r2-010, REQ-toy-venture-go-r2-015, REQ-toy-venture-go-r2-016, NFR-toy-venture-go-r2-02, UX-toy-venture-go-r2-03]
tested-by: [TC-toy-venture-go-r2-014, TC-toy-venture-go-r2-015, TC-toy-venture-go-r2-016, TC-toy-venture-go-r2-017, TC-toy-venture-go-r2-027, TC-toy-venture-go-r2-029, TC-toy-venture-go-r2-031, TC-toy-venture-go-r2-033, TC-toy-venture-go-r2-037]
decided-by: [ADR-0005, UXDR-0003]
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0a.md
  - .planning/epics/toy-venture-go-r2/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-7: 알림 가격 안내·사전 등록 칸 (UX-toy-venture-go-r2-03)

## 1. 목적

결과 화면 아래 알림 칸을 같은 자리에서 펼쳐 가격 안내·구매 버튼·이메일 사전 등록으로 결제 의향을 잰다. 결제는 받지 않고 이메일 주소 하나만 보낸다.

- 연결되는 brief 능력: brief 5.3 원문, UXDR-0003 부연 2, REQ-toy-venture-go-r2-008·009·010·015(`pricing_view`·`purchase_intent_click`·`alert_signup_submit`)·016, NFR-toy-venture-go-r2-02
- 끝나면: 「가격 보기」 로 펼친 칸에서 구매 안내와 초점 이동, 동의·이메일 검사, 등록과 그 기다림·실패·끊김이 화면 명세대로 돈다

## 2. 범위

- 영향 파일(추정): `src/ui/screens.tsx` 의 `AlertPanel` 과 `ResultScreen` 의 펼침 연결.
- 규칙(brief 5.3 원문, `context/TASK-0a.md` 1절 부연 9·12):
  - 펼침은 주소를 바꾸지 않는다(모달·시트 아님). 펼칠 때 `pricing_view` 한 번. 「접기」 로 접어도 넣던 이메일은 남는다.
  - 「이용권 구매하기」: `purchase_intent_click`, 버튼 아래 결제 미운영 안내, 이메일 칸으로 초점. 네트워크 요청과 주소 변경이 없다.
  - 등록: `validateSignup` 문제가 있으면 요청 없이 칸 아래 안내(동의 누락·이메일 꼴), 통과하면 `api.preregister(email)`. 요청 중 「등록하는 중」·`disabled`. 성공하면 입력 칸 자리에 「등록됐어요」 와 그 뒤 `alert_signup_submit` 한 번(요청이 풀리기 전에는 보내지 않는다). 등록 뒤 칸을 접지 않는다.
  - 실패·끊김은 등록 버튼 위 `signup_error` 와 `signup_retry_button`. 이메일·동의 표시를 지우지 않는다.
  - 이벤트 매개변수에 이메일·학교 코드·학교 이름을 싣지 않는다.
- 명시적 제외(non-goals): 실제 결제, 서버 사전 등록 경로 수정.
- 건드리면 회귀 나는 것: `ResultScreen`·`ReportScreen` 과 그 TC(TASK-6).

## 3. 의존성

- 선행 task: TASK-0m, TASK-6(같은 `screens.tsx`, 결과 화면의 알림 칸 자리)
- 외부 자원·결정: 사전 등록 본문 `{"email", "consent": true}` 는 ADR-0005 의 지금 가정이다(INDEX N절 열린 점 4).

## 4. 검증 기준

- [ ] V1: 인수 테스트 TC-toy-venture-go-r2-014~017(widget, CIC-0009)이 green 이다. TASK-2 에서 deferred 였던 TC-016 의 화면 단언이 여기서 지난다.
- [ ] V2: TC-toy-venture-go-r2-029(observes EVT-toy-venture-go-r2-03·04·05·06)와 TC-toy-venture-go-r2-027(거절 뒤 전 흐름 전송 0)이 green 이다(widget, CIC-0009).
- [ ] V3: TC-toy-venture-go-r2-031 (라)와 TC-toy-venture-go-r2-033 (나)(사전 등록의 기다림·끊김)가 지난다. TC-033 은 여기서 전부 green 이 된다. TC-031 의 안내 페이지 단언은 TASK-8 까지 deferred 이다.
- [ ] V4: TC-toy-venture-go-r2-037(integration, CIC-0010)의 사전 등록 단계까지 GA4 요청에 `'7010001'`·`'예시초등학교'`·`'parent@example.com'`(인코딩 꼴 포함)이 0회다. fixture 빌드 산출물로 CIC-0010 명령을 돌린 결과를 PR 설명에 붙인다.
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/holiday-planner-web` 위반 0. 로컬 게이트(CIC-0006·0007·0008)가 green 이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
