<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: toy-venture-go
task-id: TASK-8
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
derived: true
derived-reason: 웹 venture 검색 노출 기본 task. 정적 랜딩·FAQ·sitemap·robots·llms.txt 와 그것을 build/web 에 넣는 빌드·배포 설정이고 ADR-0004 2절 부연 2·15 가 정했지만 상류 REQ 가 없다
tested-by: [TC-toy-venture-go-101, TC-toy-venture-go-102, TC-toy-venture-go-103]
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-8: SEO 정적 파일·웹 빌드 스크립트·배포 설정

## 1. 목적

Flutter web 은 본문을 캔버스로 그려 검색 엔진이 읽지 못한다. 그래서 계산기 첫 주소와 FAQ 의 본문을 정적 HTML 로 둔다. 메타·Open Graph·JSON-LD·sitemap·robots·llms.txt 를 갖추고, 빌드 한 번으로 `build/web/` 에 넣는다. Hosting·Cloud Run 배포 설정 파일도 둔다.

- 연결되는 brief 능력: ADR-0004 2절 부연 1·2·15(검색 노출과 배포 대상)
- 끝나면: `sh tool/build_holiday_planner_web.sh` 한 번으로 배포할 `build/web/` 이 나온다. `seo_static.py` 가 찾는 것이 없다.

## 2. 범위

- 영향 파일(추정):
  - `web_holiday_planner/index.html`: Flutter 부트스트랩, `<main id="seo-landing">`, `WebApplication` JSON-LD
  - `web_holiday_planner/faq.html`: `FAQPage` JSON-LD, 「재량휴업일」 질문
  - `web_holiday_planner/robots.txt`·`llms.txt`
  - `web_holiday_planner/sitemap.xml`: sitemap index. `sitemap-pages.xml` 과 `/sitemap-schools.xml` 을 가리킨다.
  - `web_holiday_planner/sitemap-pages.xml`
  - `tool/build_holiday_planner_web.sh`
  - `firebase.json`
  - `Dockerfile.holiday_planner_server`
- 규칙(`context/TASK-0a.md` 1절 부연 2·15):
  - 랜딩과 FAQ 에 `<title>`·description·`og:title`·`og:description`·`og:url`·canonical 을 둔다.
  - 랜딩 본문에 「가족 연휴 계산기」 가 있다. Flutter 첫 프레임 뒤 `seo-landing` 을 숨긴다.
  - robots 는 전부 허용하고 `/api/` 만 막는다. `Sitemap:` 줄을 둔다.
  - 주소 자리는 `__SITE_BASE_URL__` 이고 빌드가 `SITE_BASE_URL` 로 바꾼다. 값이 없으면 빌드가 실패한다.
  - `firebase.json`:
    - `hosting.public` 은 `build/web` 이고 `cleanUrls: true` 다.
    - rewrite `/api/**`·`/schools/**`·`/sitemap-schools.xml` 은 `run.serviceId: holiday-planner-api`·`region: asia-northeast3` 으로 보낸다.
- 명시적 제외(non-goals):
  - 공용 `web/index.html` 수정
  - 바닥 법적 링크(TASK-9)
  - 동의 배너와 GA4(TASK-10)
  - 실제 배포
  - `/privacy`·`/operator` 페이지 본문(S6 가 만든다)
- 건드리면 회귀 나는 것: toy-lite-forced 의 `web/index.html` 과 그 GA4 스니펫.

## 3. 의존성

- 선행 task: TASK-0m(진입점 `lib/main_holiday_planner.dart` 스텁이 있으면 빌드할 수 있다)
- 외부 자원·결정: 사이트 주소(`SITE_BASE_URL`)는 사람이 정한다. 시험 빌드는 `https://example.test` 로 한다.

## 4. 검증 기준

- [ ] V1: `SITE_BASE_URL=https://example.test sh tool/build_holiday_planner_web.sh` 가 성공한다. `build/web/` 에 정적 파일 여섯이 있다. `grep -r "__SITE_BASE_URL__" build/web` 가 0건이다(static 층).
- [ ] V2: `~/.ai-config/scripts/sdlc/seo_static.py` 를 V1 의 `build/web` 에 돌린 결과 지적이 0건이다. 메타·Open Graph·JSON-LD(FAQPage 포함)·sitemap.xml·robots.txt·llms.txt 를 본다. `legal_link_missing` 하나는 TASK-9 뒤 0건이 된다(static 층).
- [ ] V3: TC-toy-venture-go-101·102(device_manual) 대상 문구가 첫 응답 HTML 에 있다. 빌드 산출물에서 다음 둘이 각각 1건 이상이다(static 층). 배포 뒤 S5 서명이 최종 확인이다.
  - `build/web/index.html` 의 `<main id="seo-landing">` 안 「가족 연휴 계산기」
  - `build/web/faq.html` 의 「재량휴업일」
- [ ] V4: TC-toy-venture-go-103(device_manual)의 산출물 부분을 확인한다. 빌드 환경에 가짜 `NEIS_API_KEY=neis-dummy`·`KASI_SERVICE_KEY=kasi-dummy` 를 두고 V1 을 돌린다. 그 뒤 `grep -r` 로 두 값을 찾으면 `build/web` 에서 0건이다(static 층).
- [ ] V5: `firebase.json` 을 `python3 -m json.tool` 로 읽을 수 있다. rewrite 셋이 위 규칙과 같다. `docker build -f Dockerfile.holiday_planner_server .` 가 성공한다. Docker 가 없는 환경이면 이 줄은 사람이 확인한다.
- [ ] V6: `git diff --stat` 에 `web/index.html` 이 없다. CIC-0002(`flutter test --exclude-tags acceptance ...`)가 green 이다(unit 층).

## N. Notes

_N/A_
