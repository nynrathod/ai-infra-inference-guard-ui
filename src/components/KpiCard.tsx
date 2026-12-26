/**
 * Headline number card: muted label, monospace value (design: 13px label,
 * 28px JetBrains Mono). Shows a skeleton while the first snapshot loads and
 * an em dash when the value is unavailable.
 */
import { Card } from './ui/Card';
import { Skeleton } from './ui/Skeleton';

interface KpiCardProps {
  label: string;
  value: string | number | null;
  loading?: boolean;
}

export function KpiCard({ label, value, loading }: KpiCardProps) {
  return (
    <Card className="px-5 py-4">
      <div className="text-[13px] text-mut">{label}</div>
      {loading ? (
        <div className="mt-2 h-7 w-16">
          <Skeleton className="h-7 w-16" />
        </div>
      ) : (
        <div className="mt-0.5 font-mono text-kpi text-fg">{value ?? '—'}</div>
      )}
    </Card>
  );
}
