<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: toy-venture-go
task-id: TASK-8
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/tasks/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 SEO 정적 파일·웹 빌드 스크립트·배포 설정

## 판정 요약

- 만드는 것: `web_holiday_planner/` 정적 파일 여섯(랜딩 `index.html`·`faq.html`·`robots.txt`·`llms.txt`·`sitemap.xml`·`sitemap-pages.xml`)과 빌드 스크립트 `tool/build_holiday_planner_web.sh` 와 `firebase.json` 과 `Dockerfile.holiday_planner_server` 를 둔다. 그 산출물을 `seo_static.py` 와 같은 규칙으로 읽는 dart 단위 테스트(`test/seo/`)도 함께 둔다.
- 지금 판정할 것: 없음. task V·brief 와 다르게 가는 결정은 없다. 아래 가정 A3(og:image 경로)과 A4(`web/` 부재)만 확인하면 된다.
- 남은 위험:
  - 실제 `flutter build web`·`seo_static.py`·`docker build` 는 무인 환경에서 못 돌린다. 이 셋은 PR 확인 표 「미확인(사람 확인)」에 남긴다. dart 테스트는 같은 규칙을 옮긴 것이고 검사기 자체가 아니다.
  - 이 worktree 에는 `web/` 디렉터리가 없다. 실제 `flutter build web` 은 `web/index.html` 이 있어야 돈다.
  - `legal_link_missing` 은 TASK-9 몫이라 남는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 저장소에 `web/`(Flutter web 템플릿)이 없다. `flutter build web` 이 `web/index.html` 을 요구한다 | 사람 / TASK-0m 또는 toy-lite-forced 에픽 | 실제 빌드 전에 `web/` 이 있는지 확인한다. 이 task 는 `web/index.html` 을 만들거나 고치지 않는다(non-goal) |
| `og:image` 가 가리킬 `/icons/Icon-512.png` 는 Flutter web 템플릿이 만드는 파일이다 | 사람 | 실제 빌드 산출물에 그 파일이 있는지 본다. 없으면 이미지 task 가 따로 필요하다 |

## 1. 가정·전제

- A1: 정적 파일 원본은 `web_holiday_planner/` 에 둔다(`context/TASK-0a.md` 2절 파일 목록 그대로). 빌드 스크립트가 `flutter build web` 뒤 이 여섯 파일을 `build/web/` 에 덮어쓴다. `index.html` 을 통째로 덮어쓰므로 Flutter 부트스트랩(`flutter_bootstrap.js`)과 `<base href="/">` 는 이 파일이 직접 가진다.
- A2: `seo_static.py` 를 소스로 읽어 정리한 판정 규칙(아래 표)을 정적 파일이 모두 통과하게 쓴다. 검사기의 `--base-url` 은 `SITE_BASE_URL` 과 같은 값(끝 `/` 없음)이라고 가정한다.
- A3: `og:image` 는 `__SITE_BASE_URL__/icons/Icon-512.png` 로 둔다. 검사기는 값이 비지 않았는지만 봐서 통과한다. 파일 실재는 빌드 산출물에서 사람이 본다(미결 사안).
- A4: `web/` 템플릿은 이 task 밖이다. 빌드 스크립트에 `web/` 존재 검사를 넣지 않는다(flutter 가 스스로 실패한다). 단위 테스트가 임시 폴더에서 가짜 `flutter` 를 PATH 에 두고 스크립트를 돌리기 때문이다.
- A5: 이 task 는 정적 HTML·설정뿐이고 Flutter 위젯 UI 를 바꾸지 않는다. brief 「UX 요지」에 이 파일들의 화면 명세는 없다(5.x 는 위젯 화면 01~04 와 색인 페이지 05). 그래서 디자인/UI 명세 표는 두지 않는다. 새 화면·뷰를 띄우는 task 도 아니라 컨테이너 대안 비교는 해당 없다.
- A6: 주소 자리표시 `__SITE_BASE_URL__` 은 메타·canonical·JSON-LD·sitemap·robots 안에만 쓴다. 빌드 스크립트가 `SITE_BASE_URL` 끝의 `/` 를 떼고 `https?://` 로 시작하는지와 `|`·`&`·`\`·공백이 없는지를 검사한다. 통과하면 `sed "s|__SITE_BASE_URL__|$v|g"` 로 바꾼다. 어긋나면 `flutter` 를 부르기 전에 종료 코드 1 로 끝난다.
- A7: `cleanUrls: true` 라서 FAQ 의 공개 주소는 `/faq` 다. canonical·og:url·sitemap 모두 `__SITE_BASE_URL__/faq` 로 맞춘다.

`seo_static.py`(+`seo_html.py`) 판정 정리. 검사 대상은 `build/web` 이고 지적 코드는 모두 ERROR 다.

| 코드 | 판정 | 정적 파일 설계 |
|---|---|---|
| `sitemap_missing` | `sitemap.xml` 이 XML 이고 `loc`(네임스페이스 무시)가 1개 이상 | sitemap index 안 `<loc>` 둘 |
| `sitemap_base_mismatch` | 모든 `loc` 이 `base` 와 같거나 `base + "/"` 로 시작 | 모든 loc 이 `__SITE_BASE_URL__/...` |
| `robots_missing` / `robots_no_sitemap` | `robots.txt` 를 읽을 수 있고 한 줄이 `sitemap:` 으로 시작(대소문자 무시) | `Sitemap: __SITE_BASE_URL__/sitemap.xml` |
| `llms_missing` | `llms.txt` 가 공백 제외 비어 있지 않음 | 서비스 소개와 핵심 주소 목록 |
| `title_missing` | `index.html` 의 `<title>` 이 공백 제외 비어 있지 않음 | 첫 `<title>` |
| `description_missing` | `<meta name="description" content>` 가 비어 있지 않음 | 있음 |
| `og_missing` | `og:title`·`og:description`·`og:image` 가 `property` 또는 `name` 으로 비어 있지 않게 있음 | 셋과 `og:url` |
| `jsonld_missing` | `application/ld+json` 블록 중 JSON 으로 읽히고 `@type` 이 있는 객체가 1개 이상 | `WebApplication` 한 블록 |
| `static_text_empty` | `head`·`script`·`style`·`noscript`·`template`·`title` 밖 본문 글자(공백 정규화)가 200자 이상 | `seo-landing` 본문 300자 이상 |
| `legal_link_missing` | `<a href>` 끝이 `/privacy` 와 `/operator` | TASK-9 몫이라 이 task 는 만들지 않는다 |
| `faq_missing` | `build_dir` 아래 어느 `.html` 에든 `@type == FAQPage`(`@graph` 안 포함) | `faq.html` 한 블록 |

주의: `noscript`·`template` 안 글자는 본문 글자로 세지 않는다. 본문을 거기에 넣지 않는다. 검사기는 title·description·og 를 `index.html` 에서만 본다. `faq.html` 은 task 규칙(2절)에 따라 같은 메타를 갖게 하지만 검사기는 보지 않는다.

## 2. 영향 파일

신규 파일은 경로가 아직 없다(`web_holiday_planner/`·`tool/`·`test/seo/`·`firebase.json`·`Dockerfile.holiday_planner_server` 모두 부재를 확인했다). 읽기 참조 파일 둘은 Read 로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `web_holiday_planner/index.html` | 신규 | Flutter 부트스트랩과 `<main id="seo-landing">` 과 `WebApplication` JSON-LD 와 메타·OG·canonical | read |
| `web_holiday_planner/faq.html` | 신규 | `FAQPage` JSON-LD 와 「재량휴업일」 질문 | read |
| `web_holiday_planner/robots.txt` | 신규 | 전부 허용 + `/api/` 차단 + `Sitemap:` 줄 | read |
| `web_holiday_planner/llms.txt` | 신규 | 생성형 엔진용 서비스 요약 | read |
| `web_holiday_planner/sitemap.xml` | 신규 | sitemap index: `sitemap-pages.xml` 과 `sitemap-schools.xml` | read |
| `web_holiday_planner/sitemap-pages.xml` | 신규 | urlset: `/` 와 `/faq` | read |
| `tool/build_holiday_planner_web.sh` | 신규 | `flutter build web` 뒤 정적 파일 덮어쓰기와 주소 치환. `SITE_BASE_URL` 필수 | read |
| `firebase.json` | 신규 | hosting.public `build/web` + `cleanUrls` + rewrite 셋 | read |
| `Dockerfile.holiday_planner_server` | 신규 | 서버 이미지(빌드 단계와 실행 단계) | read |
| `test/seo/seo_test_support.dart` | 신규 | `seo_static.py` 규칙을 옮긴 검사 함수와 치환 도우미 | read |
| `test/seo/seo_pages_test.dart` | 신규 | 랜딩·FAQ 단언(V2·V3) | read |
| `test/seo/seo_crawl_files_test.dart` | 신규 | robots·llms·sitemap 단언(V2) | read |
| `test/seo/build_script_test.dart` | 신규 | 가짜 flutter 로 스크립트 실행(V1·V4) | read |
| `test/seo/deploy_config_test.dart` | 신규 | firebase.json·Dockerfile·`web/index.html` 비접촉 단언(V5·V6) | read |
| `lib/main_holiday_planner.dart` | 읽기만 | 빌드 `-t` 대상이고 수정 없음 | read |
| `bin/holiday_planner_server.dart` | 읽기만 | Dockerfile 이 컴파일하는 대상이고 수정 없음 | read |

**손대지 말 것**
- 공용 `web/index.html` 과 그 GA4 스니펫. toy-lite-forced 가 쓰며 이 worktree 에는 없다.
- `pubspec.yaml`·`pubspec.lock`. 의존성 편집 금지이며 Dockerfile 은 COPY 만 한다.
- 바닥 법적 링크(TASK-9)와 동의 배너·GA4 코드(TASK-10)와 `/privacy`·`/operator` 본문(S6).

## 3. Commit 로드맵

각 batch 는 독립 리뷰와 롤백이 된다. 테스트는 그 batch 의 파일만 읽으므로 앞 batch 에서 깨지지 않는다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정) 중 새로 쓰는 판정은 없다. 정적 파일의 존재와 내용만 판정하므로 테스트를 같은 batch 에 둔다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 랜딩·FAQ 정적 HTML | `web_holiday_planner/index.html` `web_holiday_planner/faq.html` `test/seo/seo_test_support.dart` `test/seo/seo_pages_test.dart` | `flutter test test/seo/seo_pages_test.dart`. 커밋 초안: `feat: 랜딩과 FAQ 정적 HTML을 추가한다` |
| 2 | robots·llms·sitemap | `web_holiday_planner/robots.txt` `web_holiday_planner/llms.txt` `web_holiday_planner/sitemap.xml` `web_holiday_planner/sitemap-pages.xml` `test/seo/seo_crawl_files_test.dart` | `flutter test test/seo/seo_crawl_files_test.dart`. 커밋 초안: `feat: robots와 llms와 sitemap 정적 파일을 추가한다` |
| 3 | 웹 빌드 스크립트 | `tool/build_holiday_planner_web.sh` `test/seo/build_script_test.dart` | `flutter test test/seo/build_script_test.dart`. 커밋 초안: `feat: 웹 빌드 스크립트를 추가한다` |
| 4 | 배포 설정 | `firebase.json` `Dockerfile.holiday_planner_server` `test/seo/deploy_config_test.dart` | `flutter test test/seo/deploy_config_test.dart`. 커밋 초안: `feat: Hosting과 서버 이미지 배포 설정을 추가한다` |

마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go`(analyze + `flutter test --exclude-tags acceptance`)를 돌린다. 새 테스트에는 태그를 달지 않으니 이 게이트에 들어간다. 커밋 메시지 끝에 공동 저자 줄을 붙인다.

### batch 별 구현 메모

batch 1 `index.html`
- `<!DOCTYPE html>` `<html lang="ko">` `<base href="/">` `<title>가족 연휴 계산기 - 학교 재량휴업일과 연차로 가장 긴 연휴 찾기</title>`.
- `<meta name="description">`. `og:title`·`og:description`·`og:type=website`·`og:url=__SITE_BASE_URL__/`·`og:image=__SITE_BASE_URL__/icons/Icon-512.png`. `<link rel="canonical" href="__SITE_BASE_URL__/">`.
- JSON-LD: `{"@context":"https://schema.org","@type":"WebApplication","name":"가족 연휴 계산기","url":"__SITE_BASE_URL__/","applicationCategory":"UtilitiesApplication","operatingSystem":"Web","inLanguage":"ko-KR","description":"..."}`.
- `<body>` 안 `<main id="seo-landing">`: `<h1>가족 연휴 계산기</h1>` 과 설명 문단 둘(학교 재량휴업일·공휴일·연차로 가장 긴 연휴를 계산한다)과 사용 순서 `<ol>` 셋과 `<a href="/faq">자주 묻는 질문</a>`. 본문 글자는 300자 이상으로 쓴다(검사 기준 200자에 여유).
- `<script>` 하나로 `window.addEventListener('flutter-first-frame', function () { var el = document.getElementById('seo-landing'); if (el) { el.hidden = true; } });` 를 단다. 그 뒤에 `<script src="flutter_bootstrap.js" async></script>`. 두 스크립트는 JSON-LD 가 아니라서 본문 글자에 안 센다.
- `/privacy`·`/operator` 링크는 넣지 않는다(TASK-9).

batch 1 `faq.html`
- 같은 메타 여섯(title·description·og 넷)과 canonical `__SITE_BASE_URL__/faq`. 부트스트랩은 없다.
- `<h1>자주 묻는 질문</h1>` 아래 질문 셋 이상. 하나는 「재량휴업일이 뭔가요?」 와 답변이며 「재량휴업일」 낱말이 질문과 답에 보인다. 나머지는 어떤 학교를 찾을 수 있나요와 연차는 어떻게 계산하나요.
- `FAQPage` JSON-LD 의 `mainEntity` 는 `Question`(`name` 과 `acceptedAnswer`{`@type: Answer`, `text`}) 배열이다. 화면 질문·답과 글자가 같다.

batch 1 `seo_test_support.dart`
- `const placeholder = '__SITE_BASE_URL__'` 와 `String substitute(String raw, String base)`.
- `List<Map<String, Object?>> jsonLdBlocks(String html)`: 정규식 `<script type="application/ld+json">(.*?)</script>`(dotAll)를 `jsonDecode` 하고 `@graph` 를 펼친다.
- `String visibleText(String html)`: `<head>`·`<script>`·`<style>`·`<noscript>`·`<template>` 블록을 지우고 태그를 지운 뒤 공백을 하나로 정규화한다.
- `Set<String> seoFindingCodes(Directory buildDir, String base)`: 위 표 코드를 그대로 판정해 코드 집합을 돌려준다. 파일이 없으면 해당 코드를 낸다. `legal_link_missing` 은 `<a href>` 끝이 `/privacy`·`/operator` 인지 정규식으로 본다.

batch 1 `seo_pages_test.dart` 케이스
- 치환한 `index.html`: title 이 비어 있지 않다. description·og 셋과 `og:url`·canonical 이 있다. JSON-LD 중 `@type == WebApplication` 이 있다. `visibleText` 가 300자 이상이다. `<main id="seo-landing">` 안에 「가족 연휴 계산기」 가 있다. `flutter-first-frame` 과 `seo-landing` 숨김 스크립트와 `flutter_bootstrap.js` 참조가 있다.
- 치환한 `faq.html`: `FAQPage` 블록이 있고 `mainEntity` 길이가 3 이상이다. 한 질문의 `name` 에 「재량휴업일」 이 있다. canonical 이 `/faq` 로 끝난다.
- 임시 폴더에 두 파일만 치환해 복사하고 `seoFindingCodes` 를 돌리면 `title_missing`·`description_missing`·`og_missing`·`jsonld_missing`·`static_text_empty`·`faq_missing` 이 없다.
- 치환 전 원본에 `__SITE_BASE_URL__` 가 실제로 들어 있다는 단언도 둔다(자리표시가 사라진 파일이 통과하지 않게 한다).

batch 2 파일
- `robots.txt`: `User-agent: *` / `Allow: /` / `Disallow: /api/` / `Sitemap: __SITE_BASE_URL__/sitemap.xml`.
- `llms.txt`: `# 가족 연휴 계산기` / 한 줄 요약 인용문 / `## 주소` 목록(`__SITE_BASE_URL__/` `__SITE_BASE_URL__/faq` `__SITE_BASE_URL__/sitemap.xml`).
- `sitemap.xml`: `<?xml version="1.0" encoding="UTF-8"?>` 아래 `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` 에 `sitemap` 둘: `__SITE_BASE_URL__/sitemap-pages.xml` 과 `__SITE_BASE_URL__/sitemap-schools.xml`.
- `sitemap-pages.xml`: `urlset` 에 `__SITE_BASE_URL__/` 와 `__SITE_BASE_URL__/faq`.

batch 2 `seo_crawl_files_test.dart` 케이스
- robots: `Disallow: /api/` 줄이 있고 `Disallow: /` 단독 줄은 없다(전부 막지 않는다). 치환 뒤 `Sitemap:` 줄이 `https://example.test/sitemap.xml` 이다.
- llms: 공백 제외 비어 있지 않고 `# ` 제목 줄이 있다.
- sitemap.xml: 루트가 `sitemapindex` 이고 `loc` 둘이 각각 `sitemap-pages.xml`·`sitemap-schools.xml` 로 끝난다. 치환 뒤 모든 loc 이 `https://example.test/` 로 시작한다. `sitemap-pages.xml` 은 `urlset` 이고 loc 이 `/` 와 `/faq` 다.
- 여섯 파일을 모두 임시 폴더에 치환 복사해 `seoFindingCodes` 를 돌린다. 결과에서 `legal_link_missing` 을 뺀 집합이 비어야 한다. 이 단언이 V2 의 dart 판이다. TASK-9 가 링크를 넣어도 깨지지 않게 `legal_link_missing` 은 있어도 없어도 허용한다.

batch 3 `tool/build_holiday_planner_web.sh` (sh. `set -eu`)
1. `cd "$(dirname "$0")/.."`.
2. `SITE_BASE_URL="${SITE_BASE_URL:-}"` 가 비었거나 `https?://` 로 시작하지 않거나 `|`·`&`·`\`·공백을 품으면 stderr 에 이유를 쓰고 `exit 1`. 끝 `/` 는 뗀다.
3. `flutter build web --release -t lib/main_holiday_planner.dart --dart-define=GA4_MEASUREMENT_ID="${GA4_MEASUREMENT_ID:-}"`. `NEIS_API_KEY`·`KASI_SERVICE_KEY` 는 이 파일에 쓰지 않고 dart-define 으로도 넘기지 않는다(서버 전용 값).
4. 여섯 파일을 `for f in ...; do sed "s|__SITE_BASE_URL__|$SITE_BASE_URL|g" "web_holiday_planner/$f" > "build/web/$f"; done` 로 쓴다. `sed -i` 는 BSD/GNU 차이가 있어 쓰지 않는다.
5. `grep -rq "__SITE_BASE_URL__" build/web` 이 참이면 남은 자리표시를 알리고 `exit 1`.
6. `web/index.html` 은 읽지도 쓰지도 않는다.

batch 3 `build_script_test.dart` 케이스 (임시 폴더 `tmp`)
- 준비: 저장소의 `tool/build_holiday_planner_web.sh` 와 `web_holiday_planner/*` 를 `tmp` 에 복사한다. `tmp/bin/flutter` 는 가짜 sh 다. 인자를 `$FAKE_FLUTTER_LOG` 에 쓰고 `mkdir -p build/web` 뒤 `build/web/flutter_bootstrap.js` 와 자리표시 `index.html` 을 만든다. 환경은 `PATH=tmp/bin:$PATH`.
- 실행: `Process.run('sh', ['tool/build_holiday_planner_web.sh'], workingDirectory: tmp, environment: {...})`.
- (a) `SITE_BASE_URL` 없음: 종료 코드가 0 이 아니고 가짜 flutter 로그가 없다(flutter 호출 전에 실패).
- (b) `SITE_BASE_URL=https://example.test/`(끝 `/` 포함): 종료 코드 0. `build/web` 에 여섯 파일이 모두 있다. 어느 파일에도 `__SITE_BASE_URL__` 가 없다. canonical 이 `https://example.test/` 이고 `//` 이중이 없다. 가짜 flutter 인자에 `build web --release -t lib/main_holiday_planner.dart` 와 `--dart-define=GA4_MEASUREMENT_ID=` 가 있다.
- (c) `seoFindingCodes(tmp/build/web, 'https://example.test')` 에서 `legal_link_missing` 을 뺀 집합이 비어 있다(V2 연결).
- (d) V4: 환경에 `NEIS_API_KEY=neis-dummy` 와 `KASI_SERVICE_KEY=kasi-dummy` 를 더해 다시 돌린다. `build/web` 전 파일과 가짜 flutter 인자 로그에서 두 값이 0건이다.
- (e) `SITE_BASE_URL=ftp://x` 와 `https://a|b` 도 실패한다.
- 샌드박스가 자식 프로세스를 막아 이 테스트가 못 돌면 (a)~(e) 를 스크립트 텍스트 검사로 낮춘다. 낮출 항목은 `SITE_BASE_URL` 검증 줄이 `flutter build` 줄보다 앞인지와 `__SITE_BASE_URL__` sed 줄이 있는지와 `NEIS`·`KASI` 문자열이 없는지다. 낮췄다면 자가검증 기록에 적는다.

batch 4 `firebase.json`
```
{"hosting":{"public":"build/web","cleanUrls":true,
 "ignore":["firebase.json","**/.*","**/node_modules/**"],
 "rewrites":[
  {"source":"/api/**","run":{"serviceId":"holiday-planner-api","region":"asia-northeast3"}},
  {"source":"/schools/**","run":{"serviceId":"holiday-planner-api","region":"asia-northeast3"}},
  {"source":"/sitemap-schools.xml","run":{"serviceId":"holiday-planner-api","region":"asia-northeast3"}}]}}
```
(실제 파일은 들여쓴 JSON 으로 쓴다.)

batch 4 `Dockerfile.holiday_planner_server`
- 빌드 단계: `ARG FLUTTER_VERSION=3.47.5`(`.github/workflows/ci.yml` 과 같은 값). `FROM ghcr.io/cirruslabs/flutter:${FLUTTER_VERSION} AS build`. `WORKDIR /app`. `COPY pubspec.yaml pubspec.lock ./`. `RUN flutter pub get`. `COPY lib ./lib` 와 `COPY bin ./bin`. `RUN dart compile exe bin/holiday_planner_server.dart -o /out/holiday_planner_server`.
- 실행 단계: `FROM debian:stable-slim`. `RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*`. `COPY --from=build /out/holiday_planner_server /usr/local/bin/holiday_planner_server`. `ENV PORT=8080`. `EXPOSE 8080`. `ENTRYPOINT ["/usr/local/bin/holiday_planner_server"]`.
- `NEIS_API_KEY`·`KASI_SERVICE_KEY`·`SITE_BASE_URL` 은 `ENV`·`ARG` 로 굽지 않는다. Cloud Run 환경 변수로 받는다.

batch 4 `deploy_config_test.dart` 케이스
- `firebase.json` 을 `jsonDecode` 한다(`python3 -m json.tool` 로 읽히는 것과 같은 조건). `hosting.public == 'build/web'` 이고 `cleanUrls == true` 다. rewrites 는 정확히 셋이고 source 집합이 `{/api/**, /schools/**, /sitemap-schools.xml}` 이며 각각 `run.serviceId == 'holiday-planner-api'` 와 `region == 'asia-northeast3'` 다. `/sitemap.xml`·`/faq` 같은 정적 주소는 rewrite 에 없다.
- Dockerfile: `FROM` 줄이 둘이다. `flutter pub get` 이 `dart compile exe bin/holiday_planner_server.dart` 보다 앞이다. `debian:stable-slim` 과 `ca-certificates` 가 있다. `NEIS_API_KEY`·`KASI_SERVICE_KEY` 문자열이 없다.
- V6 비접촉: 빌드 스크립트와 Dockerfile 에 `web/index.html` 이 쓰기 대상으로 나오지 않는다(`> web/` 와 `cp ... web/` 부재). `firebase.json` 의 `hosting.public` 은 `web` 이 아니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | unit | `test/seo/build_script_test.dart`: 가짜 `flutter` 를 PATH 에 두고 임시 폴더에서 스크립트를 돌린다. `SITE_BASE_URL` 없음·나쁜 값은 실패. 정상 값은 종료 코드 0 이고 `build/web` 에 여섯 파일이 있고 `__SITE_BASE_URL__` 가 0건 | `SITE_BASE_URL=https://example.test sh tool/build_holiday_planner_web.sh` 가 성공한다. `build/web/` 에 정적 파일 여섯이 있다. `grep -r "__SITE_BASE_URL__" build/web` 가 0건이다(static 층). |
| V2 | 1 | static | `test/seo/seo_pages_test.dart`: `seoFindingCodes`(seo_static.py 규칙을 옮김)로 index·faq 관련 코드가 없다 | `~/.ai-config/scripts/sdlc/seo_static.py` 를 V1 의 `build/web` 에 돌린 결과 지적이 0건이다. 메타·Open Graph·JSON-LD(FAQPage 포함)·sitemap.xml·robots.txt·llms.txt 를 본다. `legal_link_missing` 하나는 TASK-9 뒤 0건이 된다(static 층). |
| V2 | 2 | static | `test/seo/seo_crawl_files_test.dart`: 여섯 파일 전체에서 `legal_link_missing` 을 뺀 코드 집합이 비어 있다. robots·llms·sitemap 개별 단언 | `~/.ai-config/scripts/sdlc/seo_static.py` 를 V1 의 `build/web` 에 돌린 결과 지적이 0건이다. 메타·Open Graph·JSON-LD(FAQPage 포함)·sitemap.xml·robots.txt·llms.txt 를 본다. `legal_link_missing` 하나는 TASK-9 뒤 0건이 된다(static 층). |
| V3 | 1 | static | `test/seo/seo_pages_test.dart`: 치환한 `index.html` 의 `<main id="seo-landing">` 안에 「가족 연휴 계산기」 1건 이상. `faq.html` 에 「재량휴업일」 1건 이상 | TC-toy-venture-go-101·102(device_manual) 대상 문구가 첫 응답 HTML 에 있다. 빌드 산출물에서 다음 둘이 각각 1건 이상이다(static 층). 배포 뒤 S5 서명이 최종 확인이다. `build/web/index.html` 의 `<main id="seo-landing">` 안 「가족 연휴 계산기」, `build/web/faq.html` 의 「재량휴업일」 |
| V4 | 3 | unit | `build_script_test.dart` (d): 환경에 `NEIS_API_KEY=neis-dummy`·`KASI_SERVICE_KEY=kasi-dummy` 를 두고 스크립트를 돌린 뒤 `build/web` 전 파일과 flutter 인자 로그에서 두 값이 0건 | TC-toy-venture-go-103(device_manual)의 산출물 부분을 확인한다. 빌드 환경에 가짜 `NEIS_API_KEY=neis-dummy`·`KASI_SERVICE_KEY=kasi-dummy` 를 두고 V1 을 돌린다. 그 뒤 `grep -r` 로 두 값을 찾으면 `build/web` 에서 0건이다(static 층). |
| V5 | 4 | static | `test/seo/deploy_config_test.dart`: `firebase.json` JSON 해석과 rewrite 셋의 source·`run.serviceId`·`region` 과 `hosting.public`·`cleanUrls`. Dockerfile 텍스트(`flutter pub get`·`dart compile exe`·`debian:stable-slim`·`ca-certificates`·키 부재) | `firebase.json` 을 `python3 -m json.tool` 로 읽을 수 있다. rewrite 셋이 위 규칙과 같다. `docker build -f Dockerfile.holiday_planner_server .` 가 성공한다. Docker 가 없는 환경이면 이 줄은 사람이 확인한다. |
| V6 | 4 | static | `deploy_config_test.dart`: 스크립트·Dockerfile·firebase.json 이 `web/index.html` 을 쓰지 않는다. 최종 변경 목록(`git diff --name-only origin/epic/toy-venture-go`)에 `web/index.html` 이 없다 | `git diff --stat` 에 `web/index.html` 이 없다. CIC-0002(`flutter test --exclude-tags acceptance ...`)가 green 이다(unit 층). |
| V6 | 4 | unit | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go`: 새 `test/seo/*` 를 포함한 전체 `flutter test --exclude-tags acceptance` 가 green | `git diff --stat` 에 `web/index.html` 이 없다. CIC-0002(`flutter test --exclude-tags acceptance ...`)가 green 이다(unit 층). |

PR 확인 표 「미확인(사람 확인)」에 남기는 것
- 실제 `SITE_BASE_URL=https://example.test sh tool/build_holiday_planner_web.sh` 성공(V1)과 그 `build/web` 에 대한 `grep -r`(V1·V4). 단위 테스트는 가짜 flutter 로 스크립트 로직만 본다.
- 실제 `python3 ~/.ai-config/scripts/sdlc/seo_static.py build/web --base-url https://example.test` 지적 0건(`legal_link_missing` 제외. V2).
- `docker build -f Dockerfile.holiday_planner_server .` 성공(V5). 베이스 이미지 태그 `ghcr.io/cirruslabs/flutter:3.47.5` 실재도 함께 본다.
- 배포 뒤 첫 응답 HTML 확인(V3. S5 서명).

## 5. 리스크·트레이드오프

- 리스크: 검사기 규칙을 dart 로 옮긴 `seoFindingCodes` 가 원본과 어긋나면 dart 테스트는 green 이어도 실제 `seo_static.py` 는 red 일 수 있다. 대응: 위 판정 표를 소스에서 그대로 옮기고 코드 이름을 같게 했다. PR 에서 사람이 실제 검사기를 한 번 돌린다(미확인 표).
- 리스크: `web/` 템플릿이 없어 실제 빌드가 막힌다. 대응: 미결 사안으로 올렸다. 스크립트가 `web/index.html` 을 만들어 넣는 우회는 non-goal 이라 하지 않는다.
- 리스크: `og:image` 파일이 빌드에 없으면 소셜 미리보기가 깨진다(검사기는 통과한다). 대응: 미결 사안으로 올렸다.
- 리스크: `flutter-first-frame` 이 안 오면 랜딩이 캔버스 밑에 남는다. 대응: Flutter 엔진이 첫 프레임 뒤 `window` 로 보내는 표준 이벤트다. 실제 확인은 배포 뒤 S5 서명에서 한다.
- 리스크: 가짜 `flutter` 를 쓰는 테스트가 `sh`·`sed`·`grep` 에 기댄다. 대응: CI(ubuntu)와 macOS 모두 표준 도구다. 자식 프로세스가 막히면 텍스트 검사로 낮춘다(batch 3 메모).
- 트레이드오프: `cleanUrls` 때문에 FAQ 공개 주소가 `/faq` 이고 `faq.html` 이라는 이름은 밖에 안 보인다. sitemap 과 canonical 이 `/faq` 로 일치해야 해서 테스트가 단언한다.
- 공용 심볼 fan-in: 수정하는 export 심볼이 없다. graphify skip 사유: 신규 정적 파일·설정·테스트뿐이고 기존 `lib/`·`bin/` 은 읽기만 한다.
- 후보 단일성: 영향 후보가 모두 신규라 좁힐 경합 후보가 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족(index·faq 관련 코드 없음) · static test/seo/seo_pages_test.dart<br>V3 충족 · static test/seo/seo_pages_test.dart<br>gate_verify 결과: GATE_VERIFY_RESULT=green tests_run=11 | skip: 신규 정적 파일·테스트뿐, export 변경 없음 | 미실행 — 정적 파일 신규라 되돌릴 기존 판정 없음 | 테스트: test/seo/seo_pages_test.dart ← V2·V3 — 케이스 10개 / 경계값 1(본문 300자)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (나머지 9개는 plan 이 V2·V3 의 dart 판으로 지정한 정적 파일 내용 단언이라 다섯 종류에는 안 든다)<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족(여섯 파일 합쳐 legal_link_missing 외 지적 0) · static test/seo/seo_crawl_files_test.dart<br>gate_verify 결과: GATE_VERIFY_RESULT=green tests_run=17 | skip: 신규 정적 파일·테스트뿐, export 변경 없음 | 미실행 — 정적 파일 신규라 되돌릴 기존 판정 없음 | 테스트: test/seo/seo_crawl_files_test.dart ← V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (정적 파일 내용 존재 단언 6개, 다섯 종류에 안 들지만 plan 이 V2 의 dart 판으로 지정)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(가짜 flutter 로 종료 코드 0·여섯 파일·자리표시 0건) · unit test/seo/build_script_test.dart<br>V4 충족(두 더미 키 산출물·인자 로그 0건) · unit test/seo/build_script_test.dart<br>V2 연결 충족(법적 링크 외 지적 0)<br>샌드박스에서 Process.run 이 동작해 스크립트 텍스트 검사로 낮추지 않았다<br>gate_verify 결과: GATE_VERIFY_RESULT=green tests_run=22 | skip: 신규 스크립트·테스트뿐, export 변경 없음 | 미실행 — 신규 스크립트라 되돌릴 기존 판정 없음 | 테스트: test/seo/build_script_test.dart ← V1·V4 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0 (검증 줄이 flutter 호출보다 앞서는 순서 1, 주소 값 없음·나쁜 값 2, 나머지 2개는 산출물 내용 단언)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V5 충족(firebase.json 해석·rewrite 셋·Dockerfile 텍스트) · static test/seo/deploy_config_test.dart (docker build 는 사람 확인)<br>V6 충족(web/index.html 비접촉) · static test/seo/deploy_config_test.dart + unit gate_verify<br>gate_verify 결과: GATE_VERIFY_RESULT=green tests_run=27 | skip: 신규 설정·테스트뿐, export 변경 없음 | 미실행 — 신규 설정이라 되돌릴 기존 판정 없음 | 테스트: test/seo/deploy_config_test.dart ← V5·V6 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1(pub get 이 컴파일보다 먼저)·null 빈값 0·화면 동작 0 (나머지 4개는 설정 내용 단언)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |

## S6 되돌림 1회차 (2026-10-29)

S6 미리보기 스모크가 `consent_banner_missing` 과 `ga4_event_missing school_select_view` 를 냈다. TC-toy-venture-go-101 이 통과하도록 구현을 고친다. `test/acceptance` 와 테스트 실행 환경은 잠금이라 건드리지 않는다. 위 1~6절 본문은 고치지 않는다. 이 절만 덧붙인다.

### 판정 요약 (되돌림)

- 만드는 것: 동의 버튼에 스모크가 찾는 `data-sdlc-consent` 속성을 단다. 동의 값이 아직 없을 때 난 이벤트는 메모리 대기열에 두었다가 동의 뒤 한 번 내보낸다. 웹 전송 계층은 `?sdlc_smoke=1` 이 있으면 모든 GA4 이벤트에 `sdlc_smoke=1` 을 싣는다.
- 지금 판정할 것:
  - D1(동작 변경): TASK-10 이 정한 "동의 전 이벤트는 버리고 되살리지 않는다"(`analytics_consent_test.dart` 의 '동의 전에 버린 이벤트는 되살리지 않고 동의 뒤 이벤트부터 나간다')를 "미결정(null)일 때만 대기열에 두고 granted 가 되면 한 번 보낸다"로 바꾼다. 원문 위치는 `lib/holiday_planner/analytics/analytics_consent.dart` 의 `logEvent` 와 `impl/TASK-10.md` 리스크 절이다. 동의 전에는 네트워크로 아무것도 나가지 않으므로 "동의 전에는 GA4 요청이 하나도 나가지 않는다" 는 그대로 지켜진다. 이유: `school_select_view` 가 첫 프레임 뒤 한 번만 나서 첫 방문에서는 동의 전에 버려진다. 스모크는 첫 단계에서 동의를 누르므로 GA4 에 영영 안 잡힌다. 바꾸지 않으면 첫 방문 사용자의 첫 화면 조회는 항상 빠진다.
  - 디자인/UI 명세 표는 두지 않는다. brief 「UX 요지」에 동의 배너 명세가 없다. 바뀌는 것은 버튼 속성과 스크립트뿐이라 문구·배치는 그대로다.
- 남은 위험:
  - 실제 S6 스모크 재실행과 GA4 실시간 수 증가는 무인 환경에서 못 돌린다. 사람 확인(미확인)으로 남긴다.
  - 대기열 상한 10 은 가정이다(A-R3).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 대기열 상한 값(10)과 "넘으면 오래된 것부터 버림" 이 맞는지 | 사람 | 첫 방문에서 동의 전에 나는 이벤트가 10개를 넘을 일이 없으면 그대로 둔다. 근거 없는 가정이라 틀리면 값만 바꾼다 |
| 동의 값이 `granted`·`denied` 가 아닌 낯선 문자열일 때 | 사람 | 이 계획은 null 만 미결정으로 보고 낯선 값은 denied 처럼 비운다. 다르게 하려면 알려 준다 |

### 가정·전제 (되돌림)

- A-R1: 스모크 계약은 `~/.ai-config/scripts/sdlc/web/smoke.mjs` 와 `release_smoke.py` 를 메인이 읽어 정리한 것을 그대로 쓴다. 선택자는 `[data-sdlc-consent=accept]` 이다. 같은 브라우저 문맥이라 localStorage 동의가 다음 단계로 이어진다.
- A-R2: 근본 원인은 둘이고 확신도는 "확정"이다(메인이 코드로 확인).

| 증상 | 근본 원인 | 원인 확신도 |
|---|---|---|
| `consent_banner_missing` | `web_holiday_planner/index.html` 의 동의 버튼에 `data-sdlc-consent` 속성이 없어 스모크가 못 누른다 | 확정 |
| `ga4_event_missing school_select_view` | 이벤트가 동의 전에 한 번 나고 버려진다. 동의 뒤 다시 나지 않으며 앱은 localStorage 변화를 알 방법도 없다 | 확정 |

- A-R3: 대기열 상한은 10 이다. 근거 없는 가정이고 미결 사안에 올렸다.
- A-R4: 대기열은 메모리뿐이다(저장 안 함). 새로고침하면 사라진다. 이미 동의한 방문이면 `logEvent` 가 바로 보낸다.
- A-R5: `sdlc_smoke` 는 `send` 가 싣는 이벤트 매개변수에만 단다. `gtag('config')` 호출은 `send_page_view: false` 라 요청이 따로 나가지 않아 대상이 아니다. 판정 함수는 순수 함수이고 화면 코드·recorder 는 바뀌지 않는다.
- A-R6: 동의 변경 알림은 `window` 의 `analytics-consent-change` 이벤트로 한다. `index.html` 이 `choose()` 에서 localStorage 를 쓴 뒤 보내고 웹 어댑터가 듣는다.
- 동의 판정: null 은 미결정이라 대기한다. `granted` 는 전송한다. 그 밖의 값(`denied` 포함)은 거절이라 대기열을 비운다.

### 영향 파일 (되돌림)

모두 Read 로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/holiday_planner/analytics/analytics_consent.dart` | 수정 | 대기열(상한 10)·`onConsentChanged()`·순수 함수 `withSmokeMarker` | read |
| `lib/holiday_planner/analytics/ga4_planner_analytics_web.dart` | 수정 | `analytics-consent-change` 리스너와 `send` 에서 `withSmokeMarker(parameters, web.window.location.search)` 적용 | read |
| `web_holiday_planner/index.html` | 수정 | 버튼 속성 `data-sdlc-consent` 와 `choose()` 의 `dispatchEvent` | read |
| `test/holiday_planner/analytics/analytics_consent_test.dart` | 수정 | 기존 '되살리지 않는다' 테스트를 새 동작으로 바꾸고 케이스를 더한다 | read |
| `test/seo/analytics_banner_test.dart` | 수정 | index.html 속성·디스패치와 어댑터 리스너 존재 정적 단언 | read |
| `lib/holiday_planner/analytics/ga4_planner_analytics_stub.dart` | 읽기만 | 비웹 구현이라 변경 없음(대기열은 `ConsentGatedAnalytics` 안에 있다) | read |

손대지 말 것: `test/acceptance/`·테스트 실행 환경·index.html 의 SEO 요소·법적 링크·`seo-landing`·`lib/main_holiday_planner.dart`·화면 코드·recorder.

### Commit 로드맵 (되돌림)

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| R1-1 | 미결정 이벤트 대기열·동의 변경 알림·스모크 표식 | `lib/holiday_planner/analytics/analytics_consent.dart` `test/holiday_planner/analytics/analytics_consent_test.dart` | `flutter test test/holiday_planner/analytics/analytics_consent_test.dart`. 커밋 초안: `fix: 동의 전 이벤트를 대기열에 두었다가 동의하면 한 번 보낸다` |
| R1-2 | 동의 버튼 속성·동의 변경 이벤트·웹 어댑터 연결 | `web_holiday_planner/index.html` `lib/holiday_planner/analytics/ga4_planner_analytics_web.dart` `test/seo/analytics_banner_test.dart` | `flutter test test/seo/analytics_banner_test.dart`. 커밋 초안: `fix: 동의 버튼에 스모크용 속성을 달고 동의가 바뀌면 앱에 알린다` |

마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go` 한 줄을 돌린다. R1-1 이 판정(null 빈값·판정 순서·경계값)을 새로 쓰므로 테스트를 같은 batch 에 둔다. R1-2 의 정적 단언은 판정이 아니라 파일 내용 확인이다. 커밋 메시지는 한국어이고 끝에 공동 저자 줄을 붙인다.

batch R1-1 메모
- `logEvent(name, params)`: `measurementId == ''` 이면 읽기 없이 즉시 반환한다(기존 유지). 동의 값을 읽어 `granted` 면 대기열을 먼저 보낸 뒤 현재 이벤트를 보낸다. null 이면 `(name, params)` 를 대기열 끝에 넣고 10개를 넘으면 맨 앞부터 버린다. 그 밖의 값이면 대기열을 비우고 반환한다. 전체를 `try/catch` 로 감싸 예외를 삼키는 기존 규칙은 그대로다.
- 내부 `_flush()`: 처음이면 `transport.load` 를 한 번 호출한다. 대기열을 복사해 먼저 비우고 항목마다 `try/catch` 로 `transport.send` 를 부른다. 한 건이 실패해도 나머지는 나가고 같은 건이 다시 나가지도 않는다.
- 공개 `void onConsentChanged()`: `measurementId` 가 비면 반환한다. 동의 값을 읽어 `granted` 면 `_flush()` 를 부른다. null 이면 아무것도 안 한다. 그 밖의 값이면 대기열을 비운다. 예외는 삼킨다.
- `Map<String, Object> withSmokeMarker(Map<String, Object> params, String search)`: `search` 앞의 `?` 를 떼고 `Uri(query: ...).queryParameters['sdlc_smoke'] == '1'` 이면 기존 매개변수에 `'sdlc_smoke': '1'` 을 더한 새 맵을 돌려준다. 아니면 `params` 를 그대로 돌려준다. 입력을 바꾸지 않는다. 잘못된 쿼리는 예외 대신 원본을 돌려준다.
- 테스트(`analytics_consent_test.dart`): 기존 '동의 전에 버린 이벤트는 되살리지 않고…' 를 '동의 전 이벤트는 대기열에 두고 동의 뒤 첫 이벤트에서 순서대로 먼저 보낸다'(기대: `load:G-X`·`send:school_select_view`·`send:plan_calculated`)로 바꾼다. 더하는 케이스:
  - null 에서 쌓고 `onConsentChanged()` 를 부르면 `load` 1회 뒤 대기 이벤트가 순서대로 나간다. 다시 부르면 중복 전송이 없다.
  - 대기열이 비었으면 granted 로 `onConsentChanged()` 를 불러도 `load` 를 부르지 않는다(보낼 것이 없다).
  - denied 로 바뀐 뒤 `onConsentChanged()` 는 대기열을 비운다. 이후 granted 가 되어도 이전 이벤트는 나가지 않는다.
  - 상한: 12개를 쌓으면 flush 때 뒤 10개만 순서대로 나간다(경계값 10·11).
  - 동의 전(null)에는 `onConsentChanged()` 를 불러도 전송 계층 호출이 0건이다.
  - `withSmokeMarker`: `?sdlc_smoke=1` 은 표식 있음. `''`·`?sdlc_smoke=0`·`?x=1` 은 없음. `?sdlc_smoke=1&a=b` 는 있음. 원본 맵은 불변이고 기존 매개변수는 유지된다.

batch R1-2 메모
- `index.html`: 동의 버튼에 `data-sdlc-consent="accept"` 를, 거절 버튼에 `data-sdlc-consent="decline"` 을 단다. `choose()` 는 `localStorage.setItem` 을 쓴 다음에 `banner.hidden = true` 와 함께 `window.dispatchEvent(new Event('analytics-consent-change'))` 를 부른다. 기존 `analytics_banner_test.dart` 가 문자열로 확인하는 `getElementById(...)\n        .addEventListener('click', function () { choose('granted'); });` 두 줄은 줄 모양을 바꾸지 않는다.
- 어댑터: `createGa4PlannerAnalytics` 가 `ConsentGatedAnalytics` 를 지역 변수로 만든다. `web.window.addEventListener('analytics-consent-change', ...toJS)` 의 콜백이 `analytics.onConsentChanged()` 를 부른다. `_WebGa4Transport.send` 는 `withSmokeMarker(parameters, web.window.location.search)` 결과를 `jsify` 한다. 리스너 등록과 `location.search` 읽기는 try/catch 로 막아 실패해도 앱을 막지 않는다.
- 정적 단언(`analytics_banner_test.dart` 에 테스트 둘 추가):
  - 치환한 index.html 의 accept 버튼 태그에 `data-sdlc-consent="accept"` 가 있고 decline 버튼 태그에 `data-sdlc-consent="decline"` 이 있다.
  - `choose` 함수 본문에서 `setItem` 위치가 `dispatchEvent(new Event('analytics-consent-change'))` 위치보다 앞이다.
  - 어댑터 소스 텍스트에 `analytics-consent-change`·`onConsentChanged`·`withSmokeMarker` 가 있다(어댑터는 `dart:js_interop` 이라 VM 에서 못 돌려 텍스트로 낮춘다. 자가검증 기록에 적는다).
  - 기존 '여섯 파일 지적 코드 없음' 테스트가 그대로 green 이다(SEO 요소 비접촉 확인).

### 검증 매핑 (되돌림)

task V1~V6 의 판정은 그대로이고 위 batch 를 다시 돌려도 바뀌지 않는다. 이번 되돌림이 더하는 확인은 S6 결함 둘이다. task 의 V 가 아니라서 `V-S6a`·`V-S6b` 로 적는다. V3 과 V6 은 `index.html` 변경 뒤에도 `seo-landing` 과 기존 단언이 그대로임을 게이트 green 으로 다시 본다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V-S6a | R1-2 | static | `test/seo/analytics_banner_test.dart`: 동의·거절 버튼의 `data-sdlc-consent` 와 `choose()` 의 `analytics-consent-change` 디스패치 | S6 미리보기 스모크의 `[data-sdlc-consent=accept]` 버튼을 찾아 누른다(`consent_banner_missing` 이 사라진다). 실제 재실행은 사람 확인 |
| V-S6b | R1-1 | unit | `test/holiday_planner/analytics/analytics_consent_test.dart`: null 대기 뒤 granted flush·denied 비움·상한 10·`onConsentChanged` 로 `load` 1회·`withSmokeMarker` 판정 | 첫 방문에서 동의 전에 난 `school_select_view` 가 동의 뒤 GA4 에 한 번 보내지고 동의 전에는 GA4 요청이 하나도 나가지 않는다 |
| V-S6b | R1-2 | static | `analytics_banner_test.dart`: 어댑터 소스 텍스트에 `analytics-consent-change`·`onConsentChanged`·`withSmokeMarker` 가 있다 | 스모크로 연 페이지(`?sdlc_smoke=1`)의 GA4 요청에 `sdlc_smoke` 매개변수가 실린다 |
| V3, V6 | R1-1, R1-2 | unit | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-venture-go`: analyze 와 `flutter test --exclude-tags acceptance` 전체 green | `git diff --stat` 에 `web/index.html` 과 `test/acceptance` 가 없다. 기존 SEO 단언이 그대로 green 이다 |

PR 확인 표 「미확인(사람 확인)」에 남기는 것
- S6 미리보기 스모크를 다시 돌려 `consent_banner_missing`·`ga4_event_missing school_select_view` 가 사라졌는지(TC-toy-venture-go-101).
- GA4 실시간 보고서에서 `school_select_view` 가 첫 방문 동의 뒤 잡히는지와 `sdlc_smoke=1` 매개변수가 붙은 이벤트로 보이는지.

### 리스크·트레이드오프 (되돌림)

- 리스크: 대기열이 TASK-10 의 동의 모델을 넓힌다. 동의 전에 이벤트 이름·매개변수가 메모리에 잠시 남는다. 대응: 네트워크로는 안 나가고 저장도 안 하며 새로고침하면 사라진다. denied 로 바뀌면 즉시 비운다. 학교 정보·이메일은 애초에 매개변수에 안 싣는다는 TASK-5/10 계약은 그대로다.
- 리스크: 사용자가 동의도 거절도 안 하고 오래 머물면 대기열은 10개에서 멈춘다. 대응: 상한이 막고 오래된 것부터 버린다.
- 리스크: `analytics-consent-change` 이벤트가 안 오는 경로(다른 탭에서 동의하는 `storage` 이벤트)는 다루지 않는다. 대응: 다음 `logEvent` 가 granted 를 읽고 대기열을 먼저 보내므로 늦어질 뿐 잃지 않는다.
- 리스크: 어댑터 변경은 `dart:js_interop` 이라 VM 단위 테스트가 못 돈다. 대응: 판정 로직을 순수 함수와 `ConsentGatedAnalytics` 로 뽑아 VM 에서 시험한다. 어댑터는 얇게 유지해 정적 텍스트 단언과 사람 확인(S6 재실행)으로 받는다.
- 공용 심볼 fan-in: 수정하는 export 는 `ConsentGatedAnalytics`(공개 메서드 추가와 `logEvent` 동작 변경)와 새 `withSmokeMarker` 다. `lib/` 의 사용처는 `ga4_planner_analytics_web.dart` 하나이고 테스트 사용처는 `analytics_consent_test.dart` 하나다(Grep 으로 확인했고 caller 는 5 이하). graphify skip 사유: 이 worktree 에 `graphify-out/graph.json` 이 없다. 인터페이스(`PlannerAnalytics.logEvent` 시그니처)는 그대로라 호출부 호환은 유지된다.
- 후보 단일성: 영향 후보가 모두 이름으로 특정돼 경합이 없다.

### 자가검증 기록 (되돌림)

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| R1-1 | V-S6b 충족(null 대기 뒤 granted flush·denied 비움·상한 10·onConsentChanged 로 load 1회·withSmokeMarker) · unit test/holiday_planner/analytics/analytics_consent_test.dart<br>gate_verify 결과: GATE_VERIFY_RESULT=green tests_run=246 | 공용 심볼 ConsentGatedAnalytics·withSmokeMarker 를 바꿨으나 graphify skip: worktree 에서 graphify MCP 가 막혀 호출 못 함. Grep 으로 사용처 확인, lib 는 ga4_planner_analytics_web.dart 하나, 테스트는 analytics_consent_test.dart 하나(caller 5 이하). PlannerAnalytics.logEvent 시그니처는 그대로 | 미실행 — 이번 회차는 revert-to-red 를 따로 돌리지 않았다. 옛 '되살리지 않는다' 테스트를 새 동작 기대로 바꿔 구동작과 정반대 단언이 된다 | 테스트: test/holiday_planner/analytics/analytics_consent_test.dart ← V-S6b — 케이스 8개 추가·수정(기존 1개 교체 포함) / 경계값 1(12개 중 10개)·단위 변환 0·판정 순서 2(대기 먼저 현재 나중·granted 뒤 flush)·null 빈값 3(null 대기·null 때 알림 무호출·빈 대기열 무로드)·화면 동작 0 (나머지 2개는 denied 비움, withSmokeMarker 판정)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V-S6b 대응<br>주석 문체: 직역·의인화·자리 0건 |
| R1-2 | V-S6a 충족 · static test/seo/analytics_banner_test.dart (버튼 속성·choose 의 setItem 뒤 dispatchEvent)<br>V-S6b 충족 · static test/seo/analytics_banner_test.dart (어댑터 소스 텍스트, dart:js_interop 이라 VM 에서 못 돌려 텍스트 단언으로 낮춤)<br>V3·V6 재확인: 기존 '여섯 파일 지적 코드 없음' green. gate_verify 결과: GATE_VERIFY_RESULT=green tests_run=249 | skip: 어댑터는 비공개 헬퍼와 팩토리 내부 변경뿐, 공용 시그니처 변경 없음(createGa4PlannerAnalytics 시그니처 동일) | 미실행 — 정적 파일 내용 단언이라 되돌릴 판정이 없다 | 테스트: test/seo/analytics_banner_test.dart ← V-S6a·V-S6b — 케이스 3개 추가 / 경계값 0·단위 변환 0·판정 순서 1(setItem 이 dispatchEvent 보다 앞)·null 빈값 0·화면 동작 0 (나머지 2개는 파일 내용 단언)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

_N/A_
