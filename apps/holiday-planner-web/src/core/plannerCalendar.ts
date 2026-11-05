import { isIsoDate } from './calendarDate';
import type { IsoDate } from './calendarDate';

export interface ScheduleRow {
  date: IsoDate;
  category: string | null;
  eventName: string | null;
  grades: (string | null)[];
  loadedAt: string | null;
}

export interface PlannerCalendar {
  scheduleEnd: IsoDate | null;
  schoolClosures: IsoDate[];
  holidays: IsoDate[];
  // 없으면 옛 서버 응답이다.
  scheduleRows?: ScheduleRow[];
}

function isIsoDateArray(value: unknown): value is IsoDate[] {
  return Array.isArray(value) && value.every((v) => typeof v === 'string' && isIsoDate(v));
}

// 꼴이 맞지 않으면 Error 를 던진다. 배열은 사본으로 돌려주고 입력은 바꾸지 않는다.
export function calendarFromJson(json: unknown): PlannerCalendar {
  if (typeof json !== 'object' || json === null || Array.isArray(json)) {
    throw new Error('학사일정 JSON 이 객체가 아닙니다');
  }
  const { scheduleEnd, schoolClosures, holidays } = json as Record<string, unknown>;
  if (!isIsoDateArray(schoolClosures) || !isIsoDateArray(holidays)) {
    throw new Error('학사일정 JSON 의 날짜 목록이 올바르지 않습니다');
  }
  if (scheduleEnd !== undefined && scheduleEnd !== null) {
    if (typeof scheduleEnd !== 'string' || !isIsoDate(scheduleEnd)) {
      throw new Error('학사일정 JSON 의 scheduleEnd 가 올바르지 않습니다');
    }
  }
  return {
    scheduleEnd: scheduleEnd ?? null,
    schoolClosures: [...schoolClosures],
    holidays: [...holidays],
  };
}
