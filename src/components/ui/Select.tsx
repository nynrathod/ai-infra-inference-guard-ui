/**
 * Select — the shadcn/ui pattern on Radix primitives: a labelled trigger
 * button, a portal-rendered dropdown, keyboard navigation, a highlighted
 * item under the cursor and a check mark on the chosen option. The parts
 * are composed like the upstream shadcn select (Select > SelectTrigger >
 * SelectValue + SelectContent > SelectItem) and styled to this project's
 * design tokens.
 */
import * as SelectPrimitive from '@radix-ui/react-select';
import type { ComponentProps, ReactNode } from 'react';

const cx = (...parts: Array<string | false | undefined | null>) =>
  parts.filter(Boolean).join(' ');

/** Controlled/uncontrolled root; owns the value and open state. */
export const Select = SelectPrimitive.Root;

/** Renders the chosen item's text (or the placeholder while unchosen). */
export const SelectValue = SelectPrimitive.Value;

/** Groups items inside the content; optional with flat lists. */
export const SelectGroup = SelectPrimitive.Group;

interface SelectTriggerProps extends ComponentProps<typeof SelectPrimitive.Trigger> {
  /** Field label, rendered above the trigger like every other field. */
  label: string;
  id: string;
}

export function SelectTrigger({ label, id, className, children, ...rest }: SelectTriggerProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-fg">
        {label}
      </label>
      <SelectPrimitive.Trigger
        id={id}
        className={cx(
          'flex min-h-btn w-full items-center justify-between gap-2 rounded-xl border border-line bg-card px-3.5 py-2 text-left text-sm text-fg shadow-sm transition-colors',
          'hover:border-mut focus-visible:border-pri focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri',
          'data-[state=open]:border-pri data-[placeholder]:text-mut',
          'disabled:cursor-not-allowed disabled:opacity-60',
          className,
        )}
        {...rest}
      >
        {children}
        <SelectPrimitive.Icon className="shrink-0 text-mut" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
    </div>
  );
}

interface SelectContentProps extends ComponentProps<typeof SelectPrimitive.Content> {
  children: ReactNode;
}

export function SelectContent({ className, children, ...rest }: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        side="bottom"
        sideOffset={6}
        className={cx(
          'z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-line bg-card py-1.5 shadow-lg',
          className,
        )}
        {...rest}
      >
        <SelectPrimitive.ScrollUpButton className="flex h-6 items-center justify-center text-mut">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m18 15-6-6-6 6" />
          </svg>
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="px-1.5">{children}</SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="flex h-6 items-center justify-center text-mut">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

interface SelectItemProps extends ComponentProps<typeof SelectPrimitive.Item> {
  value: string;
  children: ReactNode;
}

export function SelectItem({ value, className, children, ...rest }: SelectItemProps) {
  return (
    <SelectPrimitive.Item
      value={value}
      className={cx(
        'relative flex min-h-9 cursor-pointer select-none items-center rounded-lg py-2 pl-3 pr-8 text-sm text-fg outline-none',
        'data-[highlighted]:bg-hoverbg data-[state=checked]:font-semibold',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...rest}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2.5 inline-flex text-pri">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
