/**
 * Sandbox session countdown, shown in the header: "sandbox 27:14". Reaches
 * 00:00 exactly when the server wipes the key; the store then mints a fresh
 * one and the countdown restarts.
 */
import { useEffect, useState } from 'react';
import { formatCountdown } from '../lib/format';

interface SessionTimerProps {
  expiresAt: number;
}

export function SessionTimer({ expiresAt }: SessionTimerProps) {
  const [remaining, setRemaining] = useState(() => expiresAt - Date.now());

  useEffect(() => {
    setRemaining(expiresAt - Date.now());
    const timer = window.setInterval(() => {
      setRemaining(expiresAt - Date.now());
    }, 1_000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  return (
    <span className="font-mono text-xs text-mut" title="Sandbox key lifetime; it is wiped on expiry">
      sandbox {formatCountdown(remaining)}
    </span>
  );
}
