/** Card surface: white/panel background, hairline border, 12px radius. */
import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <div className={`min-w-0 rounded-card border border-line bg-card p-5 ${className}`} {...rest}>
      {children}
    </div>
  );
}
