<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-31
last-reviewed: 2026-10-31
status: draft
epic-key: toy-venture-go-r2
task-id: TASK-9
input-docs:
  - .planning/epics/toy-venture-go-r2/brief.md
  - .planning/epics/toy-venture-go-r2/tasks/TASK-9.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-9 SEO 파일 — 메타·Open Graph·JSON-LD·sitemap·robots·llms.txt

## 판정 요약

- 만드는 것: 각 화면의 메타(title·description·canonical·Open Graph)와 JSON-LD(`/` WebApplication · `/about` AboutPage · 안내 페이지 WebPage + `dateModified`=빌드 날 · FAQPage 없음)를 넣는다. 지금 빈 껍데기인 `sitemap.ts`·`robots.ts`·`llms.txt/route.ts` 를 채운다. Open Graph 이미지(`/og.png`)와 홈 정적 소개 문단을 더한다. 주소·문구·JSON-LD 를 만드는 일은 순수 함수 한 파일(`src/build/seo.ts`)에 모아 vitest 로 시험한다.
- 지금 판정할 것:
  1. 홈 정적 본문 보강. `seo_static.py` 의 `static_text_empty` 는 `out/index.html` 본문이 200자 미만이면 지적한다. 지금 홈 화면 본문은 머리글·제목·라벨·바닥글을 다 더해도 60자 안팎이다(`src/ui/screens.tsx` 211~240행). V1(지적 0건)을 채우려면 홈에 정적 소개 문단이 필요하다. task 2절 non-goals 는 「화면 본문」을 뺐다. 다만 UX-01 `default` 명세의 「제목 아래 설명 한 줄」이 현재 구현에 빠져 있다. 그 누락을 채우는 것으로 읽는다(기본값: 채운다). 반대로 정하면 V1 에 `static_text_empty` 하나가 남는다.
  2. `seo_static.py` 호출에 `--no-faq` 를 붙인다. task V1 원문 명령에는 없다. 없으면 `faq_missing` 이 나는데 task 는 FAQPage 를 두지 않기로 했다(ADR-0005 2절 부연 14). V1 의 「지적 0건」을 「`--no-faq` 로 0건」으로 읽는다.
  3. Open Graph 이미지. `seo_static.py` 가 `og:image` 를 요구하지만 task 와 앱에 이미지가 없다(`public/` 도 없다). 이 세션은 PNG 바이너리를 만들 수 없다. 그래서 `app/og.png/route.tsx`(`next/og` ImageResponse · `force-static`)로 `out/og.png` 를 만든다. `ImageResponse` 기본 글꼴에는 한글이 없고 Pretendard woff2 는 못 쓴다. 이미지 글자는 영문 서비스 이름뿐이다(기본값). 운영용 시안은 나중에 `public/og.png` 로 바꿔도 메타 주소가 같다.
  4. `/about` 의 `<title>` 을 「서비스 안내 - 가족 연휴 계산기」로 바꾼다. 서비스 이름이 들어 있어 TC-022(`toHaveTitle(/가족 연휴 계산기/)`)는 그대로 통과한다. `/result`·`/report` 는 robots 가 막는 화면이라 메타를 건드리지 않는다.
- 남은 위험: (a) `gate_verify.sh` 의 gates 는 `flutter analyze`·`flutter test` 뿐이다. vitest·`next build`·`seo_static.py` 는 래퍼 밖 명령이 받는다. (b) `legal_link_missing` 은 TASK-10 전까지 남는다(task 가 허용한 부분이다). (c) `ImageResponse` 가 `output: 'export'` 라우트 핸들러에서 도는지는 이 세션이 빌드로 확인하지 못했다. 막히면 batch 3 에서 멈추고 blocker 로 올린다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `siteUrl()` 은 이미 있다(`src/build/apiOrigin.ts` 16행). `SDLC_SITE_URL` → `SITE_BASE_URL` → `http://localhost:3000` 순이고 빈 문자열은 값 없음으로 본다(`apiOrigin.test.ts` 가 이미 시험한다). 이 task 는 새로 만들지 않고 호출만 한다. 사이트 주소는 경로 없는 origin 이라고 가정하고 `new URL(path, base)` 로 잇는다.
- A2: 안내 페이지 목록은 TASK-8 이 만든 `loadGuideData()`(`src/build/guideData.ts`)를 sitemap·llms.txt·안내 페이지가 함께 쓴다. 같은 환경 값으로는 한 번만 읽는 모듈 캐시가 있어 빌드 중 서버를 다시 부르지 않는다. `builtOn` 이 「빌드 날」이고 `dateModified` 로 쓴다.
- A3: `output: 'export'` 에서 `app/sitemap.ts`·`app/robots.ts`·라우트 핸들러가 정적 파일이 되려면 `export const dynamic = 'force-static'` 이 필요하다. 세 파일은 이미 그 줄을 갖고 있다(`sitemap.ts`·`robots.ts` 3행 · `llms.txt/route.ts` 1행). 이 task 는 그대로 둔다. 새 `og.png/route.tsx` 에도 같은 줄을 넣는다.
- A4: `seo_static.py` 를 정독한 검사 이름과 이 계획의 대응.

| 검사 코드 | 조건 | 이 계획에서 만족시키는 곳 |
|---|---|---|
| sitemap_missing | `out/sitemap.xml` 이 XML 이고 loc 가 1개 이상 | batch 2 `sitemap.ts` (`/`·`/about` 이 항상 들어가 loc 0개가 없다) |
| sitemap_base_mismatch | 모든 loc 가 `--base-url` 로 시작 | batch 2: loc 를 `siteUrl()` 로 만든다. 시험 빌드는 `SDLC_SITE_URL=https://example.test` |
| robots_missing / robots_no_sitemap | `robots.txt` 가 있고 `Sitemap:` 줄이 있음 | batch 2 `robots.ts` 의 `sitemap` 필드 |
| llms_missing | `llms.txt` 가 비어 있지 않음 | batch 2 `llms.txt/route.ts` |
| title_missing | index title 이 비어 있지 않음 | 기존 「가족 연휴 계산기」 유지 |
| title_missing_service_name | `service_name` 인자는 함수에만 있고 CLI 에는 없다 | 명령줄에서는 안 돈다. title 에 서비스 이름은 유지한다 |
| description_missing | index `meta description` | batch 4 홈 `metadata.description` |
| og_missing | `og:title`·`og:description`·`og:image` 셋 | batch 3(`/og.png`) · batch 4(`openGraph.images` 를 페이지 메타마다 명시) |
| jsonld_missing | index 에 읽을 수 있는 ld+json | batch 4 홈 WebApplication |
| faq_missing | FAQPage 가 어디에도 없으면 지적 | `--no-faq` 로 끈다(판정 2). FAQPage 는 두지 않는다 |
| static_text_empty | index 본문 200자 이상 | batch 5 홈 소개 문단(판정 1) |
| legal_link_missing | `/privacy`·`/operator` 링크 | TASK-10 몫이다. 이 task 에서는 남아도 된다 |

- A5: Next 메타데이터에서 페이지가 `openGraph` 를 정하면 layout 의 `openGraph` 를 통째로 대체한다(얕은 병합). 그래서 페이지마다 쓰는 `pageMetadata()` 가 `siteName`·`locale`·`type`·`images` 를 매번 채운다. 상대 경로(`alternates.canonical: '/about'` · `openGraph.url` · 이미지 `/og.png`)는 layout 의 `metadataBase` 로 절대 주소가 된다. V4 의 「canonical 과 `og:url` 이 `https://example.test` 로 시작」은 이 해석에 기댄다. batch 4 빌드 뒤 `out/*.html` 에서 확인한다.
- A6: 환경 변수 접두 문제. allowlist 는 `Bash(npm --prefix apps/holiday-planner-web:*)` 라서 `SDLC_SITE_URL=... npm --prefix ...` 처럼 변수를 앞에 붙이면 접두 매칭이 깨져 거부될 수 있다. 대안으로 batch 2 에서 `package.json` 에 `build:fixture` 스크립트를 더한다. 값은 `SDLC_SITE_URL=https://example.test HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 next build` 이고 변수는 npm 스크립트 안의 셸이 받는다. 워커는 `npm --prefix apps/holiday-planner-web run build:fixture` 로 돌린다. `next.config.ts` 에 사이트 주소 기본값을 두는 쪽은 택하지 않는다. `siteUrl()` 의 기본값 `http://localhost:3000` 이 이미 있고 `seo_static` 의 `--base-url` 과 맞추려면 명시 변수가 낫다.
- A7: `seo_static.py` 호출은 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/holiday-planner-web/out --base-url https://example.test --no-faq` 로 한다. allowlist 에 접두 항목이 있어(`ultra.config.json`) 변수 없이 돈다. 그래도 거부되면 PR 확인 표 V1·V2·V4 의 해당 칸을 `미확인` 으로 넘긴다(칸을 지우지 않는다).
- A8: 새 화면·뷰는 없다. 컨테이너 대안(라우트·모달·시트) 비교는 해당 없음이다. 홈에 정적 문단 하나를 더할 뿐이다.
- A9: 메타 description 기본 문구. 이후 카피를 바꾸면 `src/build/seo.ts` 상수 한 곳만 고친다.
  - 홈: 「아이 학교의 휴업일·방학과 공휴일을 합쳐 연차를 어디에 붙이면 가족이 함께 가장 길게 쉬는지 찾아 드려요.」(UX-05 서비스 소개 문장과 같다)
  - 서비스 안내: 「가족 연휴 계산기가 하는 일과 분석 쿠키 선택을 안내해요. 학사일정은 학교가 바꿀 수 있어요.」
  - 안내 페이지: 「<학교 이름>의 다가오는 재량휴업일·방학과 함께 쉬려면 필요한 연차 일수를 정리했어요. 자료 기준일 <빌드 날>.」

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/holiday-planner-web/src/build/seo.ts` | 신규 | 주소 잇기·페이지 메타·JSON-LD 세 종류·sitemap 목록·robots 규칙·llms.txt 본문을 순수 함수로 만든다. `siteUrl`·`GuideData` 를 인자로 받아 시험할 수 있게 한다 | read |
| `apps/holiday-planner-web/src/build/seo.test.ts` | 신규 | 위 함수의 vitest. 기존 `src/build/*.test.ts` 관례(같은 폴더 · `describe`/`it` 한국어 이름)를 따른다 | read |
| `apps/holiday-planner-web/app/sitemap.ts` | 수정 | 빈 배열을 `/`·`/about`·안내 페이지 전부로 채운다 | read |
| `apps/holiday-planner-web/app/robots.ts` | 수정 | `rules: []` 를 전부 허용 · `/api/`·`/result`·`/report` 차단 · `sitemap` 으로 바꾼다 | read |
| `apps/holiday-planner-web/app/llms.txt/route.ts` | 수정 | 빈 본문을 소개·링크·안내 페이지 묶음 설명으로 채운다 | read |
| `apps/holiday-planner-web/app/og.png/route.tsx` | 신규 | Open Graph 이미지 `out/og.png` (판정 3) | read |
| `apps/holiday-planner-web/app/layout.tsx` | 수정 | `metadataBase=siteUrl()` · 기본 description | read |
| `apps/holiday-planner-web/app/page.tsx` | 수정 | 홈 메타 + WebApplication JSON-LD + 소개 문단 배치 | read |
| `apps/holiday-planner-web/app/about/page.tsx` | 수정 | 메타 + AboutPage JSON-LD | read |
| `apps/holiday-planner-web/app/schools/[schoolCode]/page.tsx` | 수정 | `generateMetadata` 확장 + WebPage JSON-LD(`dateModified`) | read |
| `apps/holiday-planner-web/src/ui/JsonLd.tsx` | 신규 | `<script type="application/ld+json">` 출력 컴포넌트. `<` 를 `<` 로 바꿔 `</script>` 로 깨지는 것을 막는다 | read |
| `apps/holiday-planner-web/src/ui/HomeIntro.tsx` | 신규 | 홈 정적 소개 문단(서버 컴포넌트 · `'use client'` 없음) | read |
| `apps/holiday-planner-web/src/ui/HomeIntro.test.tsx` | 신규 | 글자 수 하한 단언 | read |
| `apps/holiday-planner-web/package.json` | 수정 | `scripts.build:fixture` 한 줄 추가(의존 패키지는 건드리지 않는다) | read |

**손대지 말 것**: `app/result/page.tsx`·`app/report/page.tsx`(robots 가 막는 화면이라 `title` 만 둔다) · `app/not-found.tsx` · `src/ui/screens.tsx`·`AppFrame.tsx`·`SchoolGuideView.tsx`(화면 본문이다. 홈 문단은 `page.tsx` 에서 형제로 붙이고 `SchoolSearchScreen` 은 건드리지 않는다) · `src/build/guideData.ts`·`apiOrigin.ts`(재사용만 한다. 시그니처 불변) · `e2e/**`·`test/acceptance/**`(인수 테스트는 QA 소유다) · 바닥 법적 링크(TASK-10). `data-ux-key` 가 붙은 문구(「학교 공지로 날짜를 확인하세요」 등)를 홈 문단에서 되풀이하지 않는다. 같은 글자가 한 화면에 둘이면 Playwright `getByText` 가 strict 위반이 될 수 있다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | SEO 주소·메타·JSON-LD 순수 함수와 시험 | `src/build/seo.ts` `src/build/seo.test.ts` | 새 테스트 `src/build/seo.test.ts` (경계값: 안내 학교 0곳일 때 목록이 `/`·`/about` 뿐 · null 빈값: 학교 이름에 `<` 가 든 JSON-LD 직렬화). 실행은 `npm --prefix apps/holiday-planner-web run test` |
| 2 | sitemap·robots·llms.txt 를 채우고 시험 빌드 스크립트를 둔다 | `app/sitemap.ts` `app/robots.ts` `app/llms.txt/route.ts` `package.json` | `npm --prefix apps/holiday-planner-web run build:fixture` 뒤 `out/sitemap.xml`·`robots.txt`·`llms.txt` 를 Read 로 확인 |
| 3 | Open Graph 이미지 라우트 | `app/og.png/route.tsx` | 같은 빌드 뒤 `out/og.png` 존재(Read 로 이미지를 연다). 빌드가 실패하면 여기서 멈추고 blocker 로 올린다 |
| 4 | 페이지 메타·metadataBase·JSON-LD | `app/layout.tsx` `app/page.tsx` `app/about/page.tsx` `app/schools/[schoolCode]/page.tsx` `src/ui/JsonLd.tsx` | 빌드 뒤 `out/index.html`·`about.html`·`schools/7010001.html` 에서 title·description·canonical·og:*·ld+json 확인. `seo_static.py` 실행 |
| 5 | 홈 정적 소개 문단 | `src/ui/HomeIntro.tsx` `src/ui/HomeIntro.test.tsx` `app/page.tsx` | 새 테스트 `src/ui/HomeIntro.test.tsx` (경계값: 글자 수가 하한 이상). 빌드 뒤 `seo_static.py` 가 `static_text_empty` 없이 `legal_link_missing` 하나만 남는지 본다 |

커밋 메시지 초안(한국어):

1. `feat: 검색 노출용 주소·메타·구조화 데이터 만드는 함수를 추가한다`
2. `feat: sitemap·robots·llms.txt 를 채우고 시험 빌드 스크립트를 둔다`
3. `feat: 공유 미리보기용 Open Graph 이미지를 정적으로 만든다`
4. `feat: 화면별 메타와 JSON-LD 를 넣고 사이트 주소를 metadataBase 로 건다`
5. `feat: 홈에 정적 소개 문단을 더해 처음 받는 HTML 에 본문이 들어가게 한다`

batch 1 의 함수 모양(이름은 안이다).

- `absoluteUrl(base: URL, path: string): string`
- `pageMetadata(input: { title: string; description: string; path: string }): Metadata` — `title` · `description` · `alternates.canonical = path` · `openGraph = { title, description, url: path, siteName, locale: 'ko_KR', type: 'website', images: [{ url: '/og.png', width: 1200, height: 630 }] }`
- `guideMetadata(schoolName, schoolCode, builtOn): Metadata` — title 은 기존 꼴 「<학교 이름> 재량휴업일과 방학 - 가족 연휴 계산기」를 그대로 둔다. TC-018 의 `예시초등학교`·`재량휴업일` 단언을 지키기 위해서다.
- `webApplicationJsonLd(base)` · `aboutPageJsonLd(base)` · `guideWebPageJsonLd(base, school, builtOn)` — `@context https://schema.org` · 각 `@type` · `name` · `url` · `description` · `inLanguage ko`. 안내 페이지는 `dateModified=builtOn`. `FAQPage` 는 만들지 않는다.
- `sitemapEntries(base, guide: GuideData): { url: string }[]` — `/` · `/about` · 안내 페이지(`/schools/<학교 코드>`) 순이다. `/result`·`/report` 는 없다.
- `robotsConfig(base): MetadataRoute.Robots` — `rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/result', '/report'] }]` · `sitemap: absoluteUrl(base, '/sitemap.xml')`.
- `llmsText(base, guide): string` — 첫 줄 `# 가족 연휴 계산기` · 인용 한 줄 소개 · `- [계산기](…/)` · `- [서비스 안내](…/about)` · 마지막에 안내 페이지 묶음 설명(초등학교 N곳의 재량휴업일·방학과 필요한 연차를 `…/schools/<학교 코드>` 에 정리했다는 문장).
- `serializeJsonLd(data: object): string` — `JSON.stringify` 뒤 `<` 를 `<` 로 바꾼다.

batch 2 의 세 파일은 `loadGuideData()` 와 `siteUrl()` 을 불러 위 함수에 넘기는 얇은 껍데기다. `sitemap.ts` 는 `async function sitemap()` 이고 `{ url }[]` 를 돌려준다. `route.ts` 의 `GET()` 은 `llmsText` 를 `text/plain; charset=utf-8` 로 돌려준다. 기존 `export const dynamic = 'force-static'` 줄은 그대로 둔다.

batch 4 의 배치. `app/page.tsx` 는 `metadata = pageMetadata({ title: '가족 연휴 계산기', description: 홈 설명, path: '/' })` 를 두고 본문에 `<JsonLd data={webApplicationJsonLd(siteUrl())} />` 와 `<SchoolSearchScreen />` 을 놓는다. `/about` 은 `title: '서비스 안내 - 가족 연휴 계산기'` · `path: '/about'` 이다. 안내 페이지는 기존 `findEntry` 를 쓰는 `generateMetadata` 가 `guideMetadata(...)` 를 돌려주고 본문에서 `SchoolGuideView` 앞에 `<JsonLd data={guideWebPageJsonLd(...)} />` 를 둔다. `layout.tsx` 는 `metadata = { metadataBase: siteUrl(), title: '가족 연휴 계산기', description: 홈 설명 }` 로 바꾼다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `src/build/seo.test.ts`: JSON-LD 세 빌더가 각 `@type`(WebApplication·AboutPage·WebPage)을 내고 `FAQPage` 가 없다. 안내 WebPage 의 `dateModified` 는 인자로 준 빌드 날이다. `pageMetadata` 가 `images`·`openGraph.url`·`alternates.canonical` 을 채운다 | `SDLC_SITE_URL=https://example.test HOLIDAY_PLANNER_FIXTURE=e2e/acceptance/fixtures/guide-data.json HOLIDAY_PLANNER_TODAY=2027-05-01 npm --prefix apps/holiday-planner-web run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py` 를 `apps/holiday-planner-web/out` 에 돌린 지적이 0건이다. `legal_link_missing` 하나만 남으면 TASK-10 뒤 0건이 된다(static 층). |
| V1 | 5 | unit | `src/ui/HomeIntro.test.tsx`: `HomeIntro` 를 렌더하고 본문 글자 수(공백 정리 뒤)가 하한 150자 이상이다 | (위와 같다) |
| V1 | 4, 5 | static | `npm --prefix apps/holiday-planner-web run build:fixture` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/holiday-planner-web/out --base-url https://example.test --no-faq` 의 지적이 `legal_link_missing` 뿐이다(batch 5 뒤 확정). 거부되면 PR 확인 표에 `미확인` | (위와 같다) |
| V2 | 1 | unit | `src/build/seo.test.ts`: `sitemapEntries` 가 `https://example.test/`·`/about`·`/schools/7010001`·`/schools/7010004` 를 담고 `/result`·`/report` 는 담지 않는다. `robotsConfig` 의 `disallow` 에 `/api/`·`/result`·`/report` 가 있고 `sitemap=https://example.test/sitemap.xml` 이다. 학교 0곳이면 `/`·`/about` 만 낸다 | `out/sitemap.xml` 에 `https://example.test/`·`/about`·`/schools/7010001`·`/schools/7010004` 가 있고 `/result`·`/report` 가 없다. `out/robots.txt` 에 `Disallow: /api/`·`/result`·`/report` 와 `Sitemap: https://example.test/sitemap.xml` 이 있다. `out/llms.txt` 가 있다(static 층). |
| V2 | 2 | static | 위 빌드 뒤 `out/sitemap.xml`·`out/robots.txt`·`out/llms.txt` 를 Read 로 열어 위 줄을 대조한다(`seo_static.py` 도 세 파일의 존재를 본다) | (위와 같다) |
| V3 | 2 | integration | `e2e/acceptance/guidePage.spec.ts` 의 TC-toy-venture-go-r2-018 이 `out/sitemap.xml` 의 `<loc>…/schools/7010001</loc>` 를 단언한다. `build:fixture` 뒤 `npx playwright test e2e/acceptance/guidePage.spec.ts`(allowlist `npx playwright`). 세션 안에서 못 돌리면 CIC-0010 CI 결과로 받고 PR 확인 표에 `미확인` | 인수 테스트 TC-toy-venture-go-r2-018(integration, CIC-0010)이 사이트맵 단언까지 green 이다. |
| V4 | 4, 5 | static | 빌드 뒤 `out/index.html` 의 「가족 연휴 계산기」 · `out/about.html` 의 「학교 공지로 날짜를 확인하세요」(AboutScreen 기존 문구) · 두 HTML 의 `<link rel="canonical">` 과 `og:url` 값이 `https://example.test` 로 시작하는지 Read 로 대조한다 | TC-toy-venture-go-r2-101·102(device_manual)의 스모크 문구가 처음 받은 HTML 에 있다: `out/index.html` 에 「가족 연휴 계산기」, `out/about.html` 에 「학교 공지로 날짜를 확인하세요」(static 층). 배포 뒤 S5 서명이 최종 확인이다. 각 HTML 에 canonical 과 `og:url` 이 `https://example.test` 로 시작한다. |

회귀 확인: TC-022(`toHaveTitle(/가족 연휴 계산기/)`)는 래퍼 게이트 밖이다. batch 4 빌드 뒤 `out/*.html` 의 `<title>` 에 서비스 이름이 남았는지 직접 대조한다. `/result`·`/report` 는 손대지 않고 `/about`·학교 안내는 서비스 이름을 유지한다.

## 5. 리스크·트레이드오프

- 리스크 1: 게이트 래퍼가 vitest·Next 빌드를 보지 않는다. `ultra.config.json` gates 는 flutter 둘뿐이다. 대응: 워커는 매 batch 끝에 `verification_commands` 래퍼 한 줄을 그대로 돌려 Dart 쪽 회귀가 없는지 본다. vitest 는 `npm --prefix apps/holiday-planner-web run test`(allowlist 접두 일치)로 batch 1·5 에서 돌려 `V 대조` 칸에 결과를 적는다. 못 돌렸으면 `미확인` 으로 남기고 지우지 않는다. 래퍼 범위를 넓히는 일은 상류 질문(INDEX N절)이 다룬다.
- 리스크 2: `ImageResponse` 가 export 빌드에서 안 될 수 있다(글꼴 번들 · 런타임). 대응: batch 3 을 따로 떼어 실패가 다른 batch 를 막지 않게 한다. 실패하면 `app/og.png` 를 되돌리고 blocker 로 올린다. batch 4 의 `images` 는 빼지 않는다(운영 이미지는 사람이 `public/og.png` 로 넣는다).
- 리스크 3: 페이지의 `openGraph` 가 layout 것을 대체한다(A5). 대응: `pageMetadata` 가 항상 전부 채운다. 단위 시험이 그 필드를 단언한다.
- 리스크 4: 홈 소개 문단이 UX-01 명세에 없는 글자를 더한다. 같은 글자가 이미 화면 다른 곳에 있으면 인수 시험 `getByText` 가 둘을 찾는다. 대응: 소개 문구는 A9 홈 설명문과 겹치지 않게 새로 쓴다(예: 사용 순서 설명). `data-ux-key` 문구는 되풀이하지 않는다. batch 5 에서 `HomeIntro.tsx` 를 쓰기 전에 `src/ui/screens.tsx` 안 한국어 문자열과 겹치는지 단일 파일 Grep 으로 확인한다. 문단 위치는 `SchoolSearchScreen` 뒤다(검색 흐름을 가리지 않는다).
- 리스크 5: 사이트 주소 기본값 `http://localhost:3000` 으로 운영 빌드가 나가면 canonical 이 localhost 가 된다. 대응: 운영 주소는 S6 가 `SDLC_SITE_URL` 로 준다(task 3절). 이 task 는 바꾸지 않는다.
- 리스크 6: 안내 페이지가 늘수록 sitemap 이 커진다(파일당 5만 개 한도). 대상은 초등학교 전부라 한도 안으로 본다. 코드 변경은 없고 인지만 해 둔다.
- fan-in: 공용 심볼 `siteUrl`·`loadGuideData`·`GuideData` 는 호출만 하고 시그니처를 바꾸지 않는다. 바뀌는 export 는 각 `page.tsx` 의 `metadata`/`generateMetadata`(Next 가 부르는 진입점이라 호출자 코드가 없다)와 신규 파일뿐이다. graphify skip 사유: 기존 공용 심볼 수정 없음. 이 worktree 에서 graphify MCP 가 hook 으로 막혀 있어 호출하지 않았다. caller 수를 주장하지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(JSON-LD 세 종류·FAQPage 없음·dateModified·pageMetadata) · unit src/build/seo.test.ts, gate_verify green. V2 충족(sitemap 4곳·학교 0곳·robots·llms) · unit 같은 파일 | skip: 기존 공용 심볼 수정 없음, 신규 export 만 추가 | 미실행 — 신규 순수 함수라 되돌릴 기존 로직 없음 | 테스트: apps/holiday-planner-web/src/build/seo.test.ts ← V1·V2 — 케이스 9개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (나머지 7개는 V1·V2 의 산출 형태 판정)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · static: build:fixture 뒤 out/sitemap.xml(홈·about·schools/7010001·7010004, result·report 없음)·robots.txt(Disallow 3줄·Sitemap 줄)·llms.txt 를 Read 로 대조. V3 충족 · integration: npm run test:e2e -- e2e/acceptance/guidePage.spec.ts 3건 통과(018 포함) | skip: 공용 심볼 시그니처 변경 없음 | 미실행 — 얇은 껍데기 | 테스트: 미작성 — 판정은 batch 1 순수 함수에 있고 이 batch 는 호출만 한다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 매핑 V 없음(og 이미지는 V1 static 의 og:image 조건). out/og.png 가 1200x630 이미지로 만들어졌고 Read 로 열어 확인 | skip: 신규 파일 | 미실행 | 테스트: 미작성 — 렌더 결과 자체 단언은 대상이 아니다(test-conventions 「쓰지 않는 것」)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 static: seo_static.py --no-faq 의 지적이 legal_link_missing(TASK-10 몫)과 static_text_empty 둘이었고 batch 5 에서 하나 줄었다. V4 충족 · static: out/index.html 의 title·canonical·og:url, about.html 의 「학교 공지로 날짜를 확인하세요」·canonical·og:url 이 https://example.test 로 시작. 서비스 이름이 title 에 남아 TC-022 통과(e2e 전체 실행에서 확인) | skip: 공용 심볼 시그니처 변경 없음. metadata/generateMetadata 는 Next 진입점 | 미실행 | 테스트: 미작성 — 메타는 batch 1 순수 함수가 판정하고 이 batch 는 연결만 한다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · unit src/ui/HomeIntro.test.tsx + static: seo_static.py 지적이 legal_link_missing 하나만 남음(TASK-10 뒤 0건). V4 같은 빌드로 재확인 | skip: 신규 컴포넌트 | 미실행 | 테스트: apps/holiday-planner-web/src/ui/HomeIntro.test.tsx ← V1 — 케이스 1개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 탐색 근거: `app/sitemap.ts`·`robots.ts`·`llms.txt/route.ts` 는 이미 있고 빈 껍데기다(`return []` · `rules: []` · 빈 본문). TASK-0m 이 만든 자리를 채우는 task 다. TC-018 의 사이트맵 단언은 `e2e/acceptance/guidePage.spec.ts` 21~22행(`<loc>[^<]*/schools/7010001</loc>`)이다.
- `seo_static.py` 의 CLI 에는 `--service-name` 이 없다. title 서비스 이름 검사는 명령줄에서 돌지 않는다. S6 가 함수로 부르면 홈 title 「가족 연휴 계산기」가 통과한다.
