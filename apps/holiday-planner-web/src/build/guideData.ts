// 스텁: API 갈래와 guideLines 는 타입 기본값만 돌려준다. fixture 갈래는 채워져 있다.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isIsoDate } from '../core/calendarDate';
import type { IsoDate } from '../core/calendarDate';
import { calendarFromJson } from '../core/plannerCalendar';
import type { PlannerCalendar } from '../core/plannerCalendar';
import { schoolFromJson } from '../core/school';
import type { School, SchoolLevel } from '../core/school';
import { buildApiOrigin } from './apiOrigin';

export const guideSchoolLevels: readonly SchoolLevel[] = ['elementary'];

export interface GuideSchool {
  school: School;
  calendar: PlannerCalendar;
}

export interface GuideData {
  builtOn: IsoDate;
  schools: GuideSchool[];
}

export interface GuideDataSource {
  load(builtOn: IsoDate): Promise<GuideData>;
}

const emptyGuideSource: GuideDataSource = {
  load: async (builtOn) => ({ builtOn, schools: [] }),
};

export function createApiGuideDataSource(options: {
  origin: string;
  fetchImpl?: typeof fetch;
  concurrency?: number;
}): GuideDataSource {
  return emptyGuideSource;
}

// 파일이 없거나 꼴이 틀리면 던진다. 빌드가 멈추는 것이 맞다.
export function createFixtureGuideDataSource(path: string): GuideDataSource {
  return {
    load: async (builtOn) => {
      const json: unknown = JSON.parse(await readFile(path, 'utf8'));
      if (typeof json !== 'object' || json === null) {
        throw new Error('안내 fixture 가 객체가 아닙니다');
      }
      const { schools } = json as { schools?: unknown };
      if (!Array.isArray(schools)) {
        throw new Error('안내 fixture 의 schools 가 배열이 아닙니다');
      }
      return {
        builtOn,
        schools: schools.map((entry: { school?: unknown; calendar?: unknown }) => ({
          school: schoolFromJson(entry.school),
          calendar: calendarFromJson(entry.calendar),
        })),
      };
    },
  };
}

const guideDataCache = new Map<string, Promise<GuideData>>();

// 같은 환경 값으로는 한 번만 읽는다. fixture 를 쓰지 않으면 API 갈래이고 몸통은 안내 페이지 task 가 채운다.
export function loadGuideData(env: NodeJS.ProcessEnv = process.env): Promise<GuideData> {
  const fixture = env.HOLIDAY_PLANNER_FIXTURE;
  const today = env.HOLIDAY_PLANNER_TODAY;
  const key = JSON.stringify([fixture ?? null, today ?? null, buildApiOrigin(env)]);
  const cached = guideDataCache.get(key);
  if (cached) return cached;

  const loading = (async () => {
    if (!fixture) {
      return createApiGuideDataSource({ origin: buildApiOrigin(env) }).load(today ?? '');
    }
    const path = resolve(process.cwd(), fixture);
    const builtOn = today ?? (JSON.parse(await readFile(path, 'utf8')) as { builtOn: string }).builtOn;
    if (!isIsoDate(builtOn)) {
      throw new Error('안내 데이터 기준일이 올바른 날짜가 아닙니다');
    }
    return createFixtureGuideDataSource(path).load(builtOn);
  })();
  guideDataCache.set(key, loading);
  return loading;
}

export function guideLines(
  data: GuideSchool,
  builtOn: IsoDate,
): { closures: string[]; breaks: string[] } {
  return { closures: [], breaks: [] };
}
