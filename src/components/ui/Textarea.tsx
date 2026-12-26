/**
 * Labelled textarea sharing the input spec: round border, card background,
 * hover affordance and a keyboard focus ring.
 */
import type { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  id: string;
}

export function Textarea({ label, id, className = '', rows = 7, ...rest }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-fg">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        className={
          'w-full rounded-xl border border-line bg-card px-3.5 py-3 font-sans text-sm text-fg shadow-sm transition-colors ' +
          'placeholder:text-mut hover:border-mut ' +
          'focus-visible:border-pri focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri ' +
          'disabled:cursor-not-allowed disabled:opacity-60 ' +
          className
        }
        {...rest}
      />
    </div>
  );
}
