<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: todo
epic-key: toy-venture-go
task-id: TASK-13
deps: [TASK-0m, TASK-10]
kind: impl
owner_function: engineer
risk: medium
implements: [UX-toy-venture-go-01, UX-toy-venture-go-02, UX-toy-venture-go-03, UX-toy-venture-go-04]
tested-by: [TC-toy-venture-go-005, TC-toy-venture-go-010, TC-toy-venture-go-038]
decided-by: [ADR-0004, UXDR-0004]
input-docs:
  - .planning/epics/toy-venture-go/brief.md
  - .planning/epics/toy-venture-go/context/TASK-0a.md
  - .planning/epics/toy-venture-go/context/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# TASK-13: DESIGN.md 토큰 테마와 Pretendard 글꼴 (계산기 화면 넷)

## 1. 목적

계산기 Flutter 화면 넷(UX-toy-venture-go-01~04)이 DESIGN.md 토큰 하나를 따르게 한다(UXDR-0004, ADR-0004 2절 부연 17·18). 시안·DESIGN.md·구현 테마가 같은 값을 가리켜야 S5 시각 대조의 기준이 하나다.

- 연결되는 brief 능력: brief 5.7절 UXDR-0004 결정(시안을 DESIGN.md 토큰으로 다시 그림)과 부연 1·2·4
- 끝나면:
  - 화면 넷이 흰 종이·남색 주 행동·휴일 빨강·반경 8/4·그림자 0·Pretendard 로 그려진다.
  - 머리글 「가족 연휴 계산기」(높이 56)가 보인다.
  - 기기가 다크 모드면 다크 테마를 따른다.

## 2. 범위

- 영향 파일(추정):
  - 새 파일 `lib/holiday_planner/ui/theme.dart`: `PlannerColors`·`PlannerDarkColors`·`plannerFontFamily`·`buildPlannerTheme`·`buildPlannerDarkTheme`. 시그니처는 `context/TASK-11.md` 2절이다.
  - `lib/holiday_planner/ui/holiday_planner_app.dart`: `MaterialApp(title: '가족 연휴 계산기', theme: buildPlannerTheme(), darkTheme: buildPlannerDarkTheme(), ...)`.
  - `planner_home_page.dart`·`plan_result_page.dart`·`alert_sheet.dart`·`report_dialog.dart`: `AppBar` 머리글을 단다(시트·대화 상자는 빼고 01·02 화면). 남은 색·크기 지정을 `Theme.of(context)` 와 `theme.dart` 상수로 바꾼다.
  - 새 자산 `assets/fonts/Pretendard-Regular.*`·`Pretendard-Bold.*`·OFL 라이선스 파일, `pubspec.yaml` 의 `flutter: fonts:` 항목(가족 이름 `Pretendard`, weight 400·700).
- 테마 규칙(맥락 1·3절):
  - `colorScheme`: primary = action, error = holiday, surface = paper.
  - 반경: 카드·버튼 8, 작은 요소 4.
  - `elevation: 0` 이고 AppBar 높이는 56 이다.
  - `fontFamily: 'Pretendard'`.
  - 날짜·일수 숫자 Text 는 `FontFeature.tabularFigures()` 를 쓴다.
- 버튼 위계(UXDR-0004 부연 2): 화면마다 action 칠 주 버튼은 하나다. 01 「계산하기」, 03 「사전 등록하기」, 04 「보내기」 가 주 버튼이고 02 「가격 보기」·03 「구매하기」 는 보조 버튼이다.
- 오류 안내(UXDR-0004 부연 1):
  - 실패 문구(`request_error` 의 「잠시 후 다시 시도해 주세요」)는 holiday 글자에 raised 면이다.
  - 연결 끊김(「연결이 끊겼어요」)은 ink 글자에 raised 면이다.
  - 도움말 경고색은 그대로 `colorScheme.error` 다(TC-005).
- 명시적 제외(non-goals):
  - 날짜 칸 띠와 결과 화면 배치 변경(TASK-14)
  - 학교별 색인 페이지 HTML(UX-05, 서버 렌더). ADR 부연 17 은 Flutter 테마만 정한다.
  - Key·문구·흐름 변경. UXDR-0004 부연 6 이 바꾸지 않는다고 정했다.
  - `firebase.json`·빌드 스크립트·`web_holiday_planner/`(맥락 5절)
- 건드리면 회귀 나는 것:
  - TC-005 의 도움말 색 단언(`colorScheme.error`)
  - TC-010 의 390×844 첫 화면 안 세 요소. 머리글 56 이 더해져도 들어야 한다.
  - TC-038 의 360 폭 넘침 0. Pretendard 글자 폭이 바뀌어도 넘치지 않아야 한다.
  - TASK-9 의 바닥 법적 링크, TASK-10 의 동의 버튼 속성
  - 공용 `lib/main.dart`(다른 에픽)

## 3. 의존성

- 선행 task:
  - TASK-0m: 진입 웨이브 머지 게이트(이미 done)
  - TASK-10: 계산기 화면 파일을 마지막으로 고친 task(이미 done). TASK-5~9 를 모두 품는다.
- 외부 자원·결정:
  - DESIGN.md 토큰 값: raised·ink·inkMuted, colors-dark 여섯, 글자·여백 단계는 S4a 입력에 없어 `context/TASK-11.md` 3절에 TBD 로 남았다. 워커가 정본 값을 얻지 못하면 지어내지 말고 blocked 로 둔다(맥락 3절).
  - Pretendard 글꼴 파일: 공개 배포본(SIL OFL 1.1)을 내려받는다. 무인 워커가 받지 못하면 blocked 로 두고 사람이 `assets/fonts/` 에 넣는다.
  - `pubspec.yaml` 의 `fonts:` 편집은 의존 패키지 편집이 아니다. 무인 워커의 `deny_examples`(「pubspec.yaml 의존성 편집」)에 걸려 막히면 사람이 대신 넣는다(INDEX N절 열린 점 2 와 같은 처리).

## 4. 검증 기준

- [ ] V1: `test/holiday_planner/` 아래 단위 시험이 테마 값을 본다.
  - `buildPlannerTheme()` 의 `colorScheme.primary`·`error`·`surface` 가 각각 `PlannerColors.action`·`holiday`·`paper` 다.
  - `PlannerColors.paper`·`action`·`holiday` 가 `Color(0xFFFFFFFF)`·`Color(0xFF1F4FA3)`·`Color(0xFFC62828)` 다.
  - `textTheme.bodyMedium!.fontFamily` 가 `'Pretendard'` 다.
  - `appBarTheme.toolbarHeight` 가 56 이고 `appBarTheme.elevation` 이 0 이다.
  - `buildPlannerDarkTheme()` 이 `PlannerDarkColors` 로 같은 꼴을 만든다.
  - 이 시험은 `flutter test --exclude-tags acceptance --file-reporter json:.dart_tool/ultra-test-report.json`(CIC-0002, unit 층)이 돌린다.
- [ ] V2: 위젯 단위 시험이 앱을 본다. `HolidayPlannerApp` 을 가짜로 띄우면 `MaterialApp.theme`·`darkTheme` 이 위 두 함수의 값이고, 01·02 화면에 `find.text('가족 연휴 계산기')` 가 `AppBar` 안에 있다(unit 층).
- [ ] V3: 글꼴 자산과 빌드를 확인한다(static 층).
  - `assets/fonts/` 에 Pretendard 400·700 두 파일과 OFL 라이선스 파일이 있다.
  - `flutter build web -t lib/main_holiday_planner.dart` 가 끝난다.
  - `build/web/assets/FontManifest.json` 에 가족 이름 `Pretendard` 가 있다.
- [ ] V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py .` 출력에서 `lib/holiday_planner/` 로 시작하는 위반 줄이 0이다(static 층). `theme.dart` 는 테마 파일이라 검사 밖이다. 다른 에픽 파일(`lib/main.dart` 등)의 위반은 이 task 몫이 아니다.
- [ ] V5: CIC-0005 명령(`flutter test --tags acceptance --file-reporter json:.dart_tool/ultra-acceptance-toy-venture-go-report.json test/acceptance/toy_venture_go`)에서 TC-toy-venture-go-005·010·038(widget 층)이 green 이다. epic root 끝에서 green 이던 다른 TC 가 red 로 바뀌지 않았다.
- [ ] V6: `flutter analyze` 가 오류·경고 0건이다(CIC-0001, static 층).

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`. 이 화면은 Flutter web 이라 `~/.ai-config/stacks/nextjs/*.md` 는 적용하지 않는다. ui-quality 의 1절 규칙 1(대비)·2(포커스)·8(대상 크기)·12(읽기)는 S5 사람 확인 몫이다. 다크 모드 대비는 DESIGN.md 의 colors-dark 쌍이 정한다.
- 결과 화면의 날짜 칸 띠 색(휴일 숫자 holiday, 「연차」 action, 막대 action)은 TASK-14 가 이 task 의 상수로 그린다.
