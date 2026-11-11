import { schoolFromJson } from '../core/school';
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

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

function readItem(storage: KeyValueStorage | null, key: string): string | null {
  if (storage === null) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

// 사생활 보호 모드나 용량 초과로 쓰기가 막혀도 화면 흐름을 끊지 않는다.
function writeItem(storage: KeyValueStorage | null, key: string, value: string): void {
  if (storage === null) return;
  try {
    storage.setItem(key, value);
  } catch {
    // 저장은 다음 방문을 위한 편의라 실패를 버린다.
  }
}

function storeOver(storage: KeyValueStorage | null): PlannerStore {
  return {
    loadSchool: () => {
      const raw = readItem(storage, schoolStorageKey);
      if (raw === null) return null;
      try {
        return schoolFromJson(JSON.parse(raw));
      } catch {
        return null;
      }
    },
    saveSchool: (school) => writeItem(storage, schoolStorageKey, JSON.stringify(school)),
    loadConsent: () => {
      const raw = readItem(storage, consentStorageKey);
      return raw === 'granted' || raw === 'denied' ? raw : null;
    },
    saveConsent: (choice) => writeItem(storage, consentStorageKey, choice),
  };
}

function defaultLocalStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function createLocalStoragePlannerStore(storage?: Storage): PlannerStore {
  return storeOver(storage ?? defaultLocalStorage());
}

// 시험과 서버 렌더링용이다. localStorage 와 같은 문자열 꼴로 둔다.
export function createMemoryPlannerStore(): PlannerStore {
  const items = new Map<string, string>();
  return storeOver({
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, value);
    },
  });
}
