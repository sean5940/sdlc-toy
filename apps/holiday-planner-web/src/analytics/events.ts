import type { SchoolLevel } from '../core/school';

export const schoolSelectViewEvent = 'school_select_view';
export const planCalculatedEvent = 'plan_calculated';
export const scheduleReportClickEvent = 'schedule_report_click';
export const pricingViewEvent = 'pricing_view';
export const purchaseIntentClickEvent = 'purchase_intent_click';
export const alertSignupSubmitEvent = 'alert_signup_submit';

export interface PlanCalculatedParams {
  region_code: string;
  school_level: SchoolLevel;
  leave_days: number;
  max_streak_days: number;
}

export type AnalyticsParams = Record<string, string | number>;
