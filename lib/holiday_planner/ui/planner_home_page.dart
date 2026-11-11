import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../api/planner_api.dart';
import '../core/calendar_date.dart';
import '../core/school.dart';
import '../core/validation.dart';
import '../storage/planner_store.dart';
import 'legal_link_navigation_stub.dart'
    if (dart.library.js_interop) 'legal_link_navigation_web.dart';
import 'plan_result_page.dart';
import 'ux_keys.dart';

class PlannerHomePage extends StatefulWidget {
  const PlannerHomePage({
    super.key,
    required this.api,
    required this.store,
    required this.analytics,
    this.today,
    this.initialSchoolCode,
  });

  final PlannerApi api;
  final PlannerStore store;
  final PlannerAnalytics analytics;
  final CalendarDate? today;
  final String? initialSchoolCode;

  @override
  State<PlannerHomePage> createState() => _PlannerHomePageState();
}

class _PlannerHomePageState extends State<PlannerHomePage> {
  final _searchController = TextEditingController();
  final _leaveController = TextEditingController();

  School? _selected;
  List<School>? _results;
  bool _searching = false;
  bool _shortQuery = false;
  bool _calculating = false;
  bool _badLeaveDays = false;
  bool _failureOnCalculate = false;
  PlannerApiException? _failure;
  VoidCallback? _retry;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _start());
  }

  @override
  void dispose() {
    _searchController.dispose();
    _leaveController.dispose();
    super.dispose();
  }

  /// 화면 진입 이벤트를 보내고, 저장된 학교와 `?school=` 로 온 학교를 복원한다.
  /// 기다리는 사이 사용자가 학교를 직접 골랐으면 그 선택을 덮어쓰지 않는다.
  Future<void> _start() async {
    widget.analytics.logEvent(schoolSelectViewEvent);
    final saved = await widget.store.loadSchool();
    if (!mounted) return;
    if (saved != null && _selected == null) _setSelected(saved);
    final code = widget.initialSchoolCode;
    if (code == null) return;
    final before = _selected;
    final School? found;
    try {
      found = await widget.api.lookupSchool(code);
    } on PlannerApiException {
      return;
    }
    if (!mounted || found == null || !identical(_selected, before)) return;
    await widget.store.saveSchool(found);
    if (!mounted) return;
    _setSelected(found);
  }

  void _setSelected(School school) {
    setState(() {
      _selected = school;
      _results = [school];
      _failure = null;
    });
  }

  Future<void> _search() async {
    final query = _searchController.text.trim();
    if (!isSearchableQuery(query)) {
      setState(() => _shortQuery = true);
      return;
    }
    await _runSearch(query);
  }

  // 다시 시도가 그사이 바뀐 입력창 글자가 아니라 실패했던 검색어로 부르도록 검색어를 인자로 받는다.
  Future<void> _runSearch(String query) async {
    setState(() {
      _searching = true;
      _shortQuery = false;
      _failure = null;
    });
    try {
      final found = await widget.api.searchSchools(query);
      if (!mounted) return;
      setState(() {
        _searching = false;
        _results = found;
      });
    } on PlannerApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _searching = false;
        _failure = error;
        _failureOnCalculate = false;
        _retry = () => _runSearch(query);
      });
    }
  }

  Future<void> _pick(School school) async {
    setState(() {
      _selected = school;
      _badLeaveDays = false;
      _failure = null;
    });
    await widget.store.saveSchool(school);
  }

  void _calculate() {
    final leaveDays = parseLeaveDays(_leaveController.text);
    if (leaveDays == null) {
      setState(() => _badLeaveDays = true);
      return;
    }
    final from = widget.today ?? CalendarDate.fromDateTime(DateTime.now());
    _fetchCalendar(_selected!, leaveDays, from);
  }

  Future<void> _fetchCalendar(
    School school,
    int leaveDays,
    CalendarDate from,
  ) async {
    setState(() {
      _calculating = true;
      _badLeaveDays = false;
      _failure = null;
    });
    try {
      final calendar = await widget.api.fetchCalendar(school, from);
      if (!mounted) return;
      setState(() => _calculating = false);
      Navigator.of(context).push(
        MaterialPageRoute<void>(
          builder: (_) => PlanResultPage(
            school: school,
            leaveDays: leaveDays,
            today: from,
            calendar: calendar,
            store: widget.store,
            analytics: widget.analytics,
          ),
        ),
      );
    } on PlannerApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _calculating = false;
        _failure = error;
        _failureOnCalculate = true;
        _retry = () => _fetchCalendar(school, leaveDays, from);
      });
    }
  }

  Widget _failureRow(PlannerApiException failure) => Row(
    children: [
      _ux(
        toyVentureGo01RequestError,
        Text(
          failure is PlannerOffline ? '연결이 끊겼어요' : '잠시 후 다시 시도해 주세요',
          key: toyVentureGo01RequestError,
        ),
      ),
      const SizedBox(width: 8),
      _ux(
        toyVentureGo01RetryButton,
        TextButton(
          key: toyVentureGo01RetryButton,
          onPressed: _retry,
          child: const Text('다시 시도'),
        ),
      ),
    ],
  );

  Widget _ux(Key key, Widget child) =>
      Semantics(identifier: uxKeyValue(key), container: true, child: child);

  Widget _busyLabel(String text) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      const SizedBox(
        width: 16,
        height: 16,
        child: CircularProgressIndicator(strokeWidth: 2),
      ),
      const SizedBox(width: 8),
      Text(text),
    ],
  );

  Widget _schoolRow(School school) {
    final picked = school.schoolCode == _selected?.schoolCode;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(school.name),
                Text(school.officeName),
                Text(schoolLevelLabel(school.level)),
              ],
            ),
          ),
          if (picked)
            _ux(
              toyVentureGo01SelectedSchoolBadge,
              const Chip(
                key: toyVentureGo01SelectedSchoolBadge,
                label: Text('고른 학교'),
              ),
            )
          else
            _ux(
              toyVentureGo01SchoolPickButton,
              FilledButton(
                key: toyVentureGo01SchoolPickButton,
                // 계산 중에 학교가 바뀌면 화면과 다른 학교로 결과가 열리므로 막는다.
                onPressed: _calculating ? null : () => _pick(school),
                child: const Text('고르기'),
              ),
            ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final hintStyle = theme.textTheme.bodySmall?.copyWith(
      color: _shortQuery ? theme.colorScheme.error : null,
    );
    final results = _results;
    final noResult = results != null && results.isEmpty;
    final failure = _failure;
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 560),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '아이 학교와 연차로 함께 쉬는 날 찾기',
                    style: theme.textTheme.headlineSmall,
                  ),
                  const SizedBox(height: 8),
                  const Text('학교 학사일정과 공휴일을 합쳐 가족이 가장 길게 쉬는 날을 찾아요.'),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: _ux(
                          toyVentureGo01SchoolSearchInput,
                          TextField(
                            key: toyVentureGo01SchoolSearchInput,
                            controller: _searchController,
                            decoration: const InputDecoration(
                              labelText: '학교 이름',
                            ),
                            onChanged: (_) {
                              if (_shortQuery) {
                                setState(() => _shortQuery = false);
                              }
                            },
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      _ux(
                        toyVentureGo01SchoolSearchButton,
                        FilledButton(
                          key: toyVentureGo01SchoolSearchButton,
                          onPressed: _searching || _calculating
                              ? null
                              : _search,
                          child: _searching
                              ? _busyLabel('찾는 중')
                              : const Text('검색'),
                        ),
                      ),
                    ],
                  ),
                  _ux(
                    toyVentureGo01SearchHint,
                    Text(
                      '두 글자 이상 넣어 주세요',
                      key: toyVentureGo01SearchHint,
                      style: hintStyle,
                    ),
                  ),
                  if (failure != null && !_failureOnCalculate)
                    _failureRow(failure),
                  if (noResult)
                    _ux(
                      toyVentureGo01SearchEmpty,
                      const Padding(
                        key: toyVentureGo01SearchEmpty,
                        padding: EdgeInsets.symmetric(vertical: 16),
                        child: Text('찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요'),
                      ),
                    )
                  else if (results != null)
                    _ux(
                      toyVentureGo01SchoolResultList,
                      ListView(
                        key: toyVentureGo01SchoolResultList,
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        children: [
                          for (final school in results) _schoolRow(school),
                        ],
                      ),
                    ),
                  if (_selected != null && !noResult) ...[
                    _ux(
                      toyVentureGo01LeaveDaysInput,
                      TextField(
                        key: toyVentureGo01LeaveDaysInput,
                        controller: _leaveController,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          labelText: '쓸 수 있는 연차 일수',
                          suffixText: '일',
                        ),
                        onChanged: (_) {
                          if (_badLeaveDays) {
                            setState(() => _badLeaveDays = false);
                          }
                        },
                      ),
                    ),
                    _ux(
                      toyVentureGo01LeaveDaysHint,
                      Text(
                        '0~25 사이 정수로 넣어 주세요',
                        key: toyVentureGo01LeaveDaysHint,
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: _badLeaveDays ? theme.colorScheme.error : null,
                        ),
                      ),
                    ),
                    if (failure != null && _failureOnCalculate)
                      _failureRow(failure),
                    _ux(
                      toyVentureGo01CalculateButton,
                      FilledButton(
                        key: toyVentureGo01CalculateButton,
                        onPressed: _calculating ? null : _calculate,
                        child: _calculating
                            ? _busyLabel('계산하는 중')
                            : const Text('계산하기'),
                      ),
                    ),
                  ],
                  const SizedBox(height: 24),
                  Wrap(
                    key: _legalLinksKey,
                    spacing: 8,
                    children: [
                      _legalLink('개인정보처리방침', '/privacy', theme),
                      _legalLink('운영자 정보', '/operator', theme),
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

  Widget _legalLink(String label, String path, ThemeData theme) => Semantics(
    link: true,
    child: TextButton(
      onPressed: () => openLegalPage(path),
      child: Text(label, style: theme.textTheme.bodySmall),
    ),
  );
}

const _legalLinksKey = ValueKey('home-legal-links');
