/**
 * Inline alert banner for the design's error states: 429 guidance, 401 key
 * hints, 502 upstream, stale signals. Tone picks the accent color; the
 * message is a single plain sentence.
 */
import type { ReactNode } from 'react';

type Tone = 'bad' | 'alt';

interface AlertProps {
  tone?: Tone;
  title: string;
  /** Optional second line, e.g. remediation guidance. */
  children?: ReactNode;
}

export function Alert({ tone = 'bad', title, children }: AlertProps) {
  const accent = tone === 'bad' ? 'text-bad' : 'text-alt';
  return (
    <div className="flex flex-col gap-1" role="alert">
      <strong className={`text-sm font-semibold ${accent}`}>{title}</strong>
      {children ? <div className="text-sm text-mut">{children}</div> : null}
    </div>
  );
}
