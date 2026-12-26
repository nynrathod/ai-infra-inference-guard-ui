/**
 * Button with the design's five states: default, hover, pressed, keyboard
 * focus and disabled/working. Primary is the indigo fill; default is the
 * outlined card style. Every surface in the app uses this one component so
 * the round border, focus ring and press feedback stay identical.
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'default';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  /** Shows the working label (e.g. "Sending…") in the disabled style. */
  working?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'default',
  working,
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex min-h-btn items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold shadow-sm transition-all duration-150 ' +
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri ' +
    'active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:active:scale-100';

  const styles =
    variant === 'primary'
      ? 'border-pri bg-pri text-pri-contrast hover:bg-pri-hover hover:border-pri-hover ' +
        'active:bg-pri-active active:border-pri-active'
      : 'border-line bg-card text-fg hover:border-pri hover:bg-hoverbg active:border-pri';

  return (
    <button
      type={type}
      className={`${base} ${styles} ${className}`}
      disabled={disabled || working}
      {...rest}
    >
      {children}
    </button>
  );
}
