export type IsoDate = string;

const MS_PER_DAY = 86_400_000;
const SEOUL_OFFSET_MS = 9 * 60 * 60 * 1000;
const ISO_FORMAT = /^(\d{4})-(\d{2})-(\d{2})$/;
const WEEKDAY_SHORT = ['일', '월', '화', '수', '목', '금', '토'];

// 연도 0~99 가 1900년대로 바뀌지 않도록 setUTCFullYear 로 만든다.
function utcMs(year: number, month: number, day: number): number {
  const d = new Date(0);
  d.setUTCFullYear(year, month - 1, day);
  return d.getTime();
}

// 형식이나 달력이 틀린 입력이면 NaN 을 돌려준다.
function epochDay(date: IsoDate): number {
  const m = ISO_FORMAT.exec(date);
  if (m === null) return NaN;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ms = utcMs(year, month, day);
  const d = new Date(ms);
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) {
    return NaN;
  }
  return ms / MS_PER_DAY;
}

// Date 가 표현 범위를 벗어나면 toISOString 이 던지므로 빈 문자열로 돌려준다.
function isoOf(date: Date): IsoDate {
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
}

export function isIsoDate(value: string): boolean {
  return !Number.isNaN(epochDay(value));
}

export function addDays(date: IsoDate, n: number): IsoDate {
  const day = epochDay(date);
  if (Number.isNaN(day) || !Number.isFinite(n)) return '';
  return isoOf(new Date((day + n) * MS_PER_DAY));
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  return epochDay(to) - epochDay(from);
}

// 일요일 0 ~ 토요일 6. 1970-01-01 은 목요일(4)이다.
export function weekdayOf(date: IsoDate): number {
  const day = epochDay(date);
  return (((day + 4) % 7) + 7) % 7;
}

export function isWeekend(date: IsoDate): boolean {
  const w = weekdayOf(date);
  return w === 0 || w === 6;
}

export function koreanWeekdayShort(date: IsoDate): string {
  return WEEKDAY_SHORT[weekdayOf(date)] ?? '';
}

export function koreanWeekdayName(date: IsoDate): string {
  const short = koreanWeekdayShort(date);
  return short === '' ? '' : `${short}요일`;
}

// 서울은 UTC+9 고정(서머타임 없음)이라 9시간을 더해 UTC 날짜로 읽는다.
export function todayInSeoul(now: Date = new Date()): IsoDate {
  return isoOf(new Date(now.getTime() + SEOUL_OFFSET_MS));
}

// 아래 셋은 인터페이스 스텁이다. 신고 달력을 구현하는 task 가 몸통을 채운다.
export function formatKoreanDateLabel(date: IsoDate): string {
  return '';
}

export function formatKoreanMonth(year: number, month: number): string {
  return '';
}

export function monthsInPeriod(start: IsoDate, end: IsoDate): Array<{ year: number; month: number }> {
  return [];
}
