import 'package:flutter/material.dart';

import '../analytics/planner_analytics.dart';
import '../api/planner_api.dart';
import '../core/validation.dart';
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
  bool _submitting = false;
  bool _done = false;
  SignupProblem? _problem;
  PlannerApiException? _failure;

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

  Future<void> _submit() async {
    final email = _emailController.text.trim();
    final problem = validateSignup(email: email, consent: _consent);
    if (problem != null) {
      setState(() => _problem = problem);
      return;
    }
    setState(() {
      _problem = null;
      _failure = null;
      _submitting = true;
    });
    try {
      await widget.api.preregister(email: email, consent: _consent);
      widget.analytics.logEvent(alertSignupSubmitEvent);
      if (!mounted) return;
      setState(() {
        _submitting = false;
        _done = true;
      });
    } on PlannerApiException catch (failure) {
      if (!mounted) return;
      setState(() {
        _submitting = false;
        _failure = failure;
      });
    }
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
        if (_done)
          _ux(
            toyVentureGo03SignupDone,
            const KeyedSubtree(
              key: toyVentureGo03SignupDone,
              child: Text('등록됐어요'),
            ),
          )
        else ...[
          _ux(
            toyVentureGo03EmailInput,
            TextField(
              key: toyVentureGo03EmailInput,
              controller: _emailController,
              focusNode: _emailFocus,
              keyboardType: TextInputType.emailAddress,
              onChanged: (_) {
                if (_problem == SignupProblem.invalidEmail) {
                  setState(() => _problem = null);
                }
              },
            ),
          ),
          if (_problem == SignupProblem.invalidEmail)
            _ux(
              toyVentureGo03EmailError,
              const KeyedSubtree(
                key: toyVentureGo03EmailError,
                child: Text('이메일 주소를 확인해 주세요'),
              ),
            ),
          _ux(
            toyVentureGo03ConsentCheckbox,
            CheckboxListTile(
              key: toyVentureGo03ConsentCheckbox,
              value: _consent,
              onChanged: (value) => setState(() {
                _consent = value ?? false;
                if (_consent && _problem == SignupProblem.consentMissing) {
                  _problem = null;
                }
              }),
              title: const Text('개인정보 수집·이용에 동의해요'),
            ),
          ),
          if (_problem == SignupProblem.consentMissing)
            _ux(
              toyVentureGo03ConsentError,
              const KeyedSubtree(
                key: toyVentureGo03ConsentError,
                child: Text('개인정보 수집·이용에 동의해 주세요'),
              ),
            ),
          if (_failure != null && !_submitting)
            Wrap(
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 8,
              children: [
                _ux(
                  toyVentureGo03RequestError,
                  KeyedSubtree(
                    key: toyVentureGo03RequestError,
                    child: Text(
                      _failure is PlannerOffline
                          ? '연결이 끊겼어요'
                          : '잠시 후 다시 시도해 주세요',
                    ),
                  ),
                ),
                _ux(
                  toyVentureGo03RetryButton,
                  TextButton(
                    key: toyVentureGo03RetryButton,
                    onPressed: _submit,
                    child: const Text('다시 시도'),
                  ),
                ),
              ],
            )
          else
            _ux(
              toyVentureGo03SignupButton,
              FilledButton(
                key: toyVentureGo03SignupButton,
                onPressed: _submitting ? null : _submit,
                child: _submitting
                    ? const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          ),
                          SizedBox(width: 8),
                          Text('등록하는 중'),
                        ],
                      )
                    : const Text('사전 등록하기'),
              ),
            ),
        ],
      ],
    ),
  );
}
