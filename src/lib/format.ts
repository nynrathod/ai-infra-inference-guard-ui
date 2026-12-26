/**
 * Pure formatting helpers shared by the console and the playground. Keeping
 * them free of React makes them trivial to test and reuse.
 */

/** "1.4 s" for streams, "420 ms" below a second, "2.8 s" for totals. */
export function formatDuration(ms: number): string {
  if (ms < 1_000) {
    return `${Math.round(ms)} ms`;
  }
  const seconds = ms / 1_000;
  return `${seconds < 10 ? seconds.toFixed(1) : Math.round(seconds)} s`;
}

/** "27:14" style countdown for the sandbox session. */
export function formatCountdown(msRemaining: number): string {
  if (msRemaining <= 0) {
    return '00:00';
  }
  const totalSeconds = Math.floor(msRemaining / 1_000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** "12.4k" style compact token counts. */
export function formatTokens(n: number): string {
  if (n < 1_000) {
    return String(n);
  }
  if (n < 1_000_000) {
    const k = n / 1_000;
    return `${k < 100 ? k.toFixed(1).replace(/\.0$/, '') : Math.round(k)}k`;
  }
  return `${(n / 1_000_000).toFixed(1)}M`;
}

/** Human label for a gateway error code, used by the request log. */
export function errorCodeLabel(code: string): string {
  switch (code) {
    case 'tenant_concurrency_limit':
      return 'concurrency limit';
    case 'tenant_rate_limit':
      return 'rate limit';
    case 'tenant_budget_exhausted':
      return 'budget exhausted';
    case 'invalid_api_key':
      return 'invalid key';
    case 'upstream_unavailable':
      return 'upstream down';
    default:
      return code.replaceAll('_', ' ');
  }
}

/** One request-log row: "200 · 1.4 s" or "429 concurrency limit · retry 1 s". */
export function formatRequestRow(status: number, durationMs: number, code?: string, retryAfter?: string): string {
  if (status === 200) {
    return `200 · ${formatDuration(durationMs)}`;
  }
  const label = code ? errorCodeLabel(code) : 'error';
  const retry = retryAfter ? ` · retry ${retryAfter} s` : '';
  return `${status} ${label}${retry}`;
}

/** Friendly guidance per design's state list, shown as alerts. */
export function errorGuidance(code: string, retryAfter?: string | null): string {
  switch (code) {
    case 'tenant_concurrency_limit':
      return `Limit reached. Retry in ${retryAfter ?? '1'} s.`;
    case 'tenant_budget_exhausted':
      return 'Token budget used up for this window. Retry-After is set.';
    case 'invalid_api_key':
      return 'Choose one of the demo keys.';
    case 'upstream_unavailable':
      return 'Model server unreachable. Try again.';
    case 'sandbox_pin_required':
      return 'This sandbox is PIN protected. Enter the PIN to continue.';
    case 'sandbox_mint_throttled':
      return 'Too many sessions minted from this address. Retry in a minute.';
    case 'sandbox_full':
      return 'The sandbox is at capacity right now. Retry shortly.';
    default:
      return 'Something went wrong. Try again.';
  }
}

/** Uptime "1m 23s" for the server card. */
export function formatUptime(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  if (minutes < 60) {
    return `${minutes}m ${rest}s`;
  }
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}
