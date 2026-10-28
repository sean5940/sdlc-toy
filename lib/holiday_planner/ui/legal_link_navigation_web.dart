import 'package:web/web.dart' as web;

/// 같은 탭에서 법적 안내 페이지로 이동한다.
void openLegalPage(String path) => web.window.location.assign(path);
