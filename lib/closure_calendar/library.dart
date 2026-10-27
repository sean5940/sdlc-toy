sealed class RegularClosureRule {
  const RegularClosureRule();
}

class NthWeekdayRule extends RegularClosureRule {
  const NthWeekdayRule({required this.weekday, required this.nths});

  /// DateTime.monday..DateTime.sunday
  final int weekday;

  /// 1 부터. 첫째 = 그 달 1일 이후 처음 오는 그 요일
  final List<int> nths;
}

class LastWeekdayRule extends RegularClosureRule {
  const LastWeekdayRule({required this.weekday});

  final int weekday;
}

class Library {
  const Library({
    required this.id,
    required this.listLabel,
    required this.calendarLabel,
    required this.officialUrl,
    required this.rule,
    this.closesOnHolidays = true,
  });

  final String id;
  final String listLabel;
  final String calendarLabel;
  final String officialUrl;
  final RegularClosureRule rule;
  final bool closesOnHolidays;
}

const List<Library> geumcheonLibraries = [
  Library(
    id: 'doksan',
    listLabel: '독산도서관',
    calendarLabel: '독산',
    officialUrl: 'https://www.geumcheon.go.kr/edu/contents.do?key=1809',
    rule: NthWeekdayRule(weekday: DateTime.monday, nths: [1, 3]),
  ),
  Library(
    id: 'gasan',
    listLabel: '가산도서관',
    calendarLabel: '가산',
    officialUrl: 'https://www.geumcheon.go.kr/edu/contents.do?key=1809',
    rule: NthWeekdayRule(weekday: DateTime.monday, nths: [2, 4]),
  ),
  Library(
    id: 'geumnarae',
    listLabel: '금나래도서관',
    calendarLabel: '금나래',
    officialUrl: 'https://www.geumcheon.go.kr/edu/contents.do?key=1809',
    rule: LastWeekdayRule(weekday: DateTime.sunday),
  ),
  Library(
    id: 'siheung',
    listLabel: '시흥도서관',
    calendarLabel: '시흥',
    officialUrl: 'https://www.geumcheon.go.kr/edu/contents.do?key=1809',
    rule: NthWeekdayRule(weekday: DateTime.friday, nths: [1, 3]),
  ),
];
