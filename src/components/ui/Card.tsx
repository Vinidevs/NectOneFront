'use client';

import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils'; // Assumindo que você tenha o utilitário cn configurado, padrão na nossa stack

export interface CardProps extends HTMLAttributes<HTMLDivElement> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "w-full rounded-2xl border border-nect-border bg-nect-card p-6 shadow-xl shadow-black/20 md:p-8",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';