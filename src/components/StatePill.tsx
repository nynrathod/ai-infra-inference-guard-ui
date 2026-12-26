/**
 * The header state pill: green "Healthy", red "Saturated: shedding",
 * amber "Signals stale" (controller blind, limits on hold).
 */
import { Badge } from './ui/Badge';

type PillTone = 'ok' | 'bad' | 'alt';

interface StatePillProps {
  /** From the snapshot's state.text. */
  text: string;
  stale: boolean;
  saturated: boolean;
}

function tone(text: string, stale: boolean, saturated: boolean): PillTone {
  if (stale || /stale/i.test(text)) {
    return 'alt';
  }
  if (saturated || /saturat/i.test(text)) {
    return 'bad';
  }
  return 'ok';
}

export function StatePill({ text, stale, saturated }: StatePillProps) {
  return (
    <Badge tone={tone(text, stale, saturated)}>{text}</Badge>
  );
}
