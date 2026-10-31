// 스텁: 몸통은 타입 기본값만 돌려준다.
import type { School } from '../core/school';

export type ConsentChoice = 'granted' | 'denied';

export interface PlannerStore {
  loadSchool(): School | null;
  saveSchool(school: School): void;
  loadConsent(): ConsentChoice | null;
  saveConsent(choice: ConsentChoice): void;
}

export const schoolStorageKey = 'holiday_planner.school';
export const consentStorageKey = 'analytics_consent';

function emptyStore(): PlannerStore {
  return {
    loadSchool: () => null,
    saveSchool: () => {},
    loadConsent: () => null,
    saveConsent: () => {},
  };
}

export function createLocalStoragePlannerStore(storage?: Storage): PlannerStore {
  return emptyStore();
}

export function createMemoryPlannerStore(): PlannerStore {
  return emptyStore();
}
