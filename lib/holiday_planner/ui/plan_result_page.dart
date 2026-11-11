import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../core/break_planner.dart';
import '../core/calendar_date.dart';
import '../core/planner_calendar.dart';
import '../core/school.dart';
import '../storage/planner_store.dart';
import 'alert_sheet.dart';
import 'planner_api_scope.dart';
import 'report_dialog.dart';
import 'ux_keys.dart';

class PlanResultPage extends StatefulWidget {
  const PlanResultPage({
    super.key,
    required this.school,
    required this.leaveDays,
    required this.today,
    required this.calendar,
    required this.store,
    required this.analytics,
  });

  final School school;
  final int leaveDays;
  final CalendarDate today;
  final PlannerCalendar calendar;
  final PlannerStore store;
  final PlannerAnalytics analytics;

  @override
  State<PlanResultPage> createState() => _PlanResultPageState();
}

class _PlanResultPageState extends State<PlanResultPage> {
  ClosureOverrides? _overrides;
  bool _eventSent = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final overrides = await widget.store.loadOverrides(
      widget.school.schoolCode,
    );
    if (!mounted) return;
    setState(() => _overrides = overrides);
    if (_eventSent) return;
    _eventSent = true;
    widget.analytics.logEvent(planCalculatedEvent, {
      'region_code': widget.school.officeCode,
      'school_level': widget.school.level.name,
      'leave_days': widget.leaveDays,
      'max_streak_days': _plan(overrides)?.days ?? 0,
    });
  }

  BreakPlan? _plan(ClosureOverrides overrides) => planBreak(
    today: widget.today,
    scheduleEnd: widget.calendar.scheduleEnd,
    holidays: widget.calendar.holidays,
    schoolClosures: overrides.apply(widget.calendar.schoolClosures),
    leaveDays: widget.leaveDays,
  );

  void _openReport() {
    widget.analytics.logEvent(scheduleReportClickEvent);
    showDialog<void>(context: context, builder: (_) => const ReportDialog());
  }

  void _openPricing() {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (_) => AlertSheet(
        api: PlannerApiScope.of(context),
        analytics: widget.analytics,
      ),
    );
  }

  Widget _alertBox() => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      _ux(
        toyVentureGo02AlertTitle,
        const KeyedSubtree(
          key: toyVentureGo02AlertTitle,
          child: Text('학사일정이 바뀌면 알려 드려요'),
        ),
      ),
      _ux(
        toyVentureGo02PricingOpenButton,
        FilledButton(
          key: toyVentureGo02PricingOpenButton,
          onPressed: _openPricing,
          child: const Text('가격 보기'),
        ),
      ),
    ],
  );

  Widget _ux(Key key, Widget child) =>
      Semantics(identifier: uxKeyValue(key), container: true, child: child);

  Widget _planCard(BreakPlan plan) => Card(
    child: Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('함께 쉬는 가장 긴 연휴'),
          _ux(
            toyVentureGo02BreakRange,
            Text(
              '${plan.start.toIso()} ~ ${plan.end.toIso()}, ${plan.days}일',
              key: toyVentureGo02BreakRange,
            ),
          ),
          const SizedBox(height: 8),
          const Text('연차 쓸 날'),
          _ux(
            toyVentureGo02LeaveDates,
            Text(
              plan.leaveDates.map((d) => d.toIso()).join(', '),
              key: toyVentureGo02LeaveDates,
            ),
          ),
          _ux(
            toyVentureGo02LeaveUsed,
            Text('연차 ${plan.leaveUsed}일 사용', key: toyVentureGo02LeaveUsed),
          ),
        ],
      ),
    ),
  );

  Future<void> _applyOverride(
    ClosureOverrides current,
    CalendarDate date, {
    required bool add,
  }) async {
    final next = add ? current.add(date) : current.remove(date);
    setState(() => _overrides = next);
    await widget.store.saveOverrides(widget.school.schoolCode, next);
  }

  /// 계산 기간 안 평일 가운데 공휴일이 아닌 날. 휴업일이면 true.
  List<({CalendarDate date, bool closed})> _correctionDays(
    ClosureOverrides overrides,
    CalendarDate scheduleEnd,
  ) {
    final closures = overrides.apply(widget.calendar.schoolClosures);
    final days = <({CalendarDate date, bool closed})>[];
    for (
      var d = widget.today;
      d.compareTo(scheduleEnd) <= 0;
      d = d.addDays(1)
    ) {
      if (d.isWeekend) continue;
      final closed = closures.contains(d);
      if (!closed && widget.calendar.holidays.contains(d)) continue;
      days.add((date: d, closed: closed));
    }
    return days;
  }

  Widget _correctionRow(
    ClosureOverrides overrides,
    ({CalendarDate date, bool closed}) day,
  ) => Row(
    children: [
      Text(day.date.toIso()),
      const SizedBox(width: 8),
      Expanded(
        child: Text(
          '(${koreanWeekdayLabel(day.date)})',
          overflow: TextOverflow.ellipsis,
        ),
      ),
      if (day.closed)
        TextButton(
          key: toyVentureGo02ClosureRemoveButton,
          onPressed: () => _applyOverride(overrides, day.date, add: false),
          child: const Text('빼기'),
        )
      else
        TextButton(
          key: toyVentureGo02ClosureAddButton,
          onPressed: () => _applyOverride(overrides, day.date, add: true),
          child: const Text('휴업일로 더하기'),
        ),
    ],
  );

  Widget _unpublishedTail(CalendarDate scheduleEnd) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      const SizedBox(height: 8),
      Text('${scheduleEnd.addDays(1).toIso()} 이후'),
      _ux(
        toyVentureGo02UnpublishedLabel,
        const Text('학사일정 미공개', key: toyVentureGo02UnpublishedLabel),
      ),
    ],
  );

  @override
  Widget build(BuildContext context) {
    final overrides = _overrides;
    final plan = overrides == null ? null : _plan(overrides);
    final scheduleEnd = widget.calendar.scheduleEnd;
    final days = overrides != null && plan != null && scheduleEnd != null
        ? _correctionDays(overrides, scheduleEnd)
        : const <({CalendarDate date, bool closed})>[];
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 560),
            child: CustomScrollView(
              slivers: [
                SliverPadding(
                  padding: const EdgeInsets.all(16),
                  sliver: SliverToBoxAdapter(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _ux(
                          toyVentureGo02EditInputsLink,
                          TextButton(
                            key: toyVentureGo02EditInputsLink,
                            onPressed: () => Navigator.of(context).pop(),
                            child: const Text('학교·연차 바꾸기'),
                          ),
                        ),
                        Text(
                          '${widget.school.name} · '
                          '${schoolLevelLabel(widget.school.level)}',
                        ),
                        if (overrides != null)
                          if (plan != null)
                            _planCard(plan)
                          else
                            _ux(
                              toyVentureGo02NoScheduleMessage,
                              const Text(
                                '이 학교의 다음 학사일정이 아직 공개되지 않았어요',
                                key: toyVentureGo02NoScheduleMessage,
                              ),
                            ),
                        _ux(
                          toyVentureGo02NoticeCheck,
                          const KeyedSubtree(
                            key: toyVentureGo02NoticeCheck,
                            child: Text('학교 공지로 날짜를 확인하세요'),
                          ),
                        ),
                        _ux(
                          toyVentureGo02ReportLink,
                          TextButton(
                            key: toyVentureGo02ReportLink,
                            onPressed: _openReport,
                            child: const Text('학사일정 오류 신고'),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                if (overrides != null && days.isNotEmpty)
                  SliverPadding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    sliver: SliverList.builder(
                      itemCount: days.length,
                      itemBuilder: (context, i) =>
                          _correctionRow(overrides, days[i]),
                    ),
                  ),
                if (plan != null && scheduleEnd != null)
                  SliverPadding(
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                    sliver: SliverToBoxAdapter(
                      child: _unpublishedTail(scheduleEnd),
                    ),
                  ),
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                  sliver: SliverToBoxAdapter(child: _alertBox()),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
