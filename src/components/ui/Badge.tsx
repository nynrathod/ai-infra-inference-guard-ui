/**
 * Pill-shaped badge with an outlined border, per the design's response
 * chips ("200 OK", "TTFT 420 ms") and the header state pill.
 */
import type { ReactNode } from 'react';

type Tone = 'fg' | 'ok' | 'bad' | 'alt' | 'mut';

const toneClass: Record<Tone, string> = {
  fg: 'text-fg',
  ok: 'text-ok',
  bad: 'text-bad',
  alt: 'text-alt',
  mut: 'text-mut',
};

interface BadgeProps {
  tone?: Tone;
  /** Monospace rendering for metric chips. */
  mono?: boolean;
  children: ReactNode;
}

export function Badge({ tone = 'fg', mono, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border border-current px-2.5 py-0.5 text-[13px] font-semibold ${toneClass[tone]} ${
        mono ? 'font-mono text-xs font-medium' : ''
      }`}
    >
      {children}
    </span>
  );
}
