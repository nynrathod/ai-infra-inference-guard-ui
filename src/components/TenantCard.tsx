/**
 * One tenant card: name, live summary ("N in flight, limit M of 8") and the
 * concurrency slot grid — filled slots are running, hatched slots were
 * removed by the controller, empty slots are free capacity.
 */
import { Card } from './ui/Card';
import { formatTokens } from '../lib/format';
import type { TenantStats } from '../types/api';

function Slots({ inFlight, limit, slots }: { inFlight: number; limit: number; slots: number }) {
  const cells = [];
  for (let i = 0; i < slots; i++) {
    const filled = i < inFlight;
    const removed = i >= limit;
    cells.push(
      <div
        key={i}
        aria-hidden="true"
        className={`h-11 rounded-md border border-line ${filled ? 'bg-pri' : ''} ${
          removed ? 'slot-stripe' : ''
        } ${!filled && !removed ? 'bg-transparent' : ''}`}
      />,
    );
  }
  return cells;
}

interface TenantCardProps {
  tenant: TenantStats;
}

export function TenantCard({ tenant }: TenantCardProps) {
  const usageKnown = tenant.budget_tokens > 0;
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <strong className="text-fg">{tenant.name}</strong>
        <span className="text-mut">
          {tenant.in_flight} in flight, limit {tenant.limit} of {tenant.slots}
        </span>
      </div>

      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${tenant.slots}, minmax(0, 1fr))` }}>
        <Slots inFlight={tenant.in_flight} limit={tenant.limit} slots={tenant.slots} />
      </div>

      <div className="flex flex-wrap justify-between gap-2 text-xs text-mut">
        <span>Filled: running. Striped: removed by the controller.</span>
        {usageKnown ? (
          <span className="font-mono">
            tokens {formatTokens(tenant.usage_tokens)} / {formatTokens(tenant.budget_tokens)}
            {tenant.workers > 0 ? ` · ${tenant.workers} flooding` : ''}
          </span>
        ) : tenant.workers > 0 ? (
          <span className="font-mono">{tenant.workers} flooding</span>
        ) : null}
      </div>
    </Card>
  );
}
