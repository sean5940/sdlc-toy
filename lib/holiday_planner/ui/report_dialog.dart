import 'package:flutter/material.dart';

import 'ux_keys.dart';

enum _Reason { wrongSchedule, notFit, other }

class ReportDialog extends StatefulWidget {
  const ReportDialog({super.key});

  @override
  State<ReportDialog> createState() => _ReportDialogState();
}

class _ReportDialogState extends State<ReportDialog> {
  _Reason? _reason;
  bool _submitted = false;

  Widget _ux(Key key, Widget child) =>
      Semantics(identifier: uxKeyValue(key), container: true, child: child);

  Widget _reasonTile(Key key, _Reason value, String label) => _ux(
    key,
    RadioListTile<_Reason>(key: key, value: value, title: Text(label)),
  );

  @override
  Widget build(BuildContext context) => AlertDialog(
    title: const Text('학사일정 오류 신고'),
    content: SingleChildScrollView(
      child: _submitted
          ? _ux(
              toyVentureGo04ReportDone,
              const KeyedSubtree(
                key: toyVentureGo04ReportDone,
                child: Text('신고가 접수됐어요'),
              ),
            )
          : RadioGroup<_Reason>(
              groupValue: _reason,
              onChanged: (value) => setState(() => _reason = value),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('무엇이 다른지 하나 골라 주세요'),
                  _reasonTile(
                    toyVentureGo04ReasonWrongSchedule,
                    _Reason.wrongSchedule,
                    '학사일정이 틀렸어요',
                  ),
                  _reasonTile(
                    toyVentureGo04ReasonNotFit,
                    _Reason.notFit,
                    '추천이 우리 집과 맞지 않아요',
                  ),
                  _reasonTile(toyVentureGo04ReasonOther, _Reason.other, '기타'),
                ],
              ),
            ),
    ),
    actions: [
      _ux(
        toyVentureGo04ReportCloseButton,
        TextButton(
          key: toyVentureGo04ReportCloseButton,
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('닫기'),
        ),
      ),
      if (!_submitted)
        _ux(
          toyVentureGo04ReportSubmitButton,
          FilledButton(
            key: toyVentureGo04ReportSubmitButton,
            onPressed: _reason == null
                ? null
                : () => setState(() => _submitted = true),
            child: const Text('보내기'),
          ),
        ),
    ],
  );
}
