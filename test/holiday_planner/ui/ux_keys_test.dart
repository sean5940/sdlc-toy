import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

const _allKeys = [
  toyVentureGo01SchoolSearchInput,
  toyVentureGo01SchoolSearchButton,
  toyVentureGo01SearchHint,
  toyVentureGo01SchoolResultList,
  toyVentureGo01SchoolPickButton,
  toyVentureGo01SelectedSchoolBadge,
  toyVentureGo01SearchEmpty,
  toyVentureGo01LeaveDaysInput,
  toyVentureGo01LeaveDaysHint,
  toyVentureGo01CalculateButton,
  toyVentureGo01RequestError,
  toyVentureGo01RetryButton,
  toyVentureGo02EditInputsLink,
  toyVentureGo02BreakRange,
  toyVentureGo02LeaveDates,
  toyVentureGo02LeaveUsed,
  toyVentureGo02NoScheduleMessage,
  toyVentureGo02UnpublishedLabel,
  toyVentureGo02ClosureRemoveButton,
  toyVentureGo02ClosureAddButton,
  toyVentureGo02NoticeCheck,
  toyVentureGo02ReportLink,
  toyVentureGo02AlertTitle,
  toyVentureGo02PricingOpenButton,
  toyVentureGo03SheetCloseButton,
  toyVentureGo03PriceText,
  toyVentureGo03PriceScope,
  toyVentureGo03PurchaseButton,
  toyVentureGo03NoPaymentNotice,
  toyVentureGo03EmailInput,
  toyVentureGo03EmailError,
  toyVentureGo03ConsentCheckbox,
  toyVentureGo03ConsentError,
  toyVentureGo03SignupButton,
  toyVentureGo03SignupDone,
  toyVentureGo03RequestError,
  toyVentureGo03RetryButton,
  toyVentureGo04ReasonWrongSchedule,
  toyVentureGo04ReasonNotFit,
  toyVentureGo04ReasonOther,
  toyVentureGo04ReportSubmitButton,
  toyVentureGo04ReportDone,
  toyVentureGo04ReportCloseButton,
];

void main() {
  test('화면 키는 모두 ux.toy_venture_go. 로 시작하는 문자열 식별자로 바뀐다', () {
    for (final key in _allKeys) {
      expect(uxKeyValue(key), startsWith('ux.toy_venture_go.'));
    }
  });

  test('서로 다른 화면 키는 서로 다른 식별자로 바뀐다', () {
    final values = _allKeys.map(uxKeyValue).toSet();

    expect(values.length, _allKeys.length);
  });

  test('검색 버튼 키는 키에 적힌 문자열 그대로 식별자가 된다', () {
    expect(
      uxKeyValue(toyVentureGo01SchoolSearchButton),
      'ux.toy_venture_go.01.school_search_button',
    );
  });
}
