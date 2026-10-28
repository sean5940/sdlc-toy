import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../core/break_planner.dart';
import '../core/calendar_date.dart';
import '../core/planner_calendar.dart';
import '../core/school.dart';
import '../storage/planner_store.dart';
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

  @override
  Widget build(BuildContext context) {
    final overrides = _overrides;
    final plan = overrides == null ? null : _plan(overrides);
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
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
