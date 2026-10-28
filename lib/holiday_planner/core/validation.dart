final RegExp _digitsOnly = RegExp(r'^[0-9]+$');

int? parseLeaveDays(String input) {
  final text = input.trim();
  if (!_digitsOnly.hasMatch(text)) return null;
  final value = int.parse(text);
  return value <= 25 ? value : null;
}

const int minSearchLength = 2;

bool isSearchableQuery(String query) =>
    query.trim().runes.length >= minSearchLength;

enum SignupProblem { consentMissing, invalidEmail }

final RegExp _emailShape = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$');

SignupProblem? validateSignup({required String email, required bool consent}) {
  if (!consent) return SignupProblem.consentMissing;
  if (!_emailShape.hasMatch(email)) return SignupProblem.invalidEmail;
  return null;
}
