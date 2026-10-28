import 'package:flutter/widgets.dart';

// UX-toy-venture-go-01 학교 선택
const Key toyVentureGo01SchoolSearchInput = Key(
  'ux.toy_venture_go.01.school_search_input',
);
const Key toyVentureGo01SchoolSearchButton = Key(
  'ux.toy_venture_go.01.school_search_button',
);
const Key toyVentureGo01SearchHint = Key('ux.toy_venture_go.01.search_hint');
const Key toyVentureGo01SchoolResultList = Key(
  'ux.toy_venture_go.01.school_result_list',
);
const Key toyVentureGo01SchoolPickButton = Key(
  'ux.toy_venture_go.01.school_pick_button',
);
const Key toyVentureGo01SelectedSchoolBadge = Key(
  'ux.toy_venture_go.01.selected_school_badge',
);
const Key toyVentureGo01SearchEmpty = Key('ux.toy_venture_go.01.search_empty');
const Key toyVentureGo01LeaveDaysInput = Key(
  'ux.toy_venture_go.01.leave_days_input',
);
const Key toyVentureGo01LeaveDaysHint = Key(
  'ux.toy_venture_go.01.leave_days_hint',
);
const Key toyVentureGo01CalculateButton = Key(
  'ux.toy_venture_go.01.calculate_button',
);
const Key toyVentureGo01RequestError = Key(
  'ux.toy_venture_go.01.request_error',
);
const Key toyVentureGo01RetryButton = Key('ux.toy_venture_go.01.retry_button');

// UX-toy-venture-go-02 결과
const Key toyVentureGo02EditInputsLink = Key(
  'ux.toy_venture_go.02.edit_inputs_link',
);
const Key toyVentureGo02BreakRange = Key('ux.toy_venture_go.02.break_range');
const Key toyVentureGo02LeaveDates = Key('ux.toy_venture_go.02.leave_dates');
const Key toyVentureGo02LeaveUsed = Key('ux.toy_venture_go.02.leave_used');
const Key toyVentureGo02NoScheduleMessage = Key(
  'ux.toy_venture_go.02.no_schedule_message',
);
const Key toyVentureGo02UnpublishedLabel = Key(
  'ux.toy_venture_go.02.unpublished_label',
);
const Key toyVentureGo02ClosureRemoveButton = Key(
  'ux.toy_venture_go.02.closure_remove_button',
);
const Key toyVentureGo02ClosureAddButton = Key(
  'ux.toy_venture_go.02.closure_add_button',
);
const Key toyVentureGo02NoticeCheck = Key('ux.toy_venture_go.02.notice_check');
const Key toyVentureGo02ReportLink = Key('ux.toy_venture_go.02.report_link');
const Key toyVentureGo02AlertTitle = Key('ux.toy_venture_go.02.alert_title');
const Key toyVentureGo02PricingOpenButton = Key(
  'ux.toy_venture_go.02.pricing_open_button',
);

// UX-toy-venture-go-03 알림 이용권 안내 시트
const Key toyVentureGo03SheetCloseButton = Key(
  'ux.toy_venture_go.03.sheet_close_button',
);
const Key toyVentureGo03PriceText = Key('ux.toy_venture_go.03.price_text');
const Key toyVentureGo03PriceScope = Key('ux.toy_venture_go.03.price_scope');
const Key toyVentureGo03PurchaseButton = Key(
  'ux.toy_venture_go.03.purchase_button',
);
const Key toyVentureGo03NoPaymentNotice = Key(
  'ux.toy_venture_go.03.no_payment_notice',
);
const Key toyVentureGo03EmailInput = Key('ux.toy_venture_go.03.email_input');
const Key toyVentureGo03EmailError = Key('ux.toy_venture_go.03.email_error');
const Key toyVentureGo03ConsentCheckbox = Key(
  'ux.toy_venture_go.03.consent_checkbox',
);
const Key toyVentureGo03ConsentError = Key(
  'ux.toy_venture_go.03.consent_error',
);
const Key toyVentureGo03SignupButton = Key(
  'ux.toy_venture_go.03.signup_button',
);
const Key toyVentureGo03SignupDone = Key('ux.toy_venture_go.03.signup_done');
const Key toyVentureGo03RequestError = Key(
  'ux.toy_venture_go.03.request_error',
);
const Key toyVentureGo03RetryButton = Key('ux.toy_venture_go.03.retry_button');

// UX-toy-venture-go-04 학사일정 오류 신고
const Key toyVentureGo04ReasonWrongSchedule = Key(
  'ux.toy_venture_go.04.reason_wrong_schedule',
);
const Key toyVentureGo04ReasonNotFit = Key(
  'ux.toy_venture_go.04.reason_not_fit',
);
const Key toyVentureGo04ReasonOther = Key('ux.toy_venture_go.04.reason_other');
const Key toyVentureGo04ReportSubmitButton = Key(
  'ux.toy_venture_go.04.report_submit_button',
);
const Key toyVentureGo04ReportDone = Key('ux.toy_venture_go.04.report_done');
const Key toyVentureGo04ReportCloseButton = Key(
  'ux.toy_venture_go.04.report_close_button',
);

String uxKeyValue(Key key) => (key as ValueKey<String>).value;
