<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-11
last-reviewed: 2026-11-11
status: active
epic-key: toy-lite-forced
task-id: TASK-2
input-docs:
  - .planning/epics/toy-lite-forced/brief.md
  - .planning/epics/toy-lite-forced/tasks/TASK-2.md
  - .planning/epics/toy-lite-forced/context/TASK-2.md
  - .planning/epics/toy-lite-forced/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 휴관일 겹침 달력 화면과 GA4 이벤트, 웹 진입점

## 판정 요약

- 만드는 것: 스텁인 `ClosureCalendarPage` 를 ADR-0003 6절 위젯 목록대로 채운다. 체크 목록, 이번 달 달력 칸, 안내 문구, 공식 안내 링크 4개, 접히는 가격 안내 칸, `library_toggle`·`pricing_view` 전송이 들어간다. `ga4_analytics_web.dart` 는 전역 `gtag` 를 안전하게 부르도록 바꾼다. 저장소에 없는 `web/index.html` 은 손으로 쓴다. 인수 시험 15개(TC 001~008)를 green 으로 만든다.
- 지금 판정할 것: 화면 명세와 DESIGN.md 가 없는 lite 경로라 ADR-0003 위젯 목록·Key 와 Material 기본 테마로 그린다(brief 4절, ADR-0028). 명세에 없어 기본값으로 정한 것은 셋이다. 달력 주 시작은 일요일, 공식 안내 링크는 새 탭(`LinkTarget.blank`), 본문 폭은 640 으로 제한한다. 모두 인수 시험과 충돌하지 않는다. 링크 열기 실패 표시는 만들지 않는다(ADR 6절에 요구가 없다).
- 남은 위험: (1) 이 저장소 `analysis_options.yaml` 은 잠금 파일인데 `web/` 이 생기면 `flutter pub get`·`analyze`·`test` 가 `- web/**` 줄을 되살린다(`stacks/flutter/pitfalls.md` P25). (2) `flutter build web`(V4)과 `--platform chrome` 시험은 워커 허용 목록 밖일 수 있다. Chrome 이 없을 수도 있다. 거부되면 V4 의 web 판 동작은 미확인으로 남는다. (3) 인수 시험 TC-008 (나)는 VM 에서 돌아 stub 판(`NoopClosureAnalytics`)만 만난다. web 판 `gtag` 경로는 인수 시험이 보지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `analysis_options.yaml` 의 `analyzer.exclude` 에 `- web/**` 줄이 base 에 없다. 잠금 파일이라 워커가 커밋에 넣으면 `lock_changed` 로 막힌다 | 사람(base 브랜치 `epic/toy-lite-forced` 에 줄을 먼저 넣는 결정) | 사람이 base 에 `- web/**` 한 줄을 넣는다. 아니면 워커가 되살아난 줄을 매 커밋 전에 지우도록 허용한다. 이 계획의 기본값은 후자다(batch 3 에서 Edit 로 지운다) |
| V4 의 `flutter build web -t lib/main_closure_calendar.dart` 와 `flutter test --platform chrome` 가 워커 환경에서 도는지 모른다 | 사람(허용 목록 확인) 또는 S5 배포본 확인 | 돌지 않으면 PR 확인 표에 V4 web 판 항목을 `미확인` 으로 남긴다. 사람이 로컬에서 두 명령을 실행한다 |

## 1. 가정·전제

- A1: 이 에픽은 lite 경로라 화면 명세·UX Key 레지스트리·DESIGN.md 가 없다(brief 4절 「S3 승인 묶음에 이 에픽의 화면 명세가 없다」). 멈출 사유가 아니다. 위젯 목록과 Key 는 context/TASK-0a.md 1절(ADR-0003 6절 원문)을 따른다. 스타일은 Material 기본 테마다. `ClosureCalendarApp` 은 이미 `MaterialApp(title: …, home: ClosureCalendarPage(…))` 로 완성돼 있어 테마를 더하지 않는다.
- A2: 컨테이너 대안과 배제 근거. 화면은 `MaterialApp.home` 의 한 페이지다. 별도 라우트·모달·바텀시트는 쓰지 않는다. ADR-0003 6절이 화면 하나를 못박았고 가격 안내는 화면 안 `ExpansionTile`(`pricingPanelKey`)이다. TC-005·007 도 `pricingPanelKey` 탭만으로 펼침을 관측한다. 시안 헤더 모양은 근거로 쓰지 않았다.
- A3: 달 하나는 `widget.today ?? DateTime.now()` 의 연·월이다. `initState` 에서 한 번 정한다. 이전·다음 달 이동은 없다(task 2절 제외). `today` 가 나중에 바뀌어도 다시 읽지 않는다.
- A4: 선택 상태는 `StatefulWidget` 의 `Set<String> _selectedIds`(도서관 id)다. 상태 관리 패키지를 들이지 않는다. 날짜 칸 라벨은 켠 순서가 아니라 `widget.libraries` 순서로 쌓는다.
- A5: 달력은 일요일 시작 7열 `Table` 로 그린다. 명세에 주 시작 요일이 없어 한국 달력 관례를 따랐다(판정 요약에 올렸다). `GridView` 의 고정 비율은 좁은 폭에서 라벨 4개가 쌓이면 넘친다. `Table` 은 행 높이가 가장 높은 칸에 맞춰 늘어나 넘치지 않는다. 인수 시험은 1080 폭이라 좁은 폭 넘침을 보지 않는다. batch 1 시험이 360 폭을 맡는다.
- A6: 공식 안내 링크는 `Link(uri: Uri.parse(library.officialUrl), target: LinkTarget.blank, builder: …TextButton…)` 다. 달력 화면이 같은 탭에서 사라지지 않도록 새 탭으로 연다. 4곳 주소가 같은 값인 것은 ADR-0003 N절 상류 확인 요청이 열려 있어서다. 이 task 는 바꾸지 않는다.
- A7: `logEvent` 호출은 `setState` 가 끝난 뒤 private 메서드 `_logSafely` 한 곳으로만 부른다. `catch (_)` 로 `Error` 까지 잡는다(시험의 가짜가 `StateError` 를 던진다). `flutter_lints` 의 `empty_catches` 를 피하려고 catch 블록에 주석을 둔다.
- A8: web 판은 `dart:js_interop` 과 `dart:js_interop_unsafe` 로 `globalContext` 의 `gtag` 를 읽는다. 정확한 API 이름(`getProperty`·`typeofEquals`·`isA<JSFunction>`·`callAsFunction`·`jsify`)은 SDK 3.13 의 `flutter analyze` 로 확정한다.
- A9: `web/` 은 `index.html` 하나만 쓴다. 아이콘 PNG 같은 바이너리는 손으로 쓸 수 없다. manifest 가 없어도 빌드가 된다는 전제다. 빌드가 manifest 부재로 실패하면 아이콘 없는 `web/manifest.json` 텍스트를 batch 3 에 더한다. `flutter_bootstrap.js` 방식(pubspec.lock 의 `flutter: ">=3.44.0"`)에 맞춰 `<base href="$FLUTTER_BASE_HREF">` 와 `<script src="flutter_bootstrap.js" async></script>` 를 쓴다.

## 2. 영향 파일

기존 파일은 모두 Read 로 실재를 확인했다. 신규 파일은 상위 디렉토리를 기준으로 한다. `test/closure_calendar/` 는 `closure_dates_test.dart` 가 있어 실재한다. `web/` 은 없어 신규다. qmd 인덱스는 `lib/closure_calendar/` 를 아직 색인하지 않아(검색 결과에 없음) 좌표를 아는 파일을 Read 로 읽었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `lib/closure_calendar/closure_calendar_page.dart` | 수정 | 스텁 `Scaffold()` 를 위젯 목록대로 채운다. 체크 목록·달력 칸·안내·링크·가격 칸·이벤트 전송이 들어간다. 안 쓰던 `url_launcher/link.dart` import 의 `// ignore: unused_import` 도 지운다 | read |
| `test/closure_calendar/closure_calendar_page_test.dart` | 신규 | 인수 시험이 안 보는 경계(28·31일 달, 월 시작 요일 정렬, 360 폭 넘침과 라벨 순서)를 acceptance 태그 없이 게이트에서 돌린다 | read |
| `lib/closure_calendar/ga4_analytics_web.dart` | 수정 | `NoopClosureAnalytics` 를 돌려주던 web 판을 `gtag` 호출판으로 바꾼다 | read |
| `test/closure_calendar/ga4_analytics_web_test.dart` | 신규 | `@TestOn('browser')`. gtag 없음·함수 아님·정상·던짐 네 경우를 본다 | read |
| `web/index.html` | 신규 | `<title>`·`<meta name="description">`·GA4 스니펫(`G-XXXXXXXXXX`)·Flutter 부트스트랩 | read |
| `test/closure_calendar/web_index_html_test.dart` | 신규 | `web/index.html` 을 `dart:io` 로 읽어 V5 문구를 단언한다. grep 대신 게이트에서 도는 검사다 | read |

읽어 보니 이미 맞아서 고치지 않는 파일: `lib/closure_calendar/closure_calendar_app.dart`(MaterialApp title·home 완성), `lib/main_closure_calendar.dart`(`runApp(ClosureCalendarApp(analytics: createGa4Analytics()))`), `ga4_analytics.dart`(조건부 export), `ga4_analytics_stub.dart`(`const NoopClosureAnalytics()`), `calendar_keys.dart`, `analytics.dart`, `library.dart`, `closure_dates.dart`.

**손대지 말 것**:

- `lib/main.dart`, `test/widget_test.dart`(카운터). V6 의 `git diff` 가 비어 있어야 한다.
- ADR-0003 6절 공개 시그니처와 Key 문자열(`calendar_keys.dart`, `analytics.dart`, `library.dart` 의 값).
- TASK-1 의 `closureDaysInMonth` 와 `holidays.dart`. 화면은 읽기만 한다.
- `test/acceptance/` 인수 시험 4개 파일. QA 소유라 고치지 않는다.
- `analysis_options.yaml`, `pubspec.yaml`, `pubspec.lock` 은 잠금 파일이다. `web/` 이 생긴 뒤 `analysis_options.yaml` 에 되살아난 `- web/**` 줄이 보이면 커밋 전에 Edit 로 지운다(미결 사안 1).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 휴관일 겹침 달력 화면과 이벤트 전송 (화면 파일 수정) | `lib/closure_calendar/closure_calendar_page.dart`, `test/closure_calendar/closure_calendar_page_test.dart` | 새 테스트 `test/closure_calendar/closure_calendar_page_test.dart`(경계값: 28·31일 달. 화면 동작 판정: 월 시작 요일 정렬, 360 폭 라벨 순서). 인수 시험 15개 전부(`flutter test --tags acceptance …`). `flutter analyze` |
| 2 | GA4 web 전송 구현 (gtag 가 함수일 때만) | `lib/closure_calendar/ga4_analytics_web.dart`, `test/closure_calendar/ga4_analytics_web_test.dart` | 새 테스트 `test/closure_calendar/ga4_analytics_web_test.dart`(null 빈값: gtag 없음, 함수 아님). `flutter test --platform chrome test/closure_calendar/ga4_analytics_web_test.dart`. `flutter analyze` |
| 3 | web 진입 파일 (`web/index.html`) | `web/index.html`, `test/closure_calendar/web_index_html_test.dart` | 새 테스트 `test/closure_calendar/web_index_html_test.dart`. `flutter analyze`. `flutter test --exclude-tags acceptance …`. `flutter build web -t lib/main_closure_calendar.dart`. `git diff` 로 카운터 두 파일 변경 없음 |

batch 1 의 화면 구성(구현 순서가 아니라 모양): `Scaffold(appBar: AppBar(title: Text('금천구 구립도서관 휴관일 달력')), body: SingleChildScrollView(child: Center(child: ConstrainedBox(maxWidth 640, child: Padding(16, Column(crossAxisAlignment: start, …))))))`. `ListView` 가 아니라 `SingleChildScrollView + Column` 이라 모든 칸이 한 번에 만들어진다. 시험의 `find` 가 스크롤 위치에 흔들리지 않는다. Column 안 순서는 아래와 같다.

1. 도서관마다 `CheckboxListTile(key: libraryToggleKey(id), title: Text(listLabel), value: _selectedIds.contains(id), onChanged: …)`
2. 선택이 0 일 때만 `Text('도서관을 골라 주세요', key: selectPromptKey)`
3. 월 제목 `Text('$_year년 $_month월')`
4. 일~토 머리줄, 1일 앞 빈 칸 `(DateTime(_year, _month, 1).weekday % 7)`개, 1..말일 칸을 가진 `Table`. 말일은 `DateTime(_year, _month + 1, 0).day` 다. 마지막 행은 빈 칸으로 7개를 채운다. 칸은 `Container(key: dayCellKey(d), …, child: Column(mainAxisSize: min, crossAxisAlignment: start, [Text('$d'), for 라벨 Text(calendarLabel, maxLines: 1, overflow: ellipsis, 작은 글자)]))` 다.
5. `Text('정기 휴관 기준이며 임시 휴관은 각 도서관 공식 페이지에서 확인하세요', key: closureNoticeKey)`
6. 도서관마다 `Link(key: officialLinkKey(id), …)`
7. `ExpansionTile(key: pricingPanelKey, title: Text('휴관 전날 알림'), initiallyExpanded: false, onExpansionChanged: (open) { if (open) _logSafely(pricingViewEvent, {'plan': alertMonthlyPlan}); }, children: [Text('휴관 전날 알림 월 1,000원, 준비 중', key: pricingTextKey)])`. 안에 `TextField` 와 버튼을 두지 않는다.

칸 라벨 계산: 켜진 도서관을 `widget.libraries` 순서로 돌면서 `closureDaysInMonth(library, _year, _month)` 를 도서관마다 한 번씩만 부른다. 그 집합에 `d` 가 있으면 `calendarLabel` 을 칸에 더한다. 칸마다 다시 부르지 않는다.

토글 처리: `onChanged: (v) { setState(() { v == true ? add : remove }); if (v == true) _logSafely(libraryToggleEvent, {'library_id': id, 'selected_count': _selectedIds.length}); }`. 꺼질 때는 전송하지 않는다. `_logSafely` 를 부르는 곳은 이 토글과 가격 칸 `onExpansionChanged` 둘뿐이다.

batch 1 시험(`closure_calendar_page_test.dart`) 3개는 모두 `NoopClosureAnalytics` 를 넣고 `tester.view` 를 시험 안에서 맞춘다.

- 28일/31일 달: `today: DateTime(2026, 2, 10)` 이면 `dayCellKey(28)` 하나이고 `dayCellKey(29)` 는 없다. `DateTime(2026, 12, 10)` 이면 `dayCellKey(31)` 하나다.
- 월 시작 요일 정렬: 2026년 12월은 1일이 화요일이다. `getTopLeft` 로 `dayCellKey(1)` 과 `dayCellKey(8)` 의 x 가 같고 `dayCellKey(6)`(일요일)의 x 가 더 작다.
- 좁은 폭과 라벨 순서: 폭 360 에서 12월을 띄우고 시흥 → 금나래 → 가산 → 독산 순으로 켠다. 25일 칸 안 라벨 y 가 독산 < 가산 < 금나래 < 시흥 이고 `tester.takeException()` 이 null 이다(넘침 없음).

batch 2 web 시험 네 개(`@TestOn('browser')`):

1. `gtag` 가 없을 때 `logEvent` 가 던지지 않는다.
2. `gtag` 가 문자열일 때 no-op 이고 던지지 않는다.
3. `gtag` 를 JS 함수로 심어 호출 인자를 모으면 `('event', 'library_toggle', {…})` 로 들어온다.
4. `gtag` 가 예외를 던져도 `logEvent` 가 밖으로 던지지 않는다.

시험이 끝나면 `gtag` 를 지운다(`globalContext` 속성을 undefined 로). web 판 구현 모양은 아래와 같다. 이름은 A8 대로 analyze 로 확정한다.

```dart
class _Ga4Analytics implements ClosureAnalytics {
  const _Ga4Analytics();
  @override
  void logEvent(String name, Map<String, Object> parameters) {
    try {
      final gtag = globalContext.getProperty<JSAny?>('gtag'.toJS);
      if (gtag == null || !gtag.typeofEquals('function')) return;
      (gtag as JSFunction).callAsFunction(null, 'event'.toJS, name.toJS, parameters.jsify());
    } catch (_) {
      // 광고 차단 같은 이유로 전송이 실패해도 화면에는 영향이 없다
    }
  }
}
ClosureAnalytics createGa4Analytics() => const _Ga4Analytics();
```

`@TestOn('browser')` 파일은 VM 게이트(`flutter test --exclude-tags acceptance`)에서 건너뛴다는 전제다. 게이트가 이 파일 때문에 깨지면 batch 2 의 시험 파일만 뺀다. 이 경우 web 판 동작은 미확인으로 PR 에 남긴다. 나머지는 그대로 둔다.

batch 3 시험(`web_index_html_test.dart`)은 `File('web/index.html')` 을 읽어 다음을 본다. `<title>` 안에 「금천구 구립도서관 휴관일 달력」이 있다. `<meta name="description" content="…">` 안에 같은 문구와 독산·가산·금나래·시흥이 있다. `G-XXXXXXXXXX` 와 `gtag(` 가 있다. 빌드에 필요한 `flutter_bootstrap.js` 와 `$FLUTTER_BASE_HREF` 가 있다.

`web/index.html` 골격: `<!DOCTYPE html>`, `<html lang="ko">`, `<head>`(`<base href="$FLUTTER_BASE_HREF">`, `<meta charset>`, viewport, 설명 meta, `<title>`, GA4 `async` 로더, 인라인 `window.dataLayer`·`function gtag(){dataLayer.push(arguments);}`·`gtag('js', new Date())`·`gtag('config', 'G-XXXXXXXXXX')`), `<body><script src="flutter_bootstrap.js" async></script></body>`. 설명 문구는 「금천구 구립도서관 휴관일 달력 - 독산·가산·금나래·시흥 도서관의 이번 달 정기 휴관일을 한 달력에서 확인합니다」 꼴이다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | `test/acceptance/toy_lite_forced/` 4개 파일 15개 테스트(TC 001:1, 002:3, 003:1, 004:2, 005:3, 006:2, 007:1, 008:2). 명령 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced`. 거부되면 미확인으로 PR 에 남긴다 | widget 층 인수 시험 `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced`(CIC-0004 명령)에서 TC-toy-lite-forced-001~008 의 모든 테스트가 통과하고(TC-008 의 두 테스트, TC-005 의 오라클 자체 확인 포함) TC 별 테스트 수가 진입 웨이브 기록과 같다. |
| V2 | 1 | widget | `analytics_events_test.dart`. 006 은 독산 뒤 가산을 켜면 기록이 하나 늘어 `('library_toggle', {'library_id': 'gasan', 'selected_count': 2})` 이고 끄면 길이가 그대로다. 007 은 가격 칸 펼침 한 번에 `('pricing_view', {'plan': 'alert_monthly'})` 하나다. 008 (가)는 늘 `StateError` 를 던지는 가짜로 독산·가격 칸을 조작한 뒤 화면이 정상이다 | 이벤트 계약을 화면 코드가 지킨다: 체크를 켤 때만 `setState` 뒤 `logEvent('library_toggle', {'library_id': id, 'selected_count': <int 선택 수>})` 한 번, 끌 때 0번. 가격 안내 칸이 접힘에서 펼침으로 바뀔 때만 `logEvent('pricing_view', {'plan': 'alert_monthly'})` 한 번, 접을 때 0번. 모든 `logEvent` 호출이 try/catch 로 감싸여 예외를 버린다. TC-toy-lite-forced-006·007·008 이 이 동작을 관측한다. |
| V3 | 1 | widget | `calendar_display_test.dart`(001 빈 상태 문구와 칸 30개, 002 독산 켬·끔, 003 12월 25일 두 곳), `notice_links_test.dart`(004 문구, `Link.uri`, 링크 안 텍스트), `pricing_panel_test.dart`(005 펼치기 전 없음에서 펼침 뒤 문구, 입력창·버튼 없음). 추가로 `closure_calendar_page_test.dart` 3개(28·31일 달, 시작 요일 정렬, 360 폭 라벨 순서) | 화면이 ADR-0003 6절 위젯 목록을 따른다: 선택 0 이면 `selectPromptKey` 문구, `dayCellKey(1..말일)` 칸마다 날짜 Text 와 그날 쉬는 선택 도서관의 `calendarLabel` 을 `geumcheonLibraries` 순서로, `closureNoticeKey` 문구, 도서관마다 `officialLinkKey(id)` 의 `Link` 와 `'<listLabel> 공식 안내'`, `pricingPanelKey` 의 `ExpansionTile`(initiallyExpanded false) 안에 `pricingTextKey` Text 하나만. TC-toy-lite-forced-001~005 가 관측한다. |
| V4 | 2 | unit | `ga4_analytics_web_test.dart`(`@TestOn('browser')`, `flutter test --platform chrome …`). gtag 없음, 함수 아님, 정상 호출 인자 `('event', name, parameters)`, 던짐 네 경우 모두 `logEvent` 가 밖으로 던지지 않는다. stub 판은 `ga4_analytics_stub.dart` 가 `const NoopClosureAnalytics()` 그대로임을 코드에서 확인한다(TC-008 (나)도 이를 탄다). Chrome 이 없거나 명령이 거부되면 미확인 | `ga4_analytics_web.dart` 의 `createGa4Analytics()` 가 전역 `gtag` 가 함수일 때만 `gtag('event', name, parameters)` 를 부르고 아니면 아무것도 하지 않으며 예외를 밖으로 내지 않는다. stub 판은 `const NoopClosureAnalytics()` 그대로다. `flutter build web -t lib/main_closure_calendar.dart` 가 오류 없이 끝난다(web 판이 컴파일된다). |
| V4 | 3 | static | `flutter analyze` 가 web 판 파일까지 분석해 "No issues found!". 이어서 `flutter build web -t lib/main_closure_calendar.dart` 가 오류 없이 끝난다(web 판 컴파일. `web/index.html` 이 필요해 batch 3). 빌드 명령이 거부되면 미확인 | `ga4_analytics_web.dart` 의 `createGa4Analytics()` 가 전역 `gtag` 가 함수일 때만 `gtag('event', name, parameters)` 를 부르고 아니면 아무것도 하지 않으며 예외를 밖으로 내지 않는다. stub 판은 `const NoopClosureAnalytics()` 그대로다. `flutter build web -t lib/main_closure_calendar.dart` 가 오류 없이 끝난다(web 판이 컴파일된다). |
| V5 | 3 | unit | `web_index_html_test.dart`. `web/index.html` 의 `<title>`·`<meta name="description">` 에 「금천구 구립도서관 휴관일 달력」과 독산·가산·금나래·시흥이 있고 `G-XXXXXXXXXX` 와 `gtag(` 스니펫이 있음을 단언한다(`grep` 과 같은 판정을 게이트에서 도는 시험으로 둔다) | `web/index.html` 의 `<title>` 과 `<meta name="description">` 에 「금천구 구립도서관 휴관일 달력」 과 「독산」·「가산」·「금나래」·「시흥」 네 이름이 있고 GA4 `gtag.js` 스니펫이 측정 ID 자리표시값(`G-XXXXXXXXXX`)으로 들어 있다(`grep` 으로 확인). |
| V6 | 3 | static | `flutter analyze`(No issues found!). `git diff origin/epic/toy-lite-forced -- lib/main.dart test/widget_test.dart` 가 비어 있다. batch 마다 돌리고 마지막 batch 에서 최종 확인한다 | 로컬 게이트 `flutter analyze`(No issues found!)와 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green 이고 카운터 시험이 그 안에서 통과한다. `git diff lib/main.dart test/widget_test.dart` 가 비어 있다. |
| V6 | 3 | unit | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/toy-lite-forced`(analyze 와 `flutter test --exclude-tags acceptance` 포함). `test/widget_test.dart` 카운터 시험과 batch 1~3 의 새 시험이 같은 실행 안에서 통과한다 | 로컬 게이트 `flutter analyze`(No issues found!)와 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json` 이 green 이고 카운터 시험이 그 안에서 통과한다. `git diff lib/main.dart test/widget_test.dart` 가 비어 있다. |

기기 브라우저에서 GA4 스크립트를 실제로 막는 확인은 task N절대로 VM 자동 시험이 보지 않는다. S5 배포본 확인 몫이라 이 표에 행을 두지 않았다.

## 5. 리스크·트레이드오프

- 리스크: `analysis_options.yaml` 이 잠금 파일인데 `web/` 이 생기면 `flutter pub get`·`flutter analyze`·`flutter test` 가 `- web/**` 줄을 되살린다(`pitfalls.md` P25. 같은 저장소에서 워커 수십 세션이 이 줄 때문에 턴을 쓴 실측이 있다).
  대응: batch 3 에서 `web/index.html` 을 만든 뒤 `analysis_options.yaml` 이 바뀌었으면 커밋 전에 Edit 로 그 줄만 지우고 `git status` 로 확인한다. 근본 해결은 사람이 base 에 줄을 넣는 것이다(미결 사안 1).
- 리스크: web 판 API(`globalContext`·`typeofEquals`·`jsify`·`callAsFunction`) 이름이나 시그니처가 SDK 3.13 에서 다를 수 있다.
  대응: batch 2 에서 `flutter analyze` 로 먼저 확정한다. 막히면 `dart:js_interop` 의 `@JS('gtag') external` 선언 방식으로 바꾼다. 그 경우도 「함수일 때만 호출. 예외는 삼킨다」 계약은 그대로다.
- 리스크: `@TestOn('browser')` 시험은 VM 게이트에서 건너뛰고 `--platform chrome` 은 Chrome 이 있어야 돈다. 돌지 못하면 V4 web 판 동작이 어느 게이트에도 닿지 않는다.
  대응: 미확인으로 PR 에 남기고(미결 사안 2) S5 배포본에서 확인한다. 시험 파일은 남겨 둔다. 사람이 로컬에서 한 번 돌릴 수 있다.
- 리스크: 인수 시험은 1080 폭이라 좁은 화면 넘침(라벨 4개가 한 칸에 쌓일 때)을 보지 못한다.
  대응: `Table`(행 높이가 내용에 맞춰 늘어남)과 `maxLines: 1` 말줄임을 쓴다. batch 1 의 360 폭 시험이 맡는다.
- 리스크: `Link` 는 VM 시험에서 기본 delegate 로 그려지므로 실제 열림은 보지 않는다. 열기 실패(차단·오프라인) 처리는 `url_launcher` 기본 동작에 맡기고 따로 만들지 않는다.
  대응: ADR 6절에 실패 표시 요구가 없어 추가하지 않았다. 판정 요약에 기본값으로 올렸다.
- 트레이드오프: 주 시작을 일요일로 고정하면 월요일 시작 관례를 쓰는 사용자에게 어색할 수 있다. 명세가 없어 한국 달력 관례를 골랐다.
- 공용 심볼 fan-in: 수정하는 `ClosureCalendarPage` 의 호출자는 `closure_calendar_app.dart` 한 곳이다(Read 로 확인. 인수 시험은 앱을 거쳐 쓴다). 생성자 시그니처를 바꾸지 않는다. `createGa4Analytics()` 의 호출자는 `lib/main_closure_calendar.dart` 한 곳이고 시그니처는 그대로다. graphify skip 사유: 워크트리라 graphify MCP 가 막혀 있다. 변경도 이 기능 디렉토리 안 내부 심볼과 신규 파일뿐이다. 호출자 수는 Read 로 센 값이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · widget `flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-lite-forced-report.json test/acceptance/toy_lite_forced` 15개 통과(TC 001:1, 002:3, 003:1, 004:2, 005:3, 006:2, 007:1, 008:2)<br>V2 충족 · widget `test/acceptance/toy_lite_forced/analytics_events_test.dart`(006 두 개, 007, 008 두 개 통과. 전송은 `_logSafely` 한 곳에서 try/catch 로 부른다)<br>V3 충족 · widget `calendar_display_test.dart`·`notice_links_test.dart`·`pricing_panel_test.dart` 통과, `test/closure_calendar/closure_calendar_page_test.dart` 3개는 `gate_verify.sh --base origin/epic/toy-lite-forced` 안에서 통과(`GATE_VERIFY_RESULT=green checks=2 tests_run=17 skipped=0`) | skip: 공개 시그니처를 바꾸지 않았다. `ClosureCalendarPage` 생성자와 필드는 그대로이고 바뀐 것은 private State 안쪽뿐이다. 워크트리라 graphify MCP 도 막혀 있다 | 판별자 넷을 Edit 로 임시로 넣고 전체 게이트를 돌렸다. (1) 1일 앞 빈 칸 `% 7` → `% 1`: 시작 요일 시험 red. (2) 말일 `+ 1`: 28·31일 시험 red. (3) 라벨 순회를 `widget.libraries.reversed` 로: 360 폭 시험 74행 순서 단언 red. (4) 날짜 칸 `height: 40` 고정: 360 폭 시험 77행 `takeException` 단언 red. 되돌린 뒤 green, tree `2ecdee16` 가 첫 green 회차와 같다 | 테스트: test/closure_calendar/closure_calendar_page_test.dart ← V3 — 케이스 3개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 3개 대조, 걸린 것 없음 — `2월을 열면 28일 칸까지만 생기고 12월을 열면 31일 칸까지만 생긴다`, `화요일에 시작하는 2026년 12월을 열면 6일 일요일 칸이 1일 칸보다 왼쪽 열에 놓인다`, `폭 360 에서 시흥부터 거꾸로 넷을 켜면 25일 칸에 목록 순서대로 넘침 없이 쌓인다`<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3·결함 종류 대응. 셋째 시험은 라벨 순서와 넘침 없음을 함께 본다. 같은 조작이 만든 25일 칸이 "이름 넷이 목록 순서로 잘리지 않고 보인다"는 한 결과라 나누지 않았다<br>주석 문체: test/closure_calendar/closure_calendar_page_test.dart:7 「화면은 처음 띄울 때만 달을 읽는다」(의인화) → 「달은 처음 띄울 때 한 번만 정해진다」로 고쳤다. 그 밖에 직역·의인화·자리 0건 |
| 2 | V4(web 판 동작) 충족 · unit `flutter test --platform chrome test/closure_calendar/ga4_analytics_web_test.dart` 4개 통과(gtag 없음·문자열·정상 호출 인자·던짐). 같은 파일이 VM 게이트에서는 건너뛰어 `gate_verify.sh` 는 `tests_run=17` 로 batch 1 과 같고 깨지지 않았다. stub 판은 `ga4_analytics_stub.dart` 가 `const NoopClosureAnalytics()` 그대로(수정하지 않음)<br>V4 의 `flutter build web` 항목은 batch 3 몫이고 허용 목록 밖이라 미확인 | skip: 공개 시그니처를 바꾸지 않았다. `createGa4Analytics()` 의 반환 타입과 인자는 그대로이고 호출자는 `lib/main_closure_calendar.dart` 한 곳이다(Read 로 센 값). 워크트리라 graphify MCP 도 막혀 있다 | 판별자 둘을 Edit 로 임시로 넣고 chrome 시험을 돌렸다. (1) `catch (_)` → `on FormatException catch (_)`: 던짐 시험 red(`threw StateError`). (2) 첫 인자 `'event'` → `'config'`: 정상 호출 인자 시험 red(`[0][0] is 'config' instead of 'event'`). 되돌린 뒤 chrome 4개 green, 게이트 `GATE_VERIFY_RESULT=green` 이다. gtag 없음·문자열 시험은 try/catch 가 모든 오류를 삼켜 가드 삭제 변이를 못 문다. 계약인 "던지지 않음"을 고정하는 시험이라 남겼다 | 테스트: test/closure_calendar/ga4_analytics_web_test.dart ← V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 둘은 gtag 호출 인자 계약 1, 오류 삼킴 1. 다섯 종류 밖이라 V4 의 web 판 동작 줄에 직접 대응)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 — `gtag 가 없는 페이지에서 이벤트를 보내도 예외가 나오지 않는다`, `gtag 가 함수가 아니라 문자열이면 이벤트를 보내도 예외가 나오지 않는다`, `gtag 가 함수이면 event, 이벤트 이름, 매개변수 순서로 인자를 받는다`, `gtag 가 예외를 던져도 이벤트를 보내는 쪽으로 예외가 나오지 않는다`<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V4 대응. 구현 문서 3절이 정한 네 경우다. 던짐 시험은 `callCount` 가 1 임을 함께 단언해 gtag 가 실제로 불렸음을 확인한다<br>주석 문체: 직역·의인화·자리 0건 (`ga4_analytics_web.dart` 의 catch 주석 「광고 차단 같은 이유로 전송이 실패해도 화면에는 영향이 없다」 한 줄이 새로 들어갔다) |
| 3 | V5 충족 · unit `test/closure_calendar/web_index_html_test.dart` 4개가 `gate_verify.sh --base origin/epic/toy-lite-forced` 안에서 통과(`GATE_VERIFY_RESULT=green checks=2 tests_run=21 skipped=0`)<br>V6 충족 · static/unit 같은 게이트 green(analyze No issues, 카운터 시험 포함), `git diff origin/epic/toy-lite-forced --stat -- lib/main.dart test/widget_test.dart` 출력 없음<br>V4(batch 3 행) 부분 충족 · `flutter analyze` 가 web 판 파일까지 포함해 통과. `flutter build web -t lib/main_closure_calendar.dart` 는 허용 목록 밖이라 부르지 않았고 미확인 | skip: export 심볼을 바꾸지 않았다. 신규 `web/index.html` 과 시험 파일뿐이다 | 판별자 둘을 Edit 로 임시로 넣고 전체 게이트를 돌렸다. (1) `<title>` 을 「도서관 달력」으로: title 시험 red. (2) description 에서 「시흥」 제거: description 시험 red. 되돌린 뒤 green. GA4 스니펫 시험과 부트스트랩 시험은 변이를 돌리지 않았다 | 테스트: test/closure_calendar/web_index_html_test.dart ← V5 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (정적 파일 문구 단언이라 다섯 종류 밖. V5 가 grep 대신 게이트에서 돌리라고 정한 판정이다)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 — `title 에 금천구 구립도서관 휴관일 달력이 들어 있다`, `description 에 서비스 이름과 도서관 네 곳의 이름이 들어 있다`, `GA4 스니펫이 측정 ID 자리표시값과 gtag 호출을 가진다`, `Flutter 부트스트랩 스크립트와 base href 자리표시값이 들어 있다`<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V5(넷째는 구현 문서 3절의 빌드 필수 문구)에 대응<br>주석 문체: 직역·의인화·자리 0건 (새 주석 없음) |

## N. Notes

- 착수 지점: 5a6414d

- 인수 시험 15개의 TC 별 개수: 001:1, 002:3(위젯 2 + 순수 함수 1), 003:1, 004:2, 005:3(오라클 자체 확인 1 포함. `group('TC-toy-lite-forced-005')` 아래), 006:2, 007:1, 008:2. V1 의 「진입 웨이브 기록과 같다」는 이 개수와 대조한다.
- TC-008 (나)는 VM 에서 `createGa4Analytics()` 를 부르므로 조건부 export 가 stub 판(`NoopClosureAnalytics`)을 고른다. 인수 시험은 web 판의 `gtag` 경로를 보지 않는다. 그 경로는 batch 2 의 browser 시험과 S5 배포본 확인 몫이다.
- 측정 ID(`G-XXXXXXXXXX`)는 자리표시값이다. 실제 값은 S6 에서 사람이 넣는다(task 2절 제외).
