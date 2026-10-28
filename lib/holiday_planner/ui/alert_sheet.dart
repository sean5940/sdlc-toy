import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../api/planner_api.dart';
import 'ux_keys.dart';

class AlertSheet extends StatefulWidget {
  const AlertSheet({super.key, required this.api, required this.analytics});

  final PlannerApi api;
  final PlannerAnalytics analytics;

  @override
  State<AlertSheet> createState() => _AlertSheetState();
}

class _AlertSheetState extends State<AlertSheet> {
  final _emailController = TextEditingController();
  final _emailFocus = FocusNode();
  bool _purchased = false;
  bool _consent = false;

  @override
  void initState() {
    super.initState();
    widget.analytics.logEvent(pricingViewEvent);
  }

  @override
  void dispose() {
    _emailController.dispose();
    _emailFocus.dispose();
    super.dispose();
  }

  Widget _ux(Key key, Widget child) =>
      Semantics(identifier: uxKeyValue(key), container: true, child: child);

  void _onPurchase() {
    widget.analytics.logEvent(purchaseIntentClickEvent);
    setState(() => _purchased = true);
    _emailFocus.requestFocus();
  }

  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    padding: EdgeInsets.fromLTRB(
      16,
      8,
      16,
      16 + MediaQuery.viewInsetsOf(context).bottom,
    ),
    child: Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Align(
          alignment: Alignment.centerRight,
          child: _ux(
            toyVentureGo03SheetCloseButton,
            IconButton(
              key: toyVentureGo03SheetCloseButton,
              onPressed: () => Navigator.of(context).pop(),
              icon: const Icon(Icons.close),
            ),
          ),
        ),
        _ux(
          toyVentureGo03PriceText,
          const KeyedSubtree(
            key: toyVentureGo03PriceText,
            child: Text('학년도 알림 이용권 3,900원'),
          ),
        ),
        _ux(
          toyVentureGo03PriceScope,
          const KeyedSubtree(
            key: toyVentureGo03PriceScope,
            child: Text('고른 학교 한 곳 · 이번 학년도 끝까지 학사일정이 바뀌면 이메일로 알림'),
          ),
        ),
        _ux(
          toyVentureGo03PurchaseButton,
          FilledButton(
            key: toyVentureGo03PurchaseButton,
            onPressed: _onPurchase,
            child: const Text('구매하기'),
          ),
        ),
        if (_purchased)
          _ux(
            toyVentureGo03NoPaymentNotice,
            const KeyedSubtree(
              key: toyVentureGo03NoPaymentNotice,
              child: Text('아직 결제를 받지 않아요. 이메일을 남기면 알림을 시작할 때 먼저 알려 드려요'),
            ),
          ),
        _ux(
          toyVentureGo03EmailInput,
          TextField(
            key: toyVentureGo03EmailInput,
            controller: _emailController,
            focusNode: _emailFocus,
            keyboardType: TextInputType.emailAddress,
          ),
        ),
        _ux(
          toyVentureGo03ConsentCheckbox,
          CheckboxListTile(
            key: toyVentureGo03ConsentCheckbox,
            value: _consent,
            onChanged: (value) => setState(() => _consent = value ?? false),
            title: const Text('개인정보 수집·이용에 동의해요'),
          ),
        ),
        _ux(
          toyVentureGo03SignupButton,
          const FilledButton(
            key: toyVentureGo03SignupButton,
            onPressed: null,
            child: Text('사전 등록하기'),
          ),
        ),
      ],
    ),
  );
}
