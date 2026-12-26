/**
 * "Recent requests" list: one row per completed request, tenant on the left,
 * colored outcome on the right (green 200 · duration, red 429 with the
 * machine-readable reason), monospace per the design. Shows the empty state
 * until the first request completes.
 */
import { formatRequestRow } from '../lib/format';
import type { RequestLogEntry } from '../types/api';

interface RequestLogProps {
  entries: RequestLogEntry[];
  loading: boolean;
}

export function RequestLog({ entries, loading }: RequestLogProps) {
  if (loading && entries.length === 0) {
    return (
      <div className="mt-2 flex flex-col gap-2 font-mono text-xs">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-4 rounded bg-line motion-safe:animate-pulse" />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <p className="mt-2 text-sm text-mut">
        No traffic yet. Press{' '}
        <span className="font-semibold text-fg">Flood</span> or{' '}
        <span className="font-semibold text-fg">Send 3</span> above to see requests
        here.
      </p>
    );
  }

  return (
    <ul className="mt-2 list-none p-0 font-mono text-xs font-medium">
      {entries.map((entry, index) => {
        const ok = entry.status >= 200 && entry.status < 300;
        return (
          <li
            key={`${entry.tenant}-${index}`}
            className="flex justify-between gap-2 border-b border-line py-1.5 last:border-b-0"
          >
            <span className="text-fg">{entry.tenant}</span>
            <span className={ok ? 'text-ok' : 'text-bad'}>
              {formatRequestRow(entry.status, entry.duration_ms, entry.code, entry.retry_after)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
