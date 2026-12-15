/**
 * Privacy-safe analytics helper.
 * Pushes approved structural events to window.dataLayer and logs via
 * console.debug in development. Does NOT load Google Analytics or any
 * third-party tracking pixel until consent is approved by the clinic.
 *
 * Never pass form field values, messages, or health-related data.
 */

export type AnalyticsEventName =
  | 'booking_cta_click'
  | 'phone_click'
  | 'email_click'
  | 'directions_click'
  | 'contact_form_submit'
  | 'newsletter_signup'
  | 'treatment_detail_view'
  | 'treatment_explorer_select'
  | 'vip_plan_view'
  | 'vip_estimator_used'
  | 'blog_article_view';

const ALLOWED_EVENTS: ReadonlySet<string> = new Set<AnalyticsEventName>([
  'booking_cta_click',
  'phone_click',
  'email_click',
  'directions_click',
  'contact_form_submit',
  'newsletter_signup',
  'treatment_detail_view',
  'treatment_explorer_select',
  'vip_plan_view',
  'vip_estimator_used',
  'blog_article_view',
]);

const ALLOWED_PARAM_KEYS: ReadonlySet<string> = new Set([
  'page',
  'destination',
  'line',
  'type',
  'slug',
  'category',
  'area',
]);

export type AnalyticsEventParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function trackEvent(
  name: AnalyticsEventName,
  params?: AnalyticsEventParams
): void {
  if (!ALLOWED_EVENTS.has(name)) {
    return;
  }

  const safeParams: AnalyticsEventParams = {};
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (ALLOWED_PARAM_KEYS.has(key)) {
        safeParams[key] = value;
      }
    }
  }

  const payload: Record<string, unknown> = {
    event: name,
    ...safeParams,
  };

  if (typeof window !== 'undefined') {
    if (!Array.isArray(window.dataLayer)) {
      window.dataLayer = [];
    }
    window.dataLayer.push(payload);
  }

  if (import.meta.env.DEV) {
    console.debug('[analytics]', name, safeParams);
  }
}
