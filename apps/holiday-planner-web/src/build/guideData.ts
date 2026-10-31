// 스텁: 몸통은 타입 기본값만 돌려준다.
import type { IsoDate } from '../core/calendarDate';
import type { PlannerCalendar } from '../core/plannerCalendar';
import type { School, SchoolLevel } from '../core/school';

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

export function createFixtureGuideDataSource(path: string): GuideDataSource {
  return emptyGuideSource;
}

export function loadGuideData(env?: NodeJS.ProcessEnv): Promise<GuideData> {
  return Promise.resolve({ builtOn: '', schools: [] });
}

export function guideLines(
  data: GuideSchool,
  builtOn: IsoDate,
): { closures: string[]; breaks: string[] } {
  return { closures: [], breaks: [] };
}
