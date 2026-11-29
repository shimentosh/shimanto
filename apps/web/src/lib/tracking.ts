import { type PublicTrackingConfig, PublicTrackingConfigSchema } from '@shimanto/types';
import { getApiJson } from './server-api';

/** Env fallback when the API can't be reached (e.g. a build without the API). */
function envConfig(): PublicTrackingConfig {
  const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID;
  return {
    ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || null,
    gtmContainerId: process.env.NEXT_PUBLIC_GTM_CONTAINER_ID || null,
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || null,
    googleAds: adsId
      ? {
          conversionId: adsId,
          conversionLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL || null,
        }
      : null,
    utmTracking: true,
    firstTouch: true,
    lastTouch: true,
    requireConsent: true,
  };
}

/**
 * Which tags to load, from Admin → Settings → Analytics & Tracking (via the API, cached and
 * refreshed when an admin saves). Falls back to NEXT_PUBLIC_* env vars.
 */
export async function getTrackingConfig(): Promise<PublicTrackingConfig> {
  const data = await getApiJson('/v1/tracking/config', { tags: ['tracking'], revalidate: 300 });
  if (data === undefined) return envConfig();
  const parsed = PublicTrackingConfigSchema.safeParse(data);
  return parsed.success ? parsed.data : envConfig();
}
