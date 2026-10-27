import '../core/break_planner.dart';
import '../core/calendar_date.dart';
import '../core/school.dart';

const String uxKeyAttribute = 'data-ux-key';

String renderSchoolIndexPage({
  required School school,
  required List<CalendarDate> upcomingClosures,
  required List<BreakHint> hints,
  required Uri siteBaseUrl,
}) => '';

String renderSchoolSitemap({
  required List<School> schools,
  required Uri siteBaseUrl,
}) => '';

Uri schoolPageUri(Uri siteBaseUrl, String schoolCode) => siteBaseUrl;
