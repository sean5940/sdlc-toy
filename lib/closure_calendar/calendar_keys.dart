import 'package:flutter/widgets.dart';

Key libraryToggleKey(String libraryId) =>
    Key('closure.library_toggle.$libraryId');

Key dayCellKey(int day) => Key('closure.day.$day');

Key officialLinkKey(String libraryId) =>
    Key('closure.official_link.$libraryId');

const Key selectPromptKey = Key('closure.select_prompt');
const Key closureNoticeKey = Key('closure.notice');
const Key pricingPanelKey = Key('closure.pricing_panel');
const Key pricingTextKey = Key('closure.pricing_text');
