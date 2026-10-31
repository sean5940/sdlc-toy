// 스텁: 몸통은 타입 기본값만 돌려준다.
export type IsoDate = string;

export function isIsoDate(value: string): boolean {
  return false;
}

export function addDays(date: IsoDate, n: number): IsoDate {
  return '';
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  return 0;
}

export function weekdayOf(date: IsoDate): number {
  return 0;
}

export function isWeekend(date: IsoDate): boolean {
  return false;
}

export function koreanWeekdayShort(date: IsoDate): string {
  return '';
}

export function koreanWeekdayName(date: IsoDate): string {
  return '';
}

export function todayInSeoul(now?: Date): IsoDate {
  return '';
}
