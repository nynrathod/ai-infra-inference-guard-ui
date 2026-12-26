/**
 * "Concurrency limit, last 60 s" line chart, matching the design: a 300x100
 * SVG with three horizontal gridlines, one solid line per tenant (primary
 * color) and the design's dashed secondary series, and a color legend.
 */
import type { TenantStats } from '../types/api';

interface LimitChartProps {
  history: Record<string, number[]>;
  tenants: TenantStats[];
  windowSeconds: number;
}

const chartWidth = 300;
const chartHeight = 100;

function buildPath(values: number[], max: number): string {
  if (values.length === 0) {
    return '';
  }
  const step = values.length > 1 ? chartWidth / (values.length - 1) : chartWidth;
  return values
    .map((value, index) => {
      const x = index * step;
      const y = chartHeight - Math.min(1, value / max) * chartHeight;
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join('');
}

export function LimitChart({ history, tenants, windowSeconds }: LimitChartProps) {
  const max = tenants.length > 0 ? Math.max(...tenants.map((t) => t.slots)) : 8;
  const [first, second, ...rest] = tenants;

  return (
    <figure className="m-0">
      <strong className="text-fg">Concurrency limit, last {windowSeconds} s</strong>
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        preserveAspectRatio="none"
        role="img"
        aria-label="Per-tenant concurrency limit over the last minute"
        className="mt-3 block h-[150px] w-full"
      >
        {[25, 50, 75].map((y) => (
          <path
            key={y}
            d={`M0 ${y}H${chartWidth}`}
            stroke="var(--c-line)"
            fill="none"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {first && history[first.name] ? (
          <path
            d={buildPath(history[first.name], max)}
            stroke="var(--c-pri)"
            strokeWidth="2"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        {second && history[second.name] ? (
          <path
            d={buildPath(history[second.name], max)}
            stroke="var(--c-alt)"
            strokeWidth="2"
            strokeDasharray="6 4"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
      </svg>
      <figcaption className="flex flex-wrap gap-4 text-sm text-mut">
        {first ? (
          <span>
            <span className="text-pri">—</span> {first.name}
          </span>
        ) : null}
        {second ? (
          <span>
            <span className="text-alt">- -</span> {second.name}
          </span>
        ) : null}
        {rest.length > 0 ? (
          <span>
            <span className="text-mut">+{rest.length}</span> more tenants
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
