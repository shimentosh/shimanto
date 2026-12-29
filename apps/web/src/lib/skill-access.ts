/**
 * The two cookies the skills library (and the free tools) set once a subscriber clicks the link in their email. Shared
 * by the route handlers and the browser, so nothing server-only lives here.
 */

/** httpOnly: the subscriber's access token, sent to the API with each download. */
export const SKILL_TOKEN_COOKIE = 'skills_access';

/** Readable by the page: only says "this browser is unlocked" so it can show Download buttons. */
export const SKILL_UNLOCKED_COOKIE = 'skills_unlocked';

export const SKILL_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const skillDownloadHref = (slug: string) => `/skills/${slug}/download`;
export const toolDownloadHref = (slug: string) => `/tools/${slug}/get`;

export const SKILL_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
