import type { IsoDate } from '../core/calendarDate';
import type { DateKind } from '../core/scheduleClassifier';
import type { SchoolLevel } from '../core/school';

export const schoolSelectViewEvent = 'school_select_view';
export const planCalculatedEvent = 'plan_calculated';
export const scheduleReportClickEvent = 'schedule_report_click';
export const scheduleReportSubmitEvent = 'schedule_report_submit';
export const pricingViewEvent = 'pricing_view';
export const purchaseIntentClickEvent = 'purchase_intent_click';
export const alertSignupSubmitEvent = 'alert_signup_submit';

export interface PlanCalculatedParams {
  region_code: string;
  school_level: SchoolLevel;
  leave_days: number;
  max_streak_days: number;
  closure_days: number;
  partial_grade_days: number;
  // 'YYYY-MM-DD' 이고 자료 날짜를 모르면 'unknown' 이다.
  data_load_date: string;
}

export interface ScheduleReportSubmitParams {
  wrong_date: IsoDate;
  date_kind: DateKind;
  region_code: string;
  data_load_date: string;
}

export type AnalyticsParams = Record<string, string | number>;
