import { beforeEach, describe, expect, it } from 'vitest';
import type { School } from '../core/school';
import {
  consentStorageKey,
  createLocalStoragePlannerStore,
  createMemoryPlannerStore,
  schoolStorageKey,
} from './plannerStore';

const school: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '한빛초등학교',
  level: 'elementary',
};

beforeEach(() => {
  localStorage.clear();
});

describe('저장 키', () => {
  it('키 이름은 holiday_planner.school 과 analytics_consent 다', () => {
    expect(schoolStorageKey).toBe('holiday_planner.school');
    expect(consentStorageKey).toBe('analytics_consent');
  });
});

describe('createLocalStoragePlannerStore', () => {
  it('학교와 동의 선택을 저장하면 두 키에만 쓰고 새 저장소로 다시 읽는다', () => {
    const store = createLocalStoragePlannerStore(localStorage);
    store.saveSchool(school);
    store.saveConsent('granted');

    expect(Object.keys(localStorage).sort()).toEqual(['analytics_consent', 'holiday_planner.school']);
    expect(JSON.parse(localStorage.getItem('holiday_planner.school') ?? '')).toEqual(school);
    expect(localStorage.getItem('analytics_consent')).toBe('granted');

    const reopened = createLocalStoragePlannerStore(localStorage);
    expect(reopened.loadSchool()).toEqual(school);
    expect(reopened.loadConsent()).toBe('granted');
  });

  it('저장소를 넘기지 않으면 전역 localStorage 를 쓴다', () => {
    createLocalStoragePlannerStore().saveConsent('denied');
    expect(localStorage.getItem('analytics_consent')).toBe('denied');
  });

  it('아무것도 저장하지 않았으면 둘 다 null 이다', () => {
    const store = createLocalStoragePlannerStore(localStorage);
    expect(store.loadSchool()).toBeNull();
    expect(store.loadConsent()).toBeNull();
  });

  it('학교 값이 깨진 JSON 이거나 학교 꼴이 아니면 null 이다', () => {
    const store = createLocalStoragePlannerStore(localStorage);
    localStorage.setItem('holiday_planner.school', '{"schoolCode":');
    expect(store.loadSchool()).toBeNull();
    localStorage.setItem('holiday_planner.school', JSON.stringify({ ...school, level: 'college' }));
    expect(store.loadSchool()).toBeNull();
  });

  it('동의 값이 granted 나 denied 가 아니면 null 이다', () => {
    localStorage.setItem('analytics_consent', 'yes');
    expect(createLocalStoragePlannerStore(localStorage).loadConsent()).toBeNull();
  });

  it('저장소 읽기와 쓰기가 던져도 밖으로 내지 않고 읽기는 null 이다', () => {
    const broken = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    } as unknown as Storage;
    const store = createLocalStoragePlannerStore(broken);

    expect(() => store.saveSchool(school)).not.toThrow();
    expect(() => store.saveConsent('granted')).not.toThrow();
    expect(store.loadSchool()).toBeNull();
    expect(store.loadConsent()).toBeNull();
  });
});

describe('createMemoryPlannerStore', () => {
  it('저장한 학교와 동의 선택을 다시 읽고 localStorage 는 건드리지 않는다', () => {
    const store = createMemoryPlannerStore();
    expect(store.loadSchool()).toBeNull();
    store.saveSchool(school);
    store.saveConsent('denied');

    expect(store.loadSchool()).toEqual(school);
    expect(store.loadConsent()).toBe('denied');
    expect(localStorage.length).toBe(0);
  });

  it('저장소마다 값을 따로 둔다', () => {
    createMemoryPlannerStore().saveConsent('granted');
    expect(createMemoryPlannerStore().loadConsent()).toBeNull();
  });
});
