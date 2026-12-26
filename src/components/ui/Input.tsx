/**
 * Text input with the design's field spec: round border, card background,
 * hover affordance and a keyboard focus ring, shared with the select
 * trigger and textarea so all controls feel identical. Pass a label for the
 * standard "label above field" layout, or an aria-label alone for compact
 * fields (e.g. the sandbox PIN).
 */
import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Field label; omit for bare inputs labelled via aria-label. */
  label?: string;
  id?: string;
}

const field =
  'w-full min-h-btn rounded-xl border border-line bg-card px-3.5 py-2 font-sans text-sm text-fg shadow-sm transition-colors ' +
  'placeholder:text-mut hover:border-mut ' +
  'focus-visible:border-pri focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri ' +
  'disabled:cursor-not-allowed disabled:opacity-60';

export function Input({ label, id, className = '', ...rest }: InputProps) {
  if (!label) {
    return <input id={id} className={`${field} ${className}`} {...rest} />;
  }
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-fg">
        {label}
      </label>
      <input id={id} className={`${field} ${className}`} {...rest} />
    </div>
  );
}
