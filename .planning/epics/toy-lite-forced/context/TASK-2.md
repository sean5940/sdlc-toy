# TASK-2 맥락: 화면·이벤트·웹 진입점

S4b 워커는 Product 를 읽지 못한다. 아래는 ADR-0003 2절·3절(S3 승인 blob 55d8f6f)과 spec 4절·5절에서 옮긴 것이다. 화면 위젯 목록과 Key 는 context/TASK-0a.md 1절의 `closure_calendar_page.dart`·`calendar_keys.dart` 원문, TC 관측 내용은 context/TASK-0a.md 3절이다. 이 에픽은 화면 명세·UX Key 레지스트리가 없다(brief.md 4절).

## 1. 화면 (ADR-0003 2절)

- 달은 `today ?? DateTime.now()`(기기 지역 시간)의 연·월 하나다. 이전·다음 달 이동은 없다.
- 날짜 칸에는 그날 쉬는 선택된 도서관의 짧은 이름을 `geumcheonLibraries` 순서로 하나씩 보인다. 선택이 없으면 휴관 표시가 하나도 없고 「도서관을 골라 주세요」 문구를 보인다.
- 공식 안내 링크는 `url_launcher` 의 `Link` 위젯이다. 주소는 4곳 모두 `https://www.geumcheon.go.kr/edu/contents.do?key=1809`(도서관별 주소로 바꿀지는 상류 확인 요청으로 열려 있다. 이 task 는 바꾸지 않는다).
- 상태 관리 패키지는 들이지 않는다(`StatefulWidget`).

## 2. 이벤트 (ADR-0003 2절, spec 4절)

- 체크를 켤 때 상태를 바꾼 뒤 `library_toggle`(`library_id`, `selected_count` = 켠 뒤 선택 수)을 한 번 보낸다. 끌 때는 보내지 않는다.
- 가격 안내 칸이 접힘에서 펼침으로 바뀔 때마다 `pricing_view`(`plan` = `alert_monthly`)를 한 번 보내고 접을 때는 보내지 않는다.
- 화면은 `logEvent` 호출을 try/catch 로 감싸 예외를 버리고 화면 상태 갱신을 먼저 끝낸다.
- 웹 구현 `createGa4Analytics()` 는 전역 `gtag` 가 함수일 때만 `gtag('event', name, params)` 를 부르고 없으면 아무것도 하지 않으며 예외를 던지지 않는다. 비웹(VM 시험)에서는 조건부 import 로 `NoopClosureAnalytics` 를 돌려준다.
- `session_start` 는 GA4 가 자동으로 보내 따로 이벤트를 두지 않는다.

## 3. 웹 (ADR-0003 2절·3절, spec 5절)

- 결과물은 `flutter build web -t lib/main_closure_calendar.dart` 의 정적 파일이다. 기존 `lib/main.dart`(카운터)는 바꾸지 않는다.
- `web/index.html` 의 `<title>` 과 `<meta name="description">` 에 「금천구 구립도서관 휴관일 달력」 과 4곳 이름(독산·가산·금나래·시흥)을 넣는다. GA4 태그 스니펫도 이 파일에 둔다. 측정 ID 는 S6 에서 사람이 넣으므로 자리표시값을 둔다.
- 저장소에 `web/` 디렉토리가 아직 없다. Flutter web 빌드에 필요한 최소 파일(`index.html` 과 필요하면 `manifest.json`·아이콘)을 만든다. `web/index.html` 은 카운터 앱과 함께 쓰는 파일이지만 카운터는 웹으로 배포하지 않아 영향이 없다.
