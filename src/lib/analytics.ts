/**
 * Lightweight analytics helper.
 * Pushes only approved, non-sensitive events to window.dataLayer without
 * loading Google Analytics or any tracking pixels.
 * Never pass form field values or health-related data.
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
  const payload: Record<string, unknown> = {
    event: name,
    ...(params ?? {}),
  };

  if (typeof window !== 'undefined') {
    if (!Array.isArray(window.dataLayer)) {
      window.dataLayer = [];
    }
    window.dataLayer.push(payload);
  }

  if (import.meta.env.DEV) {
    console.debug('[analytics]', name, params ?? {});
  }
}
