import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../api/planner_api.dart';
import '../core/calendar_date.dart';
import '../core/school.dart';
import '../core/validation.dart';
import '../storage/planner_store.dart';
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

  List<School>? _results;
  bool _searching = false;
  bool _shortQuery = false;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _search() async {
    final query = _searchController.text.trim();
    if (!isSearchableQuery(query)) {
      setState(() => _shortQuery = true);
      return;
    }
    setState(() {
      _searching = true;
      _shortQuery = false;
    });
    final found = await widget.api.searchSchools(query);
    if (!mounted) return;
    setState(() {
      _searching = false;
      _results = found;
    });
  }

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
                          onPressed: _searching ? null : _search,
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
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
