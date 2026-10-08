<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-10-08
last-reviewed: 2026-10-08
status: active
project: sdlc-toy
stack: null
epic-key: toy
input-docs:
  - epics/toy/approvals/2P-toy-01@3baf9a692b02277a929de062770c62ed1972ea4a.md
  - epics/toy/approvals/DESIGN-toy@87734b78409fba9b52e2e8570dd0bcb476bfece4.md
  - epics/toy/approvals/PRD-toy@be8bc25258206486b58c73dce8da0eccd16c506b.md
related: []
supersedes: null
superseded-by: null
---

# toy 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S1·S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S1 | 2P-toy-01 | 3baf9a692b02277a929de062770c62ed1972ea4a | epics/toy/approvals/2P-toy-01@3baf9a692b02277a929de062770c62ed1972ea4a.md |
| S2 | PRD-toy | be8bc25258206486b58c73dce8da0eccd16c506b | epics/toy/approvals/PRD-toy@be8bc25258206486b58c73dce8da0eccd16c506b.md |
| S3 | DESIGN-toy | 87734b78409fba9b52e2e8570dd0bcb476bfece4 | epics/toy/approvals/DESIGN-toy@87734b78409fba9b52e2e8570dd0bcb476bfece4.md |

## 2. S1 대상 파일

| Product 경로 | blob |
|---|---|
| epics/toy/two-pager.md | 3baf9a692b02277a929de062770c62ed1972ea4a |

## 3. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/toy/prd.md | f48da34a5d5e55e9bd6fbe359ecde0c44b5c7ed1 |
| epics/toy/ux/analysis.md | 13600bb99e5de36dd727297fc6f62ac616e43318 |

## 4. S3 대상 파일

| Product 경로 | blob |
|---|---|
| decisions/adr/0001-counter-reset-state.md | 8865d933ccc5515069206fd3bcd91f80c35c693e |
| decisions/adr/0002-ci-checks.md | 0de0e19671897dcde2d3ffa54f8ad931d2f3b9f0 |
| decisions/uxdr/0001-reset-button-placement.md | df3ae7f29dc018583e2e6dea465177ac7ae8b37d |
| epics/toy/test-plan.md | e0bcddbc66989c1289701254f8c43fe6c8ad1a16 |
| epics/toy/ux/analysis.md | 13600bb99e5de36dd727297fc6f62ac616e43318 |
| epics/toy/ux/flows.json | 520d21de28a916918d17fbd8cd103f29bd4684e3 |
| epics/toy/ux/keys.md | 464c2022e688c0ec0c93d2965a99206077e5d526 |
| epics/toy/ux/screens/UX-toy-01.default.png | 59273614a2bc035afe30cb280d2544233a670268 |
| epics/toy/ux/screens/UX-toy-01.md | ef87ac806206fafb99c78c419bb2f20599b0b712 |
| epics/toy/ux/screens/source.json | ef051bcbc65d33ed53f68932b25e73448b2d13fa |
| epics/toy/ux/screens/source/html-file/UX-toy-01.default.html | bbdcea6ad9720ecf8c838ead88dc69690c77c23e |
| epics/toy/ux/screens/source/html-file/tokens.css | 24acfa97bab9a604501f620ef22789056914d26e |
