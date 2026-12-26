/**
 * Central runtime configuration: the only place the API base URL, polling
 * cadence and default prompt live. Everything else imports from here.
 */

/** Gateway origin; empty string means same-origin deployment. */
export const apiBaseUrl: string = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

/** The console polls the overview once per second (design spec). */
export const pollIntervalMs = 1_000;

/** Default playground prompt, matching the design. */
export const defaultPrompt = 'Explain load shedding in one paragraph.';

/** Max tokens for playground requests. */
export const playgroundMaxTokens = 96;

/** Session storage slot for the sandbox key (wiped when the tab closes). */
export const sessionStorageKey = 'ig-sandbox-session';

/** Local storage slot for the theme choice. */
export const themeStorageKey = 'ig-theme';

export const routes = {
  console: '/',
  playground: '/playground',
} as const;
