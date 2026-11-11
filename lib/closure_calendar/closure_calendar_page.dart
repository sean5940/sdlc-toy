import 'package:flutter/material.dart';
import 'package:url_launcher/link.dart';

import 'analytics.dart';
import 'calendar_keys.dart';
import 'closure_dates.dart';
import 'library.dart';

class ClosureCalendarPage extends StatefulWidget {
  const ClosureCalendarPage({
    super.key,
    required this.analytics,
    this.today,
    this.libraries = geumcheonLibraries,
  });

  final ClosureAnalytics analytics;

  /// null 이면 initState 의 DateTime.now()
  final DateTime? today;
  final List<Library> libraries;

  @override
  State<ClosureCalendarPage> createState() => _ClosureCalendarPageState();
}

class _ClosureCalendarPageState extends State<ClosureCalendarPage> {
  static const _weekdayNames = ['일', '월', '화', '수', '목', '금', '토'];

  late final int _year;
  late final int _month;
  final Set<String> _selectedIds = {};

  @override
  void initState() {
    super.initState();
    final today = widget.today ?? DateTime.now();
    _year = today.year;
    _month = today.month;
  }

  void _logSafely(String name, Map<String, Object> parameters) {
    try {
      widget.analytics.logEvent(name, parameters);
    } catch (_) {
      // 분석 전송이 실패해도 화면 갱신과 오류 표시는 그대로 둔다
    }
  }

  void _onLibraryChanged(Library library, bool? checked) {
    setState(() {
      if (checked == true) {
        _selectedIds.add(library.id);
      } else {
        _selectedIds.remove(library.id);
      }
    });
    if (checked == true) {
      _logSafely(libraryToggleEvent, {
        'library_id': library.id,
        'selected_count': _selectedIds.length,
      });
    }
  }

  // 날짜별로 그날 쉬는 선택 도서관의 짧은 이름을 켠 순서가 아니라 목록 순서로 모은다.
  Map<int, List<String>> _labelsByDay() {
    final labelsByDay = <int, List<String>>{};
    for (final library in widget.libraries) {
      if (!_selectedIds.contains(library.id)) continue;
      for (final day in closureDaysInMonth(library, _year, _month)) {
        labelsByDay.putIfAbsent(day, () => []).add(library.calendarLabel);
      }
    }
    return labelsByDay;
  }

  Widget _buildCalendar(BuildContext context) {
    final labelStyle = Theme.of(context).textTheme.labelSmall;
    final labelsByDay = _labelsByDay();
    // 일요일 시작이라 1일 앞에 비울 칸 수는 일요일 0, 토요일 6 이다.
    final leadingBlanks = DateTime(_year, _month, 1).weekday % 7;
    final lastDay = DateTime(_year, _month + 1, 0).day;

    final cells = <Widget>[
      for (var i = 0; i < leadingBlanks; i++) const SizedBox.shrink(),
      for (var d = 1; d <= lastDay; d++)
        Container(
          key: dayCellKey(d),
          padding: const EdgeInsets.all(4),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('$d'),
              for (final label in labelsByDay[d] ?? const <String>[])
                Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: labelStyle,
                ),
            ],
          ),
        ),
    ];
    while (cells.length % 7 != 0) {
      cells.add(const SizedBox.shrink());
    }

    return Table(
      border: TableBorder.all(color: Theme.of(context).dividerColor),
      children: [
        TableRow(
          children: [
            for (final name in _weekdayNames)
              Padding(
                padding: const EdgeInsets.all(4),
                child: Text(name, textAlign: TextAlign.center),
              ),
          ],
        ),
        for (var start = 0; start < cells.length; start += 7)
          TableRow(children: cells.sublist(start, start + 7)),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('금천구 구립도서관 휴관일 달력')),
      body: SingleChildScrollView(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 640),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (final library in widget.libraries)
                    CheckboxListTile(
                      key: libraryToggleKey(library.id),
                      title: Text(library.listLabel),
                      value: _selectedIds.contains(library.id),
                      onChanged: (checked) =>
                          _onLibraryChanged(library, checked),
                    ),
                  if (_selectedIds.isEmpty)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 8),
                      child: Text('도서관을 골라 주세요', key: selectPromptKey),
                    ),
                  const SizedBox(height: 16),
                  Text(
                    '$_year년 $_month월',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  _buildCalendar(context),
                  const SizedBox(height: 16),
                  const Text(
                    '정기 휴관 기준이며 임시 휴관은 각 도서관 공식 페이지에서 확인하세요',
                    key: closureNoticeKey,
                  ),
                  const SizedBox(height: 8),
                  for (final library in widget.libraries)
                    Link(
                      key: officialLinkKey(library.id),
                      uri: Uri.parse(library.officialUrl),
                      target: LinkTarget.blank,
                      builder: (context, followLink) => TextButton(
                        onPressed: followLink,
                        child: Text('${library.listLabel} 공식 안내'),
                      ),
                    ),
                  const SizedBox(height: 16),
                  ExpansionTile(
                    key: pricingPanelKey,
                    title: const Text('휴관 전날 알림'),
                    initiallyExpanded: false,
                    onExpansionChanged: (expanded) {
                      if (expanded) {
                        _logSafely(pricingViewEvent, {
                          'plan': alertMonthlyPlan,
                        });
                      }
                    },
                    children: const [
                      Text('휴관 전날 알림 월 1,000원, 준비 중', key: pricingTextKey),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
