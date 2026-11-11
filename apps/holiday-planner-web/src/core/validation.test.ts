import { describe, expect, it } from 'vitest';
import {
  isSearchableQuery,
  minSearchLength,
  normalizeSearchQuery,
  parseLeaveDays,
  validateReport,
  validateSignup,
} from './validation';

describe('normalizeSearchQuery', () => {
  it('앞뒤와 사이의 공백, 탭, 줄바꿈을 모두 지운다', () => {
    expect(normalizeSearchQuery(' 한빛 초등학교 ')).toBe('한빛초등학교');
    expect(normalizeSearchQuery('한\t빛\n초등학교')).toBe('한빛초등학교');
  });
});

describe('isSearchableQuery', () => {
  it('최소 글자 수는 2 다', () => {
    expect(minSearchLength).toBe(2);
  });

  it('공백을 뺀 글자가 한 글자면 false 를 돌려준다', () => {
    expect(isSearchableQuery(' 한 ')).toBe(false);
  });

  it('공백을 뺀 글자가 두 글자면 true 를 돌려준다', () => {
    expect(isSearchableQuery('한 빛')).toBe(true);
  });

  it('빈 문자열은 false 를 돌려준다', () => {
    expect(isSearchableQuery('')).toBe(false);
  });
});

describe('parseLeaveDays', () => {
  it('0 과 25 는 그 숫자를 돌려준다', () => {
    expect(parseLeaveDays('0')).toBe(0);
    expect(parseLeaveDays('25')).toBe(25);
  });

  it('26 은 한도를 넘어 null 을 돌려준다', () => {
    expect(parseLeaveDays('26')).toBeNull();
  });

  it('음수와 소수와 지수 표기와 빈 문자열과 글자는 null 을 돌려준다', () => {
    for (const bad of ['-1', '2.5', '1e1', '', 'abc']) {
      expect(parseLeaveDays(bad)).toBeNull();
    }
  });

  it('앞뒤 공백과 앞자리 0 은 허용해 숫자로 읽는다', () => {
    expect(parseLeaveDays(' 25 ')).toBe(25);
    expect(parseLeaveDays('02')).toBe(2);
  });
});

describe('validateSignup', () => {
  it('동의하지 않고 이메일이 맞으면 동의 누락만 돌려준다', () => {
    expect(validateSignup({ email: 'parent@example.com', consent: false })).toEqual(['consent_missing']);
  });

  it('동의했고 이메일이 틀리면 이메일 오류만 돌려준다', () => {
    expect(validateSignup({ email: 'parent@', consent: true })).toEqual(['invalid_email']);
  });

  it('동의하지 않고 이메일도 틀리면 동의 누락, 이메일 오류 순서로 돌려준다', () => {
    expect(validateSignup({ email: 'parent@', consent: false })).toEqual([
      'consent_missing',
      'invalid_email',
    ]);
  });

  it('동의했고 이메일이 맞으면 빈 배열을 돌려준다', () => {
    expect(validateSignup({ email: 'parent@example.com', consent: true })).toEqual([]);
  });

  it('공백이 낀 이메일과 점 없는 도메인과 점으로 시작하는 도메인은 이메일 오류다', () => {
    for (const email of ['a b@x.com', 'a@b', 'a@.com']) {
      expect(validateSignup({ email, consent: true })).toEqual(['invalid_email']);
    }
  });
});

describe('validateReport', () => {
  it('사유가 없으면 날짜가 있어도 없어도 reason_missing 만 돌려준다', () => {
    expect(validateReport({ reason: null, wrongDate: null })).toEqual(['reason_missing']);
    expect(validateReport({ reason: null, wrongDate: '2027-05-04' })).toEqual(['reason_missing']);
  });

  it('틀린 학사일정 사유에 날짜가 없으면 date_missing 이다', () => {
    expect(validateReport({ reason: 'wrong_schedule', wrongDate: null })).toEqual(['date_missing']);
  });

  it('틀린 학사일정 사유에 날짜가 있으면 문제가 없다', () => {
    expect(validateReport({ reason: 'wrong_schedule', wrongDate: '2027-05-04' })).toEqual([]);
  });

  it('맞지 않아요·기타 사유는 날짜가 없어도 문제가 없다', () => {
    expect(validateReport({ reason: 'not_fit', wrongDate: null })).toEqual([]);
    expect(validateReport({ reason: 'other', wrongDate: null })).toEqual([]);
  });
});
