import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/validation.dart';

void main() {
  group('parseLeaveDays', () {
    test('범위를 벗어난 -1 과 26 은 값이 없다', () {
      expect([parseLeaveDays('-1'), parseLeaveDays('26')], [null, null]);
    });

    test('소수 2.5 와 빈 문자열은 값이 없다', () {
      expect([parseLeaveDays('2.5'), parseLeaveDays('')], [null, null]);
    });

    test('숫자가 아닌 abc 와 부호가 붙은 +3 은 값이 없다', () {
      expect([parseLeaveDays('abc'), parseLeaveDays('+3')], [null, null]);
    });

    test('경계인 0 과 25 는 그 값이 나온다', () {
      expect([parseLeaveDays('0'), parseLeaveDays('25')], [0, 25]);
    });

    test('앞뒤 공백은 떼고 앞자리 0 은 숫자로 읽어 3 과 7 이 나온다', () {
      expect([parseLeaveDays(' 3 '), parseLeaveDays('007')], [3, 7]);
    });

    test('정수 범위를 넘는 긴 숫자열은 예외 없이 값이 없다', () {
      expect(parseLeaveDays('99999999999999999999'), isNull);
    });
  });

  group('isSearchableQuery', () {
    test('한 글자 예 는 검색할 수 없다', () {
      expect(isSearchableQuery('예'), isFalse);
    });

    test('앞뒤 공백을 떼고 두 글자 이상인 예시 는 검색할 수 있다', () {
      expect(isSearchableQuery(' 예시 '), isTrue);
    });
  });

  group('validateSignup', () {
    test('이메일은 맞고 동의가 없으면 동의 누락이다', () {
      final problem = validateSignup(
        email: 'parent@example.com',
        consent: false,
      );
      expect(problem, SignupProblem.consentMissing);
    });

    test('동의는 했고 이메일이 parent@ 면 이메일 오류다', () {
      final problem = validateSignup(email: 'parent@', consent: true);
      expect(problem, SignupProblem.invalidEmail);
    });

    test('이메일도 틀리고 동의도 없으면 동의 누락이 먼저 나온다', () {
      final problem = validateSignup(email: 'parent@', consent: false);
      expect(problem, SignupProblem.consentMissing);
    });

    test('동의했고 a@b.c 처럼 꼴이 맞으면 문제가 없다', () {
      expect(validateSignup(email: 'a@b.c', consent: true), isNull);
    });

    test('골뱅이 앞이 비었거나 공백이 낀 이메일은 이메일 오류다', () {
      final problems = [
        validateSignup(email: '@x.com', consent: true),
        validateSignup(email: 'a b@x.com', consent: true),
      ];
      expect(problems, [
        SignupProblem.invalidEmail,
        SignupProblem.invalidEmail,
      ]);
    });
  });
}
