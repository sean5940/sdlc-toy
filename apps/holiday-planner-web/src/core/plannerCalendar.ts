// 스텁: 몸통은 타입 기본값만 돌려준다.
import type { IsoDate } from './calendarDate';

export interface PlannerCalendar {
  scheduleEnd: IsoDate | null;
  schoolClosures: IsoDate[];
  holidays: IsoDate[];
}

export function calendarFromJson(json: unknown): PlannerCalendar {
  return { scheduleEnd: null, schoolClosures: [], holidays: [] };
}
